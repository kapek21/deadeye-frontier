/**
 * Procedural SFX via Web Audio — no external audio files required.
 * Western pulp arcade feel: dry gun cracks, brass clicks, low boom.
 */
export class AudioSystem {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;
  volume = 0.55;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : this.volume;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType,
    gain = 0.2,
    freqEnd?: number,
  ): void {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd != null) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, gain = 0.15, band = 1200): void {
    const ctx = this.ensure();
    if (!ctx || !this.master || this.muted) return;
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = band;
    filter.Q.value = 0.7;
    const g = ctx.createGain();
    const t0 = ctx.currentTime;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  gunshot(): void {
    this.noise(0.12, 0.35, 1800);
    this.tone(180, 0.18, 'square', 0.22, 55);
    this.tone(90, 0.28, 'sine', 0.18, 40);
  }

  hit(): void {
    this.noise(0.08, 0.2, 800);
    this.tone(220, 0.1, 'triangle', 0.15, 80);
  }

  headshot(): void {
    this.hit();
    this.tone(660, 0.12, 'sine', 0.12, 220);
  }

  scopeIn(): void {
    this.tone(420, 0.14, 'sine', 0.08, 180);
    this.noise(0.06, 0.06, 2400);
  }

  scopeOut(): void {
    this.tone(180, 0.1, 'sine', 0.06, 320);
  }

  reload(): void {
    this.tone(800, 0.04, 'square', 0.06);
    setTimeout(() => this.tone(600, 0.05, 'square', 0.05), 80);
    setTimeout(() => this.tone(500, 0.06, 'triangle', 0.07), 160);
  }

  empty(): void {
    this.tone(140, 0.05, 'square', 0.05);
  }

  explosion(): void {
    this.noise(0.35, 0.4, 400);
    this.tone(70, 0.4, 'sawtooth', 0.25, 30);
  }

  powerup(): void {
    this.tone(440, 0.08, 'sine', 0.1, 660);
    this.tone(660, 0.12, 'sine', 0.08, 880);
  }

  ui(): void {
    this.tone(520, 0.04, 'triangle', 0.06);
  }

  /** Distant muffled crack — distinct from player gunshot. */
  enemyFire(): void {
    this.noise(0.16, 0.14, 520);
    this.tone(72, 0.22, 'triangle', 0.07, 38);
    this.tone(140, 0.08, 'sine', 0.04, 90);
  }

  /** Quiet gallery peek — range targets surfacing in a port. */
  peek(): void {
    this.noise(0.035, 0.05, 2400);
    this.tone(420, 0.05, 'sine', 0.035, 300);
  }

  spawn(): void {
    this.tone(260, 0.04, 'triangle', 0.03, 180);
  }

  damage(): void {
    this.tone(110, 0.2, 'sawtooth', 0.15, 50);
    this.noise(0.15, 0.12, 300);
  }
}

export const audio = new AudioSystem();
