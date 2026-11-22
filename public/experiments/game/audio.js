import { getLanguage, t } from '/i18n.js';

export class Narration {
  constructor() {
    this.enabled = false;
    this.audio = null;
    this.utterance = null;
    this.queue = [];
    this.captionTime = 0;
    this.current = null;
    this.playbackToken = 0;
    this.caption = document.querySelector('#caption');
    this.captionText = document.querySelector('#caption-text');
  }

  updateLabels() {
    const button = document.querySelector('#sound-button');
    button.textContent = t(this.enabled ? 'game.soundOn' : 'game.soundOff');
    button.setAttribute('aria-label', t(this.enabled ? 'game.narrationOff' : 'game.narrationOn'));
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
    if (!this.current) { this.caption.hidden = true; return; }
    this.captionText.textContent = this.current.text;
    this.caption.hidden = false;
    this.captionTime = Math.max(3.5, this.current.text.split(/\s+/).length / 2.7);
    if (this.enabled) this.playCurrent();
  }

  playCurrent() {
    const language = getLanguage();
    const path = `/experiments/game/audio/${language}/${this.current.id}.mp3`;
    // Missing pre-generated audio (e.g. new lines) falls back to the browser voice.
    this.playAudio(path, () => this.speakCurrent());
  }

  playAudio(path, fallback) {
    const token = ++this.playbackToken;
    this.audio = new Audio(path);
    this.audio.volume = 0.9;
    let fellBack = false;
    const useFallback = () => {
      if (!fallback || fellBack || token !== this.playbackToken || !this.enabled) return;
      fellBack = true;
      this.stopAudio();
      fallback();
    };
    this.audio.addEventListener('loadedmetadata', () => { this.captionTime = this.audio.duration + .75; });
    this.audio.addEventListener('ended', () => { this.captionTime = Math.min(this.captionTime, .4); });
    this.audio.addEventListener('error', useFallback);
    this.audio.play().catch(useFallback);
  }

  speakCurrent() {
    if (!('speechSynthesis' in window) || !this.current) return;
    const language = getLanguage();
    const token = ++this.playbackToken;
    // Spoken-only respelling (captions keep the real word); mirrors scripts/generate-narration.py.
    const spoken = language === 'es' ? this.current.text.replace(/Python/g, 'Páiton') : this.current.text;
    const utterance = new SpeechSynthesisUtterance(spoken);
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = language === 'es'
      ? voices.find(voice => /^es-(VE|419)/i.test(voice.lang)) || voices.find(voice => voice.lang.toLowerCase().startsWith('es')) || null
      : voices.find(voice => /^en-US/i.test(voice.lang)) || voices.find(voice => voice.lang.toLowerCase().startsWith('en')) || null;
    utterance.lang = utterance.voice?.lang || (language === 'es' ? 'es-ES' : 'en-US');
    utterance.rate = .96;
    utterance.volume = .9;
    utterance.addEventListener('end', () => {
      if (token === this.playbackToken) this.captionTime = Math.min(this.captionTime, .4);
    });
    utterance.addEventListener('error', () => {
      if (token === this.playbackToken) this.captionTime = Math.max(4, this.current.text.split(/\s+/).length / 2.7);
    });
    this.utterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  isPlaying() {
    return Boolean(
      (this.audio && !this.audio.ended && !this.audio.paused) ||
      (this.utterance && window.speechSynthesis?.speaking && !window.speechSynthesis?.paused)
    );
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
    if (this.utterance && window.speechSynthesis?.speaking) window.speechSynthesis.pause();
  }

  resume() {
    if (!this.enabled) return;
    if (this.audio && !this.audio.ended) this.audio.play().catch(() => {});
    else if (this.utterance) window.speechSynthesis?.resume();
  }

  stopAudio() {
    this.playbackToken++;
    if (this.audio) { this.audio.pause(); this.audio.src = ''; }
    this.audio = null;
    if (this.utterance && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    this.utterance = null;
  }

  stop() { this.queue = []; this.current = null; this.stopAudio(); this.caption.hidden = true; }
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
