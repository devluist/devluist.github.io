// Chapter 00 · Paths: classmates, the Python book, the PHP character.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { WIDTH, GROUND, DOOR_W } from '../constants.js';

export const PathsMethods = {
  drawClassmate(ctx, person) {
    const x = person.x, y = GROUND - 38;
    const step = this.reducedMotion ? 0 : Math.sin(this.time * 12 + x) * 2;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 2, GROUND - 2, 20, 3);
    ctx.fillStyle = '#1b2433'; ctx.fillRect(x + 5, y + 28 + step, 5, 10 - step); ctx.fillRect(x + 14, y + 28 - step, 5, 10 + step);
    ctx.fillStyle = person.shirt; ctx.fillRect(x + 2, y + 13, 20, 16);
    ctx.fillStyle = '#ffffff22'; ctx.fillRect(x + 2, y + 13, 20, 3);
    ctx.fillStyle = person.tone; ctx.fillRect(x + 4, y, 16, 14);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 3, y - 2, 18, 5); ctx.fillRect(x + 14, y + 5, 3, 3);
    ctx.fillStyle = '#777bb4'; ctx.fillRect(x + 6, y + 18, 12, 6);
  },

  drawBook(ctx, book) {
    const bob = book.landed && !this.reducedMotion ? Math.sin(this.time * 5) * 3 : 0;
    const { x } = book, y = book.y + bob;
    ctx.fillStyle = '#ffd43b33'; ctx.beginPath(); ctx.arc(x + 17, y + 15, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#13304d'; ctx.fillRect(x + 3, y + 3, 34, 30);
    ctx.fillStyle = '#3776ab'; ctx.fillRect(x, y, 34, 30);
    ctx.fillStyle = '#f4efe6'; ctx.fillRect(x + 30, y + 2, 4, 26);
    ctx.fillStyle = '#ffd43b'; ctx.fillRect(x + 4, y + 4, 22, 5);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText('PY', x + 15, y + 22);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.fillText(this.callbacks.t('bookLabel'), x + 17, y - 14);
  },

  drawPhp(ctx, php) {
    const { x, y } = php;
    ctx.textAlign = 'center';
    const purple = '#777bb4', dark = '#4f5b93';
    const idle = this.reducedMotion ? 0 : Math.sin(this.time * 2) * 1.5;
    ctx.fillStyle = '#0005'; ctx.fillRect(x + 2, y + php.h - 2, 54, 3);
    ctx.fillStyle = dark; ctx.fillRect(x + 8, y + 36, 9, 14); ctx.fillRect(x + 34, y + 36, 9, 14);
    ctx.fillStyle = purple; ctx.fillRect(x + 4, y + 14 + idle, 44, 26);
    ctx.fillStyle = '#ffffff22'; ctx.fillRect(x + 4, y + 14 + idle, 44, 5);
    ctx.fillStyle = dark; ctx.fillRect(x + 4, y + 35 + idle, 44, 5);
    ctx.fillStyle = purple; ctx.fillRect(x + 36, y + 4 + idle, 20, 22);
    ctx.fillStyle = dark; ctx.fillRect(x + 32, y + 8 + idle, 8, 16);
    ctx.fillStyle = purple; ctx.fillRect(x + 52, y + 20 + idle, 6, 16);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 47, y + 10 + idle, 4, 4);
    ctx.fillStyle = '#f4efe6'; ctx.font = 'bold 11px monospace'; ctx.fillText('php', x + 20, y + 31 + idle);
    ctx.fillStyle = '#c0392b'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 6 + i * 8, y + 2 + idle, 7, 14);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 4, y + 8 + idle, 28, 3);
    ctx.strokeStyle = '#d8c9a3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 17, y + 2 + idle); ctx.quadraticCurveTo(x + 14, y - 10, x + 22, y - 14); ctx.stroke();
    // the fuse is already lit — a quiet hint for what happens after you leave
    if (Math.floor(this.time * 8) % 2) { ctx.fillStyle = '#ffd166'; ctx.fillRect(x + 19, y - 18, 6, 6); }
    ctx.fillStyle = '#9aa0d8'; ctx.font = 'bold 9px monospace'; ctx.fillText('v2026', x + 28, y - 26);
  }
};

