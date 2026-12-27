/**
 * ASCII Deep Sea Leviathan & Dynamic Sunbeams Engine v6 — 11 · 深海蓝鲸、半屏巨鲸黑影与动态水光
 * ---------------------------------------------------------------------------
 * 100% Original pelagic masterpiece rebuilt to match the fluid fineness & living-code
 * soul of the original deep-ocean engine:
 * - Authentic ocean-engine fine living-code grid (cw 8-14px, height-anchored all-aspect)
 *   with high ratio of delicate small glyphs (.,':;-) across feathery rims, fin tips,
 *   and velvety deep shadows — never stiff or chunky
 * - 14-node articulated flexible whale spines swimming along organic curving dive/climb
 *   arcs with realistic vertical fluke-wave propulsion, sweeping pectoral fins, throat
 *   grooves, dorsal ridges, body-locked (su, sv) asynchronous glyph shimmer & contrasting
 *   theme accents (setAccentRate 0..2.5)
 * - Colossal Half-Screen Abyssal Leviathan Shadow (~1.5x W, spanning ~50% viewport height):
 *   a brooding ultra-dark giant whale silhouette gliding majestically across the abyss,
 *   eclipsing half the screen & slicing real moving shadows through the dancing sunbeams
 * - Dynamic Living Underwater Light: shimmering wave-surface caustic ceiling + 10 organic
 *   god rays constantly swaying, splitting, pulsing & dissolving + real-time moving
 *   caustic light bands rippling across the whales' backs + sunlit marine snow & tiny
 *   pelagic fish schools for immense sense of scale
 * - 10-160% deep myopia blur with subtle electronic patina (_buildPatinaFrame).
 */

