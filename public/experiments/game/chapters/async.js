// Chapter 05 · AcceleratorApp: time-zone strip, Slack ping, handoff notes, send-and-sleep bridge, daily call.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { WIDTH, HEIGHT, GROUND, overlaps } from '../constants.js';

// Local hour at each region when it is `hour` o'clock on the player's clock; the offsets are only for the
// day/night picture (region labels, no names). Colour is each teammate's plank on the clear bridge.
const ZONES = {
  india: { offset: 9, color: '#ff9f43' },
  egypt: { offset: 6, color: '#e8c15a' },
  europe: { offset: 6, color: '#7bd88f' },
  uruguay: { offset: 1, color: '#9cd2ff' },
  nigeria: { offset: 5, color: '#d68cff' }
};
const START_HOUR = 20;        // the player's evening
const SLEEP_HOURS = 12;       // evening to morning: 20:00 -> 08:00, when the team is awake
const SKIP_SECONDS = 2.4;     // how long the sun takes to sweep the strip (reduced motion jumps)
const ZONE_Y = 92;            // below the desktop HUD, which overlays the top of the stage
const SEND_NOTES = 3;         // pieces needed for a clear note

export const AsyncMethods = {
  createAsync(level) {
    return {
      phase: 'ping',                 // ping -> notes -> send -> bridge -> daily -> done
      slack: { x: level.slack.x, w: 64, h: 54, pings: 0, cool: 0 },
      notes: level.notes.map(item => ({ ...item, y: GROUND - 60, w: 50, h: 50, taken: false })),
      noteCount: 0,
      terminal: { x: level.terminal.x, w: 70, h: 92 },
      gap: { ...level.gap, state: 'open', planks: 0 },
      zones: level.zones,
      daily: { x: level.daily.x, seen: false },
      hour: START_HOUR,              // the player's clock
      skip: null,                    // { age, clear } while the sun sweeps
      reply: null,                   // { kind: 'vague' | 'clear', age } speech bubble after a send
      sent: 0,
      botSent: 0,
      queue: [],                     // lines waiting for the current one to end
      queued: new Set(),
      pending: null                  // result of a send, held until the "sent" line has been heard
    };
  },

  // Lines that follow an action wait for the current line to finish instead of cutting it.
  asyncQueue(event) {
    const a = this.async;
    if (!a.queued.has(event)) { a.queued.add(event); a.queue.push(event); }
  },

  asyncNear(x, range = 90) { return Math.abs(this.player.x + this.player.w / 2 - x) < range; },

  nearSlack() { const a = this.async; return a.slack.pings === 0 && this.asyncNear(a.slack.x + a.slack.w / 2, 100); },

  nearTerminal() {
    const a = this.async;
    return !a.skip && a.gap.state !== 'built' && this.asyncNear(a.terminal.x + a.terminal.w / 2, 90);
  },

  // The gap is solid until a clear bridge is built; a crooked one still blocks you.
  asyncGapBlocks() { return this.async.gap.state !== 'built'; },

  asyncDeck() {
    const a = this.async;
    return a.gap.state === 'built' ? { x: a.gap.x, y: GROUND - 16, w: a.gap.w } : null;
  },

  // X: ping the sleeping teammates, or send the note at the terminal.
  useAsyncAbility() {
    const a = this.async;
    if (this.blocking() || a.skip) return false;
    if (this.nearSlack()) {
      a.slack.pings++; a.slack.cool = .8;
      this.stats.pings = a.slack.pings;
      this.effects.play('hit');
      this.callbacks.onToast(this.callbacks.t('noAnswer'));
      this.say('ping');
      return true;
    }
    if (this.nearTerminal()) { this.sendNote(); return true; }
    return false;
  },

  sendNote() {
    const a = this.async;
    const clear = a.noteCount >= SEND_NOTES;
    a.sent++;
    a.skip = { age: 0, clear };
    a.reply = null;
    a.slack.cool = 0;
    if (!clear) this.stats.vague = (this.stats.vague || 0) + 1;
    this.effects.play('shoot');
    this.callbacks.onToast(this.callbacks.t(clear ? 'sentClear' : 'sentVague'));
    this.say(clear ? 'send-clear' : (this.stats.vague === 1 ? 'send-vague' : 'send-vague-more'));
  },

  updateAsync(dt) {
    const a = this.async;
    if (!a || this.room) return;
    const p = this.player;
    a.slack.cool = Math.max(0, a.slack.cool - dt);
    if (a.reply) a.reply.age += dt;

    // note pieces: WHAT, WHY, DONE WHEN
    for (const note of a.notes) {
      if (note.taken || !overlaps(p, note)) continue;
      note.taken = true; a.noteCount++;
      this.stats.notes = a.noteCount;
      this.effects.play('coin');
      this.burst(note.x + 25, note.y + 25, '#ffd166', 10);
      this.callbacks.onToast(this.callbacks.t(`note_${note.kind}`));
      if (a.phase === 'ping') a.phase = 'notes';
      this.asyncQueue(a.noteCount === 1 ? 'note-first' : (a.noteCount === SEND_NOTES ? 'notes-all' : 'note-more'));
      this.callbacks.onHUD(this.status());
    }

    // time skip: the "sent" line plays in full, then the sun sweeps the strip, then the result lands and its
    // line plays in full too. The skip only ends once that line is done, so nothing is cut.
    if (a.skip) {
      const s = a.skip;
      const holding = !s.sweeping && (this.talking() || s.age < .25);
      if (holding) s.age += dt;
      else { if (!s.sweeping) { s.sweeping = true; s.sweepAge = 0; } s.sweepAge += dt; }
      const k = !s.sweeping ? 0 : this.reducedMotion ? (s.sweepAge > .5 ? 1 : 0) : Math.min(1, s.sweepAge / SKIP_SECONDS);
      a.hour = START_HOUR + SLEEP_HOURS * k;
      if (!s.done && k >= 1) {
        s.done = true; s.doneAge = 0;
        if (s.clear) {
          a.gap.state = 'built'; a.gap.planks = a.zones.length;
          this.effects.play('win'); this.flash = .18;
          this.burst(a.gap.x + a.gap.w / 2, GROUND - 40, '#ffd166', 24);
          a.reply = { kind: 'clear', age: 0 };
          this.callbacks.onToast(this.callbacks.t('bridgeDone'));
          this.say('morning');
        } else {
          a.gap.state = 'crooked'; a.gap.planks = 0;
          this.effects.play('hit');
          this.shake = this.reducedMotion ? 0 : .3;
          a.reply = { kind: 'vague', age: 0 };
          this.callbacks.onToast(this.callbacks.t('dayLost'));
          this.say(this.stats.vague === 1 ? 'vague-reply' : 'vague-reply-more');
        }
        a.phase = s.clear ? 'bridge' : 'notes';
        this.callbacks.onHUD(this.status());
      }
      if (s.done) {
        s.doneAge += dt;
        if (s.doneAge > .8 && !this.talking()) {
          a.skip = null; a.hour = s.clear ? START_HOUR + SLEEP_HOURS : START_HOUR;
          // a crooked bridge is cleared away: the player can collect the rest and send again
          if (!s.clear) a.gap.state = 'open';
        }
      }
    }

    // ambient lines wait for the current one to finish
    if (a.queue.length && !this.talking() && !a.skip) this.say(a.queue.shift());

    // the gap blocks you until the clear bridge stands
    const g = a.gap;
    if (this.asyncGapBlocks() && p.x + p.w > g.x + 20 && p.x < g.x + g.w) {
      p.x = g.x + 20 - p.w;
      if (this.time - (a.gapToast || -9) > 2) { a.gapToast = this.time; this.callbacks.onToast(this.callbacks.t('asyncGapPrompt')); }
    }

    // after the bridge: the daily call, the one live moment, then the lesson
    const d = a.daily;
    if (g.state === 'built' && p.x > d.x - 280) this.say('daily');
    if (g.state === 'built' && !this.finished && p.x > d.x + 260 && !this.talking()) {
      a.phase = 'done';
      this.finished = true; this.finishTimer = 1; this.effects.play('win');
      this.callbacks.onToast(this.callbacks.t('chapterComplete'));
    }
  },

  // Story mode: pings once, sends one vague note on purpose (the lesson), collects all three pieces, sends clear.
  botAsync(c) {
    const p = this.player, a = this.async;
    const go = x => { const dx = x - (p.x + p.w / 2); if (Math.abs(dx) > 14) { c.right = dx > 0; c.left = dx < 0; return false; } return true; };
    if (a.skip) return c;
    if (a.gap.state === 'built') { c.right = true; return c; }
    if (a.slack.pings === 0) {
      if (go(a.slack.x + a.slack.w / 2)) { c.ability = true; this.botWait = .6; }
      return c;
    }
    // one vague send first: takes the first piece, goes straight to the terminal
    if (a.sent === 0) {
      const first = a.notes[0];
      if (!first.taken) { if (go(first.x + first.w / 2)) c.right = true; return c; }
      if (go(a.terminal.x + a.terminal.w / 2)) { c.ability = true; this.botWait = .6; }
      return c;
    }
    const next = a.notes.find(item => !item.taken);
    if (next) { go(next.x + next.w / 2); return c; }
    if (go(a.terminal.x + a.terminal.w / 2)) { c.ability = true; this.botWait = .6; }
    return c;
  },

  // ---- drawing ----------------------------------------------------------------------------------

  // One teammate window: sky by local hour, a sun or moon, "zzz" while asleep, a label.
  drawZoneWindow(ctx, x, label, hour, color, awake) {
    const w = 112, h = 62, y = ZONE_Y;
    const h24 = ((hour % 24) + 24) % 24;
    const day = h24 >= 6 && h24 < 18;
    const dusk = (h24 >= 5 && h24 < 7) || (h24 >= 17 && h24 < 19);
    ctx.fillStyle = day ? '#4e8ed4' : (dusk ? '#c0657a' : '#0b1430');
    ctx.fillRect(x, y, w, h);
    if (!day) { ctx.fillStyle = '#fff'; [[14, 14], [40, 30], [70, 12], [96, 36], [58, 48]].forEach(([sx, sy]) => ctx.fillRect(x + sx, y + sy, 2, 2)); }
    // sun on a path from the left horizon to the right; the moon takes the other half
    const t = day ? (h24 - 6) / 12 : ((h24 + 6) % 24) / 12;
    const sx = x + 14 + t * (w - 28), sy = y + h - 12 - Math.sin(t * Math.PI) * (h - 28);
    ctx.fillStyle = day ? '#ffd166' : '#f4efe6';
    ctx.beginPath(); ctx.arc(sx, sy, day ? 9 : 7, 0, Math.PI * 2); ctx.fill();
    if (!day) { ctx.fillStyle = '#0b1430'; ctx.beginPath(); ctx.arc(sx + 4, sy - 2, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x, y + h - 10, w, 10);
    ctx.strokeStyle = awake ? color : '#3b4b66'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = awake ? color : '#9fb3c8'; ctx.font = 'bold 9px monospace';
    ctx.fillText(label, x + w / 2, y + h - 2);
    if (!awake && !this.reducedMotion) {
      ctx.fillStyle = '#9cd2ffcc'; ctx.font = 'bold 12px monospace';
      const bob = Math.sin(this.time * 2 + x) * 3;
      ctx.fillText('z z z', x + w / 2 + 14, y + 20 + bob);
    } else if (!awake) {
      ctx.fillStyle = '#9cd2ffcc'; ctx.font = 'bold 12px monospace'; ctx.fillText('z z z', x + w / 2 + 14, y + 22);
    }
  },

  // The five windows pinned to the screen (not the world): your evening on the left, the world waking up.
  drawZoneStrip(ctx) {
    const a = this.async;
    if (!a) return;
    const gap = 8, total = a.zones.length * 112 + (a.zones.length - 1) * gap;
    const x0 = (WIDTH - total) / 2;
    a.zones.forEach((zone, i) => {
      const local = a.hour + ZONES[zone].offset;
      const h24 = ((local % 24) + 24) % 24;
      this.drawZoneWindow(ctx, x0 + i * (112 + gap), this.callbacks.t(`zone_${zone}`), local, ZONES[zone].color, h24 >= 6 && h24 < 22);
    });
    const clock = Math.floor(((a.hour % 24) + 24) % 24);
    ctx.fillStyle = '#0a1628cc'; ctx.fillRect(WIDTH / 2 - 78, ZONE_Y + 66, 156, 18);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`${this.callbacks.t('yourClock')} ${String(clock).padStart(2, '0')}:00`, WIDTH / 2, ZONE_Y + 79);
  },

  drawSlack(ctx) {
    const a = this.async, s = a.slack;
    if (a.phase !== 'ping' && a.slack.pings === 0) return;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3) * 3;
    const x = s.x, y = GROUND - 110 + bob;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, GROUND - 3, s.w - 12, 3);
    ctx.fillStyle = '#4a154b'; ctx.fillRect(x, y, s.w, s.h);
    ctx.fillStyle = '#611f69'; ctx.fillRect(x, y, s.w, 10);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText('SLACK', x + s.w / 2, y + 28);
    ctx.fillStyle = '#ffffff55'; ctx.fillRect(x + 10, y + 36, s.w - 20, 4); ctx.fillRect(x + 10, y + 44, s.w - 34, 4);
    ctx.fillStyle = '#4a154b'; ctx.fillRect(x + 12, y + s.h, 10, 8);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace';
    ctx.fillText(this.callbacks.t('slackLabel'), x + s.w / 2, y - 12);
    if (s.pings > 0) {
      ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 9px monospace';
      ctx.fillText(this.callbacks.t('seenNoReply', { count: s.pings }), x + s.w / 2, y + s.h + 22);
    }
  },

  drawNoteItem(ctx, note) {
    if (note.taken) return;
    const { x, y, w, h } = note;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3 + x) * 4;
    const by = y + bob;
    ctx.fillStyle = '#ffd16626'; ctx.beginPath(); ctx.arc(x + w / 2, by + h / 2, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, GROUND - 3, w - 12, 3);
    ctx.fillStyle = '#7a5800'; ctx.fillRect(x + 3, by + 3, w, h);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x, by, w, h);
    ctx.fillStyle = '#e8a33a'; ctx.fillRect(x, by, w, 8);
    ctx.fillStyle = '#0a1628'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t(`note_${note.kind}`), x + w / 2, by + 30);
    ctx.fillStyle = '#0a162866'; ctx.fillRect(x + 8, by + 36, w - 16, 3);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace';
    ctx.fillText(this.callbacks.t(`note_${note.kind}_head`), x + w / 2, by - 14);
  },

  drawTerminal(ctx) {
    const a = this.async, t = a.terminal;
    const x = t.x, top = GROUND - t.h;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, GROUND - 3, t.w - 12, 3);
    ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x, top + 24, t.w, t.h - 24);
    ctx.fillStyle = '#3b4252'; ctx.fillRect(x, top + 24, t.w, 8);
    ctx.fillStyle = '#4a154b'; ctx.fillRect(x - 6, top, t.w + 12, 40);
    ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x - 2, top + 4, t.w + 4, 32);
    ctx.fillStyle = '#9cd2ff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t('terminalScreen', { count: a.noteCount, max: SEND_NOTES }), x + t.w / 2, top + 24);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(x + t.w / 2 - 24, top + 46, 48, 16);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.fillText(this.callbacks.t('sendLabel'), x + t.w / 2, top + 58);
    // reply bubble after a send
    if (a.reply && a.reply.age < 6) {
      const vague = a.reply.kind === 'vague';
      ctx.globalAlpha = Math.min(1, 6 - a.reply.age);
      ctx.fillStyle = PALETTE.paper; ctx.fillRect(x - 24, top - 54, t.w + 48, 34);
      ctx.fillStyle = vague ? '#c0392b' : '#2f9e57'; ctx.font = 'bold 20px monospace';
      ctx.fillText(vague ? '?' : '✓', x + t.w / 2, top - 34);
      ctx.fillStyle = '#0a1628'; ctx.font = 'bold 8px monospace';
      ctx.fillText(this.callbacks.t(vague ? 'replyVague' : 'replyClear'), x + t.w / 2, top - 24);
      ctx.globalAlpha = 1;
    }
  },

  drawAsyncGap(ctx) {
    const a = this.async, g = a.gap;
    ctx.fillStyle = '#04080f'; ctx.fillRect(g.x, GROUND, g.w, HEIGHT - GROUND);
    ctx.fillStyle = '#ff7b3933'; ctx.fillRect(g.x, GROUND + 4, g.w, 3);
    const seg = g.w / a.zones.length;
    if (g.state === 'built') {
      a.zones.forEach((zone, i) => {
        const px = g.x + i * seg, color = ZONES[zone].color;
        ctx.fillStyle = '#4a2f0c'; ctx.fillRect(px + 8, GROUND - 2, 8, HEIGHT - GROUND);
        ctx.fillStyle = '#7a4c12'; ctx.fillRect(px, GROUND - 6, seg, 8);
        ctx.fillStyle = color; ctx.fillRect(px, GROUND - 16, seg - 2, 12);
        ctx.fillStyle = '#ffffff55'; ctx.fillRect(px, GROUND - 16, seg - 2, 3);
      });
    } else if (a.skip?.done && !a.skip.clear) {
      // crooked: two planks lie at the wrong angle, a third missing
      ctx.save(); ctx.translate(g.x + seg, GROUND - 10); ctx.rotate(.22);
      ctx.fillStyle = '#e8a33a'; ctx.fillRect(0, 0, seg - 4, 12); ctx.restore();
      ctx.save(); ctx.translate(g.x + seg * 3, GROUND - 4); ctx.rotate(-.3);
      ctx.fillStyle = '#e8a33a'; ctx.fillRect(0, 0, seg - 4, 12); ctx.restore();
    }
    if (g.state !== 'built') {
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText(this.callbacks.t('asyncGapLabel'), g.x + g.w / 2, GROUND - 110);
      ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 9px monospace';
      ctx.fillText(this.callbacks.t(a.noteCount >= SEND_NOTES ? 'readyToSend' : 'needNotes', { count: a.noteCount, max: SEND_NOTES }), g.x + g.w / 2, GROUND - 92);
    }
  },

  // The daily call: a small Zoom grid, short on purpose. Live talk is for drift and stuck work, not for context.
  drawDaily(ctx) {
    const a = this.async, d = a.daily;
    if (a.gap.state !== 'built') return;
    const x = d.x, top = GROUND - 150, w = 190, h = 138;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 4, top + h, w - 8, 3);
    ctx.fillStyle = '#10161f'; ctx.fillRect(x, top, w, h);
    ctx.strokeStyle = '#2d8cff'; ctx.lineWidth = 2; ctx.strokeRect(x, top, w, h);
    ctx.fillStyle = '#2d8cff'; ctx.fillRect(x, top, w, 18);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t('dailyTitle'), x + w / 2, top + 13);
    const colors = Object.values(ZONES).map(item => item.color);
    for (let i = 0; i < 6; i++) {
      const cx = x + 10 + (i % 3) * 58, cy = top + 26 + Math.floor(i / 3) * 52;
      ctx.fillStyle = '#1b2433'; ctx.fillRect(cx, cy, 52, 46);
      ctx.fillStyle = colors[i % colors.length]; ctx.beginPath(); ctx.arc(cx + 26, cy + 18, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx + 14, cy + 30, 24, 10);
    }
    ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 9px monospace';
    ctx.fillText(this.callbacks.t('dailyNote'), x + w / 2, top - 10);
  },

  drawAsyncPrompts(ctx) {
    const a = this.async;
    if (!a || this.finished || this.blocking() || a.skip) return;
    if (this.nearSlack()) this.drawPrompt(ctx, a.slack.x + a.slack.w / 2, GROUND - 190, this.callbacks.t('pingPrompt'));
    else if (this.nearTerminal()) this.drawPrompt(ctx, a.terminal.x + a.terminal.w / 2, GROUND - a.terminal.h - 90, this.callbacks.t('sendPrompt', { count: a.noteCount, max: SEND_NOTES }));
  },

  // Dim the street while the sun sweeps: a night-to-morning wash makes the time skip readable at a glance.
  drawAsyncSkip(ctx) {
    const s = this.async?.skip;
    if (!s) return;
    if (s.done) return;
    const k = s.sweeping ? (this.reducedMotion ? 1 : Math.min(1, s.sweepAge / SKIP_SECONDS)) : 0;
    const dark = Math.sin(k * Math.PI) * .45;
    ctx.fillStyle = `rgba(5,11,20,${dark})`; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t('hoursLater'), WIDTH / 2, 215);
  }
};

export const asyncHooks = {
  ownsExit: true,
  noShoot: true,

  create(level) { this.async = this.createAsync(level); },

  status() { return this.async.phase === 'ping' ? '' : this.callbacks.t('notesCount', { count: this.async.noteCount, max: SEND_NOTES }); },

  bot(c) { return this.botAsync(c); },

  ability() {
    if (this.useAsyncAbility()) this.player.cooldown = .5;
    return true;
  },

  frozen() { return Boolean(this.async.skip); },

  deck() { return this.asyncDeck(); },

  update(dt) { this.updateAsync(dt); },

  drawBack(ctx) {
    const a = this.async;
    this.drawAsyncGap(ctx);
    this.drawSlack(ctx);
    for (const note of a.notes) this.drawNoteItem(ctx, note);
    this.drawTerminal(ctx);
    this.drawDaily(ctx);
  },

  drawFront(ctx) {
    // world-space prompts first, then the screen-space strip and time-skip wash
    this.drawAsyncPrompts(ctx);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawAsyncSkip(ctx);
    this.drawZoneStrip(ctx);
    ctx.restore();
  }
};
