import { PALETTE } from '/palette.js';
import { WIDTH, HEIGHT, GROUND, DOOR_W, DOOR_H, clamp, overlaps, DOOR_STYLE } from './constants.js';
import { PathsMethods, pathsHooks } from './chapters/paths.js';
import { HireMethods, hireHooks } from './chapters/hire.js';
import { SoftourMethods, softourHooks } from './chapters/softour.js';
import { ProductionMethods, productionHooks } from './chapters/production.js';
import { ScopeMethods, scopeHooks } from './chapters/scope.js';
import { AsyncMethods, asyncHooks } from './chapters/async.js';
import { AiMethods, aiHooks } from './chapters/ai.js';
import { DoorsMethods } from './draw/doors.js';
import { WorldMethods } from './draw/world.js';
import { FxMethods } from './fx.js';

// Per-chapter hooks, keyed by level id. Every hook is optional and runs with `this` = Game:
//   create(level)            set up chapter state on load
//   update(dt)               per-frame chapter logic (street and rooms)
//   bot(c)                   autoplay controls; return nothing to fall back to the generic walker
//   ability()                X on the street; return true when handled (cooldown is the hook's job)
//   hit(shot)                a live player projectile, after enemies were checked
//   drawBack / drawWorld / drawMid / drawFront (ctx): behind doors, world items, before player, after player
//   status()                 extra HUD objective text
//   speed(base) / frozen()   movement modifiers;  deck(): extra walkable surface {x, y, w}
//   ownsExit                 true when the chapter ends itself (no generic goal door);  noShoot: X never shoots
//   enterRoom(room) / exitRoom(door) / roomMayExit(room) / roomAbility() / botRoom(c, room) / drawRoom(ctx, room)
const CHAPTERS = { paths: pathsHooks, hire: hireHooks, softour: softourHooks, production: productionHooks, scope: scopeHooks, async: asyncHooks, ai: aiHooks };
const NO_HOOKS = {};

export class Game {
  constructor(canvas, input, narration, effects, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.input = input;
    this.narration = narration;
    this.effects = effects;
    this.callbacks = callbacks;
    this.running = false;
    this.paused = false;
    this.autoplay = false;
    this.lastTime = 0;
    this.levelIndex = 0;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.particles = [];
    this.loop = this.loop.bind(this);
  }

  load(level, index) {
    this.level = level;
    this.levelIndex = index;
    this.player = { x: 70, y: GROUND - 44, w: 30, h: 44, vx: 0, vy: 0, grounded: true, facing: 1, hearts: 3, invincible: 0, cooldown: 0 };
    this.camera = 0;
    this.time = 0;
    this.shake = 0;
    this.heavy = 0;
    this.botWait = 0;
    this.pickups = level.pickups.map(item => ({ ...item, w: 34, h: 34, collected: false }));
    this.enemies = level.enemies.map(item => ({ ...item, w: 36, h: 34, vx: -35, alive: true, startX: item.x }));
    this.projectiles = [];
    this.hostileProjectiles = [];
    this.particles = [];
    this.collected = 0;
    this.triggered = new Set();
    this.finished = false;
    this.finishTimer = 0;
    this.stats = {};
    this.doors = (level.doors || []).map(door => ({ ...door, y: GROUND - DOOR_H, w: DOOR_W, h: DOOR_H, opened: false }));
    this.book = null;
    this.room = null;
    this.fade = 0;
    this.features = [];
    this.boss = null;
    this.chapter = CHAPTERS[level.id] || NO_HOOKS;
    this.chapter.create?.call(this, level);
    this.callbacks.onHUD(this.status());
    this.callbacks.onChapter(level, index);
  }

  start(level, index) {
    this.load(level, index);
    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    this.say('start');
    requestAnimationFrame(this.loop);
  }

  pause() { this.paused = true; this.input.clear(); this.narration.pause(); }

  resume() { if (!this.running) return; this.paused = false; this.lastTime = performance.now(); this.narration.resume(); requestAnimationFrame(this.loop); }

  stop(clearInput = true) { this.running = false; this.paused = false; if (clearInput) this.input.clear(); this.narration.stop(); }

  loop(time) {
    if (!this.running || this.paused) return;
    const dt = clamp((time - this.lastTime) / 1000, 0, .034); // the first rAF timestamp can precede lastTime
    this.lastTime = time;
    const currentLevel = this.level;
    this.update(dt);
    this.draw();
    if (this.running && !this.paused && currentLevel === this.level) requestAnimationFrame(this.loop);
  }

