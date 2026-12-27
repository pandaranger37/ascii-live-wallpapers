/**
 * ASCII Chinese Splashed-Ink & Splashed-Color Shanshui Cloud Sea Engine v6 — 18 · 泼墨泼彩云海群峰
 * ---------------------------------------------------------------------------
 * 100% Original poetic Chinese splashed-ink / splashed-color (泼墨泼彩) Shanshui wallpaper:
 * - Broad, gently flat-topped / softly domed Shanshui peaks (平头微拱，彻底告别尖锥雪山感！)
 *   built with asymmetric super-Gaussian ridges (p = 2.6..3.6) across 4 misty depth planes
 *   including a brand-new ultra-distant ethereal horizon peak range (新增极远幽峰)
 * - Outer-Vibrant → Inner-Deep Poetic Ink Gradient (外圈鲜艳多色块、越往山心越深邃！):
 *   computes true 2D perpendicular contour distance (perpDepth) from each peak's silhouette
 *   (top crest AND left/right slopes alike) so the entire outer halo glows with rich mineral
 *   color blocks & lively accents while the inner heart plunges into deep brooding dark ink
 * - Extra misty dreamlike softness ("大概能看到一个轮廓"): soft wet-ink watercolor underwash
 *   + wide 4.5–6.5 cell outer mist bleed + domain-warped swirling clouds across all 4 valleys
 * - Height-anchored all-aspect responsive grid + live setAccentRate(0..2.5) + 10–160% deep
 *   myopia blur with subtle electronic patina (_buildPatinaFrame).
 */

