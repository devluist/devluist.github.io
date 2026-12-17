// Chapter 04 · Scope: feature gifts grow the boss; X says no.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { GROUND, overlaps } from '../constants.js';

export const ScopeMethods = {
  createBoss(level) {
    const health = 3;
    return { x: level.length - 470, y: GROUND - 126, w: 100, h: 126, heads: 1, health, maxHealth: health, attack: 1.8, rate: 2, alive: true, flash: 0, grow: 0 };
  },

  updateFeatures(dt) {
    if (this.reading) {
      // A gift that touches the player is what grows the monster: the player said yes.
      const stop = this.reading;
      // Time runs out even if the player stays put, so a read never locks the walk forever.
      this.readingTimer -= dt;
      if (!overlaps(this.player, stop) || this.readingTimer <= 0) { this.reading = null; return; }
      this.reading = null;
      stop.state = 'taken';
      this.featuresTaken++;
      this.stats.features = this.featuresTaken;
      this.effects.play('coin');
      this.burst(stop.x + 23, stop.y + 20, '#ffd166', 12);
      if (this.boss) {
        this.boss.heads++; this.boss.maxHealth += 2; this.boss.health += 2; this.boss.rate = Math.max(.9, this.boss.rate - .3); this.boss.grow = .6;
        this.boss.labels = [...(this.boss.labels || []), stop.label];
      }
      this.callbacks.onToast(this.callbacks.t('scopeGrew', { label: stop.label }));
      this.say(this.featuresTaken === 1 ? 'feature-1' : 'feature-2');
      this.callbacks.onHUD(this.status());
      return;
    }
    for (const item of this.features) {
      if (item.state !== 'idle' || !overlaps(this.player, item)) continue;
      // Pause on the gift and hold the next move until its line ends, so the read is not cut mid-sentence.
      this.reading = item;
      this.readingTimer = 6;
      this.botWait = .3; // bot only: hold still so it never says yes by accident
      this.say(this.featuresTaken === 0 ? 'feature-1' : 'feature-2');
      break;
    }
  },

  updateBoss(dt) {
    const boss = this.boss;
    if (!boss?.alive) return;
    const p = this.player;
    boss.w = 60 + boss.heads * 46;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.grow = Math.max(0, boss.grow - dt);
    if (p.x > boss.x - 760) this.say('boss');
    boss.attack -= dt;
    if (boss.attack <= 0 && p.x > boss.x - 420) {
      boss.attack = boss.rate;
      const labels = boss.labels?.length ? boss.labels : [this.callbacks.t('more')];
      const label = labels[Math.floor(Math.random() * labels.length)];
      this.hostileProjectiles.push({ x: boss.x - 10, y: boss.y + 30, w: 30, h: 28, vx: -220, vy: -90, life: 4, label });
    }
    if (overlaps(p, boss)) this.damage();
  },

  drawFeature(ctx, item) {
    if (item.state === 'taken') return;
    const { x, y, w, h } = item;
    if (item.state === 'cut') {
      ctx.fillStyle = '#4a5a6d'; ctx.fillRect(x + 4, y + h - 10, w - 8, 10);
      ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(this.callbacks.t('noLabel'), x + w / 2, y + h - 16);
      return;
    }
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 4 + x) * 3;
    const by = y + bob;
    ctx.fillStyle = '#ffd16630'; ctx.beginPath(); ctx.arc(x + w / 2, by + h / 2, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 4, GROUND - 3, w - 8, 3);
    ctx.fillStyle = '#7a4c12'; ctx.fillRect(x + 3, by + 3, w, h);
    ctx.fillStyle = '#e8a33a'; ctx.fillRect(x, by, w, h);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(x, by, w, 10);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(x + w / 2 - 4, by, 8, h); ctx.fillRect(x, by + 10, w, 6);
    ctx.fillRect(x + w / 2 - 14, by - 8, 10, 8); ctx.fillRect(x + w / 2 + 4, by - 8, 10, 8);
    ctx.fillStyle = '#ffffff66'; ctx.fillRect(x + 4, by + 3, 8, 3);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`+ ${item.label}`, x + w / 2, by - 16);
  },

  // Scope creep: a body with one head per accepted feature. It grows when you say yes.
  drawBoss(ctx, boss) {
    const flash = boss.flash > 0;
    const pulse = boss.grow > 0 && !this.reducedMotion ? Math.sin(boss.grow * 30) * 4 : 0;
    const body = flash ? '#fff' : '#b46617', shade = flash ? '#ddd' : '#6e3c0c';
    const { x, y, w } = boss;
    ctx.fillStyle = '#0006'; ctx.fillRect(x, GROUND - 3, w, 4);
    ctx.fillStyle = shade; ctx.fillRect(x + 10, y + 50, w - 20, 76);
    ctx.fillStyle = body; ctx.fillRect(x + 14, y + 52, w - 28, 70);
    ctx.fillStyle = '#ffffff22'; ctx.fillRect(x + 14, y + 52, w - 28, 6);
    ctx.fillStyle = shade; for (let lx = x + 20; lx < x + w - 20; lx += 26) ctx.fillRect(lx, y + 116, 12, 10);
    const labels = [this.callbacks.t('coreHead'), ...(boss.labels || [])];
    for (let i = 0; i < boss.heads; i++) {
      const hx = x + 8 + i * 46;
      const hy = y + (i % 2 ? 14 : 0) - (i === boss.heads - 1 ? pulse : 0);
      const sway = this.reducedMotion ? 0 : Math.sin(this.time * 3 + i) * 2;
      ctx.fillStyle = shade; ctx.fillRect(hx + 14, hy + 36, 14, 24);
      ctx.fillStyle = shade; ctx.fillRect(hx - 1 + sway, hy - 1, 44, 42);
      ctx.fillStyle = i === 0 ? (flash ? '#fff' : PALETTE.gold) : body; ctx.fillRect(hx + sway, hy, 42, 40);
      ctx.fillStyle = '#fff'; ctx.fillRect(hx + 7 + sway, hy + 12, 10, 10); ctx.fillRect(hx + 25 + sway, hy + 12, 10, 10);
      ctx.fillStyle = '#151915'; ctx.fillRect(hx + 9 + sway, hy + 15, 5, 5); ctx.fillRect(hx + 27 + sway, hy + 15, 5, 5);
      ctx.fillRect(hx + 10 + sway, hy + 29, 22, 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(hx + 12 + sway, hy + 29, 4, 3); ctx.fillRect(hx + 26 + sway, hy + 29, 4, 3);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
      ctx.fillText((labels[i] || '').slice(0, 9), hx + 21 + sway, hy - 5);
    }
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t('boss'), x + w / 2, y - 34);
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x, y - 26, w, 6);
    ctx.fillStyle = PALETTE.gold; ctx.fillRect(x, y - 26, w * boss.health / boss.maxHealth, 6);
  }
};

