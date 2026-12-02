import { CatSim } from './engine.js';

new CatSim({
  container: document.getElementById('stage'),
  canvas: document.getElementById('scene'),
  badge: document.getElementById('cat-badge'),
  choices: document.getElementById('choices'),
  uploadDialog: document.getElementById('upload-dialog'),
  fileInput: document.getElementById('file-input'),
  dropzone: document.getElementById('dropzone'),
  previewCanvas: document.getElementById('preview-canvas'),
  nameInput: document.getElementById('cat-name-input'),
  submitBtn: document.getElementById('upload-submit'),
  sizeInput: document.getElementById('cat-size'),
  widthInput: document.getElementById('cat-width'),
});

document.getElementById('theme').addEventListener('click', (e) => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  document.documentElement.dataset.theme = newTheme;
  localStorage.setItem('pet-the-cat-theme', newTheme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = newTheme === 'dark' ? '#101722' : '#fbf5ec';
  e.currentTarget.setAttribute('aria-checked', String(!isDark));
});

document.getElementById('proportions-toggle').addEventListener('click', (e) => {
  const panel = document.getElementById('proportions-panel');
  const expanded = e.currentTarget.getAttribute('aria-expanded') === 'true';
  panel.hidden = expanded;
  e.currentTarget.setAttribute('aria-expanded', String(!expanded));
});

document.getElementById('upload-cancel').addEventListener('click', () => {
  document.getElementById('upload-dialog').close();
});
document.getElementById('upload-close').addEventListener('click', () => {
  document.getElementById('upload-dialog').close();
});