// Doors, rooms (Java is heavy, PHP has the lit fuse, Ruby is pleasant), classmates walking into PHP.
export const pathsHooks = {
  create(level) {
    const phpDoor = level.php ? this.doors[level.php.door] : null;
    this.crowd = phpDoor ? [0, 1, 2].map(i => ({ x: phpDoor.x - 230 + i * 46, tone: ['#7d5a44', '#c98f68', '#a06d4f'][i], shirt: ['#5a7d9a', '#9a5a7d', '#7d9a5a'][i], gone: false, delay: i * .35 })) : [];
  },

  speed(base) { return this.heavy > 0 ? 70 : base; },

  update(dt) {
    const p = this.player;
    if (this.room) {
      if (this.room.kind === 'java' && !this.reducedMotion && Math.random() < dt * 6) this.smoke(560 + Math.random() * 40, GROUND - 80, '#6b7280');
      return;
    }
    const phpDoor = this.level.php ? this.doors[this.level.php.door] : null;
    for (const person of this.crowd) {
      if (person.gone || p.x < phpDoor.x - 480) continue;
      person.delay -= dt;
      if (person.delay <= 0) person.x += 110 * dt;
      if (person.x > phpDoor.x + DOOR_W / 2 - 10) person.gone = true;
    }
    for (const door of this.doors) {
      if (door.fuse > 0 && (door.fuse -= dt) <= 0) {
        door.exploded = true; this.shake = .7; this.effects.play('boom'); this.flash = .22;
        const cx = door.x + DOOR_W / 2, cy = door.y + 70;
        this.burst(cx, cy, '#ffffff', 10); this.burst(cx, cy, '#ffd166', 28); this.burst(cx, cy, '#ff7b39', 26); this.burst(cx, cy, '#777bb4', 14);
        for (let i = 0; i < 18; i++) this.smoke(door.x + Math.random() * DOOR_W, door.y + 10 + Math.random() * 100, '#3a3d46', 18);
        this.say('php-cve');
      }
      if (door.exploded && !this.reducedMotion) {
        const cx = door.x + DOOR_W / 2;
        if (Math.random() < dt * 14) this.smoke(cx - 30 + Math.random() * 60, door.y + 40, '#2e3038', 16, 90);
        if (Math.random() < dt * 8) this.smoke(cx - 40 + Math.random() * 80, door.y + 70, '#5b606c', 12, 60);
        if (Math.random() < dt * 10) this.particles.push({ x: cx - 40 + Math.random() * 80, y: GROUND - 20, vx: (Math.random() - .5) * 40, vy: -70 - Math.random() * 90, life: .5 + Math.random() * .5, color: Math.random() < .5 ? '#ffd166' : '#ff7b39', size: 4, ember: true });
      }
    }
  },

  drawWorld(ctx) {
    for (const person of this.crowd) if (!person.gone) this.drawClassmate(ctx, person);
  },

  drawMid(ctx) {
    for (const door of this.doors) if (door.exploded) this.drawBlownSign(ctx, door);
  },

  enterRoom(room) {
    this.heavy = room.kind === 'java' ? 1 : 0;
    if (room.kind === 'php') {
      room.php = { x: 640, y: GROUND - 50, w: 56, h: 50, state: 'idle' };
      room.crowd = this.crowd.map((person, i) => ({ ...person, x: 380 + i * 56 }));
    }
  },

  exitRoom(door) {
    this.heavy = 0;
    if (door.kind === 'php') door.fuse = .8;
  },

  drawRoom(ctx, room) {
    if (room.kind === 'java') {
      const lx = 520, ly = GROUND - 70;
      ctx.fillStyle = '#3b2a1a'; ctx.fillRect(lx - 40, ly + 30, 160, 10); ctx.fillRect(lx - 30, ly + 40, 8, 30); ctx.fillRect(lx + 102, ly + 40, 8, 30);
      ctx.fillStyle = '#4b5563'; ctx.fillRect(lx, ly - 34, 84, 56); ctx.fillStyle = '#111827'; ctx.fillRect(lx + 5, ly - 29, 74, 46);
      ctx.fillStyle = '#6b7280'; ctx.fillRect(lx - 8, ly + 22, 100, 8);
      ctx.fillStyle = '#e76f00'; ctx.font = 'bold 10px monospace'; ctx.fillText('JVM', lx + 42, ly - 12);
      ctx.fillStyle = '#1f2937'; ctx.fillRect(lx + 12, ly - 2, 60, 6);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(lx + 12, ly - 2, 60 * (.85 + .1 * Math.sin(this.time * 2)), 6);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 14px monospace'; ctx.fillText(this.callbacks.t('javaRoom'), WIDTH / 2, 150);
    } else if (room.kind === 'php') {
      ctx.fillStyle = '#0a1628'; ctx.fillRect(WIDTH / 2 - 150, 128, 300, 34);
      ctx.fillStyle = '#9aa0d8'; ctx.font = 'bold 14px monospace'; ctx.fillText('<?php echo "hello"; ?>', WIDTH / 2, 151);
      for (const person of room.crowd) this.drawClassmate(ctx, person);
      this.drawPhp(ctx, room.php);
    } else if (room.kind === 'ruby') {
      // a perfectly pleasant, forgettable room: a plant, a mug, a shrug
      const px = 560;
      ctx.fillStyle = '#3b1a18'; ctx.fillRect(px - 60, GROUND - 40, 150, 8); ctx.fillRect(px - 52, GROUND - 32, 8, 32); ctx.fillRect(px + 74, GROUND - 32, 8, 32);
      ctx.fillStyle = '#d9d2c3'; ctx.fillRect(px - 10, GROUND - 58, 18, 18); ctx.fillRect(px + 8, GROUND - 54, 5, 9);
      ctx.fillStyle = '#6b4a3a'; ctx.fillRect(px - 8, GROUND - 56, 14, 4);
      ctx.fillStyle = '#7a3b2e'; ctx.fillRect(px + 130, GROUND - 46, 34, 46);
      ctx.fillStyle = '#3f7d4a'; ctx.fillRect(px + 136, GROUND - 82, 6, 38); ctx.fillRect(px + 148, GROUND - 96, 6, 52); ctx.fillRect(px + 124, GROUND - 70, 14, 6); ctx.fillRect(px + 154, GROUND - 78, 16, 6);
      ctx.fillStyle = '#cc342d'; ctx.fillRect(px - 150, 210, 54, 54);
      ctx.fillStyle = '#ffffff22'; ctx.fillRect(px - 150, 210, 54, 6);
      ctx.fillStyle = '#4d1411'; ctx.fillRect(px - 138, 224, 30, 4); ctx.fillRect(px - 138, 234, 22, 4);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 14px monospace'; ctx.fillText(this.callbacks.t('rubyRoom'), WIDTH / 2, 150);
    }
  }
};
