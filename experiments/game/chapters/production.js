// Chapter 03 · Mistakes and wit: JS Fatigue crates, servers ransom room, Friday relay room.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { WIDTH, GROUND, overlaps, CRATE_STYLE } from '../constants.js';

export const ProductionMethods = {
  // Story mode, JS Fatigue street: grabs React and one more crate (to feel the slowdown), then walks on.
  botFatigue(c) {
    const p = this.player;
    c.right = true;
    const want = this.crates.find(item => item.state === 'idle' && item.fall <= 0 && (item.kind === 'react' || item.kind === 'vue') && item.x > p.x - 40);
    const wanted = this.carried.length < 2 ? want : null;
    if (wanted && wanted.x - p.x < 220 && p.grounded && wanted.y + wanted.h > p.y) { c.jump = false; }
    if (wanted) { const dx = wanted.x - p.x; c.right = dx > 4; c.left = dx < -4; }
    if (this.carried.length === 2 && this.carried[1] === 'vue' && p.x > 1180 && !this.botDropped) { this.botDropped = true; c.ability = true; this.botWait = .5; }
    return c;
  },

  // ---- Chapter 03: JS Fatigue street --------------------------------------------------------
  // Frameworks fall from the cloud as you walk under it. Touch one to carry it (slower); X drops the last.
  updateFatigue(dt) {
    if (!this.cloud) return;
    const p = this.player;
    const { x, w } = this.cloud;
    if (!this.fatigueDone) {
      if (p.x > x - 260) this.say('fatigue');
      for (const item of this.crates) {
        if (item.state === 'idle' && item.fall > 0) { item.fall = Math.max(0, item.fall - dt * 900); }
        if (item.state === 'idle' && p.x > item.x - 360 && item.fall === 0 && !item.dropped) { item.dropped = true; item.fall = 420; }
        if (item.state === 'idle' && item.fall <= 0 && overlaps(p, item)) this.pickCrate(item);
      }
      for (const item of this.ecoCrates || []) {
        if (item.state === 'idle' && item.fall > 0) item.fall = Math.max(0, item.fall - dt * 900);
        if (item.state === 'idle' && item.fall <= 0 && overlaps(p, item)) this.pickCrate(item, true);
      }
      if (p.x > x + w + 120) this.finishFatigue();
    }
    // spawn the React ecosystem once React is carried and the cloud is passed
    if (!this.fatigueDone && this.carried.includes('react') && !this.ecoSpawned && p.x > x + w - 40) {
      this.ecoSpawned = true;
      this.ecoCrates = (this.level.ecosystem || []).map((label, i) => ({ kind: 'eco', label, x: x + w + 40 + i * 70, y: GROUND - 40, w: 44, h: 40, state: 'idle', fall: 320 + i * 60 }));
      this.say('react-eco');
    }
    for (const item of this.dropped || []) { item.vy += 900 * dt; item.y += item.vy * dt; if (item.y + item.h >= GROUND) { item.y = GROUND - item.h; item.vy = 0; } item.age += dt; }
    this.dropped = (this.dropped || []).filter(item => item.age < 2.2);
  },

  pickCrate(item, eco = false) {
    item.state = 'carried';
    this.carried.push(eco ? 'eco' : item.kind);
    this.stats.crates = this.carried.length;
    this.effects.play('coin');
    this.burst(item.x + 22, item.y + 20, eco ? '#9fb3c8' : (CRATE_STYLE[item.kind]?.color || '#ffd166'), 8);
    this.callbacks.onToast(this.callbacks.t(this.carried.length > 1 ? 'getsHeavier' : 'pickedUp', { label: eco ? item.label : CRATE_STYLE[item.kind].label }));
    if (item.kind === 'react') this.say('react');
    else if (!eco && !this.stats.sayOther) { this.stats.sayOther = true; this.say('other'); }
    this.callbacks.onHUD(this.status());
  },

  dropCrate() {
    const kind = this.carried.pop();
    const p = this.player;
    this.effects.play('hit');
    this.dropped = this.dropped || [];
    this.dropped.push({ x: p.x - 10, y: p.y, w: 44, h: 40, vy: -200, age: 0, kind });
    // return the crate to the street so it is not lost forever
    const all = [...this.crates, ...(this.ecoCrates || [])];
    const crate = [...all].reverse().find(item => item.state === 'carried' && (kind === 'eco' || item.kind === kind));
    if (crate) { crate.state = 'gone'; }
    this.callbacks.onToast(this.callbacks.t('droppedOne'));
    this.callbacks.onHUD(this.status());
  },

  finishFatigue() {
    this.fatigueDone = true;
    this.stats.crates = this.carried.length;
    this.stats.pickedReact = this.carried.includes('react');
    this.say(this.carried.includes('react') ? 'react-ok' : 'react-late');
    this.carried = [];
    this.callbacks.onHUD(this.status());
  },

  // ---- Chapter 03: rooms ---------------------------------------------------------------------

  // X inside a room: grab the default password, drop+recreate the DB, send the email, relay the page.
  useRoomAbility() {
    const p = this.player, room = this.room, center = p.x + p.w / 2;
    if (room.kind === 'servers') {
      if (room.state === 'idle' && Math.abs(center - room.pass.x) < 60) {
        // "good enough for a 2-day demo": keep the default password. The bot lands on the DB rack.
        room.state = 'attack'; room.age = 0; room.bot.active = true; room.bot.y = -60;
        this.effects.play('coin');
        this.callbacks.onToast(this.callbacks.t('passwordKept'));
        return true;
      }
      if (room.state === 'ransom' && Math.abs(center - room.db.x) < 90 && !this.blocking()) {
        room.state = 'recreating'; room.age = 0;
        this.effects.play('win');
        this.callbacks.onToast(this.callbacks.t('dropRecreate'));
        return true;
      }
      return false;
    }
    if (room.kind === 'friday') {
      if (room.state === 'idle' && Math.abs(center - room.relay.x) < 80) {
        room.state = 'relaying'; room.age = 0; this.effects.play('shoot');
        this.say('relay');
        return true;
      }
    }
    return false;
  },

  updateProduction(dt) {
    const room = this.room;
    if (!room) return;
    room.age += dt;
    const p = this.player;
    if (room.kind === 'servers') {
      if (room.state === 'attack') {
        room.bot.x = room.db.x - 20; room.bot.y = Math.min(0, (room.bot.y ?? -60) + 420 * dt);
        if (room.bot.y >= 0 && room.age > .25) {
          room.state = 'ransom'; room.age = 0; room.db.locked = true; this.stats.ransom = true;
          this.effects.play('hit'); this.shake = this.reducedMotion ? 0 : .35; this.flash = .15;
          this.burst(room.db.x, GROUND - 150, '#ff7b39', 16);
          this.say('ransom');
        }
      } else if (room.state === 'recreating') {
        if (room.age > 1.6 && !this.blocking()) {
          room.state = 'fixed'; room.db.locked = false; room.bot.active = false;
          this.burst(room.db.x, GROUND - 50, '#7bd88f', 20);
          this.say('recovered');
        }
      }
    } else if (room.kind === 'friday') {
      if (room.state === 'relaying') {
        room.packet = Math.min(1, room.age / 2.2);
        if (room.age > 2.4 && !this.blocking()) {
          room.state = 'live'; room.age = 0; this.effects.play('win'); this.burst(WIDTH - 140, GROUND - 120, '#ffd166', 22);
        }
      }
    }
  },

  // ---- Chapter 03 drawing --------------------------------------------------------------------
  // A framework crate: coloured lid, label on top. `eco` crates are the React ecosystem (grey, labelled).
  drawCrate(ctx, item, x, y, eco = false) {
    const style = CRATE_STYLE[item.kind];
    const color = eco ? '#9fb3c8' : style.color;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 3, y + 3, item.w, item.h);
    ctx.fillStyle = '#3b4252'; ctx.fillRect(x, y, item.w, item.h);
    ctx.fillStyle = color; ctx.fillRect(x, y, item.w, 8);
    ctx.fillStyle = '#ffffff22'; ctx.fillRect(x + 3, y + 11, item.w - 6, 3);
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x + 4, y + 16, item.w - 8, 18);
    ctx.fillStyle = color; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillText((eco ? item.label : style.label).slice(0, 7), x + item.w / 2, y + 28);
  },

  drawCloud(ctx) {
    const { x, w } = this.cloud;
    const drift = this.reducedMotion ? 0 : Math.sin(this.time * .6) * 8;
    ctx.fillStyle = '#5b6678'; 
    for (let i = 0; i < 9; i++) {
      const cx = x + 40 + i * (w - 80) / 8 + (i % 2 ? drift : -drift), cy = 150 + (i % 3) * 16 - Math.sin(i * 1.3) * 10;
      ctx.beginPath(); ctx.arc(cx, cy, 44 + (i % 3) * 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7a869a';
    for (let i = 0; i < 9; i++) {
      const cx = x + 40 + i * (w - 80) / 8 + (i % 2 ? drift : -drift), cy = 140 + (i % 3) * 16 - Math.sin(i * 1.3) * 10;
      ctx.beginPath(); ctx.arc(cx, cy, 38 + (i % 3) * 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t('jsFatigue'), x + w / 2, 156);
  },

  drawFatigue(ctx) {
    if (this.cloud && !this.fatigueDone) this.drawCloud(ctx);
    else if (this.cloud) {
      // the cloud thins out once you are past it
      ctx.globalAlpha = .25; this.drawCloud(ctx); ctx.globalAlpha = 1;
    }
    for (const item of this.crates) {
      if (item.state !== 'idle' || !item.dropped) continue;
      const y = item.y - item.fall;
      this.drawCrate(ctx, item, item.x, y);
    }
    for (const item of this.ecoCrates || []) {
      if (item.state !== 'idle') continue;
      this.drawCrate(ctx, item, item.x, item.y - item.fall, true);
    }
    for (const item of this.dropped || []) { ctx.globalAlpha = Math.max(0, 1 - item.age / 2.2); this.drawCrate(ctx, item, item.x, item.y, item.kind === 'eco'); ctx.globalAlpha = 1; }
  },

  // Stack of carried crates on the player's back; bends the knees a little as it grows.
  drawCarried(ctx, p) {
    if (this.fatigueDone || !this.carried.length) return;
    const sway = this.reducedMotion ? 0 : Math.sin(this.time * 7) * Math.min(3, this.carried.length * .6);
    this.carried.forEach((kind, i) => {
      const item = { w: 30, h: 22, kind: kind === 'eco' ? 'react' : kind, label: kind };
      const x = p.x - 4 + (i % 2 ? 3 : -2) + sway, y = p.y - 8 - i * 22;
      const style = CRATE_STYLE[item.kind];
      ctx.fillStyle = '#3b4252'; ctx.fillRect(x, y, 30, 22);
      ctx.fillStyle = kind === 'eco' ? '#9fb3c8' : style.color; ctx.fillRect(x, y, 30, 5);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(x + 2, y + 8, 26, 11);
      ctx.fillStyle = kind === 'eco' ? '#9fb3c8' : style.color; ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center';
      ctx.fillText(kind === 'eco' ? '+LIB' : style.label.slice(0, 6), x + 15, y + 17);
    });
  },

  drawServer(ctx, x, locked, label, ok = false) {
    const top = GROUND - 150;
    ctx.fillStyle = '#0006'; ctx.fillRect(x - 40, GROUND - 3, 100, 3);
    ctx.fillStyle = '#2a2f3a'; ctx.fillRect(x - 40, top, 90, 150);
    ctx.fillStyle = '#3b4252'; ctx.fillRect(x - 40, top, 90, 8);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x - 32, top + 18 + i * 28, 74, 20);
      const blink = this.reducedMotion || Math.floor(this.time * 3 + i) % 2;
      ctx.fillStyle = locked ? '#ff7b39' : (ok ? '#7bd88f' : (blink ? '#7bd88f' : '#3a5b45')); ctx.fillRect(x + 32, top + 24 + i * 28, 5, 5);
    }
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
    ctx.fillText(label, x + 5, top - 12);
    if (locked) {
      ctx.fillStyle = '#0a1628'; ctx.fillRect(x - 28, top + 56, 66, 34);
      ctx.strokeStyle = '#ff7b39'; ctx.lineWidth = 2; ctx.strokeRect(x - 28, top + 56, 66, 34);
      ctx.fillStyle = '#ff7b39'; ctx.font = 'bold 8px monospace';
      ctx.fillText(this.callbacks.t('depositBtc'), x + 5, top + 70); ctx.fillText(this.callbacks.t('dbLocked'), x + 5, top + 82);
    }
  },

  drawRansomBot(ctx, bot) {
    const x = bot.x, y = GROUND - 190 + (bot.y || 0), step = this.reducedMotion ? 0 : Math.sin(this.time * 14) * 2;
    ctx.fillStyle = '#1b1020'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 6 + i * 10, y + 28 + (i % 2 ? step : -step), 4, 8);
    ctx.fillStyle = '#5b1d2e'; ctx.fillRect(x, y + 8, 40, 22);
    ctx.fillStyle = '#8a2a44'; ctx.fillRect(x, y + 8, 40, 5);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(x + 7, y + 16, 8, 6); ctx.fillRect(x + 24, y + 16, 8, 6);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 9, y + 18, 3, 3); ctx.fillRect(x + 26, y + 18, 3, 3);
    ctx.fillStyle = '#ff7b39'; ctx.fillRect(x + 18, y, 4, 8); ctx.fillRect(x + 14, y - 3, 12, 4);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText('BOT', x + 20, y - 8);
  },

  drawServersRoom(ctx) {
    const room = this.room;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 14px monospace';
    ctx.fillText(this.callbacks.t('serversRoom'), WIDTH / 2, 130);
    // the Laradock demo container + its default password
    const pass = room.pass;
    const fixedNow = room.state === 'fixed';
    const glow = this.reducedMotion ? .35 : .35 + .25 * Math.sin(this.time * 4);
    if (room.state === 'idle') { ctx.fillStyle = `rgba(255,209,102,${glow})`; ctx.beginPath(); ctx.arc(pass.x, GROUND - 56, 46, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#0a1628'; ctx.fillRect(pass.x - 62, GROUND - 92, 124, 56);
    ctx.strokeStyle = fixedNow ? '#7bd88f' : '#ff7b39'; ctx.lineWidth = 2; ctx.strokeRect(pass.x - 62, GROUND - 92, 124, 56);
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 8px monospace'; ctx.fillText('LARADOCK · .env', pass.x, GROUND - 78);
    if (fixedNow) {
      ctx.fillStyle = '#7bd88f'; ctx.font = 'bold 9px monospace'; ctx.fillText('DB_PASSWORD=', pass.x, GROUND - 62); ctx.fillText('•••••• (long, hashed)', pass.x, GROUND - 48);
    } else {
      ctx.fillStyle = '#ff7b39'; ctx.font = 'bold 10px monospace'; ctx.fillText('DB_PASSWORD=root', pass.x, GROUND - 58);
      ctx.fillStyle = '#9fb3c8'; ctx.font = 'bold 8px monospace'; ctx.fillText(this.callbacks.t('twoDayTest'), pass.x, GROUND - 44);
    }
    const recreating = room.state === 'recreating';
    this.drawServer(ctx, room.db.x, room.db.locked && !recreating, 'DB', fixedNow);
    if (recreating) {
      const k = Math.min(1, room.age / 1.6);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(room.db.x - 52, GROUND - 200, 110, 20);
      ctx.fillStyle = '#7bd88f'; ctx.fillRect(room.db.x - 50, GROUND - 198, 106 * k, 16);
      ctx.fillStyle = '#0a1628'; ctx.font = 'bold 9px monospace'; ctx.fillText(k < .5 ? 'DROP DATABASE…' : 'CREATE · NEW PASSWORD', room.db.x + 3, GROUND - 186);
    }
    if (room.bot.active) this.drawRansomBot(ctx, room.bot);
    if (room.state === 'ransom') {
      ctx.fillStyle = '#0a1628'; ctx.fillRect(room.db.x - 110, GROUND - 222, 220, 28);
      ctx.strokeStyle = '#ff7b39'; ctx.lineWidth = 2; ctx.strokeRect(room.db.x - 110, GROUND - 222, 220, 28);
      ctx.fillStyle = '#ff7b39'; ctx.font = 'bold 10px monospace'; ctx.fillText(this.callbacks.t('ransomNote'), room.db.x, GROUND - 204);
    }
    // prompts
    const center = this.player.x + this.player.w / 2;
    if (room.state === 'idle' && Math.abs(center - pass.x) < 60) this.drawPrompt(ctx, pass.x, GROUND - 150, this.callbacks.t('keepPrompt'));
    if (room.state === 'ransom' && Math.abs(center - room.db.x) < 90 && !this.blocking()) this.drawPrompt(ctx, room.db.x, GROUND - 258, this.callbacks.t('recreatePrompt'));
  },

  drawFridayRoom(ctx) {
    const room = this.room;
    ctx.textAlign = 'center';
    // split window: daylight in Venezuela (left), night in Spain (right)
    const wx = 200, wy = 232, ww = 330, wh = 120;
    ctx.fillStyle = '#0a1628'; ctx.fillRect(wx - 6, wy - 6, ww + 12, wh + 12);
    const day = ctx.createLinearGradient(0, wy, 0, wy + wh); day.addColorStop(0, '#6ec3ff'); day.addColorStop(1, '#ffd9a0');
    ctx.fillStyle = day; ctx.fillRect(wx, wy, ww / 2 - 2, wh);
    const night = ctx.createLinearGradient(0, wy, 0, wy + wh); night.addColorStop(0, '#050b14'); night.addColorStop(1, '#1d2a4a');
    ctx.fillStyle = night; ctx.fillRect(wx + ww / 2 + 2, wy, ww / 2 - 2, wh);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(wx + 80, wy + 40, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4efe6'; ctx.beginPath(); ctx.arc(wx + ww - 60, wy + 36, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#050b14'; ctx.beginPath(); ctx.arc(wx + ww - 55, wy + 33, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffffaa'; [[30, 20], [70, 60], [110, 30], [130, 80], [50, 90], [140, 45]].forEach(([dx, dy]) => ctx.fillRect(wx + ww / 2 + 4 + dx, wy + dy, 2, 2));
    ctx.fillStyle = '#0a1628'; ctx.fillRect(wx + ww / 2 - 2, wy, 4, wh);
    ctx.fillStyle = '#0a1628'; ctx.font = 'bold 11px monospace'; ctx.fillText(this.callbacks.t('venezuelaDay'), wx + ww / 4, wy + wh - 10);
    ctx.fillStyle = PALETTE.paper; ctx.fillText(this.callbacks.t('spainNight'), wx + ww * .75, wy + wh - 10);
    ctx.fillStyle = PALETTE.gold; ctx.font = 'bold 14px monospace'; ctx.fillText(this.callbacks.t('fridayEvening'), wx + ww / 2, 216);

    // my laptop
    const lx = room.laptop.x;
    ctx.fillStyle = '#0006'; ctx.fillRect(lx - 40, GROUND - 3, 100, 3);
    ctx.fillStyle = '#3b4252'; ctx.fillRect(lx - 38, GROUND - 42, 76, 8); ctx.fillRect(lx - 32, GROUND - 34, 6, 34); ctx.fillRect(lx + 26, GROUND - 34, 6, 34);
    ctx.fillStyle = '#2a2f3a'; ctx.fillRect(lx - 24, GROUND - 78, 48, 36); ctx.fillStyle = '#0d1b2a'; ctx.fillRect(lx - 20, GROUND - 74, 40, 28);
    ctx.fillStyle = '#9cd2ff'; ctx.font = 'bold 8px monospace'; ctx.fillText(this.callbacks.t('myLaptop'), lx, GROUND - 56);
    // relay: server A (access) in the middle, server B (whitelist) on the right
    const rx = room.relay.x, bx = WIDTH - 110;
    this.drawServer(ctx, rx, false, this.callbacks.t('serverA'), true);
    const live = room.state === 'live';
    this.drawServer(ctx, bx, false, this.callbacks.t('serverB'), live);
    ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#7bd88f'; ctx.fillText(this.callbacks.t('accessOk'), rx + 5, GROUND - 138);
    ctx.fillStyle = live ? '#7bd88f' : '#ff7b39'; ctx.fillText(live ? this.callbacks.t('pageLive') : this.callbacks.t('ipPending'), bx + 5, GROUND - 138);
    if (!live) {
      ctx.fillStyle = '#0a1628'; ctx.fillRect(bx - 28, GROUND - 100, 66, 28);
      ctx.strokeStyle = '#ff7b39'; ctx.lineWidth = 2; ctx.strokeRect(bx - 28, GROUND - 100, 66, 28);
      ctx.fillStyle = '#ff7b39'; ctx.fillText('IP ✗', bx + 5, GROUND - 82);
    }
    // the page travelling A → B over SSH
    if (room.state === 'relaying' || live) {
      const k = live ? 1 : room.packet;
      const px = rx + 40 + (bx - 40 - rx - 40) * k, py = GROUND - 100 - Math.sin(k * Math.PI) * 50;
      ctx.strokeStyle = '#ffd16688'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(rx + 50, GROUND - 100); ctx.quadraticCurveTo((rx + bx) / 2, GROUND - 190, bx - 40, GROUND - 100); ctx.stroke(); ctx.setLineDash([]);
      if (!live) { ctx.fillStyle = PALETTE.paper; ctx.fillRect(px - 14, py - 10, 28, 20); ctx.fillStyle = '#0a1628'; ctx.font = 'bold 7px monospace'; ctx.fillText('.html', px, py + 3); }
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 9px monospace'; ctx.fillText('SSH', (rx + bx) / 2, GROUND - 168);
    }

    // prompts
    const center = this.player.x + this.player.w / 2;
    if (room.state === 'idle' && Math.abs(center - room.relay.x) < 80 && !this.blocking()) this.drawPrompt(ctx, rx, GROUND - 168, this.callbacks.t('relayPrompt'));
  }
};

// Rooms of this chapter, keyed by door kind.
const ROOMS = {
  servers: room => Object.assign(room, { walked: false, db: { x: 330, locked: false }, pass: { x: 700 }, bot: { x: 0, y: -60, active: false } }),
  friday: room => Object.assign(room, { laptop: { x: 300 }, relay: { x: 620 }, packet: null })
};

export const productionHooks = {
  create(level) {
    this.crates = (level.crates || []).map(item => ({ ...item, y: GROUND - 40, w: 44, h: 40, state: 'idle', fall: 0 }));
    this.carried = [];
    this.fatigueDone = false;
    this.cloud = level.cloud;
  },

  status() { return !this.fatigueDone && this.carried.length ? this.callbacks.t('carryCount', { count: this.carried.length }) : ''; },

  speed(base) { return Math.max(110, base - (this.fatigueDone ? 0 : this.carried.length) * 32); },

  bot(c) { return this.fatigueDone ? null : this.botFatigue(c); },

  ability() {
    if (this.fatigueDone || !this.carried.length || this.nearDoor()) return false;
    this.dropCrate(); this.player.cooldown = .3;
    return true;
  },

  update(dt) { this.updateFatigue(dt); this.updateProduction(dt); },

  drawBack(ctx) { this.drawFatigue(ctx); },

  drawFront(ctx) { this.drawCarried(ctx, this.player); },

  enterRoom(room) { room.untitled = true; ROOMS[room.kind]?.(room); },

  exitRoom(door) {
    if (door.kind === 'friday') { this.finished = true; this.finishTimer = .8; this.callbacks.onToast(this.callbacks.t('chapterComplete')); }
  },

  roomMayExit(room) {
    if (room.kind === 'servers') return room.state === 'fixed';
    if (room.kind === 'friday') return room.state === 'live';
    return true;
  },

  roomAbility() { return this.useRoomAbility(); },

  // Story mode inside rooms: does the key action of each room, then goes back out.
  botRoom(c, room) {
    const p = this.player;
    const goTo = x => { if (Math.abs(p.x - x) > 8) { c.right = p.x < x; c.left = p.x > x; return false; } return true; };
    const leave = () => { if (p.x > 70) c.left = true; else { c.ability = true; this.botWait = .4; } return c; };
    if (room.kind === 'servers') {
      if (room.state === 'idle') { if (goTo(room.pass.x)) { c.ability = true; this.botWait = .6; } return c; }
      if (room.state === 'ransom') { if (goTo(room.db.x - 50)) { c.ability = true; this.botWait = .5; } return c; }
      return room.state === 'fixed' ? leave() : c;
    }
    if (room.kind === 'friday') {
      if (room.state === 'idle') { if (goTo(room.relay.x)) { c.ability = true; this.botWait = .5; } return c; }
      return room.state === 'live' ? leave() : c;
    }
    return null;
  },

  drawRoom(ctx, room) {
    if (room.kind === 'servers') this.drawServersRoom(ctx);
    else if (room.kind === 'friday') this.drawFridayRoom(ctx);
  }
};