(function (globalScope) {
  "use strict";

  const SKIN_RAMP = ".,':;~t%sSX8#";
  const SHADOW_RAMP = ".,';:-~:";
  const FIN_GLYPHS = ".,':;-~:";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const SUBSAMPLES = [0.5, 0.5, 0.25, 0.30, 0.75, 0.30, 0.25, 0.72, 0.75, 0.72];
  const SPINE_NODES = 14;

  const THEMES = {
    abyss_blue: {
      bgTop: [14, 52, 78], bgMidBase: [7, 26, 42], bgMidBreath: [3, 8, 12],
      bgStop55: "#030E18", bgStop100: "#010509", crushBase: [-4, 2, 8],
      grid: "rgba(96, 214, 255, 0.018)", rayRGB: [122, 234, 255], surfRGB: [176, 246, 255],
      // 深邃暗影腹底 -> 蓝灰鲸背 -> 水光高亮脊背（极强明暗立体阴影层次！）
      whaleCells: ["#030912", "#061322", "#0B2036", "#113252", "#1A4A76", "#2668A2"],
      whaleEdgeHi: "#9AE8FF", whaleEdgeLo: "#326F9A",
      whaleSkinHi: "#E2F8FF", whaleSkinMid: "#7EC8EE", whaleSkinLo: "#33668E",
      bellyGlyph: "#5A8DB2", ridgeCol: "#ECFBFF",
      // 半屏深渊巨鲸黑影配色（深沉压迫暗影 + 极薄背脊天光微边）
      leviCells: ["#010408", "#02070E", "#040C17", "#061221", "#091A2E", "#0D243E"],
      leviGlyphDim: "#1A354E", leviGlyphMid: "#2B567A", leviRimHi: "#70C8EE",
      // 深渊湛蓝 5 档对比跳异色：[深海珊瑚橙, 磷光琥珀金, 荧光冰青, 幽海紫电, 浪沫银白]
      accents: ["#FF6B4A", "#FFE066", "#42FFF0", "#B48CFF", "#F2FDFF"],
      bubbleRGB: [164, 238, 255], wakeRGB: [108, 224, 255], fishCol: "#8EE4FF",
    },
    emerald_trench: {
      bgTop: [10, 56, 54], bgMidBase: [5, 28, 28], bgMidBreath: [3, 9, 8],
      bgStop55: "#020F0F", bgStop100: "#010506", crushBase: [-4, 5, 4],
      grid: "rgba(92, 242, 218, 0.018)", rayRGB: [116, 250, 224], surfRGB: [178, 255, 238],
      whaleCells: ["#030B0C", "#06171A", "#0A262A", "#103B40", "#18565C", "#24767C"],
      whaleEdgeHi: "#94FFE8", whaleEdgeLo: "#2D7B72",
      whaleSkinHi: "#DCFFF6", whaleSkinMid: "#72D6C8", whaleSkinLo: "#2B6B66",
      bellyGlyph: "#529B92", ridgeCol: "#ECFFF9",
      leviCells: ["#010506", "#02090B", "#031013", "#05181C", "#082228", "#0C2E36"],
      leviGlyphDim: "#163B3C", leviGlyphMid: "#256060", leviRimHi: "#6CE6D2",
      // 翡翠海沟 5 档对比跳异色：[海葵暖珊瑚, 碎金微光, 晴海冰蓝, 紫罗兰水母, 晶莹银白]
      accents: ["#FF6E54", "#FFE462", "#4CE4FF", "#BE8CFF", "#F4FFFC"],
      bubbleRGB: [158, 252, 234], wakeRGB: [102, 242, 216], fishCol: "#8AF8E2",
    },
    twilight_indigo: {
      bgTop: [26, 28, 68], bgMidBase: [13, 14, 34], bgMidBreath: [5, 5, 10],
      bgStop55: "#070716", bgStop100: "#020208", crushBase: [-2, -1, 9],
      grid: "rgba(164, 172, 255, 0.018)", rayRGB: [176, 186, 255], surfRGB: [212, 218, 255],
      whaleCells: ["#060612", "#0C0C22", "#131438", "#1E2054", "#2C3076", "#3E44A0"],
      whaleEdgeHi: "#C6CEFF", whaleEdgeLo: "#525C9E",
      whaleSkinHi: "#EEF0FF", whaleSkinMid: "#9BA6EE", whaleSkinLo: "#4A528E",
      bellyGlyph: "#727CB2", ridgeCol: "#F6F8FF",
      leviCells: ["#020208", "#040410", "#07071A", "#0B0C26", "#101236", "#171A4A"],
      leviGlyphDim: "#232652", leviGlyphMid: "#3B427E", leviRimHi: "#94A4F6",
      // 暮靛深海 5 档对比跳异色：[星夜绯红, 月华鎏金, 电光冰青, 萤绿磷光, 月白微芒]
      accents: ["#FF5E7A", "#FFE068", "#48F8EA", "#6CFF9E", "#FFFFFF"],
      bubbleRGB: [204, 210, 255], wakeRGB: [168, 178, 255], fishCol: "#B4BEFF",
    },
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smoothstep(e0, e1, x) { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  function hash3(a, b, c) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function makeSeededPrng(seedInt) {
    let a = (Math.imul((seedInt | 0) + 1013904223, 2654435761) ^ 0x9E3779B9) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rand(lo, hi, rngFn) { return lo + (rngFn ? rngFn() : Math.random()) * (hi - lo); }

  // 侧视蓝鲸流畅光滑流线脊背曲线（彻底去除尾巴上方生硬凸包，呈现优雅自然蓝鲸背线！）
  function whaleTopH(s) {
    if (s < 0.22) return 0.102 * Math.pow(Math.sin((s / 0.22) * Math.PI * 0.5), 0.65);
    return 0.102 * Math.pow(1 - (s - 0.22) / 0.78, 1.06) + 0.011;
  }
  function whaleBotH(s) {
    if (s < 0.30) return 0.124 * Math.pow(Math.sin((s / 0.30) * Math.PI * 0.5), 0.72);
    return 0.124 * Math.pow(1 - (s - 0.30) / 0.70, 1.38) + 0.010;
  }
  const WHALE_TOP_LUT = new Float32Array(257);
  const WHALE_BOT_LUT = new Float32Array(257);
  for (let i = 0; i <= 256; i++) {
    const s = i / 256;
    WHALE_TOP_LUT[i] = whaleTopH(s);
    WHALE_BOT_LUT[i] = whaleBotH(s);
  }
  function whaleTopHFast(s) {
    if (s <= 0) return WHALE_TOP_LUT[0];
    if (s >= 1) return WHALE_TOP_LUT[256];
    const f = s * 256, idx = f | 0;
    return WHALE_TOP_LUT[idx] + (WHALE_TOP_LUT[idx + 1] - WHALE_TOP_LUT[idx]) * (f - idx);
  }
  function whaleBotHFast(s) {
    if (s <= 0) return WHALE_BOT_LUT[0];
    if (s >= 1) return WHALE_BOT_LUT[256];
    const f = s * 256, idx = f | 0;
    return WHALE_BOT_LUT[idx] + (WHALE_BOT_LUT[idx + 1] - WHALE_BOT_LUT[idx]) * (f - idx);
  }

  // 模糊度与代码块大小居中重标定参数（100% 精确等价于主人实测默认 110% 模糊 / 102% 代码块）
  const BLUR_OLD_CENTER = 1.10;
  const BLUR_K_MAX = Math.max(1.65, Number((BLUR_OLD_CENTER * 1.38).toFixed(3)));
  const BLOCK_OLD_CENTER = 1.02;

  class AsciiWhaleDeepEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "abyss_blue", seed: 74, speedScale: 1.0, showRays: true, bubbleCount: 68,
        accentRate: 1.0, pointer: true, copyBlur: true, blurLevel: 1.0, blockScale: 1.0,
        brightness: 1.0, targetFps: 60, autoStart: true,
        dpr: (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1,
        width: null, height: null,
      }, options || {});
      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 74), 1, 99);

      this.theme = THEMES[this.opts.theme] || THEMES.abyss_blue;
      this.time = 0; this.paused = false; this.disposed = false;
      this.rafId = 0; this.lastTs = 0; this.lastRenderTs = 0;
      this.width = 0; this.height = 0;
      this.cw = 10; this.ch = 14; this.cols = 0; this.rows = 0;
      this.energy = new Float32Array(0); this.energyTmp = new Float32Array(0);
      this.energyRowMax = new Float32Array(0);
      this.pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, lastTs: 0 };
      this.whales = []; this.rays = []; this.bubbles = []; this.snow = []; this.schools = []; this.fish = [];
      this._rayCache = [];
      this._renderSpine = new Float32Array(SPINE_NODES * 2);
      this._renderArc = new Float32Array(SPINE_NODES);
      this._segAx = new Float32Array(SPINE_NODES - 1);
      this._segAy = new Float32Array(SPINE_NODES - 1);
      this._segSx = new Float32Array(SPINE_NODES - 1);
      this._segSy = new Float32Array(SPINE_NODES - 1);
      this._segInvLen2 = new Float32Array(SPINE_NODES - 1);
      this._segLen = new Float32Array(SPINE_NODES - 1);
      this._segMidX = new Float32Array(SPINE_NODES - 1);
      this._segMidY = new Float32Array(SPINE_NODES - 1);
      this._segHalfLen = new Float32Array(SPINE_NODES - 1);
      this._lastBestK = 0;
      this._rowMinC = new Int16Array(0);
      this._rowMaxC = new Int16Array(0);
      this._hit = { ins: false, flag: 0, shade: 0, s: 0, v: 0, dist: 0, edgeDist: 1, outEnds: false };
      this._cRowFade = 0; this._cRowN = 0;
      this._cRowCx = new Float32Array(16);
      this._cRowInvW = new Float32Array(16);
      this._cRowEnv = new Float32Array(16);
      this._cRowFT = new Float32Array(16);
      this._tileBuckets = [[], [], [], [], [], []];
      this._glyphCols = [];
      this._glyphMap = Object.create(null);
      this._glyphLists = [];

      this._bufCanvas = null; this._bufCtx = null;
      this._blurCanvas = null; this._blurCtx = null;
      this._blurMixCanvas = null; this._blurMixCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null;
      this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null;
      this._patinaDirty = true; this._hasPatina = false; this._patinaCopy = null;
      this._bgCanvasLo = null; this._bgCanvasHi = null;
      this._bgBakedCanvas = null; this._bgBakedCtx = null; this._bgBakedStep = -1; this._bgDirty = true;
      this._surfGlowCanvas = null; this._leviShadowSprite = null;
      this._leviShadowBuf = null; this._leviShadowBufCtx = null;
      this._rayBuf = null; this._rayBufCtx = null;
      this._rayGradFull = null; this._rayGradCut = null;
      this._crushCanvas = null; this._crushDirty = true; this._crushCacheKey = "";
      this._spritesDirty = true;
      this._surfLUT = []; this._wakeLUT = []; this._bubbleLUT = [];
      this._grainCanvas = null; this._grainPattern = null;

      this._initBuffers();
      this._rebuildThemeAssets();
      this.resize(this.opts.width, this.opts.height);
      this._initWorld();
      this._bindEvents();
      this.setBrightness(this.opts.brightness);
      this.render();
      if (this.opts.autoStart !== false) this.start();
    }

    _mapBlurLevel(u) {
      const v = clamp(Number.isFinite(u) ? u : 1.0, 0.10, 1.60);
      if (v <= 1.0) return 0.10 + ((v - 0.10) / 0.90) * (BLUR_OLD_CENTER - 0.10);
      return BLUR_OLD_CENTER + ((v - 1.0) / 0.60) * (BLUR_K_MAX - BLUR_OLD_CENTER);
    }

    _makeOffscreen(w, h) { if (typeof document !== "undefined" && document.createElement) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; } return null; }

    _initBuffers() {
      const grain = this._makeOffscreen(128, 126);
      if (grain) {
        const gctx = grain.getContext("2d"), img = gctx.createImageData(128, 126);
        for (let i = 0; i < img.data.length; i += 4) { const p = i >> 2; img.data[i] = 0; img.data[i + 1] = 2; img.data[i + 2] = 4; img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 401) * 18); }
        gctx.putImageData(img, 0, 0); this._grainCanvas = grain;
      }
      this._bufCanvas = this._makeOffscreen(320, 240); this._bufCtx = this._bufCanvas ? this._bufCanvas.getContext("2d") : null;
      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blurMixCanvas = this._makeOffscreen(160, 120); this._blurMixCtx = this._blurMixCanvas ? this._blurMixCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(144, 82); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d", { willReadFrequently: true }) : null;
      this._bgCanvasLo = this._makeOffscreen(32, 256);
      this._bgCanvasHi = this._makeOffscreen(32, 256);
      this._bgBakedCanvas = this._makeOffscreen(320, 240);
      this._bgBakedCtx = this._bgBakedCanvas ? this._bgBakedCanvas.getContext("2d") : null;
      this._surfGlowCanvas = this._makeOffscreen(4, 64);
      this._crushCanvas = this._makeOffscreen(256, 144);
      this._leviShadowBuf = this._makeOffscreen(256, 144);
      this._leviShadowBufCtx = this._leviShadowBuf ? this._leviShadowBuf.getContext("2d") : null;
      this._rayBuf = this._makeOffscreen(480, 270);
      this._rayBufCtx = this._rayBuf ? this._rayBuf.getContext("2d") : null;

      const lSpr = this._makeOffscreen(128, 128);
      if (lSpr) {
        const lctx = lSpr.getContext("2d");
        const g = lctx.createRadialGradient(64, 64, 64 * 0.06, 64, 64, 64);
        g.addColorStop(0, "rgba(1,3,8,0.78)");
        g.addColorStop(0.48, "rgba(1,4,9,0.52)");
        g.addColorStop(0.80, "rgba(1,4,9,0.18)");
        g.addColorStop(1, "rgba(1,4,9,0)");
        lctx.fillStyle = g;
        lctx.fillRect(0, 0, 128, 128);
        this._leviShadowSprite = lSpr;
      }
    }

    _rebuildThemeAssets() {
      const th = this.theme;
      const sRGB = th.surfRGB, wRGB = th.wakeRGB, bRGB = th.bubbleRGB, rRGB = th.rayRGB;
      this._surfLUT = new Array(64);
      this._wakeLUT = new Array(64);
      this._bubbleLUT = new Array(64);
      for (let i = 0; i < 64; i++) {
        const a = (i / 63).toFixed(3);
        this._surfLUT[i] = `rgba(${sRGB[0]},${sRGB[1]},${sRGB[2]},${a})`;
        this._wakeLUT[i] = `rgba(${wRGB[0]},${wRGB[1]},${wRGB[2]},${a})`;
        this._bubbleLUT[i] = `rgba(${bRGB[0]},${bRGB[1]},${bRGB[2]},${a})`;
      }
      if (this._surfGlowCanvas) {
        const sgCtx = this._surfGlowCanvas.getContext("2d");
        sgCtx.clearRect(0, 0, 4, 64);
        const surfG = sgCtx.createLinearGradient(0, 0, 0, 64);
        surfG.addColorStop(0, `rgba(${sRGB[0]},${sRGB[1]},${sRGB[2]},0.16)`);
        surfG.addColorStop(0.5, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},0.05)`);
        surfG.addColorStop(1, "rgba(0,0,0,0)");
        sgCtx.fillStyle = surfG;
        sgCtx.fillRect(0, 0, 4, 64);
      }
      const gHost = this._bufCtx || this.ctx;
      if (gHost && gHost.createLinearGradient) {
        const gf = gHost.createLinearGradient(0, 0, 0, 1);
        gf.addColorStop(0, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},1)`);
        gf.addColorStop(0.45, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},0.40)`);
        gf.addColorStop(1, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},0)`);
        this._rayGradFull = gf;

        const gc = gHost.createLinearGradient(0, 0, 0, 1);
        gc.addColorStop(0, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},1)`);
        gc.addColorStop(0.45, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},0.22)`);
        gc.addColorStop(1, `rgba(${rRGB[0]},${rRGB[1]},${rRGB[2]},0)`);
        this._rayGradCut = gc;
      }
      this._spritesDirty = false;
      this._bgDirty = true;
      this._crushDirty = true;
    }

    _rebuildBgCaches() {
      const th = this.theme;
      if (this._bgCanvasLo && this._bgCanvasHi) {
        const drawBg = (canvas, bFactor) => {
          const bctx = canvas.getContext("2d");
          const bh = canvas.height, bw = canvas.width;
          const mr = Math.round(th.bgMidBase[0] + bFactor * th.bgMidBreath[0]);
          const mg = Math.round(th.bgMidBase[1] + bFactor * th.bgMidBreath[1]);
          const mb = Math.round(th.bgMidBase[2] + bFactor * th.bgMidBreath[2]);
          const bg = bctx.createLinearGradient(0, 0, 0, bh);
          bg.addColorStop(0, `rgb(${th.bgTop[0]},${th.bgTop[1]},${th.bgTop[2]})`);
          bg.addColorStop(0.28, `rgb(${mr},${mg},${mb})`);
          bg.addColorStop(0.68, th.bgStop55);
          bg.addColorStop(1, th.bgStop100);
          bctx.fillStyle = bg;
          bctx.fillRect(0, 0, bw, bh);
        };
        drawBg(this._bgCanvasLo, 0);
        drawBg(this._bgCanvasHi, 1);
      }
      if (this._bgBakedCanvas && this._bufCanvas) {
        const bw = this._bufCanvas.width, bh = this._bufCanvas.height;
        if (this._bgBakedCanvas.width !== bw || this._bgBakedCanvas.height !== bh) {
          this._bgBakedCanvas.width = bw;
          this._bgBakedCanvas.height = bh;
        }
      }
      this._bgBakedStep = -1;
      this._bgDirty = false;
    }

    _rebuildCrushCache(k) {
      if (!this._crushCanvas) return;
      const th = this.theme;
      const cw = this._crushCanvas.width, ch = this._crushCanvas.height;
      const cctx = this._crushCanvas.getContext("2d");
      const kGlow = Math.min(k, 1.30);
      const glowA = 0.16 + 0.14 * kGlow;
      const totalGain = 1.0 + 0.12 + 0.08 + glowA;
      const cVal = clamp(Math.round(255 * (0.95 - 0.04 * kGlow) / totalGain), 132, 198);
      const mVal = Math.round(cVal * 0.83), eVal = Math.round(cVal * 0.58), cb = (th && th.crushBase) || [0, 0, 0];
      const crush = cctx.createRadialGradient(cw * 0.5, ch * 0.43, Math.min(cw, ch) * 0.18, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.78);
      crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
      crush.addColorStop(0.58, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + cb[1], 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
      crush.addColorStop(1, `rgb(${clamp(eVal + cb[0], 0, 255)},${clamp(eVal + cb[1], 0, 255)},${clamp(eVal + cb[2], 0, 255)})`);
      cctx.fillStyle = crush;
      cctx.fillRect(0, 0, cw, ch);
      this._crushDirty = false;
    }

    _areaScale() { return clamp((this.width * this.height) / (1280 * 720), 0.72, 2.05); }

    resize(w, h) {
      const prevW = this.width, prevH = this.height;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : null;
      const W = Math.max(320, Math.round(w || (rect && rect.width) || 1280));
      const H = Math.max(240, Math.round(h || (rect && rect.height) || 720));
      const dpr = this.opts.copyBlur ? 1 : Math.min(2, this.opts.dpr || 1);
      this.width = W; this.height = H;
      this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this._syncBufSize();
      if (this._blurCanvas) {
        const blW = Math.max(96, Math.round(W * 0.24)), blH = Math.max(60, Math.round(H * 0.24));
        this._blurCanvas.width = blW; this._blurCanvas.height = blH;
        if (this._blurMixCanvas) { this._blurMixCanvas.width = blW; this._blurMixCanvas.height = blH; }
      }
      if (this._blur2Canvas) { this._blur2Canvas.width = Math.max(48, Math.round(W * 0.11)); this._blur2Canvas.height = Math.max(30, Math.round(H * 0.11)); }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.046)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.046)); }
      if (this._patinaCanvas) { const mBlk = clamp(Math.round(Math.min(W, H) / 96), 7, 12); this._patinaCanvas.width = Math.max(64, Math.round(W / mBlk)); this._patinaCanvas.height = Math.max(40, Math.round(H / mBlk)); }
      if (this._grainCanvas && this.ctx.createPattern) this._grainPattern = this.ctx.createPattern(this._grainCanvas, "repeat");

      // 代码块大小居中重标定：放宽至 [50%, 150%]，100% 精确等价旧版 102%(10×14)，50%->5×7，150%->14×20 @1080p
      const bs = clamp(this.opts.blockScale != null ? this.opts.blockScale : 1.0, 0.50, 1.50);
      const effBs = bs * BLOCK_OLD_CENTER;
      const baseCw = Math.min(W / 128, Math.sqrt(H) * 0.285);
      this.cw = clamp(Math.round(baseCw * effBs), 4, 20);
      this.ch = Math.max(5, Math.round(this.cw * 1.40));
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
      this._patinaDirty = true;

      if (prevW > 0 && prevH > 0 && (prevW !== W || prevH !== H)) {
        const sx = W / prevW, sy = H / prevH, sm = Math.min(W, H) / Math.min(prevW, prevH);
        for (const wh of this.whales) {
          wh.len *= (wh.kind === "leviathan" ? (W / prevW) : sm);
          wh.segLen = wh.len / (SPINE_NODES - 1);
          for (let k = 0; k < SPINE_NODES; k++) { wh.nodes[k * 2] *= sx; wh.nodes[k * 2 + 1] *= sy; }
        }
        for (const b of this.bubbles) { b.x *= sx; b.y *= sy; }
        for (const s of this.snow) { s.x *= sx; s.y *= sy; }
        for (const sch of this.schools) { sch.x *= sx; sch.y *= sy; }
        for (const f of this.fish) { f.x *= sx; f.y *= sy; }
        for (const ry of this.rays) { ry.xFrac = clamp(ry.xFrac, -0.05, 1.05); }
      }
      this._renderIfPaused();
    }

    // 创建 14 节柔性脊柱鲸鱼（带自然俯仰航向曲线，支持确定性 rng 严格同步总览页 Seed！）
    _makeWhale(cfg, rngFn) {
      const nodes = new Float32Array(SPINE_NODES * 2);
      const segLen = cfg.len / (SPINE_NODES - 1);
      const ang = cfg.angle || (cfg.dir > 0 ? 0 : Math.PI);
      for (let k = 0; k < SPINE_NODES; k++) {
        nodes[k * 2] = cfg.headX - Math.cos(ang) * segLen * k;
        nodes[k * 2 + 1] = cfg.headY - Math.sin(ang) * segLen * k;
      }
      return {
        id: cfg.id, kind: cfg.kind, layer: cfg.layer, dir: cfg.dir,
        len: cfg.len, segLen, spd: cfg.spd, angle: ang, targetPitch: cfg.pitch || 0,
        pitchTimer: rand(2.5, 6.0, rngFn), phase: cfg.phase || rand(0, 6.28, rngFn),
        waveFreq: cfg.waveFreq || 1.35, opacity: cfg.opacity,
        cooldown: cfg.cooldown || 0, nodes,
        minX: 0, maxX: 0, minY: 0, maxY: 0,
      };
    }

    _makeRay(i, total, rngFn) {
      const r01 = rngFn || Math.random;
      return {
        xFrac: -0.04 + ((i + 0.5) / total) * 1.08 + rand(-0.04, 0.04, r01),
        baseAng: rand(-0.36, -0.14, r01),
        angAmp: rand(0.05, 0.10, r01),
        swaySpd: rand(0.45, 0.88, r01),
        wTop: rand(0.018, 0.048, r01),
        wBot: rand(0.080, 0.175, r01),
        lenFrac: rand(0.82, 1.12, r01),
        life: rand(0, 10, r01),
        period: rand(6.5, 13.5, r01),
        flickFreq: rand(1.9, 3.6, r01),
        phase: rand(0, 6.28, r01),
        split: r01() < 0.65,
      };
    }

    _initWorld() {
      const W = this.width, H = this.height, ms = Math.min(W, H);
      const sd = clamp(Math.round(Number(this.opts.seed) || 74), 1, 99);
      const rng = makeSeededPrng((sd * 7919) ^ (11 * 104729));

      this.whales = [
        this._makeWhale({
          id: 1, kind: "leviathan", layer: 0, dir: -1,
          headX: W * 0.34, headY: H * 0.52,
          len: Math.max(W * 1.48, H * 2.15), spd: 20, angle: Math.PI + 0.05, pitch: 0.04,
          waveFreq: 0.62, opacity: 0.96,
        }, rng),
        this._makeWhale({
          id: 2, kind: "distant", layer: 1, dir: -1,
          headX: W * 0.78, headY: H * 0.24,
          len: ms * 0.64, spd: 24, angle: Math.PI - 0.06, pitch: -0.04,
          waveFreq: 1.05, opacity: 0.42,
        }, rng),
        this._makeWhale({
          id: 3, kind: "hero", layer: 2, dir: 1,
          headX: W * 0.64, headY: H * 0.46,
          len: ms * 0.86, spd: 34, angle: -0.05, pitch: -0.04,
          waveFreq: 1.38, opacity: 0.96,
        }, rng),
        this._makeWhale({
          id: 4, kind: "calf", layer: 2, dir: 1,
          headX: W * 0.34, headY: H * 0.64,
          len: ms * 0.44, spd: 37, angle: -0.09, pitch: -0.06,
          waveFreq: 1.85, opacity: 0.90,
        }, rng),
      ];

      this.rays = [];
      for (let i = 0; i < 10; i++) this.rays.push(this._makeRay(i, 10, rng));

      const sc = this._areaScale();
      const bCnt = clamp(Math.round(this.opts.bubbleCount * sc), 12, 160);
      this.bubbles = [];
      for (let i = 0; i < bCnt; i++) {
        this.bubbles.push({ x: rand(0, W, rng), y: rand(0, H, rng), vy: rand(18, 48, rng), phase: rand(0, 6.28, rng), big: rng() < 0.22 });
      }
      const sCnt = clamp(Math.round(95 * sc), 40, 190);
      this.snow = [];
      for (let i = 0; i < sCnt; i++) {
        this.snow.push({ x: rand(0, W, rng), y: rand(0, H, rng), vx: rand(-7, 9, rng), vy: rand(4, 14, rng), phase: rand(0, 6.28, rng), seed: i * 17 + 3 });
      }

      const schoolSpecs = [
        { x: W * 0.76, y: H * 0.44, dir: -1, spd: 32, cnt: 26, rx: 78, ry: 34 },
        { x: W * 0.22, y: H * 0.28, dir:  1, spd: 36, cnt: 24, rx: 72, ry: 30 },
        { x: W * 0.56, y: H * 0.74, dir:  1, spd: 28, cnt: 24, rx: 70, ry: 28 },
      ];
      this.schools = [];
      this.fish = [];
      for (let g = 0; g < schoolSpecs.length; g++) {
        const sp = schoolSpecs[g];
        this.schools.push({
          id: g, x: sp.x, y: sp.y, dir: sp.dir, spd: sp.spd,
          rx: sp.rx, ry: sp.ry, phase: rand(0, 6.28, rng),
        });
        for (let i = 0; i < sp.cnt; i++) {
          const ang = rand(0, 6.28, rng), rad = Math.pow(rng(), 0.65);
          const ox = Math.cos(ang) * sp.rx * rad, oy = Math.sin(ang) * sp.ry * rad;
          this.fish.push({
            group: g, dir: sp.dir,
            x: sp.x + ox, y: sp.y + oy,
            offX: ox, offY: oy,
            vx: sp.dir * sp.spd, vy: rand(-6, 6, rng),
            phase: rand(0, 6.28, rng), alarm: 0, respawn: 0,
            seed: g * 71 + i,
          });
        }
      }
      if (this.energy.length) { this.energy.fill(0); this.energyRowMax.fill(0); }
    }

    _injectEnergy(x, y, val) {
      const col = Math.floor(x / this.cw), row = Math.floor(y / this.ch);
      if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
        const i = row * this.cols + col;
        const nv = Math.min(1, this.energy[i] + val);
        this.energy[i] = nv;
        if (nv > this.energyRowMax[row]) this.energyRowMax[row] = nv;
      }
    }

    _prepareRayCache() {
      const W = this.width, H = this.height, t = this.time;
      const cache = this._rayCache;
      cache.length = 0;
      if (!this.opts.showRays) return;
      for (let i = 0; i < this.rays.length; i++) {
        const ry = this.rays[i];
        const env = Math.sin((ry.life / ry.period) * Math.PI);
        if (env <= 0.03) continue;
        const ang = ry.baseAng + Math.sin(t * ry.swaySpd + ry.phase) * ry.angAmp;
        const sinAng = Math.sin(ang);
        const topX = ry.xFrac * W + Math.sin(t * 0.45 + ry.phase) * W * 0.035;
        const flick = 0.62 + 0.38 * Math.sin(t * ry.flickFreq + ry.phase);
        const len = H * ry.lenFrac;
        const botX = topX - sinAng * len;
        const wt = W * ry.wTop * (0.75 + 0.35 * env);
        const wb = W * ry.wBot * (0.80 + 0.30 * env);
        cache.push({
          env, sinAng, topX, botX, len, wt, wb, flick,
          wTopHalf: W * ry.wTop * 0.52,
          wDiffHalf: W * (ry.wBot - ry.wTop) * 0.52,
          flickTime: t * ry.flickFreq + ry.phase,
          phase: ry.phase,
          split: ry.split,
        });
      }
    }

    _causticAt(px, py) {
      if (!this.opts.showRays) return 0;
      const H = this.height, t = this.time;
      const depthFade = Math.exp(-(py / (H * 0.92)) * 1.45);
      if (depthFade < 0.05) return 0;
      const pyFrac = clamp(py / H, 0, 1);
      const cache = this._rayCache;
      let sum = 0;
      for (let i = 0; i < cache.length; i++) {
        const rc = cache[i];
        if (rc.env <= 0.04) continue;
        const rayCx = rc.topX - rc.sinAng * py;
        const halfW = rc.wTopHalf + rc.wDiffHalf * pyFrac;
        const d = Math.abs(px - rayCx) / (halfW + 1);
        if (d < 1.1) {
          const flick = 0.65 + 0.35 * Math.sin(rc.flickTime + px * 0.015);
          sum += (1 - d * 0.85) * rc.env * flick;
        }
      }
      if (sum <= 0.0001) return 0;
      const web = 0.5 + 0.5 * (Math.sin(px * 0.036 - py * 0.018 + t * 2.1) * Math.cos(px * 0.025 + py * 0.022 - t * 1.6));
      return clamp(sum * depthFade * (0.65 + 0.55 * web), 0, 1.35);
    }

    _prepareCausticRow(py) {
      if (!this.opts.showRays) { this._cRowFade = 0; this._cRowN = 0; return; }
      const H = this.height;
      const depthFade = Math.exp(-(py / (H * 0.92)) * 1.45);
      if (depthFade < 0.05) { this._cRowFade = 0; this._cRowN = 0; return; }
      this._cRowFade = depthFade;
      const pyFrac = clamp(py / H, 0, 1);
      const cache = this._rayCache;
      const cCx = this._cRowCx, cInvW = this._cRowInvW, cEnv = this._cRowEnv, cFT = this._cRowFT;
      let n = 0;
      for (let i = 0; i < cache.length; i++) {
        const rc = cache[i];
        if (rc.env <= 0.04) continue;
        cCx[n] = rc.topX - rc.sinAng * py;
        cInvW[n] = 1 / (rc.wTopHalf + rc.wDiffHalf * pyFrac + 1);
        cEnv[n] = rc.env;
        cFT[n] = rc.flickTime;
        n++;
      }
      this._cRowN = n;
    }

    _causticAtRow(px, py) {
      const n = this._cRowN;
      if (n === 0) return 0;
      const cCx = this._cRowCx, cInvW = this._cRowInvW, cEnv = this._cRowEnv, cFT = this._cRowFT;
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const d = Math.abs(px - cCx[i]) * cInvW[i];
        if (d < 1.1) {
          const flick = 0.65 + 0.35 * Math.sin(cFT[i] + px * 0.015);
          sum += (1 - d * 0.85) * cEnv[i] * flick;
        }
      }
      if (sum <= 0.0001) return 0;
      const t = this.time;
      const web = 0.5 + 0.5 * (Math.sin(px * 0.036 - py * 0.018 + t * 2.1) * Math.cos(px * 0.025 + py * 0.022 - t * 1.6));
      return clamp(sum * this._cRowFade * (0.65 + 0.55 * web), 0, 1.35);
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height, sc = this.opts.speedScale;

      // 1. 更新 10 道动态演化光柱
      for (let i = 0; i < this.rays.length; i++) {
        const ry = this.rays[i];
        ry.life += dt * (0.75 + 0.25 * sc);
        if (ry.life >= ry.period) {
          Object.assign(ry, this._makeRay(i, this.rays.length));
          ry.life = 0.01;
        }
      }

      // 2. 更新 14 节柔性脊柱鲸鱼（带自然起伏转弯、边界温和回转、半屏巨鲸定期巡游！）
      for (const wh of this.whales) {
        if (wh.cooldown > 0) { wh.cooldown -= dt; continue; }
        wh.phase += dt * wh.waveFreq * sc;
        wh.pitchTimer -= dt;
        const hx = wh.nodes[0], hy = wh.nodes[1];

        if (wh.pitchTimer <= 0) {
          wh.pitchTimer = rand(3.0, 6.8);
          const maxPitch = wh.kind === "leviathan" ? 0.08 : 0.22;
          let pref = rand(-maxPitch, maxPitch);
          if (hy < H * 0.26) pref = Math.abs(pref) + 0.06;
          else if (hy > H * 0.72) pref = -Math.abs(pref) - 0.06;
          wh.targetPitch = pref;
        }

        // 主角母蓝鲸温和感知前方小鱼群，优雅微调俯仰迎向饵鱼群缓缓吞食！
        if (wh.kind === "hero" && this.schools.length) {
          let bestSch = null, bestD = W * 0.44;
          for (const sch of this.schools) {
            const dx = sch.x - hx, dy = sch.y - hy;
            if (dx * wh.dir < 0) continue; // 只追前方鱼群
            const d = Math.hypot(dx, dy);
            if (d < bestD) { bestD = d; bestSch = sch; }
          }
          if (bestSch) {
            const aimPitch = clamp(Math.atan2(bestSch.y - hy, Math.abs(bestSch.x - hx) + 40), -0.22, 0.22);
            wh.targetPitch += (aimPitch - wh.targetPitch) * Math.min(1, dt * 1.4);
          }
        }

        // 平滑俯仰转角（头朝右为 0 + pitch，头朝左为 PI - pitch）
        const desiredAng = wh.dir > 0 ? wh.targetPitch : (Math.PI - wh.targetPitch);
        let diff = desiredAng - wh.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        wh.angle += clamp(diff, -0.35 * dt, 0.35 * dt);

        // 鼠标轻柔吸引/避让引导前景幼鲸与母鲸
        let spdNow = wh.spd * sc;
        if (this.opts.pointer && this.pointer.active && wh.layer === 2) {
          const d = Math.hypot(hx - this.pointer.x, hy - this.pointer.y);
          if (d < 220 && d > 20) {
            const pushY = clamp((hy - this.pointer.y) / d, -1, 1);
            wh.angle += (wh.dir > 0 ? pushY : -pushY) * 0.16 * dt;
          }
        }

        // 推进鲸首
        const wavePitch = Math.sin(wh.phase) * (wh.kind === "leviathan" ? 0.018 : 0.045);
        wh.nodes[0] += Math.cos(wh.angle + wavePitch) * spdNow * dt;
        wh.nodes[1] += Math.sin(wh.angle + wavePitch) * spdNow * dt;

        // 柔顺连杆脊柱跟随（与 ocean-engine.js 同款真生物游动连动！）
        for (let k = 1; k < SPINE_NODES; k++) {
          const px = wh.nodes[(k - 1) * 2], py = wh.nodes[(k - 1) * 2 + 1];
          const dx = wh.nodes[k * 2] - px, dy = wh.nodes[k * 2 + 1] - py;
          const d = Math.hypot(dx, dy) || 1;
          wh.nodes[k * 2] = px + (dx / d) * wh.segLen;
          wh.nodes[k * 2 + 1] = py + (dy / d) * wh.segLen;
        }

        // 尾鳍与胸鳍向扩散场注入细微水流余影
        const tailX = wh.nodes[(SPINE_NODES - 1) * 2], tailY = wh.nodes[(SPINE_NODES - 1) * 2 + 1];
        if (wh.layer >= 1) this._injectEnergy(tailX, tailY, 0.24 * dt * 8);

        // 出屏后自然从另一侧（或换向）重新游入
        const margin = wh.len * 1.18;
        const outRight = wh.dir > 0 && wh.nodes[0] > W + margin;
        const outLeft = wh.dir < 0 && wh.nodes[0] < -margin;
        if (outRight || outLeft) {
          if (wh.kind === "leviathan") {
            // 半屏深渊巨鲸可随机换左右侧、微调深浅与短暂蓄势后再次遮天蔽日而来！
            wh.dir = Math.random() < 0.5 ? -1 : 1;
            wh.cooldown = rand(2.5, 6.0);
            const ny = H * rand(0.42, 0.62);
            const nx = wh.dir > 0 ? -W * 0.10 : W * 1.10;
            wh.angle = wh.dir > 0 ? rand(-0.06, 0.06) : (Math.PI + rand(-0.06, 0.06));
            for (let k = 0; k < SPINE_NODES; k++) {
              wh.nodes[k * 2] = nx - Math.cos(wh.angle) * wh.segLen * k;
              wh.nodes[k * 2 + 1] = ny - Math.sin(wh.angle) * wh.segLen * k;
            }
          } else {
            const ny = H * (wh.layer === 1 ? rand(0.18, 0.36) : rand(0.32, 0.72));
            const nx = wh.dir > 0 ? -wh.len * 0.14 : W + wh.len * 0.14;
            wh.angle = wh.dir > 0 ? rand(-0.08, 0.08) : (Math.PI + rand(-0.08, 0.08));
            for (let k = 0; k < SPINE_NODES; k++) {
              wh.nodes[k * 2] = nx - Math.cos(wh.angle) * wh.segLen * k;
              wh.nodes[k * 2 + 1] = ny - Math.sin(wh.angle) * wh.segLen * k;
            }
          }
        }
      }

      // 3. 更新 3 群深海小鱼群（群体流线游动 + 被蓝鲸靠近惊散闪银 + 游入蓝鲸口中被真实捕食吞没！）
      for (const sch of this.schools) {
        sch.phase += dt * 0.55 * sc;
        sch.x += sch.dir * sch.spd * sc * dt;
        sch.y += Math.sin(sch.phase) * 14 * dt;
        sch.y = clamp(sch.y, H * 0.16, H * 0.84);
        if (sch.dir > 0 && sch.x > W + 110) { sch.x = -100; sch.y = H * rand(0.22, 0.78); }
        else if (sch.dir < 0 && sch.x < -110) { sch.x = W + 100; sch.y = H * rand(0.22, 0.78); }
      }

      for (const f of this.fish) {
        const sch = this.schools[f.group];
        if (!sch) continue;
        if (f.respawn > 0) {
          f.respawn -= dt;
          if (f.respawn <= 0) {
            // 在鱼群后缘柔和补回，维持健康的小鱼群规模
            f.x = sch.x - sch.dir * rand(24, sch.rx * 0.9);
            f.y = sch.y + rand(-sch.ry * 0.8, sch.ry * 0.8);
            f.vx = sch.dir * sch.spd; f.vy = 0; f.alarm = 0;
          }
          continue;
        }
        f.phase += dt * (4.2 + f.alarm * 4.5) * sc;
        f.alarm *= Math.exp(-dt * 1.8);

        // 围绕所属鱼群中心自然成群游动（轻微编队凝聚 + 个体水波微颤）
        const tx = sch.x + f.offX + Math.sin(this.time * 1.1 + f.seed) * 14;
        const ty = sch.y + f.offY + Math.cos(this.time * 1.4 + f.seed * 0.7) * 10;
        const desiredVx = sch.dir * sch.spd * sc + (tx - f.x) * 0.85;
        const desiredVy = (ty - f.y) * 1.05;
        f.vx += (desiredVx - f.vx) * Math.min(1, dt * 2.2);
        f.vy += (desiredVy - f.vy) * Math.min(1, dt * 2.4);

        // 检测主角蓝鲸母子捕食与惊散互动！
        let eaten = false;
        for (const wh of this.whales) {
          if (wh.layer !== 2 || wh.cooldown > 0) continue;
          const mx = wh.nodes[0], my = wh.nodes[1];
          const dx = f.x - mx, dy = f.y - my, d = Math.hypot(dx, dy);
          // 1) 正撞进蓝鲸吞食口部区：来不及躲开的中心小鱼被蓝鲸优雅吞没，激起一缕细微银白水花！
          if (d < wh.len * 0.095 && dx * wh.dir > -wh.len * 0.04) {
            eaten = true;
            f.respawn = rand(3.2, 6.8);
            this._injectEnergy(f.x, f.y, 0.36);
            break;
          }
          // 2) 外围小鱼感知巨颌逼近：闪亮银光并敏捷向两侧分流避让（保留适度速度以便中心鱼群可被捕食！）
          if (d < wh.len * 0.21 && d > 1) {
            const panic = (1 - d / (wh.len * 0.21));
            f.alarm = Math.max(f.alarm, panic);
            f.vx += (dx / d) * 145 * panic * dt;
            f.vy += (dy / d) * 175 * panic * dt;
          }
        }
        if (eaten) continue;

        // 鼠标划过时小鱼群灵巧闪避散开
        if (this.opts.pointer && this.pointer.active) {
          const dx = f.x - this.pointer.x, dy = f.y - this.pointer.y, d = Math.hypot(dx, dy);
          if (d < 150 && d > 1) {
            const p = 1 - d / 150;
            f.alarm = Math.max(f.alarm, p * 0.8);
            f.vx += (dx / d) * 220 * p * dt;
            f.vy += (dy / d) * 220 * p * dt;
          }
        }

        const maxSpd = (88 + f.alarm * 130) * sc;
        const spd = Math.hypot(f.vx, f.vy);
        if (spd > maxSpd) { f.vx = (f.vx / spd) * maxSpd; f.vy = (f.vy / spd) * maxSpd; }
        f.x += f.vx * dt; f.y += f.vy * dt;
        f.y = clamp(f.y, H * 0.10, H * 0.94);
      }

      // 4. 气泡与深海微雪
      for (const b of this.bubbles) {
        b.y -= b.vy * sc * dt;
        b.x += Math.sin(this.time * 1.4 + b.phase) * 12 * dt;
        if (this.opts.pointer && this.pointer.active) {
          const d = Math.hypot(b.x - this.pointer.x, b.y - this.pointer.y);
          if (d < 140) b.x += ((b.x - this.pointer.x) / (d || 1)) * 65 * dt;
        }
        if (b.y < -14) { b.y = H + 12; b.x = rand(0, W); }
      }
      for (const s of this.snow) {
        s.x += (s.vx + Math.sin(this.time * 0.7 + s.phase) * 5) * dt;
        s.y += s.vy * dt;
        if (s.y > H + 10) { s.y = -8; s.x = rand(0, W); }
        if (s.x < -10) s.x = W + 8; else if (s.x > W + 10) s.x = -8;
      }

      // 5. 拉普拉斯扩散水流尾迹（同步维护 energyRowMax 以 O(1) 跳过空行！）
      const cols = this.cols, rows = this.rows, decay = Math.exp(-dt * 0.82);
      const en = this.energy, tmp = this.energyTmp, rMaxArr = this.energyRowMax;
      for (let r = 0; r < rows; r++) {
        const up = (r > 0 ? r - 1 : r) * cols;
        const dn = (r < rows - 1 ? r + 1 : r) * cols;
        const cur = r * cols;
        let rMax = 0;
        for (let col = 0; col < cols; col++) {
          const lf = col > 0 ? col - 1 : col, rt = col < cols - 1 ? col + 1 : col;
          const i = cur + col;
          const lap = (en[up + col] + en[dn + col] + en[cur + lf] + en[cur + rt]) * 0.25;
          const nv = (en[i] * 0.78 + lap * 0.22) * decay;
          tmp[i] = nv;
          if (nv > rMax) rMax = nv;
        }
        rMaxArr[r] = rMax;
      }
      this.energy = tmp; this.energyTmp = en;
    }

    // 计算带上下拍尾推进波的实时脊柱并预填充线段常量表（彻底消除热循环重复除法与 sqrt！）
    _buildRenderSpine(wh) {
      const spine = this._renderSpine, arc = this._renderArc, L = wh.len;
      const ampK = wh.kind === "leviathan" ? 0.036 : (wh.kind === "calf" ? 0.068 : 0.054);
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (let k = 0; k < SPINE_NODES; k++) {
        const sK = k / (SPINE_NODES - 1);
        const aK = Math.max(0, k - 1), bK = Math.min(SPINE_NODES - 1, k + 1);
        let tx = wh.nodes[aK * 2] - wh.nodes[bK * 2];
        let ty = wh.nodes[aK * 2 + 1] - wh.nodes[bK * 2 + 1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl; ty /= tl;
        let nx = -ty, ny = tx;
        if (ny < 0) { nx = -nx; ny = -ny; }
        const off = L * ampK * (0.04 + 0.96 * Math.pow(sK, 1.85)) * Math.sin(wh.phase - sK * 4.4);
        const sx = wh.nodes[k * 2] + nx * off;
        const sy = wh.nodes[k * 2 + 1] + ny * off;
        spine[k * 2] = sx; spine[k * 2 + 1] = sy;
        if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
      }
      arc[0] = 0;
      const axA = this._segAx, ayA = this._segAy, sxA = this._segSx, syA = this._segSy;
      const invL2A = this._segInvLen2, lenA = this._segLen;
      const midXA = this._segMidX, midYA = this._segMidY, halfLA = this._segHalfLen;
      for (let k = 0; k < SPINE_NODES - 1; k++) {
        const ax = spine[k * 2], ay = spine[k * 2 + 1];
        const sx = spine[(k + 1) * 2] - ax, sy = spine[(k + 1) * 2 + 1] - ay;
        const len2 = sx * sx + sy * sy + 1e-6;
        const slen = Math.sqrt(len2);
        axA[k] = ax; ayA[k] = ay;
        sxA[k] = sx; syA[k] = sy;
        invL2A[k] = 1 / len2;
        lenA[k] = slen;
        midXA[k] = ax + sx * 0.5;
        midYA[k] = ay + sy * 0.5;
        halfLA[k] = slen * 0.5;
        arc[k + 1] = arc[k] + slen;
      }
      const pad = L * 0.24;
      wh.minX = minX - pad; wh.maxX = maxX + pad; wh.minY = minY - pad; wh.maxY = maxY + pad;
      return arc[SPINE_NODES - 1] || 1;
    }

    // 侧视柔性脊柱蓝鲸采样（利用热邻段 hintK + 精确三角不等式剪枝，数学 100% 等价且零误差！）
    _sampleWhalePoint(px, py, arc, invArcTotal, invL, finWave, isLevi) {
      const axA = this._segAx, ayA = this._segAy, sxA = this._segSx, syA = this._segSy;
      const invL2A = this._segInvLen2, lenA = this._segLen;
      const midXA = this._segMidX, midYA = this._segMidY, halfLA = this._segHalfLen;
      const lastK = SPINE_NODES - 2;

      // 先测试上一格命中的最近段 hintK，立即收紧 bestD 上界，其余段大多凭一次减法精确剪枝！
      let bestK = this._lastBestK;
      if (bestK > lastK) bestK = 0;
      let sx0 = sxA[bestK], sy0 = syA[bestK];
      let ex0 = px - axA[bestK], ey0 = py - ayA[bestK];
      let raw0 = (ex0 * sx0 + ey0 * sy0) * invL2A[bestK];
      let bestT = raw0 < 0 ? 0 : (raw0 > 1 ? 1 : raw0);
      let dx0 = ex0 - sx0 * bestT, dy0 = ey0 - sy0 * bestT;
      let bestD2 = dx0 * dx0 + dy0 * dy0;
      let bestD = Math.sqrt(bestD2);
      let cross0 = sx0 * ey0 - sy0 * ex0;
      let bestSign = (sx0 >= 0 ? (cross0 >= 0 ? 1 : -1) : (cross0 >= 0 ? -1 : 1));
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
        const ex = px - axA[k], ey = py - ayA[k];
        const raw = (ex * sx + ey * sy) * invL2A[k];
        const t = raw < 0 ? 0 : (raw > 1 ? 1 : raw);
        const dx = ex - sx * t, dy = ey - sy * t;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2; bestD = Math.sqrt(d2); bestK = k; bestT = t;
          const cross = sx * ey - sy * ex;
          bestSign = (sx >= 0 ? (cross >= 0 ? 1 : -1) : (cross >= 0 ? -1 : 1));
          ahead = (k === 0 && raw < 0);
          behind = (k === lastK && raw > 1);
        }
      }
      this._lastBestK = bestK;

      const out = this._hit;
      const bestS = (arc[bestK] + bestT * lenA[bestK]) * invArcTotal;
      out.ins = false; out.flag = 0; out.shade = 0; out.s = bestS;
      out.v = bestD * bestSign;
      out.dist = bestD;
      out.edgeDist = 0;
      out.outEnds = ahead || behind;
      if (ahead || behind) return out;

      const s = bestS, vN = out.v * invL;

      if (s >= 0 && s <= 0.94) {
        const topH = whaleTopHFast(s), botH = whaleBotHFast(s);
        if (vN >= -topH && vN <= botH) {
          const span = topH + botH + 1e-4;
          const vNorm = (vN + topH) / span;
          const edgeD = Math.min((vN + topH) / (topH + 1e-4), (botH - vN) / (botH + 1e-4));
          let sh = clamp(0.92 * Math.pow(1 - vNorm, 1.35) + 0.06, 0.05, 0.98);
          let flg = 1;
          if (Math.abs(s - 0.13) < 0.014 && Math.abs(vNorm - 0.56) < 0.08) { flg = 4; sh = 0.18; }
          else if (vNorm < 0.12 && s > 0.08 && s < 0.74) { flg = 3; sh = clamp(sh + 0.10, 0.72, 0.99); }
          else if (vNorm > 0.64 && s > 0.06 && s < 0.54) {
            flg = 6;
            const pleat = Math.sin(vNorm * 38 + s * 6);
            sh = clamp(sh * (pleat > 0.1 ? 1.15 : 0.72), 0.06, 0.42);
          }
          out.ins = true; out.flag = flg; out.shade = sh; out.edgeDist = edgeD;
          return out;
        }
      }

      if (s >= 0.24 && s <= 0.64 && vN >= 0.04 && vN <= 0.31) {
        const u = clamp((vN - 0.04) / 0.26, 0, 1);
        const lead = 0.25 + 0.20 * Math.pow(u, 1.12) + finWave * u;
        const trail = 0.34 + 0.18 * Math.pow(u, 1.48) - 0.024 * Math.sin(u * Math.PI) + finWave * u;
        const maxT = Math.max(lead + 0.020 * (1 - 0.45 * u), trail);
        if (s >= lead && s <= maxT) {
          const edgeD = Math.min((s - lead) / 0.04, (maxT - s) / 0.04, 1 - u);
          out.ins = true; out.flag = 2; out.shade = clamp(0.46 - 0.26 * u, 0.10, 0.58); out.edgeDist = clamp(edgeD, 0, 1);
          return out;
        }
      }

      if (s >= 0.86 && s <= 0.998) {
        const uTail = (s - 0.86) / 0.138;
        const flukeSpan = (isLevi ? 0.148 : 0.138) * Math.pow(uTail, 0.96);
        const av = Math.abs(vN);
        const notch = 0.942 + 0.056 * Math.pow(clamp(av / (flukeSpan + 1e-4), 0, 1), 1.35);
        if (av <= flukeSpan && s <= notch) {
          const edgeD = clamp(1 - av / (flukeSpan + 1e-4), 0, 1);
          out.ins = true; out.flag = 2;
          out.shade = clamp((vN < 0 ? 0.62 : 0.24) - 0.12 * uTail, 0.10, 0.72);
          out.edgeDist = edgeD;
          return out;
        }
      }

      return out;
    }

    _pickAccentColor(su, sv, seedTag, tick, probScale) {
      if (probScale <= 0.001) return null;
      const acc = this.theme.accents;
      const roll = hash3(su * 3 + 7, sv * 5 + 11, seedTag * 31 + tick);
      const s = clamp(probScale, 0, 3.2);
      if (roll < 0.018 * s) return acc[0];
      if (roll < 0.052 * s) return acc[1];
      if (roll < 0.092 * s) return acc[2];
      if (roll < 0.122 * s) return acc[3];
      if (roll < 0.165 * s) return acc[4];
      return null;
    }

    // 渲染单头蓝鲸（低分辨率柔影缓存 + 保守包络剪枝 + 行缓存水光 + 分色批绘，100% 零画质损！）
    _drawWhale(ctx, wh) {
      if (wh.cooldown > 0) return;
      const cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      const L = wh.len, invL = 1 / L;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const arcTotal = this._buildRenderSpine(wh);
      const invArcTotal = 1 / arcTotal;
      const spine = this._renderSpine, arc = this._renderArc;
      const isLevi = wh.kind === "leviathan";

      if (isLevi && this._leviShadowSprite) {
        const lSpr = this._leviShadowSprite;
        if (this._leviShadowBuf && this._leviShadowBufCtx) {
          const sb = this._leviShadowBuf, sctx = this._leviShadowBufCtx;
          const sw = sb.width, sh = sb.height;
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, sw, sh);
          sctx.setTransform(sw / this.width, 0, 0, sh / this.height, 0, 0);
          for (let idx = 0; idx < 3; idx++) {
            const kIdx = idx === 0 ? 2 : (idx === 1 ? 6 : 10);
            const sx = spine[kIdx * 2], sy = spine[kIdx * 2 + 1];
            const rad = L * (kIdx === 6 ? 0.34 : 0.28);
            const shY = sy + rad * 0.32;
            sctx.drawImage(lSpr, sx - rad, shY - rad, rad * 2, rad * 2);
          }
          ctx.drawImage(sb, 0, 0, this.width, this.height);
        } else {
          for (let idx = 0; idx < 3; idx++) {
            const kIdx = idx === 0 ? 2 : (idx === 1 ? 6 : 10);
            const sx = spine[kIdx * 2], sy = spine[kIdx * 2 + 1];
            const rad = L * (kIdx === 6 ? 0.34 : 0.28);
            const shY = sy + rad * 0.32;
            ctx.drawImage(lSpr, sx - rad, shY - rad, rad * 2, rad * 2);
          }
        }
      }

      const cellDiag = Math.hypot(cw, ch) * 0.56;
      const safeRad = Math.hypot(cw, ch) * 0.44;
      const sPad = safeRad * invArcTotal * 1.5;
      const rowMinC = this._rowMinC, rowMaxC = this._rowMaxC;
      const r0 = Math.max(0, Math.floor((wh.minY - L * 0.10) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((wh.maxY + L * 0.12) / ch));
      if (r0 > r1) return;
      for (let r = r0; r <= r1; r++) { rowMinC[r] = this.cols; rowMaxC[r] = -1; }
      const maxColLim = this.cols - 1;
      for (let k = 0; k < SPINE_NODES; k++) {
        const sK = k / (SPINE_NODES - 1);
        const px = spine[k * 2], py = spine[k * 2 + 1];
        const upR = (sK >= 0.80 ? L * 0.17 : (whaleTopHFast(sK) * L + L * 0.03)) + cellDiag;
        const dnR = (sK >= 0.20 && sK <= 0.68 ? L * 0.33 : (sK >= 0.80 ? L * 0.17 : (whaleBotHFast(sK) * L + L * 0.03))) + cellDiag;
        const xR = Math.max(upR, dnR) + L * 0.06;
        const nr0 = Math.max(r0, Math.floor((py - upR) / ch));
        const nr1 = Math.min(r1, Math.ceil((py + dnR) / ch));
        const nc0 = Math.max(0, Math.floor((px - xR) / cw));
        const nc1 = Math.min(maxColLim, Math.ceil((px + xR) / cw));
        for (let r = nr0; r <= nr1; r++) {
          if (nc0 < rowMinC[r]) rowMinC[r] = nc0;
          if (nc1 > rowMaxC[r]) rowMaxC[r] = nc1;
        }
      }

      const finWave = Math.sin(wh.phase * 0.75 - 0.6) * 0.025;
      const invCw92 = 1 / (cw * 0.92);
      const tileBuckets = this._tileBuckets;
      for (let b = 0; b < 6; b++) tileBuckets[b].length = 0;
      const gCols = this._glyphCols, gMap = this._glyphMap, gLists = this._glyphLists;
      for (let gi = 0; gi < gCols.length; gi++) gLists[gi].length = 0;
      const pushGlyph = (colStr, chStr, gx, gy) => {
        let idx = gMap[colStr];
        if (idx === undefined) {
          idx = gCols.length;
          gMap[colStr] = idx;
          gCols.push(colStr);
          gLists.push([]);
        }
        gLists[idx].push(chStr, gx, gy);
      };

      for (let r = r0; r <= r1; r++) {
        const c0 = rowMinC[r], c1 = rowMaxC[r];
        if (c0 > c1) continue;
        const y0 = r * ch, cy = y0 + ch * 0.5;
        this._prepareCausticRow(cy);
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx = x0 + cw * 0.5;

          const h0 = this._sampleWhalePoint(cx, cy, arc, invArcTotal, invL, finWave, isLevi);
          if (!h0.ins) {
            if (h0.outEnds) {
              if (h0.dist > safeRad * 1.25) continue;
            } else {
              const sProbe = h0.s < 0.12 ? Math.min(0.12, h0.s + sPad) : h0.s;
              const maxUpPx = (h0.s + sPad >= 0.84 ? 0.152 : whaleTopHFast(sProbe)) * L + safeRad * 1.35;
              const maxDnPx = (h0.s + sPad >= 0.22 && h0.s - sPad <= 0.66 ? 0.315 : (h0.s + sPad >= 0.84 ? 0.152 : whaleBotHFast(sProbe))) * L + safeRad * 1.35;
              if (h0.v < -maxUpPx || h0.v > maxDnPx) continue;
            }
          }

          let hits = 0, shadeSum = 0, centerHit = false, cFlag = 0, cS = 0, cV = 0, edgeD = 0;

          if (h0.ins) {
            hits = 1; shadeSum = h0.shade; centerHit = true; cFlag = h0.flag; cS = h0.s; cV = h0.v; edgeD = h0.edgeDist;
          }
          if (h0.ins && h0.edgeDist > 0.34) {
            hits = 5; shadeSum = h0.shade * 5;
          } else {
            for (let si = 1; si < 5; si++) {
              const h = this._sampleWhalePoint(x0 + SUBSAMPLES[si * 2] * cw, y0 + SUBSAMPLES[si * 2 + 1] * ch, arc, invArcTotal, invL, finWave, isLevi);
              if (h.ins) {
                hits++; shadeSum += h.shade;
                if (!centerHit) { cFlag = h.flag; cS = h.s; cV = h.v; edgeD = h.edgeDist; }
              }
            }
          }
          if (!hits) continue;

          const cov = hits * 0.2;
          let avgSh = shadeSum / hits;
          const caust = (avgSh > 0.38 || (isLevi && cFlag === 3)) ? this._causticAtRow(cx, cy) : 0;
          if (avgSh > 0.38) avgSh = clamp(avgSh + caust * (isLevi ? 0.16 : 0.24) * (avgSh - 0.30), 0.05, 0.99);

          const su = Math.round(cS * (isLevi ? 86 : 52));
          const sv = Math.round(cV * invCw92);
          const hv = hash3(su, sv, wh.id * 19 + 5);
          const tickSpeed = isLevi ? 0.85 : (cFlag === 2 ? 2.4 : 1.65);
          const tick = Math.floor(t * tickSpeed + hv * 7);
          const hChar = Math.floor(hash3(su, sv, tick * 13 + wh.id) * 256);

          const isThinEdge = !centerHit || cov < 0.68 || (cFlag === 2 && edgeD < 0.28);
          if (isThinEdge) {
            let eCol;
            if (isLevi) {
              const topLit = avgSh > 0.56 && caust > 0.18;
              eCol = topLit ? th.leviRimHi : th.leviGlyphDim;
            } else {
              const eAcc = (cov >= 0.40 && wh.layer === 2) ? this._pickAccentColor(su, sv, wh.id + 11, tick, 0.45 * ar) : null;
              eCol = eAcc || (cov >= 0.40 ? (avgSh > 0.42 ? th.whaleEdgeHi : th.whaleEdgeLo) : th.whaleEdgeLo);
            }
            pushGlyph(eCol, cov >= 0.40 ? EDGE_HEAVY[hChar & 1] : EDGE_LIGHT[hChar % 3], cx, cy + 1);
            continue;
          }

          if (isLevi) {
            const lb = clamp(Math.floor(avgSh * 4.8), 0, 5);
            tileBuckets[lb].push(x0 - 0.25, y0 - 0.25);
            if (cFlag === 3 && caust > 0.14) {
              pushGlyph(th.leviRimHi, hChar & 1 ? ":" : ";", cx, cy + 1);
            } else if (hash3(su, sv, 773) < (avgSh > 0.45 ? 0.72 : 0.42)) {
              pushGlyph(avgSh > 0.58 ? th.leviGlyphMid : th.leviGlyphDim, SHADOW_RAMP[hChar % SHADOW_RAMP.length], cx, cy + 1);
            }
            continue;
          }

          const bucket = clamp(Math.floor(avgSh * 5.99), 0, 5);
          tileBuckets[bucket].push(x0 - 0.25, y0 - 0.25);

          let chStr, gCol;
          if (cFlag === 4) {
            chStr = "o"; gCol = "#06101C";
          } else if (cFlag === 3) {
            chStr = caust > 0.35 ? "#" : (hChar & 1 ? "=" : "~");
            gCol = th.ridgeCol;
          } else if (cFlag === 6) {
            chStr = avgSh < 0.24 ? SHADOW_RAMP[hChar % 5] : (hChar % 3 === 0 ? "=" : "-");
            gCol = avgSh < 0.24 ? th.whaleSkinLo : th.bellyGlyph;
          } else if (cFlag === 2) {
            chStr = FIN_GLYPHS[clamp(Math.floor(avgSh * FIN_GLYPHS.length), 0, FIN_GLYPHS.length - 1)];
            const fAcc = wh.layer === 2 ? this._pickAccentColor(su, sv, wh.id + 23, tick, 0.72 * ar) : null;
            gCol = fAcc || (avgSh > 0.42 ? th.whaleSkinMid : th.whaleSkinLo);
          } else if (avgSh < 0.42) {
            chStr = SHADOW_RAMP[clamp(Math.floor((avgSh / 0.42) * SHADOW_RAMP.length), 0, SHADOW_RAMP.length - 1)];
            gCol = avgSh < 0.24 ? th.whaleEdgeLo : th.whaleSkinLo;
          } else {
            const mapped = Math.pow(clamp((avgSh - 0.18) / 0.82, 0, 1), 1.32);
            const jitter = (hChar % 3) - 1;
            const rIdx = clamp(Math.floor(mapped * SKIN_RAMP.length) + jitter, 0, SKIN_RAMP.length - 1);
            chStr = SKIN_RAMP[rIdx];
            const cAcc = wh.layer === 2 ? this._pickAccentColor(su, sv, wh.id + 31, tick, (0.72 + caust * 0.48) * ar) : null;
            gCol = cAcc || (avgSh > 0.70 ? th.whaleSkinHi : th.whaleSkinMid);
          }
          pushGlyph(gCol, chStr, cx, cy + 1);
        }
      }

      ctx.save();
      ctx.globalAlpha = wh.opacity;
      const cellPal = isLevi ? th.leviCells : th.whaleCells;
      const tw = cw + 0.5, tHeight = ch + 0.5;
      for (let b = 0; b < 6; b++) {
        const arr = tileBuckets[b];
        if (!arr.length) continue;
        ctx.fillStyle = cellPal[b];
        for (let i = 0; i < arr.length; i += 2) {
          ctx.fillRect(arr[i], arr[i + 1], tw, tHeight);
        }
      }
      for (let gi = 0; gi < gCols.length; gi++) {
        const arr = gLists[gi];
        if (!arr.length) continue;
        ctx.fillStyle = gCols[gi];
        for (let i = 0; i < arr.length; i += 3) {
          ctx.fillText(arr[i], arr[i + 1], arr[i + 2]);
        }
      }
      ctx.restore();
    }

    // 绘制顶部活海面波纹与 10 道动态演化水下光柱（柔光光束于 480×270 低分缓冲合图单次 lighter 叠加，0 每帧渐变创建，海面活码字符保持原全清分辨率！）
    _drawDynamicLightAndSurface(ctx) {
      if (!this.opts.showRays) return;
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, t = this.time;

      const levi = this.whales[0];
      const leviActive = levi && levi.cooldown <= 0 && levi.maxX > 0 && levi.minX < W;
      const cache = this._rayCache;

      const drawRaysTo = (rctx) => {
        for (let i = 0; i < cache.length; i++) {
          const rc = cache[i];
          let cutFactor = 1.0;
          if (leviActive) {
            const midRayX = (rc.topX + rc.botX) * 0.5;
            if (midRayX > levi.minX + W * 0.08 && midRayX < levi.maxX - W * 0.08) cutFactor = 0.44;
          }
          const grad = cutFactor < 0.9 ? this._rayGradCut : this._rayGradFull;
          if (!grad) continue;
          const aTop = 0.145 * rc.env * rc.flick * (0.65 + 0.35 * cutFactor);
          const topYLoc = -4 / rc.len;

          rctx.save();
          rctx.transform(1, 0, rc.botX - rc.topX, rc.len, rc.topX, 0);
          rctx.globalAlpha = aTop;
          rctx.fillStyle = grad;
          rctx.beginPath();
          rctx.moveTo(-rc.wt * 0.5, topYLoc);
          rctx.lineTo(rc.wt * 0.5, topYLoc);
          rctx.lineTo(rc.wb * 0.5, 1);
          rctx.lineTo(-rc.wb * 0.5, 1);
          rctx.closePath();
          rctx.fill();

          if (rc.split && rc.env > 0.28) {
            const shift = Math.sin(t * 1.85 + rc.phase) * rc.wt * 0.62;
            const locBotX = (rc.botX - rc.topX) * 0.12 + shift * 2.5;
            rctx.beginPath();
            rctx.moveTo(shift - rc.wt * 0.14, topYLoc);
            rctx.lineTo(shift + rc.wt * 0.14, topYLoc);
            rctx.lineTo(locBotX + rc.wb * 0.15, 0.88);
            rctx.lineTo(locBotX - rc.wb * 0.15, 0.88);
            rctx.closePath();
            rctx.fill();
          }
          rctx.restore();
        }
        if (this._surfGlowCanvas) {
          rctx.globalAlpha = 1;
          rctx.drawImage(this._surfGlowCanvas, 0, 0, W, H * 0.18);
        }
      };

      if (this._rayBuf && this._rayBufCtx) {
        const rb = this._rayBuf, rctx = this._rayBufCtx;
        rctx.setTransform(1, 0, 0, 1, 0, 0);
        rctx.globalCompositeOperation = "source-over";
        rctx.clearRect(0, 0, rb.width, rb.height);
        rctx.setTransform(rb.width / W, 0, 0, rb.height / H, 0, 0);
        rctx.globalCompositeOperation = "lighter";
        drawRaysTo(rctx);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 1;
        ctx.drawImage(rb, 0, 0, W, H);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        drawRaysTo(ctx);
        ctx.restore();
      }

      const surfRows = Math.max(4, Math.round(this.rows * 0.13));
      const invSurfH = 1 / (surfRows * ch);
      const sLut = this._surfLUT;
      let sFill = "";
      for (let r = 0; r < surfRows; r++) {
        const py = r * ch + ch * 0.5;
        const vFade = Math.pow(1 - r / surfRows, 1.75);
        for (let col = 0; col < this.cols; col++) {
          const px = col * cw + cw * 0.5;
          const waveY = Math.sin(px * 0.0085 - t * 1.15) * ch * 1.2 + Math.cos(px * 0.017 + t * 0.85) * ch * 0.7;
          const localR = (py + waveY) * invSurfH;
          if (localR < 0 || localR > 1) continue;
          const wv = Math.sin(px * 0.019 - t * 1.55 + localR * 4.2) * Math.cos(px * 0.031 + t * 1.25 - localR * 2.8);
          if (wv < 0.34) continue;
          const a = clamp((wv - 0.34) * vFade * 0.86, 0.05, 0.56);
          const colStr = sLut[clamp(Math.round(a * 63), 0, 63)];
          if (sFill !== colStr) { ctx.fillStyle = colStr; sFill = colStr; }
          ctx.fillText(wv > 0.74 ? "~" : (wv > 0.52 ? ":" : (hash3(col, r, 51) > 0.5 ? "." : "'")), px, py);
        }
      }
    }

    _renderScene(ctx) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      if (this._spritesDirty) this._rebuildThemeAssets();
      if (this._bgDirty) this._rebuildBgCaches();
      this._prepareRayCache();

      const breath = 0.5 + 0.5 * Math.sin(this.time * 0.5);
      if (this._bgBakedCanvas && this._bgBakedCtx && this._bgCanvasLo && this._bgCanvasHi) {
        const bStep = Math.round(breath * 24);
        if (this._bgBakedStep !== bStep) {
          const bk = this._bgBakedCtx;
          const bw = this._bgBakedCanvas.width, bh = this._bgBakedCanvas.height;
          bk.globalAlpha = 1;
          bk.drawImage(this._bgCanvasLo, 0, 0, bw, bh);
          if (bStep > 0) {
            bk.globalAlpha = bStep / 24;
            bk.drawImage(this._bgCanvasHi, 0, 0, bw, bh);
            bk.globalAlpha = 1;
          }
          this._bgBakedStep = bStep;
        }
        if (ctx === this._bufCtx) {
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.imageSmoothingEnabled = true;
          ctx.globalAlpha = 1;
          ctx.drawImage(this._bgBakedCanvas, 0, 0);
          ctx.restore();
        } else {
          ctx.globalAlpha = 1;
          ctx.drawImage(this._bgBakedCanvas, 0, 0, W, H);
        }
      } else if (this._bgCanvasLo && this._bgCanvasHi) {
        ctx.globalAlpha = 1;
        ctx.drawImage(this._bgCanvasLo, 0, 0, W, H);
        if (breath > 0.004) {
          ctx.globalAlpha = breath;
          ctx.drawImage(this._bgCanvasHi, 0, 0, W, H);
          ctx.globalAlpha = 1;
        }
      } else {
        ctx.fillStyle = th.bgStop100; ctx.fillRect(0, 0, W, H);
      }

      ctx.font = `600 ${Math.round(cw * 1.14)}px Consolas, "Cascadia Mono", "SF Mono", monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      this._drawDynamicLightAndSurface(ctx);

      for (const w of this.whales) if (w.layer === 1) this._drawWhale(ctx, w);
      for (const w of this.whales) if (w.layer === 0) this._drawWhale(ctx, w);

      const cols = this.cols, rows = this.rows, wLut = this._wakeLUT;
      const en = this.energy, rMaxArr = this.energyRowMax;
      const wTick = Math.floor(this.time * 2.2);
      for (let r = 0; r < rows; r++) {
        if (rMaxArr[r] < 0.11) continue;
        const rowOff = r * cols;
        const py = r * ch + ch * 0.5 + 1;
        for (let col = 0; col < cols; col++) {
          const e = en[rowOff + col];
          if (e < 0.11) continue;
          const a = Math.min(0.58, (e - 0.11) * 0.85);
          const wAcc = e > 0.36 ? this._pickAccentColor(col, r, 79, wTick, 0.62 * ar) : null;
          if (wAcc) {
            ctx.globalAlpha = a; ctx.fillStyle = wAcc;
            ctx.fillText(e > 0.46 ? ":" : ".", col * cw + cw * 0.5, py);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = wLut[clamp(Math.round(a * 63), 0, 63)];
            ctx.fillText(e > 0.46 ? ":" : (e > 0.24 ? "." : "'"), col * cw + cw * 0.5, py);
          }
        }
      }

      const fTick = Math.floor(this.time * 3.0);
      for (const f of this.fish) {
        if (f.respawn > 0) continue;
        const ca = this._causticAt(f.x, f.y);
        const fAcc = this._pickAccentColor(Math.floor(f.x / cw), Math.floor(f.y / ch), f.seed + 5, fTick, (0.40 + f.alarm * 0.45) * ar);
        ctx.fillStyle = f.alarm > 0.42 ? th.ridgeCol : (fAcc || th.fishCol);
        const baseA = clamp(0.56 + ca * 0.36 + f.alarm * 0.32 + 0.14 * Math.sin(f.phase), 0.44, 0.98);
        ctx.globalAlpha = baseA;
        const right = f.vx >= 0;
        const headCh = f.alarm > 0.40 ? (right ? ">" : "<") : (f.seed % 2 === 0 ? (right ? ">" : "<") : "·");
        const tailCh = Math.sin(f.phase) > 0 ? "-" : "'";
        ctx.fillText(headCh, f.x, f.y);
        ctx.globalAlpha = baseA * 0.62;
        ctx.fillText(tailCh, f.x - (right ? cw * 0.68 : -cw * 0.68), f.y);
      }
      ctx.globalAlpha = 1;

      for (const w of this.whales) if (w.layer === 2) this._drawWhale(ctx, w);

      const bLut = this._bubbleLUT;
      let bFill = "";
      for (const s of this.snow) {
        const ca = this._causticAt(s.x, s.y);
        const a = clamp(0.14 + ca * 0.56 + 0.08 * Math.sin(this.time * 1.5 + s.phase), 0.10, 0.76);
        const colStr = bLut[clamp(Math.round(a * 63), 0, 63)];
        if (bFill !== colStr) { ctx.fillStyle = colStr; bFill = colStr; }
        ctx.fillText(ca > 0.45 ? "*" : (s.seed & 1 ? "." : "'"), s.x, s.y);
      }
      for (const b of this.bubbles) {
        const ca = this._causticAt(b.x, b.y);
        const a = clamp(0.26 + ca * 0.42 + 0.24 * (0.5 + 0.5 * Math.sin(this.time * 1.8 + b.phase)), 0.20, 0.88);
        const colStr = bLut[clamp(Math.round(a * 63), 0, 63)];
        if (bFill !== colStr) { ctx.fillStyle = colStr; bFill = colStr; }
        ctx.fillText(b.big ? "o" : "°", b.x, b.y);
      }
    }

    // 模拟图片转发重压缩后的「电子包浆」微失真：轻微色阶卡顿、9x9 辨识色块与 4:2:0 色度微漂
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
      if (!this._patinaCopy || this._patinaCopy.length !== d.length) this._patinaCopy = new Uint8ClampedArray(d.length);
      const copy = this._patinaCopy;
      copy.set(d);
      const kClamp = clamp(k, 0.10, 1.60);
      const step = Math.round(15 + kClamp * 10);
      const invStep = 1 / step;
      const driftMix = clamp(0.14 + kClamp * 0.10, 0.12, 0.30);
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

    _syncBufSize() {
      if (!this._bufCanvas || !this._bufCtx || !this.width || !this.height) return;
      const W = this.width, H = this.height;
      const uBlur = clamp(this.opts.blurLevel != null ? this.opts.blurLevel : 1.0, 0.10, 1.60);
      // 对标 12 黄金标准：常规柔焦档采用精确 0.50x (960×540 -> 整 2x 放大至 1080p) 无分数摩尔纹；极低模糊自动升分至 0.72x 保锐利！
      const bufScale = (uBlur < 0.45) ? 0.72 : 0.50;
      const bw = Math.max(220, Math.round(W * bufScale));
      const bh = Math.max(140, Math.round(H * bufScale));
      if (this._bufCanvas.width !== bw || this._bufCanvas.height !== bh) {
        this._bufCanvas.width = bw;
        this._bufCanvas.height = bh;
        this._bgDirty = true;
      }
      this._bufCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
    }

    render() {
      const ctx = this.ctx, W = this.width, H = this.height, th = this.theme;
      if (!this.opts.copyBlur || !this._bufCtx || !this._bufCanvas) { this._renderScene(ctx); return; }
      const uBlur = clamp(this.opts.blurLevel != null ? this.opts.blurLevel : 1.0, 0.10, 1.60);
      const k = this._mapBlurLevel(uBlur);
      const baseHi = Math.max(1.25, BLUR_OLD_CENTER);
      const extraBlur = k > baseHi ? clamp((k - baseHi) / Math.max(0.35, BLUR_K_MAX - baseHi), 0, 1) : 0;
      const isLight = Boolean(th && th.isLight);
      const bw = this._bufCanvas.width, bh = this._bufCanvas.height;

      this._bufCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      this._renderScene(this._bufCtx);
      if (this._blurCtx) {
        this._blurCtx.imageSmoothingEnabled = true;
        this._blurCtx.drawImage(this._bufCanvas, 0, 0, this._blurCanvas.width, this._blurCanvas.height);
      }
      if (this._blur2Ctx) {
        this._blur2Ctx.imageSmoothingEnabled = true;
        this._blur2Ctx.drawImage(this._blurCanvas, 0, 0, this._blur2Canvas.width, this._blur2Canvas.height);
      }
      if (this._blur3Ctx && this._blur2Canvas) {
        this._blur3Ctx.imageSmoothingEnabled = true;
        this._blur3Ctx.drawImage(this._blur2Canvas, 0, 0, this._blur3Canvas.width, this._blur3Canvas.height);
      }
      let hasPatina = this._hasPatina;
      if (this._patinaDirty) {
        hasPatina = this._buildPatinaFrame(k, isLight);
        this._hasPatina = hasPatina;
        this._patinaDirty = false;
      }

      let sharpA = clamp(1.0 - Math.max(0, k - 0.68) * 0.96, 0.10, 1.0);
      const a1 = clamp((k - 0.05) * 0.92, 0.10, 0.92);
      let mix2 = clamp((k - 0.24) * 0.96, 0, 0.86);
      let mix3 = clamp((k - 0.60) * 0.90, 0, 0.80);
      if (extraBlur > 0.001) {
        sharpA = sharpA * (1 - extraBlur) + 0.04 * extraBlur;
        mix2 = mix2 + extraBlur * (0.94 - mix2);
        mix3 = mix3 + extraBlur * (0.92 - mix3);
      }

      if (this._blurMixCtx && this._blurMixCanvas) {
        const mctx = this._blurMixCtx;
        const blW = this._blurMixCanvas.width, blH = this._blurMixCanvas.height;
        mctx.save();
        mctx.globalCompositeOperation = "source-over";
        mctx.clearRect(0, 0, blW, blH);
        mctx.imageSmoothingEnabled = true;
        if (this._blurCanvas) {
          mctx.globalAlpha = a1;
          mctx.drawImage(this._blurCanvas, 0, 0, blW, blH);
        }
        if (hasPatina) {
          mctx.imageSmoothingEnabled = true;
          mctx.globalAlpha = clamp(0.10 + Math.min(k, 1.60) * 0.10, 0.08, 0.26) * (isLight ? 0.72 : 1.0) * (1 - extraBlur * 0.65);
          mctx.drawImage(this._patinaCanvas, 0, 0, blW, blH);
        }
        if (this._blur2Canvas && mix2 > 0.01) {
          mctx.globalAlpha = mix2;
          mctx.drawImage(this._blur2Canvas, 0, 0, blW, blH);
        }
        if (this._blur3Canvas && mix3 > 0.01) {
          mctx.globalAlpha = mix3;
          mctx.drawImage(this._blur3Canvas, 0, 0, blW, blH);
          if (k > 0.90) {
            const off = (Math.min(k, 1.60) - 0.85) * 10 * (blW / W);
            const pad = Math.ceil(off) + 1;
            mctx.globalAlpha = mix3 * 0.42;
            mctx.drawImage(this._blur3Canvas, off - pad, off * 0.5 - pad, blW + pad * 2, blH + pad * 2);
            mctx.drawImage(this._blur3Canvas, -off - pad, -off * 0.5 - pad, blW + pad * 2, blH + pad * 2);
          }
          if (extraBlur > 0.001) {
            const eOff = extraBlur * 10 * (blW / W);
            const ePad = Math.ceil(eOff) + 1;
            mctx.globalAlpha = clamp(0.38 + extraBlur * 0.44, 0.28, 0.82);
            mctx.drawImage(this._blur3Canvas, eOff - ePad, -eOff * 0.65 - ePad, blW + ePad * 2, blH + ePad * 2);
            mctx.drawImage(this._blur3Canvas, -eOff - ePad, eOff * 0.65 - ePad, blW + ePad * 2, blH + ePad * 2);
          }
        }
        mctx.restore();
      }

      if (!isLight) {
        const crushKey = `${this.opts.theme}|${k.toFixed(3)}`;
        if (this._crushDirty || this._crushCacheKey !== crushKey) {
          this._rebuildCrushCache(k);
          this._crushCacheKey = crushKey;
        }
      }

      // 对标 13 黄金标准：在 _bufCanvas 上原地合成（省去整帧拷贝与多余 lighter 通道，总光能 100% 守恒！）
      const bctx = this._bufCtx;
      bctx.save();
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.imageSmoothingEnabled = true;
      bctx.globalCompositeOperation = "source-over";
      if (sharpA < 0.999) {
        bctx.globalAlpha = 1 - sharpA;
        bctx.fillStyle = th.bgStop100;
        bctx.fillRect(0, 0, bw, bh);
      }
      if (this._blurMixCanvas) {
        bctx.globalAlpha = 1;
        bctx.drawImage(this._blurMixCanvas, 0, 0, bw, bh);
      }
      if (!isLight) {
        const kGlow = Math.min(k, 1.30);
        const glowTotal = 0.36 + 0.14 * kGlow;
        bctx.globalCompositeOperation = "lighter";
        if (extraBlur > 0.001 && this._blur2Canvas) {
          bctx.globalAlpha = glowTotal * (1 - extraBlur * 0.72);
          if (this._blurCanvas) bctx.drawImage(this._blurCanvas, 0, 0, bw, bh);
          bctx.globalAlpha = glowTotal * (extraBlur * 0.72);
          bctx.drawImage(this._blur2Canvas, 0, 0, bw, bh);
        } else if (this._blurCanvas) {
          bctx.globalAlpha = glowTotal;
          bctx.drawImage(this._blurCanvas, 0, 0, bw, bh);
        }
        if (this._crushCanvas) {
          bctx.globalCompositeOperation = "multiply";
          bctx.globalAlpha = 1;
          bctx.drawImage(this._crushCanvas, 0, 0, bw, bh);
        }
      }
      bctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this._bufCanvas, 0, 0, W, H);
      if (this._grainPattern) { ctx.fillStyle = this._grainPattern; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }

    _renderIfPaused() { if (this.paused && !this.disposed && this.whales.length) this.render(); }
    _loop = (ts) => {
      if (this.disposed || this.paused) { this.rafId = 0; return; }
      const fps = this.opts.targetFps || 60;
      if (fps > 0 && fps < 144 && this.lastRenderTs && (ts - this.lastRenderTs) < (1000 / fps - 1.5)) { this.rafId = requestAnimationFrame(this._loop); return; }
      this.lastRenderTs = ts;
      const rawDt = this.lastTs ? (ts - this.lastTs) / 1000 : (1 / 60); this.lastTs = ts;
      const dt = clamp(rawDt > 0 ? rawDt : (1 / 60), 0.001, 0.05);
      try { this.time += dt; this._stepWorld(dt); this.render(); }
      catch (err) { if (typeof console !== "undefined" && console.error) console.error("[AsciiWhaleDeep]", err); }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop); else this.rafId = 0;
    };
    step(dt) { const s = clamp(dt || (1 / 60), 0.001, 0.05); this.time += s; this._stepWorld(s); }
    start() { if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") { this.lastTs = 0; this.lastRenderTs = 0; this.rafId = requestAnimationFrame(this._loop); } }
    setPaused(f) { const n = Boolean(f); if (this.paused === n) return this.paused; this.paused = n; if (n) { if (this.rafId && typeof cancelAnimationFrame !== "undefined") { cancelAnimationFrame(this.rafId); this.rafId = 0; } } else { this.lastTs = 0; this.lastRenderTs = 0; this.start(); } return this.paused; }
    setTheme(n) { if (THEMES[n]) { this.opts.theme = n; this.theme = THEMES[n]; this._spritesDirty = true; this._bgDirty = true; this._crushDirty = true; this._patinaDirty = true; this._renderIfPaused(); } }
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 74), 1, 99);
      if (this.opts.seed === next && this.whales.length) return;
      this.opts.seed = next;
      this.time = 0;
      this._initWorld();
      this._patinaDirty = true;
      this._renderIfPaused();
    }
    setSpeedScale(v) { this.opts.speedScale = clamp(Number(v) || 1, 0.3, 2.0); }
    setShowRays(f) { this.opts.showRays = Boolean(f); this._patinaDirty = true; this._renderIfPaused(); }
    setBubbleCount(v) { this.opts.bubbleCount = clamp(Math.round(Number(v) || 68), 8, 160); this.bubbles = []; for (let i = 0; i < this.opts.bubbleCount; i++) this.bubbles.push({ x: rand(0, this.width), y: rand(0, this.height), vy: rand(18, 48), phase: rand(0, 6.28), big: Math.random() < 0.22 }); this._renderIfPaused(); }
    setAccentRate(v) { const n = Number(v); this.opts.accentRate = clamp(Number.isFinite(n) ? n : 1.0, 0, 2.5); this._renderIfPaused(); }
    setPointerEnabled(f) { this.opts.pointer = Boolean(f); if (!f) this.pointer.active = false; }
    setCopyBlur(f) { const _n = Boolean(f), _chg = this.opts.copyBlur !== _n; this.opts.copyBlur = _n; if (_chg && this.width && this.height) { const _d = _n ? 1 : Math.min(2, this.opts.dpr || 1); const _tw = Math.round(this.width * _d), _th = Math.round(this.height * _d); if (this.canvas.width !== _tw || this.canvas.height !== _th) { this.canvas.width = _tw; this.canvas.height = _th; this.ctx.setTransform(_d, 0, 0, _d, 0, 0); } } this._patinaDirty = true; this._renderIfPaused(); }
    setBlurLevel(v) { const n = Number(v); this.opts.blurLevel = clamp(Number.isFinite(n) ? n : 1.0, 0.10, 1.60); this._syncBufSize(); this._crushDirty = true; this._patinaDirty = true; this._renderIfPaused(); }
    setBlockScale(v) { const n = Number(v); this.opts.blockScale = clamp(Number.isFinite(n) ? n : 1.0, 0.50, 1.50); this.resize(); }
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
      window.addEventListener("pointermove", this._onMove); window.addEventListener("mousemove", this._onMove);
      window.addEventListener("pointerleave", this._onLeave); window.addEventListener("resize", this._onResize);
    }
    destroy() {
      this.disposed = true;
      if (this.rafId && typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(this.rafId);
      if (typeof window !== "undefined" && this._onMove) {
        window.removeEventListener("pointermove", this._onMove); window.removeEventListener("mousemove", this._onMove);
        window.removeEventListener("pointerleave", this._onLeave); window.removeEventListener("resize", this._onResize);
      }
    }
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiWhaleDeepEngine, THEMES };
  globalScope.AsciiWhaleDeepEngine = AsciiWhaleDeepEngine;
})(typeof window !== "undefined" ? window : globalThis);
