import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { expect, test } from '@playwright/test';
import { translations } from '../../public/i18n.js';

const routes = ['/', '/cv/', '/experiments/', '/experiments/game/'];

async function selectLanguage(page, language) {
  await page.locator(`[data-set-language="${language}"]`).first().click();
}

test('production pages load without browser errors or failed local resources', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin === 'http://127.0.0.1:4173' && response.status() >= 400) {
      errors.push(`${response.status()} ${url.pathname}`);
    }
  });

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response.status()).toBe(200);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  }
  expect(errors).toEqual([]);
});

test('language switching updates page metadata, content, and the PDF URL', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'es');

  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page).toHaveTitle(translations.es.site.documentTitle);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', translations.es.site.description);
  await expect(page.locator('[data-i18n="site.hero.role"]')).toHaveText(translations.es.site.hero.role);
  await expect(page.locator('[data-i18n-href="cv.pdfPath"]')).toHaveAttribute('href', translations.es.cv.pdfPath);
  await expect(page.locator('[data-set-language="es"]')).toHaveAttribute('aria-pressed', 'true');
});

test('language selection persists across reloads and shared-header navigation', async ({ page }) => {
  await page.goto('/');
  await selectLanguage(page, 'es');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  await page.goto('/cv/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('[data-i18n-href="cv.pdfPath"]')).toHaveAttribute('href', translations.es.cv.pdfPath);

  await selectLanguage(page, 'en');
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('[data-i18n="site.hero.role"]')).toHaveText(translations.en.site.hero.role);
});

test('all translation references resolve on every page in both languages', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    for (const language of ['en', 'es']) {
      await selectLanguage(page, language);
      const missing = await page.evaluate(async language => {
        const { translations } = await import('/i18n.js');
        const keys = [...document.querySelectorAll('*')].flatMap(element =>
          [...element.attributes]
            .filter(attribute => attribute.name === 'data-i18n' || attribute.name.startsWith('data-i18n-'))
            .map(attribute => attribute.value)
        );
        return [...new Set(keys)].filter(key =>
          key.split('.').reduce((value, part) => value?.[part], translations[language]) === undefined
        );
      }, language);
      expect(missing, `${route} (${language})`).toEqual([]);
    }
  }
});

test('localized game content matches the level definitions', async ({ page }) => {
  await page.goto('/experiments/game/');
  const problems = await page.evaluate(async () => {
    const [{ LEVELS }, { translations }] = await Promise.all([
      import('/experiments/game/levels.js'),
      import('/i18n.js')
    ]);
    const problems = [];
    const ids = LEVELS.map(level => level.id);
    if (new Set(ids).size !== ids.length) problems.push('Duplicate level IDs');

    for (const language of ['en', 'es']) {
      const content = translations[language].game;
      for (const level of LEVELS) {
        const copy = content.levels[level.id];
        if (!copy) {
          problems.push(`${language}: missing level ${level.id}`);
          continue;
        }
        if (!content.story.some(chapter => chapter.id === level.id)) problems.push(`${language}: missing story ${level.id}`);
        if (copy.signs.length !== level.signs.length) problems.push(`${language}: sign count ${level.id}`);
        if (copy.pickups.length !== level.pickups.length) problems.push(`${language}: pickup count ${level.id}`);
      }
    }
    return problems;
  });
  expect(problems).toEqual([]);
});

test('mobile navigation supports Escape, focus restoration, and link dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem('lt-game-hint-dismissed', '1'));
  await page.goto('/');

  const toggle = page.locator('.nav-toggle');
  const navigation = page.locator('#site-nav');
  await expect(toggle).toBeVisible();
  await expect(navigation).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();

  await toggle.click();
  await navigation.locator('a[href="/#experience"]').click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/\/#experience$/);
});

test('dismissing the desktop game hint persists across reloads', async ({ page }) => {
  await page.goto('/');
  const hint = page.locator('#game-hint');
  await expect(hint).toBeVisible();
  await page.locator('.game-hint-close').click();
  await expect(hint).toBeHidden();

  await page.reload();
  await expect(page.locator('#game-hint')).toBeHidden();
});

test('English and Spanish downloads return non-empty PDF files', async ({ page }) => {
  await page.goto('/cv/');

  for (const language of ['en', 'es']) {
    await selectLanguage(page, language);
    const downloadEvent = page.waitForEvent('download');
    await page.locator('[data-i18n-href="cv.pdfPath"]').click();
    const download = await downloadEvent;
    expect(download.suggestedFilename()).toBe(basename(translations[language].cv.pdfPath));
    const contents = await readFile(await download.path());
    expect(contents.subarray(0, 5).toString()).toBe('%PDF-');
    expect(contents.length).toBeGreaterThan(1000);
  }
});

test('the CV print layout hides controls and keeps the document visible', async ({ page }) => {
  await page.goto('/cv/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.cv-toolbar')).toBeHidden();
  await expect(page.locator('.cv-document')).toBeVisible();
  await expect(page.locator('.cv-document')).toHaveCSS('box-shadow', 'none');
});

test('the game starts muted and supports pause and resume', async ({ page }) => {
  await page.goto('/experiments/game/');
  await page.locator('#start-muted').click();
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#start-screen')).toBeHidden();
  await expect(page.locator('#sound-button')).toHaveAttribute('aria-pressed', 'false');

  await page.locator('#pause-button').click();
  await expect(page.locator('#pause-screen')).toBeVisible();
  await page.locator('#resume-button').click();
  await expect(page.locator('#pause-screen')).toBeHidden();
  await expect(page.locator('#game-canvas')).toBeFocused();
});

test('the transcript and reduced-motion preference remain usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/experiments/game/');
  await page.locator('#start-transcript-button').click();

  const transcript = page.locator('#transcript-dialog');
  await expect(transcript).toBeVisible();
  await expect(transcript.locator('.transcript-chapter')).toHaveCount(translations.en.game.story.length);
  await expect(transcript.locator('.transcript-chapter p').first()).toHaveText(translations.en.game.story[0].cues[0].text);
  await page.keyboard.press('Escape');
  await expect(transcript).toBeHidden();
  await expect(page.locator('#start-screen')).toBeVisible();

  await page.locator('#start-muted').click();
  await page.locator('#pause-button').click();
  await page.locator('#transcript-button').click();
  await expect(transcript).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(transcript).toBeHidden();

  const motion = page.locator('#motion-button');
  await expect(motion).toHaveAttribute('aria-pressed', 'false');
  await motion.click();
  await expect(motion).toHaveAttribute('aria-pressed', 'true');
  const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('lt-career-game-v1')));
  expect(progress.reducedMotion).toBe(true);

  await page.reload();
  await page.locator('#start-muted').click();
  await page.locator('#pause-button').click();
  await expect(page.locator('#motion-button')).toHaveAttribute('aria-pressed', 'true');
});

test('the skip link is the first keyboard stop and targets the main content', async ({ page }) => {
  await page.goto('/');
  const skipLink = page.locator('.skip-link');
  await page.keyboard.press('Tab');
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/#main-content$/);
});
