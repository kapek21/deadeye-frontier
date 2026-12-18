import { Container, Graphics, Text, Sprite } from 'pixi.js';
import { assetLoader } from '../assets/AssetLoader';

const POWER_ICON: Record<string, string> = {
  focus: 'deadeye_focus',
  pierce: 'piercing_round',
  mark: 'marked_targets',
  reload: 'quick_reload',
  ricochet: 'ricochet_coin',
  stun: 'shock_flask',
  safety: 'lucky_charm',
  score: 'bounty_frenzy',
};

export class HudController {
  root = new Container();
  private scoreText: Text;
  private ammoText: Text;
  private comboText: Text;
  private powerText: Text;
  private objectiveText: Text;
  private timerText: Text;
  private toastText: Text;
  private focusBar: Graphics;
  private focusBg: Graphics;
  private hpRow = new Container();
  private powerIcon: Sprite | null = null;
  private powerSlot: Sprite | null = null;
  private hearts: Sprite[] = [];
  private width: number;
  private padX = 16;
  private padY = 16;
  private padRight = 16;
  private uiScale = 1;
  private barW = 160;
  private barH = 10;
  private lastFocus = 0;
  private lastHeight = 0;

  constructor(width: number) {
    this.width = width;
    this.scoreText = label('');
    this.ammoText = label('');
    this.comboText = label('');
    this.powerText = label('');
    this.objectiveText = label('');
    this.timerText = label('');
    this.toastText = label('');
    this.toastText.style.fill = '#C4A35A';

    this.focusBg = new Graphics();
    this.focusBar = new Graphics();

    const slot = assetLoader.ui('powerup_slot_empty');
    if (slot) {
      this.powerSlot = new Sprite(slot);
      this.root.addChild(this.powerSlot);
    }

    this.root.addChild(
      this.scoreText,
      this.hpRow,
      this.ammoText,
      this.comboText,
      this.powerText,
      this.objectiveText,
      this.timerText,
      this.toastText,
      this.focusBg,
      this.focusBar,
    );
    this.layout(width);
  }

  set(data: {
    score: number;
    hp: number;
    maxHp: number;
    ammo: number;
    maxAmmo: number;
    reloading: boolean;
    combo: number;
    focus: number;
    powerReady: string | null;
    powerActive: string | null;
    objective: string;
    timeSec: number;
    toast?: string;
  }): void {
    this.scoreText.text = `SCORE ${data.score}`;
    this.renderHearts(data.hp, data.maxHp);
    this.ammoText.text = data.reloading ? 'RELOADING…' : `AMMO ${data.ammo}/${data.maxAmmo}`;
    this.comboText.text = data.combo > 1 ? `COMBO x${data.combo}` : '';
    const coarse =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    this.powerText.text = data.powerActive
      ? `ACTIVE: ${data.powerActive}`
      : data.powerReady
        ? `${coarse ? 'POWER' : 'POWER [E]'}: ${data.powerReady}`
        : '';
    this.objectiveText.text = data.objective;
    this.timerText.text = formatTime(data.timeSec);
    this.toastText.text = data.toast ?? '';
    this.lastFocus = data.focus;
    this.drawFocus(data.focus);
    this.setPowerIcon(data.powerActive ?? data.powerReady);
  }

  resize(width: number, height = 0): void {
    if (Math.abs(width - this.width) < 0.5 && Math.abs(height - this.lastHeight) < 0.5) return;
    this.lastHeight = height;
    this.layout(width);
    this.drawFocus(this.lastFocus);
  }

