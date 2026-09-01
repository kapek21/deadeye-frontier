import { touchBridge } from '../player/TouchBridge';

interface Props {
  advance?: boolean;
}

/** On-screen controls for phones/tablets. Hidden on wide desktops via CSS. */
export function TouchControls({ advance }: Props) {
  return (
    <div className="touch-controls" aria-label="Touch controls">
      <div className="touch-left">
        {advance ? (
          <>
            <button
              type="button"
              className="touch-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                touchBridge.coverDelta = -1;
              }}
            >
              ◀
            </button>
            <button
              type="button"
              className="touch-btn"
              onPointerDown={(e) => {
                e.preventDefault();
                touchBridge.coverDelta = 1;
              }}
            >
              ▶
            </button>
          </>
        ) : (
          <button
            type="button"
            className="touch-btn scope"
            onPointerDown={(e) => {
              e.preventDefault();
              touchBridge.scopeHeld = true;
            }}
            onPointerUp={() => {
              touchBridge.scopeHeld = false;
            }}
            onPointerCancel={() => {
              touchBridge.scopeHeld = false;
            }}
            onPointerLeave={() => {
              touchBridge.scopeHeld = false;
            }}
          >
            AIM
            <span className="touch-sub">hold</span>
          </button>
        )}
      </div>
      <div className="touch-right">
        <button
          type="button"
          className="touch-btn"
          onPointerDown={(e) => {
            e.preventDefault();
            touchBridge.reloadQueued = true;
          }}
          aria-label="Reload"
        >
          RELOAD
        </button>
        <button
          type="button"
          className="touch-btn"
          onPointerDown={(e) => {
            e.preventDefault();
            touchBridge.powerQueued = true;
          }}
          aria-label="Power"
        >
          POWER
        </button>
        <button
          type="button"
          className="touch-btn fire"
          onPointerDown={(e) => {
            e.preventDefault();
            touchBridge.firePressed = true;
          }}
        >
          FIRE
        </button>
      </div>
    </div>
  );
}
