/**
 * ASCII Wheat Sunset & Day-Night Cycle Engine — 16 · 昼夜麦浪（三档大小麦块 + 中央竖直日月与清雅夜星）
 * -----------------------------------------------------------------------------------------
 * 100% Original 2D ASCII dynamic wheat-field wallpaper (zero humans, zero insects, zero deps).
 * - Multi-layered 3D wheat clumps rooted across 11 true-perspective rolling hill depths:
 *   mixed 3-tier code blocks (small 0.62x-0.72x fine awns/fill grains, medium 1.0x body,
 *   large 1.30x-1.46x plump grain cores) with rich per-seed randomness and dense lush fullness.
 * - Serene 180-second centered vertical Day-Night celestial cycle (no east-west arc):
 *   full circular live-code Sun and full circular live-code Moon rise and set strictly
 *   along the screen center behind the horizon ridge, strictly alternating so Sun and Moon
 *   NEVER appear together; once Sun has set and Moon rises, a refined sparse scatter of
 *   twinkling night stars (24-34) emerges cleanly across the upper night sky.
 * - Deterministic 99-seed library (Mulberry32), 7 terrain archetypes, contrasting accent sparks
 *   (0..2.5), responsive 50%-150% blockScale, and 10%-160% myopia blur + patina pipeline.
 */

