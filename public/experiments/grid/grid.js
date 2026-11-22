const canvas = document.querySelector('#grid-canvas');
const meter = document.querySelector('.scroll-meter span');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const context = canvas.getContext('2d', { alpha: false });

if (!context) {
  canvas.hidden = true;
  throw new Error('Canvas 2D is not available.');
}

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const palette = [
  { at: 0, color: [117, 158, 114] },
  { at: 0.34, color: [200, 231, 165] },
  { at: 0.68, color: [216, 200, 146] },
  { at: 1, color: [239, 237, 225] },
];
const toneMultipliers = [0.72, 0.84, 0.94, 1, 1.08];

let width = 0;
let height = 0;
let cellSize = 24;
let cells = [];
let tones = [];
let frame = 0;

function noise(x, y, salt = 0) {
  let value = Math.imul(x + 31 + salt, 374761393) + Math.imul(y + 17, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
}

function colorAt(progress) {
  const endIndex = palette.findIndex((stop) => stop.at >= progress);
  if (endIndex <= 0) return palette[0].color;

  const start = palette[endIndex - 1];
  const end = palette[endIndex];
  const local = clamp((progress - start.at) / (end.at - start.at));
  return start.color.map((channel, index) => Math.round(channel + (end.color[index] - channel) * local));
}

function updateTones(progress) {
  const base = colorAt(progress);
  tones = toneMultipliers.map((multiplier) => {
    const channels = base.map((channel) => Math.min(255, Math.round(channel * multiplier)));
    return `rgb(${channels.join(',')})`;
  });
}

function scrollProgress() {
  if (motionQuery.matches) return 0.82;
  const available = document.documentElement.scrollHeight - window.innerHeight;
  return available > 0 ? clamp(window.scrollY / available) : 0;
}

function buildGrid() {
  width = window.innerWidth;
  height = window.innerHeight;
  cellSize = width < 640 ? 18 : width < 1100 ? 22 : 26;

  const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);

  const columns = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  cells = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const vertical = 1 - (row + 0.5) / rows;
      const horizontal = (column + 0.5) / columns;
      const random = noise(column, row);
      const order = vertical * 0.62 + horizontal * 0.24 + random * 0.14;
      const duration = 0.19 + noise(column, row, 43) * 0.1;

      cells.push({
        x: column * cellSize,
        y: row * cellSize,
        threshold: 0.025 + order * 0.69,
        duration,
        tone: Math.floor(noise(column, row, 91) * toneMultipliers.length),
      });
    }
  }
}

function draw() {
  frame = 0;
  const progress = scrollProgress();
  updateTones(progress);

  context.fillStyle = '#0d120e';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#151c17';

  for (const cell of cells) {
    context.fillRect(cell.x + 0.5, cell.y + 0.5, cellSize - 1, cellSize - 1);
  }

  for (const cell of cells) {
    const local = clamp((progress - cell.threshold) / cell.duration);
    if (local === 0) continue;

    const eased = 1 - (1 - local) ** 3;
    const fillHeight = cellSize * eased;
    context.fillStyle = tones[cell.tone];
    context.fillRect(
      cell.x + 0.5,
      cell.y + cellSize - fillHeight,
      cellSize - 1,
      fillHeight - 0.5,
    );

    if (local < 1) {
      context.fillStyle = 'rgba(255, 255, 255, 0.2)';
      context.fillRect(cell.x + 0.5, cell.y + cellSize - fillHeight, cellSize - 1, 1);
    }
  }

  meter.style.transform = `scaleY(${motionQuery.matches ? 0 : progress})`;
}

function requestDraw() {
  if (!frame) frame = window.requestAnimationFrame(draw);
}

function rebuild() {
  buildGrid();
  requestDraw();
}

window.addEventListener('scroll', requestDraw, { passive: true });
window.addEventListener('resize', rebuild, { passive: true });
motionQuery.addEventListener('change', requestDraw);

rebuild();
