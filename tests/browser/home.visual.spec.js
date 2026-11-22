import { expect, test } from '@playwright/test';
import { translations } from '../../public/i18n.js';

const cases = [
  { name: 'en-desktop', language: 'en', width: 1440, height: 900 },
  { name: 'es-desktop', language: 'es', width: 1440, height: 900 },
  { name: 'en-mobile', language: 'en', width: 390, height: 844 },
  { name: 'es-mobile', language: 'es', width: 390, height: 844 }
];

for (const { name, language, width, height } of cases) {
  test(`@visual homepage ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(language => {
      localStorage.setItem('lt-language', language);
      localStorage.setItem('lt-game-hint-dismissed', '1');
    }, language);
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('[data-i18n="site.hero.role"]')).toHaveText(translations[language].site.hero.role);
    await expect(page).toHaveScreenshot(`homepage-${name}.png`, { fullPage: true });
  });
}