  // Plays the story line bound to a gameplay event, interrupting the current one.
  say(event) {
    const cue = this.level.story?.cues.find(item => item.on === event);
    if (!cue || this.triggered.has(cue.id)) return;
    this.triggered.add(cue.id);
    this.narration.say(cue);
  }

  status() {
    const extra = this.chapter.status?.call(this) || '';
    return { hearts: this.player.hearts, collected: this.collected, required: this.level.required, objective: this.level.objective + extra };
  }

  talking() {
    return Boolean(this.narration.current) && (this.narration.isPlaying() || this.narration.captionTime > 0);
  }

  controls(dt) {
    const keys = this.input.keys;
    if (this.autoplay && (keys.left || keys.right || this.input.pressed.jump || this.input.pressed.ability)) {
      this.autoplay = false;
      this.callbacks.onAutoplay?.(false);
    }
    if (this.autoplay) return this.bot(dt);
    return { left: keys.left, right: keys.right, jump: this.input.consume('jump'), ability: this.input.consume('ability') };
  }

  // Autoplay: walks the story at narration pace and performs each chapter's key action.
  bot(dt) {
    const p = this.player;
    const c = { left: false, right: false, jump: false, ability: false };
    const ahead = (x, range) => x > p.x && x - (p.x + p.w) < range;
    const dodge = this.hostileProjectiles.some(shot => shot.vx < 0 && ahead(shot.x, 150) && shot.y + shot.h > p.y);
    if (dodge && p.grounded) c.jump = true;
    this.botWait = Math.max(0, this.botWait - dt);
    if (this.botWait > 0 || (this.talking() && !this.boss?.alive)) return c;

    if (this.room) return this.botRoom(c);
    const chapter = this.chapter.bot?.call(this, c);
    if (chapter) return chapter;
    const door = this.doors.find(item => !item.opened);
    if (door) {
      const target = door.x + DOOR_W / 2 - p.w / 2;
      if (Math.abs(p.x - target) > 6) { c.right = p.x < target; c.left = p.x > target; }
      else { c.ability = true; this.botWait = .5; }
      return c;
    }
    const foe = this.enemies.find(item => item.alive && ahead(item.x, 300));
    if (foe) c.ability = true;
    c.right = true;
    return c;
  }

  // Story mode inside rooms: does the key action of each room, then goes back out.
  botRoom(c) {
    const p = this.player;
    const chapter = this.chapter.botRoom?.call(this, c, this.room);
    if (chapter) return chapter;
    if (p.x > 70) c.left = true; else { c.ability = true; this.botWait = .4; }
    return c;
  }

  update(dt) {
    const p = this.player;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt);
    this.updateParticles(dt);
    if (this.finished) {
      this.narration.update(dt);
      this.finishTimer -= dt;
      const waiting = this.level.events && this.narration.enabled && this.talking() && this.finishTimer > -6;
      if (this.finishTimer <= 0 && !waiting) { this.running = false; this.callbacks.onComplete(this.levelIndex, this.stats); }
      return;
    }
    p.invincible = Math.max(0, p.invincible - dt);
    p.cooldown = Math.max(0, p.cooldown - dt);
    this.fade = Math.max(0, this.fade - dt);
    this.flash = Math.max(0, (this.flash || 0) - dt);
    const control = this.controls(dt);
    const speed = this.chapter.speed?.call(this, 235) ?? 235;
    const frozen = Boolean(this.chapter.frozen?.call(this));
    p.vx = frozen ? 0 : (control.right ? speed : 0) - (control.left ? speed : 0);
    if (p.vx) p.facing = Math.sign(p.vx);
    if (control.jump && p.grounded && !frozen) { p.vy = this.heavy > 0 ? -260 : -600; p.grounded = false; this.effects.play('jump'); }
    if (control.ability) this.useAbility();

