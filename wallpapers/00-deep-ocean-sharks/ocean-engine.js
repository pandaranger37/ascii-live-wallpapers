/**
 * ASCII Deep Ocean Engine — Wallpaper Engine Remix (60fps Procedural)
 * ---------------------------------------------------------------------------
 * Open-Source Attribution / 开源出处说明：
 * Inspired by and adapted from stackedlol/ascii-sharks
 * Original Repository: https://github.com/stackedlol/ascii-sharks
 * Original Copyright (c) 2026 drewdi — Licensed under the MIT License.
 *
 * Modifications in this Wallpaper Engine adaptation:
 * - Deep Teal & Gold and Original Pure Black palettes
 * - 8 distinct ASCII marine species + 5 Couzin small-fish species + giant ribbon stream
 * - Smooth open-ocean pelagic cruising (free off-screen exit & staggered re-entry)
 * - Optional 3-tier soft vintage copy-blur filter
 * - 22 real-time Wallpaper Engine controls, FPS cap, and fullscreen auto-pause
 */

(function (globalScope) {
  "use strict";

  const SHARK_NODES = 20;
  const RIBBON_NODES = 150;
  const SKIN_RAMP = ":;t%SX8#@";
  const FIN_GLYPHS = "%;tS:";
  const RIDGE_GLYPHS = "@8%";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const WHALE_SPOTS = "oo°";
  const MARK_GLYPHS = "#%@";
  const SUBSAMPLES = [0.5, 0.5, 0.25, 0.30, 0.75, 0.30, 0.25, 0.72, 0.75, 0.72];

  // 8 种唯一深海生物（严格按体长反比控制巡航速度：越大的鱼游得越慢！）
  const CREATURE_SPECS = [
    // kind, name, sizeRatio(of minSide), speed(px/s), turnMax(rad/s), tailFreq, opacity, layer, roamMode
    { kind: "abyssal",    name: "深渊巨鲸",   sizeRatio: 1.28, speed: 22, turnMax: 0.10, tailFreq: 0.55, opacity: 0.22, layer: 0, roam: "transit" },
    { kind: "humpback",   name: "巨型座头鲸", sizeRatio: 0.78, speed: 34, turnMax: 0.22, tailFreq: 0.95, opacity: 0.52, layer: 1, roam: "free"    },
    { kind: "thresher",   name: "长尾鞭尾鲨", sizeRatio: 0.42, speed: 48, turnMax: 0.52, tailFreq: 2.10, opacity: 0.76, layer: 2, roam: "free"    },
    { kind: "hammerhead", name: "双髻鲨",     sizeRatio: 0.40, speed: 52, turnMax: 0.56, tailFreq: 2.20, opacity: 0.90, layer: 3, roam: "free"    },
    { kind: "tiger",      name: "波浪虎纹鲨", sizeRatio: 0.36, speed: 56, turnMax: 0.60, tailFreq: 2.30, opacity: 0.64, layer: 2, roam: "free"    },
    { kind: "turtle",     name: "深海海龟",   sizeRatio: 0.29, speed: 59, turnMax: 0.55, tailFreq: 1.45, opacity: 0.86, layer: 3, roam: "free"    },
    { kind: "manta",      name: "宽翼蝠鲼",   sizeRatio: 0.24, speed: 64, turnMax: 0.72, tailFreq: 1.65, opacity: 0.80, layer: 3, roam: "free"    },
    { kind: "smallfish",  name: "灵巧小鱼",   sizeRatio: 0.17, speed: 78, turnMax: 1.15, tailFreq: 3.40, opacity: 0.82, layer: 3, roam: "free"    },
  ];

  // 5 物种 Couzin 群体动力学参数（整体减速 20%，灵动不急躁）
  const FISH_SPECIES = [
    { name: "sardine",    cruise: 24, maxSpeed: 50, minSpeed: 11, weight: 3, school: [20, 30], align: 1.6, coh: 1.65, jitter: 22, mill: 46 },
    { name: "anchovy",    cruise: 30, maxSpeed: 58, minSpeed: 14, weight: 4, school: [22, 34], align: 3.3, coh: 0.65, jitter: 16, mill: 0  },
    { name: "silverside", cruise: 26, maxSpeed: 52, minSpeed: 12, weight: 3, school: [15, 24], align: 2.5, coh: 1.15, jitter: 18, mill: 0  },
    { name: "mackerel",   cruise: 22, maxSpeed: 44, minSpeed: 10, weight: 2, school: [ 8, 14], align: 2.2, coh: 1.00, jitter: 14, mill: 0  },
    { name: "goby",       cruise: 18, maxSpeed: 40, minSpeed:  8, weight: 1, school: [ 9, 14], align: 0.5, coh: 1.45, jitter: 48, mill: 0  },
  ];

  const PALETTE_TEAL = {
    bg: "#07090B",
    bgMidBase: [9, 19, 19],
    bgMidBreath: [4, 8, 7],
    bgStop55: "#070B0C",
    bgStop100: "#040607",
    crushBase: [-4, 6, 8],
    grid: "rgba(99, 255, 227, 0.032)",
    cells: ["#0B1B19", "#102825", "#163833", "#1E4C45", "#28665C", "#368677"],
    whaleCells: ["#0A1618", "#0E2124", "#132E31", "#1A3E41", "#235254", "#306C6C"],
    abyssCells: ["#091316", "#0D1B20", "#11242A", "#162F36", "#1C3C44", "#244D56"],
    turtleCells: ["#0D1F18", "#132E23", "#1A4030", "#22553F", "#2C6E51", "#398C66"],
    abyssGlyphHi: "#528E89",
    abyssGlyphLo: "#376664",
    glowAbyss: "30,98,106",
    glowHump: "62,202,184",
    glowTurtle: "74,192,108",
    glowOther: "54,170,160",
    glowFishA: "86,238,214",
    glowFishB: "195,165,120",
    edgeHi: "#63FFE3",
    edgeLo: "#48C3B0",
    skinLo: "#60AEA2",
    skinHi: "#A4F2E6",
    fin: "#66E0CA",
    ridge: "#E8FFFA",
    gill: "#06100F",
    mark: "#0A1817",
    eye: "#DFC59B",
    cyan: "#63FFE3",
    basil: "#59CE73",
    gold: "#C9AE82",
    vermilion: "#E85838",
    fleck: "#FFFFFF",
    fishColors: [
      [106, 152, 146],
      [99, 255, 227],
      [178, 255, 244],
      [206, 178, 132],
      [235, 92, 60],
    ],
    fishAlphas: [0.24, 0.42, 0.62, 0.82, 0.96],
    wakeRGB: [99, 255, 227],
  };

  const PALETTE_PUREBLACK = {
    bg: "#000000",
    bgMidBase: [11, 12, 14],
    bgMidBreath: [4, 4, 5],
    bgStop55: "#050506",
    bgStop100: "#000000",
    crushBase: [0, 0, 2],
    grid: "rgba(255, 255, 255, 0.040)",
    cells: ["#1C1E22", "#292C32", "#3A3E46", "#505560", "#6E7482", "#949BA8"],
    whaleCells: ["#141619", "#1E2025", "#2B2E35", "#3C4049", "#515662", "#6D7382"],
    abyssCells: ["#0F1013", "#16181C", "#202328", "#2B2F36", "#393E47", "#4A505B"],
    turtleCells: ["#181F1D", "#222E2A", "#30413B", "#425951", "#58756A", "#739688"],
    abyssGlyphHi: "#6E7482",
    abyssGlyphLo: "#4A4F5A",
    glowAbyss: "76,82,94",
    glowHump: "110,118,134",
    glowTurtle: "92,138,118",
    glowOther: "96,104,118",
    glowFishA: "148,162,184",
    glowFishB: "184,180,170",
    edgeHi: "#B6BCCB",
    edgeLo: "#6F7482",
    skinLo: "#7D8391",
    skinHi: "#C8CEDC",
    fin: "#9AA1B2",
    ridge: "#F2F5FC",
    gill: "#08090B",
    mark: "#0F1014",
    eye: "#D8D2C5",
    cyan: "#6EE6FF",
    basil: "#52C973",
    gold: "#D8C27A",
    vermilion: "#E0684C",
    fleck: "#FFFFFF",
    fishColors: [
      [112, 118, 128],
      [158, 166, 180],
      [212, 218, 230],
      [204, 198, 184],
      [110, 230, 255],
    ],
    fishAlphas: [0.22, 0.40, 0.60, 0.80, 0.96],
    wakeRGB: [110, 230, 255],
  };

  const THEMES = { teal: PALETTE_TEAL, pureblack: PALETTE_PUREBLACK };
  const PALETTE = PALETTE_TEAL;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function angleDiff(a, b) {
    let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function hash3(a, b, c) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function halfWidth(s, kind) {
    if (s < 0 || s > 1) return 0;
    if (kind === "abyssal") {
      // 超巨大深渊蓝鲸：极修长宏伟的流线鲸体
      const pts = [
        [0.0, 0.020], [0.05, 0.068], [0.12, 0.095], [0.24, 0.108],
        [0.40, 0.104], [0.56, 0.082], [0.70, 0.052], [0.82, 0.028],
        [0.90, 0.018], [0.96, 0.013], [1.0, 0.008],
      ];
      for (let i = 1; i < pts.length; i++) {
        if (s <= pts[i][0]) {
          return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * smoothstep(pts[i - 1][0], pts[i][0], s);
        }
      }
      return 0.008;
    }
    if (kind === "humpback") {
      const pts = [
        [0.0, 0.025], [0.04, 0.088], [0.10, 0.118], [0.20, 0.136],
        [0.34, 0.132], [0.48, 0.108], [0.62, 0.072], [0.74, 0.042],
        [0.84, 0.024], [0.91, 0.018], [0.96, 0.014], [1.0, 0.008],
      ];
      for (let i = 1; i < pts.length; i++) {
        if (s <= pts[i][0]) {
          return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * smoothstep(pts[i - 1][0], pts[i][0], s);
        }
      }
      return 0.008;
    }
    if (kind === "manta") {
      if (s < 0.08) return 0.095 + 0.045 * Math.sin((s / 0.08) * Math.PI * 0.5);
      if (s < 0.34) return 0.140 + 0.340 * Math.pow((s - 0.08) / 0.26, 0.78);
      if (s < 0.56) return 0.026 + 0.454 * Math.pow(1 - (s - 0.34) / 0.22, 1.85);
      return 0.030 * (1 - 0.45 * ((s - 0.56) / 0.44));
    }
    if (kind === "thresher") {
      if (s < 0.09) return 0.082 * Math.pow(Math.sin((s / 0.09) * Math.PI * 0.5), 0.75);
      if (s < 0.20) return 0.082 + 0.011 * smoothstep(0.09, 0.20, s);
      if (s < 0.48) return 0.024 + 0.069 * Math.pow(1 - (s - 0.20) / 0.28, 1.3);
      const k = (s - 0.48) / 0.52;
      return 0.023 * (1 - 0.42 * k) + 0.007 * Math.sin(k * Math.PI * 0.9);
    }
    if (kind === "hammerhead") {
      if (s < 0.08) return 0.042 + 0.014 * Math.sin((s / 0.08) * Math.PI * 0.5);
      if (s < 0.32) return 0.056 + 0.036 * Math.sin(((s - 0.08) / 0.24) * Math.PI * 0.5);
      if (s <= 0.92) return 0.024 + 0.068 * Math.pow(1 - (s - 0.32) / 0.60, 1.42);
      return 0;
    }
    if (kind === "turtle") {
      // 深海绿海龟：圆钝探出头部 -> 颈部收窄 -> 宽阔椭圆形龟甲 -> 短尾尖
      if (s < 0.05) return 0.088 * Math.pow(Math.sin((s / 0.05) * Math.PI * 0.5), 0.72);
      if (s < 0.11) return 0.088 - 0.032 * smoothstep(0.05, 0.11, s);
      if (s < 0.16) return 0.056 - 0.004 * Math.sin(((s - 0.11) / 0.05) * Math.PI);
      if (s < 0.46) return 0.056 + 0.205 * Math.pow(Math.sin(((s - 0.16) / 0.30) * Math.PI * 0.5), 0.78);
      if (s < 0.80) return 0.054 + 0.207 * Math.pow(Math.cos(((s - 0.46) / 0.34) * Math.PI * 0.5), 0.85);
      if (s <= 0.89) return 0.054 * (1 - (s - 0.80) / 0.09);
      return 0;
    }
    if (kind === "tiger") {
      if (s < 0.11) return 0.094 * Math.pow(Math.sin((s / 0.11) * Math.PI * 0.5), 0.55);
      if (s < 0.32) return 0.094 + 0.016 * smoothstep(0.11, 0.32, s);
      if (s <= 0.92) return 0.026 + 0.084 * Math.pow(1 - (s - 0.32) / 0.60, 1.32);
      return 0;
    }
    // smallfish
    if (s < 0.22) return 0.125 * Math.pow(s / 0.22, 0.60);
    if (s < 0.38) return 0.125 + 0.014 * Math.sin(((s - 0.22) / 0.16) * Math.PI);
    if (s <= 0.88) return 0.032 + 0.096 * Math.pow(1 - (s - 0.38) / 0.50, 1.32);
    return 0;
  }

  const KIND_NAMES = ["abyssal", "humpback", "thresher", "hammerhead", "tiger", "turtle", "manta", "smallfish"];
  const HW_LUTS = Object.create(null);
  for (let ki = 0; ki < KIND_NAMES.length; ki++) {
    const kn = KIND_NAMES[ki];
    const lut = new Float32Array(257);
    for (let i = 0; i <= 256; i++) lut[i] = halfWidth(i / 256, kn);
    HW_LUTS[kn] = lut;
  }
  function halfWidthFast(s, kind) {
    if (s <= 0 || s >= 1) return 0;
    const lut = HW_LUTS[kind] || HW_LUTS.smallfish;
    const f = s * 256;
    const idx = f | 0;
    return lut[idx] + (lut[idx + 1] - lut[idx]) * (f - idx);
  }

  function inTailLobe(s, r, tipS, tipR, lead, trail) {
    if (r < 0 || r > tipR) return false;
    const k = r / tipR;
    const sLead = lead + (tipS - lead) * k;
    const sTrail = trail + (tipS - trail) * k * k;
    return s >= sLead && s <= sTrail;
  }

  class AsciiOceanEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "teal",
        speedScale: 1.0,
        fishCount: 220,
        showRibbon: true,
        ribbonCount: 135,
        fishSpacing: 1.15,       // 小鱼间距倍率（0.60 ~ 2.00）
        fishSpread: 0.60,        // 小鱼间距自由偏差（0.00 整齐 ~ 1.00 散漫）
        creatureSpacing: 1.15,   // 大鱼防扎堆安全间距倍率（0.60 ~ 1.80）
        clearCentre: true,
        pointer: true,
        showAbyssal: true,
        abyssalOpacity: 0.22,
        copyBlur: true,          // 默认开启「拷贝两万遍」模糊做旧质感开关
        blurLevel: 0.55,         // 拷贝模糊程度：0.20（还行）~ 1.00（非常模糊）
        showGlow: true,
        showGrid: false,
        brightness: 1.0,
        targetFps: 60,
        autoStart: true,
        createOffscreenCanvas: null,
        dpr: (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1,
        width: null,
        height: null,
      }, options || {});

      this.palette = THEMES[this.opts.theme] || PALETTE_TEAL;
      this.visibleKinds = {
        abyssal: this.opts.showAbyssal !== false,
        humpback: true,
        thresher: true,
        hammerhead: true,
        tiger: true,
        turtle: true,
        manta: true,
        smallfish: true,
      };
      this.time = 0;
      this.paused = false;
      this.disposed = false;
      this.rafId = 0;
      this.lastTs = 0;
      this.lastRenderTs = 0;
      this.pointer = { x: 0, y: 0, active: false };

      this.width = 0;
      this.height = 0;
      this.cw = 10;
      this.ch = 14;
      this.cols = 0;
      this.rows = 0;

      this._bufCanvas = null;
      this._bufCtx = null;
      this._blurCanvas = null;
      this._blurCtx = null;
      this._blur2Canvas = null;
      this._blur2Ctx = null;
      this._grainCanvas = null;
      this._grainPattern = null;
      this._bgCanvasLo = null;
      this._bgCanvasHi = null;
      this._bgDirty = true;
      this._glowAtlas = null;
      this._glowAtlasCtx = null;
      this._glowBuf = null;
      this._glowBufCtx = null;
      this._glowSlots = null;
      this._crushGrad = null;
      this._crushDirty = true;
      this._crushCacheKey = "";
      this._themeDirty = true;
      this._wakeLUT = [];
      this._fishLUT = null;
      this._ribbonLUT = null;
      this._fishBuckets = null;

      this.creatures = [];
      this.fish = [];
      this.ribbonLead = null;
      this.ribbonTrail = new Float32Array(RIBBON_NODES * 2);
      this.ribbonFish = [];
      this.energy = new Float32Array(0);
      this.energyTmp = new Float32Array(0);
      this.energyRowMax = new Float32Array(0);

      // Scratch buffers for per-creature spine rendering & color-bucketed drawing
      this._renderSpine = new Float32Array(SHARK_NODES * 2);
      this._renderArc = new Float32Array(SHARK_NODES);
      this._segAx = new Float32Array(SHARK_NODES - 1);
      this._segAy = new Float32Array(SHARK_NODES - 1);
      this._segSx = new Float32Array(SHARK_NODES - 1);
      this._segSy = new Float32Array(SHARK_NODES - 1);
      this._segInvLen2 = new Float32Array(SHARK_NODES - 1);
      this._segLen = new Float32Array(SHARK_NODES - 1);
      this._segInvLen = new Float32Array(SHARK_NODES - 1);
      this._segMidX = new Float32Array(SHARK_NODES - 1);
      this._segMidY = new Float32Array(SHARK_NODES - 1);
      this._segHalfLen = new Float32Array(SHARK_NODES - 1);
      this._lastBestK = 0;
      this._rowMinC = new Int16Array(0);
      this._rowMaxC = new Int16Array(0);
      this._hit = { ins: false, flag: 0, shade: 0, s: 0, v: 0, dist: 0, outEnds: false };
      this._tileBuckets = [[], [], [], [], [], []];
      this._gCols = [];
      this._gMap = Object.create(null);
      this._gLists = [];

      this._initOffscreenBuffers();
      this._rebuildThemeAssets();
      this.resize(this.opts.width, this.opts.height);
      this._initCreatures();
      this._initFish();
      this._initRibbon();
      this._bindEvents();
      this.setAbyssalOpacity(this.opts.abyssalOpacity);
      this.setBrightness(this.opts.brightness);
      this.render();
      if (this.opts.autoStart !== false) this.start();
    }

    _makeOffscreen(w, h) {
      if (typeof this.opts.createOffscreenCanvas === "function") {
        return this.opts.createOffscreenCanvas(w, h);
      }
      if (typeof document !== "undefined" && document.createElement) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
      }
      return null;
    }

    _initOffscreenBuffers() {
      const grain = this._makeOffscreen(128, 128);
      if (grain && grain.getContext) {
        const gctx = grain.getContext("2d");
        if (gctx && gctx.createImageData) {
          const img = gctx.createImageData(128, 128);
          const d = img.data;
          for (let i = 0; i < d.length; i += 4) {
            const p = i >> 2;
            // 极轻微的静止深墨颗粒（保持海底渐变层次，不发灰也不过度死黑）
            const n = hash3(p & 127, p >> 7, 913);
            d[i] = 0;
            d[i + 1] = 2;
            d[i + 2] = 3;
            d[i + 3] = Math.floor(n * 22);
          }
          gctx.putImageData(img, 0, 0);
          this._grainCanvas = grain;
        }
      }
      this._bufCanvas = this._makeOffscreen(320, 240);
      this._bufCtx = this._bufCanvas && this._bufCanvas.getContext ? this._bufCanvas.getContext("2d") : null;
      this._blurCanvas = this._makeOffscreen(160, 120);
      this._blurCtx = this._blurCanvas && this._blurCanvas.getContext ? this._blurCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60);
      this._blur2Ctx = this._blur2Canvas && this._blur2Canvas.getContext ? this._blur2Canvas.getContext("2d") : null;
      this._bgCanvasLo = this._makeOffscreen(256, 144);
      this._bgCanvasHi = this._makeOffscreen(256, 144);
      // 单张共享柔光精灵图集（6 槽位，槽间留 4px 透明间距 + clip 隔离，稳态 0 渐变创建！）
      this._glowAtlas = this._makeOffscreen(392, 264);
      this._glowAtlasCtx = this._glowAtlas && this._glowAtlas.getContext ? this._glowAtlas.getContext("2d") : null;
      this._glowBuf = this._makeOffscreen(256, 144);
      this._glowBufCtx = this._glowBuf && this._glowBuf.getContext ? this._glowBuf.getContext("2d") : null;
      this._fishBuckets = new Array(50);
      for (let i = 0; i < 50; i++) this._fishBuckets[i] = [];
    }

    _drawGlowSlot(sx, sy, size, innerFrac, rgb, midStopAlpha) {
      if (!this._glowAtlas || !this._glowAtlasCtx) return null;
      const gctx = this._glowAtlasCtx;
      const h = size * 0.5;
      gctx.save();
      gctx.beginPath();
      gctx.rect(sx, sy, size, size);
      gctx.clip();
      gctx.clearRect(sx, sy, size, size);
      gctx.translate(sx, sy);
      const g = gctx.createRadialGradient(h, h, h * innerFrac, h, h, h);
      g.addColorStop(0, `rgba(${rgb},1)`);
      if (midStopAlpha != null) g.addColorStop(0.52, `rgba(${rgb},${midStopAlpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, size, size);
      gctx.restore();
      return { canvas: this._glowAtlas, sx, sy, sw: size, sh: size };
    }

    _rebuildThemeAssets() {
      const pal = this.palette;
      const wr = pal.wakeRGB;
      this._wakeLUT = new Array(64);
      for (let i = 0; i < 64; i++) {
        const a = (i / 63).toFixed(3);
        this._wakeLUT[i] = `rgba(${wr[0]},${wr[1]},${wr[2]},${a})`;
      }
      // 预建 5 色 × 5 透明度 × 2 闪光态 = 50 档小鱼/长串鱼群描边色表（彻底消除热循环模板字符串拼接！）
      this._fishLUT = new Array(50);
      this._ribbonLUT = new Array(50);
      for (let ci = 0; ci < 5; ci++) {
        const base = pal.fishColors[ci];
        for (let ai = 0; ai < 5; ai++) {
          const a = pal.fishAlphas[ai].toFixed(2);
          const idxBase = (ci * 5 + ai) * 2;
          this._fishLUT[idxBase] = `rgba(${base[0]},${base[1]},${base[2]},${a})`;
          const fr = Math.round(base[0] * 0.50 + 232 * 0.50);
          const fg = Math.round(base[1] * 0.50 + 255 * 0.50);
          const fb = Math.round(base[2] * 0.50 + 250 * 0.50);
          this._fishLUT[idxBase + 1] = `rgba(${fr},${fg},${fb},${a})`;

          this._ribbonLUT[idxBase] = this._fishLUT[idxBase];
          const rr = Math.round(base[0] * 0.54 + 236 * 0.46);
          const rg = Math.round(base[1] * 0.54 + 255 * 0.46);
          const rb = Math.round(base[2] * 0.54 + 250 * 0.46);
          this._ribbonLUT[idxBase + 1] = `rgba(${rr},${rg},${rb},${a})`;
        }
      }

      this._glowSlots = {
        abyss:  this._drawGlowSlot(2,   2,   128, 0.04, pal.glowAbyss,  "0.34"),
        hump:   this._drawGlowSlot(134, 2,   128, 0.04, pal.glowHump,   "0.34"),
        turtle: this._drawGlowSlot(266, 2,   128, 0.04, pal.glowTurtle, "0.34"),
        other:  this._drawGlowSlot(2,   134, 128, 0.04, pal.glowOther,  "0.34"),
        fishA:  this._drawGlowSlot(134, 134, 128, 0.04, pal.glowFishA,  null),
        fishB:  this._drawGlowSlot(266, 134, 128, 0.04, pal.glowFishB,  null),
      };

      this._themeDirty = false;
      this._bgDirty = true;
      this._crushDirty = true;
    }

    _rebuildBgCaches() {
      if (!this._bgCanvasLo || !this._bgCanvasHi) return;
      const pal = this.palette;
      const bw = this._bgCanvasLo.width, bh = this._bgCanvasLo.height;
      const rad = Math.max(bw, bh) * 0.78;
      const innerR = 20 * (bw / Math.max(1, this.width || 1280));
      const drawBg = (canvas, bFactor) => {
        const bctx = canvas.getContext("2d");
        const mr = Math.round(pal.bgMidBase[0] + bFactor * pal.bgMidBreath[0]);
        const mg = Math.round(pal.bgMidBase[1] + bFactor * pal.bgMidBreath[1]);
        const mb = Math.round(pal.bgMidBase[2] + bFactor * pal.bgMidBreath[2]);
        const bg = bctx.createRadialGradient(bw * 0.5, bh * 0.34, innerR, bw * 0.5, bh * 0.40, rad);
        bg.addColorStop(0, `rgb(${mr},${mg},${mb})`);
        bg.addColorStop(0.55, pal.bgStop55);
        bg.addColorStop(1, pal.bgStop100);
        bctx.fillStyle = bg;
        bctx.fillRect(0, 0, bw, bh);
      };
      drawBg(this._bgCanvasLo, 0);
      drawBg(this._bgCanvasHi, 1);
      this._bgDirty = false;
    }

    _rebuildCrushCache(k) {
      if (!this.ctx || !this.ctx.createRadialGradient) return;
      const pal = this.palette;
      const W = this.width || 1280, H = this.height || 720;
      const glowA = 0.16 + 0.14 * k;
      const totalGain = 1.0 + 0.13 + 0.08 + glowA;
      const cVal = clamp(Math.round(255 * (0.94 - 0.06 * k) / totalGain), 130, 190);
      const mVal = Math.round(cVal * 0.82);
      const eVal = Math.round(cVal * 0.56);
      const cb = pal.crushBase;
      const crush = this.ctx.createRadialGradient(W * 0.5, H * 0.42, Math.min(W, H) * 0.18, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
      crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
      crush.addColorStop(0.58, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + Math.round(cb[1] * 0.7), 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
      crush.addColorStop(1, `rgb(${clamp(eVal + cb[0], 0, 255)},${clamp(eVal + Math.round(cb[1] * 0.7), 0, 255)},${clamp(eVal + cb[2], 0, 255)})`);
      this._crushGrad = crush;
      this._crushDirty = false;
    }

    resize(w, h) {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : null;
      const W = Math.max(320, Math.round(w || (rect && rect.width) || 1280));
      const H = Math.max(240, Math.round(h || (rect && rect.height) || 720));
      // 柔焦态外层展示画布锁 dpr=1 节省 4x 高分屏显存，关闭 copyBlur 时瞬时恢复原 dpr
      const dpr = this.opts.copyBlur ? 1 : Math.min(2, this.opts.dpr || 1);
      this.width = W;
      this.height = H;
      this.canvas.width = Math.round(W * dpr);
      this.canvas.height = Math.round(H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (this._bufCanvas && this._bufCtx) {
        const bs = 0.58;
        const bw = Math.max(180, Math.round(W * bs));
        const bh = Math.max(120, Math.round(H * bs));
        this._bufCanvas.width = bw;
        this._bufCanvas.height = bh;
        this._bufCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      }
      if (this._blurCanvas) {
        this._blurCanvas.width = Math.max(96, Math.round(W * 0.26));
        this._blurCanvas.height = Math.max(64, Math.round(H * 0.26));
      }
      if (this._blur2Canvas) {
        this._blur2Canvas.width = Math.max(48, Math.round(W * 0.12));
        this._blur2Canvas.height = Math.max(32, Math.round(H * 0.12));
      }
      if (this._grainCanvas && this.ctx.createPattern) {
        this._grainPattern = this.ctx.createPattern(this._grainCanvas, "repeat");
      }

      this.cw = clamp(Math.round(W / 124), 8, 13);
      this.ch = Math.round(this.cw * 1.44);
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);
      this.energy = new Float32Array(this.cols * this.rows);
      this.energyTmp = new Float32Array(this.cols * this.rows);
      this.energyRowMax = new Float32Array(this.rows);
      if (this._rowMinC.length < this.rows) {
        this._rowMinC = new Int16Array(this.rows);
        this._rowMaxC = new Int16Array(this.rows);
      }
      this._bgDirty = true;
      this._crushDirty = true;
      if (this.creatures && this.creatures.length === CREATURE_SPECS.length) {
        const minSide = Math.min(W, H);
        for (let idx = 0; idx < CREATURE_SPECS.length; idx++) {
          const spec = CREATURE_SPECS[idx];
          this.creatures[idx].length = clamp(minSide * spec.sizeRatio, 90, spec.kind === "abyssal" ? 1050 : 620);
        }
        this._renderIfPaused();
      }
    }

    _spawnTransitPose(c, firstSpawn) {
      // 随机从 360° 屏幕边缘之外切入，按大弧线缓缓横穿全屏（不再只从左到右！）
      const W = this.width;
      const H = this.height;
      const pad = c.length * 0.62;
      const side = Math.floor(Math.random() * 4);
      let sx, sy, tx, ty;
      if (side === 0) {
        sx = -pad; sy = H * (0.15 + Math.random() * 0.70);
        tx = W + pad; ty = H * (0.15 + Math.random() * 0.70);
      } else if (side === 1) {
        sx = W + pad; sy = H * (0.15 + Math.random() * 0.70);
        tx = -pad; ty = H * (0.15 + Math.random() * 0.70);
      } else if (side === 2) {
        sx = W * (0.15 + Math.random() * 0.70); sy = -pad;
        tx = W * (0.15 + Math.random() * 0.70); ty = H + pad;
      } else {
        sx = W * (0.15 + Math.random() * 0.70); sy = H + pad;
        tx = W * (0.15 + Math.random() * 0.70); ty = -pad;
      }
      const ang = Math.atan2(ty - sy, tx - sx);
      if (firstSpawn) {
        // 首次打开直接让巨鲸处于入场 22% 位置，几秒内即可看到！
        const frac = 0.24;
        sx = sx + (tx - sx) * frac;
        sy = sy + (ty - sy) * frac;
      }
      c.heading = ang;
      c.targetX = tx;
      c.targetY = ty;
      c.curveBias = (Math.random() < 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.05);
      const seg = c.length / (SHARK_NODES - 1);
      for (let k = 0; k < SHARK_NODES; k++) {
        c.nodes[k * 2] = sx - k * seg * Math.cos(ang);
        c.nodes[k * 2 + 1] = sy - k * seg * Math.sin(ang);
      }
    }

    _minDistToOtherCreatures(x, y, selfCreature) {
      let best = 1e9;
      for (let i = 0; i < this.creatures.length; i++) {
        const o = this.creatures[i];
        if (!o || o === selfCreature || o.kind === "abyssal" || !this._isCreatureVisible(o) || o.cooldown > 0) continue;
        const d0 = Math.hypot(x - o.nodes[0], y - o.nodes[1]);
        const d1 = Math.hypot(x - o.nodes[12], y - o.nodes[13]);
        const d2 = Math.hypot(x - o.nodes[28], y - o.nodes[29]);
        const d = Math.min(d0, d1, d2) - o.length * 0.25;
        if (d < best) best = d;
      }
      return best;
    }

    _pickUncrowdedPoint(c, allowOffscreen) {
      const W = this.width, H = this.height;
      // 开放海域：允许自然游出屏幕，不再被四边玻璃墙硬折返
      const exitChance = c.kind === "humpback" ? 0.72 : (c.kind === "thresher" || c.kind === "hammerhead" || c.kind === "tiger" ? 0.62 : 0.44);
      if (allowOffscreen && Math.random() < exitChance) {
        const pad = c.length * 0.95 + 150;
        const hx = c.nodes[0], hy = c.nodes[1];
        const side = Math.floor(Math.random() * 4);
        let tx, ty;
        if (side === 0) { tx = -pad; ty = H * (0.10 + Math.random() * 0.80); }
        else if (side === 1) { tx = W + pad; ty = H * (0.10 + Math.random() * 0.80); }
        else if (side === 2) { tx = W * (0.10 + Math.random() * 0.80); ty = -pad; }
        else { tx = W * (0.10 + Math.random() * 0.80); ty = H + pad; }
        if (Math.hypot(tx - hx, ty - hy) < Math.min(W, H) * 0.45) {
          tx = hx < W * 0.5 ? W + pad : -pad;
        }
        return { x: tx, y: ty, exiting: true };
      }

      // 挑选离其他大鱼最远的开阔海域点
      let bestX = W * 0.5, bestY = H * 0.5, bestScore = -1e9;
      for (let t = 0; t < 7; t++) {
        const cx = W * (0.06 + Math.random() * 0.88);
        let cy = H * (0.06 + Math.random() * 0.88);
        if (this.opts.clearCentre && Math.abs(cx - W * 0.5) < W * 0.16 && Math.abs(cy - H * 0.5) < H * 0.14) {
          cy += (cy < H * 0.5 ? -1 : 1) * H * 0.22;
        }
        const score = this._minDistToOtherCreatures(cx, cy, c);
        if (score > bestScore) {
          bestScore = score;
          bestX = cx;
          bestY = cy;
        }
      }
      return { x: bestX, y: bestY, exiting: false };
    }

    _pelagicArcParams(kind) {
      const sign = Math.random() < 0.5 ? 1 : -1;
      if (kind === "abyssal") return { amp: sign * (0.04 + Math.random() * 0.03), freq: 0.12 + Math.random() * 0.05 };
      if (kind === "humpback") return { amp: sign * (0.06 + Math.random() * 0.05), freq: 0.16 + Math.random() * 0.06 };
      if (kind === "turtle") return { amp: sign * (0.08 + Math.random() * 0.06), freq: 0.20 + Math.random() * 0.08 };
      if (kind === "manta") return { amp: sign * (0.11 + Math.random() * 0.08), freq: 0.24 + Math.random() * 0.09 };
      if (kind === "smallfish") return { amp: sign * (0.15 + Math.random() * 0.10), freq: 0.34 + Math.random() * 0.12 };
      // 远洋鲨鱼（双髻 / 鞭尾 / 虎纹）：稳健有力的流线巡航大弧
      return { amp: sign * (0.08 + Math.random() * 0.07), freq: 0.21 + Math.random() * 0.09 };
    }

    _spawnOpenOceanEntry(c, firstSpawn) {
      const W = this.width, H = this.height;
      const pad = 48;
      const exitPad = c.length * 1.05 + 180;
      let bestCand = null;
      let bestScore = -1e9;

      // 在屏外安静择道：支持对边直穿与邻边大斜角弧穿，360° 全方向自然随机
      for (let tries = 0; tries < 8; tries++) {
        const side = Math.floor(Math.random() * 4);
        const diagonal = Math.random() < 0.38;
        let outSide = side ^ 1; // 默认对边：0<->1, 2<->3
        if (diagonal) {
          outSide = (side < 2 ? 2 : 0) + (Math.random() < 0.5 ? 0 : 1);
        }
        const ptOnEdge = (s, margin) => {
          if (s === 0) return [-margin, H * (0.12 + Math.random() * 0.76)];
          if (s === 1) return [W + margin, H * (0.12 + Math.random() * 0.76)];
          if (s === 2) return [W * (0.12 + Math.random() * 0.76), -margin];
          return [W * (0.12 + Math.random() * 0.76), H + margin];
        };
        const [sx, sy] = ptOnEdge(side, pad);
        const [tx, ty] = ptOnEdge(outSide, exitPad);
        if (Math.hypot(tx - sx, ty - sy) < Math.min(W, H) * 0.75) continue;

        const m1x = sx + (tx - sx) * 0.35, m1y = sy + (ty - sy) * 0.35;
        const m2x = sx + (tx - sx) * 0.65, m2y = sy + (ty - sy) * 0.65;
        const score = Math.min(
          this._minDistToOtherCreatures(sx, sy, c),
          this._minDistToOtherCreatures(m1x, m1y, c),
          this._minDistToOtherCreatures(m2x, m2y, c)
        );
        if (score > bestScore) {
          bestScore = score;
          bestCand = { sx, sy, tx, ty };
        }
      }
      if (!bestCand) {
        bestCand = { sx: -pad, sy: H * 0.35, tx: W + exitPad, ty: H * 0.65 };
      }

      let { sx, sy, tx, ty } = bestCand;
      const ang = Math.atan2(ty - sy, tx - sx);
      if (firstSpawn) {
        const frac = 0.20 + Math.random() * 0.35;
        sx = sx + (tx - sx) * frac;
        sy = sy + (ty - sy) * frac;
      }
      const arc = this._pelagicArcParams(c.kind);
      c.heading = ang;
      c.turn = 0;
      c.targetX = tx;
      c.targetY = ty;
      c.arcAmp = arc.amp;
      c.arcFreq = arc.freq;
      c.arcPhase = Math.random() * Math.PI * 2;
      c.exiting = true;
      c.enteredScreen = Boolean(firstSpawn);
      const seg = c.length / (SHARK_NODES - 1);
      for (let k = 0; k < SHARK_NODES; k++) {
        c.nodes[k * 2] = sx - k * seg * Math.cos(ang);
        c.nodes[k * 2 + 1] = sy - k * seg * Math.sin(ang);
      }
    }

    _isCreatureCompletelyOffscreen(c) {
      const W = this.width, H = this.height;
      const margin = c.length * 0.25 + 65;
      const hOff = (c.nodes[0] < -margin || c.nodes[0] > W + margin || c.nodes[1] < -margin || c.nodes[1] > H + margin);
      const tIdx = (SHARK_NODES - 1) * 2;
      const tOff = (c.nodes[tIdx] < -margin || c.nodes[tIdx] > W + margin || c.nodes[tIdx + 1] < -margin || c.nodes[tIdx + 1] > H + margin);
      const mIdx = Math.floor(SHARK_NODES / 2) * 2;
      const mOff = (c.nodes[mIdx] < -margin || c.nodes[mIdx] > W + margin || c.nodes[mIdx + 1] < -margin || c.nodes[mIdx + 1] > H + margin);
      return hOff && tOff && mOff;
    }

    _initCreatures() {
      const minSide = Math.min(this.width, this.height);
      const W = this.width;
      const H = this.height;
      this.creatures = [];
      // 模拟真实远洋错峰过境：首屏先出现 4 条不同水层生物各走舒展大弧，其余 4 条随后错峰从屏外安静游入
      const initialDelays = {
        abyssal: 0,
        humpback: 0,
        hammerhead: 0,
        turtle: 0,
        manta: 2.8,
        thresher: 5.5,
        tiger: 8.5,
        smallfish: 1.5,
      };
      for (let idx = 0; idx < CREATURE_SPECS.length; idx++) {
        const spec = CREATURE_SPECS[idx];
        const length = clamp(minSide * spec.sizeRatio, 90, spec.kind === "abyssal" ? 1050 : 620);
        const nodes = new Float32Array(SHARK_NODES * 2);
        const c = {
          id: idx + 1,
          kind: spec.kind,
          name: spec.name,
          length,
          speed: spec.speed,
          turnMax: spec.turnMax,
          tailFreq: spec.tailFreq,
          opacity: spec.opacity,
          layer: spec.layer,
          roam: spec.roam,
          nodes,
          heading: Math.random() * Math.PI * 2,
          turn: 0,
          phase: Math.random() * Math.PI * 2,
          targetX: W * 0.5,
          targetY: H * 0.5,
          arcAmp: 0.08,
          arcFreq: 0.20,
          arcPhase: Math.random() * Math.PI * 2,
          exiting: true,
          enteredScreen: true,
          curveBias: 0,
          cooldown: initialDelays[spec.kind] || 0,
        };
        if (c.roam === "transit") {
          this._spawnTransitPose(c, true);
        } else if (c.cooldown > 0) {
          this._spawnOpenOceanEntry(c, false);
        } else {
          this._spawnOpenOceanEntry(c, true);
        }
        this.creatures.push(c);
      }
    }

    _spawnFishBatch(count) {
      const W = this.width || 1280;
      const H = this.height || 720;
      const totalW = FISH_SPECIES.reduce((acc, s) => acc + s.weight, 0);
      let added = 0;
      while (added < count) {
        let r = Math.random() * totalW;
        let spIdx = 0;
        for (let k = 0; k < FISH_SPECIES.length; k++) {
          r -= FISH_SPECIES[k].weight;
          if (r <= 0) { spIdx = k; break; }
        }
        const sp = FISH_SPECIES[spIdx];
        const pod = Math.min(count - added, sp.school[0] + Math.floor(Math.random() * (sp.school[1] - sp.school[0] + 1)));
        const cx = W * (0.1 + Math.random() * 0.8);
        const cy = H * (0.1 + Math.random() * 0.8);
        const ang = Math.random() * Math.PI * 2;
        const millDir = Math.random() < 0.5 ? 1 : -1;
        const goldPod = Math.random() < 0.26;
        for (let k = 0; k < pod; k++) {
          const spd = sp.cruise * (0.85 + Math.random() * 0.3);
          const a = ang + (Math.random() - 0.5) * 0.45;
          const rc = Math.random();
          const cIdx = goldPod
            ? (rc < 0.06 ? 4 : rc < 0.70 ? 3 : 1)
            : (rc < 0.035 ? 4 : rc < 0.16 ? 3 : rc < 0.48 ? 2 : rc < 0.82 ? 1 : 0);
          this.fish.push({
            x: clamp(cx + (Math.random() - 0.5) * 95, 20, W - 20),
            y: clamp(cy + (Math.random() - 0.5) * 75, 20, H - 20),
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            sp: spIdx,
            alarm: 0,
            turn: 0,
            depth: 0.40 + Math.random() * 0.60,
            depthPhase: Math.random() * Math.PI * 2,
            millDir,
            cIdx,
            spaceBias: 0.52 + Math.random() * 1.18,
            spacePhase: Math.random() * Math.PI * 2,
            spaceFreq: 0.24 + Math.random() * 0.46,
            cohBias: 0.62 + Math.random() * 0.85,
            hlScale: 0.80 + Math.random() * 0.46,
            driftPhase: Math.random() * Math.PI * 2,
          });
        }
        added += pod;
      }
    }

    _initFish() {
      const W = this.width;
      const H = this.height;
      const total = this.opts.fishCount != null ? clamp(Math.round(this.opts.fishCount), 0, 500) : clamp(Math.round((W * H) / 4200), 140, 280);
      this.fish = [];
      if (total > 0) this._spawnFishBatch(total);
    }

    _sampleRibbonAt(u, out) {
      const clampedU = clamp(u, 0, 0.9999);
      const pos = clampedU * (RIBBON_NODES - 1);
      const i0 = Math.min(RIBBON_NODES - 2, Math.floor(pos));
      const frac = pos - i0;
      const tr = this.ribbonTrail;
      const x0 = tr[i0 * 2], y0 = tr[i0 * 2 + 1];
      const x1 = tr[(i0 + 1) * 2], y1 = tr[(i0 + 1) * 2 + 1];
      out.x = x0 + (x1 - x0) * frac;
      out.y = y0 + (y1 - y0) * frac;
      // Tangent points forward (toward node 0)
      let tx = x0 - x1;
      let ty = y0 - y1;
      const tl = Math.hypot(tx, ty) || 1;
      out.tx = tx / tl;
      out.ty = ty / tl;
      return out;
    }

    _makeRibbonFish(rank) {
      const sample = this._sampleRibbonAt(rank, { x: 0, y: 0, tx: 1, ty: 0 });
      const lane = (Math.random() + Math.random() - 1) * 1.15;
      const env = (0.32 + 0.68 * smoothstep(0, 0.14, rank)) * (1 - 0.62 * smoothstep(0.74, 1.0, rank));
      const halfW = clamp(Math.min(this.width, this.height) * 0.036, 20, 44);
      const lat = lane * halfW * env;
      const nx = -sample.ty, ny = sample.tx;
      const rc = Math.random();
      const cIdx = rc < 0.04 ? 4 : rc < 0.24 ? 3 : rc < 0.56 ? 2 : rc < 0.88 ? 1 : 0;
      const spd = 42 * (0.90 + Math.random() * 0.22);
      return {
        x: clamp(sample.x + nx * lat + (Math.random() - 0.5) * 16, 12, Math.max(24, this.width - 12)),
        y: clamp(sample.y + ny * lat + (Math.random() - 0.5) * 16, 12, Math.max(24, this.height - 12)),
        vx: sample.tx * spd,
        vy: sample.ty * spd,
        rank,
        longJitter: (Math.random() - 0.5) * 0.022,
        lane,
        swayPhase: Math.random() * Math.PI * 2,
        swayFreq: 0.45 + Math.random() * 0.55,
        spaceBias: 0.58 + Math.random() * 0.98,
        spacePhase: Math.random() * Math.PI * 2,
        spaceFreq: 0.22 + Math.random() * 0.45,
        hlScale: 0.86 + Math.random() * 0.42,
        driftPhase: Math.random() * Math.PI * 2,
        depth: 0.52 + Math.random() * 0.48,
        depthPhase: Math.random() * Math.PI * 2,
        alarm: 0,
        turn: 0,
        cIdx,
      };
    }

    _rebalanceRibbonRanks() {
      const n = this.ribbonFish.length;
      if (n === 0) return;
      for (let i = 0; i < n; i++) {
        this.ribbonFish[i].rank = (i + 0.5) / n;
      }
    }

    _initRibbon() {
      const W = this.width || 1280;
      const H = this.height || 720;
      const seg = clamp(Math.max(W, H) * 0.0096, 10, 18);
      const goRight = Math.random() < 0.5;
      const startX = goRight ? W * (0.72 + Math.random() * 0.14) : W * (0.14 + Math.random() * 0.14);
      const startY = H * (0.28 + Math.random() * 0.44);
      const baseAng = (goRight ? 0 : Math.PI) + (Math.random() - 0.5) * 0.65;
      const exitPad = 480;
      this.ribbonLead = {
        heading: baseAng,
        turn: 0,
        speed: 46,
        turnMax: 0.38,
        arcAmp: (Math.random() < 0.5 ? 1 : -1) * (0.14 + Math.random() * 0.08),
        arcFreq: 0.24 + Math.random() * 0.10,
        arcPhase: Math.random() * Math.PI * 2,
        targetX: goRight ? W + exitPad : -exitPad,
        targetY: H * (0.18 + Math.random() * 0.64),
        exiting: true,
        enteredScreen: true,
        cooldown: 0,
      };
      // 初始直接铺出一条舒展的 S 形大长串航迹，首帧即呈「巨长一串」流线鱼带
      const tr = this.ribbonTrail;
      let px = startX, py = startY;
      let backAng = baseAng + Math.PI;
      const curveSign = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < RIBBON_NODES; k++) {
        tr[k * 2] = px;
        tr[k * 2 + 1] = py;
        backAng += curveSign * 0.028 * Math.sin(k * 0.072 + 0.5);
        px += Math.cos(backAng) * seg;
        py += Math.sin(backAng) * seg;
      }
      const target = clamp(Math.round(this.opts.ribbonCount != null ? this.opts.ribbonCount : 135), 0, 280);
      this.ribbonFish = [];
      for (let i = 0; i < target; i++) {
        const rank = (i + 0.5) / Math.max(1, target);
        this.ribbonFish.push(this._makeRibbonFish(rank));
      }
    }

    _isCreatureVisible(c) {
      if (c.kind === "abyssal" && !this.opts.showAbyssal) return false;
      return this.visibleKinds[c.kind] !== false;
    }

    _stepCreatures(dt) {
      dt = clamp(Number(dt) || (1 / 60), 0.001, 0.05);
      const W = this.width;
      const H = this.height;
      const sc = this.opts.speedScale;
      const cSpace = clamp(this.opts.creatureSpacing != null ? this.opts.creatureSpacing : 1.15, 0.55, 2.0);

      for (const c of this.creatures) {
        if (!this._isCreatureVisible(c)) continue;
        if (c.cooldown > 0) {
          c.cooldown -= dt;
          if (c.cooldown <= 0) {
            if (c.roam === "transit") this._spawnTransitPose(c, false);
            else this._spawnOpenOceanEntry(c, false);
          }
          continue;
        }

        const hx = c.nodes[0];
        const hy = c.nodes[1];
        const seg = c.length / (SHARK_NODES - 1);

        let desiredTurn = 0;
        if (c.roam === "transit") {
          // 最底层超巨大深渊蓝鲸：大弧度缓缓横穿，离开画面后休息随机几秒再换全新随机方向入场
          const toTarget = Math.atan2(c.targetY - hy, c.targetX - hx);
          const diff = angleDiff(c.heading, toTarget);
          desiredTurn = clamp(diff * 0.45 + c.curveBias * Math.sin(this.time * 0.15), -c.turnMax, c.turnMax);
          const distToEnd = Math.hypot(c.targetX - hx, c.targetY - hy);
          if (distToEnd < c.length * 0.25) {
            c.cooldown = (4.0 + Math.random() * 5.5) * cSpace;
            continue;
          }
        } else {
          // 真实远洋鱼类习性：零中途刻意避让、零左右摇摆，按自身惯性沿舒展大弧稳健滑行并自然游出屏幕
          if (!c.enteredScreen && hx >= 0 && hx <= W && hy >= 0 && hy <= H) {
            c.enteredScreen = true;
          }
          if (c.enteredScreen && this._isCreatureCompletelyOffscreen(c)) {
            const baseRest = c.kind === "humpback" ? (4.5 + Math.random() * 4.5)
              : (c.kind === "thresher" || c.kind === "hammerhead" || c.kind === "tiger") ? (3.5 + Math.random() * 4.5)
              : (c.kind === "smallfish" ? (2.0 + Math.random() * 3.0) : (3.0 + Math.random() * 4.0));
            c.cooldown = baseRest * cSpace;
            continue;
          }

          const distToTarget = Math.hypot(c.targetX - hx, c.targetY - hy);
          if (distToTarget < c.length * 0.55) {
            // 头部游过屏外目标点后保持直线向外滑行，直到整条尾巴自然退出视野
            c.targetX += Math.cos(c.heading) * 420;
            c.targetY += Math.sin(c.heading) * 420;
          }

          let targetHeading = Math.atan2(c.targetY - hy, c.targetX - hx);
          // 仅灵巧小鱼在鼠标正好贴近时轻柔侧滑让路，大鲸/鲨鱼/海龟/蝠鲼保持从容不迫的海洋惯性
          if (this.pointer.active && c.kind === "smallfish") {
            const pdx = hx - this.pointer.x;
            const pdy = hy - this.pointer.y;
            const pd = Math.hypot(pdx, pdy) || 1;
            if (pd < 140) {
              const awayAng = Math.atan2(pdy, pdx);
              targetHeading = c.heading + angleDiff(c.heading, awayAng) * 0.55;
            }
          }

          const diff = angleDiff(c.heading, targetHeading);
          const gentleArc = (c.arcAmp || 0.08) * Math.sin(this.time * (c.arcFreq || 0.20) + (c.arcPhase || 0));
          desiredTurn = clamp(diff * 0.55 + gentleArc, -c.turnMax, c.turnMax);
        }

        // 平滑流体阻尼：角速度柔和过渡，彻底杜绝摇晃与扭捏感
        c.turn += (desiredTurn - c.turn) * Math.min(1, dt * 1.40);
        c.heading += c.turn * dt * sc;
        const stepDist = c.speed * sc * dt;
        c.nodes[0] = hx + Math.cos(c.heading) * stepDist;
        c.nodes[1] = hy + Math.sin(c.heading) * stepDist;

        // 20 节点跟随式柔性脊柱
        for (let k = 1; k < SHARK_NODES; k++) {
          const px = c.nodes[(k - 1) * 2];
          const py = c.nodes[(k - 1) * 2 + 1];
          const vx = c.nodes[k * 2] - px;
          const vy = c.nodes[k * 2 + 1] - py;
          const d = Math.hypot(vx, vy) || 1;
          c.nodes[k * 2] = px + (vx / d) * seg;
          c.nodes[k * 2 + 1] = py + (vy / d) * seg;
        }
        c.phase += c.tailFreq * sc * dt * Math.PI;

        // 注入翡翠青流体尾迹能量
        if (c.kind !== "abyssal") {
          for (let k = 4; k < SHARK_NODES; k += 2) {
            const col = Math.floor(c.nodes[k * 2] / this.cw);
            const row = Math.floor(c.nodes[k * 2 + 1] / this.ch);
            if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
              const i = row * this.cols + col;
              this.energy[i] = Math.min(1, this.energy[i] + (0.14 + 0.28 * (k / SHARK_NODES)) * dt * 9);
            }
          }
        }
      }
    }

    _stepFish(dt) {
      dt = clamp(Number(dt) || (1 / 60), 0.001, 0.05);
      const W = this.width;
      const H = this.height;
      const sc = this.opts.speedScale;
      const spacing = clamp(this.opts.fishSpacing != null ? this.opts.fishSpacing : 1.15, 0.55, 2.20);
      const spread = clamp(this.opts.fishSpread != null ? this.opts.fishSpread : 0.60, 0.0, 1.0);
      const fish = this.fish;
      const N = fish.length;
      const R = 62 * Math.max(1.0, spacing * 0.92);
      const R2 = R * R;
      const sepGain = 265 - 95 * spread;
      const calmDecay = Math.exp(-dt * 0.78);

      // 收集当前画面里的掠食者/巨鲸威胁点
      const threats = [];
      for (const c of this.creatures) {
        if (!this._isCreatureVisible(c) || c.kind === "abyssal" || c.kind === "smallfish" || c.cooldown > 0) continue;
        threats.push([c.nodes[0], c.nodes[1], c.heading, Math.min(c.length, 320)]);
        if (c.kind === "humpback") {
          threats.push([c.nodes[14], c.nodes[15], c.heading, 240]);
        }
      }
      if (this.opts.pointer && this.pointer.active) {
        threats.push([this.pointer.x, this.pointer.y, 0, 210]);
      }

      for (let i = 0; i < N; i++) {
        const f = fish[i];
        const sp = FISH_SPECIES[f.sp];
        const spd = Math.hypot(f.vx, f.vy) || 1;
        const hx = f.vx / spd;
        const hy = f.vy / spd;

        let fx = 0, fy = 0;
        let sepX = 0, sepY = 0;
        let avgVx = 0, avgVy = 0, avgDx = 0, avgDy = 0, sameCnt = 0;
        let maxNbAlarm = 0;
        const fBias = f.spaceBias != null ? f.spaceBias : 1.0;
        const fBreathe = 0.26 * Math.sin(this.time * (f.spaceFreq || 0.35) + (f.spacePhase || 0));

        for (let j = 0; j < N; j++) {
          if (i === j) continue;
          const o = fish[j];
          const dx = o.x - f.x;
          const dy = o.y - f.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > R2 || d2 < 0.01) continue;
          const d = Math.sqrt(d2);
          const avgBias = 0.5 * (fBias + (o.spaceBias != null ? o.spaceBias : 1.0));
          const varK = clamp(1 + spread * ((avgBias - 1) * 1.18 + fBreathe), 0.40, 2.35);
          const sepR = 17 * spacing * varK * (1 + 0.50 * f.alarm);
          if (d < sepR) {
            const push = (sepR - d) / (d * sepR);
            sepX -= dx * push;
            sepY -= dy * push;
          }
          if (o.sp === f.sp) {
            const cos = (dx * hx + dy * hy) / d;
            if (cos > -0.6) {
              avgVx += o.vx;
              avgVy += o.vy;
              avgDx += dx;
              avgDy += dy;
              sameCnt++;
              if (o.alarm > maxNbAlarm) maxNbAlarm = o.alarm;
            }
          }
        }

        fx += sepX * sepGain;
        fy += sepY * sepGain;
        if (sameCnt > 0) {
          avgVx /= sameCnt; avgVy /= sameCnt;
          avgDx /= sameCnt; avgDy /= sameCnt;
          // 防小鱼群局部过密结块：邻居超过 14 条时自然舒散
          const crowdDamp = sameCnt > 14 ? Math.max(0.18, 1 - (sameCnt - 14) * 0.08) : 1.0;
          const cohScale = (0.78 / Math.pow(spacing, 0.38)) * (1 + spread * ((f.cohBias != null ? f.cohBias : 1.0) - 1) * 0.75) * crowdDamp;
          fx += (avgVx - f.vx) * sp.align + avgDx * sp.coh * cohScale;
          fy += (avgVy - f.vy) * sp.align + avgDy * sp.coh * cohScale;
          if (sp.mill > 0) {
            const cd = Math.hypot(avgDx, avgDy) || 1;
            fx += (-avgDy / cd) * f.millDir * sp.mill;
            fy += ( avgDx / cd) * f.millDir * sp.mill;
          }
        }

        // 丝滑低频洋流与个体缓漂（彻底替换逐帧白噪声，游姿如真鱼般顺畅流动）
        const curAng = Math.sin(f.x * 0.0032 + this.time * 0.14) * 1.3 + Math.cos(f.y * 0.0038 - this.time * 0.12) * 1.3;
        const driftAng = (f.driftPhase || 0) + this.time * (0.34 + (f.spaceFreq || 0.30) * 0.4);
        const driftAmp = 10 + 14 * spread;
        fx += Math.cos(curAng) * 12 + Math.cos(driftAng) * driftAmp;
        fy += Math.sin(curAng) * 12 + Math.sin(driftAng) * driftAmp;

        // 遇巨鲸/鲨鱼/鼠标喷泉式两侧分流 + 警报传染
        f.alarm = Math.max(f.alarm * calmDecay, maxNbAlarm * Math.min(1, dt * 4.2));
        for (let k = 0; k < threats.length; k++) {
          const th = threats[k];
          const sdx = f.x - th[0];
          const sdy = f.y - th[1];
          const sd = Math.hypot(sdx, sdy) || 1;
          const fleeR = th[3] * 0.55;
          if (sd < fleeR) {
            const shFx = Math.cos(th[2]);
            const shFy = Math.sin(th[2]);
            const side = (sdx * (-shFy) + sdy * shFx >= 0) ? 1 : -1;
            const st = Math.pow(1 - sd / fleeR, 1.3);
            fx += (sdx / sd * 0.45 + (-shFy) * side * 0.85) * st * 680;
            fy += (sdy / sd * 0.45 + ( shFx) * side * 0.85) * st * 680;
            f.alarm = Math.max(f.alarm, clamp(st * 1.3, 0, 1));
          }
        }

        // 开放海域：取消四边硬弹回，小鱼可顺滑游出屏幕并从对侧无痕游入（绝不在墙角扎堆）
        if (this.opts.clearCentre) {
          const ex = (f.x - W * 0.5) / (W * 0.22);
          const ey = (f.y - H * 0.5) / (H * 0.16);
          const er = Math.hypot(ex, ey) || 0.001;
          if (er < 1) {
            const push = (1 - er) * 52;
            fx += (ex / er) * push;
            fy += (ey / er) * push;
          }
        }

        const oldAng = Math.atan2(f.vy, f.vx);
        f.vx += fx * dt;
        f.vy += fy * dt;
        const newSpd = Math.hypot(f.vx, f.vy) || 1;
        const targetSpd = (sp.cruise + (sp.maxSpeed - sp.cruise) * f.alarm) * sc;
        const blended = clamp(newSpd + (targetSpd - newSpd) * Math.min(1, dt * 2.8), sp.minSpeed * sc, sp.maxSpeed * sc);
        f.vx = (f.vx / newSpd) * blended;
        f.vy = (f.vy / newSpd) * blended;

        const newAng = Math.atan2(f.vy, f.vx);
        f.turn = f.turn * 0.75 + (angleDiff(oldAng, newAng) / dt) * 0.25;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        const wrapPad = 85;
        if (f.x < -wrapPad) f.x += W + wrapPad * 2;
        else if (f.x > W + wrapPad) f.x -= W + wrapPad * 2;
        if (f.y < -wrapPad) f.y += H + wrapPad * 2;
        else if (f.y > H + wrapPad) f.y -= H + wrapPad * 2;

        if (f.alarm > 0.35 || Math.abs(f.turn) > 1.6) {
          const col = Math.floor(f.x / this.cw);
          const row = Math.floor(f.y / this.ch);
          if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
            const idx = row * this.cols + col;
            this.energy[idx] = Math.min(1, this.energy[idx] + 0.12 * dt * 9);
          }
        }
      }

      // 扩散并衰减尾迹能量场（同步记录 energyRowMax 以 O(1) 跳过空行！）
      const cols = this.cols;
      const rows = this.rows;
      const decay = Math.exp(-dt * 1.05);
      const en = this.energy, tmp = this.energyTmp, rMaxArr = this.energyRowMax;
      for (let r = 0; r < rows; r++) {
        const up = (r > 0 ? r - 1 : r) * cols;
        const dn = (r < rows - 1 ? r + 1 : r) * cols;
        const cur = r * cols;
        let rMax = 0;
        for (let c = 0; c < cols; c++) {
          const lf = c > 0 ? c - 1 : c;
          const rt = c < cols - 1 ? c + 1 : c;
          const i = cur + c;
          const lap = (en[up + c] + en[dn + c] + en[cur + lf] + en[cur + rt]) * 0.25;
          const nv = (en[i] * 0.80 + lap * 0.20) * decay;
          tmp[i] = nv;
          if (nv > rMax) rMax = nv;
        }
        rMaxArr[r] = rMax;
      }
      this.energy = tmp;
      this.energyTmp = en;

      // 更新巨型长串代码鱼群（超长流线河带）
      this._stepRibbon(dt, threats);
    }

    _respawnRibbonFromEdge() {
      const W = this.width, H = this.height;
      const seg = clamp(Math.max(W, H) * 0.0096, 10, 18);
      const side = Math.floor(Math.random() * 4);
      const inPad = 95, outPad = 520;
      let sx, sy, tx, ty;
      if (side === 0) {
        sx = -inPad; sy = H * (0.14 + Math.random() * 0.72);
        tx = W + outPad; ty = H * (0.14 + Math.random() * 0.72);
      } else if (side === 1) {
        sx = W + inPad; sy = H * (0.14 + Math.random() * 0.72);
        tx = -outPad; ty = H * (0.14 + Math.random() * 0.72);
      } else if (side === 2) {
        sx = W * (0.14 + Math.random() * 0.72); sy = -inPad;
        tx = W * (0.14 + Math.random() * 0.72); ty = H + outPad;
      } else {
        sx = W * (0.14 + Math.random() * 0.72); sy = H + inPad;
        tx = W * (0.14 + Math.random() * 0.72); ty = -outPad;
      }
      const ang = Math.atan2(ty - sy, tx - sx);
      const lead = this.ribbonLead;
      lead.heading = ang;
      lead.turn = 0;
      lead.arcAmp = (Math.random() < 0.5 ? 1 : -1) * (0.14 + Math.random() * 0.09);
      lead.arcFreq = 0.24 + Math.random() * 0.10;
      lead.arcPhase = Math.random() * Math.PI * 2;
      lead.targetX = tx;
      lead.targetY = ty;
      lead.exiting = true;
      lead.enteredScreen = false;

      const tr = this.ribbonTrail;
      let px = sx, py = sy;
      let backAng = ang + Math.PI;
      const curveSign = Math.random() < 0.5 ? 1 : -1;
      for (let k = 0; k < RIBBON_NODES; k++) {
        tr[k * 2] = px;
        tr[k * 2 + 1] = py;
        backAng += curveSign * 0.020 * Math.sin(k * 0.068);
        px += Math.cos(backAng) * seg;
        py += Math.sin(backAng) * seg;
      }
      const sample = { x: 0, y: 0, tx: 1, ty: 0 };
      const halfW = clamp(Math.min(W, H) * 0.036, 20, 44);
      for (let i = 0; i < this.ribbonFish.length; i++) {
        const f = this.ribbonFish[i];
        this._sampleRibbonAt(f.rank, sample);
        const env = (0.30 + 0.70 * smoothstep(0, 0.14, f.rank)) * (1 - 0.64 * smoothstep(0.74, 1.0, f.rank));
        const nx = -sample.ty, ny = sample.tx;
        f.x = sample.x + nx * f.lane * halfW * env;
        f.y = sample.y + ny * f.lane * halfW * env;
        f.vx = sample.tx * lead.speed;
        f.vy = sample.ty * lead.speed;
        f.alarm = 0;
      }
    }

    _stepRibbon(dt, threats) {
      if (this.opts.showRibbon === false || !this.ribbonLead || this.ribbonFish.length === 0) return;
      const W = this.width;
      const H = this.height;
      const sc = this.opts.speedScale;
      const spacing = clamp(this.opts.fishSpacing != null ? this.opts.fishSpacing : 1.15, 0.55, 2.20);
      const spread = clamp(this.opts.fishSpread != null ? this.opts.fishSpread : 0.60, 0.0, 1.0);
      const lead = this.ribbonLead;
      const tr = this.ribbonTrail;
      const seg = clamp(Math.max(W, H) * 0.0096, 10, 18);

      if (lead.cooldown > 0) {
        lead.cooldown -= dt;
        if (lead.cooldown <= 0) this._respawnRibbonFromEdge();
        return;
      }

      // 1. 巨型长串头领：纯顺滑远洋大弧巡航（零抖动、零刻意躲避，整串自然游出再悠然游入）
      const hx = tr[0], hy = tr[1];
      const cSpace = clamp(this.opts.creatureSpacing != null ? this.opts.creatureSpacing : 1.15, 0.55, 2.0);
      if (!lead.enteredScreen && hx >= 0 && hx <= W && hy >= 0 && hy <= H) {
        lead.enteredScreen = true;
      }
      const tEnd = (RIBBON_NODES - 1) * 2;
      const mIdx = Math.floor(RIBBON_NODES / 2) * 2;
      const offM = 135;
      const headOff = (hx < -offM || hx > W + offM || hy < -offM || hy > H + offM);
      const midOff = (tr[mIdx] < -offM || tr[mIdx] > W + offM || tr[mIdx + 1] < -offM || tr[mIdx + 1] > H + offM);
      const tailOff = (tr[tEnd] < -offM || tr[tEnd] > W + offM || tr[tEnd + 1] < -offM || tr[tEnd + 1] > H + offM);
      if (lead.enteredScreen && headOff && midOff && tailOff) {
        lead.cooldown = (2.8 + Math.random() * 3.8) * cSpace;
        return;
      }

      const distToTarget = Math.hypot(lead.targetX - hx, lead.targetY - hy);
      if (distToTarget < 220) {
        lead.targetX += Math.cos(lead.heading) * 480;
        lead.targetY += Math.sin(lead.heading) * 480;
      }

      const toTarget = Math.atan2(lead.targetY - hy, lead.targetX - hx);
      const diff = angleDiff(lead.heading, toTarget);
      const gentleArc = (lead.arcAmp || 0.16) * Math.sin(this.time * (lead.arcFreq || 0.28) + (lead.arcPhase || 0));
      const desiredTurn = clamp(diff * 0.56 + gentleArc, -lead.turnMax, lead.turnMax);
      lead.turn += (desiredTurn - lead.turn) * Math.min(1, dt * 1.35);
      lead.heading += lead.turn * dt * sc;

      const stepDist = lead.speed * sc * dt;
      tr[0] = hx + Math.cos(lead.heading) * stepDist;
      tr[1] = hy + Math.sin(lead.heading) * stepDist;
      for (let k = 1; k < RIBBON_NODES; k++) {
        const px = tr[(k - 1) * 2], py = tr[(k - 1) * 2 + 1];
        const vx = tr[k * 2] - px, vy = tr[k * 2 + 1] - py;
        const d = Math.hypot(vx, vy) || 1;
        tr[k * 2] = px + (vx / d) * seg;
        tr[k * 2 + 1] = py + (vy / d) * seg;
      }

      // 2. 长串内部每一条较大代码鱼：顺沿巨长航迹滑行 + 自然间距偏差 + 遇鲨/鼠标分流回拢
      const rfList = this.ribbonFish;
      const M = rfList.length;
      const halfW = clamp(Math.min(W, H) * 0.036, 20, 46) * (0.72 + 0.28 * spacing) * (0.72 + 0.56 * spread);
      const sepGain = 240 - 85 * spread;
      const calmDecay = Math.exp(-dt * 0.85);
      const sample = { x: 0, y: 0, tx: 1, ty: 0 };

      for (let i = 0; i < M; i++) {
        const f = rfList[i];
        const u = clamp(f.rank + f.longJitter * (0.4 + 1.2 * spread) + 0.012 * Math.sin(this.time * 0.55 + f.swayPhase), 0.005, 0.995);
        this._sampleRibbonAt(u, sample);
        const env = (0.30 + 0.70 * smoothstep(0, 0.14, u)) * (1 - 0.64 * smoothstep(0.74, 1.0, u));
        const sway = Math.sin(this.time * f.swayFreq + f.swayPhase) * (0.24 + 0.24 * spread);
        const lat = (f.lane + sway) * halfW * env;
        const nx = -sample.ty, ny = sample.tx;
        const goalX = sample.x + nx * lat;
        const goalY = sample.y + ny * lat;

        let fx = (goalX - f.x) * (1.85 - 0.35 * spread);
        let fy = (goalY - f.y) * (1.85 - 0.35 * spread);
        // 与长带切线方向保持流线顺滑
        const desiredVx = sample.tx * lead.speed * sc;
        const desiredVy = sample.ty * lead.speed * sc;
        fx += (desiredVx - f.vx) * 2.1;
        fy += (desiredVy - f.vy) * 2.1;

        // 组内个体自然间距排斥（带个体偏好与呼吸偏差，绝不死板固定）
        let sepX = 0, sepY = 0, maxNbAlarm = 0;
        const fBreathe = 0.26 * Math.sin(this.time * f.spaceFreq + f.spacePhase);
        for (let j = 0; j < M; j++) {
          if (i === j) continue;
          const o = rfList[j];
          const dx = o.x - f.x;
          const dy = o.y - f.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 4200 || d2 < 0.01) continue;
          const d = Math.sqrt(d2);
          const avgBias = 0.5 * (f.spaceBias + o.spaceBias);
          const varK = clamp(1 + spread * ((avgBias - 1) * 1.15 + fBreathe), 0.40, 2.30);
          const sepR = 20 * spacing * varK * (1 + 0.48 * f.alarm);
          if (d < sepR) {
            const push = (sepR - d) / (d * sepR);
            sepX -= dx * push;
            sepY -= dy * push;
          }
          if (d < 64 && o.alarm > maxNbAlarm) maxNbAlarm = o.alarm;
        }
        fx += sepX * sepGain;
        fy += sepY * sepGain;

        // 丝滑低频个体微漂（零高频抖动，如真鱼群顺流滑行）
        const driftAng = f.driftPhase + this.time * 0.38;
        fx += Math.cos(driftAng) * (12 + 12 * spread);
        fy += Math.sin(driftAng) * (12 + 12 * spread);

        // 遇大鲸、鲨鱼、海龟或鼠标时整条长带从中间裂开惊散，随后优雅合拢
        f.alarm = Math.max(f.alarm * calmDecay, maxNbAlarm * Math.min(1, dt * 4.5));
        for (let k = 0; k < threats.length; k++) {
          const th = threats[k];
          const sdx = f.x - th[0];
          const sdy = f.y - th[1];
          const sd = Math.hypot(sdx, sdy) || 1;
          const fleeR = th[3] * 0.58;
          if (sd < fleeR) {
            const shFx = Math.cos(th[2]);
            const shFy = Math.sin(th[2]);
            const side = (sdx * (-shFy) + sdy * shFx >= 0) ? 1 : -1;
            const st = Math.pow(1 - sd / fleeR, 1.25);
            fx += (sdx / sd * 0.42 + (-shFy) * side * 0.88) * st * 760;
            fy += (sdy / sd * 0.42 + ( shFx) * side * 0.88) * st * 760;
            f.alarm = Math.max(f.alarm, clamp(st * 1.35, 0, 1));
          }
        }

        const oldAng = Math.atan2(f.vy, f.vx);
        f.vx += fx * dt;
        f.vy += fy * dt;
        const newSpd = Math.hypot(f.vx, f.vy) || 1;
        const minSpd = 24 * sc;
        const maxSpd = (74 + 46 * f.alarm) * sc;
        const targetSpd = (lead.speed * (0.94 + 0.14 * Math.sin(f.swayPhase)) + 44 * f.alarm) * sc;
        const blended = clamp(newSpd + (targetSpd - newSpd) * Math.min(1, dt * 3.0), minSpd, maxSpd);
        f.vx = (f.vx / newSpd) * blended;
        f.vy = (f.vy / newSpd) * blended;

        const newAng = Math.atan2(f.vy, f.vx);
        f.turn = f.turn * 0.75 + (angleDiff(oldAng, newAng) / dt) * 0.25;
        f.x += f.vx * dt;
        f.y += f.vy * dt;

        if (f.alarm > 0.30 || Math.abs(f.turn) > 1.4 || (i % 4 === 0)) {
          const col = Math.floor(f.x / this.cw);
          const row = Math.floor(f.y / this.ch);
          if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
            const idx = row * this.cols + col;
            const nv = Math.min(1, this.energy[idx] + (f.alarm > 0.3 ? 0.16 : 0.045) * dt * 9);
            this.energy[idx] = nv;
            if (nv > this.energyRowMax[row]) this.energyRowMax[row] = nv;
          }
        }
      }
    }

    _samplePoint(px, py, arc, invArcTotal, invL, L, kind, finLeft, finRight, mantaScale, turtleRow) {
      const axA = this._segAx, ayA = this._segAy, sxA = this._segSx, syA = this._segSy;
      const invL2A = this._segInvLen2, lenA = this._segLen, invLenA = this._segInvLen;
      const midXA = this._segMidX, midYA = this._segMidY, halfLA = this._segHalfLen;
      const lastK = SHARK_NODES - 2;

      // 先测试上一格命中的最近段 hintK，立即收紧 bestD 上界，其余段由三角不等式精确剪枝（数学 100% 等价！）
      let bestK = this._lastBestK;
      if (bestK > lastK) bestK = 0;
      const sx0 = sxA[bestK], sy0 = syA[bestK];
      const dx0 = px - axA[bestK], dy0 = py - ayA[bestK];
      const raw0 = (dx0 * sx0 + dy0 * sy0) * invL2A[bestK];
      let bestT = raw0 < 0 ? 0 : (raw0 > 1 ? 1 : raw0);
      const ex0 = dx0 - bestT * sx0, ey0 = dy0 - bestT * sy0;
      let bestD2 = ex0 * ex0 + ey0 * ey0;
      let bestD = Math.sqrt(bestD2);
      let bestSign = (sx0 * ey0 - sy0 * ex0 >= 0) ? 1 : -1;
      let ahead = (bestK === 0 && raw0 < 0);
      let behind = (bestK === lastK && raw0 > 1);
      const hintK = bestK;

      for (let k = 0; k <= lastK; k++) {
        if (k === hintK) continue;
        const lim = bestD + halfLA[k];
        const mx = px - midXA[k];
        if (mx > lim || mx < -lim) continue;
        const my = py - midYA[k];
        if (my > lim || my < -lim) continue;
        const sx = sxA[k], sy = syA[k];
        const dx = px - axA[k], dy = py - ayA[k];
        const raw = (dx * sx + dy * sy) * invL2A[k];
        const t = raw < 0 ? 0 : (raw > 1 ? 1 : raw);
        const ex = dx - t * sx, ey = dy - t * sy;
        const d2 = ex * ex + ey * ey;
        if (d2 < bestD2) {
          bestD2 = d2;
          bestD = Math.sqrt(d2);
          bestK = k;
          bestT = t;
          bestSign = (sx * ey - sy * ex >= 0) ? 1 : -1;
          ahead = (k === 0 && raw < 0);
          behind = (k === lastK && raw > 1);
        }
      }
      this._lastBestK = bestK;

      const out = this._hit;
      out.ins = false;
      out.flag = 0;
      out.shade = 0;
      const bestS = (arc[bestK] + bestT * lenA[bestK]) * invArcTotal;
      out.s = bestS;
      const a = bestD;
      out.v = a * bestSign;
      out.dist = a;
      out.outEnds = ahead || behind;
      if (ahead || behind) return out;

      const invSl = invLenA[bestK];
      const bestNx = (-syA[bestK] * invSl) * bestSign;
      const bestNy = (sxA[bestK] * invSl) * bestSign;
      const s = bestS;
      const ayN = a * invL;
      const vN = out.v * invL;
      let bw = halfWidthFast(s, kind);
      if (kind === "manta") bw *= mantaScale;
      const lightDir = bestNx * -0.6 + bestNy * -0.8;

      // 1. 双髻鲨锤头
      if (kind === "hammerhead" && s <= 0.14) {
        const r = ayN / 0.160;
        if (r <= 1) {
          const cs = 0.026 + 0.058 * Math.pow(r, 1.35);
          const ht = 0.030 * (1 - 0.28 * Math.pow(r, 1.8));
          if (Math.abs(s - cs) <= ht) {
            out.ins = true;
            out.flag = r > 0.85 ? 4 : 1;
            out.shade = r > 0.85 ? 0.2 : clamp(0.58 - 0.22 * r + 0.22 * lightDir, 0.18, 0.95);
            return out;
          }
        }
      }

      // 2. 躯干主体
      const bodyEnd = (kind === "thresher" || kind === "manta") ? 0.98 : ((kind === "humpback" || kind === "abyssal") ? 0.94 : (kind === "turtle" ? 0.89 : 0.90));
      if (s >= 0 && s <= bodyEnd && ayN <= bw) {
        const across = ayN / (bw || 1e-4);
        let sh = clamp(0.58 - 0.40 * across * across + 0.26 * lightDir, 0.12, 0.96);
        let flg = 1;

        if (kind === "turtle") {
          // 头部眼睛
          if (s >= 0.03 && s <= 0.07 && across >= 0.65 && across <= 0.95) {
            flg = 4;
          } else if (s >= 0.17 && s <= 0.79) {
            // 宽阔椭圆形龟甲：中心背脊 + 龟甲鳞片纹路 + 边缘砂金裙边
            if (across >= 0.84) {
              flg = 6; sh = clamp(sh * 0.92 + 0.14, 0.25, 0.92);
            } else {
              const seamS = (Math.abs(s - 0.28) < 0.017) || (Math.abs(s - 0.43) < 0.017) || (Math.abs(s - 0.58) < 0.017) || (Math.abs(s - 0.71) < 0.017);
              const seamLat = Math.abs(across - 0.42) < 0.065;
              if (ayN < 0.016 && s >= 0.22 && s <= 0.72) {
                flg = 3; sh = 0.92;
              } else if (seamS || seamLat) {
                flg = 7; sh *= 0.54;
              } else {
                // 穹顶式立体龟背光影
                sh = clamp(0.68 - 0.36 * across * across + 0.22 * lightDir, 0.20, 0.95);
              }
            }
          }
        } else if (kind === "manta") {
          if (s < 0.055 && ayN < 0.048) return out;
          if (across > 0.62 && s >= 0.12 && s <= 0.48) { flg = 2; sh = clamp(sh * 0.9 + 0.12, 0.2, 0.85); }
          else if (s >= 0.18 && s <= 0.34 && across >= 0.25 && across <= 0.48) {
            const gx = (s * 26) % 1, gy = ((vN * 26) % 1 + 1) % 1;
            if ((gx - 0.5) ** 2 + (gy - 0.5) ** 2 < 0.075) flg = 6;
          }
        } else if (kind === "humpback" || kind === "abyssal") {
          if (s >= 0.42 && s <= 0.72 && ayN <= 0.015) { flg = 3; sh = 0.90; }
          else if (kind === "humpback" && s >= 0.04 && s <= 0.68 && across <= 0.76) {
            const freq = s < 0.18 ? 30 : 18;
            const gx = (s * freq) % 1, gy = ((vN * freq) % 1 + 1) % 1;
            if ((gx - 0.5) ** 2 + (gy - 0.5) ** 2 < (s < 0.18 ? 0.062 : 0.042)) flg = 6;
          }
        } else {
          const eyeS = kind === "thresher" ? 0.068 : (kind === "smallfish" ? 0.11 : 0.078);
          if (kind !== "hammerhead" && Math.abs(s - eyeS) < 0.012 && Math.abs(across - 0.80) < 0.18) flg = 4;
          if (kind !== "smallfish") {
            const g0 = kind === "thresher" ? 0.11 : 0.155, g1 = kind === "thresher" ? 0.18 : 0.235;
            if (s >= g0 && s <= g1 && across >= 0.46 && across <= 0.92) {
              const frac = (((s - g0) / (g1 - g0)) * 5) % 1;
              if (frac >= 0.24 && frac <= 0.50) { flg = 5; sh *= 0.44; }
            }
          }
          const d0 = kind === "thresher" ? 0.24 : (kind === "smallfish" ? 0.30 : 0.28);
          const d1 = kind === "thresher" ? 0.34 : (kind === "smallfish" ? 0.46 : 0.44);
          if (s >= d0 && s <= d1 && ayN <= 0.019 * Math.sin(((s - d0) / (d1 - d0)) * Math.PI)) { flg = 3; sh = 0.95; }
          if (kind === "tiger" && flg === 1 && s >= 0.22 && s <= 0.86 && across <= 0.85) {
            const bar = Math.sin(s * Math.PI * 18 + 0.35 * Math.sin(vN * 25 + s * 5));
            const th = 0.65 - 0.5 * smoothstep(0.22, 0.42, s) + 0.4 * smoothstep(0.76, 0.86, s);
            if (bar > th) { flg = 7; sh *= 0.55; }
          }
        }
        out.ins = true; out.flag = flg; out.shade = sh;
        return out;
      }

      // 3. 胸鳍 / 巨鲸展翼胸鳍 / 海龟划水桨鳍
      if (kind === "turtle") {
        const pRoot = 0.23;
        const reach = (bestSign > 0 ? finRight : finLeft) / L;
        const rootY = bw * 0.72;
        if (s >= 0.16 && s <= 0.68 && ayN >= rootY && ayN <= rootY + reach) {
          const u = (ayN - rootY) / (reach || 1e-4);
          const sweep = (turtleRow || 0) * u;
          const lead = pRoot + 0.15 * Math.pow(u, 1.15) + sweep;
          const trail = pRoot + 0.125 + 0.155 * Math.pow(u, 1.38) + sweep - 0.024 * Math.sin(u * Math.PI);
          if (s >= lead && s <= Math.max(lead + 0.025 * (1 - 0.35 * u), trail)) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.56 + 0.20 * lightDir - 0.08 * u, 0.22, 0.88);
            return out;
          }
        }
        // 海龟后鳍（短桨舵鳍）
        const hRoot = 0.72;
        const hSpan = 0.145;
        if (s >= hRoot && s <= 0.96 && ayN >= bw * 0.55 && ayN <= bw * 0.68 + hSpan) {
          const u = clamp((ayN - bw * 0.60) / hSpan, 0, 1);
          const lead = hRoot + 0.135 * Math.pow(u, 1.12);
          const trail = hRoot + 0.105 + 0.115 * Math.pow(u, 1.35);
          if (s >= lead && s <= Math.max(lead + 0.022, trail)) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.46 + 0.18 * lightDir, 0.18, 0.80);
            return out;
          }
        }
      } else if (kind === "humpback" || kind === "abyssal") {
        const pRoot = kind === "abyssal" ? 0.26 : 0.24;
        const reach = (bestSign > 0 ? finRight : finLeft) / L;
        const rootY = bw * 0.72;
        if (s >= pRoot && s <= pRoot + 0.38 && ayN >= rootY && ayN <= rootY + reach) {
          const u = (ayN - rootY) / (reach || 1e-4);
          const lead = pRoot + 0.21 * Math.pow(u, 1.12) + (kind === "humpback" ? 0.006 * Math.sin(u * Math.PI * 5) : 0);
          const trail = pRoot + 0.105 + 0.145 * Math.pow(u, 1.45) - 0.02 * Math.sin(u * Math.PI);
          if (s >= lead && s <= Math.max(lead + 0.022 * (1 - 0.45 * u), trail)) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.56 + 0.22 * lightDir - 0.08 * u, 0.22, 0.88);
            return out;
          }
        }
      } else if (kind !== "manta") {
        const pRoot = kind === "thresher" ? 0.14 : (kind === "smallfish" ? 0.24 : 0.21);
        const reach = (bestSign > 0 ? finRight : finLeft) / L;
        const rootY = bw * 0.76;
        if (s >= pRoot && s <= pRoot + 0.36 && ayN >= rootY && ayN <= rootY + reach) {
          const u = (ayN - rootY) / (reach || 1e-4);
          const lead = pRoot + 0.265 * Math.pow(u, 1.18);
          const trail = pRoot + 0.148 + 0.132 * Math.pow(u, 1.85) - 0.022 * Math.sin(u * Math.PI);
          if (s >= lead && s <= Math.max(lead + 0.015 * (1 - 0.5 * u), trail)) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.46 + 0.20 * lightDir - 0.10 * u, 0.16, 0.84);
            return out;
          }
        }
      }

      // 4. 腹鳍
      if (kind === "hammerhead" || kind === "tiger" || kind === "thresher") {
        const pr = kind === "thresher" ? 0.37 : 0.55;
        const ps = kind === "thresher" ? 0.055 : 0.080;
        if (s >= pr && s <= pr + 0.17 && ayN >= bw * 0.60 && ayN <= bw * 0.68 + ps) {
          const u = clamp((ayN - bw * 0.64) / ps, 0, 1);
          const lead = pr + 0.108 * Math.pow(u, 1.15);
          const trail = pr + 0.078 + 0.040 * Math.pow(u, 1.6);
          if (s >= lead && s <= Math.max(lead + 0.011, trail)) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.38 + 0.16 * lightDir, 0.15, 0.76);
            return out;
          }
        }
      }

      // 5. 锐利分叉尾鳍 / 宽大水平鲸尾（严格 s <= 0.995 且 ~behind，绝无圆圈尾）
      if (kind === "humpback" || kind === "abyssal") {
        const tipR = kind === "abyssal" ? 0.155 : 0.175;
        if (s >= 0.84 && s <= 0.995 && ayN <= tipR + 0.005) {
          if (inTailLobe(s, ayN, 0.990, tipR, 0.855, 0.945) && !(ayN < 0.012 && s > 0.945)) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.54 + 0.22 * lightDir, 0.20, 0.88);
            return out;
          }
        }
      } else if (kind === "hammerhead" || kind === "tiger" || kind === "smallfish") {
        if (s >= 0.80 && s <= 0.995 && ayN <= 0.185) {
          const hit = kind === "smallfish"
            ? (inTailLobe(s, vN, 0.985, 0.175, 0.81, 0.92) || inTailLobe(s, -vN, 0.985, 0.175, 0.81, 0.92))
            : (inTailLobe(s, -vN, 0.990, 0.165, 0.81, 0.915) || inTailLobe(s, vN, 0.970, 0.120, 0.83, 0.920));
          if (hit) {
            out.ins = true; out.flag = 2; out.shade = clamp(0.48 + 0.20 * lightDir, 0.16, 0.86);
            return out;
          }
        }
      }
      return out;
    }

    _drawCreature(ctx, c) {
      const cw = this.cw, ch = this.ch, cols = this.cols, rows = this.rows;
      const L = c.length, invL = 1 / L;
      const spine = this._renderSpine;
      const arc = this._renderArc;
      const ampK = c.kind === "turtle" ? 0.008 : (c.kind === "abyssal" ? 0.018 : (c.kind === "humpback" ? 0.025 : (c.kind === "manta" ? 0.020 : 0.054)));

      let minY = 1e9, maxY = -1e9;
      for (let k = 0; k < SHARK_NODES; k++) {
        const sK = k / (SHARK_NODES - 1);
        const aK = Math.max(0, k - 1), bK = Math.min(SHARK_NODES - 1, k + 1);
        let tx = c.nodes[aK * 2] - c.nodes[bK * 2];
        let ty = c.nodes[aK * 2 + 1] - c.nodes[bK * 2 + 1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl; ty /= tl;
        const off = L * ampK * (0.06 + 0.94 * Math.pow(sK, 1.75)) * Math.sin(c.phase - sK * 5.0);
        const sx = c.nodes[k * 2] - ty * off;
        const sy = c.nodes[k * 2 + 1] + tx * off;
        spine[k * 2] = sx;
        spine[k * 2 + 1] = sy;
        if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
      }

      arc[0] = 0;
      const axA = this._segAx, ayA = this._segAy, sxA = this._segSx, syA = this._segSy;
      const invL2A = this._segInvLen2, lenA = this._segLen, invLenA = this._segInvLen;
      const midXA = this._segMidX, midYA = this._segMidY, halfLA = this._segHalfLen;
      for (let k = 0; k < SHARK_NODES - 1; k++) {
        const ax = spine[k * 2], ay = spine[k * 2 + 1];
        const sx = spine[(k + 1) * 2] - ax, sy = spine[(k + 1) * 2 + 1] - ay;
        const len2 = sx * sx + sy * sy + 1e-6;
        const slen = Math.sqrt(len2);
        axA[k] = ax; ayA[k] = ay;
        sxA[k] = sx; syA[k] = sy;
        invL2A[k] = 1 / len2;
        lenA[k] = slen;
        invLenA[k] = 1 / slen;
        midXA[k] = ax + sx * 0.5;
        midYA[k] = ay + sy * 0.5;
        halfLA[k] = slen * 0.5;
        arc[k + 1] = arc[k] + slen;
      }
      const arcTotal = arc[SHARK_NODES - 1] || 1;
      const invArcTotal = 1 / arcTotal;

      const bank = clamp(c.turn * 0.48, -0.32, 0.32);
      const flex = 1 + 0.05 * Math.sin(c.phase * 0.5);
      const reachBase = c.kind === "turtle" ? 0.33 : (c.kind === "abyssal" ? 0.18 : (c.kind === "humpback" ? 0.25 : (c.kind === "smallfish" ? 0.16 : 0.215)));
      const finRight = L * reachBase * flex * (1 - bank);
      const finLeft = L * reachBase * flex * (1 + bank);
      const finMaxN = Math.max(finLeft, finRight) * invL;
      const mantaScale = c.kind === "manta" ? (1 + 0.10 * Math.sin(c.phase)) : 1.0;
      const turtleRow = c.kind === "turtle" ? (0.068 * Math.sin(c.phase)) : 0;

      const cellDiag = Math.hypot(cw, ch) * 0.56;
      const safeRad = Math.hypot(cw, ch) * 0.44;
      const sPad = safeRad * invArcTotal * 1.5;
      const pad = L * (c.kind === "manta" || c.kind === "turtle" ? 0.56 : 0.36) + cellDiag;
      const r0 = Math.max(0, Math.floor((minY - pad) / ch));
      const r1 = Math.min(rows - 1, Math.floor((maxY + pad) / ch));
      if (r0 > r1) return;

      // 基于 20 节点生成行级紧致扫描区间，斜向巨鲸/鲨鱼直接跳过 65%+ 空白包围盒！
      const rowMinC = this._rowMinC, rowMaxC = this._rowMaxC;
      const maxColLim = cols - 1;
      for (let r = r0; r <= r1; r++) { rowMinC[r] = cols; rowMaxC[r] = -1; }
      for (let k = 0; k < SHARK_NODES; k++) {
        const sK = k / (SHARK_NODES - 1);
        let rN = halfWidthFast(sK, c.kind) * (c.kind === "manta" ? mantaScale : 1.0) + 0.04;
        if (c.kind === "hammerhead" && sK <= 0.18) rN = Math.max(rN, 0.18);
        else if (c.kind === "turtle") {
          if (sK >= 0.12 && sK <= 0.72) rN = Math.max(rN, 0.265 * 0.72 + finMaxN + 0.04);
          else if (sK >= 0.68) rN = Math.max(rN, 0.265 * 0.68 + 0.17);
        } else if (c.kind !== "manta") {
          if (sK >= 0.12 && sK <= 0.66) rN = Math.max(rN, rN + finMaxN);
          else if (sK >= 0.76) rN = Math.max(rN, 0.21);
        }
        const reach = rN * L + cellDiag;
        const px = spine[k * 2], py = spine[k * 2 + 1];
        const nr0 = Math.max(r0, Math.floor((py - reach) / ch));
        const nr1 = Math.min(r1, Math.floor((py + reach) / ch));
        const nc0 = Math.max(0, Math.floor((px - reach) / cw));
        const nc1 = Math.min(maxColLim, Math.floor((px + reach) / cw));
        for (let r = nr0; r <= nr1; r++) {
          if (nc0 < rowMinC[r]) rowMinC[r] = nc0;
          if (nc1 > rowMaxC[r]) rowMaxC[r] = nc1;
        }
      }

      const pal = this.palette;
      const cellPalette = c.kind === "turtle" ? pal.turtleCells : (c.kind === "abyssal" ? pal.abyssCells : (c.kind === "humpback" ? pal.whaleCells : pal.cells));
      const tileBuckets = this._tileBuckets;
      for (let b = 0; b < 6; b++) tileBuckets[b].length = 0;
      const gCols = this._gCols, gMap = this._gMap, gLists = this._gLists;
      for (let gi = 0; gi < gCols.length; gi++) gLists[gi].length = 0;
      const pushGlyph = (colStr, chStr, gx, gy) => {
        let idx = gMap[colStr];
        if (idx === undefined) { idx = gCols.length; gMap[colStr] = idx; gCols.push(colStr); gLists.push([]); }
        gLists[idx].push(chStr, gx, gy);
      };

      const kind = c.kind;
      const invCw9 = 1 / (cw * 0.9);
      const t16 = this.time * 1.6;
      const cid17 = c.id * 17, cid31 = c.id * 31;

      for (let r = r0; r <= r1; r++) {
        const c0 = rowMinC[r], c1 = rowMaxC[r];
        if (c0 > c1) continue;
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;

          const h0 = this._samplePoint(cx0, cy0, arc, invArcTotal, invL, L, kind, finLeft, finRight, mantaScale, turtleRow);
          if (!h0.ins) {
            if (h0.outEnds) {
              if (h0.dist > safeRad * 1.25) continue;
            } else {
              const hs = h0.s;
              const sProbe = hs < 0.12 ? Math.min(0.12, hs + sPad) : hs;
              let envN = halfWidthFast(sProbe, kind) * (kind === "manta" ? mantaScale : 1.0);
              if (kind === "hammerhead" && hs - sPad <= 0.14) envN = Math.max(envN, 0.165);
              else if (kind === "turtle") {
                if (hs + sPad >= 0.15 && hs - sPad <= 0.69) envN = Math.max(envN, 0.265 * 0.72 + finMaxN);
                if (hs + sPad >= 0.71 && hs - sPad <= 0.97) envN = Math.max(envN, 0.265 * 0.68 + 0.150);
              } else if (kind !== "manta") {
                if (hs + sPad >= 0.13 && hs - sPad <= 0.65) envN = Math.max(envN, envN * 0.76 + finMaxN + 0.015);
                if (hs + sPad >= 0.36 && hs - sPad <= 0.73) envN = Math.max(envN, envN * 0.68 + 0.085);
                if (hs + sPad >= 0.79) envN = Math.max(envN, 0.190);
              }
              if (h0.dist > envN * L + safeRad * 1.40) continue;
            }
          }

          let hits = 0, shadeSum = 0, centerHit = h0.ins;
          let cFlag = h0.ins ? h0.flag : 0, anyFlag = cFlag;
          let cS = h0.s, cV = h0.v;

          if (h0.ins) { hits = 1; shadeSum = h0.shade; }
          for (let si = 1; si < 5; si++) {
            const h = this._samplePoint(
              x0 + SUBSAMPLES[si * 2] * cw,
              y0 + SUBSAMPLES[si * 2 + 1] * ch,
              arc, invArcTotal, invL, L, kind, finLeft, finRight, mantaScale, turtleRow
            );
            if (h.ins) {
              hits++;
              shadeSum += h.shade;
              if (anyFlag === 0) anyFlag = h.flag;
            }
          }
          if (hits === 0) continue;

          const cov = hits * 0.2;
          const avgSh = shadeSum / hits;
          const flg = centerHit ? cFlag : anyFlag;
          const su = Math.round(cS * 44), sv = Math.round(cV * invCw9);
          const hv = hash3(su, sv, cid17);
          const hChar = Math.floor(hv * 256);

          if (!centerHit || cov < 0.60) {
            const chStr = cov >= 0.40 ? EDGE_HEAVY[hChar & 1] : EDGE_LIGHT[hChar % 3];
            pushGlyph(cov >= 0.40 ? pal.edgeHi : pal.edgeLo, chStr, cx0, cy0 + 1);
            continue;
          }

          // 无缝贴合实心单元块（彻底消灭 1px 暗缝网格，同时保持清晰代码块层次！）
          const bucket = clamp(Math.floor(avgSh * 5.99), 0, 5);
          tileBuckets[bucket].push(x0 - 0.25, y0 - 0.25);

          let chStr = ":";
          let gCol = pal.skinLo;
          if (flg === 4) { chStr = "o"; gCol = pal.eye; }
          else if (flg === 3) { chStr = RIDGE_GLYPHS[hChar % 3]; gCol = pal.ridge; }
          else if (flg === 5) { chStr = ":"; gCol = pal.gill; }
          else if (flg === 6) { chStr = WHALE_SPOTS[hChar % 3]; gCol = pal.gold; }
          else if (flg === 7) { chStr = MARK_GLYPHS[hChar % 3]; gCol = pal.mark; }
          else {
            chStr = flg === 2
              ? FIN_GLYPHS[clamp(Math.floor((1 - avgSh) * FIN_GLYPHS.length), 0, FIN_GLYPHS.length - 1)]
              : SKIN_RAMP[clamp(Math.floor(avgSh * SKIN_RAMP.length), 0, SKIN_RAMP.length - 1)];
            const roll = hash3(su * 3 + 7, sv * 5 + 11, cid31 + Math.floor(t16 + hv * 6));
            if (kind === "abyssal") {
              gCol = avgSh > 0.55 ? pal.abyssGlyphHi : pal.abyssGlyphLo;
            } else if (roll < 0.018) gCol = pal.vermilion;
            else if (roll < 0.055) gCol = pal.gold;
            else if (roll < 0.100) gCol = pal.cyan;
            else if (roll < 0.130) gCol = pal.basil;
            else if (roll < 0.200) gCol = pal.fleck;
            else gCol = flg === 2 ? pal.fin : (avgSh > 0.56 ? pal.skinHi : pal.skinLo);
          }
          pushGlyph(gCol, chStr, cx0, cy0 + 1);
        }
      }

      ctx.save();
      ctx.globalAlpha = c.opacity;
      const tw = cw + 0.5, th = ch + 0.5;
      for (let b = 0; b < 6; b++) {
        const arr = tileBuckets[b];
        if (!arr.length) continue;
        ctx.fillStyle = cellPalette[b];
        for (let i = 0; i < arr.length; i += 2) ctx.fillRect(arr[i], arr[i + 1], tw, th);
      }
      for (let gi = 0; gi < gCols.length; gi++) {
        const arr = gLists[gi];
        if (!arr.length) continue;
        ctx.fillStyle = gCols[gi];
        for (let i = 0; i < arr.length; i += 3) ctx.fillText(arr[i], arr[i + 1], arr[i + 2]);
      }
      ctx.restore();
    }

    _renderScene(ctx) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch;
      const pal = this.palette;
      if (this._themeDirty) this._rebuildThemeAssets();
      if (this._bgDirty) this._rebuildBgCaches();

      // 1. 预烘焙双态深海中心呼吸渐变（0 每帧 createRadialGradient！）
      const breath = 0.5 + 0.5 * Math.sin(this.time * 0.70);
      if (this._bgCanvasLo && this._bgCanvasHi) {
        ctx.globalAlpha = 1;
        ctx.drawImage(this._bgCanvasLo, 0, 0, W, H);
        if (breath > 0.004) {
          ctx.globalAlpha = breath;
          ctx.drawImage(this._bgCanvasHi, 0, 0, W, H);
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.fillStyle = pal.bgStop100;
        ctx.fillRect(0, 0, W, H);
      }

      // 1.5 随生物与鱼群游动呼吸变化的柔和生物水光（复写共享精灵图集于 256×144 柔光缓冲合图，0 渐变创建！）
      if (this.opts.showGlow !== false && this._glowSlots) {
        const slots = this._glowSlots;
        const drawGlowsTo = (gctx) => {
          for (let i = 0; i < this.creatures.length; i++) {
            const c = this.creatures[i];
            if (!this._isCreatureVisible(c) || c.cooldown > 0) continue;
            const mx = c.nodes[12], my = c.nodes[13];
            const pulse = 0.5 + 0.5 * Math.sin(this.time * (c.kind === "abyssal" ? 0.55 : 0.95) + c.id * 1.3);
            let rad = c.length * 0.52, spr = slots.other, alpha = 0.048 + 0.022 * pulse;
            if (c.kind === "abyssal") {
              rad = c.length * 0.60; spr = slots.abyss; alpha = 0.105 + 0.038 * pulse;
            } else if (c.kind === "humpback") {
              rad = c.length * 0.58; spr = slots.hump; alpha = 0.095 + 0.038 * pulse;
            } else if (c.kind === "turtle") {
              rad = c.length * 0.80; spr = slots.turtle; alpha = 0.088 + 0.030 * pulse;
            }
            if (!spr || mx + rad < 0 || mx - rad > W || my + rad < 0 || my - rad > H) continue;
            gctx.globalAlpha = alpha;
            gctx.drawImage(spr.canvas, spr.sx, spr.sy, spr.sw, spr.sh, mx - rad, my - rad, rad * 2, rad * 2);
          }

          const sxArr = [0, 0, 0, 0, 0], syArr = [0, 0, 0, 0, 0], saArr = [0, 0, 0, 0, 0], scArr = [0, 0, 0, 0, 0];
          for (let i = 0; i < this.fish.length; i++) {
            const f = this.fish[i];
            sxArr[f.sp] += f.x; syArr[f.sp] += f.y; saArr[f.sp] += f.alarm; scArr[f.sp]++;
          }
          for (let k = 0; k < 5; k++) {
            if (scArr[k] < 4) continue;
            const fx = sxArr[k] / scArr[k], fy = syArr[k] / scArr[k];
            const avgA = saArr[k] / scArr[k];
            const rad = 95 + avgA * 80;
            const alpha = clamp(0.028 + 0.075 * avgA + 0.015 * Math.sin(this.time * 1.2 + k), 0.005, 0.35);
            const spr = k === 1 ? slots.fishB : slots.fishA;
            if (!spr) continue;
            gctx.globalAlpha = alpha;
            gctx.drawImage(spr.canvas, spr.sx, spr.sy, spr.sw, spr.sh, fx - rad, fy - rad, rad * 2, rad * 2);
          }

          if (this.opts.showRibbon !== false && this.ribbonFish.length > 0 && this.ribbonLead && this.ribbonLead.cooldown <= 0) {
            const anchors = [0.16, 0.48, 0.78];
            const pt = { x: 0, y: 0, tx: 1, ty: 0 };
            for (let aIdx = 0; aIdx < anchors.length; aIdx++) {
              this._sampleRibbonAt(anchors[aIdx], pt);
              const rad = 125;
              const alpha = clamp(0.042 + 0.018 * Math.sin(this.time * 1.15 - aIdx * 1.4), 0.005, 0.25);
              const spr = aIdx === 1 ? slots.fishB : slots.fishA;
              if (!spr) continue;
              gctx.globalAlpha = alpha;
              gctx.drawImage(spr.canvas, spr.sx, spr.sy, spr.sw, spr.sh, pt.x - rad, pt.y - rad, rad * 2, rad * 2);
            }
          }
        };

        if (this._glowBuf && this._glowBufCtx) {
          const gb = this._glowBuf, gctx = this._glowBufCtx;
          gctx.setTransform(1, 0, 0, 1, 0, 0);
          gctx.globalCompositeOperation = "source-over";
          gctx.clearRect(0, 0, gb.width, gb.height);
          gctx.setTransform(gb.width / W, 0, 0, gb.height / H, 0, 0);
          gctx.globalCompositeOperation = "lighter";
          drawGlowsTo(gctx);
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 1;
          ctx.drawImage(gb, 0, 0, W, H);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          drawGlowsTo(ctx);
          ctx.restore();
        }
      }

      // 细微静止单元格网格（默认关闭，用户主动开启 showGrid 时正常呈现）
      if (this.opts.showGrid === true) {
        ctx.strokeStyle = pal.grid;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (let x = 0; x <= W; x += cw * 3) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
        for (let y = 0; y <= H; y += ch * 3) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
        ctx.stroke();
      }

      ctx.font = `600 ${Math.round(cw * 1.15)}px Consolas, "Cascadia Mono", "SF Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // 2. 最底层极浅超巨大深渊蓝鲸（缓缓游过）
      for (const c of this.creatures) {
        if (c.layer === 0 && this._isCreatureVisible(c) && c.cooldown <= 0) this._drawCreature(ctx, c);
      }

      // 3. 扩散尾迹微点（energyRowMax 空行跳过 + _wakeLUT 零字符串拼接！）
      const cols = this.cols, rows = this.rows;
      const en = this.energy, rMaxArr = this.energyRowMax, wLut = this._wakeLUT;
      let curWakeFill = "";
      for (let r = 0; r < rows; r++) {
        if (rMaxArr[r] < 0.16) continue;
        const rowOff = r * cols;
        const py = r * ch + ch * 0.64 - 1;
        for (let col = 0; col < cols; col++) {
          const e = en[rowOff + col];
          if (e < 0.16) continue;
          const a = Math.min(0.65, (e - 0.16) * 0.9);
          const colStr = wLut[clamp(Math.round(a * 63), 0, 63)];
          if (curWakeFill !== colStr) { ctx.fillStyle = colStr; curWakeFill = colStr; }
          const sz = e > 0.45 ? 3 : 2;
          ctx.fillRect(col * cw + cw * 0.66 - 1, py, sz, sz);
        }
      }

      // 4. 巨型座头鲸（远中层）
      for (const c of this.creatures) {
        if (c.layer === 1 && this._isCreatureVisible(c) && c.cooldown <= 0) this._drawCreature(ctx, c);
      }

      // 5. 逐条独立变色闪烁的 360° 流线 '-' 代码鱼群（50 档 LUT 分桶合批 stroke，0 字符串分配！）
      const buckets = this._fishBuckets;
      for (let bi = 0; bi < 50; bi++) buckets[bi].length = 0;
      const fLut = this._fishLUT;
      const t13 = this.time * 1.3;
      for (let i = 0; i < this.fish.length; i++) {
        const f = this.fish[i];
        if (f.x < -20 || f.x > W + 20 || f.y < -20 || f.y > H + 20) continue;
        const glint = clamp(Math.abs(f.turn || 0) / 2.4, 0, 1);
        const br = 0.5 + 0.5 * Math.sin(t13 + f.depthPhase);
        const v = 0.18 + 0.36 * ((f.depth - 0.40) / 0.60) + 0.16 * br + 0.40 * (glint > f.alarm ? glint : f.alarm);
        const aIdx = clamp(Math.floor(v * 4.99), 0, 4);
        const flashBit = (glint > 0.42 || f.alarm > 0.42) ? 1 : 0;
        const bIdx = (f.cIdx * 5 + (Number.isFinite(aIdx) ? aIdx : 2)) * 2 + flashBit;
        const spd = Math.hypot(f.vx, f.vy) || 1;
        const hl = 3.4 * (f.hlScale || 1.0);
        const dx = (f.vx / spd) * hl, dy = (f.vy / spd) * hl;
        buckets[bIdx].push(f.x - dx, f.y - dy, f.x + dx, f.y + dy);
      }
      ctx.lineWidth = 1.65;
      ctx.lineCap = "round";
      for (let bi = 0; bi < 50; bi++) {
        const arr = buckets[bi];
        if (!arr.length) continue;
        ctx.strokeStyle = fLut[bi];
        ctx.beginPath();
        for (let j = 0; j < arr.length; j += 4) {
          ctx.moveTo(arr[j], arr[j + 1]);
          ctx.lineTo(arr[j + 2], arr[j + 3]);
        }
        ctx.stroke();
      }

      // 5.5 巨型长串代码鱼群（50 档 LUT 分桶合批 stroke，自带头尾光波！）
      if (this.opts.showRibbon !== false && this.ribbonFish.length > 0 && (!this.ribbonLead || this.ribbonLead.cooldown <= 0)) {
        for (let bi = 0; bi < 50; bi++) buckets[bi].length = 0;
        const rLut = this._ribbonLUT;
        const t20 = this.time * 2.0;
        for (let i = 0; i < this.ribbonFish.length; i++) {
          const f = this.ribbonFish[i];
          if (f.x < -28 || f.x > W + 28 || f.y < -28 || f.y > H + 28) continue;
          const glint = clamp(Math.abs(f.turn || 0) / 2.2, 0, 1);
          const wave = 0.5 + 0.5 * Math.sin(t20 - f.rank * 9.0 + f.depthPhase * 0.25);
          const v = 0.28 + 0.28 * ((f.depth - 0.50) / 0.50) + 0.22 * wave + 0.36 * (glint > f.alarm ? glint : f.alarm);
          const aIdx = clamp(Math.floor(v * 4.99), 0, 4);
          const flashBit = (glint > 0.38 || f.alarm > 0.38 || wave > 0.90) ? 1 : 0;
          const bIdx = (f.cIdx * 5 + (Number.isFinite(aIdx) ? aIdx : 3)) * 2 + flashBit;
          const spd = Math.hypot(f.vx, f.vy) || 1;
          const hl = 6.0 * (f.hlScale || 1.0) * (1.14 - 0.26 * f.rank);
          const dx = (f.vx / spd) * hl, dy = (f.vy / spd) * hl;
          buckets[bIdx].push(f.x - dx, f.y - dy, f.x + dx, f.y + dy);
        }
        ctx.lineWidth = 2.25;
        ctx.lineCap = "round";
        for (let bi = 0; bi < 50; bi++) {
          const arr = buckets[bi];
          if (!arr.length) continue;
          ctx.strokeStyle = rLut[bi];
          ctx.beginPath();
          for (let j = 0; j < arr.length; j += 4) {
            ctx.moveTo(arr[j], arr[j + 1]);
            ctx.lineTo(arr[j + 2], arr[j + 3]);
          }
          ctx.stroke();
        }
      }

      // 6. 中大型鲨鱼、海龟、蝠鲼与灵巧小鱼（前层）
      for (let layer = 2; layer <= 3; layer++) {
        for (const c of this.creatures) {
          if (c.layer === layer && this._isCreatureVisible(c) && c.cooldown <= 0) this._drawCreature(ctx, c);
        }
      }
    }

    render() {
      const ctx = this.ctx;
      const W = this.width, H = this.height;
      const pal = this.palette;

      if (!this.opts.copyBlur || !this._bufCtx || !this._bufCanvas) {
        this._renderScene(ctx);
        return;
      }

      // 「拷贝两万遍」渐进式三层级柔焦管线（直绘硬件加速主画布 + 缓存暗角渐变 + 偏移外扩防露边 + 无扫描线，稳态 0 渐变创建！）
      const k = clamp(this.opts.blurLevel != null ? this.opts.blurLevel : 0.55, 0.20, 1.00);
      const bw = this._bufCanvas.width, bh = this._bufCanvas.height;
      this._bufCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      this._renderScene(this._bufCtx);

      if (this._blurCtx && this._blurCanvas) {
        this._blurCtx.imageSmoothingEnabled = true;
        this._blurCtx.drawImage(this._bufCanvas, 0, 0, this._blurCanvas.width, this._blurCanvas.height);
      }
      if (this._blur2Ctx && this._blur2Canvas && this._blurCanvas) {
        this._blur2Ctx.imageSmoothingEnabled = true;
        this._blur2Ctx.drawImage(this._blurCanvas, 0, 0, this._blur2Canvas.width, this._blur2Canvas.height);
      }

      const crushKey = `${this.opts.theme}|${k.toFixed(3)}|${W}x${H}`;
      if (this._crushDirty || this._crushCacheKey !== crushKey) {
        this._rebuildCrushCache(k);
        this._crushCacheKey = crushKey;
      }

      const mix1 = clamp((k - 0.10) * 0.85, 0.08, 0.72);
      const mix2 = clamp((k - 0.42) * 0.90, 0.0, 0.52);
      const gx = 1.0 + 2.4 * k;
      const gy = 0.25 + 0.65 * k;
      const padX = Math.ceil(gx) + 1;
      const padY = Math.ceil(gy) + 1;
      const glowA = 0.16 + 0.14 * k;

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = 1.0;
      ctx.drawImage(this._bufCanvas, 0, 0, W, H);

      if (this._blurCanvas) {
        ctx.globalAlpha = mix1;
        ctx.drawImage(this._blurCanvas, 0, 0, W, H);
      }
      if (this._blur2Canvas && mix2 > 0.01) {
        ctx.globalAlpha = mix2;
        ctx.drawImage(this._blur2Canvas, 0, 0, W, H);
      }

      // 固定像素多代拷贝轻微重影 + 磷光微溢（四边外扩 padX/padY 绝不露黑边！）
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.13;
      ctx.drawImage(this._bufCanvas, gx - padX, gy - padY, W + padX * 2, H + padY * 2);
      ctx.globalAlpha = 0.08;
      ctx.drawImage(this._bufCanvas, -gx * 0.82 - padX, -gy - padY, W + padX * 2, H + padY * 2);
      if (this._blurCanvas) {
        ctx.globalAlpha = glowA;
        ctx.drawImage(this._blurCanvas, 0, 0, W, H);
      }

      // 缓存径向黑角压深（稳态 0 次 createRadialGradient！）
      if (this._crushGrad) {
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = 1;
        ctx.fillStyle = this._crushGrad;
        ctx.fillRect(0, 0, W, H);
      }

      // 极淡无周期胶片微粒（彻底去除 3px 水平扫描线黑条！）
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      if (this._grainPattern) {
        ctx.fillStyle = this._grainPattern;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }

    _renderIfPaused() {
      if (this.paused && !this.disposed && this.creatures && this.creatures.length) {
        this.render();
      }
    }

    _loop = (ts) => {
      if (this.disposed || this.paused) {
        this.rafId = 0;
        return;
      }
      const fps = this.opts.targetFps || 60;
      if (fps > 0 && fps < 144 && this.lastRenderTs && (ts - this.lastRenderTs) < (1000 / fps - 1.5)) {
        this.rafId = requestAnimationFrame(this._loop);
        return;
      }
      this.lastRenderTs = ts;
      const rawDt = this.lastTs ? (ts - this.lastTs) / 1000 : (1 / 60);
      this.lastTs = ts;
      const dt = clamp(rawDt > 0 ? rawDt : (1 / 60), 0.001, 0.05);
      try {
        this.time += dt;
        this._stepCreatures(dt);
        this._stepFish(dt);
        this.render();
      } catch (err) {
        if (typeof console !== "undefined" && console.error) console.error("[AsciiOcean]", err);
      }
      if (!this.disposed && !this.paused) {
        this.rafId = requestAnimationFrame(this._loop);
      } else {
        this.rafId = 0;
      }
    };

    step(dt) {
      const safeDt = clamp(dt || (1 / 60), 0.001, 0.05);
      this.time += safeDt;
      this._stepCreatures(safeDt);
      this._stepFish(safeDt);
    }

    start() {
      if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") {
        this.lastTs = 0;
        this.lastRenderTs = 0;
        this.rafId = requestAnimationFrame(this._loop);
      }
    }

    setPaused(flag) {
      const next = Boolean(flag);
      if (this.paused === next) return this.paused;
      this.paused = next;
      if (next) {
        if (this.rafId && typeof cancelAnimationFrame !== "undefined") {
          cancelAnimationFrame(this.rafId);
          this.rafId = 0;
        }
      } else {
        this.lastTs = 0;
        this.lastRenderTs = 0;
        this.start();
      }
      return this.paused;
    }

    togglePause() { return this.setPaused(!this.paused); }
    setTargetFps(fps) { this.opts.targetFps = clamp(Number(fps) || 60, 10, 144); }
    setTheme(name) {
      if (THEMES[name]) {
        this.opts.theme = name;
        this.palette = THEMES[name];
        this._themeDirty = true;
        this._bgDirty = true;
        this._crushDirty = true;
        this._renderIfPaused();
      }
    }
    setSpeedScale(v) { this.opts.speedScale = clamp(Number(v) || 1.0, 0.2, 2.5); }
    setShowAbyssal(flag) {
      this.opts.showAbyssal = Boolean(flag);
      this.visibleKinds.abyssal = Boolean(flag);
      this._renderIfPaused();
    }
    setCreatureVisible(kind, flag) {
      this.visibleKinds[kind] = Boolean(flag);
      if (kind === "abyssal") this.opts.showAbyssal = Boolean(flag);
      this._renderIfPaused();
    }
    setAbyssalOpacity(v) {
      const op = clamp(Number(v) || 0.22, 0.05, 0.60);
      this.opts.abyssalOpacity = op;
      for (const c of this.creatures) {
        if (c.kind === "abyssal") c.opacity = op;
      }
      this._renderIfPaused();
    }
    setFishCount(n) {
      const target = clamp(Math.round(Number(n) || 0), 0, 500);
      this.opts.fishCount = target;
      if (target < this.fish.length) {
        this.fish.length = target;
      } else if (target > this.fish.length) {
        this._spawnFishBatch(target - this.fish.length);
      }
      this._renderIfPaused();
    }
    setShowRibbon(flag) {
      this.opts.showRibbon = Boolean(flag);
      if (this.opts.showRibbon && (!this.ribbonLead || this.ribbonFish.length === 0)) {
        this._initRibbon();
      }
      this._renderIfPaused();
    }
    setRibbonCount(n) {
      const target = clamp(Math.round(Number(n) || 0), 0, 280);
      this.opts.ribbonCount = target;
      if (!this.ribbonLead) this._initRibbon();
      if (target < this.ribbonFish.length) {
        this.ribbonFish.length = target;
      } else if (target > this.ribbonFish.length) {
        const startLen = this.ribbonFish.length;
        for (let i = startLen; i < target; i++) {
          this.ribbonFish.push(this._makeRibbonFish((i + 0.5) / Math.max(1, target)));
        }
      }
      this._rebalanceRibbonRanks();
      this._renderIfPaused();
    }
    setFishSpacing(v) {
      this.opts.fishSpacing = clamp(Number(v) || 1.15, 0.55, 2.20);
      this._renderIfPaused();
    }
    setFishSpread(v) {
      this.opts.fishSpread = clamp(Number(v), 0.0, 1.0);
      if (!Number.isFinite(this.opts.fishSpread)) this.opts.fishSpread = 0.60;
      this._renderIfPaused();
    }
    setCreatureSpacing(v) {
      this.opts.creatureSpacing = clamp(Number(v) || 1.15, 0.55, 2.0);
      this._renderIfPaused();
    }
    setCopyBlur(flag) {
      const next = Boolean(flag);
      const changed = this.opts.copyBlur !== next;
      this.opts.copyBlur = next;
      if (changed && this.canvas && this.ctx && this.width && this.height) {
        const dpr = next ? 1 : Math.min(2, this.opts.dpr || 1);
        this.canvas.width = Math.round(this.width * dpr);
        this.canvas.height = Math.round(this.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      this._renderIfPaused();
    }
    toggleCopyBlur() { this.setCopyBlur(!this.opts.copyBlur); return this.opts.copyBlur; }
    setBlurLevel(v) { this.opts.blurLevel = clamp(Number(v) || 0.55, 0.20, 1.00); this._crushDirty = true; this._renderIfPaused(); }
    setPointerEnabled(flag) {
      this.opts.pointer = Boolean(flag);
      if (!this.opts.pointer) this.pointer.active = false;
    }
    setClearCentre(flag) { this.opts.clearCentre = Boolean(flag); }
    setShowGlow(flag) { this.opts.showGlow = Boolean(flag); this._renderIfPaused(); }
    setShowGrid(flag) { this.opts.showGrid = Boolean(flag); this._renderIfPaused(); }
    setBrightness(v) {
      const b = clamp(Number(v) || 1.0, 0.4, 1.6);
      this.opts.brightness = b;
      if (this.canvas && this.canvas.style) {
        this.canvas.style.filter = Math.abs(b - 1.0) < 0.005 ? "" : ("brightness(" + b.toFixed(2) + ")");
      }
      this._renderIfPaused();
    }
    setPointer(x, y, active = true) {
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.active = Boolean(active);
    }

    _bindEvents() {
      if (typeof window === "undefined") return;
      this._onMove = (e) => {
        if (!this.opts.pointer) { this.pointer.active = false; return; }
        const r = this.canvas.getBoundingClientRect();
        this.pointer.x = e.clientX - r.left;
        this.pointer.y = e.clientY - r.top;
        this.pointer.active = (this.pointer.x >= 0 && this.pointer.y >= 0 && this.pointer.x <= r.width && this.pointer.y <= r.height);
      };
      this._onLeave = () => { this.pointer.active = false; };
      this._onResize = () => { this.resize(); };
      window.addEventListener("pointermove", this._onMove);
      window.addEventListener("mousemove", this._onMove);
      window.addEventListener("pointerleave", this._onLeave);
      window.addEventListener("resize", this._onResize);
    }

    destroy() {
      this.disposed = true;
      if (this.rafId && typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(this.rafId);
      if (typeof window !== "undefined" && this._onMove) {
        window.removeEventListener("pointermove", this._onMove);
        window.removeEventListener("mousemove", this._onMove);
        window.removeEventListener("pointerleave", this._onLeave);
        window.removeEventListener("resize", this._onResize);
      }
      const offList = [
        "_bufCanvas", "_blurCanvas", "_blur2Canvas",
        "_grainCanvas", "_bgCanvasLo", "_bgCanvasHi", "_glowAtlas", "_glowBuf",
      ];
      for (let i = 0; i < offList.length; i++) {
        const k = offList[i];
        if (this[k]) { this[k].width = 0; this[k].height = 0; this[k] = null; }
      }
      this._bufCtx = null; this._blurCtx = null; this._blur2Ctx = null;
      this._glowAtlasCtx = null; this._glowBufCtx = null; this._glowSlots = null;
      this._crushGrad = null; this._grainPattern = null;
    }
    dispose() { this.destroy(); }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { AsciiOceanEngine, CREATURE_SPECS, FISH_SPECIES, PALETTE, THEMES };
  }
  globalScope.AsciiOceanEngine = AsciiOceanEngine;
})(typeof window !== "undefined" ? window : globalThis);
