// Doors on the street (closed, opened, blown up) and their icons.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.
import { PALETTE } from '/palette.js';
import { GROUND, DOOR_W, DOOR_H, DOOR_STYLE } from '../constants.js';

export const DoorsMethods = {
  drawDoor(ctx, door) {
    const { x, y } = door;
    const style = DOOR_STYLE[door.kind];
    if (door.kind === 'python' && !door.opened) {
      const pulse = this.reducedMotion ? .6 : .5 + .5 * Math.sin(this.time * 3);
      const cx = x + DOOR_W / 2, cy = y + DOOR_H / 2;
      const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 150);
      halo.addColorStop(0, `rgba(255,212,59,${.28 + .22 * pulse})`); halo.addColorStop(1, 'rgba(255,212,59,0)');
      ctx.fillStyle = halo; ctx.fillRect(cx - 160, cy - 160, 320, 320);
      ctx.fillStyle = `rgba(255,212,59,${.08 + .08 * pulse})`;
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + DOOR_W, y - 8); ctx.lineTo(x + DOOR_W + 50, 0); ctx.lineTo(x - 50, 0); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const a = this.time * 1.4 + i * Math.PI / 3;
        ctx.fillStyle = i % 2 ? '#ffd43b' : '#9cd2ff';
        ctx.fillRect(cx + Math.cos(a) * 70 - 2, cy + Math.sin(a) * 82 - 2, 4, 4);
      }
    }
    if (door.exploded) { this.drawBlownDoor(ctx, door, style); return; }
    // wall + frame
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, y + 6, DOOR_W, DOOR_H);
    ctx.fillStyle = style.frame; ctx.fillRect(x - 6, y - 8, DOOR_W + 12, DOOR_H + 8);
    ctx.fillStyle = '#ffffff30'; ctx.fillRect(x - 6, y - 8, DOOR_W + 12, 4);
    // label plate
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x + 6, y - 36, DOOR_W - 12, 22);
    ctx.strokeStyle = style.frame; ctx.lineWidth = 2; ctx.strokeRect(x + 6, y - 36, DOOR_W - 12, 22);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText(style.label, x + DOOR_W / 2, y - 20);
    const ix = x + 6, iy = y + 4, iw = DOOR_W - 12, ih = DOOR_H - 4;
    if (!door.opened) {
      ctx.fillStyle = style.panel; ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = '#ffffff12'; ctx.fillRect(ix + 8, iy + 10, iw - 16, 46); ctx.fillRect(ix + 8, iy + 66, iw - 16, 50);
      ctx.fillStyle = style.frame; ctx.fillRect(ix + iw - 16, iy + 66, 7, 7);
      this.drawDoorIcon(ctx, door.kind, x + DOOR_W / 2, iy + 34);
      return;
    }
    // opened: show what was behind the door
    ctx.fillStyle = '#050b14'; ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = style.panel; ctx.fillRect(ix - 2, iy, 10, ih);
    const cx = x + DOOR_W / 2;
    ctx.textAlign = 'center';
    if (door.kind === 'java') {
      ctx.fillStyle = '#e76f00'; ctx.fillRect(cx - 26, iy + 60, 52, 44);
      ctx.fillStyle = '#5a2c06'; ctx.fillRect(cx - 26, iy + 60, 52, 6);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.fillText('JVM', cx, iy + 88);
      ctx.fillStyle = '#ff7b39'; ctx.font = 'bold 10px monospace'; ctx.fillText('2GB RAM', cx, iy + 30); ctx.fillText('✗ 99%', cx, iy + 44);
    } else if (door.kind === 'php') {
      ctx.fillStyle = '#ffffff20'; for (let i = 0; i < 3; i++) ctx.fillRect(cx - 30 + i * 22, iy + 70, 14, 40);
      ctx.fillStyle = '#9aa0d8'; ctx.font = 'bold 11px monospace'; ctx.fillText('<?php', cx, iy + 40);
    } else if (door.kind === 'ruby') {
      ctx.fillStyle = '#cc342d';
      ctx.beginPath(); ctx.moveTo(cx, iy + 30); ctx.lineTo(cx + 20, iy + 52); ctx.lineTo(cx, iy + 82); ctx.lineTo(cx - 20, iy + 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff55'; ctx.fillRect(cx - 8, iy + 44, 8, 8);
      ctx.fillStyle = '#b9a9a7'; ctx.font = 'bold 11px monospace'; ctx.fillText('MEH', cx, iy + 106);
    } else {
      const glow = ctx.createLinearGradient(0, iy, 0, iy + ih);
      glow.addColorStop(0, '#ffd43b'); glow.addColorStop(1, '#3776ab');
      ctx.fillStyle = glow; ctx.fillRect(ix, iy, iw, ih);
      ctx.fillStyle = '#ffffff66'; ctx.fillRect(ix + 6, iy + 6, iw - 12, 4);
      this.drawDoorIcon(ctx, 'python', cx, iy + 50);
    }
  },

  drawBlownDoor(ctx, door, style) {
    const { x, y } = door;
    const cx = x + DOOR_W / 2;
    const t = door.age || 0;
    const flick = this.reducedMotion ? .5 : .5 + .5 * Math.sin(this.time * 13);
    ctx.textAlign = 'center';
    // blast scorch on the street and the wall around the frame
    ctx.fillStyle = '#000000aa'; ctx.beginPath(); ctx.ellipse(cx, GROUND - 1, 120, 9, 0, 0, Math.PI * 2); ctx.fill();
    const scorch = ctx.createRadialGradient(cx, y + 70, 20, cx, y + 70, 150);
    scorch.addColorStop(0, 'rgba(0,0,0,.75)'); scorch.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = scorch; ctx.fillRect(cx - 160, y - 90, 320, 260);
    // splintered frame: jagged, bent outward, charred
    ctx.fillStyle = '#26242c';
    ctx.beginPath(); ctx.moveTo(x - 6, GROUND); ctx.lineTo(x - 6, y + 34); ctx.lineTo(x - 14, y + 18); ctx.lineTo(x - 2, y + 4); ctx.lineTo(x + 8, y + 22); ctx.lineTo(x + 8, GROUND); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + DOOR_W - 8, GROUND); ctx.lineTo(x + DOOR_W - 8, y + 50); ctx.lineTo(x + DOOR_W + 2, y + 30); ctx.lineTo(x + DOOR_W + 10, y + 44); ctx.lineTo(x + DOOR_W + 6, GROUND); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4f5b93'; ctx.fillRect(x - 6, y + 34, 4, 14); ctx.fillRect(x + DOOR_W + 2, y + 44, 4, 12);
    // dark interior with fire at the bottom
    ctx.fillStyle = '#040405'; ctx.fillRect(x + 8, y + 24, DOOR_W - 16, DOOR_H - 24);
    const fire = ctx.createLinearGradient(0, GROUND - 70, 0, GROUND);
    fire.addColorStop(0, 'rgba(255,209,102,0)'); fire.addColorStop(.5, `rgba(255,123,57,${.55 + .3 * flick})`); fire.addColorStop(1, 'rgba(255,209,102,.95)');
    ctx.fillStyle = fire; ctx.fillRect(x + 8, GROUND - 70, DOOR_W - 16, 70);
    // flame tongues, also licking out of the frame
    const tongues = [[x + 14, 42], [x + 34, 62], [x + 54, 48], [x + 70, 36], [x - 8, 26], [x + DOOR_W + 2, 22]];
    tongues.forEach(([fx, fh], i) => {
      const h = fh * (.75 + .5 * Math.sin(this.time * 9 + i * 1.7) ** 2) * (this.reducedMotion ? 1 : 1);
      ctx.fillStyle = '#ff7b39'; ctx.beginPath(); ctx.moveTo(fx - 7, GROUND); ctx.lineTo(fx, GROUND - h); ctx.lineTo(fx + 7, GROUND); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(fx - 3, GROUND); ctx.lineTo(fx, GROUND - h * .6); ctx.lineTo(fx + 3, GROUND); ctx.closePath(); ctx.fill();
    });
    // the door itself, blown off and lying on the street, still on fire
    ctx.save(); ctx.translate(x + DOOR_W + 74, GROUND - 6); ctx.rotate(-.1);
    ctx.fillStyle = '#2f3360'; ctx.fillRect(-4, -14, 96, 16);
    ctx.fillStyle = '#4f5b93'; ctx.fillRect(-4, -14, 96, 4);
    ctx.fillStyle = '#17182e'; ctx.fillRect(60, -14, 32, 16); ctx.fillRect(18, -12, 14, 10);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(80, -9, 6, 6);
    ctx.restore();
    ctx.fillStyle = '#ff7b39'; ctx.beginPath(); ctx.moveTo(x + DOOR_W + 108, GROUND - 8); ctx.lineTo(x + DOOR_W + 114, GROUND - 24 - 8 * flick); ctx.lineTo(x + DOOR_W + 122, GROUND - 8); ctx.closePath(); ctx.fill();
    // debris
    ctx.fillStyle = '#3d3f55';
    [[-70, -4, 14, 5], [-48, -2, 8, 3], [DOOR_W + 20, -3, 10, 4], [DOOR_W + 190, -4, 16, 5], [-110, -3, 12, 4], [DOOR_W + 150, -2, 7, 3]].forEach(([dx, dy, w, h]) => ctx.fillRect(x + dx, GROUND + dy - h + 3, w, h));
  },

  drawBlownSign(ctx, door) {
    const { x, y } = door;
    const cx = x + DOOR_W / 2;
    ctx.textAlign = 'center';
    const tilt = this.reducedMotion ? 0 : Math.sin(this.time * 2) * 2;
    ctx.save(); ctx.translate(cx, y - 52); ctx.rotate(-.06 + tilt * .01);
    ctx.fillStyle = '#0a1628'; ctx.fillRect(-92, -16, 184, 32);
    ctx.strokeStyle = '#ff7b39'; ctx.lineWidth = 2; ctx.strokeRect(-92, -16, 184, 32);
    ctx.fillStyle = '#ff7b39'; ctx.font = 'bold 15px monospace'; ctx.fillText('CVE-2026 · RCE', 0, 5);
    ctx.fillStyle = '#7a8095'; ctx.fillRect(-60, 16, 2, 14); ctx.fillRect(58, 16, 2, 14);
    ctx.restore();
  },

  drawDoorIcon(ctx, kind, cx, cy) {
    if (kind === 'java') {
      ctx.fillStyle = '#f4efe6'; ctx.fillRect(cx - 12, cy - 4, 22, 18); ctx.fillRect(cx + 10, cy, 6, 9);
      ctx.fillStyle = '#e76f00'; ctx.fillRect(cx - 8, cy - 14, 3, 7); ctx.fillRect(cx, cy - 16, 3, 9);
    } else if (kind === 'php') {
      ctx.fillStyle = '#777bb4'; ctx.beginPath(); ctx.ellipse(cx, cy, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4efe6'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center'; ctx.fillText('php', cx, cy + 5);
    } else if (kind === 'ruby') {
      ctx.fillStyle = '#cc342d'; ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 16, cy); ctx.lineTo(cx, cy + 18); ctx.lineTo(cx - 16, cy); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#3776ab'; ctx.fillRect(cx - 16, cy - 16, 18, 18); ctx.fillStyle = '#ffd43b'; ctx.fillRect(cx - 2, cy - 2, 18, 18);
      ctx.fillStyle = '#fff'; ctx.fillRect(cx - 12, cy - 12, 4, 4); ctx.fillRect(cx + 8, cy + 8, 4, 4);
    }
  }
};
