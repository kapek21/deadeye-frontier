import { useEffect, useState } from 'react';
import { gameRuntime } from '../game/GameRuntime';
import { audio } from '../game/AudioSystem';

const HINTS = [
  {
    title: 'Bureau exam',
    body: 'Five halls. Shoot green xeno outlaws. Do NOT shoot gallery props — they look similar on purpose.',
  },
  {
    title: 'Ports',
    body: 'Targets pop inside the framed openings. One peek per window, then it goes empty.',
  },
  {
    title: 'Click to fire',
    body: 'Aim with the mouse (or finger) and click / tap FIRE. Hit a gallery prop once = warning; a second prop ends the exam.',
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
              Start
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
