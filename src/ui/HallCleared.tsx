import type { MissionConfig, ScoreBreakdown } from '../types/game';

interface Props {
  cleared: MissionConfig;
  next: MissionConfig;
  hallScore: ScoreBreakdown;
  runTotal: number;
  autoContinue?: boolean;
  onContinue: () => void;
}

export function HallCleared({ cleared, next, hallScore, runTotal, autoContinue, onContinue }: Props) {
  const camp = cleared.campaign;
  const label = camp
    ? `Hall ${camp.index + 1}/${camp.total} cleared`
    : 'Hall cleared';

  return (
    <div className="results-overlay hall-cleared-overlay">
      <div className="hall-cleared-card">
        <p className="eyebrow">Black Star Bureau</p>
        <h2>{label}</h2>
        <p className="mission-name">{cleared.campaign?.hallName ?? cleared.name}</p>
        <p className="hall-score">+{hallScore.total} this hall · run {runTotal}</p>
        <p className="next-hall">Next → {next.campaign?.hallName ?? next.name}</p>
        {autoContinue ? (
          <p className="hint">Advancing…</p>
        ) : (
          <button type="button" className="btn primary" onClick={onContinue}>
            Next hall — tap to continue
          </button>
        )}
      </div>
    </div>
  );
}
