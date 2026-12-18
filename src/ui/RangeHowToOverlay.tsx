import { audio } from '../game/AudioSystem';
import { gameRuntime } from '../game/GameRuntime';

interface Props {
  onDone: () => void;
}

/** Short forced how-to for BoS / embedded — shown before first shot in the range exam. */
export function RangeHowToOverlay({ onDone }: Props) {
  const finish = () => {
    gameRuntime.progression.markTutorialSeen();
    audio.ui();
    onDone();
  };

  return (
    <div className="tutorial-overlay range-howto-overlay">
      <div className="panel tutorial-card">
        <p className="eyebrow">Black Star Bureau</p>
        <h2>Range exam — quick rules</h2>
        <p className="tutorial-body">
          Aim with the mouse or finger, then tap <strong>FIRE</strong>. Shoot green xeno outlaws in the
          framed ports. Gallery props look similar — <strong>do not</strong> shoot them. First prop hit =
          warning only; a second prop ends the run.
        </p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={finish}>
            Got it — take aim
          </button>
        </div>
      </div>
    </div>
  );
}