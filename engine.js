const STORAGE_KEY = 'pet-the-cat-custom-cats-v1';

const fufuUrl = new URL('./assets/cats/fufu_transparent.png', import.meta.url).href;

const PRESET_CATS = [
  {
    id: 'fufu',
    name: '夫夫',
    type: 'image',
    src: fufuUrl,
    swatchBg: '#e8d7bd',
  },
  {
    id: 'kuro',
    name: '黑猫',
    type: 'procedural',
    coat: { base: '#242327', belly: '#313036', earInner: '#6b4d52', eye: '#e7b944', nose: '#4d3c3f', pattern: 'solid' },
    swatch: 'radial-gradient(circle at 35% 35%, #3f3d44 0%, #242327 65%, #161518 100%)',
  },
  {
    id: 'mugi',
    name: '橘猫 (茶トラ)',
    type: 'procedural',
    coat: { base: '#df9446', belly: '#f7e5cc', stripe: '#b96926', earInner: '#e7a99b', eye: '#86a64d', nose: '#d47e78', pattern: 'tabby' },
    swatch: 'repeating-linear-gradient(115deg, #df9446 0 9px, #c06f29 9px 15px)',
  },
  {
    id: 'hana',
    name: '三花猫 (三毛猫)',
    type: 'procedural',
    coat: { base: '#f7f1e6', belly: '#ffffff', patchA: '#de873b', patchB: '#2d2926', earInner: '#e9ada4', eye: '#7ea252', nose: '#e08982', pattern: 'calico' },
    swatch: 'conic-gradient(#f7f1e6 0 130deg, #de873b 130deg 245deg, #2d2926 245deg 360deg)',
  },
  {
    id: 'shiro',
    name: '白猫',
    type: 'procedural',
    coat: { base: '#f9f6f0', belly: '#ffffff', earInner: '#efc2bc', eye: '#70a9d6', nose: '#e79d9a', pattern: 'solid' },
    swatch: 'radial-gradient(circle at 35% 35%, #ffffff 0%, #f4efe6 70%, #e5ddd0 100%)',
  },
  {
    id: 'saba',
    name: '银虎斑 (サバトラ)',
    type: 'procedural',
    coat: { base: '#a9aeb4', belly: '#e4e7ea', stripe: '#5d636c', earInner: '#d8a9a6', eye: '#91ad59', nose: '#8d6f6f', pattern: 'tabby' },
    swatch: 'repeating-linear-gradient(115deg, #aeb3b9 0 9px, #686e77 9px 15px)',
  },
  {
    id: 'hachi',
    name: '奶牛猫 (ハチワレ)',
    type: 'procedural',
    coat: { base: '#25262a', belly: '#f7f5f0', earInner: '#dfa7a0', eye: '#95b250', nose: '#d98c89', pattern: 'tuxedo' },
    swatch: 'linear-gradient(135deg, #25262a 0 52%, #f7f5f0 52% 100%)',
  },
  {
    id: 'kiji',
    name: '狸花猫 (キジトラ)',
    type: 'procedural',
    coat: { base: '#9e8466', belly: '#dfd2c0', stripe: '#4d3b2b', earInner: '#cfa096', eye: '#8ea84f', nose: '#965c54', pattern: 'tabby' },
    swatch: 'repeating-linear-gradient(115deg, #9e8466 0 9px, #523f2e 9px 15px)',
  },
  {
    id: 'siam',
    name: '暹罗猫 (シャム)',
    type: 'procedural',
    coat: { base: '#efe5d4', belly: '#f8f2e6', point: '#4e3c33', earInner: '#6e584d', eye: '#5ca3e6', nose: '#3c2d26', pattern: 'siamese' },
    swatch: 'radial-gradient(circle at 50% 50%, #4e3c33 0 38%, #efe5d4 65% 100%)',
  },
  {
    id: 'gray',
    name: '蓝猫 (グレー)',
    type: 'procedural',
    coat: { base: '#7d8794', belly: '#9aa4b0', earInner: '#b59296', eye: '#e0a944', nose: '#565d67', pattern: 'solid' },
    swatch: 'radial-gradient(circle at 35% 35%, #959fad 0%, #7d8794 70%, #616a75 100%)',
  },
];

class PurrAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = false;
    this.intensity = 0;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // Warm low-frequency purr oscillators (24 Hz + 48 Hz)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 24.5;

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 49;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 145;
    lp.Q.value = 2.4;

    // Breathing LFO (~0.42 Hz inhale/exhale cycle)
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.42;

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.35;

    const purrGain = this.ctx.createGain();
    purrGain.gain.value = 0.55;

    lfo.connect(lfoGain);
    lfoGain.connect(purrGain.gain);

    // Soft textured air noise
    const bufSize = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.0;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuf;
    noise.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 210;
    bp.Q.value = 1.6;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.16;

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(purrGain);
    purrGain.connect(this.master);

    noise.connect(bp);
    bp.connect(noiseGain);
    noiseGain.connect(this.master);

    osc1.start();
    osc2.start();
    lfo.start();
    noise.start();
  }

  setEnabled(on) {
    this.enabled = on;
    if (on) {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }
    this.update(this.intensity);
  }

  update(intensity) {
    this.intensity = intensity;
    if (!this.ctx || !this.master) return;
    const target = this.enabled ? 0.05 + intensity * 0.24 : 0;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }
}

