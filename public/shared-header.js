// Shared portfolio header.
//
// Canonical markup lives here (renderHeader). Every page mounts it into its
// <header> element and relies on /shared-header.css for styling. To change the
// header, update this file plus /shared-header.css (and the header.* keys in
// the /i18n/ locale modules) so all pages stay identical.

import { applyTranslations, setLanguage } from '/i18n.js';

const HINT_STORAGE_KEY = 'lt-game-hint-dismissed';

const HEADER_MARKUP = `
  <div class="shell header-inner">
    <a class="wordmark" href="/" data-i18n-aria-label="site.header.homeLabel" aria-label="Luis Tena, home">LT<span>.</span></a>
    <nav class="site-nav" id="site-nav" data-i18n-aria-label="site.header.navLabel" aria-label="Main navigation">
      <a href="/#experience" data-i18n="site.nav.experience">Experience</a>
      <a href="/#products" data-i18n="site.nav.products">Products</a>
      <a href="/#skills" data-i18n="site.nav.skills">Skills</a>
      <a href="/#contact" data-i18n="site.nav.contact">Contact</a>
      <div class="nav-game-wrap">
        <a class="nav-game" href="/experiments/game/" aria-describedby="game-hint"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12h4M8 10v4"/><path d="M15 11h.01M18 13h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg><span data-i18n="site.nav.game">Game</span><span class="nav-game-tag" data-i18n="site.nav.gameTag">3–5 min</span></a>
        <div class="game-hint" id="game-hint">
          <svg class="game-hint-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12h4M8 10v4"/><path d="M15 11h.01M18 13h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>
          <p></p>
          <span class="game-hint-long" data-i18n="site.header.gameHint" hidden>My CV, but playable: a 3–5 min adventure</span>
          <button type="button" class="game-hint-close" data-i18n-aria-label="site.nav.gameHintClose" aria-label="Dismiss game hint">×</button>
        </div>
      </div>
      <a class="nav-cv" href="/cv/" data-i18n="site.nav.cv">View CV</a>
    </nav>
    <div class="language-switch" role="group" data-i18n-aria-label="language.label" aria-label="Language"><button type="button" data-set-language="en">EN</button><button type="button" data-set-language="es">ES</button></div>
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="site-nav" data-i18n-aria-label="site.nav.menu" aria-label="Menu"><span></span><span></span><span></span></button>
  </div>
`;

// The tooltip behaves differently per context:
// - Desktop: a tooltip under the "Game" link, dismissed with an X (persisted).
// - Mobile, menu closed: a compact controller-icon tooltip anchored to the
//   menu button, pointing at it.
// - Mobile, menu open: the hint reads inline next to the "Game" link as text.
// - On the game page itself the hint is never shown (the visitor is already there).
function wireGameHint(gameHint, header, siteNav, navToggle) {
  const isDesktop = () => window.matchMedia('(min-width: 701px)').matches;
  const isGamePage = document.body.dataset.page === 'game';
  const hintText = gameHint.querySelector('p');
  const longSpan = gameHint.querySelector('.game-hint-long');
  const navWrap = gameHint.parentElement;
  const headerInner = header.querySelector('.header-inner');

  const menuOpen = () => Boolean(siteNav?.classList.contains('is-open'));
  const longText = () => (longSpan ? longSpan.textContent.trim() : '');
  const place = inNav => {
    const target = inNav ? navWrap : headerInner;
    if (target && gameHint.parentElement !== target) target.append(gameHint);
  };

  const apply = () => {
    header.dataset.menuOpen = menuOpen() ? 'true' : 'false';
    header.dataset.hintMode = '';
    if (isGamePage) {
      gameHint.hidden = true;
      return;
    }
    if (isDesktop()) {
      place(true);
      if (hintText) hintText.textContent = longText();
      gameHint.hidden = (() => {
        try { return localStorage.getItem(HINT_STORAGE_KEY) === '1'; } catch { return false; }
      })();
      header.dataset.hintMode = 'desktop';
      return;
    }
    gameHint.hidden = false;
    if (menuOpen()) {
      place(true);
      if (hintText) hintText.textContent = longText();
      header.dataset.hintMode = 'menu';
    } else {
      // The collapsed nav is display:none; move the pointer tooltip into the
      // header so it stays visible, anchored under the menu button.
      place(false);
      header.dataset.hintMode = 'pointer';
    }
  };

  const dismiss = () => {
    gameHint.hidden = true;
    try { localStorage.setItem(HINT_STORAGE_KEY, '1'); } catch {}
  };
  const closeButton = gameHint.querySelector('.game-hint-close');
  closeButton?.addEventListener('click', dismiss);
  gameHint.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isDesktop()) dismiss();
  });

  apply();
  window.matchMedia('(min-width: 701px)').addEventListener('change', apply);
  navToggle?.addEventListener('click', () => requestAnimationFrame(apply));
  siteNav?.addEventListener('click', () => requestAnimationFrame(apply));
  document.addEventListener('click', () => requestAnimationFrame(apply));
  requestAnimationFrame(apply);
  window.addEventListener('load', apply);
  return apply;
}

export function mountHeader(header) {
  if (!header || header.dataset.headerMounted === 'true') return;
  header.classList.add('shared-header');
  header.innerHTML = HEADER_MARKUP;
  header.dataset.headerMounted = 'true';

  const navToggle = header.querySelector('.nav-toggle');
  const siteNav = header.querySelector('.site-nav');
  if (navToggle && siteNav) {
    const setMenuOpen = open => {
      navToggle.setAttribute('aria-expanded', String(open));
      siteNav.classList.toggle('is-open', open);
    };
    navToggle.addEventListener('click', () => {
      setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    siteNav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('click', event => {
      if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) setMenuOpen(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
    window.matchMedia('(min-width: 701px)').addEventListener('change', () => setMenuOpen(false));
  }

  const gameHint = header.querySelector('#game-hint');
  if (gameHint) {
    const applyHint = wireGameHint(gameHint, header, siteNav, navToggle);
    // The visible hint text is derived from the translated label; re-apply it
    // after every language change so it follows the selected language.
    window.addEventListener('languagechange', () => requestAnimationFrame(applyHint));
  }

  // The switch lives in the injected markup, so bind it here: /site.js ran
  // before this header existed and could not see these buttons.
  header.querySelectorAll('[data-set-language]').forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.setLanguage));
  });
}

const header = document.querySelector('header.shared-header, header[data-shared-header]');
if (header) {
  mountHeader(header);
  // Re-apply labels through the normal i18n flow so the header follows the
  // selected language and future language switches.
  applyTranslations(header);
}
