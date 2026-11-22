import { applyTranslations, setLanguage } from '/i18n.js';

applyTranslations();
window.addEventListener('languagechange', () => applyTranslations());
document.querySelectorAll('[data-set-language]').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.setLanguage));
});