(function (globalScope) {
  "use strict";

  const CYCLE_DURATION = 180.0; // 180 秒（3 分钟）一轮舒缓从容的中央竖直日月轮换（100% 速度）

  const THEMES = {
    golden_harvest: {
      daySkyTop: [18, 52, 92],     daySkyHor: [112, 152, 168],
      goldSkyTop: [28, 36, 62],    goldSkyHor: [168, 96, 44],
      duskSkyTop: [26, 14, 30],    duskSkyHor: [148, 52, 26],
      twiSkyTop: [10, 12, 32],     twiSkyHor: [42, 30, 62],
      nightSkyTop: [4, 8, 22],     nightSkyHor: [14, 26, 52],
      dawnSkyTop: [24, 16, 36],    dawnSkyHor: [158, 72, 68],

      daySoil: [24, 18, 7],        dayWheatLo: [58, 42, 12],    dayWheatMid: [158, 122, 38],  dayWheatHi: [252, 222, 114],
      duskSoil: [20, 11, 5],       duskWheatLo: [52, 26, 9],    duskWheatMid: [166, 86, 28],  duskWheatHi: [255, 196, 94],
      nightSoil: [5, 9, 18],       nightWheatLo: [12, 20, 38],  nightWheatMid: [38, 62, 102], nightWheatHi: [132, 178, 228],
      dawnSoil: [22, 13, 14],      dawnWheatLo: [56, 30, 24],   dawnWheatMid: [156, 84, 62],  dawnWheatHi: [250, 188, 138],

      sunCore: [255, 240, 172],    sunMid: [255, 192, 92],      sunEdge: [238, 114, 46],
      moonCore: [232, 244, 255],   moonMid: [168, 204, 242],    moonEdge: [92, 138, 204],
      starCore: [244, 249, 255],   starWarm: [255, 240, 206],   starHalo: [176, 214, 255],
      // 鲜明对比跳异色：[丹红朱砂, 荧光冰青, 璀璨鎏金, 烟霞紫光, 晨露纯白]
      accents: [[255, 68, 52], [48, 244, 228], [255, 232, 72], [198, 126, 255], [255, 252, 240]],
      nightAccents: [[48, 248, 228], [255, 116, 82], [216, 152, 255], [255, 228, 96], [244, 250, 255]],
      grid: "rgba(255, 212, 136, 0.016)",
      crushBase: [4, 2, -2],
    },
    rose_dusk: {
      daySkyTop: [30, 34, 68],     daySkyHor: [138, 96, 108],
      goldSkyTop: [36, 20, 44],    goldSkyHor: [176, 76, 88],
      duskSkyTop: [28, 10, 26],    duskSkyHor: [148, 42, 68],
      twiSkyTop: [14, 9, 28],      twiSkyHor: [56, 26, 58],
      nightSkyTop: [8, 6, 20],     nightSkyHor: [26, 16, 46],
      dawnSkyTop: [30, 14, 34],    dawnSkyHor: [176, 84, 104],

      daySoil: [24, 14, 14],       dayWheatLo: [64, 34, 28],    dayWheatMid: [166, 98, 76],   dayWheatHi: [254, 198, 152],
      duskSoil: [22, 9, 12],       duskWheatLo: [56, 20, 24],   duskWheatMid: [164, 66, 72],  duskWheatHi: [255, 168, 146],
      nightSoil: [8, 7, 18],       nightWheatLo: [22, 16, 38],  nightWheatMid: [66, 52, 102], nightWheatHi: [174, 152, 222],
      dawnSoil: [24, 12, 18],      dawnWheatLo: [64, 28, 36],   dawnWheatMid: [172, 82, 92],  dawnWheatHi: [255, 192, 174],

      sunCore: [255, 228, 196],    sunMid: [255, 164, 138],     sunEdge: [236, 86, 118],
      moonCore: [240, 232, 255],   moonMid: [188, 164, 236],    moonEdge: [128, 102, 188],
      starCore: [248, 242, 255],   starWarm: [255, 224, 238],   starHalo: [204, 178, 252],
      accents: [[48, 248, 222], [255, 222, 72], [255, 58, 122], [96, 196, 255], [255, 248, 252]],
      nightAccents: [[56, 246, 224], [255, 132, 178], [255, 224, 92], [186, 142, 255], [248, 244, 255]],
      grid: "rgba(255, 182, 196, 0.016)",
      crushBase: [4, -1, 2],
    },
    ink_mono: {
      // 玄墨黑白风格（替换原青色主题）：极简黑白银灰麦浪 + 纯白银日/月，0% 异色为纯粹黑白水墨，调高异色浮现朱砂/鎏金/石青点睛！
      daySkyTop: [22, 23, 26],     daySkyHor: [76, 78, 84],
      goldSkyTop: [18, 19, 22],    goldSkyHor: [64, 66, 70],
      duskSkyTop: [13, 14, 16],    duskSkyHor: [48, 50, 54],
      twiSkyTop: [8, 9, 11],       twiSkyHor: [26, 28, 32],
      nightSkyTop: [4, 4, 6],      nightSkyHor: [14, 15, 18],
      dawnSkyTop: [16, 17, 20],    dawnSkyHor: [58, 60, 66],

      daySoil: [10, 10, 11],       dayWheatLo: [30, 31, 34],    dayWheatMid: [112, 114, 120], dayWheatHi: [244, 246, 250],
      duskSoil: [8, 8, 9],         duskWheatLo: [24, 25, 28],   duskWheatMid: [94, 96, 102],  duskWheatHi: [224, 226, 232],
      nightSoil: [4, 4, 5],        nightWheatLo: [14, 15, 17],  nightWheatMid: [58, 60, 66],  nightWheatHi: [184, 188, 196],
      dawnSoil: [9, 9, 10],        dawnWheatLo: [28, 29, 32],   dawnWheatMid: [104, 106, 112], dawnWheatHi: [236, 238, 242],

      sunCore: [255, 255, 255],    sunMid: [216, 218, 224],     sunEdge: [134, 138, 146],
      moonCore: [248, 250, 255],   moonMid: [192, 196, 204],    moonEdge: [112, 116, 124],
      starCore: [250, 252, 255],   starWarm: [224, 228, 236],   starHalo: [194, 200, 212],
      accents: [[255, 68, 52], [255, 214, 68], [48, 238, 218], [186, 132, 255], [110, 204, 255]],
      nightAccents: [[48, 240, 222], [255, 86, 68], [255, 220, 82], [186, 138, 255], [122, 208, 255]],
      grid: "rgba(232, 234, 238, 0.015)",
      crushBase: [0, 0, 0],
    },
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }
  function mixRGB(a, b, t) {
    const k = clamp(t, 0, 1);
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }
  function rgbStr(c, a) {
    return a == null ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(2)})`;
  }
  function hash3(a, b, c) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function makeRng(seed) {
    let a = (Math.imul((seed | 0) + 1013904223, 2654435761) ^ 0x9E3779B9) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 预计算不同段数 (3..6) 的二次贝塞尔权重与高度受光曲线，避免每穗热循环重复 Math.pow
  const SEG_TABLES = {};
  for (let sc = 3; sc <= 6; sc++) {
    const arr = [];
    for (let k = 1; k <= sc; k++) {
      const frac = k / sc;
      const mt = 1 - frac;
      arr.push({
        k,
        frac,
        mt2: mt * mt,
        mt2f: 2 * mt * frac,
        f2: frac * frac,
        farShade: 0.54 + 0.46 * frac,
        nearShade: Math.pow(frac, 1.18),
      });
    }
    SEG_TABLES[sc] = arr;
  }

  const BLUR_OLD_DEFAULT = 1.10;
  const BLUR_K_MAX = Math.max(1.65, Number((BLUR_OLD_DEFAULT * 1.38).toFixed(3))); // 1.65
  const BLOCK_OLD_DEFAULT = 0.91;

  class AsciiWheatSunsetEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "golden_harvest",
        seed: 42,
        speedScale: 2.02,
        windStrength: 1.0,
        birdCount: 7,
        accentRate: 0.72,
        pointer: true,
        copyBlur: true,
        blurLevel: 1.0,
        blockScale: 1.0,
        brightness: 1.0,
        targetFps: 60,
        autoStart: true,
        dpr: (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1,
        width: null,
        height: null,
      }, options || {});

      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 42), 1, 99);
      this.opts.accentRate = clamp(Number.isFinite(Number(this.opts.accentRate)) ? Number(this.opts.accentRate) : 0.72, 0, 2.5);
      this.opts.speedScale = clamp(Number(this.opts.speedScale) || 2.02, 0.2, 2.5);
      this.opts.blurLevel = clamp(Number.isFinite(Number(this.opts.blurLevel)) ? Number(this.opts.blurLevel) : 1.0, 0.10, 1.60);
      this.opts.blockScale = clamp(Number(this.opts.blockScale) || 1.0, 0.50, 1.50);

      this.theme = THEMES[this.opts.theme] || THEMES.golden_harvest;
      this.time = 0;
      this.paused = false;
      this.disposed = false;
      this.rafId = 0;
      this.lastTs = 0;
      this.lastRenderTs = 0;
      this.width = 0;
      this.height = 0;
      this.cw = 13;
      this.ch = 17;
      this.cols = 0;
      this.rows = 0;
      this.pointer = { x: 0, y: 0, vx: 0, active: false, lastTs: 0 };

      this.hillParams = [];
      this._hillYTable = [];
      this._minHillY0 = 0;
      this.clumpLayers = [];
      this.scarecrow = null;
      this.birds = [];
      this.chaff = [];
      this.stars = [];
      this.gusts = [];
      this.tierProfile = { small: 0.48, medium: 0.34, large: 0.18 };
      this._lastBlockStats = {
        small: 0,
        medium: 0,
        large: 0,
        total: 0,
        minW: 0,
        maxW: 0,
        avgWByTier: [0, 0, 0],
        blockScale: this.opts.blockScale,
        cw: this.cw,
        ch: this.ch,
      };

      this._bufCanvas = null; this._bufCtx = null;
      this._compCanvas = null; this._compCtx = null;
      this._farWheatCanvas = null; this._farWheatCtx = null;
      this._farWheatDirty = true;
      this._lastFarWheatTime = -999;
      this._frameIdx = 0;
      this._farBlockStats = { c0: 0, c1: 0, c2: 0, w0: 0, w1: 0, w2: 0, minW: Infinity, maxW: 0 };
      this._blurCanvas = null; this._blurCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null;
      this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null;
      this._patinaCopy = null;
      this._patinaDirty = true;
      this._hasPatinaFrame = false;
      this._crushCanvas = null;
      this._crushDirty = true;
      this._grainCanvas = null; this._grainPattern = null;
      this._grainScanCanvas = null; this._grainScanPattern = null;
      this._skyGradCanvas = null; this._skyGradCtx = null; this._skyGradKey = "";
      this._fieldGradCanvas = null; this._fieldGradCtx = null; this._fieldGradKey = "";
      this._gridCanvas = null; this._gridPattern = null;
      this._sunHaloSprite = null; this._moonHaloSprite = null;
      this._starHaloSprite = null; this._starWarmHaloSprite = null;
      this._starCoreSprite = null; this._starRayHSprite = null; this._starRayVSprite = null;
      this._spritesDirty = true;
      this._lutKey = "";
      this._wheatLuts = null;

      // 预分配每层复用的矩形/阴影/字符分桶队列（0 GC、零频繁切换 fillStyle / ctx.font！）
      // 矩形桶：0..15=麦穗, 16..31=麦秆, 32..47=微粒, 48..63=波峰高光麦穗, 64..68=5 异色
      this._RECT_BUCKET_COUNT = 69;
      this._GLYPH_BUCKET_COUNT = 37; // 0..15=麦穗字符, 16..31=麦秆/微粒字符, 32..36=5 异色字符
      this._rectBuckets = new Array(this._RECT_BUCKET_COUNT);
      this._rectLens = new Int32Array(this._RECT_BUCKET_COUNT);
      for (let i = 0; i < this._RECT_BUCKET_COUNT; i++) this._rectBuckets[i] = [];
      this._shadowQueue = [];
      this._shadowLen = 0;
      this._glyphBuckets = [
        new Array(this._GLYPH_BUCKET_COUNT),
        new Array(this._GLYPH_BUCKET_COUNT),
        new Array(this._GLYPH_BUCKET_COUNT),
      ];
      this._glyphLens = [
        new Int32Array(this._GLYPH_BUCKET_COUNT),
        new Int32Array(this._GLYPH_BUCKET_COUNT),
        new Int32Array(this._GLYPH_BUCKET_COUNT),
      ];
      for (let t = 0; t < 3; t++) {
        for (let b = 0; b < this._GLYPH_BUCKET_COUNT; b++) this._glyphBuckets[t][b] = [];
      }

      this._initBuffers();
      this.resize(this.opts.width, this.opts.height);
      this._initWorld();
      this._bindEvents();
      this.setBrightness(this.opts.brightness);
      this.render();
      if (this.opts.autoStart !== false) this.start();
    }

    _mapBlurLevel(u) {
      const v = clamp(Number.isFinite(u) ? u : 1.0, 0.10, 1.60);
      if (v <= 1.0) {
        return 0.10 + ((v - 0.10) / 0.90) * (BLUR_OLD_DEFAULT - 0.10);
      }
      return BLUR_OLD_DEFAULT + ((v - 1.0) / 0.60) * (BLUR_K_MAX - BLUR_OLD_DEFAULT);
    }

    _makeOffscreen(w, h) {
      if (typeof document !== "undefined" && document.createElement) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
      }
      return null;
    }

    _initBuffers() {
      const grain = this._makeOffscreen(128, 128);
      if (grain) {
        const gctx = grain.getContext("2d"), img = gctx.createImageData(128, 128);
        for (let i = 0; i < img.data.length; i += 4) {
          const p = i >> 2;
          img.data[i] = 3; img.data[i + 1] = 2; img.data[i + 2] = 1;
          img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 947) * 18);
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = grain;
        this._grainScanCanvas = null;
      }
      this._bufCanvas = this._makeOffscreen(320, 240); this._bufCtx = this._bufCanvas ? this._bufCanvas.getContext("2d") : null;
      this._compCanvas = this._makeOffscreen(320, 240); this._compCtx = this._compCanvas ? this._compCanvas.getContext("2d") : null;
      this._farWheatCanvas = this._makeOffscreen(320, 240); this._farWheatCtx = this._farWheatCanvas ? this._farWheatCanvas.getContext("2d") : null;
      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(144, 82); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d", { willReadFrequently: true }) : null;
      this._crushCanvas = this._makeOffscreen(320, 180);
      this._skyGradCanvas = this._makeOffscreen(2, 64); this._skyGradCtx = this._skyGradCanvas ? this._skyGradCanvas.getContext("2d") : null;
      this._fieldGradCanvas = this._makeOffscreen(2, 64); this._fieldGradCtx = this._fieldGradCanvas ? this._fieldGradCanvas.getContext("2d") : null;
      this._sunHaloSprite = this._makeOffscreen(128, 128);
      this._moonHaloSprite = this._makeOffscreen(128, 128);
      this._starHaloSprite = this._makeOffscreen(64, 64);
      this._starWarmHaloSprite = this._makeOffscreen(64, 64);
      this._starCoreSprite = this._makeOffscreen(32, 32);
      this._starRayHSprite = this._makeOffscreen(64, 8);
      this._starRayVSprite = this._makeOffscreen(8, 64);
    }

    _rebuildThemeSprites() {
      this._spritesDirty = false;
      const th = this.theme;
      const bakeRadial = (canvas, core, mid, edge, a0, a1, a2) => {
        if (!canvas) return;
        const cctx = canvas.getContext("2d");
        const s = canvas.width, h = s * 0.5;
        cctx.clearRect(0, 0, s, s);
        const g = cctx.createRadialGradient(h, h, h * 0.06, h, h, h);
        g.addColorStop(0, rgbStr(core, a0));
        g.addColorStop(0.38, rgbStr(mid, a1));
        g.addColorStop(0.72, rgbStr(edge, a2));
        g.addColorStop(1, rgbStr(edge, 0));
        cctx.fillStyle = g;
        cctx.fillRect(0, 0, s, s);
      };
      bakeRadial(this._sunHaloSprite, th.sunCore, th.sunMid, th.sunEdge, 0.30, 0.14, 0.05);
      bakeRadial(this._moonHaloSprite, th.moonCore, th.moonMid, th.moonEdge, 0.20, 0.09, 0.03);

      const sCore = th.starCore || th.moonCore;
      const sWarm = th.starWarm || sCore;
      const sHalo = th.starHalo || th.moonMid;
      const bakeStarHalo = (canvas, col) => {
        if (!canvas) return;
        const cctx = canvas.getContext("2d");
        const s = canvas.width, h = s * 0.5;
        cctx.clearRect(0, 0, s, s);
        const g = cctx.createRadialGradient(h, h, 0.8, h, h, h);
        g.addColorStop(0, rgbStr(col, 1.0));
        g.addColorStop(0.38, rgbStr(sHalo, 0.38));
        g.addColorStop(1, rgbStr(sHalo, 0));
        cctx.fillStyle = g;
        cctx.fillRect(0, 0, s, s);
      };
      bakeStarHalo(this._starHaloSprite, sCore);
      bakeStarHalo(this._starWarmHaloSprite, mixRGB(sCore, sWarm, 0.65));

      if (this._starCoreSprite) {
        const cctx = this._starCoreSprite.getContext("2d");
        const s = this._starCoreSprite.width, h = s * 0.5;
        cctx.clearRect(0, 0, s, s);
        const g = cctx.createRadialGradient(h, h, 0.5, h, h, h);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.5, rgbStr(sCore, 0.65));
        g.addColorStop(1, rgbStr(sCore, 0));
        cctx.fillStyle = g;
        cctx.fillRect(0, 0, s, s);
      }
      if (this._starRayHSprite) {
        const rctx = this._starRayHSprite.getContext("2d");
        rctx.clearRect(0, 0, 64, 8);
        const g = rctx.createLinearGradient(0, 4, 64, 4);
        g.addColorStop(0, rgbStr(sHalo, 0));
        g.addColorStop(0.5, rgbStr(sCore, 1.0));
        g.addColorStop(1, rgbStr(sHalo, 0));
        rctx.fillStyle = g;
        rctx.fillRect(0, 2, 64, 4);
      }
      if (this._starRayVSprite) {
        const rctx = this._starRayVSprite.getContext("2d");
        rctx.clearRect(0, 0, 8, 64);
        const g = rctx.createLinearGradient(4, 0, 4, 64);
        g.addColorStop(0, rgbStr(sHalo, 0));
        g.addColorStop(0.5, rgbStr(sCore, 1.0));
        g.addColorStop(1, rgbStr(sHalo, 0));
        rctx.fillStyle = g;
        rctx.fillRect(2, 0, 4, 64);
      }
      this._gridPattern = null;
    }

    _rebuildGridPattern() {
      const gw = Math.max(8, this.cw * 2), gh = Math.max(10, this.ch * 2);
      const c = this._makeOffscreen(gw, gh);
      if (!c) { this._gridPattern = null; return; }
      const gctx = c.getContext("2d");
      gctx.clearRect(0, 0, gw, gh);
      gctx.strokeStyle = this.theme.grid;
      gctx.lineWidth = 0.7;
      gctx.beginPath();
      gctx.moveTo(0.5, 0); gctx.lineTo(0.5, gh);
      gctx.moveTo(0, 0.5); gctx.lineTo(gw, 0.5);
      gctx.stroke();
      this._gridCanvas = c;
      this._gridPattern = (this._bufCtx && this._bufCtx.createPattern) ? this._bufCtx.createPattern(c, "repeat") : null;
    }

    _rebuildCrushCache() {
      this._crushDirty = false;
      if (!this._crushCanvas || !this.theme || this.theme.isLight) return;
      const cw = this._crushCanvas.width, ch = this._crushCanvas.height;
      const cctx = this._crushCanvas.getContext("2d");
      const k = this._mapBlurLevel(this.opts.blurLevel);
      const kGlow = Math.min(k, 1.30);
      const glowA = 0.15 + 0.13 * kGlow;
      const totalGain = 1.0 + 0.11 + 0.07 + glowA;
      const cVal = clamp(Math.round(255 * (0.96 - 0.04 * kGlow) / totalGain), 136, 202);
      const mVal = Math.round(cVal * 0.84), eVal = Math.round(cVal * 0.60), cb = (this.theme && this.theme.crushBase) || [0, 0, 0];
      const crush = cctx.createRadialGradient(cw * 0.5, ch * 0.43, Math.min(cw, ch) * 0.18, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.78);
      crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
      crush.addColorStop(0.58, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + cb[1], 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
      crush.addColorStop(1, `rgb(${clamp(eVal + cb[0], 0, 255)},${clamp(eVal + cb[1], 0, 255)},${clamp(eVal + cb[2], 0, 255)})`);
      cctx.fillStyle = crush;
      cctx.fillRect(0, 0, cw, ch);
    }

    resize(w, h) {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : null;
      const W = Math.max(320, Math.round(w || (rect && rect.width) || 1280));
      const H = Math.max(240, Math.round(h || (rect && rect.height) || 720));
      const dpr = this.opts.copyBlur ? 1 : Math.min(2, this.opts.dpr || 1);
      this.width = W; this.height = H;
      this.canvas.width = Math.round(W * dpr);
      this.canvas.height = Math.round(H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const bw = Math.max(200, Math.round(W * 0.50));
      const bh = Math.max(120, Math.round(H * 0.50));
      if (this._bufCanvas && this._bufCtx) {
        this._bufCanvas.width = bw;
        this._bufCanvas.height = bh;
        this._bufCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      }
      if (this._compCanvas) {
        this._compCanvas.width = bw;
        this._compCanvas.height = bh;
      }
      if (this._farWheatCanvas && this._farWheatCtx) {
        this._farWheatCanvas.width = bw;
        this._farWheatCanvas.height = bh;
        this._farWheatCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      }
      this._farWheatDirty = true;
      if (this._crushCanvas) {
        this._crushCanvas.width = Math.max(160, Math.round(W * 0.35));
        this._crushCanvas.height = Math.max(90, Math.round(H * 0.35));
      }
      if (this._blurCanvas) { this._blurCanvas.width = Math.max(92, Math.round(W * 0.25)); this._blurCanvas.height = Math.max(58, Math.round(H * 0.25)); }
      if (this._blur2Canvas) { this._blur2Canvas.width = Math.max(46, Math.round(W * 0.11)); this._blur2Canvas.height = Math.max(28, Math.round(H * 0.11)); }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.046)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.046)); }
      if (this._patinaCanvas) {
        const mBlk = clamp(Math.round(Math.min(W, H) / 96), 7, 12);
        this._patinaCanvas.width = Math.max(64, Math.round(W / mBlk));
        this._patinaCanvas.height = Math.max(40, Math.round(H / mBlk));
      }
      const patCtx = this._compCtx || this.ctx;
      if (this._grainCanvas && patCtx && patCtx.createPattern) this._grainPattern = patCtx.createPattern(this._grainCanvas, "repeat");
      if (this._grainScanCanvas && patCtx && patCtx.createPattern) this._grainScanPattern = patCtx.createPattern(this._grainScanCanvas, "repeat");

      // 高度/短边锚定自适应颗粒，以旧版 91% 为新 100% 中心，支持 50%–150% blockScale 线性缩放
      const bs = clamp(this.opts.blockScale || 1.0, 0.50, 1.50);
      const effBs = bs * BLOCK_OLD_DEFAULT;
      const anchor = Math.min(W, H * 1.45);
      this.cw = clamp(Math.round((anchor / 106) * effBs), 5, 28);
      this.ch = Math.max(7, Math.round(this.cw * 1.34));
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);
      const sx = bw / W, sy = bh / H;
      this._colX = new Float32Array(this.cols + 2);
      this._rowY = new Float32Array(this.rows + 2);
      for (let c = 0; c <= this.cols + 1; c++) this._colX[c] = Math.round(c * this.cw * sx) / sx;
      for (let r = 0; r <= this.rows + 1; r++) this._rowY[r] = Math.round(r * this.ch * sy) / sy;

      this._patinaDirty = true;
      this._crushDirty = true;
      this._spritesDirty = true;
      if (this.hillParams.length) this._rebuildTerrainCache();
      this._renderIfPaused();
    }

    _rebuildTerrainCache() {
      const W = this.width, H = this.height;
      const nLayers = this.hillParams.length;
      const N = 256;
      this._hillYTable = new Array(nLayers);
      let minY0 = H;
      for (let li = 0; li < nLayers; li++) {
        const tbl = new Float32Array(N + 1);
        for (let i = 0; i <= N; i++) {
          const yv = this._layerHillY(li, i / N);
          tbl[i] = yv;
          if (li === 0 && yv < minY0) minY0 = yv;
        }
        this._hillYTable[li] = tbl;
      }
      this._minHillY0 = minY0;
      for (let li = 0; li < this.clumpLayers.length; li++) {
        const clumps = this.clumpLayers[li];
        for (let ci = 0; ci < clumps.length; ci++) {
          const cl = clumps[ci];
          const cu = clamp(cl.u, 0, 1);
          cl._rootX = cl.u * W;
          cl._hillY = this._fastHillY(li, cu);
          cl._stepY = cl._hillY + cl.rowJitter * H;
          cl._rootY = cl._stepY + H * (li <= 1 ? 0.015 : 0.008);
          cl._clumpH = cl.hScale * H;
          cl._clumpW = cl.wScale * W;
          cl._centerAlign = Math.exp(-Math.pow((cl.u - 0.50) / 0.36, 2));
        }
      }
      if (this.scarecrow) {
        this._syncScarecrowAnchors();
      }
    }

    _fastHillY(layerIdx, u) {
      const tbl = this._hillYTable[layerIdx];
      if (!tbl) return this._layerHillY(layerIdx, u);
      const t = u <= 0 ? 0 : (u >= 1 ? 256 : u * 256);
      const i = t | 0;
      if (i >= 256) return tbl[256];
      return tbl[i] + (tbl[i + 1] - tbl[i]) * (t - i);
    }

    // 9 层起伏麦丘高度函数（按随机种子选择 7 种真实地面弧度原型：穹丘、左坡、右坡、缓谷、双丘、平野、S 波坡！）
    _layerHillY(layerIdx, u) {
      const H = this.height;
      const hp = this.hillParams[layerIdx];
      if (!hp) return H * (0.525 + layerIdx * 0.061);
      const t = clamp(u, 0, 1);
      const centered = t - 0.5;
      // 1) 宏观地面弧度（穹拱 / 凹谷 + 整体左右斜坡）
      const arch = hp.archAmp * (1 - 4 * centered * centered); // 正值中央隆起穹丘，负值中央下凹缓谷
      const slope = hp.slopeAmp * centered * 2.0;              // 正值左高右低，负值右高左低
      // 2) 双峰与连绵地形波浪起伏
      const lPeak = Math.exp(-Math.pow((t - hp.lPos) / hp.lWid, 2)) * hp.lAmp;
      const rPeak = Math.exp(-Math.pow((t - hp.rPos) / hp.rWid, 2)) * hp.rAmp;
      const undul = Math.sin(t * hp.freq1 + hp.phase1) * hp.amp1 + Math.cos(t * hp.freq2 + hp.phase2) * hp.amp2;
      return H * (hp.baseY - arch + slope - lPeak - rPeak + undul);
    }

    // 最远地平线轮廓（用于天体自然遮挡）
    _horizonY(x) {
      return this._fastHillY(0, clamp(x / Math.max(1, this.width), 0, 1));
    }

    _initWorld() {
      const rng = makeRng(this.opts.seed * 131 + 17);
      const rRange = (lo, hi) => lo + rng() * (hi - lo);

      // 1. 按 1–99 号种子选定 7 种截然不同的地面弧度原型，再生成 9 层紧密衔接的麦丘曲面！
      const archetype = (this.opts.seed - 1) % 7;
      let archBase = 0, slopeBase = 0, lAmpBase = 0.02, rAmpBase = 0.02, sWaveBase = 0.010;
      let lPosBase = 0.22, rPosBase = 0.78;
      if (archetype === 0) {
        // 原型 0：宽广中央穹丘拱起（像电影画面中微微隆起的金色麦山顶）
        archBase = rRange(0.055, 0.088);
        slopeBase = rRange(-0.018, 0.018);
        lAmpBase = rRange(0.008, 0.022);
        rAmpBase = rRange(0.008, 0.022);
      } else if (archetype === 1) {
        // 原型 1：左高右低舒缓长斜坡
        archBase = rRange(0.010, 0.036);
        slopeBase = rRange(0.052, 0.088);
        lPosBase = rRange(0.12, 0.26);
        lAmpBase = rRange(0.030, 0.054);
        rAmpBase = rRange(0.006, 0.018);
      } else if (archetype === 2) {
        // 原型 2：右高左低起伏山脊
        archBase = rRange(0.010, 0.036);
        slopeBase = -rRange(0.052, 0.088);
        lAmpBase = rRange(0.006, 0.018);
        rPosBase = rRange(0.74, 0.88);
        rAmpBase = rRange(0.030, 0.054);
      } else if (archetype === 3) {
        // 原型 3：双翼环抱缓谷（经典左右高丘托住正中日月）
        archBase = -rRange(0.032, 0.056);
        slopeBase = rRange(-0.016, 0.016);
        lPosBase = rRange(0.10, 0.22);
        rPosBase = rRange(0.78, 0.90);
        lAmpBase = rRange(0.042, 0.068);
        rAmpBase = rRange(0.040, 0.066);
      } else if (archetype === 4) {
        // 原型 4：错落双峰连绵丘陵
        archBase = rRange(-0.012, 0.024);
        slopeBase = rRange(-0.028, 0.028);
        lPosBase = rRange(0.22, 0.36);
        rPosBase = rRange(0.68, 0.84);
        lAmpBase = rRange(0.045, 0.072);
        rAmpBase = rRange(0.035, 0.064);
      } else if (archetype === 5) {
        // 原型 5：辽阔平缓微斜大原野
        archBase = rRange(-0.008, 0.016);
        slopeBase = rRange(-0.022, 0.022);
        lAmpBase = rRange(0.006, 0.016);
        rAmpBase = rRange(0.006, 0.016);
        sWaveBase = rRange(0.005, 0.011);
      } else {
        // 原型 6：优雅 S 型起伏缓波丘
        archBase = rRange(-0.015, 0.025);
        slopeBase = rRange(-0.038, 0.038);
        lPosBase = rRange(0.18, 0.34);
        rPosBase = rRange(0.66, 0.82);
        lAmpBase = rRange(0.026, 0.048);
        rAmpBase = rRange(0.026, 0.048);
        sWaveBase = rRange(0.022, 0.036);
      }

      const globalPhase1 = rRange(0, Math.PI * 2);
      const globalFreq1 = archetype === 6 ? rRange(5.8, 7.6) : rRange(4.2, 6.8);
      const globalPhase2 = rRange(0, Math.PI * 2);
      const globalFreq2 = rRange(9.2, 13.8);
      const baseShift = rRange(-0.016, 0.016);
      this.terrainArchetype = archetype;

      // 11 层真透视无缝麦海：远处极密极低、近处高大丰盈，且近景两层根部深埋屏幕底端之下（1.06H / 1.16H）彻底填满底边不露麦根！
      const baseYs = [0.522, 0.556, 0.596, 0.642, 0.694, 0.752, 0.818, 0.892, 0.974, 1.064, 1.162];
      const layerN = baseYs.length;
      this.hillParams = [];
      for (let li = 0; li < layerN; li++) {
        const dFrac = li / (layerN - 1);
        // 远景与中景弧度饱满鲜明，越接近屏底自然微敛以稳稳填满底缘
        const curveScale = lerp(1.0, 0.14, Math.pow(dFrac, 1.25));
        this.hillParams.push({
          baseY: baseYs[li] + baseShift * (1 - dFrac * 0.75),
          archAmp: archBase * curveScale,
          slopeAmp: slopeBase * curveScale,
          lPos: clamp(lPosBase + li * 0.007 * (rng() - 0.5), 0.08, 0.42),
          lWid: rRange(0.19, 0.28),
          lAmp: lAmpBase * curveScale,
          rPos: clamp(rPosBase + li * 0.007 * (rng() - 0.5), 0.58, 0.92),
          rWid: rRange(0.19, 0.28),
          rAmp: rAmpBase * curveScale,
          freq1: globalFreq1,
          phase1: globalPhase1 + li * 0.12,
          amp1: sWaveBase * curveScale,
          freq2: globalFreq2,
          phase2: globalPhase2 + li * 0.20,
          amp2: 0.004 * curveScale,
        });
      }

      // 2. 真透视 11 层麦簇（远密低细 126 簇/0.032H -> 近疏高壮 34 簇/0.342H）：
      //    强化随机性与丰茂密集感，并为每个麦粒节点与麦芒伴生微粒预分配「大 / 中 / 小」三档混排尺寸！
      const layerCounts  = [126, 108, 94, 82, 70, 62, 54, 48, 43, 38, 34];
      const heightScales = [0.040, 0.052, 0.064, 0.080, 0.100, 0.128, 0.160, 0.200, 0.244, 0.292, 0.342];
      const spreadScales = [0.0086, 0.0104, 0.0128, 0.0160, 0.0200, 0.0252, 0.0312, 0.038, 0.045, 0.053, 0.062];
      // 99 种子各自微扰三档占比与疏密节奏，让每号种子的麦海颗粒层次独一无二
      const largeShare = rRange(0.15, 0.22);
      const smallShare = rRange(0.44, 0.52);
      this.tierProfile = {
        small: smallShare,
        medium: clamp(1.0 - largeShare - smallShare, 0.28, 0.42),
        large: largeShare,
      };
      const seedDensityMul = rRange(0.96, 1.08);
      this.clumpLayers = [];

      for (let li = 0; li < layerN; li++) {
        const count = Math.max(24, Math.round(layerCounts[li] * seedDensityMul) + Math.round(rRange(-3, 3)));
        const segCount = li <= 1 ? 3 : (li <= 4 ? 4 : (li <= 7 ? 5 : 6));
        const clumps = [];
        const stepU = 1.08 / count;
        for (let i = 0; i < count; i++) {
          const jitterU = rRange(-0.38, 0.38) * stepU;
          const u = -0.04 + (i + 0.5) * stepU + jitterU;
          // 远排微起伏高度自然揉碎天际线杜绝“削顶一刀平”；中近景加大高度随机起伏增强错落生机
          const farOrganicH = li <= 2
            ? (0.74 + 0.50 * (0.5 + 0.5 * Math.sin(u * 23.0 + li * 2.1 + globalPhase1)) * rRange(0.76, 1.26))
            : rRange(0.78, 1.22);
          const rowJitter = li >= layerN - 2 ? rRange(-0.020, 0.014) : rRange(-0.015, 0.015);
          const stalkCount = li <= 1
            ? (rng() < 0.48 ? 3 : 4)
            : (li <= 4 ? (rng() < 0.46 ? 4 : 5) : (li <= 7 ? (rng() < 0.45 ? 5 : 6) : (rng() < 0.42 ? 6 : 7)));
          const stalks = [];
          // 簇级大粒倾向，使部分饱满丰收麦簇自然带出节奏感更强的厚重大穗头
          const clumpPlumpBias = rRange(-0.06, 0.09);

          for (let s = 0; s < stalkCount; s++) {
            const frac = stalkCount > 1 ? (s / (stalkCount - 1)) * 2 - 1 : 0;
            const hMul = (1.0 - Math.abs(frac) * 0.19) * rRange(0.78, 1.22);
            const headLen = li <= 1 ? rRange(0.42, 0.56) : rRange(0.28, 0.42);
            const segTiers = [];
            for (let k = 1; k <= segCount; k++) {
              const segFrac = k / segCount;
              const isHeadSeg = segFrac >= (1.0 - headLen);
              const roll = rng();
              let tier;
              if (isHeadSeg) {
                // 麦穗核心段：高概率混排大档厚重粒 + 中档经典粒 + 穗尖/边缘小档精细粒
                const isTip = k === segCount;
                const pLarge = clamp(
                  (isTip ? largeShare * 0.72 : largeShare * 1.65) + clumpPlumpBias + (li >= 5 ? 0.06 : -0.02),
                  0.10,
                  0.42
                );
                const pSmall = clamp(
                  (isTip ? smallShare * 0.88 : smallShare * 0.54) - clumpPlumpBias * 0.4,
                  0.16,
                  0.46
                );
                if (roll < pLarge) tier = 2;
                else if (roll < pLarge + pSmall) tier = 0;
                else tier = 1;
              } else {
                // 麦秆与叶隙段：以小档精细粒与中档经典粒为主，中近景偶有少量厚实叶节大档打破整齐感
                const pLargeStem = li >= 4 ? clamp(0.05 + largeShare * 0.22, 0.04, 0.12) : 0.0;
                const pSmallStem = clamp(smallShare * 1.15, 0.46, 0.64);
                if (roll < pSmallStem) tier = 0;
                else if (roll < pSmallStem + pLargeStem) tier = 2;
                else tier = 1;
              }
              const scaleW = tier === 0
                ? rRange(0.62, 0.70)
                : (tier === 2 ? rRange(1.34, 1.46) : rRange(0.95, 1.05));
              const scaleH = tier === 0
                ? rRange(0.62, 0.71)
                : (tier === 2 ? rRange(1.32, 1.44) : rRange(0.94, 1.06));
              segTiers.push({
                tier,
                scaleW,
                scaleH,
                ox: rRange(-0.26, 0.26),
                oy: rRange(-0.20, 0.20),
              });
            }
            stalks.push({
              fan: frac + rRange(-0.11, 0.11),
              hMul,
              droop: rRange(0.16, 0.40),
              headLen,
              toneBias: rRange(-0.09, 0.11),
              glyphSeed: Math.floor(rng() * 997),
              segTiers,
            });
          }

          // 麦芒尖端、麦叶间隙与麦穗边缘的「小档精细伴生粒」：大幅提升密集丰茂感与大小反差！
          // 远排（li <= 1）紧密填在穗体与间隙内，避免微粒孤立飘离天际线
          const microCount = li <= 1
            ? (rng() < 0.55 ? 1 : 2)
            : (li <= 5 ? (rng() < 0.50 ? 2 : 3) : (rng() < 0.45 ? 3 : 4));
          const microGrains = [];
          for (let m = 0; m < microCount; m++) {
            const mFrac = li <= 1 ? rRange(0.26, 0.84) : rRange(0.36, 1.04);
            microGrains.push({
              frac: mFrac,
              fracSq: mFrac * mFrac,
              fracPow: Math.pow(clamp(mFrac, 0.15, 1), 1.08),
              fan: li <= 1 ? rRange(-0.86, 0.86) : rRange(-1.16, 1.16),
              hMul: li <= 1 ? rRange(0.70, 0.96) : rRange(0.74, 1.16),
              scaleW: rRange(0.62, 0.70),
              scaleH: rRange(0.62, 0.70),
              toneBias: rRange(-0.08, 0.13),
              glyphIdx: Math.floor(rng() * 8),
              accentRoll: rng(),
            });
          }

          clumps.push({
            id: li * 260 + i,
            layer: li,
            u,
            rowJitter,
            hScale: heightScales[li] * farOrganicH,
            wScale: spreadScales[li] * rRange(0.82, 1.24),
            stiffness: rRange(0.80, 1.20),
            phaseOffset: rRange(0, Math.PI * 2),
            shadeBias: rRange(-0.10, 0.10),
            accentPick: rng(),
            accentIdx: Math.floor(rng() * 5),
            lean: 0.14,
            leanVel: 0,
            waveEnergy: 0.25,
            crestGlow: 0.0,
            stalks,
            microGrains,
          });
        }
        clumps.sort((a, b) => a.rowJitter - b.rowJitter);
        this.clumpLayers.push(clumps);
      }

      // 3. 夜空「一点点星星」（克制清雅 24–34 颗，按当前地形地平线自适应落于夜空中上部，主动避开中央月亮盘面区，绝不密成银河！）
      this.stars = [];
      const targetStars = 24 + Math.floor(rng() * 11); // 24..34 颗
      const majorTarget = 5 + Math.floor(rng() * 3);   // 5..7 颗主亮柔和十字微芒星
      const midTarget = majorTarget + 8 + Math.floor(rng() * 4); // 8..11 颗中亮星，其余为清雅微尘星
      const refH = Math.max(240, this.height || 1080);
      let attempts = 0;
      while (this.stars.length < targetStars && attempts < targetStars * 36) {
        attempts++;
        const u = rRange(0.035, 0.965);
        // 严格依据该种子在该 x 处的真实远山地平线高度来定上限，避免星星被高坡挡掉浪费名额
        const horFrac = clamp(this._layerHillY(0, u) / refH, 0.34, 0.62);
        const maxV = Math.max(0.18, Math.min(0.41, horFrac - 0.065));
        const v = rRange(0.035, maxV);
        // 主动避开画面正中央月亮升起与高悬盘面核心区域（上方极高天穹 v < 0.16 仍可留零星远星）
        const moonDist = Math.hypot((u - 0.50) * 1.48, v - 0.33);
        if (moonDist < 0.155 && v > 0.165) continue;
        // 最小星间距排斥，令星点疏朗错落、绝不扎堆成团
        let tooClose = false;
        for (let j = 0; j < this.stars.length; j++) {
          const o = this.stars[j];
          if (Math.hypot((u - o.u) * 1.35, v - o.v) < 0.068) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
        const idx = this.stars.length;
        const rank = idx < majorTarget ? 2 : (idx < midTarget ? 1 : 0);
        this.stars.push({
          u,
          v,
          rank,
          isMajor: rank === 2,
          phase: rRange(0, Math.PI * 2),
          twSpeed: rank === 2 ? rRange(0.95, 1.85) : rRange(1.25, 2.65),
          bright: rank === 2 ? rRange(0.86, 1.0) : (rank === 1 ? rRange(0.68, 0.88) : rRange(0.48, 0.72)),
          appearAt: rank === 2 ? rRange(0.02, 0.15) : (rank === 1 ? rRange(0.14, 0.32) : rRange(0.26, 0.48)),
          warmTint: rng() < 0.28 ? rRange(0.35, 0.85) : 0.0,
          sizeMul: rank === 2 ? rRange(0.95, 1.16) : (rank === 1 ? rRange(0.86, 1.06) : rRange(0.78, 0.98)),
        });
      }

      // 4. 归鸟剪影（归一化高度，零昆虫）
      this.birds = [];
      for (let i = 0; i < this.opts.birdCount; i++) {
        this.birds.push({
          u: rng(),
          v: rRange(0.10, 0.36),
          speedU: rRange(0.022, 0.044),
          phase: rRange(0, Math.PI * 2),
          flap: rRange(3.6, 5.8),
        });
      }

      // 5. 随风翻飞的麦芒微光（chaff）
      this.chaff = [];
      for (let i = 0; i < 44; i++) {
        this.chaff.push({
          u: rng(),
          v: rRange(0.42, 0.96),
          speedU: rRange(0.042, 0.095),
          speedV: rRange(-0.016, 0.010),
          phase: rRange(0, Math.PI * 2),
          accentPick: rng(),
          accentIdx: Math.floor(rng() * 5),
        });
      }

      // 6. 真随机海浪式非规律麦浪波列：间隔随机、斜角随机、波锋弯曲（某段先来、某段后来，绝不呆板齐平推进！）
      this.gusts = [
        this._makeRandomWave(rRange(0.18, 0.40), rng),
        this._makeRandomWave(rRange(0.76, 1.02), rng),
      ];
      this.waveSpawnTimer = 1.4 + rng() * 2.4;

      // 7. 随机种子彩蛋：田间稻草人 + 停在上面的乌鸦（独立 RNG 绝不扰动原有地形/麦海；约 33% 种子随机出现，远/中/近三档景深错落分布，#42 默认保持纯净麦海）
      this._initScarecrow();
      this._rebuildTerrainCache();
      this._patinaDirty = true;
    }

    _initScarecrow() {
      const sd = this.opts.seed;
      // 保留主人已存默认 #42 为纯麦海；其余 98 个种子按 ~34% 概率随机出现稻草人 + 1–3 只乌鸦
      if (sd === 42) {
        this.scarecrow = null;
        return;
      }
      const srng = makeRng(sd * 997 + 313);
      const sRange = (lo, hi) => lo + srng() * (hi - lo);
      if (srng() >= 0.385) {
        this.scarecrow = null;
        return;
      }

      // 景深均衡三档分布（远/中/近透视比例 1 : 1.55 : 2.30），保证宽檐草帽、十字木臂与停驻乌鸦清晰探入暮空，下身与木杆深嵌麦海被前排麦浪自然遮挡！
      const tierRoll = srng();
      let depthTier, insertLayer, hScale;
      if (tierRoll < 0.33) {
        depthTier = "far";
        insertLayer = srng() < 0.5 ? 1 : 2;
        hScale = insertLayer === 1 ? sRange(0.145, 0.175) : sRange(0.170, 0.205);
      } else if (tierRoll < 0.67) {
        depthTier = "mid";
        insertLayer = srng() < 0.5 ? 3 : 4;
        hScale = insertLayer === 3 ? sRange(0.265, 0.305) : sRange(0.305, 0.348);
      } else {
        depthTier = "near";
        insertLayer = srng() < 0.5 ? 5 : 6;
        hScale = insertLayer === 5 ? sRange(0.405, 0.450) : sRange(0.445, 0.495);
      }

      // 横向位置随机分布于左/中左/中右/右，按景深体量留足与正中央日月盘面的构图呼吸间距！
      const onLeft = srng() < 0.50;
      const u = depthTier === "near"
        ? (onLeft ? sRange(0.16, 0.33) : sRange(0.67, 0.84))
        : (depthTier === "mid"
          ? (onLeft ? sRange(0.16, 0.36) : sRange(0.64, 0.84))
          : (onLeft ? sRange(0.15, 0.39) : sRange(0.61, 0.85)));
      const baseTilt = sRange(-0.085, 0.085);
      const armTilt = sRange(-0.085, 0.085);
      const hatTilt = sRange(-0.115, 0.115);
      const coatStyle = srng() < 0.55 ? 0 : 1; // 0=粗布农衣袖口, 1=田间斗篷披肩
      const coatTint = Math.floor(srng() * 3); // 0=旧蓝靛布, 1=土褐粗麻, 2=深苔灰褐

      // 破旧袖口、衣领与下摆伸出的稻草须（随麦浪实时飘摇！）
      const strawTufts = [];
      const addTufts = (anchorLx, anchorLy, count, baseDirX, baseDirY, lenLo, lenHi) => {
        for (let i = 0; i < count; i++) {
          const spread = count > 1 ? (i / (count - 1) - 0.5) * 2 : 0;
          strawTufts.push({
            lx: anchorLx + spread * 0.028,
            ly: anchorLy + sRange(-0.012, 0.014),
            dirX: baseDirX + spread * 0.42 + sRange(-0.12, 0.12),
            dirY: baseDirY + sRange(-0.16, 0.16),
            len: sRange(lenLo, lenHi),
            phase: sRange(0, Math.PI * 2),
          });
        }
      };
      addTufts(-0.35, -0.645 - armTilt * 0.35, 3, -0.88, 0.40, 0.068, 0.110);
      addTufts(0.35, -0.645 + armTilt * 0.35, 3, 0.88, 0.40, 0.068, 0.110);
      addTufts(0.0, -0.73, 2, 0.0, 0.65, 0.045, 0.072);
      addTufts(-0.10, -0.32, 2, -0.25, 0.92, 0.060, 0.095);
      addTufts(0.10, -0.32, 2, 0.25, 0.92, 0.060, 0.095);

      // 3 个天然落脚位：左木臂梢、右木臂梢、草帽檐/顶侧（均稳立于木臂/帽顶上方，剪影清晰！）
      const hatPerchSide = srng() < 0.5 ? -1 : 1;
      const perches = [
        { nx: -0.45, ny: -0.692 - armTilt * 0.45, kind: "armL" },
        { nx: 0.45, ny: -0.692 + armTilt * 0.45, kind: "armR" },
        { nx: hatPerchSide * 0.10 + hatTilt * 0.24, ny: -0.985, kind: "hat" },
      ];

      // 1–3 只灵动活码乌鸦（默认全稳停在稻草人上，偶有一只顺滑展翅兜圈再落回）
      const crowRoll = srng();
      const crowCount = crowRoll < 0.24 ? 1 : (crowRoll < 0.68 ? 2 : 3);
      const slotOrder = [0, 1, 2];
      for (let i = slotOrder.length - 1; i > 0; i--) {
        const j = Math.floor(srng() * (i + 1));
        const tmp = slotOrder[i]; slotOrder[i] = slotOrder[j]; slotOrder[j] = tmp;
      }
      const crows = [];
      for (let i = 0; i < crowCount; i++) {
        const pIdx = slotOrder[i];
        crows.push({
          id: i,
          state: "perched",
          perchIdx: pIdx,
          targetPerchIdx: pIdx,
          facing: pIdx === 0 ? (srng() < 0.65 ? 1 : -1) : (pIdx === 1 ? (srng() < 0.65 ? -1 : 1) : (srng() < 0.5 ? 1 : -1)),
          phase: sRange(0, Math.PI * 2),
          headTimer: sRange(1.6, 4.8),
          rustleTimer: sRange(3.0, 8.5),
          rustle: 0,
          flightTimer: sRange(5.5, 13.5) + i * 3.8,
          flightT: 0,
          flightDur: 4.2,
          startX: 0, startY: 0,
          x: 0, y: 0, vx: 0, vy: 0,
          arcDir: srng() < 0.5 ? 1 : -1,
          arcRadiusX: sRange(0.11, 0.20),
          arcClimbY: sRange(0.13, 0.22),
          wingPhase: sRange(0, Math.PI * 2),
          sizeMul: sRange(0.90, 1.12),
        });
      }

      this.scarecrow = {
        depthTier,
        insertLayer,
        u,
        hScale,
        baseTilt,
        armTilt,
        hatTilt,
        coatStyle,
        coatTint,
        strawTufts,
        perches,
        crows,
        lean: 0.02,
        leanVel: 0,
        waveEnergy: 0.25,
        crestGlow: 0,
        phaseOffset: sRange(0, Math.PI * 2),
        rootX: 0,
        rootY: 0,
        scH: 180,
      };
    }

    _syncScarecrowAnchors() {
      const sc = this.scarecrow;
      if (!sc) return;
      const W = this.width, H = this.height;
      sc.rootX = sc.u * W;
      // 扎根于 insertLayer 麦丘曲面，同时确保草帽与十字木臂稳定探入地平线以上暮空，剪影清晰而下身深嵌麦海！
      const hillY = this._fastHillY(sc.insertLayer, clamp(sc.u, 0, 1));
      const horY = this._fastHillY(0, clamp(sc.u, 0, 1));
      sc.rootY = hillY + H * 0.024;
      const minClearAboveHor = sc.depthTier === "far" ? H * 0.105 : (sc.depthTier === "mid" ? H * 0.185 : H * 0.255);
      const minNeedH = (sc.rootY - (horY - minClearAboveHor));
      sc.scH = Math.max(sc.hScale * H, minNeedH);
      for (let i = 0; i < sc.crows.length; i++) {
        const cr = sc.crows[i];
        if (cr.state === "perched") {
          const pt = this._scarecrowLocalToWorld(sc, sc.perches[cr.perchIdx].nx, sc.perches[cr.perchIdx].ny);
          cr.x = pt.x;
          cr.y = pt.y;
        }
      }
    }

    _scarecrowLocalToWorld(sc, nx, ny) {
      const ang = sc.baseTilt + sc.lean * 0.065;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const lx = nx * sc.scH;
      const ly = ny * sc.scH;
      return {
        x: sc.rootX + lx * cosA - ly * sinA,
        y: sc.rootY + lx * sinA + ly * cosA,
      };
    }

    _launchScarecrowCrow(sc, cr) {
      const W = this.width, H = this.height;
      const curPt = this._scarecrowLocalToWorld(sc, sc.perches[cr.perchIdx].nx, sc.perches[cr.perchIdx].ny);
      // 挑选一个未被其他乌鸦占据的落脚点（优先换枝或回到原位）
      const occupied = new Set();
      for (let i = 0; i < sc.crows.length; i++) {
        if (sc.crows[i] !== cr) occupied.add(sc.crows[i].targetPerchIdx);
      }
      const free = [];
      for (let p = 0; p < sc.perches.length; p++) {
        if (!occupied.has(p)) free.push(p);
      }
      const pick = free.length > 0 ? free[Math.floor(Math.random() * free.length)] : cr.perchIdx;
      cr.state = "flight";
      cr.targetPerchIdx = pick;
      cr.startX = curPt.x;
      cr.startY = curPt.y;
      cr.x = curPt.x;
      cr.y = curPt.y;
      cr.flightT = 0;
      cr.flightDur = sc.crows.length === 1 ? (3.2 + Math.random() * 0.9) : (3.8 + Math.random() * 1.4);
      cr.arcDir = (curPt.x > W * 0.62) ? -1 : ((curPt.x < W * 0.38) ? 1 : (Math.random() < 0.5 ? 1 : -1));
      cr.arcRadiusX = (0.10 + Math.random() * 0.10) * W * lerp(0.55, 1.0, sc.insertLayer / 8);
      cr.arcClimbY = (0.11 + Math.random() * 0.09) * H * lerp(0.65, 1.0, sc.insertLayer / 8);
      cr.facing = cr.arcDir;
    }

    // 生成一道拥有独立随机性格的海浪式麦浪波锋（斜角、弧弯、局部领先/滞后、快慢、宽窄与纵深重心全随机！）
    _makeRandomWave(initialPos, randFn) {
      const rnd = randFn || Math.random;
      const slant = (rnd() - 0.5) * 0.88;     // -0.44..+0.44：斜向左前->右后、斜向左后->右前或微斜推进
      const bow = (rnd() - 0.5) * 0.46;       // 弧形波锋：中段先拱出，或远近两翼先卷过来
      const warpAmp = 0.05 + rnd() * 0.14;    // 局部不规则凹凸，让某一部分先过来、另一部分后过来！
      const warpFreq = 3.2 + rnd() * 4.8;
      const warpPhase = rnd() * Math.PI * 2;
      const focusDepth = rnd();               // 本波重心偏远/偏中/偏近
      const depthSpread = 0.45 + rnd() * 0.95;
      const depthFloor = 0.34 + rnd() * 0.56; // 保留整体连贯，同时有强弱区段差异
      return {
        pos: initialPos != null ? initialPos : -(0.28 + rnd() * 0.20),
        speed: 0.18 + rnd() * 0.17,           // 每波推进快慢不同
        width: 0.13 + rnd() * 0.14,           // 每波波带肥瘦不同
        strength: 0.72 + rnd() * 0.38,        // 每波力度轻重不同
        slant,
        bow,
        warpAmp,
        warpFreq,
        warpPhase,
        focusDepth,
        depthSpread,
        depthFloor,
        driftPhase: rnd() * Math.PI * 2,
      };
    }

    // 采样动态非规律海浪式风波（斜推、曲锋、先后不齐、自然涌动！）
    _sampleWind(u, layerDepth, px, py) {
      const ws = this.opts.windStrength;
      const t = this.time * this.opts.speedScale;

      let sweepCrest = 0;
      for (let gi = 0; gi < this.gusts.length; gi++) {
        const g = this.gusts[gi];
        // 计算该纵深层对应的非线性弯曲波锋位置（斜角 + 拱弧 + 局部 S 扭动，令不同区段有先有后！）
        const dMid = layerDepth - 0.5;
        const frontX = g.pos
          + g.slant * dMid
          + g.bow * (0.25 - dMid * dMid)
          + Math.sin(layerDepth * g.warpFreq + g.warpPhase + t * 0.55) * g.warpAmp;
        const distG = Math.abs(u - frontX);
        if (distG < g.width) {
          const bell = Math.cos((distG / g.width) * Math.PI * 0.5);
          // 纵深强弱调制：有的波先从近景或远景卷起，逐渐过渡到全场
          const dDiff = (layerDepth - g.focusDepth) / g.depthSpread;
          const depthMod = g.depthFloor + (1 - g.depthFloor) * Math.exp(-dDiff * dDiff);
          sweepCrest = Math.max(sweepCrest, Math.pow(bell, 1.50) * g.strength * depthMod);
        }
      }

      // 叠加温和的有机长涌底浪（带低频横向扭动，绝非笔直平行条纹）
      const swellCoord = u - layerDepth * 0.16 + Math.sin(layerDepth * 4.2 + t * 0.45) * 0.09;
      const coherentWave = 0.5 + 0.5 * Math.sin(swellCoord * 5.6 - t * 1.95 * ws);

      let pPush = 0;
      if (this.opts.pointer && this.pointer.active) {
        const dp = Math.hypot(px - this.pointer.x, py - this.pointer.y);
        const rad = Math.min(this.width, this.height) * 0.24;
        if (dp < rad) {
          pPush = Math.pow(1 - dp / rad, 1.35) * 0.95;
        }
      }

      const wave = clamp(sweepCrest * 0.84 + coherentWave * 0.20 + pPush * 0.85, 0, 1.15);
      return { wave: clamp(wave, 0, 1), crest: clamp(sweepCrest + pPush * 0.65, 0, 1), pPush };
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height;
      const ws = this.opts.windStrength;
      const sp = this.opts.speedScale;
      const effDt = dt * sp;

      // 动态推进并按随机时间间隔生成新一波形态各异的麦浪（有时紧接连涌，有时短暂静谧再起大浪！）
      for (let i = this.gusts.length - 1; i >= 0; i--) {
        const g = this.gusts[i];
        g.pos += g.speed * ws * effDt;
        if (g.pos > 1.72) {
          this.gusts.splice(i, 1);
        }
      }
      this.waveSpawnTimer -= effDt * clamp(ws, 0.45, 1.65);
      if (this.waveSpawnTimer <= 0 && this.gusts.length < 4) {
        this.gusts.push(this._makeRandomWave());
        // 强随机到达间隔：约 28% 概率紧跟一道副波（双浪叠涌），其余 1.6–4.4 秒随机呼吸间隔
        this.waveSpawnTimer = Math.random() < 0.28
          ? (0.75 + Math.random() * 0.85)
          : (1.65 + Math.random() * 2.85);
      }
      // 兜底：若画面完全空波太久，适时唤起一波新风
      if (this.gusts.length === 0 && this.waveSpawnTimer > 1.1) {
        this.waveSpawnTimer = 0.7 + Math.random() * 0.5;
      }

      // 更新 11 层每一簇麦子的弹簧倾伏物理（波锋扫过处顺势伏浪泛光，过后柔弹回立！）
      const maxLi = Math.max(1, this.clumpLayers.length - 1);
      const stepDt = Math.min(effDt, 0.05);
      const waveLerp = clamp(effDt * 10.0, 0, 1);
      const crestLerp = clamp(effDt * 11.0, 0, 1);
      const microFreq = this.time * sp * (1.8 + ws * 0.8);
      const pActive = this.opts.pointer && this.pointer.active;
      const pDir = (pActive && Math.abs(this.pointer.vx) > 25) ? Math.sign(this.pointer.vx) * 0.42 : 0.30;
      const wsClamped = clamp(ws, 0.45, 1.60);
      for (let li = 0; li < this.clumpLayers.length; li++) {
        const layerDepth = li / maxLi;
        const clumps = this.clumpLayers[li];
        for (let i = 0; i < clumps.length; i++) {
          const cl = clumps[i];
          const px = cl._rootX;
          const py = cl._stepY;
          const wf = this._sampleWind(cl.u, layerDepth, px, py);

          const microSway = Math.sin(microFreq + cl.phaseOffset) * 0.035;
          const targetLean = clamp(
            (0.06 + wf.wave * 0.56 + wf.crest * 0.58 * wsClamped + wf.pPush * pDir + microSway) / cl.stiffness,
            -0.35,
            1.36
          );

          // 敏锐而丝滑的弹簧回弹：清晰传达行进波峰扫过时的「压弯 -> 弹起」律动
          const kSpring = 34.0 * cl.stiffness;
          const kDamp = 6.4;
          const acc = (targetLean - cl.lean) * kSpring - cl.leanVel * kDamp;
          cl.leanVel += acc * stepDt;
          cl.lean = clamp(cl.lean + cl.leanVel * stepDt, -0.45, 1.40);
          cl.waveEnergy += (wf.wave - cl.waveEnergy) * waveLerp;
          cl.crestGlow = (cl.crestGlow || 0) + (wf.crest - (cl.crestGlow || 0)) * crestLerp;
        }
      }

      for (const b of this.birds) {
        b.phase += effDt * b.flap;
        b.u += b.speedU * effDt;
        b.v += Math.sin(b.phase * 0.65) * 0.008 * effDt;
        if (b.u > 1.06) { b.u = -0.06; }
      }

      for (const chf of this.chaff) {
        chf.u += chf.speedU * ws * effDt;
        chf.v += (chf.speedV + Math.sin(this.time * sp * 2.5 + chf.phase) * 0.014) * effDt;
        if (chf.u > 1.04) chf.u = -0.04;
        if (chf.v < 0.38) chf.v = 0.95;
        if (chf.v > 0.98) chf.v = 0.44;
      }

      // 更新稻草人微摇与乌鸦停驻/顺滑盘旋落回状态机
      if (this.scarecrow) {
        const sc = this.scarecrow;
        const layerDepth = sc.insertLayer / maxLi;
        const wf = this._sampleWind(sc.u, layerDepth, sc.rootX, sc.rootY);
        const targetLean = clamp(0.05 + wf.wave * 0.48 + wf.crest * 0.45 * wsClamped + Math.sin(microFreq * 0.7 + sc.phaseOffset) * 0.05, -0.30, 1.15);
        const acc = (targetLean - sc.lean) * 18.0 - sc.leanVel * 5.2;
        sc.leanVel += acc * stepDt;
        sc.lean = clamp(sc.lean + sc.leanVel * stepDt, -0.35, 1.20);
        sc.waveEnergy += (wf.wave - sc.waveEnergy) * waveLerp;
        sc.crestGlow += (wf.crest - sc.crestGlow) * crestLerp;

        let perchedCount = 0;
        let flyingCount = 0;
        for (let i = 0; i < sc.crows.length; i++) {
          if (sc.crows[i].state === "perched") perchedCount++;
          else flyingCount++;
        }

        for (let i = 0; i < sc.crows.length; i++) {
          const cr = sc.crows[i];
          cr.phase += effDt * 2.6;
          if (cr.state === "perched") {
            const pt = this._scarecrowLocalToWorld(sc, sc.perches[cr.perchIdx].nx, sc.perches[cr.perchIdx].ny);
            cr.x = pt.x;
            cr.y = pt.y;
            cr.headTimer -= effDt;
            if (cr.headTimer <= 0) {
              cr.facing = -cr.facing;
              cr.headTimer = 2.0 + Math.random() * 4.5;
            }
            cr.rustleTimer -= effDt;
            if (cr.rustleTimer <= 0) {
              cr.rustle = 1.0;
              cr.rustleTimer = 3.5 + Math.random() * 6.5;
            }
            cr.rustle = Math.max(0, cr.rustle - effDt * 3.2);

            // 鼠标轻拂稻草人附近惊起 1 只乌鸦旋飞；常规周期保持至少 1 只稳停在稻草人上！
            let spooked = false;
            if (pActive) {
              const pd = Math.hypot(this.pointer.x - cr.x, this.pointer.y - cr.y);
              if (pd < Math.max(72, sc.scH * 0.36)) spooked = true;
            }
            cr.flightTimer -= effDt;
            const canLaunch = flyingCount === 0 && (sc.crows.length === 1 || perchedCount >= 2);
            if (canLaunch && (spooked || cr.flightTimer <= 0)) {
              this._launchScarecrowCrow(sc, cr);
              perchedCount--;
              flyingCount++;
            }
          } else {
            // C1 顺滑起飞 -> 麦田上空兜圈滑翔 -> 轻盈减速降落回木臂或帽檐
            cr.flightT += effDt;
            const u = clamp(cr.flightT / cr.flightDur, 0, 1);
            const ePt = this._scarecrowLocalToWorld(sc, sc.perches[cr.targetPerchIdx].nx, sc.perches[cr.targetPerchIdx].ny);
            const s = u * u * (3 - 2 * u); // smoothstep C1 连续
            const env = Math.sin(u * Math.PI);
            const prevX = cr.x, prevY = cr.y;
            cr.x = lerp(cr.startX, ePt.x, s) + Math.sin(u * Math.PI * 2) * cr.arcRadiusX * env * cr.arcDir;
            cr.y = lerp(cr.startY, ePt.y, s) - Math.pow(env, 0.85) * cr.arcClimbY - Math.sin(u * Math.PI * 3) * cr.arcClimbY * 0.08 * env;
            const dInv = 1 / Math.max(0.005, effDt);
            cr.vx = (cr.x - prevX) * dInv;
            cr.vy = (cr.y - prevY) * dInv;
            if (Math.abs(cr.vx) > 8) cr.facing = cr.vx >= 0 ? 1 : -1;
            // 起飞与降落阶段加速扑翼，高空滑翔轻舒双翼
            const flapSpeed = (u < 0.30 || u > 0.72) ? 13.5 : 6.2;
            cr.wingPhase += effDt * flapSpeed;
            if (u >= 1.0) {
              cr.state = "perched";
              cr.perchIdx = cr.targetPerchIdx;
              cr.x = ePt.x;
              cr.y = ePt.y;
              cr.vx = 0; cr.vy = 0;
              cr.rustle = 0.85;
              cr.flightTimer = sc.crows.length === 1 ? (10.0 + Math.random() * 6.0) : (6.5 + Math.random() * 8.5);
              flyingCount--;
              perchedCount++;
            }
          }
        }
      }

      this.pointer.vx *= Math.exp(-dt * 5.0);
    }

    /**
     * 64 秒从容「中央竖直日月轮换」状态机（严格先后交替，绝不日月同框！）
     * p ∈ [0, 1):
     *   [0.00, 0.12): 暖金白昼高悬 -> 准备落日（开场即见正圆金日高悬中央 + 鎏金麦浪！）
     *   [0.12, 0.32): 橘红日落 · 正圆太阳垂直沉入中央地平线以下
     *   [0.32, 0.40): 紫蓝暮昏 · 日已落尽、月尚未升（静谧空窗 + 初星亮起）
     *   [0.40, 0.56): 银月正中垂直升起 · 正圆明月从地平线中央徐徐升空
     *   [0.56, 0.68): 静谧月夜 · 正圆银月高悬中央
     *   [0.68, 0.80): 银月正中垂直沉落 · 正圆明月沉入地平线以下
     *   [0.80, 0.87): 月落微明 · 绯红拂晓空窗（月已落尽、日尚未升）
     *   [0.87, 1.00): 旭日正中垂直升起归位 -> 暖金白昼
     */
    _cycleState() {
      const p = ((this.time * this.opts.speedScale) / CYCLE_DURATION) % 1.0;
      const th = this.theme;
      const W = this.width, H = this.height;
      const orbX = W * 0.50; // 严格全程正中！不做东升西落！
      const horY = this._horizonY(orbX);
      const orbR = Math.min(W, H) * 0.140;
      // 太阳/月亮只升到中间麦丘地平线以上「露出来一点」（约露 75–80% 圆盘贴靠地平线，变色后再沉回！）
      const peakY = horY - orbR * 0.62;
      const hiddenY = horY + orbR * 1.42; // 圆顶彻底沉入远山麦丘之下

      let phaseName = "golden_day";
      let skyTop, skyHor, soilC, wheatLo, wheatMid, wheatHi;
      let starAlpha = 0, nightF = 0, duskF = 0;
      let sunVis = 0, sunY = hiddenY;
      let moonVis = 0, moonY = hiddenY;

      if (p < 0.12) {
        // 暖金白昼贴地平线低悬 -> 渐染落日金橘（升到中间露出来一点、变色后再缓缓落回！）
        phaseName = "golden_day";
        const t = smoothstep(p / 0.12);
        sunVis = 1;
        sunY = lerp(peakY, peakY + orbR * 0.16, t);
        duskF = t * 0.55;
        skyTop = mixRGB(th.daySkyTop, th.goldSkyTop, t);
        skyHor = mixRGB(th.daySkyHor, th.goldSkyHor, t);
        soilC = mixRGB(th.daySoil, th.duskSoil, t * 0.55);
        wheatLo = mixRGB(th.dayWheatLo, th.duskWheatLo, t * 0.55);
        wheatMid = mixRGB(th.dayWheatMid, th.duskWheatMid, t * 0.55);
        wheatHi = mixRGB(th.dayWheatHi, th.duskWheatHi, t * 0.55);
      } else if (p < 0.32) {
        // 橘红日落：正圆太阳沿中央竖直线缓缓沉回地平线以下
        phaseName = "sunset_descend";
        const raw = (p - 0.12) / 0.20;
        const t = smoothstep(raw);
        sunVis = raw < 0.98 ? 1 : 0;
        sunY = lerp(peakY + orbR * 0.16, hiddenY, t);
        duskF = raw < 0.55 ? lerp(0.55, 1.0, raw / 0.55) : lerp(1.0, 0.45, (raw - 0.55) / 0.45);
        nightF = raw > 0.65 ? smoothstep((raw - 0.65) / 0.35) * 0.45 : 0;
        if (raw < 0.55) {
          const k = smoothstep(raw / 0.55);
          skyTop = mixRGB(th.goldSkyTop, th.duskSkyTop, k);
          skyHor = mixRGB(th.goldSkyHor, th.duskSkyHor, k);
          soilC = mixRGB(th.daySoil, th.duskSoil, 0.55 + 0.45 * k);
          wheatLo = mixRGB(th.dayWheatLo, th.duskWheatLo, 0.55 + 0.45 * k);
          wheatMid = mixRGB(th.dayWheatMid, th.duskWheatMid, 0.55 + 0.45 * k);
          wheatHi = mixRGB(th.dayWheatHi, th.duskWheatHi, 0.55 + 0.45 * k);
        } else {
          const k = smoothstep((raw - 0.55) / 0.45);
          skyTop = mixRGB(th.duskSkyTop, th.twiSkyTop, k);
          skyHor = mixRGB(th.duskSkyHor, th.twiSkyHor, k);
          soilC = mixRGB(th.duskSoil, th.nightSoil, k * 0.55);
          wheatLo = mixRGB(th.duskWheatLo, th.nightWheatLo, k * 0.55);
          wheatMid = mixRGB(th.duskWheatMid, th.nightWheatMid, k * 0.55);
          wheatHi = mixRGB(th.duskWheatHi, th.nightWheatHi, k * 0.55);
        }
      } else if (p < 0.40) {
        // 紫蓝暮昏：太阳已彻底落尽、月亮尚未升起（严格无同框过渡空窗，后半程初透极轻启明星光）
        phaseName = "twilight_gap";
        const t = smoothstep((p - 0.32) / 0.08);
        duskF = lerp(0.45, 0, t);
        nightF = lerp(0.45, 0.92, t);
        starAlpha = smoothstep((p - 0.35) / 0.05) * 0.22;
        skyTop = mixRGB(th.twiSkyTop, th.nightSkyTop, t);
        skyHor = mixRGB(th.twiSkyHor, th.nightSkyHor, t);
        soilC = mixRGB(th.duskSoil, th.nightSoil, 0.55 + 0.45 * t);
        wheatLo = mixRGB(th.duskWheatLo, th.nightWheatLo, 0.55 + 0.45 * t);
        wheatMid = mixRGB(th.duskWheatMid, th.nightWheatMid, 0.55 + 0.45 * t);
        wheatHi = mixRGB(th.duskWheatHi, th.nightWheatHi, 0.55 + 0.45 * t);
      } else if (p < 0.56) {
        // 银月正中垂直升起：正圆明月从地平线中央徐徐升起，一点点清雅夜星随之渐次亮起！
        phaseName = "moonrise_ascend";
        const t = smoothstep((p - 0.40) / 0.16);
        moonVis = 1;
        moonY = lerp(hiddenY, peakY, t);
        nightF = lerp(0.92, 1.0, t);
        starAlpha = lerp(0.22, 1.0, smoothstep(clamp(t * 1.38, 0, 1)));
        skyTop = th.nightSkyTop;
        skyHor = th.nightSkyHor;
        soilC = th.nightSoil;
        wheatLo = th.nightWheatLo;
        wheatMid = th.nightWheatMid;
        wheatHi = th.nightWheatHi;
      } else if (p < 0.68) {
        // 静谧月夜：正圆明月高悬中央，一点点夜星清雅闪烁
        phaseName = "moonlit_night";
        const t = (p - 0.56) / 0.12;
        moonVis = 1;
        moonY = peakY + Math.sin(t * Math.PI) * (-H * 0.012);
        nightF = 1.0;
        starAlpha = 1.0;
        skyTop = th.nightSkyTop;
        skyHor = th.nightSkyHor;
        soilC = th.nightSoil;
        wheatLo = th.nightWheatLo;
        wheatMid = th.nightWheatMid;
        wheatHi = th.nightWheatHi;
      } else if (p < 0.80) {
        // 银月正中垂直沉落：正圆明月沿中央缓缓沉入地平线以下，夜星随月沉渐隐
        phaseName = "moonset_descend";
        const raw = (p - 0.68) / 0.12;
        const t = smoothstep(raw);
        moonVis = raw < 0.98 ? 1 : 0;
        moonY = lerp(peakY, hiddenY, t);
        nightF = lerp(1.0, 0.65, t);
        starAlpha = lerp(1.0, 0.14, t);
        skyTop = mixRGB(th.nightSkyTop, th.twiSkyTop, t * 0.75);
        skyHor = mixRGB(th.nightSkyHor, th.twiSkyHor, t * 0.75);
        soilC = mixRGB(th.nightSoil, th.dawnSoil, t * 0.30);
        wheatLo = mixRGB(th.nightWheatLo, th.dawnWheatLo, t * 0.30);
        wheatMid = mixRGB(th.nightWheatMid, th.dawnWheatMid, t * 0.30);
        wheatHi = mixRGB(th.nightWheatHi, th.dawnWheatHi, t * 0.30);
      } else if (p < 0.87) {
        // 月落微明 · 绯红拂晓空窗（月亮已彻底落尽，太阳尚未升起，残星平滑淡出归零）
        phaseName = "dawn_gap";
        const t = smoothstep((p - 0.80) / 0.07);
        nightF = lerp(0.65, 0.15, t);
        duskF = lerp(0.15, 0.85, t);
        starAlpha = lerp(0.14, 0.0, smoothstep((p - 0.80) / 0.055));
        skyTop = mixRGB(th.twiSkyTop, th.dawnSkyTop, t);
        skyHor = mixRGB(th.twiSkyHor, th.dawnSkyHor, t);
        soilC = mixRGB(th.nightSoil, th.dawnSoil, 0.30 + 0.70 * t);
        wheatLo = mixRGB(th.nightWheatLo, th.dawnWheatLo, 0.30 + 0.70 * t);
        wheatMid = mixRGB(th.nightWheatMid, th.dawnWheatMid, 0.30 + 0.70 * t);
        wheatHi = mixRGB(th.nightWheatHi, th.dawnWheatHi, 0.30 + 0.70 * t);
      } else {
        // 旭日正中垂直升起：正圆太阳从正中地平线缓缓升起回到白昼高悬（白昼严格无星）
        phaseName = "sunrise_ascend";
        const t = smoothstep((p - 0.87) / 0.13);
        sunVis = 1;
        sunY = lerp(hiddenY, peakY, t);
        nightF = lerp(0.15, 0.0, t);
        duskF = lerp(0.85, 0.0, t);
        starAlpha = 0;
        skyTop = mixRGB(th.dawnSkyTop, th.daySkyTop, t);
        skyHor = mixRGB(th.dawnSkyHor, th.daySkyHor, t);
        soilC = mixRGB(th.dawnSoil, th.daySoil, t);
        wheatLo = mixRGB(th.dawnWheatLo, th.dayWheatLo, t);
        wheatMid = mixRGB(th.dawnWheatMid, th.dayWheatMid, t);
        wheatHi = mixRGB(th.dawnWheatHi, th.dayWheatHi, t);
      }

      const activeOrb = sunVis > 0 ? "sun" : (moonVis > 0 ? "moon" : "none");
      const orbY = activeOrb === "sun" ? sunY : (activeOrb === "moon" ? moonY : hiddenY);
      // 太阳/月亮露在地平线以上的光照强度因子（用于联动麦簇受光与大气光晕）
      const orbElevation = activeOrb === "none" ? 0 : clamp((horY + orbR - orbY) / (orbR * 2.2), 0, 1);

      return {
        p, phaseName,
        skyTop, skyHor, soilC, wheatLo, wheatMid, wheatHi,
        starAlpha, nightF, duskF,
        orbX, orbY, orbR, horY,
        activeOrb, sunVis, moonVis, sunY, moonY, orbElevation,
      };
    }

    getCycleState() {
      const cy = this._cycleState();
      return {
        p: cy.p,
        phaseName: cy.phaseName,
        activeOrb: cy.activeOrb,
        sunVis: cy.sunVis,
        moonVis: cy.moonVis,
        starAlpha: cy.starAlpha,
        nightF: cy.nightF,
        duskF: cy.duskF,
        orbElevation: cy.orbElevation,
        starCount: this.stars.length,
        orbX: cy.orbX,
        orbY: cy.orbY,
        orbR: cy.orbR,
        horY: cy.horY,
      };
    }

    getBlockStats() {
      const st = this._lastBlockStats;
      return {
        small: st.small,
        medium: st.medium,
        large: st.large,
        total: st.total,
        minW: st.minW,
        maxW: st.maxW,
        avgWByTier: st.avgWByTier.slice(),
        blockScale: st.blockScale,
        cw: st.cw,
        ch: st.ch,
      };
    }

    getScarecrowDiagnostics() {
      const sc = this.scarecrow;
      const H = Math.max(1, this.height || 1080);
      const minY0 = this._minHillY0 || this._fastHillY(0, 0.5);
      const fieldTopY = Math.max(0, Math.min(H * 0.24, minY0 - this.ch * 4));
      if (!sc) {
        return {
          seed: this.opts.seed,
          archetype: this.terrainArchetype,
          hasScarecrow: false,
          minHillYFrac: Number((minY0 / H).toFixed(4)),
          fieldTopYFrac: Number((fieldTopY / H).toFixed(4)),
        };
      }
      let perched = 0, flying = 0;
      for (let i = 0; i < sc.crows.length; i++) {
        if (sc.crows[i].state === "perched") perched++;
        else flying++;
      }
      return {
        seed: this.opts.seed,
        archetype: this.terrainArchetype,
        hasScarecrow: true,
        depthTier: sc.depthTier,
        insertLayer: sc.insertLayer,
        u: Number(sc.u.toFixed(3)),
        hScale: Number(sc.hScale.toFixed(3)),
        crowCount: sc.crows.length,
        perchedCount: perched,
        flyingCount: flying,
        minHillYFrac: Number((minY0 / H).toFixed(4)),
        fieldTopYFrac: Number((fieldTopY / H).toFixed(4)),
      };
    }

    _updateSkyFieldCanvases(cy) {
      const sKey = `${cy.skyTop[0]},${cy.skyTop[1]},${cy.skyTop[2]}|${cy.skyHor[0]},${cy.skyHor[1]},${cy.skyHor[2]}`;
      if (this._skyGradCanvas && this._skyGradCtx && this._skyGradKey !== sKey) {
        this._skyGradKey = sKey;
        const gctx = this._skyGradCtx;
        const h = this._skyGradCanvas.height;
        const t0 = cy.skyTop, t1 = cy.skyHor;
        const cut = Math.max(1, Math.round(h * 0.62));
        for (let y = 0; y < h; y++) {
          const f = y < cut ? y / cut : 1.0;
          const r = (t0[0] + (t1[0] - t0[0]) * f + 0.5) | 0;
          const g = (t0[1] + (t1[1] - t0[1]) * f + 0.5) | 0;
          const b = (t0[2] + (t1[2] - t0[2]) * f + 0.5) | 0;
          gctx.fillStyle = `rgb(${r},${g},${b})`;
          gctx.fillRect(0, y, 2, 1);
        }
      }
      const fKey = `${cy.soilC[0]},${cy.soilC[1]},${cy.soilC[2]}|${cy.wheatLo[0]},${cy.wheatLo[1]},${cy.wheatLo[2]}`;
      if (this._fieldGradCanvas && this._fieldGradCtx && this._fieldGradKey !== fKey) {
        this._fieldGradKey = fKey;
        const fctx = this._fieldGradCtx;
        const h = this._fieldGradCanvas.height;
        const c0 = mixRGB(cy.wheatLo, cy.soilC, 0.52);
        const c1 = mixRGB(cy.soilC, cy.wheatLo, 0.24);
        const c2 = mixRGB(cy.soilC, cy.wheatLo, 0.14);
        const mid = Math.round(h * 0.45);
        fctx.clearRect(0, 0, 2, h);
        for (let y = 0; y < h; y++) {
          let rgb, a;
          if (y <= mid) {
            const f = y / Math.max(1, mid);
            rgb = mixRGB(c0, c1, f);
            a = 0.94 + 0.05 * f;
          } else {
            const f = (y - mid) / Math.max(1, h - 1 - mid);
            rgb = mixRGB(c1, c2, f);
            a = 0.99 + 0.01 * f;
          }
          fctx.fillStyle = rgbStr(rgb, a);
          fctx.fillRect(0, y, 2, 1);
        }
      }
    }

    _updateWheatLuts(cy) {
      const th = this.theme;
      const ar = this.opts.accentRate;
      const isNight = cy.nightF > 0.55 ? 1 : 0;
      const key = `${this.opts.theme}|${isNight}|${ar.toFixed(2)}|${cy.skyHor[0]},${cy.skyHor[1]},${cy.skyHor[2]}|${cy.soilC[0]},${cy.soilC[1]},${cy.soilC[2]}|${cy.wheatLo[0]},${cy.wheatLo[1]},${cy.wheatLo[2]}|${cy.wheatMid[0]},${cy.wheatMid[1]},${cy.wheatMid[2]}|${cy.wheatHi[0]},${cy.wheatHi[1]},${cy.wheatHi[2]}`;
      if (this._lutKey === key && this._wheatLuts) return this._wheatLuts;
      this._lutKey = key;

      const accents = isNight ? th.nightAccents : th.accents;
      const layerN = Math.max(1, this.clumpLayers.length);
      const maxLi = Math.max(1, layerN - 1);
      const layers = new Array(layerN);

      const baseHorizonRgb = mixRGB(cy.wheatLo, cy.soilC, 0.52);
      // 12 层极柔和连续羽化地平线薄带（从 -2.0*ch 到 +2.2*ch 平滑融进天际，彻底告别硬线条与 3 道台阶边！）
      const featherCount = 12;
      const featherDys = new Float32Array(featherCount);
      const featherFills = new Array(featherCount);
      for (let i = 0; i < featherCount; i++) {
        const f = i / (featherCount - 1); // 0=最上最淡(-2.0ch) -> 1=最下融入实底(+2.1ch)
        featherDys[i] = lerp(-2.0, 2.1, f);
        const skyMix = clamp(0.76 * (1 - f) + 0.08, 0.06, 0.80);
        const alpha = clamp(0.032 + Math.pow(f, 1.35) * 0.145, 0.03, 0.19);
        featherFills[i] = rgbStr(mixRGB(baseHorizonRgb, cy.skyHor, skyMix), alpha);
      }
      // 叠在最远两层麦穗之上的 5 道极轻大气雾带，令远坡轮廓像暮雾般自然隐入天空
      const mistCount = 5;
      const mistDys = [-1.6, -0.7, 0.2, 1.1, 2.1];
      const mistFills = [
        rgbStr(cy.skyHor, 0.065),
        rgbStr(cy.skyHor, 0.085),
        rgbStr(cy.skyHor, 0.075),
        rgbStr(cy.skyHor, 0.055),
        rgbStr(cy.skyHor, 0.035),
      ];
      const horDownCell = new Array(8);
      const horDownGlyph = new Array(8);
      const horUpCell = new Array(4);
      const horUpGlyph = new Array(8);
      const horBaseMix = mixRGB(cy.skyHor, cy.wheatLo, 0.42);
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        horDownCell[i] = rgbStr(mixRGB(horBaseMix, baseHorizonRgb, 0.25 + 0.65 * u), clamp((0.12 + 0.30 * u), 0.08, 0.42));
        horDownGlyph[i] = rgbStr(mixRGB(cy.wheatMid, cy.skyHor, clamp(0.70 - u * 0.32, 0.32, 0.74)), clamp(0.16 + 0.20 * (1 - u * 0.5), 0.10, 0.36));
        horUpGlyph[i] = rgbStr(mixRGB(cy.wheatMid, cy.skyHor, 0.58 + u * 0.34), clamp((1 - u) * (1 - u * 0.5) * 0.28, 0.04, 0.28));
      }
      for (let i = 0; i < 4; i++) {
        const up = (i / 3) * 0.34;
        horUpCell[i] = rgbStr(mixRGB(cy.wheatLo, cy.skyHor, 0.68 + up * 0.26), clamp(0.13 * (1 - up * 2.5), 0.03, 0.13));
      }

      const crestWhiteMix = 0.26 * (1 - cy.nightF * 0.35);
      const accBlend = clamp(0.66 + 0.12 * ar, 0.62, 0.92);

      for (let li = 0; li < layerN; li++) {
        const layerDepth = li / maxLi;
        const persp = Math.pow(layerDepth, 1.12);
        const haze = li === 0 ? 0.44 : (li === 1 ? 0.30 : (li === 2 ? 0.18 : (li === 3 ? 0.08 : 0)));
        const ridgeShadow = mixRGB(cy.soilC, [4, 4, 6], 0.36 - layerDepth * 0.10);

        const rectStyles = new Array(this._RECT_BUCKET_COUNT);
        const glyphStyles = new Array(this._GLYPH_BUCKET_COUNT);
        const headBaseA = lerp(0.68, 0.97, persp);
        const stemBaseA = lerp(0.56, 0.86, persp);
        const microBaseA = lerp(0.54, 0.86, persp);
        const headGScale = lerp(0.76, 1.0, persp);
        const stemGScale = lerp(0.72, 1.0, persp);

        for (let b = 0; b < 16; b++) {
          const shade = (b + 0.5) / 16;
          let rgb = shade < 0.48
            ? mixRGB(cy.wheatLo, cy.wheatMid, shade / 0.48)
            : mixRGB(cy.wheatMid, cy.wheatHi, (shade - 0.48) / 0.52);
          let crestRgb = mixRGB(rgb, [255, 250, 232], crestWhiteMix);
          if (haze > 0) {
            rgb = mixRGB(rgb, cy.skyHor, haze);
            crestRgb = mixRGB(crestRgb, cy.skyHor, haze);
          }
          const hgRgb = mixRGB(rgb, [255, 252, 232], clamp(0.24 + shade * 0.50 + 0.08, 0.18, 0.90));
          const sgRgb = mixRGB(rgb, cy.wheatHi, clamp(shade * 0.46 + 0.06, 0.10, 0.68));
          // 远层与小微粒省略亚像素 fillText，将等效字符高光预融进基底色块（单次 fillRect 达成等亮度！）
          const bakeMix = li <= 4 ? 0.18 : 0.14;
          const headBaked = li <= 4 ? mixRGB(rgb, hgRgb, bakeMix) : rgb;
          const crestBaked = li <= 4 ? mixRGB(crestRgb, hgRgb, bakeMix) : crestRgb;
          const stemBaked = li <= 6 ? mixRGB(rgb, sgRgb, 0.14) : rgb;
          const microBaked = mixRGB(rgb, hgRgb, 0.16);
          rectStyles[b]      = rgbStr(headBaked, clamp(headBaseA * (0.84 + 0.16 * shade), 0.24, 0.98));
          rectStyles[16 + b] = rgbStr(stemBaked, clamp(stemBaseA * (0.72 + 0.28 * shade), 0.24, 0.98));
          rectStyles[32 + b] = rgbStr(microBaked, clamp(microBaseA * (0.76 + 0.24 * shade), 0.24, 0.96));
          rectStyles[48 + b] = rgbStr(crestBaked, clamp(headBaseA * (0.86 + 0.14 * shade), 0.24, 0.98));
          glyphStyles[b]      = rgbStr(hgRgb, clamp((0.52 + 0.36 * shade) * headGScale, 0.38, 0.98));
          glyphStyles[16 + b] = rgbStr(sgRgb, clamp((0.28 + 0.42 * shade) * stemGScale, 0.18, 0.80));
        }

        const midWheat = haze > 0 ? mixRGB(cy.wheatMid, cy.skyHor, haze) : cy.wheatMid;
        for (let ai = 0; ai < 5; ai++) {
          const picked = accents[ai % accents.length];
          const accCell = mixRGB(midWheat, picked, accBlend);
          const accGlyph = mixRGB(picked, [255, 255, 255], 0.30);
          rectStyles[64 + ai] = rgbStr(accCell, clamp(headBaseA * 0.94, 0.34, 0.98));
          glyphStyles[32 + ai] = rgbStr(accGlyph, clamp(0.84 * headGScale, 0.48, 0.98));
        }

        layers[li] = {
          persp,
          layerDepth,
          rectStyles,
          glyphStyles,
          bandFill: rgbStr(ridgeShadow, 0.11 + layerDepth * 0.05),
          aoFill: rgbStr(ridgeShadow, 0.34 + layerDepth * 0.12),
          dropFill: rgbStr(ridgeShadow, clamp(0.24 * persp, 0.08, 0.26)),
        };
      }

      this._wheatLuts = {
        layers,
        featherDys,
        featherFills,
        mistDys,
        mistFills,
        horDownCell,
        horDownGlyph,
        horUpCell,
        horUpGlyph,
      };
      return this._wheatLuts;
    }

    // 绘制正圆活码太阳或正圆活码明月（内部代码流转、外缘柔散微码、严格被远山麦丘遮挡）
    _renderCelestialOrb(ctx, cy) {
      if (cy.activeOrb === "none") return;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const isMoon = cy.activeOrb === "moon";
      const orbX = cy.orbX, orbY = cy.orbY, orbR = cy.orbR;
      const coreC = isMoon ? th.moonCore : th.sunCore;
      const midC = isMoon ? th.moonMid : th.sunMid;
      const edgeC = isMoon ? th.moonEdge : th.sunEdge;
      const t = this.time * this.opts.speedScale;

      // 柔和大气光晕 / 月晕（复用预烘焙径向精灵，稳态 0 createRadialGradient！）
      const haloSprite = isMoon ? this._moonHaloSprite : this._sunHaloSprite;
      if (cy.orbElevation > 0.02 && haloSprite) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = cy.orbElevation;
        const haloR = orbR * (isMoon ? 3.2 : 3.8);
        ctx.drawImage(haloSprite, orbX - haloR, orbY - haloR, haloR * 2, haloR * 2);
        ctx.restore();
      }

      // 正圆活码盘面（太阳：日珥漩涡活码；月亮：玉盘月海清辉活码）
      const LIVE_GLYPHS = isMoon ? "@#O8S%t;:." : "@#8SX%t;:.,";
      const c0 = Math.max(0, Math.floor((orbX - orbR * 1.24) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((orbX + orbR * 1.24) / cw));
      const r0 = Math.max(0, Math.floor((orbY - orbR * 1.24) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((orbY + orbR * 1.24) / ch));
      const arOrb = this.opts.accentRate;
      const orbAccPool = isMoon ? th.nightAccents : th.accents;
      const orbAccTick = Math.floor(t * 2.2);
      const shimTick = Math.floor(t * (isMoon ? 3.0 : 5.0));

      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, py = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, px = x0 + cw * 0.5;
          const horLineY = this._horizonY(px);
          const horFade = clamp((horLineY + ch * 0.9 - py) / (ch * 1.9), 0, 1);
          if (horFade <= 0.02) continue;
          const dx = px - orbX, dy = py - orbY;
          const d = Math.hypot(dx, dy) / orbR;
          if (d > 1.20) continue;

          const ang = Math.atan2(dy, dx);
          const flow = isMoon
            ? (0.5 + 0.5 * Math.sin(dx * 0.045 + dy * 0.032 - t * 0.9 + Math.cos(d * 5.2) * 1.2))
            : (0.5 + 0.5 * Math.sin(d * 7.5 - t * 2.1 + ang * 3.0));
          const shimmer = hash3(col, r, shimTick);

          if (d <= 1.0) {
            const c1Mix = d < 0.55 ? mixRGB(coreC, midC, d / 0.55) : mixRGB(midC, edgeC, (d - 0.55) / 0.45);
            const crater = isMoon ? (0.86 + 0.14 * Math.sin(dx * 0.06 - dy * 0.05 + 1.4)) : 1.0;
            const fillA = clamp((0.36 + 0.42 * (1 - d * 0.72) + 0.10 * flow) * crater, 0.24, 0.90) * horFade;
            ctx.fillStyle = rgbStr(c1Mix, fillA);
            const sx0 = this._colX ? this._colX[col] : x0;
            const sy0 = this._rowY ? this._rowY[r] : y0;
            const sw0 = this._colX ? (this._colX[col + 1] - sx0) : cw;
            const sh0 = this._rowY ? (this._rowY[r + 1] - sy0) : ch;
            ctx.fillRect(sx0, sy0, sw0, sh0);

            const glyphC = mixRGB(coreC, [255, 255, 255], 0.42 * (1 - d * 0.8));
            ctx.fillStyle = rgbStr(glyphC, clamp(0.70 + 0.28 * flow, 0.55, 0.98) * horFade);
            const gIdx = clamp(Math.floor((d * 0.48 + (1 - flow) * 0.28 + shimmer * 0.24) * 6.5), 0, 6);
            ctx.fillText(LIVE_GLYPHS[gIdx], px, py + 1);
          } else {
            const a = clamp(((1.20 - d) / 0.20) * (0.38 + 0.48 * flow), 0, 0.62) * horFade;
            const useOrbAcc = arOrb > 0.01 && hash3(col * 3 + 7, r * 5 + 11, orbAccTick) < clamp(0.18 * arOrb, 0, 0.52);
            ctx.fillStyle = rgbStr(useOrbAcc ? orbAccPool[(col + r) % orbAccPool.length] : edgeC, useOrbAcc ? clamp(a * 1.4, 0.25, 0.90) : a);
            ctx.fillText(a > 0.30 ? ":" : ".", px, py + 1);
          }
        }
      }
    }

    // 绘制一整片无缝衔接的 11 层麦海 + 按景深精准穿插的田间稻草人与乌鸦（远景离屏 30Hz，中近景与稻草人全量 60Hz！）
    _renderWheatClumps(ctx, cy) {
      const W = this.width, H = this.height;
      const luts = this._updateWheatLuts(cy);
      this._frameIdx = (this._frameIdx + 1) | 0;
      const pActive = Boolean(this.opts.pointer && this.pointer.active);
      const sc = this.scarecrow;
      const scLayer = sc ? sc.insertLayer : -1;
      const farSplit = sc ? Math.min(5, scLayer + 1) : Math.min(5, this.clumpLayers.length);
      const bigJump = Math.abs(this.time - this._lastFarWheatTime) > 0.12;
      const needFarRefresh = !this._farWheatCanvas || !this._farWheatCtx
        || this._farWheatDirty || bigJump || pActive || ((this._frameIdx & 1) === 0);

      const combineStats = (list) => {
        let c0 = 0, c1 = 0, c2 = 0, w0 = 0, w1 = 0, w2 = 0, minW = Infinity, maxW = 0;
        for (let i = 0; i < list.length; i++) {
          const s = list[i];
          if (!s) continue;
          c0 += s.c0; c1 += s.c1; c2 += s.c2;
          w0 += s.w0; w1 += s.w1; w2 += s.w2;
          if (s.minW < minW) minW = s.minW;
          if (s.maxW > maxW) maxW = s.maxW;
        }
        this._lastBlockStats = {
          small: c0,
          medium: c1,
          large: c2,
          total: c0 + c1 + c2,
          minW: Number.isFinite(minW) ? Number(minW.toFixed(2)) : 0,
          maxW: Number(maxW.toFixed(2)),
          avgWByTier: [
            c0 ? Number((w0 / c0).toFixed(2)) : 0,
            c1 ? Number((w1 / c1).toFixed(2)) : 0,
            c2 ? Number((w2 / c2).toFixed(2)) : 0,
          ],
          blockScale: this.opts.blockScale,
          cw: this.cw,
          ch: this.ch,
        };
      };

      if (this._farWheatCanvas && this._farWheatCtx) {
        if (needFarRefresh) {
          const fctx = this._farWheatCtx;
          fctx.clearRect(0, 0, W, H);
          fctx.textAlign = "center";
          fctx.textBaseline = "middle";
          this._farBlockStats = this._renderWheatRange(fctx, cy, luts, 0, farSplit, true);
          this._farWheatDirty = false;
          this._lastFarWheatTime = this.time;
        }
        ctx.drawImage(this._farWheatCanvas, 0, 0, W, H);

        if (sc && scLayer < farSplit) {
          // 远景稻草人：已由 0..scLayer 麦海衬底，现 60Hz 绘稻草人，再绘 scLayer+1..10 前景麦海自然遮挡木杆下端！
          this._renderScarecrow(ctx, cy);
          const nearStats = this._renderWheatRange(ctx, cy, luts, farSplit, this.clumpLayers.length, false);
          combineStats([this._farBlockStats, nearStats]);
        } else if (sc && scLayer >= farSplit) {
          // 中/近景稻草人：先绘 farSplit..scLayer 背后麦海 -> 60Hz 绘稻草人 -> 再绘 scLayer+1..10 前排麦海自然遮挡杆脚与衣角！
          const midStats = this._renderWheatRange(ctx, cy, luts, farSplit, scLayer + 1, false);
          this._renderScarecrow(ctx, cy);
          const frontStats = this._renderWheatRange(ctx, cy, luts, scLayer + 1, this.clumpLayers.length, false);
          combineStats([this._farBlockStats, midStats, frontStats]);
        } else {
          const nearStats = this._renderWheatRange(ctx, cy, luts, farSplit, this.clumpLayers.length, false);
          combineStats([this._farBlockStats, nearStats]);
        }
      } else {
        if (sc) {
          const backS = this._renderWheatRange(ctx, cy, luts, 0, scLayer + 1, true);
          this._renderScarecrow(ctx, cy);
          const frontS = this._renderWheatRange(ctx, cy, luts, scLayer + 1, this.clumpLayers.length, false);
          combineStats([backS, frontS]);
        } else {
          const st = this._renderWheatRange(ctx, cy, luts, 0, this.clumpLayers.length, true);
          combineStats([st]);
        }
      }
    }

    // 渲染地道乡村 ASCII 稻草人（宽檐草帽 + 无五官粗麻头 + 歪斜十字木杆 + 破旧布衣 + 随风摇曳稻草须）及停驻乌鸦
    _renderScarecrow(ctx, cy) {
      const sc = this.scarecrow;
      if (!sc) return;
      const th = this.theme, cw = this.cw, H = this.height;
      const isMono = this.opts.theme === "ink_mono";
      const isRose = this.opts.theme === "rose_dusk";
      const nightF = cy.nightF;
      const scH = sc.scH;
      const persp = clamp(sc.insertLayer / 10, 0.15, 0.95);
      const haze = sc.depthTier === "far" ? 0.20 : (sc.depthTier === "mid" ? 0.08 : 0.01);
      const t = this.time * this.opts.speedScale;
      const tick = (t * 2.2) | 0;

      // 主题与昼夜联动色板（逆光深沉剪影 + 朝阳暖金/冷银轮廓光，远/中/近景在 100% 近视柔焦下均一眼可辨！）
      let woodDark, woodMid, woodRim, coatDark, coatMid, coatRim, hatDark, hatMid, hatRim, burlapC, strawC, strawHi;
      if (isMono) {
        woodDark = [8, 8, 10]; woodMid = [22, 22, 26]; woodRim = [148, 148, 156];
        coatDark = sc.coatTint === 0 ? [10, 10, 14] : [18, 18, 22];
        coatMid  = sc.coatTint === 0 ? [34, 34, 40] : [48, 48, 54];
        coatRim  = [176, 176, 186];
        burlapC  = [66, 66, 72];
        hatDark  = [28, 28, 32]; hatMid = [94, 94, 102]; hatRim = [218, 218, 226];
        strawC   = [148, 148, 154]; strawHi = [226, 226, 232];
      } else {
        const sunRimC = nightF > 0.55 ? th.moonCore : (isRose ? [255, 172, 138] : [255, 212, 118]);
        woodDark = mixRGB([22, 13, 8], [8, 10, 18], nightF * 0.85);
        woodMid  = mixRGB([52, 31, 18], [18, 22, 36], nightF * 0.82);
        woodRim  = mixRGB(woodMid, sunRimC, 0.45);

        const rawCoat = sc.coatTint === 0
          ? [[16, 20, 32], [38, 46, 64]]     // 逆光深蓝靛粗布农衣
          : (sc.coatTint === 1
            ? [[36, 16, 10], [74, 36, 20]]   // 逆光深棕褐粗麻衣
            : [[20, 22, 14], [46, 48, 30]]); // 逆光深橄榄褐农衣
        coatDark = mixRGB(rawCoat[0], [8, 10, 20], nightF * 0.85);
        coatMid  = mixRGB(rawCoat[1], [18, 24, 42], nightF * 0.82);
        coatRim  = mixRGB(coatMid, sunRimC, 0.46);

        burlapC  = mixRGB([96, 70, 42], [28, 36, 56], nightF * 0.80);
        hatDark  = mixRGB([62, 40, 18], [18, 24, 42], nightF * 0.82);
        hatMid   = mixRGB([148, 102, 40], [48, 60, 90], nightF * 0.82);
        hatRim   = mixRGB(hatMid, sunRimC, 0.62);
        strawC   = mixRGB(cy.wheatMid, [238, 192, 92], isRose ? 0.25 : 0.42);
        strawHi  = mixRGB(cy.wheatHi, sunRimC, 0.50);
      }

      const applyHaze = (rgb) => (haze > 0.005 ? mixRGB(rgb, cy.skyHor, haze) : rgb);
      const cWoodD = rgbStr(applyHaze(woodDark), 0.96);
      const cWoodM = rgbStr(applyHaze(woodMid), 0.95);
      const cWoodR = rgbStr(applyHaze(woodRim), 0.90);
      const cCoatD = rgbStr(applyHaze(coatDark), 0.96);
      const cCoatM = rgbStr(applyHaze(coatMid), 0.94);
      const cCoatR = rgbStr(applyHaze(coatRim), 0.90);
      const cBurl  = rgbStr(applyHaze(burlapC), 0.95);
      const cHatD  = rgbStr(applyHaze(hatDark), 0.96);
      const cHatM  = rgbStr(applyHaze(hatMid), 0.95);
      const cHatR  = rgbStr(applyHaze(hatRim), 0.92);
      const cStraw = rgbStr(applyHaze(strawC), 0.92);
      const cStrawHi = rgbStr(applyHaze(strawHi), 0.95);

      const sunSide = sc.u < 0.5 ? 1 : -1; // 面向中央日月的一侧自带暖金/冷银轮廓光！
      // 块粒步长随景深自适应且按 scH/blk 密排无空洞，近景饱满织密不散点，远景精致凝练！
      const blk = clamp(scH * 0.036, 4.4, Math.max(10.5, cw * 1.18));
      const blkH = blk * 1.16;
      const stepN = Math.max(0.020, (blk * 0.90) / Math.max(60, scH));
      const stepNY = Math.max(0.024, (blkH * 0.88) / Math.max(60, scH));
      const fontPx = Math.max(6, Math.round(blk * 0.98));
      const useText = sc.depthTier !== "far" || blk >= 5.5;

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (useText) ctx.font = `700 ${fontPx}px Consolas, "Cascadia Mono", monospace`;

      const put = (nx, ny, wMul, hMul, fillCss, glCss, glChar) => {
        const pt = this._scarecrowLocalToWorld(sc, nx, ny);
        const bw = blk * wMul, bh = blkH * hMul;
        ctx.fillStyle = fillCss;
        ctx.fillRect(pt.x - bw * 0.5, pt.y - bh * 0.5, bw, bh);
        if (useText && glChar) {
          ctx.fillStyle = glCss;
          ctx.fillText(glChar, pt.x, pt.y + 0.5);
        }
      };

      // 1) 歪斜插地木立杆（自地面以下密排延伸至草帽下，无缝隙）
      const postSteps = Math.max(16, Math.ceil(0.88 / stepNY));
      for (let i = 0; i <= postSteps; i++) {
        const ny = lerp(0.08, -0.79, i / postSteps);
        put(0, ny, 1.12, 1.18, i % 3 === 0 ? cWoodD : cWoodM, cWoodR, i % 2 === 0 ? "|" : "#");
        if (sc.depthTier === "near") {
          put(sunSide * (stepN * 0.55), ny, 0.48, 1.12, cWoodR, null, null);
        }
      }

      // 2) 略微倾角的宽展十字木臂（两端大幅探出破旧衣袖，经典 T 字稻草人剪影，供乌鸦稳停！）
      const armSteps = Math.max(18, Math.ceil(1.00 / stepN));
      for (let i = 0; i <= armSteps; i++) {
        const nx = lerp(-0.50, 0.50, i / armSteps);
        const ny = -0.680 + sc.armTilt * nx;
        const exposed = Math.abs(nx) > 0.31;
        put(nx, ny, 1.16, exposed ? 0.90 : 1.10, exposed ? cWoodD : cWoodM, cWoodR, exposed ? "=" : "#");
      }

      // 3) 破旧粗布衣/田间披肩与挂在十字木臂上的宽松衣袖（按 stepN/stepNY 密排织就，近景饱满厚实无镂空网眼！）
      const windBillow = sc.lean * 0.045;
      const coatRows = Math.max(7, Math.ceil(0.38 / stepNY));
      for (let ri = 0; ri < coatRows; ri++) {
        const v = ri / Math.max(1, coatRows - 1); // 0=肩线 -> 1=破旧衣摆
        const ny = lerp(-0.685, -0.31, v);
        const halfW = sc.coatStyle === 0
          ? lerp(0.168, 0.148, v) + Math.sin(v * 3.1) * 0.022
          : lerp(0.18, 0.245, v);
        const colsN = Math.max(5, Math.ceil((halfW * 2) / stepN));
        const swayX = windBillow * v * v;
        for (let ci = 0; ci <= colsN; ci++) {
          const frac = (ci / colsN) * 2 - 1;
          if (v > 0.86 && hash3(ci * 7 + sc.coatTint, ri, this.opts.seed) < 0.34) continue;
          const nx = frac * halfW + swayX;
          const onSunEdge = (frac * sunSide) > 0.62;
          const isBelt = Math.abs(v - 0.52) < 0.085;
          const fillC = isBelt ? cWoodD : (onSunEdge ? cCoatR : (frac * sunSide > -0.15 ? cCoatM : cCoatD));
          const gl = isBelt ? "=" : (onSunEdge ? "%" : ((ci + ri) % 2 === 0 ? "#" : "W"));
          put(nx, ny, 1.18, 1.18, fillC, onSunEdge ? cStrawHi : cCoatR, gl);
        }
      }
      // 左右搭在十字臂上的宽松破旧衣袖
      for (const side of [-1, 1]) {
        const sleeveSteps = Math.max(6, Math.ceil(0.22 / stepN));
        for (let si = 0; si < sleeveSteps; si++) {
          const uS = si / Math.max(1, sleeveSteps - 1);
          const nx = side * lerp(0.13, 0.34, uS);
          const armY = -0.680 + sc.armTilt * nx;
          const droop = lerp(0.055, 0.092, uS);
          const isSunArm = (side === sunSide);
          put(nx, armY + droop * 0.34, 1.18, 1.38, isSunArm ? cCoatM : cCoatD, cCoatR, si % 2 === 0 ? "%" : "#");
          put(nx + windBillow * 0.30, armY + droop * 0.84, 1.12, 1.10, cCoatD, cCoatM, ":");
        }
      }

      // 4) 随风实时飘摇的袖口/衣领/下摆稻草须
      for (let ti = 0; ti < sc.strawTufts.length; ti++) {
        const tf = sc.strawTufts[ti];
        const flutter = Math.sin(t * 3.8 + tf.phase) * 0.22 + sc.lean * 0.65;
        for (let seg = 1; seg <= 3; seg++) {
          const f = seg / 3;
          const nx = tf.lx + (tf.dirX + flutter * f) * tf.len * f;
          const ny = tf.ly + (tf.dirY - Math.abs(flutter) * 0.15 * f) * tf.len * f;
          const isTip = seg === 3;
          put(nx, ny, isTip ? 0.68 : 0.84, isTip ? 0.68 : 0.82, isTip ? cStrawHi : cStraw, cStrawHi, isTip ? "~" : (flutter > 0.25 ? "/" : "\\"));
        }
      }

      // 5) 无五官粗麻布小圆头（密实圆团，纯田间道具、零五官！）
      const headCy = -0.805;
      const headRx = 0.068, headRy = 0.064;
      const hRows = Math.max(3, Math.ceil((headRy * 2) / stepNY));
      for (let hr = 0; hr <= hRows; hr++) {
        const fy = (hr / hRows) * 2 - 1;
        const spanX = Math.sqrt(Math.max(0, 1 - fy * fy * 0.88)) * headRx;
        const hCols = Math.max(2, Math.ceil((spanX * 2) / stepN));
        for (let hc = 0; hc <= hCols; hc++) {
          const fx = hCols === 0 ? 0 : (hc / hCols) * 2 - 1;
          const nx = fx * spanX;
          const isLit = (fx * sunSide) > 0.15;
          put(nx, headCy + fy * headRy, 1.18, 1.16, isLit ? cHatM : cBurl, cStrawHi, (hr + hc) % 2 === 0 ? "#" : ":");
        }
      }
      // 颈部粗麻绳结
      put(0, -0.742, 1.25, 0.78, cWoodD, cWoodR, "=");

      // 6) 宽檐微斜锥形草帽（按 stepN 密排宽檐与锥冠，饱满草编质感 + 落日金边！）
      const hatBaseY = -0.870;
      const brimSteps = Math.max(14, Math.ceil(0.58 / stepN));
      for (let bi = 0; bi <= brimSteps; bi++) {
        const frac = (bi / brimSteps) * 2 - 1; // -1..+1
        const nx = frac * 0.285;
        const droop = frac * frac * 0.042;
        const ny = hatBaseY + sc.hatTilt * nx + droop;
        const isLit = (frac * sunSide) > -0.10;
        put(nx, ny, 1.20, 0.98, isLit ? cHatM : cHatD, cHatR, Math.abs(frac) > 0.72 ? "~" : "=");
        if (isLit && Math.abs(frac) < 0.86) {
          put(nx, ny - stepNY * 0.55, 1.05, 0.56, cHatR, null, null);
        }
      }
      // 锥形草帽冠（按 stepNY 密排渐收至帽尖，无镂空！）
      const crownRows = Math.max(4, Math.ceil(0.135 / stepNY));
      for (let cr = 0; cr < crownRows; cr++) {
        const v = cr / Math.max(1, crownRows - 1); // 0=帽带底 -> 1=尖顶
        const ny = lerp(hatBaseY - stepNY * 0.8, -1.015, v);
        const halfW = lerp(0.132, 0.018, Math.pow(v, 0.90));
        const shiftX = -sc.hatTilt * (v * 0.14);
        const colsN = Math.max(1, Math.ceil((halfW * 2) / stepN));
        for (let ci = 0; ci <= colsN; ci++) {
          const frac = colsN === 0 ? 0 : (ci / colsN) * 2 - 1;
          const nx = shiftX + frac * halfW;
          const isBand = cr === 0;
          const isLit = (frac * sunSide) > 0.05 || v > 0.72;
          const fillC = isBand ? cWoodD : (isLit ? cHatR : cHatM);
          const gl = cr === crownRows - 1 ? "^" : (isBand ? "=" : (frac < 0 ? "/" : "\\"));
          put(nx, ny, 1.18, 1.16, fillC, cStrawHi, gl);
        }
      }

      // 7) 停驻在木臂与帽檐上的活码乌鸦（起飞盘旋的乌鸦留到麦海最前层绘制以自由翱翔！）
      for (let i = 0; i < sc.crows.length; i++) {
        const cr = sc.crows[i];
        if (cr.state === "perched") {
          this._renderCrow(ctx, cy, sc, cr, haze, tick);
        }
      }

      ctx.restore();
    }

    // 绘制单只深墨色 ASCII 乌鸦（停驻：侧身黑影 + 尖喙 + 尾羽 + 偶抖翅；飞翔：展翅黑影滑翔扑翼）
    _renderCrow(ctx, cy, sc, cr, haze, tick) {
      const th = this.theme;
      const isMono = this.opts.theme === "ink_mono";
      const nightF = cy.nightF;
      const scH = sc.scH;
      const u = clamp(scH * 0.029, 4.2, 12.2) * cr.sizeMul;
      const f = cr.facing;

      const bodyRgb = isMono
        ? [4, 4, 6]
        : mixRGB([8, 8, 13], [5, 7, 14], nightF * 0.75);
      const sheenRgb = isMono
        ? [54, 54, 62]
        : mixRGB([34, 38, 54], nightF > 0.55 ? th.moonMid : th.sunMid, 0.30);
      const rimRgb = isMono
        ? [164, 164, 174]
        : mixRGB(sheenRgb, nightF > 0.55 ? th.moonCore : th.sunCore, 0.55);

      const hz = (rgb) => (haze > 0.005 ? mixRGB(rgb, cy.skyHor, haze * 0.70) : rgb);
      const cBody = rgbStr(hz(bodyRgb), 0.97);
      const cSheen = rgbStr(hz(sheenRgb), 0.94);
      const cRim = rgbStr(hz(rimRgb), 0.88);
      const useText = u >= 3.8;
      const fontPx = Math.max(6, Math.round(u * 1.38));

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (useText) ctx.font = `700 ${fontPx}px Consolas, "Cascadia Mono", monospace`;

      const bx = cr.x, by = cr.y;
      const rectC = (cx, cy0, w, h) => ctx.fillRect(cx - w * 0.5, cy0 - h * 0.5, w, h);
      if (cr.state === "perched") {
        const bob = Math.sin(cr.phase) * u * 0.16;
        const rustleLift = cr.rustle > 0.05 ? Math.sin(cr.rustle * Math.PI * 3) * u * 0.45 : 0;

        // 抓木细爪
        ctx.fillStyle = cBody;
        rectC(bx - u * 0.25, by - u * 0.12, u * 0.26, u * 0.65);
        rectC(bx + u * 0.25, by - u * 0.12, u * 0.26, u * 0.65);

        // 下斜尾羽（左右朝向完全镜像对称）
        ctx.fillStyle = cBody;
        rectC(bx - f * u * 1.15, by - u * 0.52 + bob * 0.6, u * 1.10, u * 0.68);
        rectC(bx - f * u * 1.78, by - u * 0.04 + bob * 0.9, u * 0.92, u * 0.58);

        // 饱满墨黑鸟身 + 偶抖翅羽微翘
        ctx.fillStyle = cBody;
        rectC(bx, by - u * 1.08 + bob, u * 2.02, u * 1.28);
        ctx.fillStyle = cSheen;
        rectC(bx - f * u * 0.12, by - u * 1.54 + bob - Math.abs(rustleLift), u * 1.28, u * 0.60);

        // 抬起的圆黑鸦首 + 朝向清晰尖喙
        ctx.fillStyle = cBody;
        rectC(bx + f * u * 0.95, by - u * 2.08 + bob, u * 1.16, u * 1.06);
        ctx.fillStyle = cSheen;
        rectC(bx + f * u * 1.80, by - u * 2.06 + bob, u * 0.78, u * 0.36);

        if (useText) {
          ctx.fillStyle = cRim;
          ctx.fillText(f > 0 ? ">" : "<", bx + f * u * 1.92, by - u * 2.05 + bob);
          ctx.fillStyle = cSheen;
          ctx.fillText(cr.rustle > 0.2 ? "W" : "#", bx, by - u * 1.12 + bob);
          ctx.fillText(f > 0 ? "/" : "\\", bx - f * u * 1.65, by - u * 0.15 + bob);
        }
      } else {
        // 空中顺滑振翅盘旋的墨黑活码乌鸦
        const flap = Math.sin(cr.wingPhase);
        const wLift = flap * u * 1.35;
        ctx.fillStyle = cBody;
        rectC(bx, by, u * 1.75, u * 0.85);
        rectC(bx - f * u * 1.25, by + u * 0.08, u * 0.92, u * 0.54);
        rectC(bx + f * u * 0.98, by - u * 0.12, u * 0.78, u * 0.56);
        // 展开左右双翼（随 flap 上扬/下扑）
        rectC(bx - u * 1.32, by - u * 0.15 - wLift * 0.55, u * 1.28, u * 0.62);
        rectC(bx + u * 1.32, by - u * 0.15 - wLift * 0.55, u * 1.28, u * 0.62);
        ctx.fillStyle = cSheen;
        rectC(bx - u * 2.35, by - u * 0.08 - wLift, u * 1.08, u * 0.48);
        rectC(bx + u * 2.35, by - u * 0.08 - wLift, u * 1.08, u * 0.48);

        if (useText) {
          const wg = flap > 0.35 ? "^" : (flap < -0.35 ? "v" : "~");
          ctx.fillStyle = cRim;
          ctx.fillText(wg, bx - u * 1.85, by - wLift * 0.75);
          ctx.fillText(wg, bx + u * 1.85, by - wLift * 0.75);
          ctx.fillStyle = cSheen;
          ctx.fillText("@", bx + f * u * 0.45, by);
        }
      }
      ctx.restore();
    }

    _renderWheatRange(ctx, cy, luts, liStart, liEnd, includeHorizon) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch;
      const t = this.time * this.opts.speedScale;
      const ar = this.opts.accentRate;

      const HEAD_GLYPHS = ["8", "#", "S", "%", "*", "$"];
      const LARGE_HEAD_GLYPHS = ["8", "#", "@", "$", "W", "S"];
      const SMALL_MICRO_GLYPHS = [":", ";", ".", ",", "*", "~", "t", "'"];

      const invW = 1 / Math.max(1, W);
      const stepX = Math.max(12, Math.round(W / 64));

      if (includeHorizon) {
        // 0. 彻底填满所有高拱丘/斜坡实底：起点安全抬高至 minHillY0 之上，杜绝 0.50*H 漏天空隙与水平切线！
        const minHillY = this._minHillY0 > 0 ? this._minHillY0 : this._fastHillY(0, 0.5);
        const fieldTopY = Math.max(0, Math.min(H * 0.24, minHillY - ch * 4));
        if (this._fieldGradCanvas) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (let x = 0; x <= W + stepX; x += stepX) {
            ctx.lineTo(x, this._fastHillY(0, clamp(x * invW, 0, 1)) + ch * 2.25);
          }
          ctx.lineTo(W, H);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(this._fieldGradCanvas, 0, fieldTopY, W, H - fieldTopY);
          ctx.restore();
        }

        // 0b. 12 层极柔和连续羽化暮雾坡带（完全替代旧 3 道台阶硬边，让全部 99 种子的地平线丝滑隐入天空！）
        const fDys = luts.featherDys;
        const fFills = luts.featherFills;
        for (let fi = 0; fi < fDys.length; fi++) {
          const dy = fDys[fi] * ch;
          ctx.fillStyle = fFills[fi];
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (let x = 0; x <= W + stepX; x += stepX) {
            ctx.lineTo(x, this._fastHillY(0, clamp(x * invW, 0, 1)) + dy);
          }
          ctx.lineTo(W, H);
          ctx.closePath();
          ctx.fill();
        }

        // 0c. 活码地平线微虚化与轻虚影层（拉宽羽化过渡、降低硬块对比，令远际线自然消融！）
        const horFontPx = Math.max(7, Math.round(cw * 0.68));
        ctx.font = `600 ${horFontPx}px Consolas, "Cascadia Mono", monospace`;
        const hCw = Math.max(6, Math.round(cw * 0.72));
        const hCh = Math.max(8, Math.round(ch * 0.72));
        const hCols = Math.ceil(W / hCw);
        const hRows = Math.ceil(H / hCh);
        const bSx = this._bufCanvas ? (this._bufCanvas.width / W) : 1;
        const bSy = this._bufCanvas ? (this._bufCanvas.height / H) : 1;
        const HOR_INNER = [":", ";", "~", "t", "."];
        const HOR_GHOST = [".", "'", ",", ":", "~"];
        const tHor1 = t * 0.72, tHor2 = t * 1.65;
        const downRange = hCh * 3.4, upRange = hCh * 3.0;

        for (let col = 0; col < hCols; col++) {
          const x0 = col * hCw, px = x0 + hCw * 0.5;
          const hx0 = Math.round(x0 * bSx) / bSx;
          const hxw = Math.round((x0 + hCw) * bSx) / bSx - hx0;
          const hy = this._fastHillY(0, clamp(px * invW, 0, 1));
          const r0 = Math.max(0, Math.floor((hy - upRange) / hCh));
          const r1 = Math.min(hRows - 1, Math.ceil((hy + downRange + hCh * 0.1) / hCh));
          const colWave = col * 0.19 - tHor1;
          for (let r = r0; r <= r1; r++) {
            const y0 = r * hCh, py = y0 + hCh * 0.5;
            const dy = py - hy;
            if (dy < -upRange || dy > downRange + hCh * 0.2) continue;

            const hv = hash3(col, r, 613);
            const waveDrift = Math.sin(colWave + r * 0.4) * 0.22;
            const tick = (tHor2 + hv * 7) | 0;
            const hc = (hash3(col, r, tick * 13 + 9) * 256) | 0;

            if (dy >= 0) {
              const u = clamp(dy / downRange, 0, 1);
              const idx = clamp((u * 7 + 0.5) | 0, 0, 7);
              if (hv < 0.34 + 0.54 * u + waveDrift * 0.22) {
                const hy0 = Math.round(y0 * bSy) / bSy;
                const hyh = Math.round((y0 + hCh) * bSy) / bSy - hy0;
                ctx.fillStyle = luts.horDownCell[idx];
                ctx.fillRect(hx0, hy0, hxw, hyh);
              }
              if (hv < 0.64) {
                ctx.fillStyle = luts.horDownGlyph[idx];
                ctx.fillText(HOR_INNER[hc % 5], px, py + 1);
              }
            } else {
              const up = clamp(-dy / upRange, 0, 1);
              const ghostProb = (1 - up) * (1 - up) * 0.58 + waveDrift * 0.12;
              if (hv > ghostProb) continue;
              if (up < 0.34 && hv < 0.20 * (1 - up * 2.2)) {
                const ui = clamp(((up / 0.34) * 3 + 0.5) | 0, 0, 3);
                const hy0 = Math.round(y0 * bSy) / bSy;
                const hyh = Math.round((y0 + hCh) * bSy) / bSy - hy0;
                ctx.fillStyle = luts.horUpCell[ui];
                ctx.fillRect(hx0, hy0, hxw, hyh);
              }
              const gi = clamp((up * 7 + 0.5) | 0, 0, 7);
              ctx.fillStyle = luts.horUpGlyph[gi];
              ctx.fillText(HOR_GHOST[hc % 5], px, py + 1);
            }
          }
        }
      }

      const tierCounts = [0, 0, 0];
      const tierSumW = [0, 0, 0];
      let minDrawW = Infinity;
      let maxDrawW = 0;

      const celestialDim = cy.activeOrb === "none" ? 0.64 : (0.74 + 0.26 * cy.orbElevation);
      const rectBuckets = this._rectBuckets;
      const rectLens = this._rectLens;
      const shadowQueue = this._shadowQueue;
      const glyphBuckets = this._glyphBuckets;
      const glyphLens = this._glyphLens;
      const rBCount = this._RECT_BUCKET_COUNT;
      const gBCount = this._GLYPH_BUCKET_COUNT;

      for (let li = liStart; li < liEnd; li++) {
        const layerLut = luts.layers[li];
        const layerDepth = layerLut.layerDepth;
        const persp = layerLut.persp;
        const clumps = this.clumpLayers[li];

        // 1. 层间极轻柔和景深薄影
        if (li > 1 && li < this.clumpLayers.length - 2) {
          ctx.fillStyle = layerLut.bandFill;
          ctx.beginPath();
          ctx.moveTo(0, H);
          for (let x = 0; x <= W + stepX; x += stepX) {
            ctx.lineTo(x, this._fastHillY(li, clamp(x * invW, 0, 1)) + H * 0.012);
          }
          ctx.lineTo(W, H);
          ctx.closePath();
          ctx.fill();
        }

        // 2. 单次合批绘制整层所有簇底接触阴影椭圆
        if (li >= 2) {
          ctx.fillStyle = layerLut.aoFill;
          ctx.beginPath();
          let anyAO = false;
          for (let ci = 0; ci < clumps.length; ci++) {
            const cl = clumps[ci];
            const rootX = cl._rootX, rootY = cl._rootY;
            if (rootX < -W * 0.10 || rootX > W * 1.10 || rootY >= H + 8) continue;
            const clumpH = cl._clumpH, clumpW = cl._clumpW;
            const aoRx = clumpW * 0.4692;
            const aoRy = Math.max(4, clumpH * 0.14) * 0.46;
            const ax = rootX + cl.lean * clumpH * 0.04;
            const ay = rootY + aoRy * 0.26;
            ctx.moveTo(ax + aoRx, ay);
            ctx.ellipse(ax, ay, aoRx, aoRy, 0, 0, Math.PI * 2);
            anyAO = true;
          }
          if (anyAO) ctx.fill();
        }

        // 3. 重置本层复用分桶队列
        rectLens.fill(0);
        this._shadowLen = 0;
        glyphLens[0].fill(0);
        glyphLens[1].fill(0);
        glyphLens[2].fill(0);

        const blockW = Math.max(2.5, cw * lerp(0.36, 1.08, persp));
        const blockH = Math.max(3.5, ch * lerp(0.36, 1.02, persp));
        const baseFontPx = Math.max(6, cw * lerp(0.56, 1.20, persp));
        const tierFonts = [
          `600 ${Math.max(5, Math.round(baseFontPx * 0.76))}px Consolas, "Cascadia Mono", monospace`,
          `700 ${Math.max(6, Math.round(baseFontPx * 1.00))}px Consolas, "Cascadia Mono", monospace`,
          `800 ${Math.max(7, Math.round(baseFontPx * 1.22))}px Consolas, "Cascadia Mono", monospace`,
        ];
        const segCount = li <= 1 ? 3 : (li <= 4 ? 4 : (li <= 7 ? 5 : 6));
        const segTbl = SEG_TABLES[segCount];
        const isFarLayer = li <= 1;
        const oxMul = isFarLayer ? 0.36 : 0.95;
        const oyMul = isFarLayer ? 0.24 : 0.76;
        const accPersp = lerp(0.55, 1.12, persp);
        const dropEnabled = li >= 3;
        const celestScale = cy.orbElevation * (0.22 - layerDepth * 0.06);
        const hBoundMicro = H + blockH;
        const hBoundSeg = H + blockH * 1.6;
        const hBoundRoot = H + H * 0.34;
        const xBoundLo = -W * 0.10, xBoundHi = W * 1.10;
        let shLen = 0;

        for (let ci = 0; ci < clumps.length; ci++) {
          const cl = clumps[ci];
          const rootX = cl._rootX;
          const rootY = cl._rootY;
          if (rootX < xBoundLo || rootX > xBoundHi || rootY > hBoundRoot) continue;

          const clumpH = cl._clumpH;
          const clumpW = cl._clumpW;
          const lean = cl.lean;
          const leanSq = lean * lean;
          const waveE = cl.waveEnergy;
          const crest = cl.crestGlow || 0;

          const clumpLight = clamp(0.16 + waveE * 0.34 + crest * 0.48 + cl._centerAlign * celestScale + cl.shadeBias + layerDepth * 0.06, 0.08, 1.0);
          const accTick = (t * (2.4 + waveE * 2.2)) | 0;
          const headAccProb = ar <= 0.001 ? 0 : clamp((0.08 + waveE * 0.11 + crest * 0.15) * ar * accPersp, 0, 0.56);
          const shimmerStep = (t * (2.5 + waveE * 3.5)) | 0;

          // 3a. 小档精细伴生粒（亮度已预融进基底色块，单次 fillRect 0 额外开销！）
          const micros = cl.microGrains;
          if (micros && micros.length) {
            for (let mi = 0; mi < micros.length; mi++) {
              const mg = micros[mi];
              const mH = clumpH * mg.hMul;
              const mBendX = lean * mH * 0.78;
              const mDropY = mH * 0.36 < leanSq * mH * 0.24 ? mH * 0.36 : leanSq * mH * 0.24;
              const mx = rootX + mg.fan * clumpW * (0.38 + 0.62 * mg.frac) + mBendX * mg.fracSq;
              const my = rootY - mH * mg.frac + mDropY * mg.fracSq;
              if (my > hBoundMicro) continue;

              const mShade = clamp(
                (mg.fracPow * (0.42 + clumpLight * 0.58) + crest * mg.frac * 0.34 + mg.toneBias) * celestialDim,
                0.08,
                1.0
              );
              const mAcc = headAccProb > 0 && mg.frac > 0.62 && mg.accentRoll < headAccProb * 0.42;
              const mbw = blockW * mg.scaleW > 1.8 ? blockW * mg.scaleW : 1.8;
              const mbh = blockH * mg.scaleH > 2.2 ? blockH * mg.scaleH : 2.2;
              tierCounts[0]++;
              tierSumW[0] += mbw;
              if (mbw < minDrawW) minDrawW = mbw;
              if (mbw > maxDrawW) maxDrawW = mbw;

              let rIdx;
              if (mAcc) {
                rIdx = 64 + ((cl.accentIdx + mi + li) % 5);
              } else {
                rIdx = 32 + (mShade >= 0.999 ? 15 : ((mShade * 16) | 0));
              }
              const rb = rectBuckets[rIdx];
              let rl = rectLens[rIdx];
              rb[rl] = mx - mbw * 0.5; rb[rl + 1] = my - mbh * 0.5; rb[rl + 2] = mbw; rb[rl + 3] = mbh;
              rectLens[rIdx] = rl + 4;
            }
          }

          // 3b. 成束麦秆与三档混排饱满麦穗（全量保留 16,900+ 粒、3 档尺寸、波峰流光与中近景真实 ASCII 字符！）
          const stalks = cl.stalks;
          const lightFactor = 0.38 + clumpLight * 0.62;
          const leanRim = lean > 0.45 ? 0.08 : 0;
          const hasCrest = crest > 0.22;
          const stemGlyphLean = lean > 0.64 ? "~" : (lean > 0.24 ? "/" : (lean < -0.18 ? "\\" : "|"));

          for (let si = 0; si < stalks.length; si++) {
            const st = stalks[si];
            const sH = clumpH * st.hMul;
            const ax = rootX + st.fan * clumpW * 0.15;
            const ay = rootY;
            const tipSpreadX = st.fan * clumpW * 0.96;

            const bendX = lean * sH * 0.78;
            const bendDropY = sH * 0.36 < leanSq * sH * 0.24 ? sH * 0.36 : leanSq * sH * 0.24;
            const bx = ax + tipSpreadX + bendX;
            const by = ay - sH + bendDropY + st.droop * sH * 0.16;
            const cx = ax + tipSpreadX * 0.42 + bendX * 0.34;
            const cyPt = ay - sH * 0.64 + bendDropY * 0.18;

            const headCutoff = 1.0 - st.headLen;
            const fanSide = st.fan * -0.12 + leanRim;
            const clStalkHashBase = cl.id * 7 + si;

            for (let ki = 0; ki < segCount; ki++) {
              const sInfo = segTbl[ki];
              const k = sInfo.k;
              const frac = sInfo.frac;
              const segMeta = st.segTiers[ki];
              const tier = segMeta ? segMeta.tier : 1;
              const jx = segMeta ? segMeta.ox * blockW * oxMul : 0;
              const jy = segMeta ? segMeta.oy * blockH * oyMul : 0;
              const px = sInfo.mt2 * ax + sInfo.mt2f * cx + sInfo.f2 * bx + jx;
              const py = sInfo.mt2 * ay + sInfo.mt2f * cyPt + sInfo.f2 * by + jy;
              if (py > hBoundSeg) continue;

              const isHead = frac >= headCutoff;
              const heightShade = isFarLayer ? sInfo.farShade : sInfo.nearShade;
              const tierLightBoost = tier === 2 ? 0.08 : (tier === 0 ? -0.04 : 0.0);
              const shade = clamp(
                (heightShade * lightFactor + crest * frac * 0.36 + st.toneBias + fanSide * frac + tierLightBoost - (isFarLayer ? 0.05 : (1 - heightShade) * 0.20)) * celestialDim,
                0.06,
                1.0
              );

              let useAccent = false;
              let aSlot = 0;
              if (headAccProb > 0 && isHead) {
                const tierAccBoost = tier === 2 ? 1.18 : (tier === 0 ? 0.78 : 1.0);
                const prob = headAccProb * tierAccBoost;
                if (hash3(clStalkHashBase, k * 13 + li, accTick) < (prob > 0.62 ? 0.62 : prob)) {
                  useAccent = true;
                  aSlot = (cl.accentIdx + si + k) % 5;
                }
              }

              const scaleW = segMeta ? segMeta.scaleW : 1.0;
              const scaleH = segMeta ? segMeta.scaleH : 1.0;
              const roleW = isHead ? 1.04 : (isFarLayer ? 0.88 : 0.78);
              const roleH = isHead ? 1.02 : 0.94;
              const farCap = (li === 0 && tier === 2) ? 0.90 : 1.0;
              const rawBw = blockW * scaleW * roleW * farCap;
              const rawBh = blockH * scaleH * roleH * farCap;
              const bw = rawBw > 1.8 ? rawBw : 1.8;
              const bh = rawBh > 2.2 ? rawBh : 2.2;

              tierCounts[tier]++;
              tierSumW[tier] += bw;
              if (bw < minDrawW) minDrawW = bw;
              if (bw > maxDrawW) maxDrawW = bw;

              const rx0 = px - bw * 0.5, ry0 = py - bh * 0.5;
              if (tier === 2 && dropEnabled) {
                shadowQueue[shLen] = rx0 + 1.2;
                shadowQueue[shLen + 1] = ry0 + 1.5;
                shadowQueue[shLen + 2] = bw;
                shadowQueue[shLen + 3] = bh;
                shLen += 4;
              }

              let rIdx, gIdx;
              if (useAccent) {
                rIdx = 64 + aSlot;
                gIdx = 32 + aSlot;
              } else {
                const sb = shade >= 0.999 ? 15 : ((shade * 16) | 0);
                rIdx = isHead ? (hasCrest ? 48 + sb : sb) : (16 + sb);
                gIdx = isHead ? sb : (16 + sb);
              }
              const rb = rectBuckets[rIdx];
              let rl = rectLens[rIdx];
              rb[rl] = rx0; rb[rl + 1] = ry0; rb[rl + 2] = bw; rb[rl + 3] = bh;
              rectLens[rIdx] = rl + 4;

              // 中近景大/中档麦穗（li>=5 tier=2、li>=6 tier=1）及前景麦秆（li>=8）保留 100% 真实 ASCII 字符！
              const wantGlyph = (tier === 2 && li >= 5) || (tier === 1 && ((isHead && li >= 6) || li >= 8));
              if (wantGlyph) {
                let gl;
                if (isHead) {
                  const shimmerIdx = (st.glyphSeed + shimmerStep + k) % 6;
                  if (tier === 2) {
                    gl = (crest > 0.58 && k === segCount) ? "*" : LARGE_HEAD_GLYPHS[shimmerIdx];
                  } else {
                    gl = (crest > 0.56 && k === segCount) ? ((shimmerIdx & 1) === 0 ? "*" : "~") : HEAD_GLYPHS[shimmerIdx];
                  }
                } else {
                  gl = (stemGlyphLean === "|" && frac < 0.35) ? ":" : stemGlyphLean;
                }

                const gb = glyphBuckets[tier][gIdx];
                let glPos = glyphLens[tier][gIdx];
                gb[glPos] = gl;
                gb[glPos + 1] = px;
                gb[glPos + 2] = py + 1;
                glyphLens[tier][gIdx] = glPos + 3;
              }
            }
          }
        }

        // 4. 按严格前后层次冲刷本层批次：大档投影 -> 颜色分桶矩形 -> 按档分桶真实 ASCII 字符！
        if (shLen > 0) {
          ctx.fillStyle = layerLut.dropFill;
          for (let p = 0; p < shLen; p += 4) {
            ctx.fillRect(shadowQueue[p], shadowQueue[p + 1], shadowQueue[p + 2], shadowQueue[p + 3]);
          }
        }
        const rStyles = layerLut.rectStyles;
        for (let b = 0; b < rBCount; b++) {
          const len = rectLens[b];
          if (len === 0) continue;
          ctx.fillStyle = rStyles[b];
          const arr = rectBuckets[b];
          for (let p = 0; p < len; p += 4) {
            ctx.fillRect(arr[p], arr[p + 1], arr[p + 2], arr[p + 3]);
          }
        }
        const gStyles = layerLut.glyphStyles;
        for (let tier = 1; tier < 3; tier++) {
          const gL = glyphLens[tier];
          const gB = glyphBuckets[tier];
          let fontSet = false;
          for (let b = 0; b < gBCount; b++) {
            const len = gL[b];
            if (len === 0) continue;
            if (!fontSet) { ctx.font = tierFonts[tier]; fontSet = true; }
            ctx.fillStyle = gStyles[b];
            const arr = gB[b];
            for (let p = 0; p < len; p += 3) {
              ctx.fillText(arr[p], arr[p + 1], arr[p + 2]);
            }
          }
        }

        // 在最远第 1 层麦穗之后叠加轻薄大气薄雾，使远山地平线如远雾般自然隐入天际！
        if (li === 1 && luts.mistFills) {
          for (let mi = 0; mi < luts.mistFills.length; mi++) {
            const mDy = luts.mistDys[mi] * ch;
            const bandH = ch * 2.6;
            ctx.fillStyle = luts.mistFills[mi];
            ctx.beginPath();
            for (let x = 0; x <= W + stepX; x += stepX) {
              const y = this._fastHillY(0, clamp(x * invW, 0, 1)) + mDy;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            for (let x = W + stepX; x >= 0; x -= stepX) {
              const cx0 = Math.min(W, x);
              ctx.lineTo(cx0, this._fastHillY(0, clamp(cx0 * invW, 0, 1)) + mDy + bandH);
            }
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      return {
        c0: tierCounts[0], c1: tierCounts[1], c2: tierCounts[2],
        w0: tierSumW[0], w1: tierSumW[1], w2: tierSumW[2],
        minW: minDrawW, maxW: maxDrawW,
      };
    }

    // 计算单颗夜星在当前时刻的实时可见度（含地平线遮挡、月亮盘面避让、启明先后渐显与轻柔异步闪烁）
    _starVisibility(st, cy, t) {
      if (cy.starAlpha <= 0.015) return 0;
      const sx = st.u * this.width;
      const sy = st.v * this.height;
      if (sy > this._horizonY(sx) - this.ch * 1.4) return 0;
      if (cy.sunVis > 0) return 0;
      if (cy.moonVis > 0) {
        const md = Math.hypot(sx - cy.orbX, sy - cy.orbY);
        if (md < cy.orbR * 1.38) return 0;
      }
      const stageVis = smoothstep((cy.starAlpha - st.appearAt) / Math.max(0.18, 1.0 - st.appearAt));
      if (stageVis <= 0.01) return 0;
      const twinkle = 0.56 + 0.44 * (0.5 + 0.5 * Math.sin(t * st.twSpeed + st.phase));
      return clamp(stageVis * st.bright * twinkle, 0, 1);
    }

    // 夜空一点点星星 · 底座光学微晕层（预烘焙精灵图，稳态 0 createRadialGradient！）
    _renderNightStarsBase(ctx, cy) {
      if (cy.starAlpha <= 0.015 || cy.sunVis > 0 || !this._starHaloSprite) return;
      const W = this.width, H = this.height;
      const t = this.time * this.opts.speedScale;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < this.stars.length; i++) {
        const st = this.stars[i];
        const vis = this._starVisibility(st, cy, t);
        if (vis <= 0.03) continue;
        const sx = st.u * W, sy = st.v * H;
        const haloR = (st.rank === 2 ? 7.5 : (st.rank === 1 ? 4.8 : 2.8)) * st.sizeMul;
        ctx.globalAlpha = clamp(vis * (st.rank === 2 ? 0.62 : 0.42), 0, 0.70);
        ctx.drawImage(st.warmTint > 0 ? this._starWarmHaloSprite : this._starHaloSprite, sx - haloR, sy - haloR, haloR * 2, haloR * 2);
      }
      ctx.restore();
    }

    // 夜空一点点星星 · 柔焦统一感清雅星芯与羽化十字微芒层（全预烘焙精灵图，0 渐变！）
    _renderNightStarsCrisp(ctx, cy, blurK) {
      if (cy.starAlpha <= 0.015 || cy.sunVis > 0 || !this._starHaloSprite) return;
      const W = this.width, H = this.height, th = this.theme;
      const t = this.time * this.opts.speedScale;
      const k = clamp(blurK != null ? blurK : 1.10, 0.10, BLUR_K_MAX);
      const sCore = th.starCore || th.moonCore;
      const sWarm = th.starWarm || sCore;
      const softBoost = lerp(0.86, 1.62, clamp((k - 0.10) / 1.50, 0, 1));
      const crispGain = lerp(1.0, 0.80, clamp((k - 0.45) / 1.15, 0, 1));
      const baseGlyphPx = clamp(Math.round(Math.min(W, H) / 92), 9, 13);
      const majorFont = `600 ${Math.round(baseGlyphPx * 0.96)}px Consolas, "Cascadia Mono", monospace`;
      const midFont = `600 ${Math.round(baseGlyphPx * 0.80)}px Consolas, "Cascadia Mono", monospace`;
      const coreRgbStr = rgbStr(sCore);
      const warmRgbStr = rgbStr(mixRGB(sCore, sWarm, 0.65));

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const rayThick = lerp(1.2, 2.0, clamp(k / 1.3, 0, 1));
      for (let i = 0; i < this.stars.length; i++) {
        const st = this.stars[i];
        const vis = this._starVisibility(st, cy, t);
        if (vis <= 0.03) continue;
        const sx = st.u * W, sy = st.v * H;
        const alpha = clamp(vis * crispGain, 0, 0.96);
        const haloSpr = st.warmTint > 0 ? this._starWarmHaloSprite : this._starHaloSprite;

        const glowR = (st.rank === 2 ? 9.2 : (st.rank === 1 ? 5.6 : 3.4)) * st.sizeMul * softBoost;
        ctx.globalAlpha = clamp(alpha * (st.rank === 2 ? 0.68 : (st.rank === 1 ? 0.50 : 0.36)), 0, 0.76);
        ctx.drawImage(haloSpr, sx - glowR, sy - glowR, glowR * 2, glowR * 2);

        if (st.rank === 2) {
          const arm = (6.4 + 2.4 * vis) * st.sizeMul * lerp(0.90, 1.24, clamp(k, 0, 1.2));
          ctx.globalAlpha = clamp(alpha * 0.56, 0, 0.64);
          if (this._starRayHSprite) ctx.drawImage(this._starRayHSprite, sx - arm, sy - rayThick, arm * 2, rayThick * 2);
          if (this._starRayVSprite) ctx.drawImage(this._starRayVSprite, sx - rayThick, sy - arm, rayThick * 2, arm * 2);

          ctx.font = majorFont;
          ctx.fillStyle = st.warmTint > 0 ? warmRgbStr : coreRgbStr;
          ctx.globalAlpha = clamp(alpha * 0.64, 0, 0.74);
          ctx.fillText(vis > 0.74 ? "*" : "+", sx, sy + 0.5);

          const coreR = lerp(1.5, 2.2, clamp(k / 1.2, 0, 1)) * st.sizeMul;
          ctx.globalAlpha = clamp(alpha * 0.92, 0, 0.95);
          if (this._starCoreSprite) ctx.drawImage(this._starCoreSprite, sx - coreR, sy - coreR, coreR * 2, coreR * 2);
        } else if (st.rank === 1) {
          ctx.font = midFont;
          ctx.fillStyle = st.warmTint > 0 ? warmRgbStr : coreRgbStr;
          ctx.globalAlpha = clamp(alpha * 0.52, 0, 0.62);
          ctx.fillText("+", sx, sy + 0.5);

          const coreR = lerp(1.3, 1.85, clamp(k / 1.2, 0, 1)) * st.sizeMul;
          ctx.globalAlpha = clamp(alpha * 0.86, 0, 0.90);
          if (this._starCoreSprite) ctx.drawImage(this._starCoreSprite, sx - coreR, sy - coreR, coreR * 2, coreR * 2);
        } else {
          const coreR = lerp(1.05, 1.45, clamp(k / 1.2, 0, 1)) * st.sizeMul;
          ctx.globalAlpha = clamp(alpha * 0.84, 0, 0.88);
          if (this._starCoreSprite) ctx.drawImage(this._starCoreSprite, sx - coreR, sy - coreR, coreR * 2, coreR * 2);
        }
      }
      ctx.restore();
    }

    _renderScene(ctx, cyOverride) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const cy = cyOverride || this._cycleState();
      if (this._spritesDirty) this._rebuildThemeSprites();
      this._updateSkyFieldCanvases(cy);

      // 1. 天空渐变（预烘焙 2x64 渐变条，0 createLinearGradient，无底纹网格线！）
      if (this._skyGradCanvas) {
        ctx.drawImage(this._skyGradCanvas, 0, 0, W, H);
      } else {
        ctx.fillStyle = rgbStr(cy.skyHor);
        ctx.fillRect(0, 0, W, H);
      }

      ctx.font = `600 ${Math.round(cw * 1.10)}px Consolas, "Cascadia Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // 2. 太阳落尽、月亮升起后浮现的「一点点清雅夜星」（光学微晕底座）
      this._renderNightStarsBase(ctx, cy);

      // 3. 中央竖直升降的正圆活码太阳 / 正圆活码明月（严格先后交替，绝不双出！）
      this._renderCelestialOrb(ctx, cy);

      // 4. 11 层真透视立体麦海 + 大中小三档混排饱满麦簇（含景深穿插的田间稻草人与停驻乌鸦）
      this._renderWheatClumps(ctx, cy);

      // 4b. 正在稻草人上方顺滑盘旋飞翔的活码乌鸦（置于前景麦海之上，绝不穿模截断）
      if (this.scarecrow) {
        const sc = this.scarecrow;
        const haze = sc.depthTier === "far" ? 0.24 : (sc.depthTier === "mid" ? 0.10 : 0.02);
        const cTick = ((this.time * this.opts.speedScale) * 2.2) | 0;
        for (let i = 0; i < sc.crows.length; i++) {
          if (sc.crows[i].state !== "perched") {
            this._renderCrow(ctx, cy, sc, sc.crows[i], haze, cTick);
          }
        }
      }

      // 5. 随强风翻飞的麦芒微光（受昼夜主色与 accentRate 联动）
      const chaffBase = cy.nightF > 0.55 ? th.moonCore : th.sunCore;
      const accents = cy.nightF > 0.55 ? th.nightAccents : th.accents;
      const chaffBaseStr = rgbStr(chaffBase, 0.68);
      const chaffAccStrs = accents.map((a) => rgbStr(a, 0.68));
      const chaffAccLim = this.opts.accentRate > 0.01 ? clamp(0.14 * this.opts.accentRate, 0, 0.45) : 0;
      ctx.font = `600 ${Math.round(cw * 0.96)}px Consolas, "Cascadia Mono", monospace`;
      for (let i = 0; i < this.chaff.length; i++) {
        const chf = this.chaff[i];
        ctx.fillStyle = (chaffAccLim > 0 && chf.accentPick < chaffAccLim)
          ? chaffAccStrs[chf.accentIdx % chaffAccStrs.length]
          : chaffBaseStr;
        ctx.fillText(chf.speedU > 0.072 ? "~" : "·", chf.u * W, chf.v * H);
      }

      // 6. 掠过晴空/暮空的归鸟剪影（夜深时归巢隐去）
      if (cy.nightF < 0.72 && this.birds.length > 0) {
        const bAlpha = clamp(1 - cy.nightF * 1.25, 0.18, 0.84);
        ctx.font = `600 ${Math.round(cw * 1.06)}px Consolas, "Cascadia Mono", monospace`;
        ctx.fillStyle = rgbStr(mixRGB(cy.skyTop, [16, 10, 10], 0.58), bAlpha);
        for (let i = 0; i < this.birds.length; i++) {
          const b = this.birds[i];
          const bx = b.u * W, by = b.v * H;
          const w = Math.sin(b.phase) * 7;
          const g = w > 2 ? "^" : (w < -2 ? "v" : "~");
          ctx.fillText(g, bx - 7, by + w * 0.4);
          ctx.fillText(g, bx + 7, by + w * 0.4);
        }
      }
    }

    // 离线烘焙「电子包浆」微失真滤镜（仅首帧或参数变化时执行，稳态 0 次 getImageData！）
    _buildPatinaFrame(k, isLight) {
      if (!this._patinaCanvas || !this._patinaCtx || !this._blurCanvas) return false;
      const pw = this._patinaCanvas.width, ph = this._patinaCanvas.height;
      if (pw < 16 || ph < 12) return false;
      const pctx = this._patinaCtx;
      pctx.imageSmoothingEnabled = true;
      pctx.clearRect(0, 0, pw, ph);
      pctx.drawImage(this._blurCanvas, 0, 0, pw, ph);
      let img;
      try { img = pctx.getImageData(0, 0, pw, ph); } catch (e) { return false; }
      const d = img.data;
      if (!this._patinaCopy || this._patinaCopy.length !== d.length) {
        this._patinaCopy = new Uint8ClampedArray(d.length);
      }
      this._patinaCopy.set(d);
      const copy = this._patinaCopy;
      const step = Math.round(15 + clamp(k, 0.10, 1.60) * 10);
      const invStep = 1 / step;
      const driftMix = clamp(0.14 + k * 0.10, 0.12, 0.30);
      const rowBytes = pw * 4;
      for (let y = 0; y < ph; y++) {
        const rowOff = y * rowBytes;
        for (let x = 0; x < pw; x++) {
          const i = rowOff + (x << 2);
          const iL = rowOff + ((x > 0 ? x - 1 : x) << 2);
          const iR = rowOff + ((x < pw - 1 ? x + 1 : x) << 2);
          const r = copy[i] * (1 - driftMix) + copy[iL] * driftMix;
          const g = copy[i + 1];
          const b = copy[i + 2] * (1 - driftMix) + copy[iR + 2] * driftMix;
          const qR = Math.round(r * invStep) * step;
          const qG = Math.round(g * invStep) * step;
          const qB = Math.round(b * invStep) * step;
          const luma = r * 0.299 + g * 0.587 + b * 0.114;
          const biasG = (!isLight && luma < 78) ? 3.5 : 0;
          const biasR = (!isLight && luma > 135) ? 3.0 : 0;
          d[i]     = clamp(Math.round(qR * 0.72 + r * 0.28 + biasR), 0, 255);
          d[i + 1] = clamp(Math.round(qG * 0.72 + g * 0.28 + biasG), 0, 255);
          d[i + 2] = clamp(Math.round(qB * 0.72 + b * 0.28 - biasG * 0.4), 0, 255);
        }
      }
      pctx.putImageData(img, 0, 0);
      return true;
    }

    render() {
      const ctx = this.ctx, W = this.width, H = this.height, th = this.theme;
      const cy = this._cycleState();
      if (!this.opts.copyBlur || !this._bufCtx || !this._bufCanvas) {
        this._renderScene(ctx, cy);
        this._renderNightStarsCrisp(ctx, cy, 0.15);
        return;
      }
      const k = this._mapBlurLevel(this.opts.blurLevel);
      const isLight = Boolean(th && th.isLight);
      this._renderScene(this._bufCtx, cy);

      if (this._blurCtx) {
        this._blurCtx.imageSmoothingEnabled = true;
        this._blurCtx.clearRect(0, 0, this._blurCanvas.width, this._blurCanvas.height);
        this._blurCtx.drawImage(this._bufCanvas, 0, 0, this._blurCanvas.width, this._blurCanvas.height);
      }
      if (this._blur2Ctx) {
        this._blur2Ctx.imageSmoothingEnabled = true;
        this._blur2Ctx.clearRect(0, 0, this._blur2Canvas.width, this._blur2Canvas.height);
        this._blur2Ctx.drawImage(this._blurCanvas, 0, 0, this._blur2Canvas.width, this._blur2Canvas.height);
      }
      if (this._blur3Ctx && this._blur2Canvas) {
        this._blur3Ctx.imageSmoothingEnabled = true;
        this._blur3Ctx.clearRect(0, 0, this._blur3Canvas.width, this._blur3Canvas.height);
        this._blur3Ctx.drawImage(this._blur2Canvas, 0, 0, this._blur3Canvas.width, this._blur3Canvas.height);
      }
      let hasPatina = this._hasPatinaFrame;
      if (this._patinaDirty) {
        hasPatina = this._buildPatinaFrame(k, isLight);
        this._hasPatinaFrame = hasPatina;
        this._patinaDirty = false;
      }

      const extra = Math.max(0, k - 1.25);
      const extNorm = clamp(extra / Math.max(0.01, BLUR_K_MAX - 1.25), 0, 1);

      // 在低分 _blurCanvas (0.25x，仅 6% 屏幕像素) 上按精确代数等效透明度合批 patina + blur2 + blur3，零画质偏差！
      let accA = clamp((k - 0.05) * 0.90, 0.10, 0.90) + extNorm * 0.04;
      if (this._blurCtx && this._blurCanvas) {
        const bctx = this._blurCtx;
        const blW = this._blurCanvas.width, blH = this._blurCanvas.height;
        bctx.save();
        if (hasPatina) {
          const aP = clamp(0.10 + k * 0.10, 0.08, 0.26) * (isLight ? 0.72 : 1.0) * (1 - extNorm * 0.80);
          if (aP > 0.002) {
            const nextA = 1 - (1 - accA) * (1 - aP);
            bctx.imageSmoothingEnabled = true;
            bctx.globalAlpha = aP / nextA;
            bctx.drawImage(this._patinaCanvas, 0, 0, blW, blH);
            accA = nextA;
          }
        }
        const mix2 = clamp((k - 0.24) * 0.94, 0, 0.84) + extNorm * 0.08;
        if (this._blur2Canvas && mix2 > 0.01) {
          const a2 = clamp(mix2, 0, 0.94);
          const nextA = 1 - (1 - accA) * (1 - a2);
          bctx.globalAlpha = a2 / nextA;
          bctx.drawImage(this._blur2Canvas, 0, 0, blW, blH);
          accA = nextA;
        }
        const mix3 = clamp((k - 0.60) * 0.88, 0, 0.78) + extNorm * 0.16;
        if (this._blur3Canvas && mix3 > 0.01) {
          const a3 = clamp(mix3, 0, 0.96);
          const nextA = 1 - (1 - accA) * (1 - a3);
          bctx.globalAlpha = a3 / nextA;
          bctx.drawImage(this._blur3Canvas, 0, 0, blW, blH);
          accA = nextA;
          if (k > 0.90) {
            const offX = (Math.min(k, 1.35) - 0.85) * 10 * (blW / W);
            const offY = (Math.min(k, 1.35) - 0.85) * 5 * (blH / H);
            const padX = Math.ceil(Math.abs(offX)) + 1, padY = Math.ceil(Math.abs(offY)) + 1;
            bctx.globalAlpha = clamp(mix3 * 0.42, 0, 0.55);
            bctx.drawImage(this._blur3Canvas, offX - padX, offY - padY, blW + padX * 2, blH + padY * 2);
            bctx.drawImage(this._blur3Canvas, -offX - padX, -offY - padY, blW + padX * 2, blH + padY * 2);
          }
          if (extNorm > 0.005) {
            const off2X = (4.0 + extNorm * 8.0) * (blW / W);
            const off2Y = (2.6 + extNorm * 5.2) * (blH / H);
            const pad2X = Math.ceil(off2X) + 1, pad2Y = Math.ceil(off2Y) + 1;
            bctx.globalAlpha = extNorm * 0.34;
            bctx.drawImage(this._blur3Canvas, off2X - pad2X, -pad2Y, blW + pad2X * 2, blH + pad2Y * 2);
            bctx.drawImage(this._blur3Canvas, -off2X - pad2X, -pad2Y, blW + pad2X * 2, blH + pad2Y * 2);
            bctx.drawImage(this._blur3Canvas, -pad2X, off2Y - pad2Y, blW + pad2X * 2, blH + pad2Y * 2);
            bctx.drawImage(this._blur3Canvas, -pad2X, -off2Y - pad2Y, blW + pad2X * 2, blH + pad2Y * 2);
          }
        }
        bctx.restore();
      }

      const comp = (this._compCtx && this._compCanvas) ? this._compCtx : ctx;
      const cwOut = comp === ctx ? W : this._compCanvas.width;
      const chOut = comp === ctx ? H : this._compCanvas.height;

      comp.save();
      comp.imageSmoothingEnabled = true;
      comp.globalCompositeOperation = "source-over";
      const sharpA = clamp(1.0 - Math.max(0, k - 0.68) * 0.96, 0.10, 1.0) * (1 - extNorm * 0.72);
      if (sharpA < 0.99) {
        comp.globalAlpha = 1;
        comp.fillStyle = "#080504";
        comp.fillRect(0, 0, cwOut, chOut);
      }
      comp.globalAlpha = sharpA;
      comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);

      if (this._blurCanvas) {
        comp.globalAlpha = clamp(accA, 0.10, 0.998);
        comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut);
      }
      if (!isLight) {
        const kGlow = Math.min(k, 1.30);
        const glowA = 0.15 + 0.13 * kGlow;
        comp.globalCompositeOperation = "lighter";
        const bufGlowA = 0.17 * (1 - extNorm * 0.82);
        if (bufGlowA > 0.005) {
          comp.globalAlpha = bufGlowA;
          comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);
        }
        if (this._blurCanvas) {
          comp.globalAlpha = glowA + 0.17 * extNorm * 0.82;
          comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut);
        }
        if (this._crushDirty) this._rebuildCrushCache();
        if (this._crushCanvas) {
          comp.globalCompositeOperation = "multiply"; comp.globalAlpha = 1;
          comp.drawImage(this._crushCanvas, 0, 0, cwOut, chOut);
        }
      }
      comp.globalCompositeOperation = "source-over";
      comp.globalAlpha = 1;
      if (this._grainPattern) { comp.fillStyle = this._grainPattern; comp.fillRect(0, 0, cwOut, chOut); }
      comp.restore();

      if (comp !== ctx) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.drawImage(this._compCanvas, 0, 0, W, H);
        if (cy.starAlpha > 0.015 && cy.sunVis <= 0) {
          this._renderNightStarsCrisp(ctx, cy, k);
        }
        ctx.restore();
      } else if (cy.starAlpha > 0.015 && cy.sunVis <= 0) {
        this._renderNightStarsCrisp(ctx, cy, k);
      }
    }

    _renderIfPaused() { if (this.paused && !this.disposed && this.clumpLayers.length) this.render(); }

    _loop = (ts) => {
      if (this.disposed || this.paused) { this.rafId = 0; return; }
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
        this._stepWorld(dt);
        this.render();
      } catch (err) {
        if (typeof console !== "undefined" && console.error) console.error("[AsciiWheatSunset]", err);
      }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop);
      else this.rafId = 0;
    };

    step(dt) {
      const s = clamp(dt || (1 / 60), 0.001, 0.05);
      this.time += s;
      this._stepWorld(s);
    }

    start() {
      if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") {
        this.lastTs = 0;
        this.lastRenderTs = 0;
        this.rafId = requestAnimationFrame(this._loop);
      }
    }

    setPaused(f) {
      const n = Boolean(f);
      if (this.paused === n) return this.paused;
      this.paused = n;
      if (n) {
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

    setTheme(n) {
      if (THEMES[n]) {
        this.opts.theme = n;
        this.theme = THEMES[n];
        this._spritesDirty = true;
        this._crushDirty = true;
        this._patinaDirty = true;
        this._farWheatDirty = true;
        this._lutKey = "";
        this._skyGradKey = "";
        this._fieldGradKey = "";
        this._renderIfPaused();
      }
    }
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 42), 1, 99);
      this.opts.seed = next;
      this._initWorld();
      // 走几小步让麦簇初始倾角稳定贴合该种子风场
      for (let i = 0; i < 6; i++) this._stepWorld(1 / 60);
      this._patinaDirty = true;
      this._farWheatDirty = true;
      this._renderIfPaused();
      return next;
    }
    setSpeedScale(v) { this.opts.speedScale = clamp(Number(v) || 2.02, 0.2, 2.5); }
    setWindStrength(v) { this.opts.windStrength = clamp(Number(v) || 1.0, 0.2, 2.0); }
    setBirdCount(v) { this.opts.birdCount = clamp(Math.round(Number(v) || 7), 0, 14); this._initWorld(); this._renderIfPaused(); }
    setAccentRate(v) {
      const n = Number(v);
      this.opts.accentRate = clamp(Number.isFinite(n) ? n : 0.72, 0, 2.5);
      this._lutKey = "";
      this._patinaDirty = true;
      this._farWheatDirty = true;
      this._renderIfPaused();
    }
    setPointerEnabled(f) { this.opts.pointer = Boolean(f); if (!f) this.pointer.active = false; }
    setCopyBlur(f) { const _n = Boolean(f), _chg = this.opts.copyBlur !== _n; this.opts.copyBlur = _n; if (_chg && this.width && this.height) { const _d = _n ? 1 : Math.min(2, this.opts.dpr || 1); const _tw = Math.round(this.width * _d), _th = Math.round(this.height * _d); if (this.canvas.width !== _tw || this.canvas.height !== _th) { this.canvas.width = _tw; this.canvas.height = _th; this.ctx.setTransform(_d, 0, 0, _d, 0, 0); } } this._renderIfPaused(); }
    setBlurLevel(v) {
      const n = Number(v);
      this.opts.blurLevel = clamp(Number.isFinite(n) ? n : 1.0, 0.10, 1.60);
      this._crushDirty = true;
      this._patinaDirty = true;
      this._renderIfPaused();
    }
    setBlockScale(v) { this.opts.blockScale = clamp(Number(v) || 1.0, 0.50, 1.50); this.resize(); }
    setBrightness(v) {
      const b = clamp(Number(v) || 1, 0.5, 1.5);
      this.opts.brightness = b;
      if (this.canvas && this.canvas.style) this.canvas.style.filter = Math.abs(b - 1) < 0.005 ? "" : `brightness(${b.toFixed(2)})`;
      this._renderIfPaused();
    }
    setTargetFps(fps) { this.opts.targetFps = clamp(Number(fps) || 60, 10, 144); }

    _bindEvents() {
      if (typeof window === "undefined") return;
      this._onMove = (e) => {
        if (!this.opts.pointer) return;
        const r = this.canvas.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
        const now = performance.now ? performance.now() : Date.now();
        const dtt = Math.max(0.016, (now - (this.pointer.lastTs || now - 16)) / 1000);
        if (this.pointer.active) this.pointer.vx = (nx - this.pointer.x) / dtt;
        this.pointer.x = nx; this.pointer.y = ny; this.pointer.lastTs = now;
        this.pointer.active = nx >= 0 && ny >= 0 && nx <= r.width && ny <= r.height;
      };
      this._onLeave = () => { this.pointer.active = false; };
      this._onResize = () => this.resize();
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
    }
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiWheatSunsetEngine, THEMES, CYCLE_DURATION };
  globalScope.AsciiWheatSunsetEngine = AsciiWheatSunsetEngine;
})(typeof window !== "undefined" ? window : globalThis);
