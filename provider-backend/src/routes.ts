import express from 'express';
import type { Request, Response } from 'express';
import {
  BOS_ERROR,
  ProviderMoveRequestSchema,
  ProviderScoreRequestSchema,
  type ProviderAuthorizeResult,
  type ProviderMoveResult,
  type ProviderScoreResult,
} from './bos-contract.js';
import { validateIntegrationBaseUrl, type ProviderConfig } from './config.js';
import { BattleOfSkillsClient, UpstreamError } from './battle-of-skills-client.js';
import { SessionThrottle } from './throttle.js';
import { log, shortSession } from './logger.js';
import { evaluateSuspect, writeSuspectLog, type JournalMove } from './suspect.js';

export interface RouterDeps {
  config: ProviderConfig;
  client: BattleOfSkillsClient;
  throttle: SessionThrottle;
}

function sessionKey(session?: string, playToken?: string): string {
  return session || playToken || '';
}

export function createRouter(deps: RouterDeps): express.Router {
  const { config, client, throttle } = deps;
  const router = express.Router();

  router.get('/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'provider-backend', game: config.gameSlug });
  });

  router.get('/authorize', async (req: Request, res: Response) => {
    const session = typeof req.query.session === 'string' ? req.query.session : '';
    const integrationBaseUrl =
      typeof req.query.integrationBaseUrl === 'string' ? req.query.integrationBaseUrl : '';
    if (!session || !integrationBaseUrl) {
      res.status(400).json({ allowed: false, reason: BOS_ERROR.MISSING_LAUNCH_PARAMS });
      return;
    }
    const check = validateIntegrationBaseUrl(integrationBaseUrl, config);
    if (!check.ok) {
      res.status(400).json({ allowed: false, reason: BOS_ERROR.INTEGRATION_HOST_NOT_ALLOWED });
      return;
    }
    try {
      const upstream = await client.authorize(integrationBaseUrl, session);
      const result: ProviderAuthorizeResult = {
        allowed: upstream.allowed === true && upstream.finished !== true,
      };
      if (upstream.gameName !== undefined) result.gameName = upstream.gameName;
      if (upstream.username !== undefined) result.username = upstream.username;
      if (upstream.score !== undefined) result.score = upstream.score;
      if (upstream.finished !== undefined) result.finished = upstream.finished;
      if (upstream.finished === true) {
        result.reason = BOS_ERROR.SESSION_FINISHED;
        throttle.markClosed(session);
      } else if (upstream.allowed !== true) {
        result.reason = BOS_ERROR.AUTHORIZE_FAILED;
      }
      res.json(result);
    } catch (err) {
      const status = err instanceof UpstreamError ? err.httpStatus : undefined;
      log.error('authorize upstream error', { session: shortSession(session), status });
      res.status(502).json({ allowed: false, reason: BOS_ERROR.UPSTREAM_ERROR });
    }
  });

  /** Soft path: accept move journal batches (studio anti-cheat). Does not call BoS upstream. */
  router.post('/move', (req: Request, res: Response) => {
    const parsed = ProviderMoveRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const body: ProviderMoveResult = { ok: false, error: BOS_ERROR.MISSING_LAUNCH_PARAMS };
      res.status(400).json(body);
      return;
    }
    const { session, integrationBaseUrl, playToken, moves } = parsed.data;
    if (integrationBaseUrl) {
      const check = validateIntegrationBaseUrl(integrationBaseUrl, config);
      if (!check.ok) {
        res.status(400).json({ ok: false, error: BOS_ERROR.INTEGRATION_HOST_NOT_ALLOWED } satisfies ProviderMoveResult);
        return;
      }
    }
    const key = sessionKey(session, playToken);
    if (!key) {
      res.status(400).json({ ok: false, error: BOS_ERROR.MISSING_LAUNCH_PARAMS } satisfies ProviderMoveResult);
      return;
    }
    if (throttle.isClosed(key)) {
      res.status(409).json({ ok: false, error: BOS_ERROR.SESSION_FINISHED } satisfies ProviderMoveResult);
      return;
    }
    throttle.appendMoves(key, moves as JournalMove[]);
    res.json({ ok: true, accepted: moves.length } satisfies ProviderMoveResult);
  });

  router.post('/score', async (req: Request, res: Response) => {
    const parsed = ProviderScoreRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const body: ProviderScoreResult = { ok: false, error: BOS_ERROR.MISSING_LAUNCH_PARAMS };
      res.status(400).json(body);
      return;
    }
    const { score, finished, playToken } = parsed.data;
    const session = parsed.data.session;
    const integrationBaseUrl = parsed.data.integrationBaseUrl;
    const key = sessionKey(session, playToken);

    if (integrationBaseUrl) {
      const check = validateIntegrationBaseUrl(integrationBaseUrl, config);
      if (!check.ok) {
        res.status(400).json({ ok: false, error: BOS_ERROR.INTEGRATION_HOST_NOT_ALLOWED } satisfies ProviderScoreResult);
        return;
      }
    }

    // Upstream BoS still requires session + integrationBaseUrl (HMAC path).
    if (!session || !integrationBaseUrl) {
      res.status(400).json({ ok: false, error: BOS_ERROR.MISSING_LAUNCH_PARAMS } satisfies ProviderScoreResult);
      return;
    }

    const alreadyFinished = throttle.isClosed(key);
    if (alreadyFinished && finished) {
      const verdict = evaluateSuspect({
        gameSlug: config.gameSlug,
        session: key,
        score,
        finished,
        journal: parsed.data.state?.journal as JournalMove[] | undefined,
        playToken,
        alreadyFinished: true,
      });
      if (verdict.suspect) writeSuspectLog({
        gameSlug: config.gameSlug,
        session: key,
        score,
        finished,
        journal: parsed.data.state?.journal as JournalMove[] | undefined,
        playToken,
        alreadyFinished: true,
      }, verdict);
      res.status(409).json({
        ok: false,
        closed: true,
        error: BOS_ERROR.SESSION_FINISHED,
        suspect: true,
        suspectReasons: ['duplicate_finished'],
      } satisfies ProviderScoreResult);
      return;
    }

    if (throttle.isClosed(key)) {
      res.status(409).json({ ok: false, closed: true, error: BOS_ERROR.SESSION_FINISHED } satisfies ProviderScoreResult);
      return;
    }

    if (playToken && finished && throttle.isPlayTokenUsed(playToken)) {
      const verdict = evaluateSuspect({
        gameSlug: config.gameSlug,
        session: key,
        score,
        finished,
        journal: parsed.data.state?.journal as JournalMove[] | undefined,
        playToken,
        alreadyFinished: true,
      });
      writeSuspectLog({
        gameSlug: config.gameSlug,
        session: key,
        score,
        finished,
        journal: parsed.data.state?.journal as JournalMove[] | undefined,
        playToken,
      }, { suspect: true, reasons: ['duplicate_play_token'] });
      res.status(409).json({
        ok: false,
        closed: true,
        error: BOS_ERROR.SESSION_FINISHED,
        suspect: true,
        suspectReasons: ['duplicate_play_token'],
      } satisfies ProviderScoreResult);
      return;
    }

    if (!finished) {
      const gate = throttle.canSendPartial(key);
      if (!gate.allowed) {
        res.status(202).json({
          ok: false,
          throttled: true,
          retryAfterSeconds: gate.retryAfterSeconds,
        } satisfies ProviderScoreResult);
        return;
      }
    }

    const incomingJournal = (parsed.data.state?.journal as JournalMove[] | undefined) ?? undefined;
    if (incomingJournal?.length) {
      throttle.appendMoves(key, incomingJournal);
    }
    const mergedJournal = incomingJournal ?? throttle.journal(key);

    const verdict = evaluateSuspect({
      gameSlug: config.gameSlug,
      session: key,
      score,
      finished,
      journal: mergedJournal,
      playToken,
      previousScore: throttle.previousScore(key),
      alreadyFinished: false,
    });
    if (verdict.suspect) {
      writeSuspectLog({
        gameSlug: config.gameSlug,
        session: key,
        score,
        finished,
        journal: mergedJournal,
        playToken,
      }, verdict);
    }

    try {
      const outcome = await client.postScore(integrationBaseUrl, session, { score, finished });
      if (outcome.status === 'ok') {
        throttle.recordScore(key, score);
        if (finished) {
          throttle.markClosed(key);
          if (playToken) throttle.markPlayTokenUsed(playToken);
        } else {
          throttle.recordPartialSent(key);
        }
        const body: ProviderScoreResult = { ok: true };
        if (finished) body.closed = true;
        if (verdict.suspect) {
          body.suspect = true;
          body.suspectReasons = verdict.reasons;
        }
        res.json(body);
        return;
      }
      if (outcome.status === 'rate_limited') {
        res.status(429).json({
          ok: false,
          throttled: true,
          retryAfterSeconds: outcome.retryAfterSeconds,
          error: BOS_ERROR.TOO_MANY_SCORE_UPDATES,
        } satisfies ProviderScoreResult);
        return;
      }
      throttle.markClosed(key);
      res.status(409).json({ ok: false, closed: true, error: BOS_ERROR.SESSION_FINISHED } satisfies ProviderScoreResult);
    } catch (err) {
      const status = err instanceof UpstreamError ? err.httpStatus : undefined;
      log.error('score upstream error', { session: shortSession(session), status });
      res.status(502).json({ ok: false, error: BOS_ERROR.UPSTREAM_ERROR } satisfies ProviderScoreResult);
    }
  });

  return router;
}