export class CatSim {
  constructor(opts) {
    this.container = opts.container;
    this.canvas = opts.canvas;
    this.ctx = this.canvas.getContext('2d');
    this.badge = opts.badge;
    this.choicesEl = opts.choices;
    this.uploadDialog = opts.uploadDialog;
    this.fileInput = opts.fileInput;
    this.dropzone = opts.dropzone;
    this.previewCanvas = opts.previewCanvas;
    this.nameInput = opts.nameInput;
    this.submitBtn = opts.submitBtn;
    this.sizeInput = opts.sizeInput;
    this.widthInput = opts.widthInput;

    this.soundBtn = document.getElementById('sound');
    this.expandBtn = document.getElementById('expand');
    this.expandIcon = document.getElementById('expand-icon');
    this.autoCutoutEl = document.getElementById('auto-cutout');
    this.toleranceEl = document.getElementById('cutout-tolerance');
    this.toleranceValEl = document.getElementById('tolerance-val');
    this.toleranceRowEl = document.getElementById('tolerance-row');
    this.uploadForm = document.getElementById('upload-form');
    this.noticeEl = document.getElementById('notice');

    this.purrAudio = new PurrAudio();
    this.imageCache = new Map();

    this.customCats = this.loadCustomCats();
    this.cats = [...PRESET_CATS, ...this.customCats];
    this.activeCat = this.cats[0];

    // Proportion state
    this.sizeScale = 1.0;
    this.widthScale = 1.0;

    // Physics state (spine nodes for soft-body squash & fur shear)
    this.nodeCount = 36;
    this.spine = Array.from({ length: this.nodeCount }, () => ({
      y: 0,
      x: 0,
      vy: 0,
      vx: 0,
    }));

    this.pointer = {
      down: false,
      x: 0.5,
      y: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      vx: 0,
      vy: 0,
      zone: 'none', // 'head' | 'back' | 'tail'
      trail: [],
    };

    this.tailPull = { x: 0, y: 0, vx: 0, vy: 0 };
    this.headTilt = { angle: 0, v: 0 };
    this.happy = 0; // 0..1
    this.purrLevel = 0; // 0..1
    this.blinkTimer = 2.5;
    this.blinkOpen = 1;
    this.particles = [];
    this.keys = { space: false, t: false };
    this.lastTime = performance.now();

    // Upload staging state
    this.pendingUploadImage = null;
    this.pendingProcessedDataUrl = null;

    this.initThemeButton();
    this.renderChoices();
    this.selectCat(this.activeCat.id, false);
    this.bindEvents();
    this.resizeCanvas();
    this.loop(performance.now());
  }

  initThemeButton() {
    const themeBtn = document.getElementById('theme');
    if (themeBtn) {
      const isDark = document.documentElement.dataset.theme === 'dark';
      themeBtn.setAttribute('aria-checked', String(isDark));
    }
  }

