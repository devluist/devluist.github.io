// Shared world drawing: sky, skyline, prompts, goal, player and enemies.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { WIDTH, GROUND } from '../constants.js';

export const WorldMethods = {
  drawBackground(ctx, accent) {
    for (let i = 0; i < 40; i++) {
      const x = ((i * 173 - this.camera * .04) % 1100 + 1100) % 1100 - 70;
      const y = 20 + (i * 71) % 230;
      const tw = this.reducedMotion ? .5 : .35 + .35 * Math.sin(this.time * 2 + i);
      ctx.fillStyle = `rgba(255,255,255,${tw})`; ctx.fillRect(x, y, i % 5 ? 2 : 3, i % 5 ? 2 : 3);
    }
    const mx = 760 - this.camera * .02;
    ctx.fillStyle = '#f4efe622'; ctx.beginPath(); ctx.arc(mx, 95, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4efe6'; ctx.beginPath(); ctx.arc(mx, 95, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9d2c3'; ctx.beginPath(); ctx.arc(mx - 9, 88, 6, 0, Math.PI * 2); ctx.arc(mx + 10, 104, 4, 0, Math.PI * 2); ctx.fill();
    this.drawSkyline(ctx, .1, 170, '#15294a', 60, 120, null);
    this.drawSkyline(ctx, .25, 130, '#0f1f38', 90, 170, accent);
  },

  drawSkyline(ctx, speed, step, color, minH, range, windows) {
    const shift = this.camera * speed;
    const first = Math.floor(shift / step) - 1;
    for (let i = first; i < first + WIDTH / step + 3; i++) {
      const seed = ((i * 9301 + 49297) % 233280 + 233280) % 233280 / 233280;
      const x = i * step - shift;
      const w = step * (.55 + seed * .35);
      const h = minH + seed * range;
      ctx.fillStyle = color; ctx.fillRect(x, GROUND - h, w, h);
      if (seed > .6) ctx.fillRect(x + w / 2 - 2, GROUND - h - 18, 3, 18);
      if (!windows) continue;
      for (let wy = GROUND - h + 14; wy < GROUND - 14; wy += 22) {
        for (let wx = x + 10; wx < x + w - 14; wx += 18) {
          const lit = ((Math.floor(wx + shift) * 7 + wy * 13) % 11) < 3;
          ctx.fillStyle = lit ? windows + '99' : '#ffffff0d'; ctx.fillRect(wx, wy, 7, 9);
        }
      }
    }
  },

  drawPrompt(ctx, x, y, text) {
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 6) * 2;
    ctx.font = 'bold 12px monospace';
    const w = ctx.measureText(text).width + 22;
    ctx.fillStyle = '#0008'; ctx.fillRect(x - w / 2 + 3, y + bob + 3, w, 24);
    ctx.fillStyle = PALETTE.paper; ctx.fillRect(x - w / 2, y + bob, w, 24);
    ctx.fillStyle = '#0a1628'; ctx.textAlign = 'center'; ctx.fillText(text, x, y + bob + 16);
    ctx.fillStyle = PALETTE.paper; ctx.fillRect(x - 5, y + bob + 24, 10, 5);
  },

  drawGoal(ctx, unlocked, accent) {
    const x = this.level.length - 105;
    ctx.fillStyle = unlocked ? accent : '#58615a'; ctx.fillRect(x, GROUND - 110, 72, 110);
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x + 10, GROUND - 96, 52, 96);
    ctx.fillStyle = unlocked ? accent : '#58615a'; ctx.fillRect(x + 49, GROUND - 47, 6, 6);
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.fillText(this.callbacks.t(unlocked ? 'next' : 'lockedGoal'), x + 36, GROUND - 125);
  },

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' '); let line = ''; let row = 0;
    for (const word of words) {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, y + row * lineHeight); line = word + ' '; row++; }
      else line = test;
    }
    ctx.fillText(line, x, y + row * lineHeight);
  },

  drawPlayer(ctx, p, accent) {
    if (p.invincible > 0 && Math.floor(p.invincible * 12) % 2) return;
    const step = p.grounded && p.vx && !this.reducedMotion ? Math.sin(this.time * 18) * 3 : 0;
    const f = p.facing, x = p.x, y = p.y;
    const at = (dx, w) => f > 0 ? x + dx : x + p.w - dx - w;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 3, (p.grounded ? y + p.h : y + p.h + 6), 25, 3);
    ctx.fillStyle = '#1b2433'; ctx.fillRect(at(7, 7), y + 36 + step, 7, 8 - step); ctx.fillRect(at(18, 7), y + 36 - step, 7, 8 + step);
    ctx.fillStyle = '#0c1018'; ctx.fillRect(at(5, 10), y + 42, 10, 2); ctx.fillRect(at(17, 10), y + 42, 10, 2);
    ctx.fillStyle = '#10161f'; ctx.fillRect(x + 3, y + 17, 25, 21);
    ctx.fillStyle = '#26303f'; ctx.fillRect(x + 4, y + 18, 23, 19);
    ctx.fillStyle = '#323e52'; ctx.fillRect(x + 4, y + 18, 23, 4);
    ctx.fillStyle = accent; ctx.fillRect(at(13, 6), y + 25, 6, 6);
    ctx.fillStyle = '#1e2633'; ctx.fillRect(at(20, 6), y + 22, 6, 12);
    ctx.fillStyle = '#c98f68'; ctx.fillRect(at(20, 6), y + 33, 6, 3);
    ctx.fillStyle = '#10161f'; ctx.fillRect(x + 5, y + 1, 22, 19);
    ctx.fillStyle = '#c98f68'; ctx.fillRect(x + 6, y + 3, 20, 16);
    ctx.fillStyle = '#b07858'; ctx.fillRect(x + 6, y + 15, 20, 4);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 5, y, 22, 6); ctx.fillRect(at(1, 6), y + 3, 6, 9);
    ctx.fillStyle = '#151915'; ctx.fillRect(at(17, 4), y + 9, 4, 4); ctx.fillRect(at(10, 3), y + 9, 3, 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(at(18, 1), y + 9, 1, 1);
    ctx.fillStyle = accent; ctx.fillRect(at(4, 4), y + 7, 4, 8);
    if (this.heavy > 0) {
      // a JVM crate on the back + a loading bar that never quite finishes
      ctx.fillStyle = '#5a2c06'; ctx.fillRect(at(-12, 16), y + 12, 16, 22);
      ctx.fillStyle = '#e76f00'; ctx.fillRect(at(-11, 14), y + 13, 14, 20);
      ctx.fillStyle = '#0a1628'; ctx.fillRect(x - 12, y - 22, 54, 10);
      ctx.fillStyle = '#e76f00'; ctx.fillRect(x - 11, y - 21, 52 * (.6 + .3 * Math.abs(Math.sin(this.time * .7))), 8);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText(this.callbacks.t('loadingJvm'), x + 15, y - 28);
    }
  },

  drawEnemy(ctx, foe) {
    const bob = this.reducedMotion ? 0 : Math.abs(Math.sin(this.time * 8 + foe.startX)) * 3;
    const x = foe.x, y = foe.y - bob, w = foe.w, h = foe.h;
    const look = foe.vx > 0 ? 3 : -1;
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 4, foe.y + h - 1, w - 8, 3);
    ctx.fillStyle = '#5e2f0a';
    for (let i = 0; i < 3; i++) { const lx = x + 6 + i * 10; ctx.fillRect(lx, y + h - 6, 3, 6 + bob); }
    ctx.fillStyle = '#5e2f0a'; ctx.fillRect(x - 1, y + 6, w + 2, h - 10);
    ctx.fillStyle = PALETTE.amber; ctx.fillRect(x, y + 7, w, h - 12);
    ctx.fillStyle = '#d98a3a'; ctx.fillRect(x + 3, y + 9, w - 6, 4);
    ctx.fillStyle = '#5e2f0a'; ctx.fillRect(x + w / 2 - 1, y + 13, 2, h - 18);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 7, y + 15, 7, 7); ctx.fillRect(x + 22, y + 15, 7, 7);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 9 + look, y + 17, 3, 4); ctx.fillRect(x + 24 + look, y + 17, 3, 4);
    ctx.fillStyle = '#5e2f0a'; ctx.fillRect(x + 6, y, 3, 8); ctx.fillRect(x + 27, y, 3, 8);
    ctx.fillStyle = '#ff7b39'; ctx.fillRect(x + 5, y - 2, 5, 4); ctx.fillRect(x + 26, y - 2, 5, 4);
  }
};
