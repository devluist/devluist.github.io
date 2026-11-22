import { applyTranslations, setLanguage } from '/i18n.js';

applyTranslations();
window.addEventListener('languagechange', () => applyTranslations());
document.querySelectorAll('[data-set-language]').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.setLanguage));
});

const designsMenu = document.querySelector('.designs-menu');
if (designsMenu) {
  document.addEventListener('click', event => {
    if (designsMenu.open && !designsMenu.contains(event.target)) designsMenu.open = false;
  });
  designsMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      designsMenu.open = false;
      designsMenu.querySelector('summary').focus();
    }
  });
  designsMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { designsMenu.open = false; });
  });
}
