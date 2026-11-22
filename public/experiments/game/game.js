import { t, translations, getLanguage } from '/i18n.js';
import { Game } from './engine.js';
import { Input } from './input.js';
import { Narration, Effects } from './audio.js';
import { LEVELS } from './levels.js';
import { getStory } from './story.js';

const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'lt-career-game-v1';
const translate = (key, variables) => t(`game.${key}`, variables);

function localizedLevels() {
  const content = translations[getLanguage()].game;
  return LEVELS.map(level => {
    const copy = content.levels[level.id];
    return {
      ...level, ...copy,
      story: content.story.find(chapter => chapter.id === level.id),
      signs: level.signs.map((item, index) => ({ ...item, text: copy.signs[index] })),
      pickups: level.pickups.map((item, index) => ({ ...item, label: copy.pickups[index] }))
    };
  });
}

let levels = localizedLevels();
const input = new Input();
const narration = new Narration();
const effects = new Effects(narration);
let progress = loadProgress();
let chapterCardTimer;
let toastTimer;
let lastToast = 0;

const game = new Game($('#game-canvas'), input, narration, effects, {
  onHUD: updateHUD,
  onChapter: showChapter,
  onToast: showToast,
  onComplete: completeChapter,
  onGameOver: () => showOnly('#gameover-screen'),
  onAutoplay: enabled => { if (!enabled) showToast(translate('takeover')); },
  t: translate
});

function loadProgress() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { unlocked: Math.max(0, Math.min(levels.length - 1, value?.unlocked || 0)), reducedMotion: Boolean(value?.reducedMotion) };
  } catch { return { unlocked: 0, reducedMotion: false }; }
}

function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch {}
}

function updateHUD(status) {
  $('#hearts').textContent = `${'♥ '.repeat(status.hearts)}${'♡ '.repeat(3 - status.hearts)}`.trim();
  $('#hearts').setAttribute('aria-label', translate('lives', { count: status.hearts }));
  const count = status.required ? ` · ${status.collected}/${status.required}` : '';
  $('#objective').textContent = status.objective + count;
}

function showChapter(level, index) {
  $('#chapter-number').textContent = level.id === 'paths' ? '00' : String(index).padStart(2, '0');
  $('#chapter-name').textContent = level.short;
  $('#chapter-card-number').textContent = index === 0 ? translate('prologue') : `${translate('chapter')} ${String(index).padStart(2, '0')}`;
  $('#chapter-card-title').textContent = level.title;
  $('#chapter-card-subtitle').textContent = level.subtitle;
  $('#chapter-card').hidden = false;
  clearTimeout(chapterCardTimer);
  chapterCardTimer = setTimeout(() => { $('#chapter-card').hidden = true; }, 2600);
}

function showToast(text) {
  const now = performance.now();
  if (now - lastToast < 700 && $('#toast').textContent === text) return;
  lastToast = now;
  $('#toast').textContent = text;
  $('#toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toast').hidden = true; }, 1800);
}

function showOnly(selector) {
  ['#start-screen', '#pause-screen', '#gameover-screen', '#complete-screen', '#lesson-screen'].forEach(id => { $(id).hidden = id !== selector; });
  if (selector) $(selector).querySelector('button, a')?.focus();
}

function begin(index, withSound = narration.enabled, preserveInput = false, autoplay = game.autoplay) {
  game.stop(!preserveInput);
  game.autoplay = autoplay;
  narration.setEnabled(withSound);
  showOnly(null);
  $('#hud').hidden = false;
  $('#touch-controls').hidden = false;
  $('#caption').hidden = true;
  $('#toast').hidden = true;
  // buffer this chapter's lines and the next one's, so no line waits on a fetch
  narration.preload(levels[index].story?.cues);
  narration.preload(levels[index + 1]?.story?.cues);
  game.start(levels[index], index);
  $('#game-canvas').focus({ preventScroll: true });
}

let pendingIndex = null;
let lessonTimer;

function completeChapter(index, stats = {}) {
  narration.stop();
  const level = levels[index];
  if (level.lesson) { showLesson(index, stats); return; }
  advance(index);
}

function showLesson(index, stats) {
  const level = levels[index];
  pendingIndex = index;
  $('#lesson-chapter').textContent = level.title;
  $('#lesson-text').textContent = level.lesson;
  $('#lesson-proof').textContent = level.lessonProof || '';
  const result = $('#lesson-result');
  result.hidden = !level.featureLabels && level.id !== 'hire' && level.id !== 'production' && level.id !== 'softour' && level.id !== 'async' && level.id !== 'ai';
  if (level.featureLabels) {
    const count = stats.features || 0;
    if (game.autoplay) result.textContent = translate('lessonDemo');
    else result.textContent = count ? translate('lessonFeatures', { count, S: count === 1 ? '' : (getLanguage() === 'es' ? 'es' : 's') }) : translate('lessonClean');
  } else if (level.id === 'hire') {
    result.textContent = translate(stats.early ? 'lessonBuiltFirst' : 'lessonResearchFirst');
  } else if (level.id === 'softour') {
    const count = stats.blocked || 0;
    const plural = count === 1 ? '' : (getLanguage() === 'es' ? 's' : 's');
    result.textContent = count ? translate('lessonBlocked', { count, S: plural }) : translate('lessonNeverBlocked');
  } else if (level.id === 'async') {
    const count = stats.vague || 0;
    result.textContent = count ? translate('lessonVague', { count, S: count === 1 ? '' : 's' }) : translate('lessonClearFirst');
  } else if (level.id === 'ai') {
    const count = stats.fell || 0;
    result.textContent = count ? translate('lessonAiFell', { count, S: count === 1 ? '' : 's', T: count === 1 ? 'vez' : 'veces' }) : translate('lessonAiReviewed');
  } else if (level.id === 'production') {
    const password = translate('lessonRansom');
    const react = translate(stats.pickedReact ? 'lessonReact' : 'lessonOther');
    result.textContent = `${react} ${password}`;
  }
  showOnly('#lesson-screen');
  clearTimeout(lessonTimer);
  if (game.autoplay) lessonTimer = setTimeout(continueLesson, 6500);
}