    p.vy += 1250 * dt;
    const previousBottom = p.y + p.h;
    p.x = clamp(p.x + p.vx * dt, 0, (this.room ? WIDTH : this.level.length) - p.w);
    p.y += p.vy * dt;
    p.grounded = false;
    const deck = this.chapter.deck?.call(this);
    const onDeck = deck && p.x + p.w > deck.x + 4 && p.x < deck.x + deck.w - 4;
    if (onDeck) {
      // standing on the finished bridge: the walking surface is the deck top, a little above the street
      if (p.vy >= 0 && p.y + p.h >= deck.y) { p.y = deck.y - p.h; p.vy = 0; p.grounded = true; }
    } else if (p.y + p.h >= GROUND) { p.y = GROUND - p.h; p.vy = 0; p.grounded = true; }
    for (const platform of this.level.platforms) {
      if (p.vy >= 0 && p.x + p.w > platform.x && p.x < platform.x + platform.w && previousBottom <= platform.y && p.y + p.h >= platform.y) {
        p.y = platform.y - p.h; p.vy = 0; p.grounded = true;
      }
    }

    for (const item of this.pickups) {
      if (!item.collected && overlaps(p, item)) {
        item.collected = true; this.collected++;
        this.effects.play('coin'); this.burst(item.x + 17, item.y + 17, this.level.theme[2]);
        this.callbacks.onToast(item.label); this.callbacks.onHUD(this.status());
      }
    }

    this.updateEnemies(dt, previousBottom);
    this.updateProjectiles(dt);
    this.updateBook(dt);
    this.chapter.update?.call(this, dt);

