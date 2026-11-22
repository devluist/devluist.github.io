import { getLanguage, t } from '/i18n.js';

export class Narration {
  constructor() {
    this.enabled = false;
    this.audio = null;
    this.queue = [];
    this.cache = new Map();
    this.captionTime = 0;
    this.current = null;
    this.caption = document.querySelector('#caption');
    this.captionText = document.querySelector('#caption-text');
    try { this.hintDismissed = localStorage.getItem('lt-sound-hint-dismissed') === '1'; } catch { this.hintDismissed = false; }
  }

  // Remembers the dismissal like the header's game hint, so it never nags twice.
  dismissHint() {
    this.hintDismissed = true;
    try { localStorage.setItem('lt-sound-hint-dismissed', '1'); } catch {}
    this.updateLabels();
  }

  updateLabels() {
    const button = document.querySelector('#sound-button');
    button.classList.toggle('is-on', this.enabled);
    button.classList.toggle('is-off', !this.enabled);
    button.setAttribute('aria-pressed', String(this.enabled));
    const label = button.querySelector('.sound-label');
    if (label) label.textContent = t(this.enabled ? 'game.soundOn' : 'game.soundOff');
    button.setAttribute('aria-label', t(this.enabled ? 'game.narrationOff' : 'game.narrationOn'));
    this.updateReplay();
  }

  // Re-plays the line on screen, so a missed cue is always one tap away.
  replay() {
    if (!this.current) return false;
    if (!this.enabled) this.setEnabled(true);
    this.captionTime = Math.max(this.captionTime, 3.5);
    this.playCurrent();
    return true;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.stopAudio();
    else if (this.current) this.playCurrent();
    this.updateLabels();
  }

  // Event-driven line: interrupts whatever is playing so it lands on the moment.
  say(cue) {
    if (!cue || this.current?.id === cue.id) return;
    this.queue = [cue];
    this.current = null;
    this.next();
  }

  enqueue(cue) {
    if (this.current?.id === cue.id || this.queue.some(item => item.id === cue.id)) return;
    this.queue.push(cue);
    if (!this.current) this.next();
  }

  next() {
    this.stopAudio();
    this.current = this.queue.shift() || null;
    if (!this.current) { this.caption.hidden = true; this.syncCaptionLayout(); this.updateReplay(); return; }
    this.captionText.textContent = this.current.text;
    this.caption.hidden = false;
    this.syncCaptionLayout();
    this.captionTime = Math.max(3.5, this.current.text.split(/\s+/).length / 2.7);
    if (this.enabled) this.playCurrent();
    this.updateReplay();
  }

  // The replay button belongs to the line on screen; the sound nudge only appears while muted.
  updateReplay() {
    const replay = document.querySelector('#caption-replay');
    if (replay) {
      replay.hidden = !this.current;
      replay.setAttribute('aria-label', t('game.replayLine'));
      replay.title = t('game.replayLine');
    }
    const hint = document.querySelector('#sound-hint');
    if (hint) hint.hidden = this.enabled || this.hintDismissed;
  }

  // Pre-generated MP3s only. A missing file just leaves the caption on screen for its reading time.
  playCurrent() {
    const audio = this.clip(this.current.id);
    this.audio = audio;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  // One cached <audio> per cue and language, so a line starts without a fetch or decode.
  clip(id) {
    const key = `${getLanguage()}/${id}`;
    let audio = this.cache.get(key);
    if (audio) return audio;
    audio = new Audio(`/experiments/game/audio/${key}.mp3`);
    audio.preload = 'auto';
    audio.volume = 0.9;
    audio.addEventListener('playing', () => { if (this.audio === audio && audio.duration) this.captionTime = audio.duration - audio.currentTime + .75; });
    audio.addEventListener('ended', () => { if (this.audio === audio) this.captionTime = Math.min(this.captionTime, .4); });
    this.cache.set(key, audio);
    return audio;
  }

  // Warms the cache for a chapter's cues (called on chapter load, for this chapter and the next).
  preload(cues = []) {
    if (!this.enabled) return;
    for (const cue of cues) this.clip(cue.id); // new Audio() with preload='auto' starts buffering
  }

  isPlaying() {
    return Boolean(this.audio && !this.audio.ended && !this.audio.paused);
  }

  syncCaptionLayout() {
    this.caption.closest('.game-shell')?.classList.toggle('has-caption', !this.caption.hidden);
  }

  update(dt) {
    if (!this.current) {
      if (this.queue.length) this.next();
      return;
    }
    this.captionTime -= dt;
    if (this.enabled && this.isPlaying()) return;
    if (this.captionTime <= 0) this.next();
  }

  pause() {
    this.audio?.pause();
  }

  resume() {
    if (!this.enabled) return;
    if (this.audio && !this.audio.ended) this.audio.play().catch(() => {});
  }

  stopAudio() {
    // pause only: the element stays cached (clearing src would throw the buffered audio away)
    this.audio?.pause();
    this.audio = null;
  }

  stop() { this.queue = []; this.current = null; this.stopAudio(); this.caption.hidden = true; this.syncCaptionLayout(); }
  clearTranscript() { this.stop(); }
}

export class Effects {
  constructor(narration) { this.context = null; this.narration = narration; }
  play(kind) {
    if (!this.narration.enabled) return;
    try {
      this.context ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const now = this.context.currentTime;
      const notes = { jump: [220, 330], coin: [520, 780], hit: [110, 65], shoot: [360, 210], win: [440, 880], boom: [160, 28] };
      const [from, to] = notes[kind] || notes.coin;
      oscillator.type = kind === 'hit' || kind === 'boom' ? 'sawtooth' : 'square';
      const length = kind === 'boom' ? .5 : .13;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + length * .8);
      gain.gain.setValueAtTime(kind === 'boom' ? .08 : .035, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + length);
      oscillator.connect(gain); gain.connect(this.context.destination);
      oscillator.start(now); oscillator.stop(now + length + .01);
    } catch {}
  }
}