  private layout(width: number): void {
    this.width = width;
    const safe = readSafeInsets();
    this.uiScale = Math.max(0.88, Math.min(1.28, width / 960));
    const fs = Math.round(15 * this.uiScale);
    this.padX = 10 * this.uiScale + safe.left;
    this.padY = 8 * this.uiScale + safe.top;
    this.padRight = 10 * this.uiScale + safe.right;
    this.barW = 160 * this.uiScale;
    this.barH = 10 * this.uiScale;

    const col = this.padX;
    let y = this.padY;
    place(this.scoreText, col, y, fs);
    y += 24 * this.uiScale;
    this.hpRow.x = col;
    this.hpRow.y = y;
    y += 26 * this.uiScale;
    place(this.ammoText, col, y, fs);
    y += 22 * this.uiScale;
    place(this.comboText, col, y, fs);
    y += 22 * this.uiScale;
    place(this.objectiveText, col, y, Math.max(12, fs - 1));
    y += 24 * this.uiScale;
    this.focusY = y;

    place(this.timerText, width / 2 - 36 * this.uiScale, this.padY, fs);
    place(this.toastText, width / 2 - 120 * this.uiScale, this.padY + 52 * this.uiScale, fs);
    place(this.powerText, width - this.padRight - 220 * this.uiScale, this.padY + 52 * this.uiScale, fs);

    const slotSize = 48 * this.uiScale;
    if (this.powerSlot) {
      const tex = this.powerSlot.texture;
      this.powerSlot.scale.set(slotSize / Math.max(tex.width, 1));
      this.powerSlot.x = width - this.padRight - slotSize;
      this.powerSlot.y = this.padY;
    }
    if (this.powerIcon) {
      this.powerIcon.x = width - this.padRight - 44 * this.uiScale;
      this.powerIcon.y = this.padY + 4 * this.uiScale;
    }

    this.focusBg.clear();
    this.focusBg.roundRect(col, this.focusY, this.barW, this.barH, 4).fill(0x2a2f36);
  }

  private focusY = 160;

  private drawFocus(focus: number): void {
    this.focusBar.clear();
    const w = Math.max(0, Math.min(1, focus / 100)) * this.barW;
    this.focusBar.roundRect(this.padX, this.focusY, w, this.barH, 4).fill(0xc4a35a);
  }

  private renderHearts(hp: number, maxHp: number): void {
    const full = assetLoader.ui('hp_heart_full');
    const empty = assetLoader.ui('hp_heart_empty');
    const heartSize = 22 * this.uiScale;
    if (!full || !empty) {
      if (!this.hpRow.children.length) {
        const t = label(`HP ${hp}/${maxHp}`);
        this.hpRow.addChild(t);
      } else {
        (this.hpRow.children[0] as Text).text = `HP ${'♥'.repeat(hp)}${'♡'.repeat(Math.max(0, maxHp - hp))}`;
      }
      return;
    }

    while (this.hearts.length < maxHp) {
      const s = new Sprite(full);
      this.hpRow.addChild(s);
      this.hearts.push(s);
    }
    this.hearts.forEach((h, i) => {
      h.texture = i < hp ? full : empty;
      h.visible = i < maxHp;
      h.scale.set(heartSize / Math.max(full.width, 1));
      h.x = i * (heartSize + 4);
    });
  }

  private setPowerIcon(id: string | null): void {
    const file = id ? POWER_ICON[id] : null;
    const tex = file ? assetLoader.powerup(file) : undefined;
    if (!tex) {
      if (this.powerIcon) this.powerIcon.visible = false;
      return;
    }
    if (!this.powerIcon) {
      this.powerIcon = new Sprite(tex);
      this.root.addChild(this.powerIcon);
    }
    this.powerIcon.texture = tex;
    this.powerIcon.scale.set((40 * this.uiScale) / Math.max(tex.width, 1));
    this.powerIcon.x = this.width - this.padRight - 44 * this.uiScale;
    this.powerIcon.y = this.padY + 4 * this.uiScale;
    this.powerIcon.visible = true;
  }
}

function place(t: Text, x: number, y: number, fontSize: number): void {
  t.x = x;
  t.y = y;
  t.style.fontSize = fontSize;
}

function label(text: string): Text {
  return new Text({
    text,
    style: {
      fill: '#F2E6C9',
      fontSize: 16,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      dropShadow: { color: '#000000', blur: 2, distance: 1, alpha: 0.7 },
    },
  });
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

function readSafeInsets(): { top: number; right: number; bottom: number; left: number } {
  if (typeof document === 'undefined') return { top: 0, right: 0, bottom: 0, left: 0 };
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(probe);
  const s = getComputedStyle(probe);
  const out = {
    top: parseFloat(s.paddingTop) || 0,
    right: parseFloat(s.paddingRight) || 0,
    bottom: parseFloat(s.paddingBottom) || 0,
    left: parseFloat(s.paddingLeft) || 0,
  };
  probe.remove();
  return out;
}
