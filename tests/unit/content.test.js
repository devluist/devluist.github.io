import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import test from 'node:test';
import { translations } from '../../public/i18n.js';

const languages = ['en', 'es'];
const audioRoot = resolve('public/experiments/game/audio');

function leaves(value, prefix = '', result = new Map()) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => leaves(item, `${prefix}.${index}`, result));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => leaves(item, prefix ? `${prefix}.${key}` : key, result));
  } else {
    result.set(prefix, value);
  }
  return result;
}

function placeholders(value) {
  return [...new Set(
    [...value.matchAll(/\{([^{}]+)\}/g)]
      .map(match => match[1])
      .filter(name => !['S', 'T'].includes(name))
  )].sort();
}

test('every English translation has a Spanish counterpart with the same array shape', () => {
  const english = leaves(translations.en);
  const spanish = leaves(translations.es);
  const missing = [...english.keys()].filter(key => !spanish.has(key));
  assert.deepEqual(missing, []);
});

test('non-plural translation placeholders match across languages', () => {
  const english = leaves(translations.en);
  const spanish = leaves(translations.es);
  const mismatches = [];

  for (const [key, value] of english) {
    if (typeof value !== 'string' || typeof spanish.get(key) !== 'string') continue;
    if (JSON.stringify(placeholders(value)) !== JSON.stringify(placeholders(spanish.get(key)))) mismatches.push(key);
  }

  assert.deepEqual(mismatches, []);
});

test('story chapters and cue IDs match across languages', () => {
  const stories = languages.map(language => translations[language].game.story);
  const chapterIds = stories.map(story => story.map(chapter => chapter.id));
  assert.deepEqual(chapterIds[1], chapterIds[0]);

  for (const story of stories) {
    assert.equal(new Set(story.map(chapter => chapter.id)).size, story.length);
    const allCueIds = story.flatMap(chapter => chapter.cues.map(cue => cue.id));
    assert.equal(new Set(allCueIds).size, allCueIds.length);
    for (const chapter of story) {
      assert.ok(chapter.cues.length > 0, `${chapter.id} has narration cues`);
      for (const cue of chapter.cues) assert.ok(cue.text.trim(), `${cue.id} has narration text`);
    }
  }

  stories[0].forEach((chapter, index) => {
    const expected = chapter.cues.map(cue => cue.id);
    assert.deepEqual(stories[1][index].cues.map(cue => cue.id), expected, chapter.id);
  });
});

for (const language of languages) {
  test(`${language} narration manifests and MP3 files cover every story cue`, async () => {
    const directory = resolve(audioRoot, language);
    const manifest = JSON.parse(await readFile(resolve(directory, 'manifest.json'), 'utf8'));
    const cueIds = translations[language].game.story.flatMap(chapter => chapter.cues.map(cue => cue.id)).sort();
    const manifestIds = Object.keys(manifest).sort();
    const audioIds = (await readdir(directory))
      .filter(file => file.endsWith('.mp3'))
      .map(file => file.slice(0, -4))
      .sort();

    assert.deepEqual(manifestIds, cueIds);
    assert.deepEqual(audioIds, cueIds);
    for (const id of cueIds) {
      assert.match(manifest[id], /^[0-9a-f]{16}$/, `${id} has a content hash`);
      assert.ok((await stat(resolve(directory, `${id}.mp3`))).size > 0, `${id}.mp3 is not empty`);
    }
  });
}
