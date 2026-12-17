// Canvas size, ground line, door size, shared helpers and styles.
export const WIDTH = 960;
export const HEIGHT = 540;
export const GROUND = 450;
export const DOOR_W = 92;
export const DOOR_H = 132;
export const BUILD_STEPS = { length: 6 }; // stack, deploy, domain, hosting, PayPal, launched (labels in i18n `buildSteps`)
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export const DOOR_STYLE = {
  java: { frame: '#e76f00', panel: '#5a2c06', label: 'JAVA' },
  php: { frame: '#777bb4', panel: '#2f3360', label: 'PHP' },
  ruby: { frame: '#cc342d', panel: '#4d1411', label: 'RUBY' },
  python: { frame: '#3776ab', panel: '#13304d', label: 'PYTHON' },
  servers: { frame: '#4fb286', panel: '#0f2e24', label: 'SERVERS' },
  friday: { frame: '#ffd166', panel: '#2a2340', label: 'FRIDAY' }
};

// JS Fatigue crates: label and colour per framework (neutral: nobody gets mocked).
export const CRATE_STYLE = {
  react: { label: 'REACT', color: '#61dafb' },
  vue: { label: 'VUE', color: '#42b883' },
  angular: { label: 'ANGULAR', color: '#dd0031' },
  jquery: { label: 'JQUERY', color: '#0769ad' },
  svelte: { label: 'SVELTE', color: '#ff3e00' }
};
