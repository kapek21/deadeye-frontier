import type { RankId, ScoreBreakdown } from '../types/game';
import { rankLabel } from '../data/meta';

function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\//, '')}`.replace(/([^:])\/\//g, '$1/');
}

const RANK_BADGE: Record<RankId, string> = {
  bronze_deputy: assetUrl('assets/lovable/ui/rank_badge_bronze_deputy.svg'),
  silver_tracker: assetUrl('assets/lovable/ui/rank_badge_silver_tracker.svg'),
  golden_marshal: assetUrl('assets/lovable/ui/rank_badge_golden_marshal.svg'),
  legendary_bounty: assetUrl('assets/lovable/ui/rank_badge_legendary_bounty.svg'),
  deadeye_immortal: assetUrl('assets/lovable/ui/rank_badge_deadeye_immortal.svg'),
};

interface Props {
  results: ScoreBreakdown;
  failed?: string;
  missionName: string;
  lockReplay?: boolean;
  saveState?: 'idle' | 'saving' | 'ok' | 'error';
  onRetrySave?: () => void;
  onAgain: () => void;
  onMenu: () => void;
  onReturnToDashboard?: () => void;
}

export function EndMissionResults({
  results,
  failed,
  missionName,
  lockReplay,
  saveState = 'idle',
  onRetrySave,
  onAgain,
  onMenu,
  onReturnToDashboard,
}: Props) {
  const badge = RANK_BADGE[results.rank];

  return (
    <div className="results-shell">
      <div
        className="wanted-poster"
        style={{
          backgroundImage: `url(${assetUrl('assets/lovable/ui/wanted_poster_frame.svg')}), url(${assetUrl('assets/lovable/textures/parchment.jpg')})`,
        }}
      >
        <div className="wanted-inner">
          <img
            className="wanted-logo"
            src={assetUrl('assets/lovable/ui/logo_wordmark_DEADEYE_FRONTIER.svg')}
            alt="Deadeye Frontier"
          />
          <p className="eyebrow">{failed ? 'Bounty failed' : 'Wanted — cleared'}</p>
          <h2>{failed ? 'Run failed' : 'Frontier Score'}</h2>
          <p className="mission-name">{missionName}</p>
          {failed ? <p className="fail-reason">{failed}</p> : null}

          <p className="eyebrow">Twój wynik</p>
          <div className="score-hero">{results.total}</div>

          <div className="rank-row">
            <img className="rank-badge" src={badge} alt={rankLabel(results.rank)} />
            <p className="rank">{rankLabel(results.rank)}</p>
          </div>

          <ul className="breakdown">
            <li>
              <span>Base</span>
              <strong>{results.base}</strong>
            </li>
            <li>
              <span>Precision</span>
              <strong>{results.precision}</strong>
            </li>
            <li>
              <span>Tempo</span>
              <strong>{results.tempo}</strong>
            </li>
            <li>
              <span>Combo</span>
              <strong>{results.combo}</strong>
            </li>
            <li>
              <span>Objective</span>
              <strong>{results.objective}</strong>
            </li>
          </ul>

          <div className="tiebreakers">
            <span>Acc {(results.accuracy * 100).toFixed(0)}%</span>
            <span>HS {(results.headshotRate * 100).toFixed(0)}%</span>
            <span>{results.clearTimeSec.toFixed(1)}s</span>
            <span>{results.noDamage ? 'No damage' : `Dmg ${results.damageTaken}`}</span>
          </div>

          {saveState === 'saving' ? <p className="fail-reason">Zapisywanie wyniku…</p> : null}
          {saveState === 'ok' ? <p className="fail-reason">Wynik zapisany</p> : null}
          {saveState === 'error' ? (
            <div className="actions">
              <p className="fail-reason">Nie udało się zapisać wyniku.</p>
              {onRetrySave ? (
                <button type="button" className="btn primary" onClick={onRetrySave}>
                  Spróbuj ponownie
                </button>
              ) : null}
            </div>
          ) : null}

          {lockReplay ? (
            onReturnToDashboard ? (
              <div className="actions">
                <button type="button" className="btn primary" onClick={onReturnToDashboard}>
                  Powrót do dashboardu
                </button>
              </div>
            ) : null
          ) : (
            <div className="actions">
              <button type="button" className="btn primary" onClick={onAgain}>
                Ride again
              </button>
              <button type="button" className="btn" onClick={onMenu}>
                Menu
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
