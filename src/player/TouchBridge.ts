/** Shared bridge so React touch UI can drive Pixi modes. */
export const touchBridge = {
  firePressed: false,
  scopeHeld: false,
  reloadQueued: false,
  powerQueued: false,
  coverDelta: 0 as -1 | 0 | 1,
  muteQueued: false,

  consumeReload(): boolean {
    if (!this.reloadQueued) return false;
    this.reloadQueued = false;
    return true;
  },
  consumePower(): boolean {
    if (!this.powerQueued) return false;
    this.powerQueued = false;
    return true;
  },
  consumeCover(): -1 | 0 | 1 {
    const d = this.coverDelta;
    this.coverDelta = 0;
    return d;
  },
  consumeMute(): boolean {
    if (!this.muteQueued) return false;
    this.muteQueued = false;
    return true;
  },
};
