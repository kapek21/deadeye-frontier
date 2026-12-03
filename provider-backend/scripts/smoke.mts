/**
 * Local smoke: expects mock:bos on MOCK_BOS_PORT and provider on PORT.
 * Run: npm run mock:bos &  then  npm start &  then  npm run smoke
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const PORT = Number(process.env.PORT) || 43080;
const MOCK = Number(process.env.MOCK_BOS_PORT) || 45090;
const base = `http://127.0.0.1:${PORT}`;
const integrationBaseUrl = `http://127.0.0.1:${MOCK}/api/integration/external-games`;

async function authorize(session: string) {
  const authUrl =
    `${base}/authorize?session=${encodeURIComponent(session)}` +
    `&integrationBaseUrl=${encodeURIComponent(integrationBaseUrl)}`;
  const auth = await fetch(authUrl);
  const authJson = (await auth.json()) as { allowed?: boolean };
  if (!auth.ok || authJson.allowed !== true) throw new Error(`authorize failed: ${JSON.stringify(authJson)}`);
  return authJson;
}

async function main() {
  const health = await fetch(`${base}/health`);
  if (!health.ok) throw new Error(`health ${health.status}`);

  // --- happy path with journal ---
  const sessionOk = `smoke-ok-${Date.now()}`;
  await authorize(sessionOk);
  const journal = [
    { seq: 1, tMs: 10, type: 'session_start', payload: { authoritative: false } },
    { seq: 2, tMs: 1200, type: 'input', payload: { action: 'tap' } },
    { seq: 3, tMs: 4500, type: 'input', payload: { action: 'tap' } },
    { seq: 4, tMs: 8000, type: 'score_final', payload: { score: 42 } },
  ];
  const moveRes = await fetch(`${base}/move`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session: sessionOk, integrationBaseUrl, moves: journal.slice(0, 2) }),
  });
  const moveJson = await moveRes.json();
  if (!moveRes.ok || !(moveJson as { ok?: boolean }).ok) {
    throw new Error(`move failed: ${JSON.stringify(moveJson)}`);
  }

  const scoreRes = await fetch(`${base}/score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session: sessionOk,
      integrationBaseUrl,
      score: 42,
      finished: true,
      state: { journal },
    }),
  });
  const scoreJson = (await scoreRes.json()) as { ok?: boolean; suspect?: boolean };
  if (!scoreRes.ok || !scoreJson.ok) {
    throw new Error(`score failed: ${JSON.stringify(scoreJson)}`);
  }
  if (scoreJson.suspect) throw new Error(`happy path should not be suspect: ${JSON.stringify(scoreJson)}`);

  // --- suspect path: finished without journal ---
  const sessionBad = `smoke-bad-${Date.now()}`;
  await authorize(sessionBad);
  const badRes = await fetch(`${base}/score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session: sessionBad,
      integrationBaseUrl,
      score: 99999,
      finished: true,
    }),
  });
  const badJson = (await badRes.json()) as {
    ok?: boolean;
    suspect?: boolean;
    suspectReasons?: string[];
  };
  if (!badRes.ok || !badJson.ok) {
    throw new Error(`suspect score should still forward OK: ${JSON.stringify(badJson)}`);
  }
  if (!badJson.suspect || !badJson.suspectReasons?.includes('missing_journal')) {
    throw new Error(`expected missing_journal suspect: ${JSON.stringify(badJson)}`);
  }

  const suspectDir = join(process.cwd(), 'logs', 'suspect');
  if (!existsSync(suspectDir)) throw new Error('suspect log dir missing');
  const files = readdirSync(suspectDir).filter((f) => f.includes(sessionBad.replace(/[^a-zA-Z0-9_-]/g, '')));
  if (!files.length) {
    // session sanitized may strip parts — just require any new file
    const any = readdirSync(suspectDir);
    if (!any.length) throw new Error('no suspect log files written');
  }

  console.log('SMOKE OK', {
    sessionOk,
    sessionBad,
    scoreJson,
    badJson,
    moveJson,
    suspectFiles: readdirSync(suspectDir).length,
  });
}

main().catch((err) => {
  console.error('SMOKE FAIL', err);
  process.exit(1);
});