(function (globalScope) {
  "use strict";

  const SKIN_RAMP = ":;t%SX8#@";
  const CORE_RAMP = ".,':;t%S";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const CLOUD_RAMP = ":;~t%S";
  const SUBSAMPLES = [0.5, 0.5, 0.24, 0.28, 0.76, 0.28, 0.24, 0.72, 0.76, 0.72];

  const THEMES = {
    dawn_peaks: {
      isLight: false,
      skyTop: "#05070D", skyMid: "#0D1420", skyHor: "#1D2A3A", crushBase: [-1, 1, 2],
      grid: "rgba(218, 228, 240, 0.014)", sunRGB: "220,236,252",
      fogVeilRGB: "190,218,244", fogVeilAlpha: 0.22,
      washRGB: ["44,68,100", "28,48,74", "14,24,40", "6,10,18"],
      // 4 层峰峦强景深递进：远峰冷青明晰显形 -> 近峰深沉浓墨扎实醒目！
      peakCoreCells: [
        ["#1C2E46", "#263E5E", "#33537C", "#446B9C", "#5987BC", "#72A5DA"], // 0 极远幽峰（夜空冷青清晰可辨）
        ["#111F33", "#1A2F4C", "#25436A", "#335B8C", "#4577B0", "#5C96CE"], // 1 远景叠嶂
        ["#060B14", "#0C1626", "#142642", "#203D66", "#315B92", "#477EC0"], // 2 中景平顶主峰（心深黑、外鲜蓝青）
        ["#020408", "#050A12", "#0B1526", "#152844", "#234370", "#3868A6"], // 3 近景烟墨低岭（最深浓扎实）
      ],
      // 外圈鲜艳矿彩色块池（专门铺在每座山的外圈轮廓带，与深暗山心拉开强烈意境反差！）
      rimPalette: ["#38A8D8", "#46D6C8", "#5E86F0", "#E89A48", "#D86A5C"],
      edgeHi: "#9CE4FF", edgeLo: "#4A7AA2",
      monoEdgeHi: "#7C96B4", monoEdgeLo: "#445870", monoRimGlyph: "#D2E0EE",
      coreGlyph: "#263B54", rimGlyph: "#E8F8FF",
      // 玄夜水墨 5 档对比跳异色：[朱砂印红, 泥金琥珀, 石青冰蓝, 烟霞淡紫, 宣白星光]
      accents: ["#FF5E42", "#FFD65A", "#42F8E8", "#B88EFF", "#FFFFFF"],
      cloudCells: ["#131E2C", "#1C2C40", "#283E56", "#375270", "#4A698A", "#6284A6"],
      cloudHi: "#B6CAE0", cloudMid: "#829CB6", cloudLo: "#4A627A",
      eagleCell: "#161C24", eagleHi: "#F6E8CC", eagleLo: "#889AB0",
    },
    celadon_mist: {
      isLight: false,
      skyTop: "#040A0E", skyMid: "#081920", skyHor: "#16323B", crushBase: [-2, 3, 3],
      grid: "rgba(164, 232, 224, 0.014)", sunRGB: "178,244,234",
      fogVeilRGB: "158,238,228", fogVeilAlpha: 0.23,
      washRGB: ["32,78,88", "20,56,64", "10,30,38", "4,14,18"],
      peakCoreCells: [
        ["#16343E", "#1F4956", "#2B6272", "#3A7F92", "#4DA0B4", "#66C2D4"], // 0 极远幽峰（清碧明晰）
        ["#0D242C", "#143742", "#1E4E5C", "#2B6A7B", "#3C8A9C", "#52AEBE"], // 1 远景叠嶂
        ["#051015", "#0A1E27", "#11313E", "#1B4B5C", "#286B7E", "#3D92A4"], // 2 中景平顶主峰
        ["#02070A", "#051016", "#0A1E28", "#133442", "#205264", "#327A8E"], // 3 近景烟墨低岭
      ],
      rimPalette: ["#32D4B8", "#50E8A4", "#48B4E8", "#F0B850", "#FF7858"],
      edgeHi: "#96FFF0", edgeLo: "#3A8884",
      monoEdgeHi: "#76B2AE", monoEdgeLo: "#3C6B6A", monoRimGlyph: "#CEEAE6",
      coreGlyph: "#1E464C", rimGlyph: "#E4FFF9",
      // 青绿烟岚 5 档对比跳异色：[暖橘朱霞, 鎏金晨光, 碧玉青翠, 黛紫雾岚, 素白银岚]
      accents: ["#FF6844", "#FFE066", "#4AFFB8", "#C692FF", "#F4FFFC"],
      cloudCells: ["#0D2028", "#15303A", "#1F4452", "#2C5B6A", "#3E7584", "#5693A0"],
      cloudHi: "#B4DCD8", cloudMid: "#78AEAE", cloudLo: "#3E6E74",
      eagleCell: "#0E2026", eagleHi: "#DEFBF7", eagleLo: "#6EAAB6",
    },
    ink_summit: {
      // 素宣泼墨泼彩意境版（白宣留白 + 清浅空灵流云字符块 + 四层强景深递进山峦！）
      isLight: true,
      skyTop: "#F4F4EE", skyMid: "#F7F7F2", skyHor: "#EFF0EA", crushBase: [0, 0, 0],
      // 极淡底网格在白宣主题中仅微弱隐现，绝不切割山心
      grid: "rgba(40, 48, 56, 0.005)", sunRGB: "255,255,252",
      fogVeilRGB: "250,251,247", fogVeilAlpha: 0.48,
      washRGB: ["144,164,172", "106,130,140", "72,92,102", "42,54,64"],
      monoWashRGB: ["156,160,164", "118,122,126", "82,86,90", "50,54,58"],
      // 四层清晰景深阶梯：极远幽峰青灰清晰可辨 -> 远嶂沉稳 -> 中主峰端庄 -> 近山墨骨最浓最扎实！
      peakCoreCells: [
        ["#647682", "#768996", "#8B9EAB", "#A0B3BF", "#B6C8D2", "#CBDADE"], // 0 极远幽峰（与宣纸拉开清晰对比，绝不隐身）
        ["#44525D", "#566673", "#6B7E8C", "#8296A4", "#9AB0BC", "#B4C8D2"], // 1 远景叠嶂
        ["#1B222A", "#2A3440", "#3C4B5B", "#52687A", "#6B899C", "#86A8B8"], // 2 中景平顶主峰（润墨山心 -> 清青绿外圈）
        ["#141A22", "#222B36", "#334150", "#475C6E", "#607C90", "#7B9CAE"], // 3 近景烟墨低岭（最醒目扎实且温润不发死）
      ],
      // 纯色水墨色阶（异色比例 = 0% 时同样保持四层清晰递进的宣纸水墨！）
      monoPeakCells: [
        ["#6C7074", "#7E8286", "#92969A", "#A6AAAD", "#BABDBE", "#CECFD0"],
        ["#4A4E52", "#5D6166", "#72767B", "#888C91", "#9FA3A7", "#B6B9BC"],
        ["#1D2024", "#2F3338", "#45494F", "#5E6268", "#787C82", "#92969B"],
        ["#16191D", "#25292E", "#393D42", "#50545A", "#686C72", "#82868C"],
      ],
      // 张大千式泼彩外圈鲜艳矿彩色块：[石青绿, 碧石青, 群青岚, 赭石暖金, 淡朱砂]
      rimPalette: ["#38A096", "#448AC0", "#56AE90", "#CE924C", "#CE6652"],
      edgeHi: "#50868C", edgeLo: "#9CB4BC",
      monoEdgeHi: "#6A6E72", monoEdgeLo: "#A8ACAF", monoRimGlyph: "#44484D",
      coreGlyph: "#404A54", rimGlyph: "#2C4C54",
      // 素宣水墨 5 档矿彩跳异色：[朱砂印泥, 赭石泥金, 石青苍绿, 花青群青, 柔炭淡墨]
      accents: ["#D64A34", "#C6882C", "#229E94", "#3270C6", "#4A525C"],
      // 全部云雾字符保留细腻可读的极浅银灰色（绝不弄没，也绝不厚重发黑！）
      cloudCells: ["#F1F3F1", "#F5F6F4", "#F8F9F7", "#FBFCFA", "#FDFDFC", "#FFFFFF"],
      cloudHi: "#A6AEB6", cloudMid: "#BCC3CA", cloudLo: "#D0D6DC",
      eagleCell: "#3E464E", eagleHi: "#283038", eagleLo: "#828A92",
    },
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hexToRgb(hex) {
    const s = hex.charCodeAt(0) === 35 ? hex.slice(1) : hex;
    const n = parseInt(s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function parseRgbStr(str) {
    const parts = str.split(",");
    return [Number(parts[0]) || 0, Number(parts[1]) || 0, Number(parts[2]) || 0];
  }
  function sampleRampRgb(rampRgb, t) {
    const maxIdx = rampRgb.length - 1;
    const scaled = clamp(t, 0, 1) * maxIdx;
    const i0 = Math.floor(scaled);
    const i1 = i0 < maxIdx ? i0 + 1 : maxIdx;
    const f = scaled - i0;
    const c0 = rampRgb[i0], c1 = rampRgb[i1];
    return [
      c0[0] + (c1[0] - c0[0]) * f,
      c0[1] + (c1[1] - c0[1]) * f,
      c0[2] + (c1[2] - c0[2]) * f,
    ];
  }
  function mixRgbToCss(a, b, w) {
    const t = clamp(w, 0, 1);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }
  // 预解析各主题的 RGB 色阶缓存，供每帧连续湿墨插值零开销使用
  for (const key of Object.keys(THEMES)) {
    const th = THEMES[key];
    th._peakCoreRgb = th.peakCoreCells.map((row) => row.map(hexToRgb));
    th._monoPeakRgb = (th.monoPeakCells || th.peakCoreCells).map((row) => row.map(hexToRgb));
    th._rimPaletteRgb = th.rimPalette.map(hexToRgb);
    th._washRgbArr = th.washRGB.map(parseRgbStr);
    th._monoWashRgbArr = (th.monoWashRGB || th.washRGB).map(parseRgbStr);
    th._coreGlyphRgb = hexToRgb(th.coreGlyph);
    th._rimGlyphRgb = hexToRgb(th.rimGlyph);
    th._monoRimGlyphRgb = hexToRgb(th.monoRimGlyph || th.rimGlyph);
    th._edgeHiRgb = hexToRgb(th.edgeHi);
    th._monoEdgeHiRgb = hexToRgb(th.monoEdgeHi || th.edgeHi);
  }
  // 平滑并集（避免多座平顶山相加产生尖角猫耳，自然连成端庄起伏的平顶山脉与圆润山鞍！）
  function smax(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * h + a * (1 - h) + k * h * (1 - h);
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 > 1e-6 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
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

  const BLUR_OLD_DEFAULT = 0.79;
  const BLUR_K_MAX = Math.max(1.65, Number((BLUR_OLD_DEFAULT * 1.38).toFixed(3))); // 1.65
  const BLOCK_OLD_DEFAULT = 0.91;

  class AsciiCloudEaglesEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "ink_summit", seed: 41, speedScale: 0.81, cloudSpeed: 1.0, eagleCount: 2, accentRate: 1.67,
        pointer: true, copyBlur: true, blurLevel: 1.0, blockScale: 1.0,
        brightness: 1.0, targetFps: 60, autoStart: true,
        dpr: (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1,
        width: null, height: null,
      }, options || {});

      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 41), 1, 99);
      this.opts.speedScale = clamp(Number.isFinite(Number(this.opts.speedScale)) ? Number(this.opts.speedScale) : 0.81, 0.2, 2.5);
      this.opts.accentRate = clamp(Number.isFinite(Number(this.opts.accentRate)) ? Number(this.opts.accentRate) : 1.67, 0, 2.5);
      this.opts.blurLevel = clamp(Number.isFinite(Number(this.opts.blurLevel)) ? Number(this.opts.blurLevel) : 1.0, 0.10, 1.60);
      this.opts.blockScale = clamp(Number(this.opts.blockScale) || 1.0, 0.50, 1.50);

      this.theme = THEMES[this.opts.theme] || THEMES.ink_summit;
      this.time = 0; this.paused = false; this.disposed = false;
      this.rafId = 0; this.lastTs = 0; this.lastRenderTs = 0;
      this.width = 0; this.height = 0;
      this.cw = 13; this.ch = 18; this.cols = 0; this.rows = 0;
      this.pointer = { x: 0, y: 0, active: false };
      this.eagles = [];
      this.peakLayers = [];
      this.cloudBands = [];
      this._bufCanvas = null; this._bufCtx = null;
      this._compCanvas = null; this._compCtx = null;
      this._skyBgCanvas = null; this._skyBgCtx = null; this._skyBgDirty = true;
      this._fogSpriteCanvas = null; this._spritesDirty = true;
      this._crushCanvas = null; this._crushDirty = true;
      this._peakBaseCanvases = [null, null, null, null];
      this._peakBaseCtxs = [null, null, null, null];
      this._peakLiveCanvases = [null, null, null, null];
      this._peakLiveCtxs = [null, null, null, null];
      this._peakLiveDirty = [true, true, true, true];
      this._peakRrIdx = 0;
      this._peakMistBuf = null;
      this._peakData = [null, null, null, null];
      this._peaksDirty = true;
      this._cloudBandCanvases = [null, null, null, null];
      this._cloudBandCtxs = [null, null, null, null];
      this._cloudBandDirty = [true, true, true, true];
      this._cloudRrIdx = 0;
      this._cloudTime = Math.random() * 120;
      this._windMul = 0.9 + Math.random() * 0.25;
      this._windTarget = 0.85 + Math.random() * 0.35;
      this._windTimer = 5 + Math.random() * 8;
      this._lastSceneTime = -999;
      this._cloudBaseYCols = [null, null, null, null];
      this._cloudRowBounds = [[0, 0], [0, 0], [0, 0], [0, 0]];
      this._cloudWarpYBuf = null;
      this._blurCanvas = null; this._blurCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null;
      this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null;
      this._patinaCopy = null; this._patinaDirty = true; this._hasPatinaFrame = false;
      this._grainCanvas = null; this._grainPattern = null;
      this._grainScanCanvas = null; this._grainScanPattern = null;

      this._initBuffers();
      this._buildLayout();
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
        const c = document.createElement("canvas"); c.width = w; c.height = h; return c;
      }
      return null;
    }

    _initBuffers() {
      const grain = this._makeOffscreen(128, 128);
      if (grain) {
        const gctx = grain.getContext("2d"), img = gctx.createImageData(128, 128);
        for (let i = 0; i < img.data.length; i += 4) {
          const p = i >> 2;
          img.data[i] = 2; img.data[i + 1] = 2; img.data[i + 2] = 3;
          img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 977) * 14);
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = grain;
        this._grainScanCanvas = null;
      }
      this._bufCanvas = this._makeOffscreen(320, 240); this._bufCtx = this._bufCanvas ? this._bufCanvas.getContext("2d") : null;
      this._compCanvas = this._makeOffscreen(320, 240); this._compCtx = this._compCanvas ? this._compCanvas.getContext("2d") : null;
      this._skyBgCanvas = this._makeOffscreen(320, 240); this._skyBgCtx = this._skyBgCanvas ? this._skyBgCanvas.getContext("2d") : null;
      this._fogSpriteCanvas = this._makeOffscreen(128, 128);
      this._crushCanvas = this._makeOffscreen(320, 180);
      for (let i = 0; i < 4; i++) {
        this._peakBaseCanvases[i] = this._makeOffscreen(320, 240);
        this._peakBaseCtxs[i] = this._peakBaseCanvases[i] ? this._peakBaseCanvases[i].getContext("2d") : null;
        this._peakLiveCanvases[i] = this._makeOffscreen(320, 240);
        this._peakLiveCtxs[i] = this._peakLiveCanvases[i] ? this._peakLiveCanvases[i].getContext("2d") : null;
        this._cloudBandCanvases[i] = this._makeOffscreen(320, 240);
        this._cloudBandCtxs[i] = this._cloudBandCanvases[i] ? this._cloudBandCanvases[i].getContext("2d") : null;
      }
      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(144, 82); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d", { willReadFrequently: true }) : null;
    }

    _rebuildThemeSprites() {
      this._spritesDirty = false;
      const th = this.theme;
      if (this._fogSpriteCanvas) {
        const fctx = this._fogSpriteCanvas.getContext("2d");
        fctx.clearRect(0, 0, 128, 128);
        const g = fctx.createRadialGradient(64, 64, 3.84, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.fogVeilRGB},1)`);
        g.addColorStop(0.52, `rgba(${th.fogVeilRGB},0.48)`);
        g.addColorStop(1, `rgba(${th.fogVeilRGB},0)`);
        fctx.fillStyle = g;
        fctx.fillRect(0, 0, 128, 128);
      }
    }

    _rebuildSkyBgCache() {
      this._skyBgDirty = false;
      if (!this._skyBgCanvas || !this._skyBgCtx) return;
      const sctx = this._skyBgCtx, W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      sctx.save();
      sctx.clearRect(0, 0, W, H);
      const sky = sctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, th.skyTop); sky.addColorStop(0.55, th.skyMid); sky.addColorStop(1, th.skyHor);
      sctx.fillStyle = sky; sctx.fillRect(0, 0, W, H);

      if (!th.isLight) {
        sctx.save(); sctx.globalCompositeOperation = "lighter";
        const sg = sctx.createRadialGradient(W * 0.48, H * 0.28, 16, W * 0.50, H * 0.40, Math.min(W, H) * 0.68);
        sg.addColorStop(0, `rgba(${th.sunRGB},0.16)`); sg.addColorStop(0.55, `rgba(${th.sunRGB},0.05)`); sg.addColorStop(1, `rgba(${th.sunRGB},0)`);
        sctx.fillStyle = sg; sctx.fillRect(0, 0, W, H);
        sctx.restore();
      }
      sctx.restore();
    }

    _rebuildCrushCache() {
      this._crushDirty = false;
      if (!this._crushCanvas || !this.theme || this.theme.isLight) return;
      const cw = this._crushCanvas.width, ch = this._crushCanvas.height;
      const cctx = this._crushCanvas.getContext("2d");
      const k = this._mapBlurLevel(this.opts.blurLevel);
      const kGlow = Math.min(k, 1.30);
      const glowA = 0.16 + 0.14 * kGlow;
      const totalGain = 1.0 + 0.12 + 0.08 + glowA;
      const cVal = clamp(Math.round(255 * (0.95 - 0.04 * kGlow) / totalGain), 132, 198);
      const mVal = Math.round(cVal * 0.83), eVal = Math.round(cVal * 0.58), cb = (this.theme && this.theme.crushBase) || [0, 0, 0];
      const crush = cctx.createRadialGradient(cw * 0.5, ch * 0.43, Math.min(cw, ch) * 0.18, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.78);
      crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
      crush.addColorStop(0.58, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + cb[1], 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
      crush.addColorStop(1, `rgb(${clamp(eVal + cb[0], 0, 255)},${clamp(eVal + cb[1], 0, 255)},${clamp(eVal + cb[2], 0, 255)})`);
      cctx.fillStyle = crush;
      cctx.fillRect(0, 0, cw, ch);
    }

    resize(w, h) {
      const prevW = this.width, prevH = this.height;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : null;
      const W = Math.max(320, Math.round(w || (rect && rect.width) || 1280));
      const H = Math.max(240, Math.round(h || (rect && rect.height) || 720));
      const dpr = this.opts.copyBlur ? 1 : Math.min(2, this.opts.dpr || 1);
      this.width = W; this.height = H;
      this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const bw = Math.max(180, Math.round(W * 0.50));
      const bh = Math.max(110, Math.round(H * 0.50));
      const sx = bw / W, sy = bh / H;
      if (this._bufCanvas && this._bufCtx) {
        this._bufCanvas.width = bw;
        this._bufCanvas.height = bh;
        this._bufCtx.setTransform(sx, 0, 0, sy, 0, 0);
      }
      if (this._compCanvas) {
        this._compCanvas.width = bw;
        this._compCanvas.height = bh;
      }
      if (this._skyBgCanvas && this._skyBgCtx) {
        this._skyBgCanvas.width = bw;
        this._skyBgCanvas.height = bh;
        this._skyBgCtx.setTransform(sx, 0, 0, sy, 0, 0);
      }
      for (let i = 0; i < 4; i++) {
        if (this._peakBaseCanvases[i] && this._peakBaseCtxs[i]) {
          this._peakBaseCanvases[i].width = bw;
          this._peakBaseCanvases[i].height = bh;
          this._peakBaseCtxs[i].setTransform(sx, 0, 0, sy, 0, 0);
        }
        if (this._peakLiveCanvases[i] && this._peakLiveCtxs[i]) {
          this._peakLiveCanvases[i].width = bw;
          this._peakLiveCanvases[i].height = bh;
          this._peakLiveCtxs[i].setTransform(sx, 0, 0, sy, 0, 0);
        }
        if (this._cloudBandCanvases[i] && this._cloudBandCtxs[i]) {
          this._cloudBandCanvases[i].width = bw;
          this._cloudBandCanvases[i].height = bh;
          this._cloudBandCtxs[i].setTransform(sx, 0, 0, sy, 0, 0);
        }
        this._peakLiveDirty[i] = true;
        this._cloudBandDirty[i] = true;
      }
      if (this._crushCanvas) {
        this._crushCanvas.width = Math.max(160, Math.round(W * 0.35));
        this._crushCanvas.height = Math.max(90, Math.round(H * 0.35));
      }
      if (this._blurCanvas) { this._blurCanvas.width = Math.max(90, Math.round(W * 0.25)); this._blurCanvas.height = Math.max(56, Math.round(H * 0.25)); }
      if (this._blur2Canvas) { this._blur2Canvas.width = Math.max(46, Math.round(W * 0.11)); this._blur2Canvas.height = Math.max(28, Math.round(H * 0.11)); }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.046)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.046)); }
      if (this._patinaCanvas) { const mBlk = clamp(Math.round(Math.min(W, H) / 96), 7, 12); this._patinaCanvas.width = Math.max(64, Math.round(W / mBlk)); this._patinaCanvas.height = Math.max(40, Math.round(H / mBlk)); }
      const patCtx = this._compCtx || this.ctx;
      if (this._grainCanvas && patCtx && patCtx.createPattern) this._grainPattern = patCtx.createPattern(this._grainCanvas, "repeat");
      if (this._grainScanCanvas && patCtx && patCtx.createPattern) this._grainScanPattern = patCtx.createPattern(this._grainScanCanvas, "repeat");

      // 以旧版 91% 为新 100% 中心，完整支持 50%–150% blockScale 线性缩放
      const bs = clamp(this.opts.blockScale || 1.0, 0.50, 1.50);
      const effBs = bs * BLOCK_OLD_DEFAULT;
      const baseCw = Math.min(W / 44, Math.sqrt(H) * 0.45);
      this.cw = clamp(Math.round(baseCw * effBs), 6, 26);
      this.ch = Math.max(8, Math.round(this.cw * 1.36));
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);
      this._colX = new Float32Array(this.cols + 2);
      this._rowY = new Float32Array(this.rows + 2);
      for (let c = 0; c <= this.cols + 1; c++) this._colX[c] = Math.round(c * this.cw * sx) / sx;
      for (let r = 0; r <= this.rows + 1; r++) this._rowY[r] = Math.round(r * this.ch * sy) / sy;
      this._cloudWarpYBuf = new Float32Array(this.cols);
      this._peakMistBuf = new Float32Array(this.cols);

      this._skyBgDirty = true;
      this._spritesDirty = true;
      this._crushDirty = true;
      this._peaksDirty = true;
      this._patinaDirty = true;

      if (prevW > 0 && prevH > 0 && this.eagles.length && (prevW !== W || prevH !== H)) this._initWorld();
      this._renderIfPaused();
    }

    // 单座山峰的多元体型原型轮廓（v6.6：6 种中国山水硬朗山骨原型，彻底告别对称圆馒头！）
    _evalPeakShape(pk, u) {
      const d = u - pk.c;
      const w = d < 0 ? pk.wl : pk.wr;
      const s = Math.abs(d) / Math.max(0.025, w);
      if (s > 3.6) return 0;
      const dir = pk.dir || 1;
      const tilt = pk.tilt || 0;
      const crag = pk.crag || 0;
      const kind = pk.shapeKind || "crag_mesa";

      // 轻微岩脊折面微调（作用于山肩与坡面，峰顶正中保持平滑钝石顶，绝不戳出尖针！）
      const facetMask = smoothstep(0.22, 0.55, s) * Math.exp(-s * s * 0.85);
      const facet = crag * (0.045 * Math.sin(s * 6.4 + pk.c * 19) + 0.025 * Math.cos(s * 11.2 - pk.c * 13)) * facetMask;
      let v = 0;

      if (kind === "slender_spire") {
        // 修长秀峰（桂林独秀/黄山平钝石柱型）：窄身高挑 + 微斜钝平石冠 + 硬朗直立崖侧（绝非尖针！）
        const body = Math.exp(-Math.pow(s, 4.8));
        const topSlope = 1.0 + tilt * clamp(d / Math.max(0.04, w), -0.75, 0.75);
        const shoulderCut = 1.0 - 0.06 * smoothstep(0.42, 0.72, s) * (1.0 - smoothstep(0.72, 1.10, s));
        v = pk.h * clamp(body * topSlope * shoulderCut + facet, 0, 1.08);
      } else if (kind === "crag_mesa") {
        // 硬朗方肩崖台（岱宗平顶峭壁型）：一侧陡壁硬折、顶部微斜平阔、另一侧缓坡舒展
        const isSteep = (d * dir) < 0;
        const p = isSteep ? (pk.pSteep || 5.4) : (pk.pGentle || 2.35);
        const body = Math.exp(-Math.pow(s, p));
        const topTilt = 1.0 + tilt * clamp(d / Math.max(0.04, w), -0.85, 0.85);
        v = pk.h * clamp(body * topTilt + facet * 1.15, 0, 1.10);
      } else if (kind === "stepped_terrace") {
        // 折肩错台峰（斧劈皴叠肩型）：挺拔硬朗主峰 + 半山腰明显横向岩石台肩折出
        const isSteep = (d * dir) < 0;
        const pMain = isSteep ? 4.8 : 3.2;
        const mainV = pk.h * Math.exp(-Math.pow(s, pMain)) * (1.0 + tilt * clamp(d / Math.max(0.04, w), -0.7, 0.7));
        const subC = pk.c + dir * (pk.subOff || (pk.wr * 0.96));
        const subW = pk.subW || (Math.max(pk.wl, pk.wr) * 0.78);
        const subS = Math.abs(u - subC) / Math.max(0.03, subW);
        const subV = (pk.h * (pk.subH || 0.62)) * Math.exp(-Math.pow(subS, 4.6));
        v = smax(mainV, subV, 0.016) + pk.h * facet * 0.85;
      } else if (kind === "skewed_bluff") {
        // 强非对称峭坡（悬崖长尾型）：一面如刀削峭壁直落，另一面拖出修长缓斜长脊
        const isSteep = (d * dir) < 0;
        if (isSteep) {
          const pS = pk.pSteep || 4.4;
          v = pk.h * Math.exp(-Math.pow(s, pS));
        } else {
          // 长尾缓坡带轻微二级岩阶起伏
          const tail = Math.exp(-Math.pow(s, 1.85));
          const stepRipple = 1.0 + 0.075 * Math.sin(s * 4.8) * Math.exp(-s * 0.7);
          v = pk.h * tail * stepRipple;
        }
        v = clamp(v + pk.h * facet, 0, pk.h * 1.08);
      } else if (kind === "broad_ridge") {
        // 矮胖绵延卧岭（长势横展低山型）：宽阔低矮、脊线带 2–3 处微驼与硬折石棱
        const env = Math.exp(-Math.pow(s, 3.4));
        const undul = 1.0
          + 0.13 * Math.sin((d / Math.max(0.06, w)) * 3.8 + (pk.phase || 0))
          + 0.07 * Math.cos((d / Math.max(0.06, w)) * 6.8 - (pk.phase || 0) * 0.7);
        v = pk.h * clamp(env * undul + facet * 0.8, 0, 1.14);
      } else if (kind === "twin_saddle") {
        // 高低双脊马鞍峰：一高一矮、一陡一缓连体双峰夹出清晰马鞍山口
        const mainV = pk.h * Math.exp(-Math.pow(s, 3.7)) * (1.0 + tilt * clamp(d / Math.max(0.04, w), -0.6, 0.6));
        const subC = pk.c + dir * (pk.subOff || (Math.max(pk.wl, pk.wr) * 1.15));
        const subW = pk.subW || (Math.max(pk.wl, pk.wr) * 0.74);
        const subS = Math.abs(u - subC) / Math.max(0.03, subW);
        const subV = (pk.h * (pk.subH || 0.70)) * Math.exp(-Math.pow(subS, 4.1));
        v = smax(mainV, subV, 0.018) + pk.h * facet * 0.9;
      } else {
        v = pk.h * Math.exp(-Math.pow(s, pk.p || 3.0));
      }
      return Math.max(0, v);
    }

    _evalLayerNormY(cfg, u) {
      let h = 0;
      for (let i = 0; i < cfg.peaks.length; i++) {
        const val = this._evalPeakShape(cfg.peaks[i], u);
        h = i === 0 ? val : smax(h, val, cfg.smaxK);
      }
      const gentle = cfg.amp * (0.58 * Math.sin(u * cfg.f1 + cfg.p1) + 0.42 * Math.cos(u * cfg.f2 + cfg.p2));
      return cfg.baseY - (h + gentle);
    }

    // 保结构 99 号中国山水随机种子库（v6.6 多元体型山骨重构 + 严格反撞脸可控随机）：
    // - 6 大中国山水山峰原型（修长秀峰/硬朗方肩崖/折肩错台/悬崖长尾/矮胖卧岭/高低双脊马鞍）彻底告别圆馒头；
    // - 全 4 层实施严格相邻反同型、高宽反差、同层高低错落与跨层防克隆约束，尤其打破最远山“三馒头同高”！
    _buildLayout() {
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 137 + 29);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);
      const SHAPES = ["slender_spire", "crag_mesa", "stepped_terrace", "skewed_bluff", "broad_ridge", "twin_saddle"];

      const buildTypedPeak = (kind, c, hBase, hLo, hHi, dirIn) => {
        const dir = dirIn || (rng() < 0.5 ? -1 : 1);
        const cc = clamp(c, -0.02, 1.02);
        const crag = sRand(0.55, 1.15);
        if (kind === "slender_spire") {
          const w = sRand(0.062, 0.090);
          return {
            shapeKind: kind, c: cc,
            wl: w * sRand(0.86, 1.12), wr: w * sRand(0.86, 1.12),
            h: clamp(hBase * sRand(1.04, 1.16), hLo, hHi),
            dir, tilt: dir * sRand(0.06, 0.14), crag,
          };
        }
        if (kind === "crag_mesa") {
          const wSteep = sRand(0.068, 0.105);
          const wGentle = wSteep * sRand(1.55, 2.25);
          return {
            shapeKind: kind, c: cc,
            wl: dir > 0 ? wSteep : wGentle,
            wr: dir > 0 ? wGentle : wSteep,
            h: clamp(hBase * sRand(0.90, 1.06), hLo, hHi),
            dir, tilt: dir * sRand(0.08, 0.17),
            pSteep: sRand(4.8, 6.2), pGentle: sRand(2.2, 2.6), crag,
          };
        }
        if (kind === "stepped_terrace") {
          const w = sRand(0.072, 0.112);
          return {
            shapeKind: kind, c: cc,
            wl: dir > 0 ? w * 0.85 : w * 1.15,
            wr: dir > 0 ? w * 1.15 : w * 0.85,
            h: clamp(hBase * sRand(0.92, 1.10), hLo, hHi),
            dir, tilt: -dir * sRand(0.05, 0.13),
            subOff: w * sRand(1.05, 1.38), subW: w * sRand(0.75, 1.05), subH: sRand(0.54, 0.68), crag,
          };
        }
        if (kind === "skewed_bluff") {
          const wSteep = sRand(0.055, 0.082);
          const wLong = wSteep * sRand(2.35, 3.45);
          return {
            shapeKind: kind, c: cc,
            wl: dir > 0 ? wSteep : wLong,
            wr: dir > 0 ? wLong : wSteep,
            h: clamp(hBase * sRand(0.86, 1.04), hLo, hHi),
            dir, tilt: dir * sRand(0.05, 0.12),
            pSteep: sRand(4.0, 5.0), crag,
          };
        }
        if (kind === "broad_ridge") {
          const w = sRand(0.165, 0.245);
          return {
            shapeKind: kind, c: cc,
            wl: w * sRand(0.85, 1.15), wr: w * sRand(0.85, 1.15),
            h: clamp(hBase * sRand(0.56, 0.72), Math.max(0.14, hLo * 0.78), hHi * 0.78),
            dir, tilt: 0, phase: sRand(0, 6.28), crag,
          };
        }
        // twin_saddle
        const w = sRand(0.078, 0.116);
        return {
          shapeKind: "twin_saddle", c: cc,
          wl: w * sRand(0.90, 1.12), wr: w * sRand(0.90, 1.12),
          h: clamp(hBase * sRand(0.84, 1.04), hLo, hHi),
          dir, tilt: -dir * sRand(0.04, 0.11),
          subOff: w * sRand(1.18, 1.52), subW: w * sRand(0.68, 0.92), subH: sRand(0.60, 0.75), crag,
        };
      };

      // 严格反撞脸与体型反差校验器：相邻绝不同型、相邻高宽显著分化、同层高低错落 >= 1.45×（或宽比 >= 1.55×）
      const enforceAntiTwin = (peaks, hLo, hHi, forbiddenMainKind) => {
        if (!peaks.length) return peaks;
        peaks.sort((a, b) => a.c - b.c);

        // 1) 若最高峰撞了上一层主峰体型，先换型避免跨层上下克隆
        let topIdx = 0;
        for (let i = 1; i < peaks.length; i++) if (peaks[i].h > peaks[topIdx].h) topIdx = i;
        if (forbiddenMainKind && peaks[topIdx].shapeKind === forbiddenMainKind) {
          const pool = SHAPES.filter((s) => s !== forbiddenMainKind && s !== "broad_ridge");
          const nextKind = pool[Math.floor(rng() * pool.length)];
          peaks[topIdx] = buildTypedPeak(nextKind, peaks[topIdx].c, peaks[topIdx].h, hLo, hHi, -peaks[topIdx].dir);
        }

        // 2) 相邻绝不同型 + 防同向陡崖复制粘贴
        for (let i = 1; i < peaks.length; i++) {
          const prev = peaks[i - 1], cur = peaks[i];
          if (cur.shapeKind === prev.shapeKind) {
            const nextForbidden = (i + 1 < peaks.length) ? peaks[i + 1].shapeKind : null;
            const pool = SHAPES.filter((s) => s !== prev.shapeKind && s !== nextForbidden);
            const chosen = pool[Math.floor(rng() * pool.length)];
            peaks[i] = buildTypedPeak(chosen, cur.c, cur.h, hLo, hHi, -prev.dir);
          } else if (cur.dir === prev.dir) {
            cur.dir = -prev.dir;
            // 同步翻转非对称坡宽以真正镜像朝向
            const tmp = cur.wl; cur.wl = cur.wr; cur.wr = tmp;
            if (cur.tilt) cur.tilt = -cur.tilt;
          }
        }

        // 3) 相邻高宽体型反差（确保相邻两峰绝不差不多高又差不多胖，连跑两轮收口）
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 1; i < peaks.length; i++) {
            const a = peaks[i - 1], b = peaks[i];
            const wA = a.wl + a.wr, wB = b.wl + b.wr;
            const hDiff = Math.abs(a.h - b.h) / Math.max(0.01, Math.max(a.h, b.h));
            const wDiff = Math.abs(wA - wB) / Math.max(0.01, Math.max(wA, wB));
            if (hDiff < 0.24 && wDiff < 0.32) {
              if (b.h >= a.h) {
                b.h = clamp(b.h * 1.16, hLo, hHi);
                a.h = clamp(a.h * 0.78, Math.max(0.12, hLo * 0.68), hHi);
              } else {
                a.h = clamp(a.h * 1.16, hLo, hHi);
                b.h = clamp(b.h * 0.78, Math.max(0.12, hLo * 0.68), hHi);
              }
              const hDiff2 = Math.abs(a.h - b.h) / Math.max(0.01, Math.max(a.h, b.h));
              if (hDiff2 < 0.24) {
                const shorter = a.h <= b.h ? a : b;
                const taller = a.h <= b.h ? b : a;
                shorter.wl *= 1.32; shorter.wr *= 1.32;
                taller.wl *= 0.82; taller.wr *= 0.82;
              }
            }
          }
          // 4) 同层最高/最矮或最宽/最窄强反差（凡 >= 2 峰，必满足 maxH/minH >= 1.47 或 maxW/minW >= 1.57）
          if (peaks.length >= 2) {
            let hiI = 0, loI = 0, wideI = 0, thinI = 0;
            for (let i = 1; i < peaks.length; i++) {
              if (peaks[i].h > peaks[hiI].h) hiI = i;
              if (peaks[i].h < peaks[loI].h) loI = i;
              if (peaks[i].wl + peaks[i].wr > peaks[wideI].wl + peaks[wideI].wr) wideI = i;
              if (peaks[i].wl + peaks[i].wr < peaks[thinI].wl + peaks[thinI].wr) thinI = i;
            }
            const hRatio = peaks[hiI].h / Math.max(0.01, peaks[loI].h);
            const wRatio = (peaks[wideI].wl + peaks[wideI].wr) / Math.max(0.01, peaks[thinI].wl + peaks[thinI].wr);
            if (hRatio < 1.48 && wRatio < 1.58) {
              peaks[hiI].h = clamp(Math.max(peaks[hiI].h * 1.14, peaks[loI].h * 1.52), hLo, hHi);
              peaks[loI].h = clamp(peaks[hiI].h / 1.55, Math.max(0.12, hLo * 0.65), hHi);
            }
          }
        }
        return peaks;
      };

      // 种子 #1：彻底去馒头化！精编「修长秀峰 + 硬朗方肩崖 + 折肩错台 + 悬崖长尾 + 矮胖卧岭 + 双脊马鞍」典范山水！
      if (sd === 1) {
        this.peakLayers = [
          { baseY: 0.49, smaxK: 0.028, f1: 9, f2: 19, p1: 0.2, p2: -0.4, amp: 0.009, peaks: [
            // 极远幽峰：2 座强反差——中偏左高挑修长独秀峰 + 远右矮缓悬崖长尾岭（彻底告别三馒头！）
            { shapeKind: "slender_spire", c: 0.43, wl: 0.072, wr: 0.082, h: 0.39, dir: 1, tilt: 0.13, crag: 0.9 },
            { shapeKind: "skewed_bluff", c: 0.87, wl: 0.195, wr: 0.068, h: 0.25, dir: -1, tilt: -0.09, pSteep: 4.6, crag: 0.85 },
          ] },
          { baseY: 0.62, smaxK: 0.028, f1: 11, f2: 23, p1: 1.7, p2: -2.1, amp: 0.010, peaks: [
            // 远景叠嶂：左矮胖卧岭 + 中右折肩错台高嶂 + 极右瘦峰
            { shapeKind: "broad_ridge", c: 0.14, wl: 0.19, wr: 0.18, h: 0.22, dir: 1, tilt: 0, phase: 0.9, crag: 0.8 },
            { shapeKind: "stepped_terrace", c: 0.63, wl: 0.088, wr: 0.112, h: 0.35, dir: -1, tilt: 0.10, subOff: 0.125, subW: 0.092, subH: 0.60, crag: 0.95 },
            { shapeKind: "slender_spire", c: 0.96, wl: 0.064, wr: 0.068, h: 0.24, dir: -1, tilt: -0.11, crag: 0.85 },
          ] },
          { baseY: 0.77, smaxK: 0.030, f1: 13, f2: 27, p1: 3.4, p2: -4.2, amp: 0.009, peaks: [
            // 中景主峰：左硬朗方肩大崖台 + 谷旁瘦石副峰 + 右高低双脊马鞍峰
            { shapeKind: "crag_mesa", c: 0.21, wl: 0.086, wr: 0.158, h: 0.38, dir: 1, tilt: 0.13, pSteep: 5.5, pGentle: 2.35, crag: 1.0 },
            { shapeKind: "slender_spire", c: 0.44, wl: 0.056, wr: 0.062, h: 0.19, dir: -1, tilt: -0.10, crag: 0.9 },
            { shapeKind: "twin_saddle", c: 0.78, wl: 0.105, wr: 0.095, h: 0.33, dir: -1, tilt: 0.08, subOff: 0.132, subW: 0.078, subH: 0.68, crag: 0.95 },
          ] },
          { baseY: 0.945, smaxK: 0.026, f1: 15, f2: 30, p1: 5.1, p2: -6.3, amp: 0.008, peaks: [
            // 近景烟墨低岭：左下悬崖长尾近岭（高大雄浑）+ 右下折肩错台近岭（低矮精致，高宽比 > 1.55×）
            { shapeKind: "skewed_bluff", c: 0.15, wl: 0.072, wr: 0.220, h: 0.31, dir: 1, tilt: 0.09, pSteep: 4.5, crag: 1.0 },
            { shapeKind: "stepped_terrace", c: 0.86, wl: 0.096, wr: 0.082, h: 0.20, dir: -1, tilt: 0.08, subOff: 0.118, subW: 0.082, subH: 0.58, crag: 0.95 },
          ] },
        ];
        this.cloudBands = [
          { baseY: 0.39, slope: 0.0, waveAmp: 0.045, waveFreq: 3.8, phase: 0.4, halfH: 0.125 },
          { baseY: 0.54, slope: -0.06, waveAmp: 0.0, waveFreq: 2.4, phase: 1.1, halfH: 0.145 },
          { baseY: 0.71, slope: 0.06, waveAmp: 0.0, waveFreq: 2.8, phase: 2.0, halfH: 0.155 },
          { baseY: 0.90, slope: -0.04, waveAmp: 0.0, waveFreq: 3.0, phase: 0.8, halfH: 0.135 },
        ];
        return;
      }

      const arch = (sd - 2) % 4; // 0=右主左辅, 1=中峰独尊, 2=双峰夹谷, 3=左主右辅变体
      const pickShape = (excludeList, preferList) => {
        const base = preferList || SHAPES;
        const pool = base.filter((s) => !excludeList || !excludeList.includes(s));
        return pool.length ? pool[Math.floor(rng() * pool.length)] : SHAPES[Math.floor(rng() * SHAPES.length)];
      };

      // —— Layer 2（中景主角群峰）：决定整幅山水的核心构图章法，强体态分化 ——
      const l2 = [];
      let valleyC = 0.50;
      let flankC = 0.25;
      const heroShapes = ["crag_mesa", "stepped_terrace", "skewed_bluff", "twin_saddle", "slender_spire"];
      const mainL2Kind = heroShapes[(sd + arch) % heroShapes.length];
      const subL2Kind = pickShape([mainL2Kind]);

      if (arch === 0) {
        // 右主左辅
        const rMain = sRand(0.71, 0.85), lSub = sRand(0.13, 0.27);
        l2.push(buildTypedPeak(mainL2Kind, rMain, sRand(0.34, 0.40), 0.20, 0.42, -1));
        l2.push(buildTypedPeak(subL2Kind, lSub, sRand(0.22, 0.29), 0.16, 0.34, 1));
        if (rng() < 0.65) {
          const midK = pickShape([mainL2Kind, subL2Kind], ["slender_spire", "broad_ridge", "stepped_terrace"]);
          l2.push(buildTypedPeak(midK, sRand(0.39, 0.54), sRand(0.18, 0.24), 0.15, 0.28, 1));
        }
        valleyC = (lSub + rMain) * 0.5 - sRand(0.02, 0.08);
        flankC = clamp(lSub + sRand(0.18, 0.28), 0.28, 0.60);
      } else if (arch === 1) {
        // 中峰独尊
        const midC = sRand(0.43, 0.57);
        l2.push(buildTypedPeak(mainL2Kind, midC, sRand(0.34, 0.41), 0.22, 0.43, rng() < 0.5 ? 1 : -1));
        l2.push(buildTypedPeak(subL2Kind, sRand(0.07, 0.18), sRand(0.19, 0.26), 0.15, 0.30, 1));
        l2.push(buildTypedPeak(pickShape([mainL2Kind, subL2Kind]), sRand(0.82, 0.94), sRand(0.20, 0.27), 0.15, 0.31, -1));
        valleyC = midC > 0.5 ? sRand(0.20, 0.30) : sRand(0.70, 0.80);
        flankC = midC > 0.5 ? sRand(0.72, 0.83) : sRand(0.17, 0.28);
      } else if (arch === 2) {
        // 双峰夹谷
        const lC = sRand(0.15, 0.27), rC = sRand(0.73, 0.86);
        l2.push(buildTypedPeak(mainL2Kind, lC, sRand(0.33, 0.40), 0.20, 0.42, 1));
        l2.push(buildTypedPeak(subL2Kind, rC, sRand(0.24, 0.33), 0.17, 0.36, -1));
        if (rng() < 0.50) {
          l2.push(buildTypedPeak(pickShape([mainL2Kind, subL2Kind], ["broad_ridge", "slender_spire"]), sRand(0.42, 0.58), sRand(0.16, 0.22), 0.14, 0.25, 1));
        }
        valleyC = (lC + rC) * 0.5;
        flankC = clamp(valleyC + (rng() < 0.5 ? -0.15 : 0.15), 0.26, 0.74);
      } else {
        // 左主右辅
        const lMain = sRand(0.14, 0.28), rSub = sRand(0.72, 0.87);
        l2.push(buildTypedPeak(mainL2Kind, lMain, sRand(0.34, 0.40), 0.20, 0.42, 1));
        l2.push(buildTypedPeak(subL2Kind, rSub, sRand(0.22, 0.30), 0.16, 0.34, -1));
        if (rng() < 0.65) {
          const midK = pickShape([mainL2Kind, subL2Kind], ["slender_spire", "broad_ridge", "twin_saddle"]);
          l2.push(buildTypedPeak(midK, sRand(0.46, 0.61), sRand(0.18, 0.24), 0.15, 0.28, -1));
        }
        valleyC = (lMain + rSub) * 0.5 + sRand(-0.04, 0.06);
        flankC = clamp(rSub - sRand(0.18, 0.28), 0.40, 0.72);
      }
      enforceAntiTwin(l2, 0.16, 0.42, null);

      // —— Layer 0（极远幽峰）：彻底打破“三馒头”，峰数 1 / 2 / 3 / 4 丰富轮换，强高低胖瘦反差！ ——
      const l0CountTable = [2, 3, 1, 3, 2, 4, 3, 2, 1, 3, 4, 2];
      const n0 = l0CountTable[(sd - 2) % l0CountTable.length];
      const l0 = [];
      const l0MainKind = pickShape([mainL2Kind, "broad_ridge"], ["slender_spire", "crag_mesa", "stepped_terrace", "skewed_bluff", "twin_saddle"]);
      const l0MainC = clamp(valleyC + sRand(-0.07, 0.07), 0.16, 0.84);

      if (n0 === 1) {
        // 单座辽阔远天独峰/马鞍/长崖配大留白
        const soloKind = pickShape([mainL2Kind, "broad_ridge"], ["twin_saddle", "stepped_terrace", "skewed_bluff", "crag_mesa"]);
        l0.push(buildTypedPeak(soloKind, l0MainC, sRand(0.35, 0.43), 0.30, 0.44, rng() < 0.5 ? 1 : -1));
      } else if (n0 === 2) {
        // 一高一矮强反差远天双峰呼应
        l0.push(buildTypedPeak(l0MainKind, l0MainC, sRand(0.35, 0.43), 0.28, 0.44, 1));
        const otherC = l0MainC < 0.5 ? sRand(0.76, 0.94) : sRand(0.06, 0.24);
        const otherK = pickShape([l0MainKind], ["broad_ridge", "skewed_bluff", "slender_spire", "crag_mesa"]);
        l0.push(buildTypedPeak(otherK, otherC, sRand(0.20, 0.27), 0.18, 0.30, -1));
      } else if (n0 === 3) {
        // 3 座高/中/矮体型各异，绝不排排坐同高！
        l0.push(buildTypedPeak(l0MainKind, l0MainC, sRand(0.35, 0.43), 0.28, 0.44, 1));
        const leftC = l0MainC > 0.34 ? sRand(0.04, 0.20) : sRand(0.56, 0.70);
        const rightC = l0MainC < 0.66 ? sRand(0.80, 0.96) : sRand(0.30, 0.44);
        const kA = pickShape([l0MainKind], ["broad_ridge", "skewed_bluff", "twin_saddle"]);
        const kB = pickShape([l0MainKind, kA], ["slender_spire", "crag_mesa", "stepped_terrace"]);
        l0.push(buildTypedPeak(kA, leftC, sRand(0.19, 0.26), 0.17, 0.29, -1));
        l0.push(buildTypedPeak(kB, rightC, sRand(0.24, 0.32), 0.20, 0.35, 1));
      } else {
        // 4 座连绵起伏远峰群（高、矮、瘦、宽交替）
        const slots = [sRand(0.05, 0.16), sRand(0.31, 0.44), sRand(0.57, 0.70), sRand(0.84, 0.95)];
        let nearest = 0, nd = 9;
        for (let i = 0; i < 4; i++) { const dd = Math.abs(slots[i] - l0MainC); if (dd < nd) { nd = dd; nearest = i; } }
        const hs = [0.22, 0.32, 0.20, 0.28];
        hs[nearest] = sRand(0.36, 0.43);
        let prevK = null;
        for (let i = 0; i < 4; i++) {
          const k = i === nearest ? l0MainKind : pickShape([prevK, l0MainKind]);
          l0.push(buildTypedPeak(k, slots[i], hs[i], 0.17, 0.44, i % 2 === 0 ? 1 : -1));
          prevK = k;
        }
      }
      enforceAntiTwin(l0, 0.18, 0.44, mainL2Kind);

      // —— Layer 1（远景叠嶂）：2–4 座错落异型叠嶂，主原型避开 L0 与 L2 ——
      const l0Top = l0.reduce((best, p) => (p.h > best.h ? p : best), l0[0]).shapeKind;
      const l1N = [3, 4, 2, 3][(sd + 1) % 4];
      const l1 = [];
      for (let i = 0; i < l1N; i++) {
        const slot = (i + 0.5) / l1N + sRand(-0.08, 0.08);
        const k = pickShape([i === 0 ? l0Top : l1[i - 1].shapeKind]);
        const hGuess = (i % 2 === 0) ? sRand(0.28, 0.36) : sRand(0.19, 0.26);
        l1.push(buildTypedPeak(k, slot, hGuess, 0.17, 0.38, i % 2 === 0 ? 1 : -1));
      }
      let bestL1 = 0, bestD1 = 9;
      for (let i = 0; i < l1.length; i++) {
        const d = Math.abs(l1[i].c - flankC);
        if (d < bestD1) { bestD1 = d; bestL1 = i; }
      }
      l1[bestL1].h = clamp(Math.max(l1[bestL1].h, sRand(0.30, 0.37)), 0.24, 0.39);
      enforceAntiTwin(l1, 0.17, 0.39, l0Top);

      // —— Layer 3（近景烟墨低岭）：2–3 座强体型反差的近山（绝不左右两个同款对称馒头！） ——
      const l3 = [];
      const kL3A = pickShape([mainL2Kind], ["skewed_bluff", "crag_mesa", "stepped_terrace", "twin_saddle"]);
      const kL3B = pickShape([kL3A, mainL2Kind], ["stepped_terrace", "broad_ridge", "slender_spire", "crag_mesa", "skewed_bluff"]);
      const leftHigh = rng() < 0.5;
      l3.push(buildTypedPeak(kL3A, sRand(0.07, 0.24), leftHigh ? sRand(0.28, 0.34) : sRand(0.19, 0.24), 0.16, 0.35, 1));
      l3.push(buildTypedPeak(kL3B, sRand(0.76, 0.94), leftHigh ? sRand(0.19, 0.24) : sRand(0.28, 0.34), 0.16, 0.35, -1));
      if (rng() < 0.44) {
        const kMid = pickShape([kL3A, kL3B], ["slender_spire", "broad_ridge", "twin_saddle"]);
        l3.push(buildTypedPeak(kMid, sRand(0.40, 0.60), sRand(0.16, 0.22), 0.14, 0.25, rng() < 0.5 ? 1 : -1));
      }
      enforceAntiTwin(l3, 0.15, 0.35, mainL2Kind);

      this.peakLayers = [
        { baseY: sRand(0.45, 0.52), smaxK: 0.026, f1: sRand(8, 12), f2: sRand(17, 23), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.007, 0.010), peaks: l0 },
        { baseY: sRand(0.59, 0.65), smaxK: 0.028, f1: sRand(10, 14), f2: sRand(20, 26), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.008, 0.011), peaks: l1 },
        { baseY: sRand(0.75, 0.80), smaxK: 0.030, f1: sRand(11, 15), f2: sRand(24, 30), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.008, 0.011), peaks: l2 },
        { baseY: sRand(0.92, 0.965), smaxK: 0.026, f1: sRand(13, 17), f2: sRand(26, 33), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.007, 0.010), peaks: l3 },
      ];

      // 99/99 种子远山露头保底（复用 6 种原型轮廓采样，保证每号种子四层皆清晰露头！）
      let l0Hi = 0, l1Hi = 0;
      for (let i = 1; i < l0.length; i++) if (l0[i].h > l0[l0Hi].h) l0Hi = i;
      for (let i = 1; i < l1.length; i++) if (l1[i].h > l1[l1Hi].h) l1Hi = i;
      for (let pass = 0; pass < 4; pass++) {
        let maxExp0 = 0, maxExp1 = 0;
        for (let k = 0; k <= 36; k++) {
          const u = k / 36;
          const y0 = this._evalLayerNormY(this.peakLayers[0], u);
          const y1 = this._evalLayerNormY(this.peakLayers[1], u);
          const y2 = this._evalLayerNormY(this.peakLayers[2], u);
          const y3 = this._evalLayerNormY(this.peakLayers[3], u);
          const front0 = Math.min(y1, y2, y3);
          const front1 = Math.min(y2, y3);
          if (front0 - y0 > maxExp0) maxExp0 = front0 - y0;
          if (front1 - y1 > maxExp1) maxExp1 = front1 - y1;
        }
        let adjusted = false;
        if (maxExp0 < 0.095) {
          l0[l0Hi].h = clamp(l0[l0Hi].h + 0.04, 0.24, 0.45);
          this.peakLayers[0].baseY = clamp(this.peakLayers[0].baseY - 0.015, 0.43, 0.52);
          adjusted = true;
        }
        if (maxExp1 < 0.085) {
          l1[l1Hi].h = clamp(l1[l1Hi].h + 0.035, 0.24, 0.40);
          this.peakLayers[1].baseY = clamp(this.peakLayers[1].baseY - 0.012, 0.57, 0.65);
          adjusted = true;
        }
        if (!adjusted) break;
      }

      this.cloudBands = [
        { baseY: sRand(0.36, 0.42), slope: sRand(-0.04, 0.04), waveAmp: sRand(0.032, 0.055), waveFreq: sRand(3.0, 4.6), phase: sRand(0, 6.28), halfH: sRand(0.115, 0.145) },
        { baseY: sRand(0.51, 0.57), slope: sRand(-0.08, 0.08), waveAmp: sRand(0.01, 0.03), waveFreq: sRand(2.2, 3.6), phase: sRand(0, 6.28), halfH: sRand(0.135, 0.165) },
        { baseY: sRand(0.68, 0.74), slope: sRand(-0.08, 0.08), waveAmp: sRand(0.01, 0.03), waveFreq: sRand(2.4, 3.8), phase: sRand(0, 6.28), halfH: sRand(0.14, 0.175) },
        { baseY: sRand(0.87, 0.92), slope: sRand(-0.06, 0.06), waveAmp: sRand(0.01, 0.025), waveFreq: sRand(2.5, 4.0), phase: sRand(0, 6.28), halfH: sRand(0.125, 0.155) },
      ];
    }

    _initWorld() {
      const W = this.width, H = this.height;
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 173 + 19);
      this.eagles = [];
      for (let i = 0; i < this.opts.eagleCount; i++) {
        const cxFrac = sd === 1 ? (0.48 + i * 0.20) : (0.28 + rng() * 0.46);
        const cyFrac = sd === 1 ? (0.14 + i * 0.08) : (0.11 + rng() * 0.14);
        this.eagles.push({
          cx: W * cxFrac, cy: H * cyFrac,
          tx: W * cxFrac, ty: H * cyFrac,
          rx: W * (sd === 1 ? (0.20 + i * 0.05) : (0.16 + rng() * 0.12)),
          ry: H * (sd === 1 ? (0.044 + i * 0.015) : (0.034 + rng() * 0.026)),
          trx: W * (0.15 + Math.random() * 0.16),
          try_: H * (0.030 + Math.random() * 0.034),
          phase: (sd === 1 ? (i * 3.14 + 0.5) : (rng() * 6.28)) + Math.random() * 1.4,
          speed: (0.19 - i * 0.028) * (0.85 + Math.random() * 0.30),
          tSpeed: (0.17 + Math.random() * 0.10) * (Math.random() < 0.18 ? -1 : 1),
          wanderTimer: 6 + Math.random() * 9,
          scale: clamp(Math.min(W, H) * (0.090 - i * 0.014), 44, 72),
        });
      }
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height;
      // 柔和随机微风阵流，打破固定匀速循环，让每次云卷漂移节奏永不重复
      this._windTimer -= dt;
      if (this._windTimer <= 0) {
        this._windTimer = 6 + Math.random() * 10;
        this._windTarget = 0.76 + Math.random() * 0.50;
      }
      this._windMul += (this._windTarget - this._windMul) * Math.min(1, dt * 0.35);
      this._cloudTime += dt * this.opts.cloudSpeed * this._windMul;

      // 远空飞鸟盘旋中心、弧度与速度持续柔和随机漫游，绝不沿固定椭圆重复转圈
      for (const e of this.eagles) {
        e.wanderTimer -= dt;
        if (e.wanderTimer <= 0) {
          e.wanderTimer = 7 + Math.random() * 11;
          e.tx = W * (0.18 + Math.random() * 0.64);
          e.ty = H * (0.09 + Math.random() * 0.17);
          e.trx = W * (0.13 + Math.random() * 0.18);
          e.try_ = H * (0.026 + Math.random() * 0.038);
          e.tSpeed = (0.15 + Math.random() * 0.12) * (Math.random() < 0.22 ? -1 : 1);
        }
        const k = Math.min(1, dt * 0.18);
        e.cx += (e.tx - e.cx) * k;
        e.cy += (e.ty - e.cy) * k;
        e.rx += (e.trx - e.rx) * k;
        e.ry += (e.try_ - e.ry) * k;
        e.speed += (e.tSpeed - e.speed) * Math.min(1, dt * 0.25);
        e.phase += dt * e.speed;
      }
    }

    // 4 层中国山水「多元体型硬朗山骨」轮廓（由确定性随机种子库 + 6 种山峰原型驱动）
    _peakY(layer, x) {
      return this.height * this._evalLayerNormY(this.peakLayers[layer], x / this.width);
    }

    // 域扭曲涡旋流云场（烟雾缭绕缠绕 4 层群峰，随种子微调云带斜率与高度）
    _sampleCloud(band, px, py) {
      const W = this.width, H = this.height, sp = this.opts.cloudSpeed;
      const t = this.time * sp;
      const sScale = Math.min(W, H) / 720;
      const drift = t * (16 + band * 9.0) * sScale;

      const warpX = Math.sin(py * 0.012 - t * 0.34 + band * 1.8) * 64 * sScale
                  + Math.cos(py * 0.023 + t * 0.24 - band) * 26 * sScale;
      const warpY = Math.sin((px - drift) * 0.0068 + t * 0.28 + band * 2.1) * 40 * sScale
                  + Math.cos((px - drift * 0.65) * 0.014 - t * 0.20) * 18 * sScale;
      const wx = px - drift + warpX, wy = py + warpY;

      const u = px / W;
      const cb = this.cloudBands[band];
      const baseY = H * (cb.baseY + cb.slope * (u - 0.5) + cb.waveAmp * Math.sin(u * cb.waveFreq + cb.phase));
      const halfH = H * cb.halfH;

      const distV = Math.abs(wy - baseY) / (halfH * 1.48);
      if (distV >= 1.0) return 0;
      const vEnv = Math.pow(Math.cos(distV * Math.PI * 0.5), 1.15);

      const n1 = Math.sin(wx * 0.0072 + wy * 0.0105 + band * 1.9) * 0.5 + 0.5;
      const n2 = Math.cos(wx * 0.0155 - wy * 0.0145 + t * 0.26 + band * 0.8) * 0.5 + 0.5;
      const n3 = Math.sin((wx + wy * 0.7) * 0.026 - t * 0.42) * 0.5 + 0.5;
      let dens = vEnv * (0.46 * n1 + 0.34 * n2 + 0.20 * n3) * (band === 0 ? 1.18 : 1.46);

      if (this.opts.pointer && this.pointer.active) {
        const dp = Math.hypot(px - this.pointer.x, py - this.pointer.y);
        if (dp < 210) dens *= clamp(0.12 + 0.88 * (dp / 210), 0.12, 1.0);
      }
      return clamp(dens, 0, 1);
    }

    // 柔雾水墨底纱（使用预烘焙圆形柔雾精灵替代每帧 32 次 createRadialGradient，稳态 0 渐变！）
    _drawFogVeil(ctx, band) {
      if (!this._fogSpriteCanvas) return;
      const W = this.width, H = this.height, th = this.theme, t = this._cloudTime != null ? this._cloudTime : (this.time * this.opts.cloudSpeed);
      const baseYs = [0.42, 0.56, 0.71, 0.90];
      const baseY = H * baseYs[band];
      const count = Math.max(5, Math.round(W / 240));
      const a = th.fogVeilAlpha * (band === 0 ? 0.38 : (band === 1 ? 0.66 : (band === 2 ? 0.86 : 0.78)));
      const span = W + 460;
      const rxScale = W / 1280 * 0.4 + 0.6;
      const ryScale = H / 720;

      ctx.save();
      if (!th.isLight) ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = a;
      for (let i = 0; i < count; i++) {
        const speed = (20 + band * 11) * (0.85 + 0.3 * (i % 3));
        const cx = (((i / count) * span + t * speed) % span) - 230;
        const cy = baseY + Math.sin(cx * 0.0055 + band * 1.9 + t * 0.22) * H * 0.048;
        const rx = (220 + (i % 3) * 80) * rxScale;
        const ry = (50 + band * 14 + (i % 2) * 16) * ryScale;
        ctx.drawImage(this._fogSpriteCanvas, cx - rx, cy - ry, rx * 2, ry * 2);
      }
      ctx.restore();
    }

    // 极柔和湿墨底晕（离线绘制到 _peakBaseCanvases[layer] 上，稳态 0 createLinearGradient！）
    _drawPeakWash(ctx, layer) {
      const W = this.width, H = this.height, th = this.theme;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.67, 0, 2.5);
      const splashMix = clamp(ar / 2.5, 0, 1.0);
      const footY = H * (layer === 0 ? 0.58 : (layer === 1 ? 0.70 : (layer === 2 ? 0.82 : 0.995)));
      const mW = th._monoWashRgbArr[layer], cW = th._washRgbArr[layer];
      const rgb = `${Math.round(mW[0] + (cW[0] - mW[0]) * splashMix)},${Math.round(mW[1] + (cW[1] - mW[1]) * splashMix)},${Math.round(mW[2] + (cW[2] - mW[2]) * splashMix)}`;
      const maxA = th.isLight
        ? (layer === 0 ? 0.28 : (layer === 1 ? 0.34 : (layer === 2 ? 0.46 : 0.58)))
        : (layer === 0 ? 0.32 : (layer === 1 ? 0.36 : (layer === 2 ? 0.46 : 0.56)));

      ctx.save();
      const grad = ctx.createLinearGradient(0, H * (0.10 + layer * 0.08), 0, footY);
      grad.addColorStop(0, `rgba(${rgb},0)`);
      grad.addColorStop(0.28, `rgba(${rgb},${(maxA * 0.86).toFixed(3)})`);
      grad.addColorStop(0.70, `rgba(${rgb},${maxA.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, footY);
      const step = Math.max(12, Math.round(W / 96));
      for (let x = 0; x <= W + step; x += step) {
        const cx = Math.min(W, x);
        ctx.lineTo(cx, this._peakY(layer, cx) + H * (layer === 3 ? 0.012 : 0.020));
      }
      ctx.lineTo(W, footY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 预烘焙 4 层静态山体底晕 + 静态非山脚色块 + 预建全部山体活码/外晕/动态山脚描述符（稳态 0 _peakY、0 mixRgbToCss，保留 100% 异步活码跳动！）
    _rebuildPeakCaches() {
      this._peaksDirty = false;
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const cols = this.cols, rows = this.rows;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.67, 0, 2.5);
      const splashMix = clamp(ar / 2.5, 0, 1.0);
      const eHi = splashMix <= 0.001 ? (th.monoEdgeHi || th.edgeHi) : th.edgeHi;
      const eLo = splashMix <= 0.001 ? (th.monoEdgeLo || th.edgeLo) : th.edgeLo;
      const eHiRgb = splashMix <= 0.001 ? th._monoEdgeHiRgb : th._edgeHiRgb;
      const rGlyphRgb = splashMix <= 0.001 ? th._monoRimGlyphRgb : th._rimGlyphRgb;
      const rimPalRgb = th._rimPaletteRgb;
      const startRow = Math.max(0, Math.floor((H * 0.04) / ch));

      for (let layer = 0; layer < 4; layer++) {
        const bctx = this._peakBaseCtxs[layer];
        if (bctx) {
          bctx.clearRect(0, 0, W, H);
          this._drawPeakWash(bctx, layer);
        }

        const colorRampRgb = th._peakCoreRgb[layer];
        const monoRampRgb = th._monoPeakRgb[layer];
        const footCutY = H * (layer === 0 ? 0.60 : (layer === 1 ? 0.72 : (layer === 2 ? 0.86 : 1.18)));
        const baseAlpha = layer === 0 ? 0.72 : (layer === 1 ? 0.82 : (layer === 2 ? 0.94 : 0.98));
        const outerHalo = ch * (layer === 0 ? 4.6 : (layer === 1 ? 4.0 : (layer === 2 ? 3.3 : 2.4)));
        const rimSpan = H * (layer === 0 ? 0.14 : (layer === 1 ? 0.19 : (layer === 2 ? 0.26 : 0.25)));
        const featherW = ch * (layer === 0 ? 4.4 : (layer === 1 ? 3.8 : (layer === 2 ? 3.0 : 2.2)));
        const staticMeltCutoff = footCutY - H * 0.175;
        const maxFootY = footCutY + H * 0.105;

        // 每列仅采样一次山脊高度与斜率（替代每帧 60,000 次 _peakY 调用！）
        const peakYC = new Float32Array(cols);
        const invSlopeHypot = new Float32Array(cols);
        const subPY = new Float32Array(cols * 5);
        for (let col = 0; col < cols; col++) {
          const x0 = col * cw, pxC = x0 + cw * 0.5;
          peakYC[col] = this._peakY(layer, pxC);
          const slope = Math.abs((this._peakY(layer, pxC + 14) - this._peakY(layer, pxC - 14)) / 28);
          invSlopeHypot[col] = 1 / Math.hypot(1, slope);
          const off = col * 5;
          for (let si = 0; si < 5; si++) {
            subPY[off + si] = this._peakY(layer, x0 + SUBSAMPLES[si * 2] * cw);
          }
        }

        const haloCells = [];
        const glyphGroupMap = new Map();
        const addGlyph = (css, rec) => {
          let arr = glyphGroupMap.get(css);
          if (!arr) { arr = []; glyphGroupMap.set(css, arr); }
          arr.push(rec);
        };
        const footCells = [];

        for (let r = startRow; r < rows; r++) {
          const y0 = r * ch, pyC = y0 + ch * 0.5;
          if (pyC > maxFootY) continue;
          const isStaticZone = pyC < staticMeltCutoff;
          for (let col = 0; col < cols; col++) {
            const x0 = col * cw, pxC = x0 + cw * 0.5;
            const pYC = peakYC[col];
            const depthPx = pyC - pYC;
            if (depthPx < -outerHalo) continue;

            // 1) 山廓外侧朦胧晕染区（depthPx < 0）
            if (depthPx < 0) {
              const haloF = 1 + depthPx / outerHalo;
              if (haloF <= 0.04) continue;
              const nNoise = hash3(col * 7 + 3, r * 5 + 1, layer * 53);
              if (nNoise > haloF * 0.90) continue; // ridgeBreath 最大为 1.0，超过永不绘制
              const hv = hash3(col, r, (layer + 1) * 29);
              const haloColorRoll = hash3(col * 3 + 5, r * 7 + 2, layer * 37);
              const useHaloTint = (splashMix > 0.001) && (haloF > 0.58) && (haloColorRoll < splashMix * smoothstep(0.54, 0.92, haloF));
              const rimCol = useHaloTint
                ? th.rimPalette[(col + r + layer) % th.rimPalette.length]
                : (haloF > 0.36 ? eHi : eLo);
              haloCells.push({ col, r, pxC, pyC, haloF, nNoise, hv, rimCol, isHeavy: haloF > 0.72 });
              continue;
            }

            // 5 点亚像素静态命中掩码
            const subOff = col * 5;
            let subMask = 0, fullHits = 0;
            for (let si = 0; si < 5; si++) {
              const py = y0 + SUBSAMPLES[si * 2 + 1] * ch;
              if (py >= subPY[subOff + si]) { subMask |= (1 << si); fullHits++; }
            }
            if (fullHits === 0) continue;

            const perpDepth = depthPx * invSlopeHypot[col];
            const hv = hash3(col, r, (layer + 1) * 23);
            const brushWarp = Math.sin(pxC * 0.021 + pyC * 0.018 + layer * 2.2) * 0.11
                            + Math.cos(pxC * 0.044 - pyC * 0.034 + layer * 3.7) * 0.055;
            const inDepth = clamp(perpDepth / rimSpan + brushWarp, 0, 1);
            const inkDepth = th.isLight ? Math.pow(inDepth, 1.22) : Math.pow(inDepth, 1.06);
            const rimVibrancy = clamp(1 - inkDepth, 0, 1);
            const edgeSoft = smoothstep(0, featherW, perpDepth);
            const isOuterRing = inDepth < 0.50;
            const colorZone = smoothstep(0.86, 0.04, inDepth);

            // 预计算该格精确 RGB 湿墨色块与字符色（0 视觉近似！）
            let finalCellCss, glyphCss, rimWeight = 0, pad = 0, rimAccProb = 0, useCoreGlyph = false, depthAlphaMul = 1, rimAiriness = 1, gAlphaMul = 0.8;
            if (layer === 0) {
              const m0 = sampleRampRgb(monoRampRgb, rimVibrancy);
              const c0 = sampleRampRgb(colorRampRgb, rimVibrancy);
              const z0 = smoothstep(0.84, 0.06, inDepth);
              const base0 = [
                m0[0] + (c0[0] - m0[0]) * splashMix,
                m0[1] + (c0[1] - m0[1]) * splashMix,
                m0[2] + (c0[2] - m0[2]) * splashMix,
              ];
              if (splashMix > 0.001 && z0 > 0.02) {
                const p0 = rimPalRgb[(Math.floor(col * 0.25) + Math.floor(r * 0.25)) % rimPalRgb.length];
                finalCellCss = mixRgbToCss(base0, p0, clamp(z0 * splashMix * 0.30, 0, 0.30));
              } else {
                finalCellCss = mixRgbToCss(base0, base0, 0);
              }
              glyphCss = rimVibrancy > 0.56 ? eHi : eLo;
            } else {
              const monoRgb = sampleRampRgb(monoRampRgb, rimVibrancy);
              const tintedRgb = sampleRampRgb(colorRampRgb, rimVibrancy);
              const inkTintW = splashMix * (0.25 + 0.75 * colorZone);
              const baseInkRgb = [
                monoRgb[0] + (tintedRgb[0] - monoRgb[0]) * inkTintW,
                monoRgb[1] + (tintedRgb[1] - monoRgb[1]) * inkTintW,
                monoRgb[2] + (tintedRgb[2] - monoRgb[2]) * inkTintW,
              ];
              const splashWave = (Math.sin(pxC * 0.017 + pyC * 0.014 + layer * 2.7) * 0.5 + 0.5) * 0.56
                               + (Math.cos(pxC * 0.036 - pyC * 0.028 + layer * 1.3) * 0.5 + 0.5) * 0.44;
              const cellPatch = hash3(Math.floor(col * 0.55) + layer * 13, Math.floor(r * 0.55), layer * 43) * 0.34;
              const patchField = smoothstep(0.16, 0.94, splashWave * 0.76 + cellPatch);
              if (splashMix > 0.001 && colorZone > 0.002) {
                const maxRimMix = th.isLight ? 0.86 : 0.88;
                rimWeight = clamp(Math.pow(colorZone, 1.22) * (0.34 + 0.66 * patchField) * splashMix * maxRimMix, 0, maxRimMix);
                const palCoord = (
                  hash3(Math.floor(col * 0.32), Math.floor(r * 0.32), layer * 19 + 3) * 0.65
                  + (Math.sin(pxC * 0.012 - pyC * 0.010 + layer * 1.9) * 0.5 + 0.5) * 0.35
                ) * rimPalRgb.length;
                const pIdx0 = Math.floor(palCoord) % rimPalRgb.length;
                const pIdx1 = (pIdx0 + 1) % rimPalRgb.length;
                const pFrac = palCoord - Math.floor(palCoord);
                const pA = rimPalRgb[pIdx0], pB = rimPalRgb[pIdx1];
                const rimRgb = [
                  pA[0] + (pB[0] - pA[0]) * pFrac,
                  pA[1] + (pB[1] - pA[1]) * pFrac,
                  pA[2] + (pB[2] - pA[2]) * pFrac,
                ];
                finalCellCss = mixRgbToCss(baseInkRgb, rimRgb, rimWeight);
              } else {
                finalCellCss = mixRgbToCss(baseInkRgb, baseInkRgb, 0);
              }
              const nearBoost = layer === 3 ? 0.06 : (layer === 2 ? 0.02 : 0);
              depthAlphaMul = (th.isLight ? 0.64 : 0.72) + nearBoost + (th.isLight ? 0.28 : 0.24) * smoothstep(0.06, 0.90, inDepth);
              rimAiriness = 1 - rimWeight * (th.isLight ? 0.14 : 0.08);
              pad = (layer === 3 ? 0.30 : 0.45) * (1 - smoothstep(0.22, 0.76, inDepth));
              rimAccProb = (0.08 + Math.pow(colorZone, 1.25) * 1.18) * splashMix;
              const glyphMix = smoothstep(0.22, 0.78, inDepth);
              useCoreGlyph = hash3(col * 5 + 3, r * 3 + 7, layer * 29) < glyphMix;
              const outerRgb = [
                eHiRgb[0] + (rGlyphRgb[0] - eHiRgb[0]) * colorZone,
                eHiRgb[1] + (rGlyphRgb[1] - eHiRgb[1]) * colorZone,
                eHiRgb[2] + (rGlyphRgb[2] - eHiRgb[2]) * colorZone,
              ];
              glyphCss = mixRgbToCss(outerRgb, th._coreGlyphRgb, glyphMix);
              gAlphaMul = (th.isLight ? 0.76 : 0.64) + (th.isLight ? 0.14 : 0.24) * (1 - glyphMix);
            }

            const rimJitter = hash3(col * 3 + 1, r * 7 + 5, layer * 17) * 0.28;

            if (isStaticZone) {
              const cov = fullHits / 5;
              const centerHit = (subMask & 1) !== 0;
              const coreMask = edgeSoft;
              if (layer === 0) {
                if (coreMask < 0.30 || cov < 0.55) {
                  addGlyph(rimVibrancy > 0.50 ? eHi : eLo, {
                    mode: 1, col, r, pxC, pyC, hv, isOuterRing,
                    alpha: baseAlpha * clamp(0.22 + coreMask * 0.62, 0.14, 0.60),
                    heavy: coreMask > 0.18,
                  });
                } else {
                  if (bctx) {
                    const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
                    const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
                    bctx.fillStyle = finalCellCss;
                    bctx.globalAlpha = baseAlpha * clamp(0.24 + coreMask * 0.56, 0.24, 0.72);
                    bctx.fillRect(rx0, ry0, rw0, rh0);
                  }
                  addGlyph(glyphCss, {
                    mode: 2, col, r, pxC, pyC, hv, isOuterRing,
                    alpha: baseAlpha * 0.68,
                    ch: CORE_RAMP[clamp(Math.floor(rimVibrancy * 5.6), 0, 5)],
                  });
                }
              } else if (!centerHit || cov < 0.55 || coreMask + rimJitter < 0.34) {
                const denseRim = (coreMask > 0.16 && cov >= 0.40);
                addGlyph(denseRim ? eHi : eLo, {
                  mode: 3, col, r, pxC, pyC, hv, isOuterRing,
                  alpha: baseAlpha * clamp(0.16 + coreMask * 0.72, 0.10, 0.66),
                  denseRim,
                  accProb: denseRim ? 0.90 * splashMix : 0,
                });
              } else {
                const boxAlpha = baseAlpha * clamp(smoothstep(0.16, 0.92, coreMask), 0.14, 0.94);
                if (bctx) {
                  const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
                  const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
                  bctx.fillStyle = finalCellCss;
                  bctx.globalAlpha = clamp(boxAlpha * depthAlphaMul * rimAiriness, 0.14, th.isLight ? (layer === 3 ? 0.94 : 0.90) : (layer === 3 ? 0.98 : 0.96));
                  bctx.fillRect(rx0, ry0, rw0, rh0);
                }
                addGlyph(glyphCss, {
                  mode: 4, col, r, pxC, pyC, hv, isOuterRing,
                  alpha: clamp(boxAlpha * gAlphaMul, 0.20, 0.90),
                  useCoreGlyph,
                  rimVibrancy,
                  accProb: rimAccProb,
                });
              }
            } else {
              footCells.push({
                col, r, x0, y0, pxC, pyC, subMask, edgeSoft, hv, isOuterRing,
                rimVibrancy, rimJitter, finalCellCss, glyphCss,
                pad, depthAlphaMul, rimAiriness, gAlphaMul, rimAccProb, useCoreGlyph,
              });
            }
          }
        }
        if (bctx) bctx.globalAlpha = 1;

        const staticGlyphGroups = [];
        glyphGroupMap.forEach((items, css) => staticGlyphGroups.push({ css, items }));
        this._peakData[layer] = {
          footCutY,
          baseAlpha,
          eHi,
          eLo,
          haloCells,
          staticGlyphGroups,
          footCells,
        };
      }

      // 预计算 4 道流云的列基准 Y 与精确行范围（消除 _sampleCloud 内层重复 Math.sin！）
      for (let band = 0; band < 4; band++) {
        const cb = this.cloudBands[band];
        const arr = new Float32Array(cols);
        let minY = H, maxY = 0;
        for (let col = 0; col < cols; col++) {
          const u = (col * cw + cw * 0.5) / W;
          const by = H * (cb.baseY + cb.slope * (u - 0.5) + cb.waveAmp * Math.sin(u * cb.waveFreq + cb.phase));
          arr[col] = by;
          if (by < minY) minY = by;
          if (by > maxY) maxY = by;
        }
        this._cloudBaseYCols[band] = arr;
        const maxWarpY = 58 * (Math.min(W, H) / 720);
        const halfRange = H * cb.halfH * 1.48 + maxWarpY;
        const rMin = Math.max(Math.floor((H * (band === 0 ? 0.16 : 0.24)) / ch), Math.floor((minY - halfRange) / ch));
        const rMax = Math.min(rows - 1, Math.ceil((maxY + halfRange) / ch));
        this._cloudRowBounds[band] = [Math.max(0, rMin), rMax];
      }
    }

    _pickAccentColor(col, r, seedTag, tick, probScale) {
      if (probScale <= 0.001) return null;
      const acc = this.theme.accents;
      const roll = hash3(col * 3 + 7, r * 5 + 11, seedTag * 31 + tick);
      const s = clamp(probScale, 0, 3.2);
      if (roll < 0.018 * s) return acc[0];
      if (roll < 0.052 * s) return acc[1];
      if (roll < 0.090 * s) return acc[2];
      if (roll < 0.122 * s) return acc[3];
      if (roll < 0.160 * s) return acc[4];
      return null;
    }

    // 绘制单层山水：1 次 drawImage 铺静态底晕与静态色块 + 全格 100% 异步活码跳动 + 动态外晕与山脚烟岚溶入！
    _drawPeakLayer(ctx, layer) {
      const pd = this._peakData[layer];
      if (!pd) return;
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.67, 0, 2.5);
      const splashMix = clamp(ar / 2.5, 0, 1.0);
      const baseAlpha = pd.baseAlpha;
      const t = this.time;

      if (this._peakBaseCanvases[layer]) {
        ctx.globalAlpha = 1;
        ctx.drawImage(this._peakBaseCanvases[layer], 0, 0, W, H);
      }

      ctx.save();
      // 1) 山廓外侧朦胧晕染区（实时呼吸 + 实时跳码！）
      const haloCells = pd.haloCells;
      const breathSpeed = 0.22 + layer * 0.07;
      const layerPhase = layer * 2.1;
      for (let i = 0; i < haloCells.length; i++) {
        const c = haloCells[i];
        const ridgeBreath = Math.sin(c.pxC * 0.008 - t * breathSpeed + layerPhase) * 0.5 + 0.5;
        if (c.nNoise > c.haloF * (0.56 + 0.34 * ridgeBreath)) continue;
        const tk = (t * 1.5 + c.hv * 7) | 0;
        const hc = (hash3(c.col, c.r, tk * 13 + layer) * 256) | 0;
        ctx.fillStyle = c.rimCol;
        ctx.globalAlpha = baseAlpha * clamp(c.haloF * c.haloF * 0.56 * (0.72 + 0.28 * ridgeBreath), 0.04, 0.42);
        ctx.fillText(c.isHeavy ? EDGE_HEAVY[hc & 1] : EDGE_LIGHT[hc % 3], c.pxC, c.pyC + 1);
      }

      // 2) 全山体非山脚区 100% 异步活码跳动（按底色分组，极少 fillStyle 切换，零冻结！）
      const groups = pd.staticGlyphGroups;
      const tOuter = t * 1.75, tInner = t * 0.65;
      for (let gi = 0; gi < groups.length; gi++) {
        const grp = groups[gi];
        const items = grp.items;
        let curCss = grp.css;
        ctx.fillStyle = curCss;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.mode === 2) {
            if (curCss !== grp.css) { curCss = grp.css; ctx.fillStyle = curCss; }
            ctx.globalAlpha = it.alpha;
            ctx.fillText(it.ch, it.pxC, it.pyC + 1);
            continue;
          }
          const tick = ((it.isOuterRing ? tOuter : tInner) + it.hv * 7) | 0;
          const hChar = (hash3(it.col, it.r, tick * 13 + layer) * 256) | 0;
          if (it.mode === 1) {
            if (curCss !== grp.css) { curCss = grp.css; ctx.fillStyle = curCss; }
            ctx.globalAlpha = it.alpha;
            ctx.fillText(it.heavy ? EDGE_HEAVY[hChar & 1] : EDGE_LIGHT[hChar % 3], it.pxC, it.pyC + 1);
          } else if (it.mode === 3) {
            const rAcc = it.accProb > 0 ? this._pickAccentColor(it.col, it.r, 80 + layer, tick, it.accProb) : null;
            const targetCss = rAcc || grp.css;
            if (curCss !== targetCss) { curCss = targetCss; ctx.fillStyle = curCss; }
            ctx.globalAlpha = it.alpha;
            ctx.fillText(it.denseRim ? EDGE_HEAVY[hChar & 1] : EDGE_LIGHT[hChar % 3], it.pxC, it.pyC + 1);
          } else {
            const rockAccent = it.accProb > 0 ? this._pickAccentColor(it.col, it.r, layer + 11, tick, it.accProb) : null;
            const targetCss = rockAccent || grp.css;
            if (curCss !== targetCss) { curCss = targetCss; ctx.fillStyle = curCss; }
            ctx.globalAlpha = it.alpha;
            const jitterStep = (hChar % 3) - 1;
            if (it.useCoreGlyph) {
              const cIdx = clamp(((it.rimVibrancy * CORE_RAMP.length) | 0) + jitterStep, 0, CORE_RAMP.length - 1);
              ctx.fillText(CORE_RAMP[cIdx], it.pxC, it.pyC + 1);
            } else {
              const rIdx = clamp(((it.rimVibrancy * SKIN_RAMP.length) | 0) + jitterStep, 0, SKIN_RAMP.length - 1);
              ctx.fillText(SKIN_RAMP[rIdx], it.pxC, it.pyC + 1);
            }
          }
        }
      }

      // 3) 动态山脚烟岚融化带（按列外提 mistWave，零重复三角函数 + 实时溶入云海与跳码！）
      const footCells = pd.footCells;
      const footBase = pd.footCutY - H * 0.11;
      const invFootSpan = 1 / (H * 0.16);
      const mistSp = 0.26 + layer * 0.10;
      const maxBoxAlpha = th.isLight ? (layer === 3 ? 0.94 : 0.90) : (layer === 3 ? 0.98 : 0.96);
      const mistBuf = this._peakMistBuf;
      if (footCells.length > 0 && mistBuf) {
        const lPhase = layer * 2.0, t018 = t * 0.18, h038 = H * 0.038, h018 = H * 0.018;
        for (let col = 0; col < this.cols; col++) {
          const pxC = col * cw + cw * 0.5;
          mistBuf[col] = footBase + Math.sin(pxC * 0.0075 - t * mistSp + lPhase) * h038
                       + Math.cos(pxC * 0.015 + t018) * h018;
        }
      }
      for (let i = 0; i < footCells.length; i++) {
        const fc = footCells[i];
        const melt = clamp((fc.pyC - (mistBuf ? mistBuf[fc.col] : footBase)) * invFootSpan, 0, 1);
        if (melt > 0.95) continue;

        let hits = 0, centerHit = false;
        const sm = fc.subMask;
        for (let si = 0; si < 5; si++) {
          if ((sm & (1 << si)) === 0) continue;
          if (melt > 0.10 && hash3(fc.col * 5 + si, fc.r * 3, layer * 41) < melt * 0.90) continue;
          hits++;
          if (si === 0) centerHit = true;
        }
        if (hits === 0) continue;

        const cov = hits * 0.2;
        const footSoft = 1 - smoothstep(0.20, 0.90, melt);
        const coreMask = fc.edgeSoft * footSoft;
        const tick = ((fc.isOuterRing ? tOuter : tInner) + fc.hv * 7) | 0;
        const hChar = (hash3(fc.col, fc.r, tick * 13 + layer) * 256) | 0;

        if (layer === 0) {
          if (coreMask < 0.30 || cov < 0.55) {
            ctx.fillStyle = fc.rimVibrancy > 0.50 ? pd.eHi : pd.eLo;
            ctx.globalAlpha = baseAlpha * clamp(0.22 + coreMask * 0.62, 0.14, 0.60);
            ctx.fillText(coreMask > 0.18 ? EDGE_HEAVY[hChar & 1] : EDGE_LIGHT[hChar % 3], fc.pxC, fc.pyC + 1);
          } else {
            const rx0 = this._colX ? this._colX[fc.col] : fc.x0, ry0 = this._rowY ? this._rowY[fc.r] : fc.y0;
            const rw0 = this._colX ? (this._colX[fc.col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[fc.r + 1] - ry0) : ch;
            ctx.fillStyle = fc.finalCellCss;
            ctx.globalAlpha = baseAlpha * clamp(0.24 + coreMask * 0.56, 0.24, 0.72);
            ctx.fillRect(rx0, ry0, rw0, rh0);
            ctx.fillStyle = fc.glyphCss;
            ctx.globalAlpha = baseAlpha * 0.68;
            ctx.fillText(CORE_RAMP[clamp((fc.rimVibrancy * 5.6) | 0, 0, 5)], fc.pxC, fc.pyC + 1);
          }
          continue;
        }

        if (!centerHit || cov < 0.55 || coreMask + fc.rimJitter < 0.34) {
          const denseRim = (coreMask > 0.16 && cov >= 0.40);
          const rAcc = denseRim ? this._pickAccentColor(fc.col, fc.r, 80 + layer, tick, 0.90 * splashMix) : null;
          ctx.fillStyle = rAcc || (denseRim ? pd.eHi : pd.eLo);
          ctx.globalAlpha = baseAlpha * clamp(0.16 + coreMask * 0.72, 0.10, 0.66);
          ctx.fillText(denseRim ? EDGE_HEAVY[hChar & 1] : EDGE_LIGHT[hChar % 3], fc.pxC, fc.pyC + 1);
          continue;
        }

        const boxAlpha = baseAlpha * clamp(smoothstep(0.16, 0.92, coreMask) * (0.48 + 0.52 * (1 - melt)), 0.14, 0.94);
        const rx0 = this._colX ? this._colX[fc.col] : fc.x0, ry0 = this._rowY ? this._rowY[fc.r] : fc.y0;
        const rw0 = this._colX ? (this._colX[fc.col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[fc.r + 1] - ry0) : ch;
        ctx.fillStyle = fc.finalCellCss;
        ctx.globalAlpha = clamp(boxAlpha * fc.depthAlphaMul * fc.rimAiriness, 0.14, maxBoxAlpha);
        ctx.fillRect(rx0, ry0, rw0, rh0);

        const rockAccent = fc.rimAccProb > 0 ? this._pickAccentColor(fc.col, fc.r, layer + 11, tick, fc.rimAccProb) : null;
        ctx.fillStyle = rockAccent || fc.glyphCss;
        ctx.globalAlpha = clamp(boxAlpha * fc.gAlphaMul, 0.20, 0.90);
        const jitterStep = (hChar % 3) - 1;
        if (fc.useCoreGlyph) {
          const cIdx = clamp(((fc.rimVibrancy * CORE_RAMP.length) | 0) + jitterStep, 0, CORE_RAMP.length - 1);
          ctx.fillText(CORE_RAMP[cIdx], fc.pxC, fc.pyC + 1);
        } else {
          const rIdx = clamp(((fc.rimVibrancy * SKIN_RAMP.length) | 0) + jitterStep, 0, SKIN_RAMP.length - 1);
          ctx.fillText(SKIN_RAMP[rIdx], fc.pxC, fc.pyC + 1);
        }
      }
      ctx.restore();
    }

    // 烟雾缭绕的 3 阶流云代码层（外提 warpX/warpY + 预计算列基准 + 精准行裁剪，100% 原汁原味流云动态！）
    _drawCloudBand(ctx, band) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const cols = this.cols;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.67, 0, 2.5);
      const splashMix = clamp(ar / 2.5, 0, 1.0);
      const t = this._cloudTime != null ? this._cloudTime : (this.time * this.opts.cloudSpeed);
      const sScale = Math.min(W, H) / 720;
      const drift = t * (16 + band * 9.0) * sScale;
      const cb = this.cloudBands[band];
      const baseYCol = this._cloudBaseYCols[band];
      const halfHInv = 1 / (H * cb.halfH * 1.48);
      const bandGain = band === 0 ? 1.18 : 1.46;
      const warpYBuf = this._cloudWarpYBuf;
      const tW1 = t * 0.28 + band * 2.1, tW2 = -t * 0.20;
      const wAmp1 = 40 * sScale, wAmp2 = 18 * sScale;
      for (let col = 0; col < cols; col++) {
        const px = col * cw + cw * 0.5;
        warpYBuf[col] = Math.sin((px - drift) * 0.0068 + tW1) * wAmp1
                      + Math.cos((px - drift * 0.65) * 0.014 + tW2) * wAmp2;
      }

      const [rMin, rMax] = this._cloudRowBounds[band];
      const pActive = Boolean(this.opts.pointer && this.pointer.active);
      const pX = this.pointer.x, pY = this.pointer.y;
      const isLight = th.isLight;
      const tX1 = -t * 0.34 + band * 1.8, tX2 = t * 0.24 - band;
      const xAmp1 = 64 * sScale, xAmp2 = 26 * sScale;
      const n2Time = t * 0.26 + band * 0.8, n3Time = -t * 0.42, band19 = band * 1.9;
      const halfPi = Math.PI * 0.5;
      const midAccScale = (isLight ? 0.24 : 0.42) * splashMix;
      const hiAccScale = (isLight ? 0.30 : 0.72) * splashMix;

      ctx.save();
      for (let r = rMin; r <= rMax; r++) {
        const y0 = r * ch, py = y0 + ch * 0.5;
        const warpX = Math.sin(py * 0.012 + tX1) * xAmp1 + Math.cos(py * 0.023 + tX2) * xAmp2;
        const wxBase = warpX - drift;
        for (let col = 0; col < cols; col++) {
          const x0 = col * cw, px = x0 + cw * 0.5;
          const wy = py + warpYBuf[col];
          const distV = Math.abs(wy - baseYCol[col]) * halfHInv;
          if (distV >= 1.0) continue;
          const vEnv = Math.pow(Math.cos(distV * halfPi), 1.15);
          if (vEnv * bandGain < 0.10) continue;

          const wx = px + wxBase;
          const n1 = Math.sin(wx * 0.0072 + wy * 0.0105 + band19) * 0.5 + 0.5;
          const n2 = Math.cos(wx * 0.0155 - wy * 0.0145 + n2Time) * 0.5 + 0.5;
          const n3 = Math.sin((wx + wy * 0.7) * 0.026 + n3Time) * 0.5 + 0.5;
          let d = vEnv * (0.46 * n1 + 0.34 * n2 + 0.20 * n3) * bandGain;
          if (pActive) {
            const dx = px - pX, dy = py - pY;
            if (dx * dx + dy * dy < 44100) {
              const dp = Math.hypot(dx, dy);
              d *= clamp(0.12 + 0.88 * (dp / 210), 0.12, 1.0);
            }
          }
          if (d < 0.10) continue;
          if (d > 1) d = 1;

          const hv = hash3(col, r, band * 37 + 11);
          const hvY = hash3(col, r, band * 53 + 29);
          const jx = (hv - 0.5) * cw * 0.42;
          const jy = (hvY - 0.5) * ch * 0.46;
          const tick = (t * (2.2 + d * 1.1) + hv * 8) | 0;
          const hChar = (hash3(col, r, tick * 17 + band) * 256) | 0;

          if (d < 0.30) {
            if (hash3(col, r, band * 19 + (tick >> 1)) > (d - 0.08) * 4.4) continue;
            ctx.fillStyle = th.cloudLo;
            ctx.globalAlpha = isLight
              ? clamp((d - 0.10) * 1.95, 0.18, 0.42)
              : clamp((d - 0.10) * 2.0, 0.12, 0.44);
            ctx.fillText((hChar & 3) === 0 ? "~" : EDGE_LIGHT[hChar % 3], px + jx, py + 1 + jy);
            continue;
          }
          if (d < 0.56) {
            const edgeAccent = midAccScale > 0.001 ? this._pickAccentColor(col, r, 20 + band, tick, midAccScale) : null;
            ctx.fillStyle = edgeAccent || th.cloudMid;
            ctx.globalAlpha = isLight
              ? clamp((d - 0.20) * 1.25, 0.26, 0.54)
              : clamp((d - 0.20) * 1.20, 0.20, 0.56);
            ctx.fillText(hChar % 3 === 0 ? "~" : EDGE_HEAVY[hChar & 1], px + jx, py + 1 + jy);
            continue;
          }
          const cBucket = clamp((((d - 0.56) / 0.44) * 5.99) | 0, 0, 5);
          const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
          const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
          ctx.fillStyle = th.cloudCells[cBucket];
          ctx.globalAlpha = isLight
            ? clamp(0.36 + (d - 0.56) * 0.78, 0.34, 0.70)
            : clamp(0.20 + (d - 0.56) * 0.68, 0.18, 0.50);
          ctx.fillRect(rx0, ry0, rw0, rh0);

          const cloudAccent = hiAccScale > 0.001 ? this._pickAccentColor(col, r, 40 + band, tick, hiAccScale) : null;
          ctx.fillStyle = cloudAccent || th.cloudHi;
          ctx.globalAlpha = isLight
            ? clamp(0.40 + (d - 0.56) * 0.64, 0.38, 0.68)
            : clamp(0.36 + (d - 0.56) * 0.72, 0.34, 0.68);
          const gIdx = clamp(((d * CLOUD_RAMP.length) | 0) + (hChar & 1) - 1, 0, CLOUD_RAMP.length - 1);
          ctx.fillText(CLOUD_RAMP[gIdx], px + jx, py + 1 + jy);
        }
      }
      ctx.restore();
    }

    // 远空写意飞鸟
    _drawEagle(ctx, e) {
      const cw = this.cw, ch = this.ch, th = this.theme, R = e.scale * 1.15;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const splashMix = clamp(ar / 2.5, 0, 1.0);
      const ex = e.cx + Math.cos(e.phase) * e.rx, ey = e.cy + Math.sin(e.phase) * e.ry;
      const dir = Math.sin(e.phase) > 0 ? -1 : 1;
      const wingLift = Math.sin(this.time * 1.45 + e.phase) * 0.24;
      const c0 = Math.max(0, Math.floor((ex - R * 1.35) / cw)), c1 = Math.min(this.cols - 1, Math.ceil((ex + R * 1.35) / cw));
      const r0 = Math.max(0, Math.floor((ey - R * 0.78) / ch)), r1 = Math.min(this.rows - 1, Math.ceil((ey + R * 0.55) / ch));
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw;
          let hits = 0, isCore = false;
          for (let si = 0; si < 5; si++) {
            const lx = ((x0 + SUBSAMPLES[si * 2] * cw - ex) * dir) / R;
            const ly = (ey - (y0 + SUBSAMPLES[si * 2 + 1] * ch)) / R;
            const body = Math.hypot(lx / 0.22, ly / 0.055) <= 1.0;
            const wL = distSeg(lx, ly, -0.04, 0.02, -0.42, 0.30 + wingLift) <= 0.062 || distSeg(lx, ly, -0.42, 0.30 + wingLift, -0.94, 0.14 + wingLift * 1.1) <= 0.042;
            const wR = distSeg(lx, ly, 0.04, 0.02, 0.38, 0.24 + wingLift) <= 0.058 || distSeg(lx, ly, 0.38, 0.24 + wingLift, 0.84, 0.10 + wingLift * 1.0) <= 0.038;
            if (body || wL || wR) { hits++; if (si === 0 && body) isCore = true; }
          }
          if (!hits) continue;
          const cov = hits / 5, tk = Math.floor(this.time * 2.5 + hash3(col, r, 71) * 6);
          const hChar = Math.floor(hash3(col, r, tk) * 256);
          if (isCore && cov >= 0.60) {
            const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
            const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
            ctx.fillStyle = th.eagleCell; ctx.globalAlpha = 0.52;
            ctx.fillRect(rx0, ry0, rw0, rh0);
            ctx.globalAlpha = 0.90;
            const bAcc = this._pickAccentColor(col, r, 79, tk, 0.65 * splashMix);
            ctx.fillStyle = bAcc || th.eagleHi;
            ctx.fillText(SKIN_RAMP[4 + (hChar % 3)], x0 + cw * 0.5, y0 + ch * 0.5 + 1);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = cov >= 0.40 ? th.eagleHi : th.eagleLo;
            ctx.globalAlpha = cov >= 0.40 ? 0.74 : 0.40;
            ctx.fillText(cov >= 0.40 ? (hChar % 2 === 0 ? "~" : "%") : EDGE_LIGHT[hChar % 3], x0 + cw * 0.5, y0 + ch * 0.5 + 1);
            ctx.globalAlpha = 1;
          }
        }
      }
    }

    _renderScene(ctx) {
      const W = this.width, H = this.height, cw = this.cw, th = this.theme;
      if (this._spritesDirty) this._rebuildThemeSprites();
      if (this._skyBgDirty) this._rebuildSkyBgCache();
      if (this._peaksDirty) {
        this._rebuildPeakCaches();
        for (let i = 0; i < 4; i++) { this._peakLiveDirty[i] = true; this._cloudBandDirty[i] = true; }
      }

      if (this._skyBgCanvas) {
        ctx.globalAlpha = 1;
        ctx.drawImage(this._skyBgCanvas, 0, 0, W, H);
      } else {
        ctx.fillStyle = th.skyTop;
        ctx.fillRect(0, 0, W, H);
      }

      const fontStr = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
      ctx.font = fontStr;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      // 轮询错峰刷新离屏层：每帧刷新 1 层山体活码（15Hz >> 1.75Hz 跳码率，零漏跳！）+ 1 道流云（15Hz >> 3.3Hz 跳码率；鼠标划动/大幅跳时立刷全层！）
      const bigJump = Math.abs(this.time - this._lastSceneTime) > 0.25;
      this._lastSceneTime = this.time;
      const pActive = Boolean(this.opts.pointer && this.pointer.active);
      const rrPeak = this._peakRrIdx;
      this._peakRrIdx = (this._peakRrIdx + 1) & 3;
      const rrCloud = this._cloudRrIdx;
      this._cloudRrIdx = (this._cloudRrIdx + 1) & 3;

      for (let i = 0; i < 4; i++) {
        const pCanv = this._peakLiveCanvases[i], pCtx = this._peakLiveCtxs[i];
        if (pCanv && pCtx) {
          if (bigJump || this._peakLiveDirty[i] || i === rrPeak) {
            pCtx.clearRect(0, 0, W, H);
            pCtx.font = fontStr;
            pCtx.textAlign = "center"; pCtx.textBaseline = "middle";
            this._drawPeakLayer(pCtx, i);
            this._peakLiveDirty[i] = false;
          }
          ctx.globalAlpha = 1;
          ctx.drawImage(pCanv, 0, 0, W, H);
        } else {
          this._drawPeakLayer(ctx, i);
        }

        this._drawFogVeil(ctx, i);

        const cCanv = this._cloudBandCanvases[i], cCtx = this._cloudBandCtxs[i];
        if (cCanv && cCtx) {
          if (bigJump || pActive || this._cloudBandDirty[i] || i === rrCloud) {
            cCtx.clearRect(0, 0, W, H);
            cCtx.font = fontStr;
            cCtx.textAlign = "center"; cCtx.textBaseline = "middle";
            this._drawCloudBand(cCtx, i);
            this._cloudBandDirty[i] = false;
          }
          ctx.globalAlpha = 1;
          ctx.drawImage(cCanv, 0, 0, W, H);
        } else {
          this._drawCloudBand(ctx, i);
        }
      }

      for (const e of this.eagles) this._drawEagle(ctx, e);
    }

    // 离线烘焙「电子包浆」微失真（仅首帧或参数变更时执行，稳态 0 次 getImageData！）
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
      const driftMix = clamp(0.14 + Math.min(k, 1.60) * 0.10, 0.12, 0.30);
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
      if (!this.opts.copyBlur || !this._bufCtx || !this._bufCanvas) { this._renderScene(ctx); return; }
      const k = this._mapBlurLevel(this.opts.blurLevel);
      const isLight = Boolean(th && th.isLight);
      const extra = Math.max(0, k - 1.25);
      const extNorm = clamp(extra / Math.max(0.01, BLUR_K_MAX - 1.25), 0, 1);
      // 山水意境专属加柔权重：u=100% 时 k===0.79 -> kEff===1.0322 与旧版 100% 像素一致！
      const kEff = k <= 1.25 ? clamp(k * 1.18 + 0.10, 0.14, 1.65) : (1.575 + extra * 1.18);
      this._renderScene(this._bufCtx);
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

      // 在低分 _blurCanvas (0.25x，仅 6% 屏幕像素) 上按精确代数等效透明度合批 patina + blur2 + blur3，零画质偏差！
      let accA = clamp((kEff - 0.04) * 0.94, 0.12, 0.94);
      if (this._blurCtx && this._blurCanvas) {
        const bctx = this._blurCtx;
        const blW = this._blurCanvas.width, blH = this._blurCanvas.height;
        bctx.save();
        if (hasPatina) {
          const aP = clamp(0.10 + Math.min(k, 1.60) * 0.10, 0.08, 0.26) * (isLight ? 0.72 : 1.0) * (1 - extNorm * 0.80);
          if (aP > 0.002) {
            const nextA = 1 - (1 - accA) * (1 - aP);
            bctx.imageSmoothingEnabled = true;
            bctx.globalAlpha = aP / nextA;
            bctx.drawImage(this._patinaCanvas, 0, 0, blW, blH);
            accA = nextA;
          }
        }
        const mix2 = clamp((kEff - 0.20) * 0.98, 0, 0.88) + extNorm * 0.06;
        if (this._blur2Canvas && mix2 > 0.01) {
          const a2 = clamp(mix2, 0, 0.94);
          const nextA = 1 - (1 - accA) * (1 - a2);
          bctx.globalAlpha = a2 / nextA;
          bctx.drawImage(this._blur2Canvas, 0, 0, blW, blH);
          accA = nextA;
        }
        const mix3 = clamp((kEff - 0.54) * 0.92, 0, 0.82) + extNorm * 0.14;
        if (this._blur3Canvas && mix3 > 0.01) {
          const a3 = clamp(mix3, 0, 0.96);
          const nextA = 1 - (1 - accA) * (1 - a3);
          bctx.globalAlpha = a3 / nextA;
          bctx.drawImage(this._blur3Canvas, 0, 0, blW, blH);
          accA = nextA;
          if (kEff > 0.85) {
            const offX = (Math.min(kEff, 1.55) - 0.80) * 10 * (blW / W);
            const offY = (Math.min(kEff, 1.55) - 0.80) * 5 * (blH / H);
            const padX = Math.ceil(Math.abs(offX)) + 1, padY = Math.ceil(Math.abs(offY)) + 1;
            bctx.globalAlpha = clamp(mix3 * 0.42, 0, 0.55);
            bctx.drawImage(this._blur3Canvas, offX - padX, offY - padY, blW + padX * 2, blH + padY * 2);
            bctx.drawImage(this._blur3Canvas, -offX - padX, -offY - padY, blW + padX * 2, blH + padY * 2);
          }
          if (extNorm > 0.005) {
            const off2X = (4.0 + extNorm * 8.5) * (blW / W);
            const off2Y = (2.6 + extNorm * 5.5) * (blH / H);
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
      const sharpA = clamp(1.0 - Math.max(0, kEff - 0.56) * 0.92, 0.10, 1.0) * (1 - extNorm * 0.72);
      if (sharpA < 0.99) {
        comp.globalAlpha = 1;
        comp.fillStyle = th.skyTop;
        comp.fillRect(0, 0, cwOut, chOut);
      }
      comp.globalAlpha = sharpA;
      comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);

      if (this._blurCanvas) {
        comp.globalAlpha = clamp(accA, 0.12, 0.998);
        comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut);
      }
      if (!isLight) {
        const kGlow = Math.min(k, 1.30);
        const glowA = 0.16 + 0.14 * kGlow;
        const bufGlowA = 0.19 * (1 - extNorm * 0.85);
        comp.globalCompositeOperation = "lighter";
        if (bufGlowA > 0.005) {
          comp.globalAlpha = bufGlowA;
          comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);
        }
        if (this._blurCanvas) {
          comp.globalAlpha = glowA + 0.19 * extNorm * 0.85;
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
        ctx.restore();
      }
    }

    _renderIfPaused() { if (this.paused && !this.disposed && this.eagles.length) this.render(); }
    _loop = (ts) => {
      if (this.disposed || this.paused) { this.rafId = 0; return; }
      const fps = this.opts.targetFps || 60;
      if (fps > 0 && fps < 144 && this.lastRenderTs && (ts - this.lastRenderTs) < (1000 / fps - 1.5)) { this.rafId = requestAnimationFrame(this._loop); return; }
      this.lastRenderTs = ts;
      const rawDt = this.lastTs ? (ts - this.lastTs) / 1000 : (1 / 60); this.lastTs = ts;
      const dt = clamp(rawDt > 0 ? rawDt : (1 / 60), 0.001, 0.05);
      const sc = clamp(this.opts.speedScale != null ? this.opts.speedScale : 0.81, 0.2, 2.5);
      try {
        let rem = dt * sc;
        while (rem > 0.0001) {
          const s = Math.min(rem, 0.045);
          this.time += s; this._stepWorld(s); rem -= s;
        }
        this.render();
      }
      catch (err) { if (typeof console !== "undefined" && console.error) console.error("[AsciiCloudEagles]", err); }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop); else this.rafId = 0;
    };
    step(dt) { const s = clamp(dt || (1 / 60), 0.001, 0.05); this.time += s; this._stepWorld(s); }
    start() { if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") { this.lastTs = 0; this.lastRenderTs = 0; this.rafId = requestAnimationFrame(this._loop); } }
    setPaused(f) { const n = Boolean(f); if (this.paused === n) return this.paused; this.paused = n; if (n) { if (this.rafId && typeof cancelAnimationFrame !== "undefined") { cancelAnimationFrame(this.rafId); this.rafId = 0; } } else { this.lastTs = 0; this.lastRenderTs = 0; this.start(); } return this.paused; }
    setTheme(n) {
      if (THEMES[n]) {
        this.opts.theme = n; this.theme = THEMES[n];
        this._skyBgDirty = true; this._spritesDirty = true; this._crushDirty = true;
        this._peaksDirty = true; this._patinaDirty = true;
        this._renderIfPaused();
      }
    }
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 41), 1, 99);
      if (this.opts.seed === next && this.peakLayers && this.peakLayers.length) return;
      this.opts.seed = next;
      this._buildLayout();
      this._initWorld();
      this._peaksDirty = true;
      this._patinaDirty = true;
      this._renderIfPaused();
    }
    setSpeedScale(v) { const n = Number(v); this.opts.speedScale = clamp(Number.isFinite(n) ? n : 0.81, 0.2, 2.5); }
    setCloudSpeed(v) { this.opts.cloudSpeed = clamp(Number(v) || 1, 0.25, 2.0); }
    setEagleCount(v) { this.opts.eagleCount = clamp(Math.round(Number(v) || 2), 1, 4); this._initWorld(); this._renderIfPaused(); }
    setAccentRate(v) {
      const n = Number(v);
      this.opts.accentRate = clamp(Number.isFinite(n) ? n : 1.67, 0, 2.5);
      this._peaksDirty = true;
      this._patinaDirty = true;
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
    setBrightness(v) { const b = clamp(Number(v) || 1, 0.5, 1.5); this.opts.brightness = b; if (this.canvas && this.canvas.style) this.canvas.style.filter = Math.abs(b - 1) < 0.005 ? "" : `brightness(${b.toFixed(2)})`; this._renderIfPaused(); }
    setTargetFps(fps) { this.opts.targetFps = clamp(Number(fps) || 60, 10, 144); }

    _bindEvents() {
      if (typeof window === "undefined") return;
      this._onMove = (e) => {
        if (!this.opts.pointer) return;
        const r = this.canvas.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
        this.pointer.x = nx; this.pointer.y = ny;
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

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiCloudEaglesEngine, THEMES };
  globalScope.AsciiCloudEaglesEngine = AsciiCloudEaglesEngine;
})(typeof window !== "undefined" ? window : globalThis);
