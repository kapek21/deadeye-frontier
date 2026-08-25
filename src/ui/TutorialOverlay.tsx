import { useEffect, useState } from 'react';
import { gameRuntime } from '../game/GameRuntime';
import { audio } from '../game/AudioSystem';

const HINTS = [
  {
    title: 'Scan the street',
    body: 'Red/gold rings mean a foe is about to fire. Prioritize Bombers and Rooftop Snipers.',
  },
  {
    title: 'Hold to aim, release to fire',
    body: 'Move the mouse onto a bandit. Hold LMB to zoom the glass, then release to shoot. Or hold Space/RMB to stay scoped and click to fire.',
  },
  {
    title: 'Deadeye Focus',
    body: 'Fill the focus meter with kills, then press E for a short hero window. Pierce is next.',
  },
];

interface Props {
  onDone: () => void;
}

export function TutorialOverlay({ onDone }: Props) {
  const [step, setStep] = useState(0);
  const last = step >= HINTS.length - 1;
  const hint = HINTS[step];

  useEffect(() => {
    audio.ui();
  }, [step]);

  const finish = () => {
    gameRuntime.progression.markTutorialSeen();
    audio.ui();
    onDone();
  };

  return (
    <div className="tutorial-overlay">
      <div className="panel tutorial-card">
        <p className="eyebrow">
          Field guide {step + 1}/{HINTS.length}
        </p>
        <h2>{hint.title}</h2>
        <p className="tutorial-body">{hint.body}</p>
        <div className="actions">
          {!last ? (
            <button type="button" className="btn primary" onClick={() => setStep((s) => s + 1)}>
              Next
            </button>
          ) : (
            <button type="button" className="btn primary" onClick={finish}>
              Ride out
            </button>
          )}
          <button type="button" className="btn" onClick={finish}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
