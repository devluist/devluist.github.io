import { PALETTE } from '/palette.js';

const WIDTH = 960;
const HEIGHT = 540;
const GROUND = 450;
const DOOR_W = 92;
const DOOR_H = 132;
const BUILD_STEPS = { length: 6 }; // stack, deploy, domain, hosting, PayPal, launched (labels in i18n `buildSteps`)
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const DOOR_STYLE = {
  java: { frame: '#e76f00', panel: '#5a2c06', label: 'JAVA' },
  php: { frame: '#777bb4', panel: '#2f3360', label: 'PHP' },
  ruby: { frame: '#cc342d', panel: '#4d1411', label: 'RUBY' },
  python: { frame: '#3776ab', panel: '#13304d', label: 'PYTHON' },
  servers: { frame: '#4fb286', panel: '#0f2e24', label: 'SERVERS' },
  friday: { frame: '#ffd166', panel: '#2a2340', label: 'FRIDAY' }
};

// JS Fatigue crates: label and colour per framework (neutral: nobody gets mocked).
const CRATE_STYLE = {
  react: { label: 'REACT', color: '#61dafb' },
  vue: { label: 'VUE', color: '#42b883' },
  angular: { label: 'ANGULAR', color: '#dd0031' },
  jquery: { label: 'JQUERY', color: '#0769ad' },
  svelte: { label: 'SVELTE', color: '#ff3e00' }
};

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
    const phpDoor = level.php ? this.doors[level.php.door] : null;
    this.crowd = phpDoor ? [0, 1, 2].map(i => ({ x: phpDoor.x - 230 + i * 46, tone: ['#7d5a44', '#c98f68', '#a06d4f'][i], shirt: ['#5a7d9a', '#9a5a7d', '#7d9a5a'][i], gone: false, delay: i * .35 })) : [];
    this.features = (level.features || []).map((item, i) => ({ ...item, y: GROUND - 48, w: 46, h: 42, label: level.featureLabels?.[i] || '', state: 'idle' }));
    this.featuresTaken = 0;
    this.boss = level.boss ? this.createBoss(level) : null;
    this.research = (level.research || []).map(item => ({ ...item, y: item.y ?? GROUND - 64, w: 50, h: 54, taken: false }));
    this.researchTaken = 0;
    this.builder = level.builder ? { x: level.builder.x, w: 150, h: 120, state: 'idle', age: 0, tries: 0, steps: 0, bubbles: [] } : null;
    this.crates = (level.crates || []).map(item => ({ ...item, y: GROUND - 40, w: 44, h: 40, state: 'idle', fall: 0 }));
    this.carried = [];
    this.fatigueDone = false;
    this.cloud = level.cloud || null;
    this.node = level.tasks ? this.createNode(level) : null;
    this.callbacks.onHUD(this.status());
    this.callbacks.onChapter(level, index);
  }

  createBoss(level) {
    const health = 3;
    return { x: level.length - 470, y: GROUND - 126, w: 100, h: 126, heads: 1, health, maxHealth: health, attack: 1.8, rate: 2, alive: true, flash: 0, grow: 0 };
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
    const dt = Math.min((time - this.lastTime) / 1000, .034);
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
    let extra = '';
    if (this.boss?.alive) extra += this.callbacks.t('monster', { health: this.boss.health, max: this.boss.maxHealth });
    if (this.level.features) extra += this.callbacks.t('scopeCount', { count: this.featuresTaken });
    if (this.builder) extra += this.callbacks.t('researchCount', { count: this.researchTaken, max: this.research.length });
    if (this.cloud && !this.fatigueDone && this.carried.length) extra += this.callbacks.t('carryCount', { count: this.carried.length });
    if (this.node?.async) extra += this.callbacks.t('asyncCount', { count: this.node.landed, max: this.node.asyncTasks.length });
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
    if (this.cloud && !this.fatigueDone) return this.botFatigue(c);
    if (this.node) return this.botNode(c);
    const door = this.doors.find(item => !item.opened);
    if (door) {
      const target = door.x + DOOR_W / 2 - p.w / 2;
      if (Math.abs(p.x - target) > 6) { c.right = p.x < target; c.left = p.x > target; }
      else { c.ability = true; this.botWait = .5; }
      return c;
    }
    if (this.builder) return this.botBuilder(c);
    const feature = this.features.find(item => item.state === 'idle' && ahead(item.x, 260));
    if (feature) { c.ability = true; if (feature.x - (p.x + p.w) > 120) c.right = true; return c; }
    if (this.boss?.alive && p.x > this.boss.x - 420) { c.ability = true; p.facing = 1; return c; }
    const foe = this.enemies.find(item => item.alive && ahead(item.x, 300));
    if (foe) c.ability = true;
    c.right = true;
    return c;
  }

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
  }

  // Story mode inside rooms: does the key action of each room, then goes back out.
  botRoom(c) {
    const p = this.player, room = this.room;
    const goTo = x => { if (Math.abs(p.x - x) > 8) { c.right = p.x < x; c.left = p.x > x; return false; } return true; };
    if (room.kind === 'servers') {
      if (room.state === 'idle') { if (goTo(room.pass.x)) { c.ability = true; this.botWait = .6; } return c; }
      if (room.state === 'ransom') { if (goTo(room.db.x - 50)) { c.ability = true; this.botWait = .5; } return c; }
      if (room.state === 'fixed') { if (p.x > 70) c.left = true; else { c.ability = true; this.botWait = .4; } return c; }
      return c;
    }
    if (room.kind === 'friday') {
      if (room.state === 'idle') { if (goTo(room.relay.x)) { c.ability = true; this.botWait = .5; } return c; }
      if (room.state === 'live') { if (p.x > 70) c.left = true; else { c.ability = true; this.botWait = .4; } }
      return c;
    }
    if (p.x > 70) c.left = true; else { c.ability = true; this.botWait = .4; }
    return c;
  }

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
  }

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
  }

  builderSpot() { return this.builder.x + 10; }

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
    this.heavy = this.room?.kind === 'java' ? 1 : 0;
    this.fade = Math.max(0, this.fade - dt);
    this.flash = Math.max(0, (this.flash || 0) - dt);
    const control = this.controls(dt);
    const load = this.fatigueDone ? 0 : this.carried.length;
    const speed = this.heavy > 0 ? 70 : Math.max(110, 235 - load * 32);
    const frozen = this.node?.blocked > 0;
    p.vx = frozen ? 0 : (control.right ? speed : 0) - (control.left ? speed : 0);
    if (p.vx) p.facing = Math.sign(p.vx);
    if (control.jump && p.grounded && !frozen) { p.vy = this.heavy > 0 ? -260 : -600; p.grounded = false; this.effects.play('jump'); }
    if (control.ability) this.useAbility();

    p.vy += 1250 * dt;
    const previousBottom = p.y + p.h;
    p.x = clamp(p.x + p.vx * dt, 0, (this.room ? WIDTH : this.level.length) - p.w);
    p.y += p.vy * dt;
    p.grounded = false;
    const deck = this.nodeDeck();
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
    this.updateDoors(dt);
    this.updateFeatures();
    this.updateResearch();
    this.updateBuilder(dt);
    this.updateBoss(dt);
    this.updateFatigue(dt);
    this.updateProduction(dt);
    this.updateNode(dt);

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
    this.room = { kind: door.kind, door };
    if (door.kind === 'php') {
      this.room.php = { x: 640, y: GROUND - 50, w: 56, h: 50, state: 'idle' };
      this.room.crowd = this.crowd.map((person, i) => ({ ...person, x: 380 + i * 56 }));
    }
    if (door.kind === 'servers') {
      this.room.state = 'idle'; this.room.age = 0; this.room.walked = false;
      this.room.db = { x: 330, locked: false };
      this.room.pass = { x: 700 };
      this.room.bot = { x: 0, y: -60, active: false };
    } else if (door.kind === 'friday') {
      this.room.state = 'idle'; this.room.age = 0;
      this.room.laptop = { x: 300 };
      this.room.relay = { x: 620 };
      this.room.packet = null;
    }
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
    if (door.kind === 'php') door.fuse = .8;
    this.effects.play('jump');
    if (door.kind === 'friday') { this.finished = true; this.finishTimer = .8; this.callbacks.onToast(this.callbacks.t('chapterComplete')); }
  }

  useAbility() {
    const p = this.player;
    if (p.cooldown > 0) return;
    if (this.room) {
      if (p.x < 150) { if (!this.blocking() && this.roomMayExit()) { this.exitRoom(); p.cooldown = .4; } return; }
      if (this.useRoomAbility()) p.cooldown = .5;
      return;
    }
    if (this.cloud && !this.fatigueDone && this.carried.length && !this.nearDoor()) { this.dropCrate(); p.cooldown = .3; return; }
    if (this.node) { if (this.useNodeAbility()) p.cooldown = .45; return; }
    const door = this.nearDoor();
    if (door) { if (!this.blocking()) { this.openDoor(door); p.cooldown = .4; } return; }
    if (this.builder) { if (this.nearBuilder()) { this.pressBuild(); p.cooldown = .5; } return; }
    if (this.level.doors) return;
    p.cooldown = .32;
    this.projectiles.push({ x: p.x + (p.facing > 0 ? p.w : -18), y: p.y + 15, w: 20, h: 8, vx: p.facing * 510, life: 1.25 });
    this.effects.play('shoot');
  }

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
    if (!door.goal || this.level.id === 'production') { this.enterRoom(door); this.callbacks.onToast(this.callbacks.t(`door_${door.kind}`)); return; }
    {
      this.burst(cx, door.y + 40, '#ffd43b', 20);
      this.book = { x: door.x + DOOR_W + 70, y: door.y - 20, vy: 0, w: 34, h: 30, landed: false };
    }
    this.callbacks.onToast(this.callbacks.t(`door_${door.kind}`));
  }

  updateDoors(dt) {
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
    const book = this.book;
    if (book && !book.taken) {
      if (!book.landed) { book.vy += 900 * dt; book.y += book.vy * dt; if (book.y + book.h >= GROUND) { book.y = GROUND - book.h; book.landed = true; } }
      if (overlaps(p, book)) {
        book.taken = true; this.effects.play('coin'); this.burst(book.x + 17, book.y, '#ffd43b', 16);
        this.callbacks.onToast(this.callbacks.t('bookTaken'));
        this.say('book');
        this.finished = true; this.finishTimer = 1.4;
      }
    }
  }

  updateFeatures() {
    for (const item of this.features) {
      if (item.state !== 'idle' || !overlaps(this.player, item)) continue;
      item.state = 'taken';
      this.featuresTaken++;
      this.stats.features = this.featuresTaken;
      this.effects.play('coin');
      this.burst(item.x + 23, item.y + 20, '#ffd166', 12);
      if (this.boss) {
        this.boss.heads++; this.boss.maxHealth += 2; this.boss.health += 2; this.boss.rate = Math.max(.9, this.boss.rate - .3); this.boss.grow = .6;
        this.boss.labels = [...(this.boss.labels || []), item.label];
      }
      this.callbacks.onToast(this.callbacks.t('scopeGrew', { label: item.label }));
      this.say(this.featuresTaken === 1 ? 'feature-1' : 'feature-2');
      this.callbacks.onHUD(this.status());
    }
  }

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
  }

  nearBuilder() {
    const b = this.builder;
    if (!b || b.state !== 'idle') return false;
    const center = this.player.x + this.player.w / 2;
    return center > b.x - 30 && center < b.x + b.w + 30;
  }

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
  }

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
  }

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
  }

  // The bridge deck: each plank is one segment; walkable only once all three are laid.
  nodeDeck() {
    const n = this.node;
    if (!n || n.gap.planks < n.planks.length) return null;
    return { x: n.gap.x, y: GROUND - 16, w: n.gap.w };
  }

  nodeNear(x, range = 90) { return Math.abs(this.player.x + this.player.w / 2 - x) < range; }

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
  }

  // The gap is crossable once all planks are laid; X works from the left edge.
  nodePlankSpot() {
    const n = this.node, g = n.gap;
    return g.planks < n.planks.length && this.nodeNear(g.x - 10, 140) && this.player.x < g.x + 60;
  }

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
  }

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
  }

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
  }

  drawNodeBox(ctx, x, y, w, h, kind, hot) {
    ctx.fillStyle = '#0006'; ctx.fillRect(x + 4, y + h - 2, w - 8, 3);
    ctx.fillStyle = hot ? '#5e2f0a' : '#2a2f3a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = hot ? '#ff7b39' : '#3b4252'; ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = '#0d1b2a'; ctx.fillRect(x + 5, y + 13, w - 10, h - 20);
    ctx.fillStyle = hot ? '#ff7b39' : '#9cd2ff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(this.callbacks.t(`task_${kind}`), x + w / 2, y + h / 2 + 8);
  }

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
  }

  drawNodePrompts(ctx) {
    const n = this.node;
    if (!n || this.finished) return;
    if (this.nodePlankSpot() && n.async && !this.blocking()) this.drawPrompt(ctx, n.gap.x - 10, GROUND - 130, this.callbacks.t('plankPrompt', { label: n.planks[n.gap.planks] }));
  }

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
  }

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
  }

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
  }

  finishFatigue() {
    this.fatigueDone = true;
    this.stats.crates = this.carried.length;
    this.stats.pickedReact = this.carried.includes('react');
    this.say(this.carried.includes('react') ? 'react-ok' : 'react-late');
    this.carried = [];
    this.callbacks.onHUD(this.status());
  }

  // ---- Chapter 03: rooms ---------------------------------------------------------------------

  roomMayExit() {
    const room = this.room;
    if (room.kind === 'servers') return room.state === 'fixed';
    if (room.kind === 'friday') return room.state === 'live';
    return true;
  }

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
  }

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
      for (const item of this.features) {
        if (item.state === 'idle' && overlaps(shot, item)) {
          item.state = 'cut'; shot.life = 0; this.effects.play('hit');
          this.burst(item.x + 23, item.y + 20, '#9fb3c8', 10);
          this.callbacks.onToast(this.callbacks.t('saidNo', { label: item.label }));
          this.say('feature-cut');
        }
      }
      if (this.boss?.alive && overlaps(shot, this.boss)) {
        this.boss.health--; this.boss.flash = .12; shot.life = 0; this.effects.play('hit'); this.burst(shot.x, shot.y, '#ffd166');
        this.callbacks.onHUD(this.status());
        if (this.boss.health <= 0) {
          this.boss.alive = false; this.effects.play('win');
          this.callbacks.onToast(this.callbacks.t('coreProtected'));
          this.burst(this.boss.x + this.boss.w / 2, this.boss.y + 60, PALETTE.gold, 28);
          this.say(this.featuresTaken === 0 ? 'boss-clean' : 'boss-heavy');
          this.callbacks.onHUD(this.status());
        }
      }
    }
    this.projectiles = this.projectiles.filter(shot => shot.life > 0);
    for (const shot of this.hostileProjectiles) {
      shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.vy += 350 * dt; shot.life -= dt;
      if (shot.y + shot.h >= GROUND) { shot.y = GROUND - shot.h; shot.vy = -260; }
      if (overlaps(p, shot)) { shot.life = 0; this.damage(); }
    }
    this.hostileProjectiles = this.hostileProjectiles.filter(shot => shot.life > 0);
  }

  updateBoss(dt) {
    const boss = this.boss;
    if (!boss?.alive) return;
    const p = this.player;
    boss.w = 60 + boss.heads * 46;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.grow = Math.max(0, boss.grow - dt);
    if (p.x > boss.x - 760) this.say('boss');
    boss.attack -= dt;
    if (boss.attack <= 0 && p.x > boss.x - 720) {
      boss.attack = boss.rate;
      const labels = boss.labels?.length ? boss.labels : [this.callbacks.t('more')];
      const label = labels[Math.floor(Math.random() * labels.length)];
      this.hostileProjectiles.push({ x: boss.x - 10, y: boss.y + 30, w: 30, h: 28, vx: -220, vy: -90, life: 4, label });
    }
    if (overlaps(p, boss)) this.damage();
  }

  smoke(x, y, color = '#8b95a1', size = 8, rise = 0) {
    if (this.reducedMotion) return;
    this.particles.push({ x, y, vx: (Math.random() - .5) * 30, vy: -(rise || 35 + Math.random() * 35), life: 1.8 + Math.random() * 1.4, color, size, smoke: true });
  }

  updateParticles(dt) {
    this.particles.forEach(particle => {
      particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt;
      if (particle.smoke) particle.size += 18 * dt; else if (particle.ember) particle.vy += 60 * dt; else particle.vy += 500 * dt;
    });
    this.particles = this.particles.filter(particle => particle.life > 0);
  }

  checkExit() {
    const p = this.player;
    if (this.level.doors || this.builder || this.node) return; // door+book / builder sunset / mongo shelf end these chapters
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

  burst(x, y, color, count = 10) {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, life: .5 + Math.random() * .4, color });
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
  }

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
    this.drawFatigue(ctx);
    this.drawNode(ctx);
    for (const door of this.doors) this.drawDoor(ctx, door);
    for (const person of this.crowd) if (!person.gone) this.drawClassmate(ctx, person);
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
    for (const item of this.features) this.drawFeature(ctx, item);
    for (const item of this.research) this.drawResearch(ctx, item);
    if (this.builder) this.drawBuilder(ctx, this.builder);
    if (this.book && !this.book.taken) this.drawBook(ctx, this.book);
    for (const foe of this.enemies) if (foe.alive) this.drawEnemy(ctx, foe);
    if (this.boss?.alive) this.drawBoss(ctx, this.boss);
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
    if (!this.level.doors && !this.builder && !this.node) {
      const storyFinished = this.level.events || !this.narration.enabled || (!this.narration.current && this.narration.queue.length === 0);
      const goalReady = this.collected >= this.level.required && !this.boss?.alive && storyFinished;
      this.drawGoal(ctx, goalReady, accent);
    }
    this.drawParticles(ctx);
    for (const door of this.doors) if (door.exploded) this.drawBlownSign(ctx, door);
    this.drawPlayer(ctx, this.player, accent);
    this.drawCarried(ctx, this.player);
    this.drawNodePrompts(ctx);
    const door = this.nearDoor();
    if (door && !this.finished) this.drawPrompt(ctx, door.x + DOOR_W / 2, door.y - 64, this.blocking() ? '…' : this.callbacks.t('openPrompt'));
    if (this.nearBuilder() && !this.finished) {
      const text = this.callbacks.t('buildPrompt', { count: this.researchTaken, max: this.research.length });
      this.drawPrompt(ctx, this.builder.x + this.builder.w / 2, GROUND - this.builder.h - 78, text);
    }
  }

  drawParticles(ctx) {
    for (const particle of this.particles) {
      const size = particle.size || 6;
      ctx.globalAlpha = particle.smoke ? Math.max(0, Math.min(1, particle.life) * .6) : Math.max(0, Math.min(1, particle.life * 2));
      ctx.fillStyle = particle.color; ctx.fillRect(particle.x - size / 2, particle.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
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
    if (room.kind !== 'friday' && room.kind !== 'servers') { ctx.fillStyle = style.frame; ctx.font = 'bold 30px monospace'; ctx.fillText(style.label, WIDTH / 2, 96); }
    // exit back to the street
    const ex = 30, ey = GROUND - DOOR_H;
    ctx.fillStyle = style.frame; ctx.fillRect(ex - 6, ey - 8, DOOR_W + 12, DOOR_H + 8);
    const night = ctx.createLinearGradient(0, ey, 0, GROUND); night.addColorStop(0, '#0a1628'); night.addColorStop(1, '#2b4c72');
    ctx.fillStyle = night; ctx.fillRect(ex + 6, ey + 4, DOOR_W - 12, DOOR_H - 4);
    ctx.fillStyle = '#fff'; ctx.fillRect(ex + 26, ey + 30, 2, 2); ctx.fillRect(ex + 60, ey + 18, 2, 2); ctx.fillRect(ex + 44, ey + 50, 2, 2);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 11px monospace'; ctx.fillText(this.callbacks.t('exitLabel'), ex + DOOR_W / 2, ey - 16);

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
    } else if (room.kind === 'servers') this.drawServersRoom(ctx);
    else if (room.kind === 'friday') this.drawFridayRoom(ctx);
    this.drawParticles(ctx);
    this.drawPlayer(ctx, this.player, this.level.theme[2]);
    if (this.player.x < 150 && this.roomMayExit()) this.drawPrompt(ctx, ex + DOOR_W / 2, ey - 66, this.blocking() ? '…' : this.callbacks.t('backPrompt'));
  }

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
  }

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
  }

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
  }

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
  }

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
  }

  drawRansomBot(ctx, bot) {
    const x = bot.x, y = GROUND - 190 + (bot.y || 0), step = this.reducedMotion ? 0 : Math.sin(this.time * 14) * 2;
    ctx.fillStyle = '#1b1020'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 6 + i * 10, y + 28 + (i % 2 ? step : -step), 4, 8);
    ctx.fillStyle = '#5b1d2e'; ctx.fillRect(x, y + 8, 40, 22);
    ctx.fillStyle = '#8a2a44'; ctx.fillRect(x, y + 8, 40, 5);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(x + 7, y + 16, 8, 6); ctx.fillRect(x + 24, y + 16, 8, 6);
    ctx.fillStyle = '#151915'; ctx.fillRect(x + 9, y + 18, 3, 3); ctx.fillRect(x + 26, y + 18, 3, 3);
    ctx.fillStyle = '#ff7b39'; ctx.fillRect(x + 18, y, 4, 8); ctx.fillRect(x + 14, y - 3, 12, 4);
    ctx.fillStyle = PALETTE.paper; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText('BOT', x + 20, y - 8);
  }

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
  }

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
  }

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
  }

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

  drawPrompt(ctx, x, y, text) {
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 6) * 2;
    ctx.font = 'bold 12px monospace';
    const w = ctx.measureText(text).width + 22;
    ctx.fillStyle = '#0008'; ctx.fillRect(x - w / 2 + 3, y + bob + 3, w, 24);
    ctx.fillStyle = PALETTE.paper; ctx.fillRect(x - w / 2, y + bob, w, 24);
    ctx.fillStyle = '#0a1628'; ctx.textAlign = 'center'; ctx.fillText(text, x, y + bob + 16);
    ctx.fillStyle = PALETTE.paper; ctx.fillRect(x - 5, y + bob + 24, 10, 5);
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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

  drawGoal(ctx, unlocked, accent) {
    const x = this.level.length - 105;
    ctx.fillStyle = unlocked ? accent : '#58615a'; ctx.fillRect(x, GROUND - 110, 72, 110);
    ctx.fillStyle = '#0a1628'; ctx.fillRect(x + 10, GROUND - 96, 52, 96);
    ctx.fillStyle = unlocked ? accent : '#58615a'; ctx.fillRect(x + 49, GROUND - 47, 6, 6);
    ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.fillText(this.callbacks.t(unlocked ? 'next' : 'lockedGoal'), x + 36, GROUND - 125);
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' '); let line = ''; let row = 0;
    for (const word of words) {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, y + row * lineHeight); line = word + ' '; row++; }
      else line = test;
    }
    ctx.fillText(line, x, y + row * lineHeight);
  }
}
