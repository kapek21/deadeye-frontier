import { useEffect, useRef, useState } from 'react';
import { gameRuntime } from '../game/GameRuntime';
import { assetLoader } from '../assets/AssetLoader';
import type { MissionConfig, ScoreBreakdown } from '../types/game';
import { getPlatform } from '../platform';
import { TouchControls } from './TouchControls';
import { RangeHowToOverlay } from './RangeHowToOverlay';

interface Props {
  mission: MissionConfig;
  onResults: (results: ScoreBreakdown, failed?: string) => void;
}

export function GameCanvas({ mission, onResults }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onResultsRef = useRef(onResults);
  onResultsRef.current = onResults;
  const [loading, setLoading] = useState(!assetLoader.ready);
  const [loadError, setLoadError] = useState<string | null>(null);
  const platform = getPlatform();
  const needsRangeHowTo =
    mission.missionType === 'range' &&
    (platform.embedded || platform.mode === 'bos') &&
    !gameRuntime.progression.state.tutorialSeen;
  const [rangeHowTo, setRangeHowTo] = useState(needsRangeHowTo);

  useEffect(() => {
    if (gameRuntime.mode && 'setFireGate' in gameRuntime.mode) {
      (gameRuntime.mode as { setFireGate: (allow: boolean) => void }).setFireGate(!rangeHowTo);
    }
  }, [rangeHowTo, loading]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(!assetLoader.ready);
        setLoadError(null);
        await assetLoader.load();
        if (cancelled) return;
        await gameRuntime.mount(host);
        if (cancelled) return;
        setLoading(false);
        gameRuntime.startMission(mission, (r, f) => onResultsRef.current(r, f));
        if (rangeHowTo && gameRuntime.mode && 'setFireGate' in gameRuntime.mode) {
          (gameRuntime.mode as { setFireGate: (allow: boolean) => void }).setFireGate(false);
        }
      } catch (err) {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to start mission');
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      gameRuntime.stopMission();
    };
  }, [mission]);

  return (
    <div className="game-shell">
      <div className="game-host" ref={hostRef} />
      {loading && (
        <div className="game-loading" aria-live="polite">
          <p className="eyebrow">Deadeye Frontier</p>
          <h2>Loading the street…</h2>
          <p>Lining up the glass</p>
        </div>
      )}
      {loadError && (
        <div className="game-loading">
          <h2>Couldn’t start</h2>
          <p>{loadError}</p>
        </div>
      )}
      <TouchControls advance={mission.mode === 'advance'} range={mission.missionType === 'range'} />
      {mission.missionType === 'range' && !loading && mission.campaign && (
        <div className="mission-banner">
          HALL {mission.campaign.index + 1}/{mission.campaign.total} · {mission.campaign.hallName}
        </div>
      )}
      {rangeHowTo && !loading && (
        <RangeHowToOverlay
          onDone={() => {
            setRangeHowTo(false);
            if (gameRuntime.mode && 'setFireGate' in gameRuntime.mode) {
              (gameRuntime.mode as { setFireGate: (allow: boolean) => void }).setFireGate(true);
            }
          }}
        />
      )}
    </div>
  );
}
