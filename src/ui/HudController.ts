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
  private hearts: Sprite[] = [];
  private width: number;

  constructor(width: number) {
    this.width = width;
    this.scoreText = label('', 16, 16);
    this.ammoText = label('', 16, 72);
    this.comboText = label('', 16, 100);
    this.powerText = label('', width - 260, 48);
    this.objectiveText = label('', 16, 128);
    this.timerText = label('', width / 2 - 40, 16);
    this.toastText = label('', width / 2 - 120, 80);
    this.toastText.style.fill = '#C4A35A';

    this.focusBg = new Graphics().roundRect(16, 160, 160, 10, 4).fill(0x2a2f36);
    this.focusBar = new Graphics();
    this.hpRow.x = 16;
    this.hpRow.y = 42;

    const slot = assetLoader.ui('powerup_slot_empty');
    if (slot) {
      const s = new Sprite(slot);
      s.x = width - 72;
      s.y = 12;
      s.scale.set(48 / Math.max(slot.width, 1));
      this.root.addChild(s);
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
    this.powerText.text = data.powerActive
      ? `ACTIVE: ${data.powerActive}`
      : data.powerReady
        ? `POWER [E]: ${data.powerReady}`
        : '';
    this.objectiveText.text = data.objective;
    this.timerText.text = formatTime(data.timeSec);
    this.toastText.text = data.toast ?? '';

    this.focusBar.clear();
    const w = Math.max(0, Math.min(1, data.focus / 100)) * 160;
    this.focusBar.roundRect(16, 160, w, 10, 4).fill(0xc4a35a);

    this.setPowerIcon(data.powerActive ?? data.powerReady);
  }

  private renderHearts(hp: number, maxHp: number): void {
    const full = assetLoader.ui('hp_heart_full');
    const empty = assetLoader.ui('hp_heart_empty');
    if (!full || !empty) {
      // text fallback once
      if (!this.hpRow.children.length) {
        const t = label(`HP ${hp}/${maxHp}`, 0, 0);
        this.hpRow.addChild(t);
      } else {
        (this.hpRow.children[0] as Text).text = `HP ${'♥'.repeat(hp)}${'♡'.repeat(Math.max(0, maxHp - hp))}`;
      }
      return;
    }

    while (this.hearts.length < maxHp) {
      const s = new Sprite(full);
      s.scale.set(22 / Math.max(full.width, 1));
      s.x = this.hearts.length * 26;
      this.hpRow.addChild(s);
      this.hearts.push(s);
    }
    this.hearts.forEach((h, i) => {
      h.texture = i < hp ? full : empty;
      h.visible = i < maxHp;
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
      this.powerIcon.x = this.width - 68;
      this.powerIcon.y = 16;
      this.root.addChild(this.powerIcon);
    }
    this.powerIcon.texture = tex;
    this.powerIcon.scale.set(40 / Math.max(tex.width, 1));
    this.powerIcon.visible = true;
  }

  resize(width: number): void {
    this.width = width;
    this.powerText.x = width - 260;
    this.timerText.x = width / 2 - 40;
    this.toastText.x = width / 2 - 120;
    if (this.powerIcon) this.powerIcon.x = width - 68;
  }
}

function label(text: string, x: number, y: number): Text {
  const t = new Text({
    text,
    style: {
      fill: '#F2E6C9',
      fontSize: 16,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      dropShadow: { color: '#000000', blur: 2, distance: 1, alpha: 0.7 },
    },
  });
  t.x = x;
  t.y = y;
  return t;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}