  loadCustomCats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveCustomCats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.customCats));
    } catch {
      this.announce('本地存储空间不足，部分自定义花色仅在本次会话保留');
    }
  }

  announce(msg) {
    if (this.noticeEl) this.noticeEl.textContent = msg;
  }

  getCatImage(cat) {
    if (!cat.src) return null;
    let entry = this.imageCache.get(cat.src);
    if (!entry) {
      const img = new Image();
      entry = { img, loaded: false, failed: false };
      img.onload = () => {
        entry.loaded = true;
      };
      img.onerror = () => {
        entry.failed = true;
      };
      img.src = cat.src;
      this.imageCache.set(cat.src, entry);
    }
    return entry;
  }

  renderChoices() {
    this.choicesEl.innerHTML = '';
    this.cats = [...PRESET_CATS, ...this.customCats];

    for (const cat of this.cats) {
      const wrap = document.createElement('div');
      wrap.className = 'choice-wrap';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coat-btn';
      btn.dataset.cat = cat.id;
      btn.setAttribute('aria-label', cat.name);
      btn.setAttribute('aria-pressed', String(this.activeCat?.id === cat.id));

      const swatch = document.createElement('span');
      swatch.className = 'coat';
      swatch.setAttribute('aria-hidden', 'true');
      if (cat.type === 'image') {
        swatch.style.backgroundColor = cat.swatchBg || 'var(--cloth)';
        const thumb = document.createElement('img');
        thumb.src = cat.src;
        thumb.alt = '';
        swatch.appendChild(thumb);
      } else {
        swatch.style.background = cat.swatch;
      }

      btn.appendChild(swatch);
      btn.addEventListener('click', () => this.selectCat(cat.id, true));

      const tip = document.createElement('span');
      tip.className = 'coat-label';
      tip.textContent = cat.name;

      wrap.appendChild(btn);
      wrap.appendChild(tip);

      if (cat.custom) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'delete-custom';
        del.title = `删除 ${cat.name}`;
        del.setAttribute('aria-label', `删除 ${cat.name}`);
        del.textContent = '×';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          this.deleteCustomCat(cat.id);
        });
        wrap.appendChild(del);
      }

      this.choicesEl.appendChild(wrap);
    }

    // "+ 上传新花色" button
    const addWrap = document.createElement('div');
    addWrap.className = 'choice-wrap';

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'add-btn';
    addBtn.setAttribute('aria-label', '上传新的猫咪花色');
    addBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#plus"></use></svg>';
    addBtn.addEventListener('click', () => this.openUploadDialog());

    const addTip = document.createElement('span');
    addTip.className = 'coat-label';
    addTip.textContent = '上传新花色';

    addWrap.appendChild(addBtn);
    addWrap.appendChild(addTip);
    this.choicesEl.appendChild(addWrap);
  }

  selectCat(id, announceChange) {
    const found = this.cats.find((c) => c.id === id) || this.cats[0];
    this.activeCat = found;
    if (found.type === 'image') this.getCatImage(found);

    for (const btn of this.choicesEl.querySelectorAll('button.coat-btn')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.cat === found.id));
    }

    if (this.badge) this.badge.textContent = found.name;
    this.container.setAttribute('aria-label', `抚摸${found.name}`);
    if (announceChange) this.announce(`已切换到 ${found.name}`);

    // Gentle bounce on switch
    for (let i = 0; i < this.nodeCount; i++) {
      this.spine[i].vy -= 1.8;
    }
  }

  deleteCustomCat(id) {
    this.customCats = this.customCats.filter((c) => c.id !== id);
    this.saveCustomCats();
    if (this.activeCat?.id === id) {
      this.activeCat = PRESET_CATS[0];
    }
    this.renderChoices();
    this.selectCat(this.activeCat.id, true);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resizeCanvas());

    // Proportions sliders
    const updateProportions = () => {
      const s = Number(this.sizeInput?.value ?? 5);
      const w = Number(this.widthInput?.value ?? 5);
      this.sizeScale = 0.68 + (s / 10) * 0.64; // 0.68 .. 1.32
      this.widthScale = 0.72 + (w / 10) * 0.7; // 0.72 .. 1.42
    };
    this.sizeInput?.addEventListener('input', updateProportions);
    this.widthInput?.addEventListener('input', updateProportions);
    updateProportions();

    // Sound toggle
    this.soundBtn?.addEventListener('click', () => {
      const next = this.soundBtn.getAttribute('aria-checked') !== 'true';
      this.soundBtn.setAttribute('aria-checked', String(next));
      this.purrAudio.setEnabled(next);
      this.announce(next ? '已开启呼噜声' : '已关闭呼噜声');
    });

    // Fullscreen toggle
    this.expandBtn?.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore if fullscreen blocked
      }
    });
    document.addEventListener('fullscreenchange', () => {
      const full = Boolean(document.fullscreenElement);
      this.expandBtn?.setAttribute('aria-pressed', String(full));
      if (this.expandIcon) this.expandIcon.setAttribute('href', full ? '#exit' : '#full');
      this.resizeCanvas();
    });

    // Pointer petting on stage
    const toNorm = (e) => {
      const r = this.container.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
        y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
      };
    };

    this.container.addEventListener('pointerdown', (e) => {
      this.container.setPointerCapture(e.pointerId);
      this.container.focus({ preventScroll: true });
      const pt = toNorm(e);
      this.pointer.down = true;
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.prevX = pt.x;
      this.pointer.prevY = pt.y;
      this.pointer.zone = this.classifyZone(pt.x, pt.y);
      this.container.dataset.pressed = 'true';
      this.pushTrail(pt.x, pt.y);
      if (this.purrAudio.ctx && this.purrAudio.ctx.state === 'suspended') {
        this.purrAudio.ctx.resume();
      }
    });

    this.container.addEventListener('pointermove', (e) => {
      const pt = toNorm(e);
      this.pointer.vx = pt.x - this.pointer.x;
      this.pointer.vy = pt.y - this.pointer.y;
      this.pointer.prevX = this.pointer.x;
      this.pointer.prevY = this.pointer.y;
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;

      if (this.pointer.down) {
        if (this.pointer.zone === 'tail' && pt.x < 0.62) {
          this.pointer.zone = 'back';
        } else if (this.pointer.zone === 'none') {
          this.pointer.zone = this.classifyZone(pt.x, pt.y);
        }
        this.pushTrail(pt.x, pt.y);
      }
    });

    const releasePointer = () => {
      this.pointer.down = false;
      this.pointer.zone = 'none';
      this.pointer.vx = 0;
      this.pointer.vy = 0;
      delete this.container.dataset.pressed;
    };
    this.container.addEventListener('pointerup', releasePointer);
    this.container.addEventListener('pointercancel', releasePointer);

    // Keyboard shortcuts (Space/Enter to pet back, T to stretch tail)
    this.container.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.keys.space = true;
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        this.keys.t = true;
      }
    });
    this.container.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') this.keys.space = false;
      if (e.key === 't' || e.key === 'T') this.keys.t = false;
    });
    this.container.addEventListener('blur', () => {
      this.keys.space = false;
      this.keys.t = false;
    });

    // Close proportions panel on outside click
    document.addEventListener('pointerdown', (e) => {
      const panel = document.getElementById('proportions-panel');
      const toggle = document.getElementById('proportions-toggle');
      if (panel && !panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) {
        panel.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Upload dialog handlers
    this.fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) this.handleUploadFile(file);
    });

    this.dropzone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.dropzone.classList.add('dragover');
    });
    this.dropzone?.addEventListener('dragleave', () => {
      this.dropzone.classList.remove('dragover');
    });
    this.dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dropzone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) this.handleUploadFile(file);
    });

    const refreshPreview = () => {
      if (this.toleranceValEl && this.toleranceEl) {
        this.toleranceValEl.textContent = this.toleranceEl.value;
      }
      if (this.toleranceRowEl && this.autoCutoutEl) {
        this.toleranceRowEl.hidden = !this.autoCutoutEl.checked;
      }
      if (this.pendingUploadImage) this.renderUploadPreview();
    };
    this.autoCutoutEl?.addEventListener('change', refreshPreview);
    this.toleranceEl?.addEventListener('input', refreshPreview);

    this.uploadForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.confirmAddCustomCat();
    });
  }

  classifyZone(nx, ny) {
    if (ny < 0.16 || ny > 0.88) return 'none';
    if (nx >= 0.62 && nx <= 0.94) return 'tail';
    if (nx >= 0.16 && nx < 0.37) return 'head';
    if (nx >= 0.37 && nx < 0.62) return 'back';
    return 'none';
  }

  pushTrail(nx, ny) {
    this.pointer.trail.push({ x: nx, y: ny, life: 1 });
    if (this.pointer.trail.length > 18) this.pointer.trail.shift();
  }

  spawnParticle(x, y, kind) {
    if (this.particles.length > 24) return;
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 18,
      vy: -24 - Math.random() * 22,
      life: 1,
      size: 9 + Math.random() * 6,
      kind,
    });
  }

  openUploadDialog() {
    this.pendingUploadImage = null;
    this.pendingProcessedDataUrl = null;
    if (this.fileInput) this.fileInput.value = '';
    if (this.nameInput) this.nameInput.value = '';
    if (this.submitBtn) this.submitBtn.disabled = true;
    this.dropzone?.classList.remove('has-image');
    const pctx = this.previewCanvas?.getContext('2d');
    if (pctx) pctx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
    this.uploadDialog?.showModal();
  }

  handleUploadFile(file) {
    if (!file.type.startsWith('image/')) return;
    const baseName = file.name.replace(/\.[^.]+$/, '').slice(0, 20) || '新猫咪';
    if (this.nameInput && !this.nameInput.value.trim()) {
      this.nameInput.value = baseName;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        this.pendingUploadImage = img;
        this.dropzone?.classList.add('has-image');
        if (this.submitBtn) this.submitBtn.disabled = false;
        this.renderUploadPreview();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  processCutoutCanvas(img, autoCutout, tolerance) {
    // Resize down to max 840px for fast flood-fill and compact storage
    const maxDim = 840;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, w, h);

    if (autoCutout) {
      const imgData = octx.getImageData(0, 0, w, h);
      const d = imgData.data;

      // Sample 4 corners to get background reference colors
      const corners = [
        0,
        (w - 1) * 4,
        (h - 1) * w * 4,
        ((h - 1) * w + (w - 1)) * 4,
      ];
      const visited = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let qHead = 0;
      let qTail = 0;

      const seeds = [0, w - 1, (h - 1) * w, h * w - 1];
      for (const s of seeds) {
        if (d[s * 4 + 3] > 20) {
          visited[s] = 1;
          queue[qTail++] = s;
        }
      }

      // Compute average corner color
      let bgR = 0, bgG = 0, bgB = 0, count = 0;
      for (const idx of corners) {
        if (d[idx + 3] > 20) {
          bgR += d[idx];
          bgG += d[idx + 1];
          bgB += d[idx + 2];
          count++;
        }
      }
      if (count > 0) {
        bgR /= count;
        bgG /= count;
        bgB /= count;

        const tolSq = tolerance * tolerance * 3;
        const softSq = (tolerance + 16) * (tolerance + 16) * 3;

        while (qHead < qTail) {
          const p = queue[qHead++];
          const i = p * 4;
          const dr = d[i] - bgR;
          const dg = d[i + 1] - bgG;
          const db = d[i + 2] - bgB;
          const distSq = dr * dr + dg * dg + db * db;

          if (distSq <= tolSq) {
            d[i + 3] = 0;
            const x = p % w;
            const y = (p / w) | 0;
            if (x > 0 && !visited[p - 1]) { visited[p - 1] = 1; queue[qTail++] = p - 1; }
            if (x + 1 < w && !visited[p + 1]) { visited[p + 1] = 1; queue[qTail++] = p + 1; }
            if (y > 0 && !visited[p - w]) { visited[p - w] = 1; queue[qTail++] = p - w; }
            if (y + 1 < h && !visited[p + w]) { visited[p + w] = 1; queue[qTail++] = p + w; }
          } else if (distSq <= softSq) {
            const factor = (distSq - tolSq) / (softSq - tolSq);
            d[i + 3] = Math.round(d[i + 3] * factor);
          }
        }
        octx.putImageData(imgData, 0, 0);
      }
    }

    // Trim transparent margins
    const trimmed = this.trimCanvas(off);
    return trimmed;
  }

  trimCanvas(srcCanvas) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const d = srcCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 12) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return srcCanvas;
    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    const out = document.createElement('canvas');
    out.width = cw;
    out.height = ch;
    out.getContext('2d').drawImage(srcCanvas, minX, minY, cw, ch, 0, 0, cw, ch);
    return out;
  }

  renderUploadPreview() {
    if (!this.pendingUploadImage || !this.previewCanvas) return;
    const autoCut = Boolean(this.autoCutoutEl?.checked);
    const tol = Number(this.toleranceEl?.value ?? 36);
    const processed = this.processCutoutCanvas(this.pendingUploadImage, autoCut, tol);
    this.pendingProcessedDataUrl = processed.toDataURL('image/png');

    const pctx = this.previewCanvas.getContext('2d');
    const pw = this.previewCanvas.width;
    const ph = this.previewCanvas.height;
    pctx.clearRect(0, 0, pw, ph);

    const s = Math.min((pw - 32) / processed.width, (ph - 24) / processed.height);
    const dw = processed.width * s;
    const dh = processed.height * s;
    pctx.drawImage(processed, (pw - dw) / 2, (ph - dh) / 2, dw, dh);
  }

  confirmAddCustomCat() {
    if (!this.pendingProcessedDataUrl) return;
    const name = (this.nameInput?.value || '').trim() || '新花色';
    const newCat = {
      id: 'custom-' + Date.now(),
      name,
      type: 'image',
      src: this.pendingProcessedDataUrl,
      swatchBg: '#e8d7bd',
      custom: true,
    };
    this.customCats.push(newCat);
    this.saveCustomCats();
    this.renderChoices();
    this.selectCat(newCat.id, true);
    this.uploadDialog?.close();
  }

  resizeCanvas() {
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    this.dpr = dpr;
    this.viewW = rect.width;
    this.viewH = rect.height;
  }

  stepPhysics(dt, nowSec) {
    // Handle keyboard auto-petting
    let activePetting = false;
    let strokeNormX = this.pointer.x;
    let strokeVX = this.pointer.vx;
    let strokeVY = this.pointer.vy;
    let zone = this.pointer.zone;

    if (this.keys.space) {
      activePetting = true;
      zone = 'back';
      const wave = 0.42 + Math.sin(nowSec * 5.2) * 0.16;
      strokeVX = Math.cos(nowSec * 5.2) * 0.015;
      strokeVY = 0.004;
      strokeNormX = wave;
    } else if (this.keys.t) {
      activePetting = true;
      zone = 'tail';
      strokeNormX = 0.8 + Math.sin(nowSec * 4.5) * 0.08;
      strokeVX = Math.cos(nowSec * 4.5) * 0.02;
    } else if (this.pointer.down && zone !== 'none') {
      activePetting = true;
    }

    // Apply pointer force to spine nodes
    if (activePetting && (zone === 'head' || zone === 'back')) {
      const catStart = 0.2;
      const catSpan = 0.54;
      const tNorm = Math.max(0, Math.min(1, (strokeNormX - catStart) / catSpan));
      const speed = Math.hypot(strokeVX, strokeVY);
      const press = 0.65 + Math.min(1.5, speed * 35);

      for (let i = 0; i < this.nodeCount; i++) {
        const u = i / (this.nodeCount - 1);
        const dist = u - tNorm;
        const influence = Math.exp(-(dist * dist) / 0.022);
        this.spine[i].vy += influence * press * 18 * dt;
        this.spine[i].vx += influence * Math.max(-0.04, Math.min(0.04, strokeVX)) * 90 * dt;
      }

      const tiltTarget = zone === 'head' ? -0.09 : 0.03;
      this.headTilt.v += (tiltTarget - this.headTilt.angle) * 18 * dt;
      this.happy = Math.min(1, this.happy + dt * 2.2);
      this.purrLevel = Math.min(1, this.purrLevel + dt * 1.8);

      if (Math.random() < dt * (2.2 + speed * 40)) {
        this.spawnParticle(
          strokeNormX * this.viewW + (Math.random() - 0.5) * 30,
          0.36 * this.viewH,
          Math.random() < 0.65 ? 'heart' : 'spark'
        );
      }
    } else {
      this.headTilt.v += (0 - this.headTilt.angle) * 14 * dt;
      this.happy = Math.max(0, this.happy - dt * 0.85);
      this.purrLevel = Math.max(0, this.purrLevel - dt * 0.65);
    }

    // Tail stretch physics
    if (activePetting && zone === 'tail') {
      const targetPullX = Math.max(-0.05, Math.min(0.24, strokeNormX - 0.68));
      const targetPullY = this.keys.t ? Math.sin(nowSec * 4.5) * 0.04 : Math.max(-0.14, Math.min(0.14, this.pointer.y - 0.54));
      this.tailPull.vx += (targetPullX - this.tailPull.x) * 45 * dt;
      this.tailPull.vy += (targetPullY - this.tailPull.y) * 45 * dt;
      this.happy = Math.min(1, this.happy + dt * 1.4);
      this.purrLevel = Math.min(1, this.purrLevel + dt * 1.2);
    } else {
      this.tailPull.vx += (0 - this.tailPull.x) * 36 * dt;
      this.tailPull.vy += (0 - this.tailPull.y) * 36 * dt;
    }

    this.tailPull.vx *= Math.exp(-8 * dt);
    this.tailPull.vy *= Math.exp(-8 * dt);
    this.tailPull.x += this.tailPull.vx * dt;
    this.tailPull.y += this.tailPull.vy * dt;

    // Spine spring integration + neighbor coupling
    const stiffness = 85;
    const damping = 9.5;
    for (let i = 0; i < this.nodeCount; i++) {
      const n = this.spine[i];
      const leftY = i > 0 ? this.spine[i - 1].y : n.y;
      const rightY = i < this.nodeCount - 1 ? this.spine[i + 1].y : n.y;
      const smoothForceY = (leftY + rightY - 2 * n.y) * 45;
      n.vy += (-stiffness * n.y + smoothForceY) * dt;
      n.vx += (-stiffness * n.x) * dt;
      n.vy *= Math.exp(-damping * dt);
      n.vx *= Math.exp(-damping * dt);
      n.y = Math.max(-18, Math.min(26, n.y + n.vy));
      n.x = Math.max(-18, Math.min(18, n.x + n.vx));
    }

    this.headTilt.v *= Math.exp(-8 * dt);
    this.headTilt.angle += this.headTilt.v * dt;

    // Blinking
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 2.2 + Math.random() * 3.5;
    }
    this.blinkOpen = this.blinkTimer < 0.14 ? Math.abs(this.blinkTimer - 0.07) / 0.07 : 1;

    // Trail decay
    for (let i = this.pointer.trail.length - 1; i >= 0; i--) {
      this.pointer.trail[i].life -= dt * 3.2;
      if (this.pointer.trail[i].life <= 0) this.pointer.trail.splice(i, 1);
    }

    // Floating particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 0.9;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    this.purrAudio.update(this.purrLevel);
  }

  loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const nowSec = now / 1000;

    this.stepPhysics(dt, nowSec);
    this.render(nowSec);
    requestAnimationFrame((t) => this.loop(t));
  }

  render(nowSec) {
    const ctx = this.ctx;
    const w = this.viewW;
    const h = this.viewH;
    if (!w || !h) return;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, w, h);

    // Subtle cloth shadow under the cat
    const cx = w * 0.5;
    const cy = h * 0.67;
    const breath = Math.sin(nowSec * 2.1 + this.purrLevel * 1.5) * (0.015 + this.purrLevel * 0.008);

    ctx.save();
    ctx.fillStyle = document.documentElement.dataset.theme === 'dark'
      ? 'rgba(0, 0, 0, 0.34)'
      : 'rgba(92, 65, 38, 0.14)';
    ctx.beginPath();
    ctx.ellipse(
      cx + w * 0.01,
      cy + h * 0.06,
      w * 0.27 * this.sizeScale,
      h * 0.065 * this.sizeScale * (0.85 + 0.15 * this.widthScale),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    if (this.activeCat.type === 'image') {
      this.renderPhotoCat(ctx, w, h, cx, cy, breath, nowSec);
    } else {
      this.renderProceduralCat(ctx, w, h, cx, cy, breath, nowSec);
    }

    // Touch aura / hand stroke indicator while pressed
    if (this.pointer.down) {
      this.renderHandIndicator(ctx, w, h);
    }

    // Floating happy hearts & sparkles
    this.renderParticles(ctx);

    ctx.restore();
  }

  renderPhotoCat(ctx, w, h, cx, cy, breath, nowSec) {
    const entry = this.getCatImage(this.activeCat);
    if (!entry || !entry.loaded) {
      ctx.fillStyle = 'rgba(117, 100, 86, 0.6)';
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`正在加载 ${this.activeCat.name}...`, cx, h * 0.5);
      return;
    }

    const img = entry.img;
    const maxW = w * 0.68 * this.sizeScale;
    const maxH = h * 0.58 * this.sizeScale;
    const baseFit = Math.min(maxW / img.width, maxH / img.height);
    const drawW = img.width * baseFit;
    const drawH = img.height * baseFit * (0.82 + 0.18 * this.widthScale) * (1 + breath);

    const leftX = cx - drawW * 0.5;
    const bottomY = cy + h * 0.07;
    const topY = bottomY - drawH;

    // Slice photo into vertical strips so spine spring physics + tail stretch warp it organically
    const slices = this.nodeCount;
    const sw = img.width / slices;
    const dw = drawW / slices;

    for (let i = 0; i < slices; i++) {
      const u = i / (slices - 1);
      const n = this.spine[i];

      // Tail region (rightmost 25% of image) stretches smoothly on tailPull
      const tailWeight = Math.max(0, (u - 0.72) / 0.28);
      const tailDx = tailWeight * this.tailPull.x * w * 0.8;
      const tailDy = tailWeight * this.tailPull.y * h * 0.6;

      // Purr micro-vibration
      const purrVib = this.purrLevel * Math.sin(nowSec * 38 + i * 0.5) * 0.8;

      const squashY = n.y * 0.9;
      const shearX = n.x * 0.9;

      const sx = i * sw;
      const dx = leftX + i * dw + shearX + tailDx;
      const dy = topY + squashY * 0.85 + tailDy + purrVib;
      const sliceH = Math.max(12, drawH - squashY * 0.75);

      ctx.drawImage(img, sx, 0, sw + 0.8, img.height, dx, dy, dw + 0.9, sliceH);
    }

    // Subtle happy blush / purr waves near photo cat when petted
    if (this.happy > 0.2) {
      ctx.save();
      ctx.globalAlpha = (this.happy - 0.2) * 0.9;
      ctx.strokeStyle = document.documentElement.dataset.theme === 'dark' ? '#f4c79a' : '#925b36';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const wx = leftX + drawW * 0.12;
      const wy = topY + drawH * 0.18;
      for (let k = 0; k < 2; k++) {
        const shift = Math.sin(nowSec * 6 + k) * 3;
        ctx.beginPath();
        ctx.arc(wx - 14 - k * 9, wy + shift, 8 + k * 4, Math.PI * 0.75, Math.PI * 1.25);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  renderProceduralCat(ctx, w, h, cx, cy, breath, nowSec) {
    const coat = this.activeCat.coat;
    const s = Math.min(w / 1000, h / 620) * this.sizeScale;
    const chonk = this.widthScale;

    ctx.save();
    ctx.translate(cx, cy + 28 * s);

    // Sample average spine compression for body/head
    const headNode = this.spine[6];
    const midNode = this.spine[18];
    const rumpNode = this.spine[28];

    const bodyW = 240 * s;
    const bodyH = 128 * s * chonk * (1 + breath) - midNode.y * 0.65 * s;

    // 1. Tail (elastic cubic curve on right)
    const tailBaseX = 165 * s + rumpNode.x * 0.6 * s;
    const tailBaseY = -12 * s + rumpNode.y * 0.5 * s;
    const wag = Math.sin(nowSec * (2.1 + this.purrLevel * 2.5)) * (10 + this.happy * 12) * s;
    const pullX = this.tailPull.x * w * 0.9;
    const pullY = this.tailPull.y * h * 0.75;

    const tipX = tailBaseX + 125 * s + pullX;
    const tipY = tailBaseY - 45 * s + wag + pullY;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = coat.pattern === 'siamese' ? coat.point : coat.base;
    ctx.lineWidth = 34 * s * (0.85 + 0.15 * chonk);
    ctx.beginPath();
    ctx.moveTo(tailBaseX, tailBaseY);
    ctx.bezierCurveTo(
      tailBaseX + 65 * s + pullX * 0.35,
      tailBaseY + 35 * s + pullY * 0.3,
      tailBaseX + 95 * s + pullX * 0.7,
      tailBaseY - 15 * s + wag * 0.6 + pullY * 0.7,
      tipX,
      tipY
    );
    ctx.stroke();

    if (coat.pattern === 'tabby') {
      ctx.strokeStyle = coat.stripe;
      ctx.lineWidth = 5 * s;
      for (let t = 0.25; t <= 0.85; t += 0.2) {
        const bx = tailBaseX + (tipX - tailBaseX) * t;
        const by = tailBaseY + (tipY - tailBaseY) * t * 0.5;
        ctx.beginPath();
        ctx.moveTo(bx - 5 * s, by - 12 * s);
        ctx.lineTo(bx + 5 * s, by + 12 * s);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Loaf Body (rendered via deformed spine envelope)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-180 * s, 26 * s);
    ctx.bezierCurveTo(
      -195 * s,
      -bodyH * 0.75 + headNode.y * 0.5 * s,
      -40 * s + midNode.x * s,
      -bodyH * 1.12 + midNode.y * 0.9 * s,
      115 * s + rumpNode.x * s,
      -bodyH * 0.9 + rumpNode.y * 0.8 * s
    );
    ctx.bezierCurveTo(
      215 * s,
      -bodyH * 0.65 + rumpNode.y * 0.5 * s,
      215 * s,
      34 * s,
      145 * s,
      36 * s
    );
    ctx.lineTo(-140 * s, 36 * s);
    ctx.quadraticCurveTo(-185 * s, 36 * s, -180 * s, 26 * s);
    ctx.closePath();

    ctx.fillStyle = coat.base;
    ctx.fill();

    // Clip coat patterns inside body
    ctx.save();
    ctx.clip();
    if (coat.pattern === 'tabby') {
      ctx.strokeStyle = coat.stripe;
      ctx.lineWidth = 14 * s;
      ctx.lineCap = 'round';
      for (let x = -70; x <= 145; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x * s + midNode.x * 0.4 * s, -bodyH * 1.1);
        ctx.quadraticCurveTo((x - 10) * s, -bodyH * 0.4, (x + 6) * s, 10 * s);
        ctx.stroke();
      }
    } else if (coat.pattern === 'calico') {
      ctx.fillStyle = coat.patchA;
      ctx.beginPath();
      ctx.ellipse(25 * s, -bodyH * 0.65, 65 * s, 45 * s, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = coat.patchB;
      ctx.beginPath();
      ctx.ellipse(125 * s, -bodyH * 0.45, 55 * s, 42 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (coat.pattern === 'tuxedo') {
      ctx.fillStyle = coat.belly;
      ctx.beginPath();
      ctx.ellipse(-70 * s, 26 * s, 95 * s, 35 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft belly highlight
    ctx.fillStyle = coat.belly;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(15 * s, 30 * s, bodyW * 0.65, 32 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // 3. Tucked Front Paws
    const pawColor = coat.pattern === 'tuxedo' ? coat.belly : (coat.pattern === 'siamese' ? coat.point : coat.base);
    ctx.fillStyle = pawColor;
    ctx.beginPath();
    ctx.ellipse(-152 * s, 28 * s, 36 * s, 16 * s, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-98 * s, 32 * s, 32 * s, 15 * s, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // 4. Head (left side, tilts toward petting hand)
    ctx.save();
    const headX = -152 * s + headNode.x * 0.6 * s;
    const headY = -64 * s - (chonk - 1) * 14 * s + headNode.y * 0.85 * s;
    ctx.translate(headX, headY);
    ctx.rotate(this.headTilt.angle);

    const headFill = coat.pattern === 'siamese' ? coat.point : coat.base;

    // Ears
    const drawEar = (ex, ey, rot) => {
      ctx.save();
      ctx.translate(ex * s, ey * s);
      ctx.rotate(rot + this.happy * 0.08 * Math.sign(rot));
      ctx.fillStyle = headFill;
      ctx.beginPath();
      ctx.moveTo(-28 * s, 10 * s);
      ctx.quadraticCurveTo(-8 * s, -54 * s, 2 * s, -52 * s);
      ctx.quadraticCurveTo(18 * s, -48 * s, 28 * s, 10 * s);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = coat.earInner;
      ctx.beginPath();
      ctx.moveTo(-14 * s, 2 * s);
      ctx.quadraticCurveTo(-2 * s, -34 * s, 2 * s, -34 * s);
      ctx.quadraticCurveTo(10 * s, -32 * s, 14 * s, 2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawEar(-46, -46, -0.32);
    drawEar(44, -46, 0.28);

    // Head silhouette
    ctx.fillStyle = coat.pattern === 'siamese' ? coat.base : coat.base;
    ctx.beginPath();
    ctx.ellipse(0, 0, 76 * s, 64 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    if (coat.pattern === 'siamese') {
      ctx.fillStyle = coat.point;
      ctx.beginPath();
      ctx.ellipse(-6 * s, 10 * s, 44 * s, 34 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (coat.pattern === 'tuxedo') {
      ctx.fillStyle = coat.belly;
      ctx.beginPath();
      ctx.moveTo(0, -10 * s);
      ctx.lineTo(-42 * s, 52 * s);
      ctx.quadraticCurveTo(0, 66 * s, 42 * s, 52 * s);
      ctx.closePath();
      ctx.fill();
    } else if (coat.pattern === 'calico') {
      ctx.fillStyle = coat.patchA;
      ctx.beginPath();
      ctx.ellipse(-36 * s, -22 * s, 28 * s, 24 * s, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = coat.patchB;
      ctx.beginPath();
      ctx.ellipse(38 * s, -18 * s, 24 * s, 20 * s, 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (coat.pattern === 'tabby') {
      ctx.strokeStyle = coat.stripe;
      ctx.lineWidth = 4 * s;
      ctx.lineCap = 'round';
      for (const ox of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(ox * s, -48 * s);
        ctx.lineTo((ox * 0.7) * s, -28 * s);
        ctx.stroke();
      }
    }

    // Eyes (open / blinking / happy closed arcs)
    const eyeSquint = Math.max(this.happy, 1 - this.blinkOpen);
    const drawEye = (ex) => {
      const ey = -4 * s;
      if (eyeSquint > 0.45) {
        ctx.strokeStyle = coat.id === 'kuro' ? '#e7b944' : '#2d2119';
        if (coat.base === '#242327' || coat.base === '#25262a') ctx.strokeStyle = '#e7b944';
        ctx.lineWidth = 3.5 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex * s, ey + 4 * s, 12 * s, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        ctx.fillStyle = coat.eye;
        ctx.beginPath();
        ctx.ellipse(ex * s, ey, 11 * s, 11 * s * this.blinkOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#181414';
        ctx.beginPath();
        ctx.ellipse(ex * s, ey, 4.5 * s, 8.5 * s * this.blinkOpen, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc((ex - 3) * s, ey - 3 * s, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawEye(-28);
    drawEye(24);

    // Nose & happy mouth
    ctx.fillStyle = coat.nose;
    ctx.beginPath();
    ctx.moveTo(-6 * s, 12 * s);
    ctx.lineTo(4 * s, 12 * s);
    ctx.lineTo(-1 * s, 18 * s);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = coat.base === '#242327' ? '#7a696c' : '#533e34';
    ctx.lineWidth = 2.4 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-6 * s, 21 * s, 5 * s, 0, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4 * s, 21 * s, 5 * s, Math.PI * 0.15, Math.PI);
    ctx.stroke();

    // Rosy cheeks when happy
    if (this.happy > 0.15) {
      ctx.fillStyle = `rgba(242, 134, 134, ${0.42 * this.happy})`;
      ctx.beginPath();
      ctx.ellipse(-42 * s, 16 * s, 12 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(38 * s, 16 * s, 12 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Whiskers
    ctx.strokeStyle = coat.base === '#242327' ? 'rgba(235,225,210,0.45)' : 'rgba(90,72,56,0.45)';
    ctx.lineWidth = 1.6 * s;
    for (const dir of [-1, 1]) {
      for (const wy of [8, 16, 24]) {
        ctx.beginPath();
        ctx.moveTo(dir * 38 * s, wy * s);
        ctx.lineTo(dir * 86 * s, (wy + (wy - 16) * 0.35) * s);
        ctx.stroke();
      }
    }

    ctx.restore();
    ctx.restore();
  }

  renderHandIndicator(ctx, w, h) {
    // Stroke trail
    for (let i = 1; i < this.pointer.trail.length; i++) {
      const a = this.pointer.trail[i - 1];
      const b = this.pointer.trail[i];
      ctx.strokeStyle = `rgba(255, 248, 232, ${0.35 * b.life})`;
      ctx.lineWidth = 14 * b.life;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.lineTo(b.x * w, b.y * h);
      ctx.stroke();
    }

    // Soft petting palm glow
    const px = this.pointer.x * w;
    const py = this.pointer.y * h;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 244, 224, 0.55)';
    ctx.strokeStyle = 'rgba(146, 91, 54, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  renderParticles(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      if (p.kind === 'heart') {
        ctx.fillStyle = '#e67873';
        const r = p.size * 0.5;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.6);
        ctx.bezierCurveTo(-r * 1.4, -r * 0.4, -r * 0.8, -r * 1.5, 0, -r * 0.6);
        ctx.bezierCurveTo(r * 0.8, -r * 1.5, r * 1.4, -r * 0.4, 0, r * 0.6);
        ctx.fill();
      } else {
        ctx.fillStyle = '#f2c15a';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
