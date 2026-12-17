// Chapter 02 · Softour: blocking tasks, EVENT LOOP ability, middleware bridge, MongoDB shelf.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { HEIGHT, GROUND, overlaps } from '../constants.js';

export const SoftourMethods = {
  // ---- Chapter 02: Softour (blocking vs event loop) -------------------------------------------
  createNode(level) {
    const task = (item, i) => ({ ...item, y: GROUND - 54, w: 54, h: 54, state: 'idle', age: 0, id: i });
    return {
      phase: 'blocking',               // blocking -> async -> bridge -> shelf -> done
      tasks: level.tasks.map(task),
      asyncTasks: level.asyncTasks.map(task),
      loop: { x: level.loop.x, w: 56, h: 56, taken: false },
      async: false, blocked: 0, landed: 0, queue: [],
      gap: { ...level.gap, planks: 0 },
      planks: level.planks,
      shelf: { x: level.shelf.x, seen: 0 }
    };
  },

  // The bridge deck: each plank is one segment; walkable only once all three are laid.
  nodeDeck() {
    const n = this.node;
    if (!n || n.gap.planks < n.planks.length) return null;
    return { x: n.gap.x, y: GROUND - 16, w: n.gap.w };
  },

  nodeNear(x, range = 90) { return Math.abs(this.player.x + this.player.w / 2 - x) < range; },

  // X after the event loop: fire the nearest task (fire-and-forget) or lay the next middleware plank.
  useNodeAbility() {
    const n = this.node;
    if (!n.async || this.blocking()) return false;
    const task = n.asyncTasks.find(item => item.state === 'idle' && this.nodeNear(item.x + item.w / 2, 120));
    if (task) {
      task.state = 'queued'; task.age = 0; n.queue.push(task);
      this.stats.fired = (this.stats.fired || 0) + 1;
      this.effects.play('shoot');
      this.callbacks.onToast(this.callbacks.t(`task_${task.kind}`));
      this.say(this.stats.fired === 1 ? 'fire' : 'fire-more');
      return true;
    }
    if (this.nodePlankSpot()) {
      const g = n.gap;
      g.planks++; this.effects.play('coin');
      this.burst(g.x + 40 + g.planks * 80, GROUND - 40, '#ffd166', 10);
      this.callbacks.onToast(n.planks[g.planks - 1]);
      this.say(g.planks === 1 ? 'middleware' : (g.planks === n.planks.length ? 'bridge' : 'middleware-more'));
      return true;
    }
    return false;
  },

  // The gap is crossable once all planks are laid; X works from the left edge.
  nodePlankSpot() {
    const n = this.node, g = n.gap;
    return g.planks < n.planks.length && this.nodeNear(g.x - 10, 140) && this.player.x < g.x + 60;
  },

  updateNode(dt) {
    const n = this.node;
    if (!n || this.room) return;
    const p = this.player;
    n.blocked = Math.max(0, n.blocked - dt);
    // blocking phase: touching a task freezes you while it "waits"
    for (const task of [...n.tasks, ...(n.async ? [] : n.asyncTasks)]) {
      if (task.state === 'idle' && overlaps(p, task)) {
        task.state = 'waiting'; task.age = 0; n.blocked = 1.4;
        this.stats.blocked = (this.stats.blocked || 0) + 1;
        this.effects.play('hit');
        this.callbacks.onToast(this.callbacks.t('blockedWaiting'));
        this.say(this.stats.blocked === 1 ? 'blocked' : (this.stats.blocked === 3 ? 'blocked-3' : 'blocked-more'));
      }
    }
    for (const task of [...n.tasks, ...n.asyncTasks]) {
      if (task.state === 'waiting') { task.age += dt; if (task.age > 1.4) { task.state = 'done'; task.age = 0; } }
      else if (task.state === 'queued') {
        task.age += dt;
        if (task.age > 1.6 + n.queue.indexOf(task) * .35) {
          task.state = 'landed'; task.age = 0; n.queue = n.queue.filter(item => item !== task); n.landed++;
          this.stats.landed = n.landed;
          this.effects.play('coin'); this.burst(task.x + 27, task.y, '#7bd88f', 10);
          this.callbacks.onHUD(this.status());
        }
      }
    }
    if (!n.loop.taken && p.x > n.loop.x - 360) this.say('loop-near');
    if (!n.loop.taken && overlaps(p, { x: n.loop.x, y: GROUND - 60, w: n.loop.w, h: 60 })) {
      n.loop.taken = true; n.async = true; n.phase = 'async';
      this.effects.play('win'); this.flash = .18; this.burst(n.loop.x + 28, GROUND - 40, '#9cd2ff', 22);
      this.callbacks.onToast(this.callbacks.t('eventLoop'));
      this.say('loop');
      this.callbacks.onHUD(this.status());
    }
    const g = n.gap;
    // the gap blocks you until the middleware bridge is complete
    if (g.planks < n.planks.length && p.x + p.w > g.x + 20 && p.x < g.x + g.w) {
      p.x = g.x + 20 - p.w;
      if (this.time - (n.gapToast || -9) > 2) { n.gapToast = this.time; this.callbacks.onToast(this.callbacks.t('gapPrompt')); }
    }
    if (n.async && p.x > g.x - 160) this.say('gap');
    // shelf: walking past three differently shaped records
    const sh = n.shelf;
    if (p.x > sh.x - 260) this.say('mongo');
    sh.seen = Math.max(0, Math.min(3, Math.floor((p.x - (sh.x - 120)) / 150) + 1));
    if (n.phase !== 'done' && p.x > sh.x + 330 && !this.finished && !this.talking()) {
      n.phase = 'done';
      this.finished = true; this.finishTimer = 1; this.effects.play('win');
      this.callbacks.onToast(this.callbacks.t('chapterComplete'));
    }
  },

  // Story mode: freezes once (the lesson), grabs the event loop, fires every task, lays the planks.
  botNode(c) {
    const p = this.player, n = this.node;
    const go = x => { const dx = x - (p.x + p.w / 2); if (Math.abs(dx) > 14) { c.right = dx > 0; c.left = dx < 0; return false; } return true; };
    if (n.blocked > 0) return c;
    if (!n.async) {
      const first = n.tasks.find(item => item.state === 'idle');
      if (first && !this.stats.blocked) { c.right = true; return c; }
      if (first && this.stats.blocked && first.x < n.loop.x) {
        // after the first freeze the bot hops over the rest of the blocking tasks
        if (first.x - p.x < 150 && first.x - p.x > -60 && p.grounded) c.jump = true;
      }
      c.right = true; return c;
    }
    const task = n.asyncTasks.find(item => item.state === 'idle');
    if (task) {
      if (!go(task.x + task.w / 2 - 70)) return c;
      c.ability = true; this.botWait = .25; return c;
    }
    const g = n.gap;
    if (g.planks < n.planks.length) {
      if (!go(g.x - 40)) return c;
      c.ability = true; this.botWait = .7; return c;
    }
    c.right = true; return c;
  },

  drawNodeTask(ctx, task, async) {
    const { x, y, w, h } = task;
    if (task.state === 'done' || task.state === 'landed') {
      ctx.fillStyle = '#7bd88f'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center'; ctx.fillText('✓', x + w / 2, y + h - 12);
      ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 8px monospace'; ctx.fillText(this.callbacks.t('callback'), x + w / 2, y + h);
      return;
    }
    if (task.state === 'queued') {
      // floats up into the queue while you keep walking
      const k = Math.min(1, task.age / 1.6), lift = Math.sin(k * Math.PI) * 60 + 40 * k;
      ctx.globalAlpha = .75; this.drawNodeBox(ctx, x, y - lift, w, h, task.kind, false); ctx.globalAlpha = 1;
      ctx.fillStyle = '#0a1628'; ctx.fillRect(x - 4, y - lift - 14, w + 8, 6);
      ctx.fillStyle = '#9cd2ff'; ctx.fillRect(x - 4, y - lift - 14, (w + 8) * k, 6);
      return;
    }
    const waiting = task.state === 'waiting';
    this.drawNodeBox(ctx, x, y, w, h, task.kind, waiting);
    if (waiting) {
      const k = Math.min(1, task.age / 1.4);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(x - 8, y - 22, w + 16, 12);
      ctx.fillStyle = '#ff7b39'; ctx.fillRect(x - 6, y - 20, (w + 12) * k, 8);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.callbacks.t('waiting'), x + w / 2, y - 28);
    } else if (async && this.nodeNear(x + w / 2, 120) && !this.finished) {
      this.drawPrompt(ctx, x + w / 2, y - 62, this.callbacks.t('firePrompt'));
    }
  },

  drawNodeBox(ctx, x, y, w, h, kind, hot) {
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 4, y + h - 2, w - 8, 3);
    ctx.fillStyle = hot ? '#5e2f0a' : '#2a2f3a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = hot ? '#ff7b39' : '#3b4252'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x + 5, y + 13, w - 10, h - 20);
    ctx.fillStyle = hot ? '#ff7b39' : '#9cd2ff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t(`task_${kind}`), x + w / 2, y + h / 2 + 8);
  },

  drawNode(ctx) {
    const n = this.node;
    if (!n) return;
    for (const task of n.tasks) this.drawNodeTask(ctx, task, false);
    for (const task of n.asyncTasks) this.drawNodeTask(ctx, task, n.async);
    // the EVENT LOOP pickup: a ring that never stops
    const l = n.loop;
    if (!l.taken) {
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3) * 4;
      const cx = l.x + l.w / 2, cy = GROUND - 44 + bob;
      ctx.fillStyle = '#9cd2ff30'; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9cd2ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 20, this.time * 3, this.time * 3 + Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = '#9cd2ff'; ctx.beginPath(); ctx.arc(cx + Math.cos(this.time * 3) * 20, cy + Math.sin(this.time * 3) * 20, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.callbacks.t('eventLoop'), cx, cy - 36);
    }
    // the gap + middleware planks
    const g = n.gap;
    ctx.fillStyle = '#04080f'; ctx.fillRect(g.x, GROUND, g.w, HEIGHT - GROUND);
    ctx.fillStyle = '#ff7b3933'; ctx.fillRect(g.x, GROUND + 4, g.w, 3);
    const seg = g.w / n.planks.length;
    for (let i = 0; i < g.planks; i++) {
      const px = g.x + i * seg;
      ctx.fillStyle = '#4a2f0c'; ctx.fillRect(px + 8, GROUND - 2, 8, HEIGHT - GROUND);   // support post
      ctx.fillStyle = '#7a4c12'; ctx.fillRect(px, GROUND - 6, seg, 8);
      ctx.fillStyle = '#e8a33a'; ctx.fillRect(px, GROUND - 16, seg - 2, 12);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(px, GROUND - 16, seg - 2, 3);
      ctx.fillStyle = '#0a1628'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillText(n.planks[i], px + seg / 2, GROUND - 6);
    }
    if (g.planks < n.planks.length) {
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.callbacks.t('gapLabel', { count: g.planks, max: n.planks.length }), g.x + g.w / 2, GROUND - 90);
      ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 9px monospace';
      ctx.fillText(n.planks.map((label, i) => (i < g.planks ? '✓ ' : '· ') + label).join('  →  '), g.x + g.w / 2, GROUND - 72);
    }
    // MongoDB shelf: documents of different shapes sit side by side, no single fixed table
    const sh = n.shelf;
    ctx.fillStyle = '#0006'; ctx.fillRect(sh.x - 140, GROUND - 3, 640, 3);
    const docs = [
      { x: sh.x - 100, kind: 'stay', lines: ['name', 'rooms', 'price/night', 'photos[]'], color: '#7bd88f' },
      { x: sh.x + 50, kind: 'ride', lines: ['route', 'stops[]', 'schedule'], color: '#9cd2ff' },
      { x: sh.x + 200, kind: 'eat', lines: ['name', 'menu{}', 'open_hours', 'cuisine'], color: '#ffd166' }
    ];
    docs.forEach((doc, i) => {
      const lit = sh.seen > i, top = GROUND - 150, w = 130;
      ctx.fillStyle = lit ? doc.color + '22' : '#ffffff0a'; ctx.fillRect(doc.x - 6, top - 6, w + 12, 150);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(doc.x, top, w, 138);
      ctx.strokeStyle = lit ? doc.color : '#3b4252'; ctx.lineWidth = 2; ctx.strokeRect(doc.x, top, w, 138);
      ctx.fillStyle = lit ? doc.color : '#6b7a8d'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
      ctx.fillText(this.callbacks.t(`doc_${doc.kind}`), doc.x + 10, top + 20);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 9px monospace';
      doc.lines.forEach((line, row) => ctx.fillText(`{ ${line} }`, doc.x + 12, top + 46 + row * 22));
    });
    ctx.fillStyle = PALETTE.amber; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
    ctx.fillText(this.callbacks.t('mongoLabel'), sh.x - 100, GROUND - 176);
  },

  drawNodePrompts(ctx) {
    const n = this.node;
    if (!n || this.finished) return;
    if (this.nodePlankSpot() && n.async && !this.blocking()) this.drawPrompt(ctx, n.gap.x - 10, GROUND - 130, this.callbacks.t('plankPrompt', { label: n.planks[n.gap.planks] }));
  }
};

export const softourHooks = {
  ownsExit: true,

  create(level) { this.node = this.createNode(level); },

  status() { return this.node.async ? this.callbacks.t('asyncCount', { count: this.node.landed, max: this.node.asyncTasks.length }) : ''; },

  bot(c) { return this.botNode(c); },

  ability() {
    if (this.useNodeAbility()) this.player.cooldown = .45;
    return true;
  },

  frozen() { return this.node.blocked > 0; },

  deck() { return this.nodeDeck(); },

  update(dt) { this.updateNode(dt); },

  drawBack(ctx) { this.drawNode(ctx); },

  drawFront(ctx) { this.drawNodePrompts(ctx); }
};