export const scopeHooks = {
  create(level) {
    this.features = (level.features || []).map((item, i) => ({ ...item, y: GROUND - 48, w: 46, h: 42, label: level.featureLabels?.[i] || '', state: 'idle' }));
    this.featuresTaken = 0;
    this.reading = null;
    this.readingTimer = 0;
    this.giftAim = 0;
    this.boss = level.boss ? this.createBoss(level) : null;
  },

  status() {
    let extra = '';
    if (this.boss?.alive) extra += this.callbacks.t('monster', { health: this.boss.health, max: this.boss.maxHealth });
    return extra + this.callbacks.t('scopeCount', { count: this.featuresTaken });
  },

  // The bot plays the lesson: stop short of each gift so its line can play, step in, then one careful shot.
  bot(c) {
    const p = this.player;
    const ahead = (feet, range) => item => item.state === 'idle' && item.x + 23 > feet && item.x + 23 - feet < range;
    if (this.reading) return c; // the gift in reach holds the walk until its read plays
    const feet = p.x + p.w / 2;
    const gift = this.features.filter(ahead(feet, 900)).reduce((closest, item) => (!closest || item.x < closest.x ? item : closest), null);
    if (gift) {
      const gap = gift.x - (p.x + p.w);
      if (gap > 74) { c.right = true; return c; }
      if (gap < 30 && !this.talking()) { c.right = true; return c; } // close enough once the line has played
      p.facing = 1;
      if (!this.talking()) {
        this.giftAim += .033;
        if (this.giftAim > .35) { c.ability = true; this.botWait = .45; this.giftAim = 0; }
      }
      return c;
    }
    this.giftAim = 0;
    if (this.boss?.alive) {
      const range = p.x > this.boss.x - 420;
      if (range && p.cooldown <= 0) { c.ability = true; p.facing = 1; this.botWait = .5; return c; }
      c.right = p.x < this.boss.x - 330;
      return c;
    }
    return null;
  },

  update(dt) {
    this.updateFeatures(dt);
    this.updateBoss(dt);
  },

  // A shot cuts a feature (saying no) or hits the boss.
  hit(shot) {
    for (const item of this.features) {
      if (item.state === 'idle' && overlaps(shot, item)) {
        item.state = 'cut'; shot.life = 0; this.effects.play('hit');
        this.burst(item.x + 23, item.y + 20, '#9fb3c8', 10);
        this.callbacks.onToast(this.callbacks.t('saidNo', { label: item.label }));
        this.say('feature-cut');
        this.callbacks.onHUD(this.status());
      }
    }
    const boss = this.boss;
    if (shot.life > 0 && boss?.alive && overlaps(shot, boss)) {
      boss.health--; boss.flash = .12; shot.life = 0; this.effects.play('hit'); this.burst(shot.x, shot.y, '#ffd166');
      this.callbacks.onHUD(this.status());
      if (boss.health <= 0) {
        boss.alive = false; this.effects.play('win');
        this.callbacks.onToast(this.callbacks.t('coreProtected'));
        this.burst(boss.x + boss.w / 2, boss.y + 60, PALETTE.gold, 28);
        this.say(this.featuresTaken === 0 ? 'boss-clean' : 'boss-heavy');
        this.callbacks.onHUD(this.status());
      }
    }
  },

  drawWorld(ctx) {
    for (const item of this.features) this.drawFeature(ctx, item);
    const boss = this.boss;
    if (boss?.alive) {
      this.drawBoss(ctx, boss);
      // Explain the boss before the fight: each shot breaks a head, so every gift skipped means fewer heads.
      const near = this.player.x > boss.x - 560;
      if (near && !this.blocking()) this.drawPrompt(ctx, boss.x + boss.w / 2, boss.y - 84, this.callbacks.t('scopeBreakHint', { key: 'X' }));
    }
  }
};
