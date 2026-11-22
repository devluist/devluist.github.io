import en from './i18n/en.js';
import es from './i18n/es.js';

export const translations = { en, es };

const STORAGE_KEY = 'lt-language';
let currentLanguage = 'en';

export function getLanguage() {
  return currentLanguage;
}

export function initializeLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'es') currentLanguage = saved;
    else currentLanguage = navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  } catch {
    currentLanguage = navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  return currentLanguage;
}

export function t(key, variables = {}, language = currentLanguage) {
  const value = key.split('.').reduce((result, part) => result?.[part], translations[language]);
  if (typeof value !== 'string') return key;
  return Object.entries(variables).reduce((text, [name, replacement]) => text.replaceAll(`{${name}}`, replacement), value);
}

export function applyTranslations(root = document) {
  document.documentElement.lang = currentLanguage;
  const page = document.body.dataset.page;
  if (page) {
    document.title = t(`${page}.documentTitle`);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = t(`${page}.description`);
  }
  root.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach(element => { element.innerHTML = t(element.dataset.i18nHtml); });
  for (const attribute of ['aria-label', 'title', 'content', 'href', 'alt']) {
    root.querySelectorAll(`[data-i18n-${attribute}]`).forEach(element => {
      element.setAttribute(attribute, t(element.dataset[`i18n${attribute.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('')}`]));
    });
  }
  root.querySelectorAll('[data-set-language]').forEach(button => {
    const selected = button.dataset.setLanguage === currentLanguage;
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', t(`language.${button.dataset.setLanguage === 'en' ? 'english' : 'spanish'}`));
  });
}

export function setLanguage(language) {
  if (language !== 'en' && language !== 'es') return;
  currentLanguage = language;
  try { localStorage.setItem(STORAGE_KEY, language); } catch {}
  window.dispatchEvent(new CustomEvent('languagechange', { detail: { language } }));
}

if (typeof window !== 'undefined') initializeLanguage();
