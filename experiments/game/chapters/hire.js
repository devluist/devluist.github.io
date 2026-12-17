// Chapter 01 · Hire in Venezuela: research items, BUILD machine, collapse, launch and sunset.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { GROUND, BUILD_STEPS, overlaps } from '../constants.js';

export const HireMethods = {
  // Story mode for the builder chapter: ships too early once (the lesson), then researches, then builds.
  botBuilder(c) {
    const p = this.player, b = this.builder;
    const goTo = x => { if (Math.abs(p.x - x) > 8) { c.right = p.x < x; c.left = p.x > x; return false; } return true; };
    if (b.state === 'building' || b.state === 'live' || b.state === 'sunset') { c.right = p.x < b.x + b.w + 90; return c; }
    if (b.state !== 'idle') return c;
    if (b.tries === 0) {
      if (goTo(this.builderSpot())) { c.ability = true; this.botWait = .6; }
      return c;
    }
    const next = this.research.find(item => !item.taken);
    if (next) return this.botClimb(c, next);
    if (goTo(this.builderSpot())) { c.ability = true; this.botWait = .6; }
    return c;
  },

  // Follows the item's jump route: walk right, jump at each waypoint, then step onto the item.
  botClimb(c, item) {
    const p = this.player;
    const center = p.x + p.w / 2;
    const itemX = item.x + item.w / 2;
    const route = item.route || [];
    item.progress ??= -1;
    const next = route.find(x => x > item.progress);
    const goal = next ?? itemX;
    const dx = goal - center;
    if (Math.abs(dx) > 8) { c.right = dx > 0; c.left = dx < 0; }
    else if (next != null && p.grounded) { c.jump = true; item.progress = next; }
    if (next == null && p.grounded && item.y + item.h < p.y + p.h - 20 && Math.abs(dx) < 50) c.jump = true;
    if (!p.grounded) { c.right = dx > 0; c.left = dx < 0; }
    return c;
  },

  builderSpot() { return this.builder.x + 10; },

  updateResearch() {
    for (const item of this.research) {
      if (item.taken || !overlaps(this.player, item)) continue;
      item.taken = true;
      this.researchTaken++;
      this.stats.research = this.researchTaken;
      this.effects.play('coin');
      this.burst(item.x + 25, item.y + 27, '#ffd166', 12);
      this.callbacks.onToast(this.callbacks.t(`research_${item.kind}`));
      this.say(item.kind);
      this.callbacks.onHUD(this.status());
    }
  },

  nearBuilder() {
    const b = this.builder;
    if (!b || b.state !== 'idle') return false;
    const center = this.player.x + this.player.w / 2;
    return center > b.x - 30 && center < b.x + b.w + 30;
  },

  pressBuild() {
    const b = this.builder;
    const ready = this.researchTaken >= this.research.length;
    b.tries++;
    if (ready) {
      b.state = 'building'; b.age = 0; b.steps = 0;
      this.stats.early = this.stats.early || false;
      this.effects.play('win');
      this.say('launch');
      return;
    }
    // Shipping without research: nobody comes, and it falls apart.
    this.stats.early = true;
    b.state = 'collapse'; b.age = 0;
    this.effects.play('hit');
    this.callbacks.onToast(this.callbacks.t('nobodyCame'));
    this.say('early');
  },

  updateBuilder(dt) {
    const b = this.builder;
    if (!b) return;
    b.age += dt;
    if (b.state === 'collapse') {
      if (b.age < 1.6 && Math.random() < dt * 10) this.smoke(b.x + 20 + Math.random() * 110, GROUND - 90, '#6b7280', 12);
      if (b.age > 2.4 && !this.blocking()) { b.state = 'idle'; b.age = 0; }
    } else if (b.state === 'building') {
      b.steps = Math.min(BUILD_STEPS.length, Math.floor(b.age / .9));
      if (b.age > BUILD_STEPS.length * .9 + .6) {
        b.state = 'live'; b.age = 0;
        this.shake = this.reducedMotion ? 0 : .25; this.flash = .22;
        this.burst(b.x + 75, GROUND - 120, '#ffd166', 24);
        this.effects.play('win');
      }
    } else if (b.state === 'live') {
      if (!this.reducedMotion && Math.random() < dt * 5) b.bubbles.push({ x: b.x + 20 + Math.random() * 110, y: GROUND - 100, life: 1.6, label: ['$', '$5', '$10', '$3'][Math.floor(Math.random() * 4)] });
      if (b.age > 4.4 && !this.blocking()) { b.state = 'sunset'; b.age = 0; b.year = 2015; this.say('sunset'); }
    } else if (b.state === 'sunset') {
      b.year = Math.min(2017, 2015 + b.age * .8);
      if (b.age > 3.2 && !b.closed) { b.closed = true; this.callbacks.onToast(this.callbacks.t('offline')); }
      if (b.age > 3.6 && !this.talking() && !this.finished) {
        this.finished = true; this.finishTimer = .8; this.effects.play('win');
        this.callbacks.onToast(this.callbacks.t('chapterComplete'));
      }
    }
    for (const bubble of b.bubbles) { bubble.y -= 40 * dt; bubble.life -= dt; }
    b.bubbles = b.bubbles.filter(bubble => bubble.life > 0);
  },

  // Research tokens: the need (a TV), the reach (devices on a network), the gap (competitors, text only).
  drawResearch(ctx, item) {
    if (item.taken) return;
    const { x, y, w, h } = item;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3 + x) * 4;
    const by = y + bob;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd16626'; ctx.beginPath(); ctx.arc(x + w / 2, by + h / 2, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, GROUND - 3, w - 12, 3);
    if (item.kind === 'need') {
      ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x - 6, by, w + 12, h - 8);
      ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x - 1, by + 5, w + 2, h - 18);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 22px monospace'; ctx.fillText('$', x + w / 2, by + 32);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 1, by + h - 20, 22, 7);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 6px monospace'; ctx.fillText('NEWS', x + 10, by + h - 14);
      ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x + 14, by + h - 8, 22, 4);
    } else if (item.kind === 'reach') {
      ctx.fillStyle = '#9cd2ff55';
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x + w / 2, by + 20, 8 + i * 9, Math.PI * 1.2, Math.PI * 1.8); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(156,210,255,${.9 - i * .2})`; ctx.stroke(); }
      ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x - 4, by + 26, 34, 22); ctx.fillStyle = '#9cd2ff'; ctx.fillRect(x, by + 29, 26, 14);
      ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x + 32, by + 20, 18, 28); ctx.fillStyle = '#9cd2ff'; ctx.fillRect(x + 34, by + 24, 14, 18);
    } else {
      ctx.fillStyle = '#132542'; ctx.fillRect(x - 40, by - 6, w + 80, h + 6);
      ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2; ctx.strokeRect(x - 40, by - 6, w + 80, h + 6);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 9px monospace';
      ctx.fillText(this.callbacks.t('gapUs'), x + w / 2, by + 10);
      ctx.fillText(this.callbacks.t('gapUk'), x + w / 2, by + 24);
      ctx.fillText(this.callbacks.t('gapBroad'), x + w / 2, by + 38);
      ctx.fillStyle = '#ff7b39'; ctx.fillText(this.callbacks.t('gapLatam'), x + w / 2, by + 52);
    }
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace';
    ctx.fillText(this.callbacks.t(`research_${item.kind}`), x + w / 2, by - 18);
  },

  // The BUILD machine: idle, collapses when shipped blind, assembles a marketplace when researched, then fades from lack of marketing.
  drawBuilder(ctx, b) {
    const { x, w } = b, top = GROUND - b.h, cx = x + w / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, GROUND - 3, w - 12, 3);
    if (b.state === 'idle' || b.state === 'collapse') {
      const lean = b.state === 'collapse' ? Math.min(1, b.age / 1.2) : 0;
      ctx.save(); ctx.translate(cx, GROUND); ctx.rotate(lean * .35); ctx.translate(-cx, -GROUND);
      const shown = b.state === 'collapse' ? Math.max(0, 1 - lean * .6) : 1;
      ctx.globalAlpha = shown;
      ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x, top + 20, w, b.h - 20);
      ctx.fillStyle = '#3b4252'; ctx.fillRect(x, top + 20, w, 8);
      ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x + 12, top + 38, w - 24, 44);
      ctx.fillStyle = PALETTE.amber; ctx.font = 'bold 12px monospace';
      ctx.fillText(b.state === 'collapse' ? '404' : this.callbacks.t('hireName'), cx, top + 66);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 28, top + 90, 56, 18);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.fillText('BUILD', cx, top + 103);
      ctx.restore(); ctx.globalAlpha = 1;
      if (b.state === 'collapse') {
        // empty storefront: nobody comes
        ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 10px monospace';
        ctx.fillText(this.callbacks.t('zeroUsers'), cx, top - 14);
      }
      return;
    }
    if (b.state === 'building') this.drawBuildScene(ctx, b, false);
    else this.drawBuildScene(ctx, b, true, b.state === 'sunset');
  },

  drawBuildScene(ctx, b, live, sunset = false) {
    const { x, w } = b, cx = x + w / 2, top = GROUND - b.h;
    const steps = live ? BUILD_STEPS.length : b.steps;
    const dim = sunset ? Math.max(.25, 1 - b.age / 3.2) : 1;
    ctx.globalAlpha = dim;
    ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x - 20, top, w + 40, b.h);
    ctx.fillStyle = '#7952b3'; ctx.fillRect(x - 20, top, w + 40, 10);
    ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x - 10, top + 16, w + 20, b.h - 24);
    ctx.fillStyle = PALETTE.amber; ctx.font = 'bold 12px monospace'; ctx.fillText(this.callbacks.t('hireName'), cx, top + 34);
    const rows = this.callbacks.t('buildSteps').split('|');
    ctx.textAlign = 'left'; ctx.font = 'bold 8px monospace';
    for (let i = 0; i < steps && i < rows.length; i++) {
      ctx.fillStyle = i === rows.length - 1 ? '#7bd88f' : '#9cd2ff';
      ctx.fillText(`${i === rows.length - 1 ? '★' : '✓'} ${rows[i]}`, x - 4, top + 50 + i * 11);
    }
    ctx.textAlign = 'center'; ctx.globalAlpha = 1;
    // desk lamp + moon: built alone, after college
    ctx.fillStyle = '#ffd16630'; ctx.beginPath(); ctx.arc(x - 70, GROUND - 52, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b4252'; ctx.fillRect(x - 78, GROUND - 14, 16, 4); ctx.fillRect(x - 72, GROUND - 46, 3, 34);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 80, GROUND - 54, 20, 9);
    if (live && !sunset) {
      for (const bubble of b.bubbles) {
        ctx.globalAlpha = Math.min(1, bubble.life);
        ctx.fillStyle = PALETTE.paper; ctx.fillRect(bubble.x, bubble.y, 30, 18);
        ctx.fillStyle = '#0a1628'; ctx.font = 'bold 10px monospace'; ctx.fillText(bubble.label, bubble.x + 15, bubble.y + 13);
      }
      ctx.globalAlpha = 1;
    }
    if (sunset) {
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 22px monospace'; ctx.fillText(String(Math.floor(b.year)), cx, top - 62);
      ctx.font = 'bold 9px monospace'; ctx.fillText(this.callbacks.t('hostingBill'), cx, top - 46);
      const bill = Math.min(1, b.age / 3);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(x - 20, top - 40, w + 40, 8);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 20, top - 40, (w + 40) * bill, 8);
      ctx.fillStyle = '#9fb3c8'; ctx.fillText(this.callbacks.t('noMarketing'), cx, top - 18);
      if (b.age > 3.2) { ctx.fillStyle = '#000a'; ctx.fillRect(x - 20, top, w + 40, b.h); ctx.fillStyle = '#ff7b39'; ctx.font = 'bold 12px monospace'; ctx.fillText(this.callbacks.t('offlineLabel'), cx, top + b.h / 2); }
    } else if (live) {
      ctx.fillStyle = '#7bd88f'; ctx.font = 'bold 10px monospace'; ctx.fillText(this.callbacks.t('launchedBanner'), cx, top - 14);
    }
  }
};

export const hireHooks = {
  ownsExit: true,
  noShoot: true,

  create(level) {
    this.research = (level.research || []).map(item => ({ ...item, y: item.y ?? GROUND - 64, w: 50, h: 54, taken: false }));
    this.researchTaken = 0;
    this.builder = { x: level.builder.x, w: 150, h: 120, state: 'idle', age: 0, tries: 0, steps: 0, bubbles: [] };
  },

  status() { return this.callbacks.t('researchCount', { count: this.researchTaken, max: this.research.length }); },

  bot(c) { return this.botBuilder(c); },

  ability() {
    if (this.nearBuilder()) { this.pressBuild(); this.player.cooldown = .5; }
    return true;
  },

  update(dt) { this.updateResearch(); this.updateBuilder(dt); },

  drawWorld(ctx) {
    for (const item of this.research) this.drawResearch(ctx, item);
    this.drawBuilder(ctx, this.builder);
  },

  drawFront(ctx) {
    if (!this.nearBuilder() || this.finished) return;
    const text = this.callbacks.t('buildPrompt', { count: this.researchTaken, max: this.research.length });
    this.drawPrompt(ctx, this.builder.x + this.builder.w / 2, GROUND - this.builder.h - 78, text);
  }
};