    this.level.story.cues.forEach(cue => {
      if (cue.at != null && p.x >= cue.at && !this.triggered.has(cue.id)) { this.triggered.add(cue.id); this.narration.enqueue(cue); }
    });
    this.narration.update(dt);
    this.checkExit();
    const target = this.room ? 0 : clamp(p.x - 300, 0, this.level.length - WIDTH);
    this.camera += (target - this.camera) * Math.min(1, dt * 7);
  }

  // A line is "blocking" while it plays, except the chapter intro, which doors may cut.
  blocking() {
    return this.talking() && this.narration.current?.on !== 'start';
  }

  enterRoom(door) {
    const p = this.player;
    this.room = { kind: door.kind, door, state: 'idle', age: 0 };
    this.chapter.enterRoom?.call(this, this.room);
    p.x = 130; p.y = GROUND - p.h; p.vy = 0; p.facing = 1;
    this.camera = 0; this.fade = .35; this.projectiles = [];
  }

  exitRoom() {
    const p = this.player;
    const door = this.room.door;
    this.room = null;
    p.x = door.x + DOOR_W / 2 - p.w / 2; p.y = GROUND - p.h; p.vy = 0;
    this.camera = clamp(p.x - 300, 0, this.level.length - WIDTH);
    this.fade = .35;
    this.effects.play('jump');
    this.chapter.exitRoom?.call(this, door);
  }

  useAbility() {
    const p = this.player;
    if (p.cooldown > 0) return;
    if (this.room) {
      if (p.x < 150) { if (!this.blocking() && this.roomMayExit()) { this.exitRoom(); p.cooldown = .4; } return; }
      if (this.chapter.roomAbility?.call(this)) p.cooldown = .5;
      return;
    }
    if (this.chapter.ability?.call(this)) return;
    const door = this.nearDoor();
    if (door) { if (!this.blocking()) { this.openDoor(door); p.cooldown = .4; } return; }
    if (this.level.doors || this.chapter.noShoot) return;
    p.cooldown = .32;
    this.projectiles.push({ x: p.x + (p.facing > 0 ? p.w : -18), y: p.y + 15, w: 20, h: 8, vx: p.facing * 510, life: 1.25 });
    this.effects.play('shoot');
  }

  roomMayExit() { return this.chapter.roomMayExit?.call(this, this.room) ?? true; }

  nearDoor() {
    if (this.room) return null;
    const center = this.player.x + this.player.w / 2;
    return this.doors.find(door => !door.opened && center > door.x - 10 && center < door.x + DOOR_W + 10);
  }

  openDoor(door) {
    door.opened = true;
    this.effects.play(door.goal ? 'win' : 'hit');
    this.say(`door-${door.kind}`);
    const cx = door.x + DOOR_W / 2;
    if (!door.goal || door.room) { this.enterRoom(door); this.callbacks.onToast(this.callbacks.t(`door_${door.kind}`)); return; }
    {
      this.burst(cx, door.y + 40, '#ffd43b', 20);
      this.book = { x: door.x + DOOR_W + 70, y: door.y - 20, vy: 0, w: 34, h: 30, landed: false };
    }
    this.callbacks.onToast(this.callbacks.t(`door_${door.kind}`));
  }


  // A goal door without a room drops a reward (the Python book); taking it ends the chapter.
  updateBook(dt) {
    const book = this.book, p = this.player;
    if (!book || book.taken || this.room) return;
    if (!book.landed) { book.vy += 900 * dt; book.y += book.vy * dt; if (book.y + book.h >= GROUND) { book.y = GROUND - book.h; book.landed = true; } }
    if (overlaps(p, book)) {
      book.taken = true; this.effects.play('coin'); this.burst(book.x + 17, book.y, '#ffd43b', 16);
      this.callbacks.onToast(this.callbacks.t('bookTaken'));
      this.say('book');
      this.finished = true; this.finishTimer = 1.4;
    }
  }

  updateEnemies(dt, previousBottom) {
    const p = this.player;
    for (const foe of this.enemies) {
      if (!foe.alive) continue;
      foe.x += foe.vx * dt;
      if (Math.abs(foe.x - foe.startX) > 100) foe.vx *= -1;
      if (!overlaps(p, foe)) continue;
      if (p.vy > 100 && previousBottom <= foe.y + 12) {
        foe.alive = false; p.vy = -320; this.effects.play('coin'); this.burst(foe.x, foe.y, PALETTE.amber);
      } else this.damage();
    }
  }

  updateProjectiles(dt) {
    const p = this.player;
    this.projectiles.forEach(shot => { shot.x += shot.vx * dt; shot.life -= dt; });
    for (const shot of this.projectiles) {
      for (const foe of this.enemies) {
        if (foe.alive && overlaps(shot, foe)) { foe.alive = false; shot.life = 0; this.burst(foe.x, foe.y, PALETTE.amber); this.effects.play('hit'); }
      }
      if (shot.life > 0) this.chapter.hit?.call(this, shot);
    }
    this.projectiles = this.projectiles.filter(shot => shot.life > 0);
    for (const shot of this.hostileProjectiles) {
      shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.vy += 350 * dt; shot.life -= dt;
      if (shot.y + shot.h >= GROUND) { shot.y = GROUND - shot.h; shot.vy = -260; }
      if (overlaps(p, shot)) { shot.life = 0; this.damage(); }
    }
    this.hostileProjectiles = this.hostileProjectiles.filter(shot => shot.life > 0);
  }

  checkExit() {
    const p = this.player;
    if (this.level.doors || this.chapter.ownsExit) return; // door chapters and self-ending chapters finish themselves
    const unlocked = this.collected >= this.level.required && !this.boss?.alive;
    const storyFinished = this.level.events || !this.narration.enabled || (!this.narration.current && this.narration.queue.length === 0);
    if (p.x < this.level.length - 130) return;
    if (unlocked && storyFinished) {
      this.finished = true; this.finishTimer = 1.2; this.effects.play('win'); this.callbacks.onToast(this.callbacks.t('chapterComplete'));
      return;
    }
    p.x = this.level.length - 130;
    const remaining = this.level.required - this.collected;
    const message = this.boss?.alive
      ? this.callbacks.t('defeatBoss')
      : remaining > 0
        ? this.callbacks.t('itemsRemaining', { count: remaining, S: remaining === 1 ? '' : 'S' })
        : this.callbacks.t('finishing');
    this.callbacks.onToast(message);
  }

  damage() {
    const p = this.player;
    if (p.invincible > 0 || this.finished) return;
    p.hearts--; p.invincible = 1.5; p.vy = -300; p.vx = -p.facing * 150;
    this.effects.play('hit'); this.callbacks.onHUD(this.status());
    if (!this.reducedMotion) this.canvas.classList.add('hit');
    setTimeout(() => this.canvas.classList.remove('hit'), 120);
    if (p.hearts <= 0) {
      if (this.autoplay) { p.hearts = 3; this.callbacks.onHUD(this.status()); return; }
      this.running = false; this.narration.pause(); this.callbacks.onGameOver();
    }
  }

  draw() {
    const ctx = this.ctx;
    const [dark, mid, accent] = this.level.theme;
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, dark); gradient.addColorStop(1, mid);
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (this.room) {
      this.drawRoom(ctx);
      if (this.fade > 0) { ctx.fillStyle = `rgba(5,11,20,${this.fade / .35})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
      return;
    }
    this.drawBackground(ctx, accent);
    const motion = this.shake > 0 && !this.reducedMotion ? Math.min(1, this.shake / .5) : 0;
    const sx = motion ? (Math.random() - .5) * 14 * motion : 0;
    const sy = motion ? (Math.random() - .5) * 10 * motion : 0;
    ctx.save(); ctx.translate(-Math.round(this.camera) + sx, sy);
    this.drawWorld(ctx, accent);
    ctx.restore();
    if (this.fade > 0) { ctx.fillStyle = `rgba(5,11,20,${this.fade / .35})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
    if (this.flash > 0 && !this.reducedMotion) { ctx.fillStyle = `rgba(255,236,200,${this.flash / .22 * .7})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
    if (this.autoplay) {
      ctx.font = 'bold 11px monospace';
      const label = this.callbacks.t('autoplayBadge');
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = '#0a1628cc'; ctx.fillRect(WIDTH - w - 14, 70, w, 24);
      ctx.fillStyle = accent; ctx.textAlign = 'center';
      ctx.fillText(label, WIDTH - w / 2 - 14, 86);
    }
  }

  drawWorld(ctx, accent) {
    const end = this.level.length;
    const view0 = Math.max(0, this.camera - 50), view1 = Math.min(end, this.camera + WIDTH + 50);
    const soil = ctx.createLinearGradient(0, GROUND, 0, HEIGHT);
    soil.addColorStop(0, '#16263d'); soil.addColorStop(1, '#0a1220');
    ctx.fillStyle = soil; ctx.fillRect(view0, GROUND, view1 - view0, HEIGHT - GROUND);
    ctx.fillStyle = accent; ctx.fillRect(view0, GROUND, view1 - view0, 4);
    ctx.fillStyle = '#ffffff10'; ctx.fillRect(view0, GROUND + 4, view1 - view0, 2);
    for (let x = Math.floor(view0 / 48) * 48; x < view1; x += 48) {
      ctx.fillStyle = '#ffffff08'; ctx.fillRect(x, GROUND + 18, 30, 3); ctx.fillRect(x + 20, GROUND + 44, 22, 3);
      ctx.fillStyle = '#00000030'; ctx.fillRect(x + 47, GROUND + 6, 1, HEIGHT - GROUND);
    }
    for (const platform of this.level.platforms) {
      const { x, y, w, h } = platform;
      ctx.fillStyle = '#0006'; ctx.fillRect(x + 6, y + h, w - 12, 6);
      ctx.fillStyle = '#1d3354'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#284670'; ctx.fillRect(x, y + 4, w, 5);
      ctx.fillStyle = '#0f1d33'; ctx.fillRect(x, y + h - 4, w, 4);
      for (let bx = x + 14; bx < x + w - 6; bx += 28) { ctx.fillStyle = '#0f1d33'; ctx.fillRect(bx, y + 9, 2, h - 13); }
      ctx.fillStyle = accent; ctx.fillRect(x, y, w, 4);
    }
    for (const item of this.level.signs) {
      ctx.fillStyle = '#0006'; ctx.fillRect(item.x + 5, 315, 190, 72); ctx.fillStyle = '#132542'; ctx.fillRect(item.x, 310, 190, 72);
      ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.strokeRect(item.x, 310, 190, 72);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      this.wrapText(ctx, item.text, item.x + 95, 342, 170, 18);
      ctx.fillStyle = '#0c1a30'; ctx.fillRect(item.x + 89, 382, 12, 68);
    }
    this.chapter.drawBack?.call(this, ctx);
    for (const door of this.doors) this.drawDoor(ctx, door);
    for (const item of this.pickups) {
      if (item.collected) continue;
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 4 + item.x) * 5;
      ctx.fillStyle = accent + '33'; ctx.beginPath(); ctx.arc(item.x + 17, item.y + 17 + bob, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7a5800'; ctx.fillRect(item.x + 3, item.y + 3 + bob, item.w, item.h);
      ctx.fillStyle = accent; ctx.fillRect(item.x, item.y + bob, item.w, item.h);
      ctx.fillStyle = '#ffffff55'; ctx.fillRect(item.x + 3, item.y + 3 + bob, item.w - 6, 4);
      ctx.fillStyle = '#0a1628'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center'; ctx.fillText('<>', item.x + 17, item.y + 24 + bob);
      ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.fillText(item.label, item.x + 17, item.y - 12 + bob);
    }
    this.chapter.drawWorld?.call(this, ctx);
    if (this.book && !this.book.taken) this.drawBook(ctx, this.book);
    for (const foe of this.enemies) if (foe.alive) this.drawEnemy(ctx, foe);
    for (const shot of this.projectiles) {
      ctx.fillStyle = accent + '55'; ctx.fillRect(shot.x - shot.vx * .02, shot.y + 2, shot.w, shot.h - 4);
      ctx.fillStyle = accent; ctx.fillRect(shot.x, shot.y, shot.w, shot.h);
    }
    for (const shot of this.hostileProjectiles) {
      ctx.fillStyle = '#5e2f0a'; ctx.fillRect(shot.x + 2, shot.y + 2, shot.w, shot.h);
      ctx.fillStyle = PALETTE.amber; ctx.fillRect(shot.x, shot.y, shot.w, shot.h);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
      ctx.fillText(shot.label.slice(0, 6), shot.x + 15, shot.y + 17);
    }
    if (!this.level.doors && !this.chapter.ownsExit) {
      const storyFinished = this.level.events || !this.narration.enabled || (!this.narration.current && this.narration.queue.length === 0);
      const goalReady = this.collected >= this.level.required && !this.boss?.alive && storyFinished;
      this.drawGoal(ctx, goalReady, accent);
    }
    this.drawParticles(ctx);
    this.chapter.drawMid?.call(this, ctx);
    this.drawPlayer(ctx, this.player, accent);
    this.chapter.drawFront?.call(this, ctx);
    const door = this.nearDoor();
    if (door && !this.finished) this.drawPrompt(ctx, door.x + DOOR_W / 2, door.y - 64, this.blocking() ? '…' : this.callbacks.t('openPrompt'));
  }

  // Inside a door: one screen, one idea. You come back out through the exit on the left.
  drawRoom(ctx) {
    const room = this.room, style = DOOR_STYLE[room.kind];
    const wall = ctx.createLinearGradient(0, 0, 0, GROUND);
    wall.addColorStop(0, '#050b14'); wall.addColorStop(1, style.panel);
    ctx.fillStyle = wall; ctx.fillRect(0, 0, WIDTH, GROUND);
    ctx.fillStyle = '#ffffff07'; for (let x = 0; x < WIDTH; x += 64) ctx.fillRect(x, 0, 2, GROUND);
    ctx.fillStyle = '#ffffff0c'; ctx.fillRect(0, GROUND - 60, WIDTH, 3);
    ctx.fillStyle = '#0a1220'; ctx.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);
    ctx.fillStyle = style.frame; ctx.fillRect(0, GROUND, WIDTH, 4);
    ctx.textAlign = 'center';
    if (!room.untitled) { ctx.fillStyle = style.frame; ctx.font = 'bold 30px monospace'; ctx.fillText(style.label, WIDTH / 2, 96); }
    // exit back to the street
    const ex = 30, ey = GROUND - DOOR_H;
    ctx.fillStyle = style.frame; ctx.fillRect(ex - 6, ey - 8, DOOR_W + 12, DOOR_H + 8);
    const night = ctx.createLinearGradient(0, ey, 0, GROUND); night.addColorStop(0, '#0a1628'); night.addColorStop(1, '#2b4c72');
    ctx.fillStyle = night; ctx.fillRect(ex + 6, ey + 4, DOOR_W - 12, DOOR_H - 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(ex + 26, ey + 30, 2, 2); ctx.fillRect(ex + 60, ey + 18, 2, 2); ctx.fillRect(ex + 44, ey + 50, 2, 2);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.fillText(this.callbacks.t('exitLabel'), ex + DOOR_W / 2, ey - 16);

    this.chapter.drawRoom?.call(this, ctx, room);
    this.drawParticles(ctx);
    this.drawPlayer(ctx, this.player, this.level.theme[2]);
    if (this.player.x < 150 && this.roomMayExit()) this.drawPrompt(ctx, ex + DOOR_W / 2, ey - 66, this.blocking() ? '…' : this.callbacks.t('backPrompt'));
  }
}

// Chapter and drawing modules add their helper methods to Game (same `this`).
Object.assign(Game.prototype, HireMethods, SoftourMethods, ProductionMethods, ScopeMethods, AsyncMethods, AiMethods, PathsMethods, DoorsMethods, WorldMethods, FxMethods);