function continueLesson() {
  clearTimeout(lessonTimer);
  if (pendingIndex === null) return;
  const index = pendingIndex;
  pendingIndex = null;
  advance(index);
}

function advance(index) {
  progress.unlocked = Math.max(progress.unlocked, Math.min(index + 1, levels.length - 1));
  saveProgress();
  renderChapters();
  $('#chapters-button').hidden = false;
  if (index === levels.length - 1) {
    $('#hud').hidden = true;
    $('#touch-controls').hidden = true;
    $('#toast').hidden = true;
    showOnly('#complete-screen');
  } else begin(index + 1, narration.enabled, true);
}

function pause() {
  if (!game.running || game.paused) return;
  game.pause();
  showOnly('#pause-screen');
}

function resume() {
  showOnly(null);
  game.resume();
  $('#game-canvas').focus({ preventScroll: true });
}

function renderChapters() {
  const list = $('#chapter-list');
  list.replaceChildren();
  levels.forEach((level, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chapter-choice';
    button.disabled = index > progress.unlocked;
    const number = document.createElement('span');
    number.textContent = index === 0 ? '00' : String(index).padStart(2, '0');
    const copy = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = level.title;
    const subtitle = document.createElement('small');
    subtitle.textContent = index > progress.unlocked ? translate('locked') : level.subtitle;
    copy.append(title, subtitle);
    button.append(number, copy);
    button.addEventListener('click', () => { $('#chapters-dialog').close(); begin(index); });
    list.append(button);
  });
}

function buildTranscript() {
  const content = $('#transcript-content');
  content.replaceChildren();
  getStory().forEach(chapter => {
    const section = document.createElement('section');
    section.className = 'transcript-chapter';
    const heading = document.createElement('h3');
    heading.textContent = `${chapter.number} · ${chapter.title} — ${chapter.subtitle}`;
    section.append(heading);
    chapter.cues.forEach(cue => {
      const paragraph = document.createElement('p');
      paragraph.textContent = cue.text;
      section.append(paragraph);
    });
    content.append(section);
  });
}

function updateMotionButton() {
  $('#motion-button').textContent = translate(game.reducedMotion ? 'motionOn' : 'motionOff');
  $('#motion-button').setAttribute('aria-pressed', String(game.reducedMotion));
}

function updateStartButtons() {
  $('#start-sound').textContent = translate(progress.unlocked > 0 ? 'continueSound' : 'playSound');
  $('#start-muted').textContent = translate(progress.unlocked > 0 ? 'continueMuted' : 'playMuted');
}

function openChapters() { renderChapters(); $('#chapters-dialog').showModal(); }
function openTranscript() { $('#transcript-dialog').showModal(); }

$('#start-sound').addEventListener('click', () => begin(progress.unlocked, true));
$('#start-muted').addEventListener('click', () => begin(progress.unlocked, false, false, false));
$('#start-restart').addEventListener('click', () => begin(0));
$('#start-sound').addEventListener('click', () => { game.autoplay = false; }, { capture: true });
$('#start-watch').addEventListener('click', () => begin(progress.unlocked, true, false, true));
$('#pause-watch-button').addEventListener('click', () => { game.autoplay = true; resume(); });
$('#lesson-continue').addEventListener('click', continueLesson);
$('#pause-button').addEventListener('click', pause);
$('#resume-button').addEventListener('click', resume);
$('#restart-button').addEventListener('click', () => begin(game.levelIndex));
$('#retry-button').addEventListener('click', () => begin(game.levelIndex));
$('#sound-button').addEventListener('click', () => {
  narration.setEnabled(!narration.enabled);
  narration.preload(levels[game.levelIndex]?.story?.cues);
  if (narration.enabled && game.paused === false) narration.resume();
});
$('#motion-button').addEventListener('click', () => {
  game.reducedMotion = !game.reducedMotion;
  progress.reducedMotion = game.reducedMotion;
  updateMotionButton();
  saveProgress();
});
$('#caption-replay').addEventListener('click', () => narration.replay());
$('#sound-hint-body').addEventListener('click', () => narration.setEnabled(true));
$('#sound-hint-close').addEventListener('click', () => narration.dismissHint());
$('#start-transcript-button').addEventListener('click', openTranscript);
$('#transcript-button').addEventListener('click', openTranscript);
$('#pause-chapters-button').addEventListener('click', openChapters);
$('#chapters-button').addEventListener('click', openChapters);
$('#replay-button').addEventListener('click', openChapters);
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); }));

window.addEventListener('keydown', event => {
  if (event.code !== 'Escape' && event.code !== 'KeyP') return;
  if (document.querySelector('dialog[open]')) return;
  if (game.paused) resume(); else pause();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('blur', () => { if (game.running && !game.paused) pause(); });
window.addEventListener('languagechange', () => {
  const active = game.running;
  const wasPaused = game.paused;
  const index = game.levelIndex;
  const withSound = narration.enabled;
  levels = localizedLevels();
  renderChapters();
  buildTranscript();
  updateMotionButton();
  updateStartButtons();
  narration.updateLabels();
  if (active) {
    begin(index, withSound);
    if (wasPaused) pause();
  }
});

game.reducedMotion = progress.reducedMotion || game.reducedMotion;
updateMotionButton();
updateStartButtons();
narration.updateLabels();
$('#chapters-button').hidden = progress.unlocked === 0;
renderChapters();
buildTranscript();
