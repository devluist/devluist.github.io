// Chapter 06 · Directing AI: an AI companion generates a bridge; some planks are slop, review finds them,
// only the player commits. Then two real stations: YesLawyer (RAG) and Ubiko (listing text, room restyle).
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { HEIGHT, GROUND, clamp, overlaps } from '../constants.js';

const CONTEXT_MAX = 3;
const PLANK_W = 100;
const REVIEW_SECONDS = .9;
const THINK_SECONDS = .35;      // extra time after the last plank pops in before X works again
// The first bridge has one plank per context card (GOAL, CONSTRAINTS, EXAMPLES) plus a base plank (the last).
// A plank whose card you do not hold is slop, and stays slop however often you regenerate it.
const CARD_PLANKS = ['goal', 'constraints', 'examples'];
const STYLES = ['empty', 'luxury', 'simple', 'modern'];
const ZONE_REACH = 170;         // how far left of a gap X already talks to the bridge

export const AiMethods = {
  createAi(level) {
    const gap = (item, id) => ({
      ...item, id, planks: null, committed: false, busy: 0, scan: null,
      count: item.labels ? item.labels.length : Math.round(item.w / PLANK_W)
    });
    return {
      context: level.context.map(item => ({ ...item, y: GROUND - 140, w: 70, h: 46, taken: false })),
      ctxCount: 0,
      rules: { x: level.rules.x, y: GROUND - 60, w: 56, h: 56, taken: false },
      gaps: level.gaps.map(gap),
      rag: { x: level.rag.x },
      ubiko: { x: level.ubiko.x },
      zoneB: level.zoneB,
      bot: { x: 40, y: GROUND - 90 },       // the AI companion
      think: 0,                             // companion looks busy until this time
      bubble: null,                         // { key, until }
      queue: [],                            // ambient lines wait for the current one to end
      queued: new Set()
    };
  },

  // Ambient lines never cut the current one; action lines (generate, crumble, review, commit) do, like elsewhere.
  aiQueue(event) {
    const a = this.ai;
    if (a.queued.has(event)) return;
    a.queued.add(event);
    a.queue.push(event);
  },

  aiSaid(event) {
    const cue = this.level.story?.cues.find(item => item.on === event);
    return Boolean(cue && this.triggered.has(cue.id));
  },

  aiMid() { return this.player.x + this.player.w / 2; },

  // The gap whose bridge the player is close enough to direct.
  aiZone() {
    const mid = this.aiMid();
    return this.ai.gaps.find(g => !g.committed && mid > g.x - ZONE_REACH && mid < g.x + g.w + 30) || null;
  },

  // Indices of the first bridge's planks that lack their context card.
  aiMissingPlanks() {
    return CARD_PLANKS.map((kind, i) => (this.ai.context.find(item => item.kind === kind).taken ? -1 : i)).filter(i => i >= 0);
  },

  aiBad(g) { return g.planks ? g.planks.filter(item => item.state === 'bad').length : 0; },
  aiFresh(g) { return g.planks ? g.planks.filter(item => item.state === 'fresh').length : 0; },

  // The walkable part of a bridge: up to the first known-bad plank, or all of it.
  aiReach(g) {
    if (!g.planks) return g.x;
    const bad = g.planks.findIndex(item => item.state === 'bad');
    return bad >= 0 ? g.x + bad * PLANK_W : g.x + g.w;
  },

  aiDeck() {
    const mid = this.aiMid();
    const g = this.ai.gaps.find(item => item.planks && mid > item.x - 60 && mid < item.x + item.w + 60);
    if (!g) return null;
    const end = g.committed ? g.x + g.w : this.aiReach(g);
    return end > g.x ? { x: g.x, y: GROUND - 16, w: end - g.x } : null;
  },

  // X at a bridge: generate it, review it, regenerate what is bad, then commit it (only the player can).
  useAiAbility() {
    const g = this.aiZone();
    if (!g || this.time < g.busy) return false;
    if (!g.planks) this.aiGenerate(g);
    else if (this.aiBad(g)) this.aiRegenerate(g);
    else if (this.aiFresh(g)) this.aiReview(g);
    else this.aiCommit(g);
    return true;
  },

  aiGenerate(g) {
    const a = this.ai, gated = g.sensitive != null && a.rules.taken;
    const slop = g.sensitive != null ? (gated ? [g.sensitive] : [0, g.sensitive]) : this.aiMissingPlanks();
    g.planks = Array.from({ length: g.count }, (_, i) => ({
      slop: slop.includes(i), state: 'fresh', crumbled: false, crumbleAge: 0, regens: 0,
      gated: gated && i === 0, born: this.time + i * .16
    }));
    g.busy = this.time + g.count * .16 + THINK_SECONDS;
    a.think = g.busy;
    this.effects.play('shoot');
    this.stats.generated = (this.stats.generated || 0) + 1;
    if (gated) {
      this.stats.caught = (this.stats.caught || 0) + 1;
      this.callbacks.onToast(this.callbacks.t('aiGateCaught', { count: 1 }));
      this.aiQueue('gate');
    } else {
      a.bubble = { key: 'aiConfident', until: this.time + 2.6 };
      this.callbacks.onToast(this.callbacks.t('aiGenerated'));
      if (g.sensitive == null) this.say(a.ctxCount === 0 ? 'gen-blind' : 'gen-ctx');
    }
  },

  aiReview(g) {
    g.scan = { age: 0 };
    g.busy = this.time + REVIEW_SECONDS + .1;
    this.ai.think = g.busy;
    this.effects.play('hit');
    this.callbacks.onToast(this.callbacks.t('aiReviewing'));
    this.say('review');
  },

  aiFinishReview(g) {
    g.scan = null;
    let bad = 0;
    for (const plank of g.planks) {
      if (plank.state !== 'fresh') continue;
      plank.state = plank.slop ? 'bad' : 'ok';
      if (plank.slop) bad++;
    }
    this.effects.play(bad ? 'hit' : 'coin');
    this.callbacks.onToast(this.callbacks.t(bad ? 'aiReviewedBad' : 'aiReviewedOk', { count: bad }));
  },

  // Regenerated planks are checked as they land: good ones turn green, a repeat of the slop stays flagged.
  aiRegenerate(g) {
    const a = this.ai, missing = this.aiMissingPlanks();
    let again = 0, index = 0;
    for (const plank of g.planks) {
      if (plank.state !== 'bad') continue;
      plank.regens++;
      plank.crumbled = false; plank.crumbleAge = 0;
      plank.slop = g.sensitive == null && missing.includes(g.planks.indexOf(plank));
      plank.state = plank.slop ? 'bad' : 'ok';
      plank.born = this.time + index++ * .16;
      if (plank.slop) again++;
    }
    g.busy = this.time + index * .16 + THINK_SECONDS;
    a.think = g.busy;
    this.effects.play('shoot');
    this.callbacks.onToast(this.callbacks.t(again ? 'aiRegenStill' : 'aiRegenerated', { count: again }));
  },

  aiCommit(g) {
    g.committed = true;
    this.stats.committed = (this.stats.committed || 0) + 1;
    this.effects.play('win'); this.flash = .18;
    this.burst(g.x + g.w / 2, GROUND - 40, '#ffd166', 22);
    this.callbacks.onToast(this.callbacks.t('aiCommitted'));
    this.say('commit');
    this.callbacks.onHUD(this.status());
  },

  aiCrumble(g, plank) {
    const p = this.player;
    plank.state = 'bad'; plank.crumbled = true; plank.crumbleAge = 0;
    this.stats.fell = (this.stats.fell || 0) + 1;
    this.effects.play('hit');
    this.shake = this.reducedMotion ? 0 : .3;
    this.burst(p.x + p.w / 2, GROUND - 10, '#c9a05a', 14);
    this.callbacks.onToast(this.callbacks.t('aiCrumbled'));
    this.say(this.stats.fell === 1 ? 'crumble' : 'crumble-more');
    // dropped back to the edge, no harm done: the bridge is what failed
    p.x = g.x - p.w - 50; p.y = GROUND - p.h; p.vy = -260; p.vx = 0;
  },

  updateAi(dt) {
    const a = this.ai;
    if (!a || this.room) return;
    const p = this.player;

    // companion follows the player, a little behind and above
    const tx = this.aiMid() - p.facing * 38, ty = p.y - 34;
    a.bot.x += (tx - a.bot.x) * Math.min(1, dt * 6);
    a.bot.y += (ty - a.bot.y) * Math.min(1, dt * 6);

    for (const item of a.context) {
      if (item.taken || !overlaps(p, item)) continue;
      item.taken = true; a.ctxCount++;
      this.stats.context = a.ctxCount;
      this.effects.play('coin');
      this.burst(item.x + 35, item.y + 23, '#ffd166', 10);
      this.callbacks.onToast(this.callbacks.t(`ctx_${item.kind}`));
      if (a.ctxCount === 1) this.say('ctx-first'); else if (a.ctxCount === CONTEXT_MAX) this.say('ctx-all');
      this.callbacks.onHUD(this.status());
    }

    const rules = a.rules;
    if (!rules.taken && overlaps(p, rules)) {
      rules.taken = true;
      this.effects.play('win'); this.burst(rules.x + 28, rules.y + 28, '#7bd88f', 14);
      this.callbacks.onToast(this.callbacks.t('aiRules'));
      this.aiQueue('rules');
    }

    // ambient lines, by position, one at a time
    if (p.x > a.zoneB) this.aiQueue('ubiko');
    if (p.x > a.rag.x - 220) this.aiQueue('rag');
    if (p.x > a.ubiko.x - 220) this.aiQueue('listing');
    if (p.x > a.ubiko.x + 170) this.aiQueue('models');
    if (p.x > a.ubiko.x + 380) this.aiQueue('finale');
    if (a.queue.length && !this.talking()) this.say(a.queue.shift());

    for (const g of a.gaps) {
      if (g.scan) { g.scan.age += dt; if (g.scan.age >= (this.reducedMotion ? .2 : REVIEW_SECONDS)) this.aiFinishReview(g); }
      for (const plank of g.planks || []) if (plank.crumbled) plank.crumbleAge += dt;
      if (g.committed) continue;

      // slop gives way under you; the player is dropped back at the edge
      if (g.planks && p.x < g.x + g.w && p.x + p.w > g.x) {
        const index = Math.floor((this.aiMid() - g.x) / PLANK_W);
        const plank = g.planks[index];
        if (plank && plank.state === 'fresh' && plank.slop && this.time > plank.born + .25) this.aiCrumble(g, plank);
      }

      // the bridge only lets you as far as it is trustworthy; nothing past the gap until it is committed
      const limit = g.planks ? this.aiReach(g) : g.x + 20;
      if (p.x < g.x + g.w && p.x + p.w > limit) {
        p.x = limit - p.w;
        if (this.time - (g.toast || -9) > 2) {
          g.toast = this.time;
          this.callbacks.onToast(this.callbacks.t(!g.planks ? 'aiGapPrompt' : (this.aiBad(g) ? 'aiBadBlock' : 'aiNeedCommit')));
        }
      }
    }

    // finish once the last line (the finale) has been said, past the Ubiko station
    if (!this.finished && p.x > a.ubiko.x + 520 && this.aiSaid('finale') && !a.queue.length && !this.talking()) {
      this.finished = true; this.finishTimer = 1; this.effects.play('win');
      this.callbacks.onToast(this.callbacks.t('chapterComplete'));
    }
  },

  // Story mode: trusts the first draft once (the lesson), gathers context, reviews, regenerates, commits.
  botAi(c) {
    const p = this.player, a = this.ai;
    const go = x => { const dx = x - this.aiMid(); if (Math.abs(dx) > 14) { c.right = dx > 0; c.left = dx < 0; return false; } return true; };
    const g = a.gaps.find(item => !item.committed);
    if (!g) { c.right = true; return c; }
    const fell = this.stats.fell || 0;

    // context is collected after the first fall: jump up to each card
    if (g.id === 0 && g.planks && fell > 0 && a.ctxCount < CONTEXT_MAX) {
      const item = a.context.filter(entry => !entry.taken).sort((m, n) => Math.abs(m.x - p.x) - Math.abs(n.x - p.x))[0];
      const dx = item.x + item.w / 2 - this.aiMid();
      if (Math.abs(dx) > 18) { c.right = dx > 0; c.left = dx < 0; }
      if (Math.abs(dx) < 46 && p.grounded) c.jump = true;
      return c;
    }

    if (!this.aiZone()) { c.right = true; return c; }
    if (!g.planks) { if (go(g.x - 30)) { c.ability = true; this.botWait = 1; } return c; }
    if (g.id === 0 && fell === 0) { c.right = true; return c; }
    if (g.scan || this.time < g.busy) return c;
    if (!go(g.x - 30)) return c;
    c.ability = true; this.botWait = .9;
    return c;
  },

  // ---- drawing ----------------------------------------------------------------------------------

  // A tall tangle of files (the huge repo) at YesLawyer, a few tidy blocks (small files) at Ubiko.
  drawAiBackdrop(ctx) {
    const a = this.ai;
    ctx.fillStyle = '#ffffff10';
    for (let x = 20, i = 0; x < a.zoneB - 200; x += 34, i++) {
      const h = ((i * 37) % 7 + 2) * 26;
      ctx.fillRect(x, GROUND - h, 26, h);
    }
    ctx.fillStyle = '#7bd88f12';
    for (let x = a.zoneB + 20, i = 0; x < this.level.length - 200; x += 70, i++) ctx.fillRect(x, GROUND - ((i * 53) % 3 + 1) * 22, 54, ((i * 53) % 3 + 1) * 22);
    ctx.textAlign = 'left'; ctx.font = 'bold 15px monospace';
    ctx.fillStyle = PALETTE.amber; ctx.fillText(this.callbacks.t('aiZoneA'), 90, GROUND - 235);
    ctx.fillStyle = '#7bd88f'; ctx.fillText(this.callbacks.t('aiZoneB'), a.zoneB + 40, GROUND - 235);
  },

  drawAiContext(ctx, item) {
    if (item.taken) return;
    const { x, y, w, h } = item;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3 + x) * 4;
    const by = y + bob;
    ctx.fillStyle = '#ffd16626'; ctx.beginPath(); ctx.arc(x + w / 2, by + h / 2, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5800'; ctx.fillRect(x + 3, by + 3, w, h);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x, by, w, h);
    ctx.fillStyle = '#e8a33a'; ctx.fillRect(x, by, w, 8);
    ctx.fillStyle = '#0a1628'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t(`ctx_${item.kind}`), x + w / 2, by + 30);
    ctx.fillStyle = '#0a162866'; ctx.fillRect(x + 10, by + 36, w - 20, 3);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace';
    ctx.fillText(this.callbacks.t('aiContextHead'), x + w / 2, by - 12);
  },

  drawAiRules(ctx) {
    const r = this.ai.rules;
    if (r.taken) return;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3) * 4;
    const { x, w, h } = r, y = r.y + bob;
    ctx.fillStyle = '#7bd88f26'; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, GROUND - 3, w - 12, 3);
    ctx.fillStyle = '#0f2e24'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#7bd88f'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#7bd88f'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
    for (let i = 0; i < 3; i++) { ctx.fillText('✓', x + 8, y + 18 + i * 14); ctx.fillRect(x + 22, y + 12 + i * 14, w - 32, 3); }
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t('aiRules'), x + w / 2, y - 14);
    ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 9px monospace';
    ctx.fillText(this.callbacks.t('aiRulesIn'), x + w / 2, y - 2);
  },

  drawAiPlank(ctx, g, plank, i) {
    const px = g.x + i * PLANK_W, age = this.time - plank.born;
    if (age < 0) return;
    if (plank.state === 'bad' && plank.crumbled) {
      // debris falls into the pit
      if (plank.crumbleAge < .7) {
        const k = plank.crumbleAge / .7;
        ctx.globalAlpha = 1 - k; ctx.fillStyle = '#c9a05a';
        for (let j = 0; j < 4; j++) ctx.fillRect(px + 6 + j * 22, GROUND - 14 + k * k * 120 + (j % 2) * 10, 16, 10);
        ctx.globalAlpha = 1;
      }
      return;
    }
    const k = this.reducedMotion ? 1 : Math.min(1, age / .25);
    const lift = (1 - k) * 26;
    const ok = plank.state === 'ok', bad = plank.state === 'bad', done = g.committed;
    ctx.globalAlpha = k;
    ctx.fillStyle = '#4a2f0c'; ctx.fillRect(px + 8, GROUND - 2 + lift, 8, HEIGHT - GROUND);
    ctx.fillStyle = '#7a4c12'; ctx.fillRect(px, GROUND - 6 + lift, PLANK_W, 8);
    ctx.fillStyle = done ? '#e8a33a' : ok ? '#3f9d63' : bad ? '#8a3b2a' : '#e8a33a';
    ctx.fillRect(px, GROUND - 16 + lift, PLANK_W - 2, 12);
    ctx.fillStyle = done ? '#ffd166' : ok ? '#7bd88f' : bad ? '#c0392b' : '#ffd166';
    ctx.fillRect(px, GROUND - 16 + lift, PLANK_W - 2, 3);
    if (bad) {
      ctx.strokeStyle = '#1a0c08'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(px + 30, GROUND - 16 + lift); ctx.lineTo(px + 42, GROUND - 10 + lift); ctx.lineTo(px + 36, GROUND - 4 + lift); ctx.lineTo(px + 52, GROUND + lift); ctx.stroke();
    }
    ctx.textAlign = 'center';
    const label = g.labels ? g.labels[i] : (g.id === 0 ? (CARD_PLANKS[i] ? this.callbacks.t(`ctx_${CARD_PLANKS[i]}`) : this.callbacks.t('aiBase')) : null);
    if (label) { ctx.fillStyle = bad ? '#f4d6cf' : '#0a1628'; ctx.font = 'bold 9px monospace'; ctx.fillText(label, px + PLANK_W / 2, GROUND - 6 + lift); }
    ctx.globalAlpha = 1;
    if (done) return;
    ctx.font = 'bold 9px monospace';
    if (ok) { ctx.fillStyle = '#7bd88f'; ctx.font = 'bold 18px monospace'; ctx.fillText('✓', px + PLANK_W / 2, GROUND - 24); }
    else if (bad) { ctx.fillStyle = '#ff6b5a'; ctx.font = 'bold 18px monospace'; ctx.fillText('✗', px + PLANK_W / 2, GROUND - 24); }
    else if (g.sensitive === i && this.ai.rules.taken) { ctx.fillStyle = '#ffb454'; ctx.fillText(this.callbacks.t('aiSensitive'), px + PLANK_W / 2, GROUND - 24); }
    else if (plank.gated) { ctx.fillStyle = '#7bd88f'; ctx.fillText(this.callbacks.t('aiGateOk'), px + PLANK_W / 2, GROUND - 24); }
  },

  drawAiGap(ctx, g) {
    ctx.fillStyle = '#04080f'; ctx.fillRect(g.x, GROUND, g.w, HEIGHT - GROUND);
    ctx.fillStyle = '#ff7b3933'; ctx.fillRect(g.x, GROUND + 4, g.w, 3);
    (g.planks || []).forEach((plank, i) => this.drawAiPlank(ctx, g, plank, i));
    const cx = g.x + g.w / 2;
    ctx.textAlign = 'center';
    if (g.scan) {
      const k = this.reducedMotion ? 1 : Math.min(1, g.scan.age / REVIEW_SECONDS);
      const sx = g.x + k * g.w;
      ctx.fillStyle = '#9cd2ff22'; ctx.fillRect(g.x, GROUND - 40, k * g.w, 44);
      ctx.fillStyle = '#9cd2ff'; ctx.fillRect(sx - 2, GROUND - 60, 4, 70);
    }
    if (g.committed) {
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px monospace'; ctx.fillText(this.callbacks.t('aiCommittedLabel'), cx, GROUND - 30);
      return;
    }
    const bad = this.aiBad(g), fresh = this.aiFresh(g);
    const state = !g.planks ? 'aiStateNone' : bad ? 'aiStateBad' : fresh ? 'aiStateFresh' : 'aiStateOk';
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace';
    ctx.fillText(this.callbacks.t(state, { count: bad }), cx, GROUND - 96);
    if (bad && g.id === 0 && this.aiMissingPlanks().length) {
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px monospace';
      ctx.fillText(this.callbacks.t('aiNeedCards', { count: this.aiMissingPlanks().length }), cx, GROUND - 78);
    }
    if (g.planks && !bad && !fresh) {
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 10px monospace';
      ctx.fillText(this.callbacks.t('aiNoCommit'), cx, GROUND - 78);
    }
  },

  drawAiRag(ctx) {
    const a = this.ai, x0 = a.rag.x, p = this.player;
    const seen = clamp(Math.floor((p.x - (x0 - 160)) / 170) + 1, 0, 3);
    const top = GROUND - 150, w = 140, h = 128;
    ctx.fillStyle = '#0006'; ctx.fillRect(x0 - 10, GROUND - 3, 560, 3);
    const boxes = [
      { x: x0, color: '#9cd2ff', label: 'aiRagDocs' },
      { x: x0 + 190, color: '#7bd88f', label: 'aiRagIndex' },
      { x: x0 + 380, color: '#ffd166', label: 'aiRagAnswer' }
    ];
    boxes.forEach((box, i) => {
      const lit = seen > i;
      ctx.fillStyle = lit ? box.color + '22' : '#ffffff0a'; ctx.fillRect(box.x - 6, top - 6, w + 12, h + 12);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(box.x, top, w, h);
      ctx.strokeStyle = lit ? box.color : '#3b4252'; ctx.lineWidth = 2; ctx.strokeRect(box.x, top, w, h);
      ctx.fillStyle = lit ? box.color : '#6b7a8d'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.callbacks.t(box.label), box.x + w / 2, top + 18);
      const c = lit ? box.color : '#3b4252';
      if (i === 0) {
        for (let n = 0; n < 3; n++) { ctx.fillStyle = '#e8eef5'; ctx.fillRect(box.x + 40 + n * 10, top + 32 + n * 8, 52, 62); ctx.fillStyle = '#0a1628'; for (let r = 0; r < 4; r++) ctx.fillRect(box.x + 46 + n * 10, top + 40 + n * 8 + r * 10, 38, 2); }
      } else if (i === 1) {
        ctx.fillStyle = c;
        for (let r = 0; r < 4; r++) for (let q = 0; q < 5; q++) ctx.fillRect(box.x + 22 + q * 22, top + 36 + r * 20, 8, 8);
      } else {
        ctx.fillStyle = c; ctx.fillRect(box.x + 14, top + 34, 70, 22);
        ctx.fillStyle = '#0a1628'; ctx.font = 'bold 14px monospace'; ctx.fillText('?', box.x + 49, top + 51);
        ctx.fillStyle = c; ctx.fillRect(box.x + 56, top + 66, 70, 40);
        ctx.fillStyle = '#0a1628'; ctx.fillRect(box.x + 64, top + 76, 54, 3); ctx.fillRect(box.x + 64, top + 86, 40, 3); ctx.fillRect(box.x + 64, top + 96, 48, 3);
      }
      if (i < 2) { ctx.fillStyle = seen > i + 1 ? '#9fb3c8' : '#3b4252'; ctx.font = 'bold 22px monospace'; ctx.fillText('→', box.x + w + 25, top + 70); }
    });
    ctx.fillStyle = PALETTE.amber; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
    ctx.fillText(this.callbacks.t('aiRagTitle'), x0, top - 22);
  },

  // A tiny bedroom photo: the same room, four looks.
  drawAiRoom(ctx, x, y, w, h, style) {
    const walls = { empty: '#8b95a3', luxury: '#4a2f5a', simple: '#d9d2c3', modern: '#2f6f73' };
    ctx.fillStyle = walls[style]; ctx.fillRect(x, y, w, h * .68);
    ctx.fillStyle = style === 'luxury' ? '#2a1a33' : '#5b4a3a'; ctx.fillRect(x, y + h * .68, w, h * .32);
    if (style === 'empty') return;
    const bed = { luxury: ['#ffd166', .5], simple: ['#e8eef5', .38], modern: ['#e8eef5', .44] }[style];
    const bw = w * bed[1], bx = x + w * .32;
    ctx.fillStyle = bed[0]; ctx.fillRect(bx, y + h * .5, bw, h * .22);
    ctx.fillStyle = '#0006'; ctx.fillRect(bx, y + h * .66, bw, 3);
    if (style === 'luxury') { ctx.fillStyle = '#ffd166'; ctx.fillRect(x + w * .1, y + h * .22, 4, h * .38); ctx.fillRect(x + w * .06, y + h * .2, 14, 6); }
    if (style === 'modern') { ctx.fillStyle = '#7bd88f'; ctx.fillRect(x + w * .84, y + h * .46, 6, h * .26); ctx.fillRect(x + w * .8, y + h * .38, 14, 10); }
    if (style === 'simple') { ctx.fillStyle = '#9cd2ff'; ctx.fillRect(x + w * .08, y + h * .18, 18, 22); }
  },

  drawAiUbiko(ctx) {
    const a = this.ai, x0 = a.ubiko.x, top = GROUND - 170;
    ctx.fillStyle = '#0006'; ctx.fillRect(x0 - 10, GROUND - 3, 560, 3);
    // listing text from a property's details
    const lit = this.player.x > x0 - 240;
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x0, top, 210, 150);
    ctx.strokeStyle = lit ? '#9cd2ff' : '#3b4252'; ctx.lineWidth = 2; ctx.strokeRect(x0, top, 210, 150);
    ctx.textAlign = 'left'; ctx.font = 'bold 9px monospace';
    ['aiChipHouse', 'aiChipBath', 'aiChipBed'].forEach((key, i) => {
      ctx.fillStyle = '#1d3354'; ctx.fillRect(x0 + 10 + i * 64, top + 12, 58, 18);
      ctx.fillStyle = '#9cd2ff'; ctx.fillText(this.callbacks.t(key), x0 + 15 + i * 64, top + 24);
    });
    ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 16px monospace'; ctx.fillText('↓', x0 + 100, top + 50);
    const typed = this.reducedMotion || !lit ? 1 : clamp((this.time % 5) / 2.4, 0, 1);
    const title = this.callbacks.t('aiListingTitle');
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace';
    ctx.fillText(title.slice(0, Math.ceil(title.length * typed)), x0 + 12, top + 74);
    ctx.fillStyle = '#ffffff55';
    for (let r = 0; r < 4; r++) ctx.fillRect(x0 + 12, top + 90 + r * 14, (r === 3 ? 90 : 186) * typed, 4);
    // room restyle: the same bedroom in four looks
    const rx = x0 + 270, rw = 220;
    ctx.fillStyle = '#0a1628'; ctx.fillRect(rx, top, rw, 150);
    ctx.strokeStyle = lit ? '#ffd166' : '#3b4252'; ctx.strokeRect(rx, top, rw, 150);
    if (this.reducedMotion) {
      STYLES.forEach((style, i) => {
        const cx = rx + 8 + (i % 2) * 106, cy = top + 8 + Math.floor(i / 2) * 68;
        this.drawAiRoom(ctx, cx, cy, 100, 52, style);
        ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        ctx.fillText(this.callbacks.t(`aiStyle_${style}`), cx + 50, cy + 62);
      });
    } else {
      const style = STYLES[Math.floor(Math.max(0, this.time) / 1.2) % STYLES.length];
      this.drawAiRoom(ctx, rx + 10, top + 10, rw - 20, 104, style);
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.callbacks.t(`aiStyle_${style}`), rx + rw / 2, top + 134);
    }
    ctx.textAlign = 'left'; ctx.fillStyle = PALETTE.amber; ctx.font = 'bold 12px monospace';
    ctx.fillText(this.callbacks.t('aiUbikoTitle'), x0, top - 22);
    ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 10px monospace';
    ctx.fillText(this.callbacks.t('aiModels'), x0, top - 6);
  },

  drawAiCompanion(ctx) {
    const a = this.ai, b = a.bot;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 4) * 3;
    const x = b.x, y = b.y + bob, busy = this.time < a.think;
    ctx.fillStyle = '#0004'; ctx.fillRect(x - 10, GROUND - 3, 20, 3);
    ctx.fillStyle = '#9cd2ff'; ctx.fillRect(x - 13, y, 26, 20);
    ctx.fillStyle = '#6aa5d6'; ctx.fillRect(x - 13, y + 14, 26, 6);
    ctx.fillStyle = '#9cd2ff'; ctx.fillRect(x - 1, y - 8, 2, 8);
    ctx.fillStyle = busy ? '#ffd166' : '#7bd88f'; ctx.beginPath(); ctx.arc(x, y - 10, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x - 8, y + 6, 5, 5); ctx.fillRect(x + 3, y + 6, 5, 5);
    if (busy && !this.reducedMotion) {
      ctx.fillStyle = '#ffd166';
      for (let i = 0; i < 3; i++) ctx.fillRect(x + 18 + i * 6, y + 4 + Math.sin(this.time * 14 + i * 2) * 4, 3, 3);
    }
    if (a.gaps.some(g => g.scan)) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 22, y + 10, 7, 0, Math.PI * 2); ctx.moveTo(x + 27, y + 15); ctx.lineTo(x + 33, y + 21); ctx.stroke();
    }
    if (a.bubble && this.time < a.bubble.until) {
      const text = this.callbacks.t(a.bubble.key);
      ctx.font = 'bold 9px monospace';
      const w = ctx.measureText(text).width + 14;
      ctx.fillStyle = PALETTE.paper; ctx.fillRect(x - w / 2, y - 38, w, 18);
      ctx.fillRect(x - 3, y - 20, 6, 5);
      ctx.fillStyle = '#0a1628'; ctx.textAlign = 'center'; ctx.fillText(text, x, y - 25);
    }
  },

  drawAiPrompts(ctx) {
    const g = this.aiZone();
    if (!g || this.finished || this.time < g.busy) return;
    const bad = this.aiBad(g), fresh = this.aiFresh(g);
    const key = !g.planks ? 'aiGenerate' : bad ? 'aiRegen' : fresh ? 'aiReview' : 'aiCommit';
    this.drawPrompt(ctx, this.aiMid(), this.player.y - 74, this.callbacks.t(key, { count: bad }));
  }
};

export const aiHooks = {
  ownsExit: true,
  noShoot: true,

  create(level) { this.ai = this.createAi(level); },

  status() { return this.ai.ctxCount ? this.callbacks.t('aiCount', { count: this.ai.ctxCount, max: CONTEXT_MAX }) : ''; },

  bot(c) { return this.botAi(c); },

  ability() {
    if (this.useAiAbility()) this.player.cooldown = .4;
    return true;
  },

  deck() { return this.aiDeck(); },

  update(dt) { this.updateAi(dt); },

  drawBack(ctx) {
    const a = this.ai;
    this.drawAiBackdrop(ctx);
    for (const g of a.gaps) this.drawAiGap(ctx, g);
    for (const item of a.context) this.drawAiContext(ctx, item);
    this.drawAiRules(ctx);
    this.drawAiRag(ctx);
    this.drawAiUbiko(ctx);
  },

  drawFront(ctx) {
    this.drawAiCompanion(ctx);
    this.drawAiPrompts(ctx);
  }
};
