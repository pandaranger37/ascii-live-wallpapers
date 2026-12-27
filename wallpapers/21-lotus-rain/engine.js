/**
 * ASCII Misty Rain & Blooming Lotus Pond Engine v1.5 — 21 · 江南烟雨荷塘、繁丛高低错落与柔瓣波影
 * ---------------------------------------------------------------------------
 * 100% Original pure Canvas 2D ASCII meditative Chinese rain-lotus pond (zero humans, zero insects, zero fish, zero deps):
 * - Direct visual fidelity to Jiangnan misty rain-lotus photography:
 *   1) Organic clumped lotus-grove ecology (~74% dense lush clusters of 11–18+ layered overlapping leaves cradling
 *      2–4 multi-petal lotuses & pointed buds, plus ~26% airy minimalist seeds) with dramatic hill-like height relief
 *      (tall hero blooms & stems soaring naturally to 0.19H–0.35H, zero artificial horizontal ceiling);
 *   2) Broad multi-pool sky-light & shore-canopy mirror reflections across open water bays, paired with ripple-broken
 *      horizontal-sliced water reflections for every lush grove, lotus blossom, stem, distant flora & wet Taihu rock;
 *   3) Sculpted natural wet-petal multi-layer lotus blossoms (7 outer + 4 inner pointed almond petals with petal-seam
 *      shading, blush tips & warm-apricot hearts, completely free of harsh LED halo glare) plus slender pointed buds;
 *   4) Depth-receding distant misty pond clusters placed in open distant bays (0.20H–0.41H) avoiding hero peaks & rock;
 *   5) Overlapping leaf-on-leaf ambient shadows & subtle foliage shade variation so dense clusters stay crisp & 3D;
 *   6) Smooth screen-space elliptical concentric rain ripples, weeping corner boughs & organic wet Taihu rock across 99 seeds.
 * - Three Curated Atmospheres:
 *   1) misty_jade    (青黛烟雨 — deep mossy-jade rain pond, dewy blush-pink & ivory lotuses, broad silvery reflections)
 *   2) obsidian_lily (玄墨白莲 — glossy mirror-black ink pond, jade-shaded ivory water lilies & crisp silver ripples)
 *   3) fog_blossom   (雾岚粉荷 — pale celadon-silver misty Jiangnan fog, wet dark rock, ink-wash reflections & clustered lotuses)
 */

(function (globalScope) {
  "use strict";

  const SKIN_RAMP = ":;t%SX8#@";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const ROCK_GLYPHS = [":", ";", "%", "#", "8", "t"];
  const REFL_GLYPHS = ["~", "=", "-", ":", ";", "."];

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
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
  function mixRgb(a, b, t) {
    const k = clamp(t, 0, 1);
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }
  function rgbCss(c, a) {
    return a == null || a >= 0.995
      ? `rgb(${c[0]},${c[1]},${c[2]})`
      : `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(3)})`;
  }
  function rand(lo, hi) { return lo + Math.random() * (hi - lo); }

  // 评估单枚尖瓣杏仁形莲瓣的精确几何位置（d <= 1 在瓣内，u 为瓣根0→瓣尖1，side 为横向 -1..1）
  function evalPetal(dx, dy, ang, len, wid) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const lx = dx * ca - dy * sa;
    const ly = dx * sa + dy * ca;
    if (lx < -0.06 || lx > len * 1.10) return null;
    const u = clamp(lx / len, 0, 1);
    const halfW = wid * Math.sin(Math.pow(u, 0.74) * Math.PI) * (1.0 - 0.14 * u);
    if (halfW < 0.014) return null;
    const side = ly / halfW;
    const d = Math.abs(side);
    if (d > 1.20) return null;
    return { d, u, side };
  }

  // 共享 Shelf-Packed 纹理图集分配器（First-Fit Decreasing Height，槽间 2px 透明留白防插值溢色，复用单张 <canvas>）
  class SpriteShelfAtlas {
    constructor(makeCanvas, baseWidth, pad) {
      this._makeCanvas = makeCanvas;
      this.baseWidth = baseWidth || 1024;
      this.pad = pad == null ? 2 : pad;
      this.canvas = null;
      this.ctx = null;
      this._pending = [];
      this.isBatching = false;
    }

    beginBatch() {
      this._pending.length = 0;
      this.isBatching = true;
    }

    alloc(sw, sh, paintFn, insetY) {
      const iy = insetY || 0;
      const allocW = Math.max(1, Math.ceil(sw));
      const allocH = Math.max(1, Math.ceil(sh + iy * 2));
      const slot = {
        canvas: null,
        ctx: null,
        sx: 0,
        sy: 0,
        sw: allocW,
        sh: Math.max(1, allocH - iy * 2),
        _ax: 0,
        _ay: 0,
        _aw: allocW,
        _ah: allocH,
        _iy: iy,
      };
      this._pending.push({ slot, paintFn });
      return slot;
    }

    _packLayout(items, targetW) {
      const pad = this.pad;
      const shelves = [];
      let curY = pad;
      for (let i = 0; i < items.length; i++) {
        const sl = items[i].slot;
        const aw = sl._aw, ah = sl._ah;
        let placed = false;
        for (let s = 0; s < shelves.length; s++) {
          const sh = shelves[s];
          if (ah <= sh.h && sh.x + aw + pad <= targetW) {
            sl._ax = sh.x;
            sl._ay = sh.y;
            sh.x += aw + pad;
            placed = true;
            break;
          }
        }
        if (!placed) {
          sl._ax = pad;
          sl._ay = curY;
          shelves.push({ y: curY, h: ah, x: pad + aw + pad });
          curY += ah + pad;
        }
      }
      return curY;
    }

    endBatch() {
      this.isBatching = false;
      const items = this._pending;
      if (!items.length) {
        if (this.ctx && this.canvas) {
          this.ctx.setTransform(1, 0, 0, 1, 0, 0);
          this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        return;
      }

      const pad = this.pad;
      const sorted = items.slice().sort((a, b) => (b.slot._ah - a.slot._ah) || (b.slot._aw - a.slot._aw));
      let maxItemW = 64;
      for (let i = 0; i < sorted.length; i++) {
        const wNeed = sorted[i].slot._aw + pad * 2;
        if (wNeed > maxItemW) maxItemW = wNeed;
      }

      let atlasW = Math.max(this.baseWidth, Math.ceil(maxItemW / 64) * 64);
      let rawH = this._packLayout(sorted, atlasW);
      if (rawH > 2048 && atlasW < 2048) {
        atlasW = 2048;
        rawH = this._packLayout(sorted, atlasW);
      }
      if (rawH > 4096 && atlasW < 4096) {
        atlasW = 4096;
        rawH = this._packLayout(sorted, atlasW);
      }
      const atlasH = Math.max(64, Math.ceil(rawH / 64) * 64);

      if (!this.canvas) {
        this.canvas = this._makeCanvas(atlasW, atlasH);
        this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
      } else if (this.canvas.width !== atlasW || this.canvas.height !== atlasH) {
        this.canvas.width = atlasW;
        this.canvas.height = atlasH;
        this.ctx = this.canvas.getContext("2d");
      } else if (this.ctx) {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, atlasW, atlasH);
      }

      const ctx = this.ctx;
      const canvas = this.canvas;
      for (let i = 0; i < sorted.length; i++) {
        const sl = sorted[i].slot;
        const paintFn = sorted[i].paintFn;
        sl.canvas = canvas;
        sl.ctx = ctx;
        sl.sx = sl._ax;
        sl.sy = sl._ay + sl._iy;
        if (ctx && paintFn) {
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
          ctx.beginPath();
          ctx.rect(sl._ax, sl._ay, sl._aw, sl._ah);
          ctx.clip();
          ctx.clearRect(sl._ax, sl._ay, sl._aw, sl._ah);
          ctx.translate(sl._ax, sl._ay);
          paintFn(ctx, sl);
          ctx.restore();
        }
      }
      this._pending.length = 0;
    }

    repaintSlot(slot, paintFn) {
      if (!slot || !slot.canvas || !slot.ctx || !paintFn) return;
      const ctx = slot.ctx;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.beginPath();
      ctx.rect(slot._ax, slot._ay, slot._aw, slot._ah);
      ctx.clip();
      ctx.clearRect(slot._ax, slot._ay, slot._aw, slot._ah);
      ctx.translate(slot._ax, slot._ay);
      paintFn(ctx, slot);
      ctx.restore();
    }

    dispose() {
      this._pending.length = 0;
      this.isBatching = false;
      if (this.canvas) {
        this.canvas.width = 0;
        this.canvas.height = 0;
      }
      this.canvas = null;
      this.ctx = null;
    }
  }

  const THEMES = {
    misty_jade: {
      // 青黛烟雨：幽深青黛雨塘 + 宽阔银青烟雨天光倒影 + 湿润卷边翠荷 + 温润绯粉/象牙白莲（绝不过曝刺眼）
      isLightFog: false,
      bgTop: [14, 27, 23],
      bgMid: [20, 38, 31],
      bgBot: [9, 19, 15],
      waterTint: [15, 32, 26],
      mistVeilRGB: "136,170,156",
      skyReflRGB: "164,202,188", skyReflAlpha: 0.28,
      shoreShadowRGB: "5,11,9",
      boughCol: [6, 13, 10], boughEdge: [22, 39, 31],
      rockLo: [10, 16, 14], rockMid: [26, 38, 34], rockHi: [64, 82, 76],
      stemCol: [28, 56, 36], stemHi: [78, 128, 74],
      leafDark: [18, 52, 37], leafMid: [46, 104, 74], leafHi: [102, 166, 120], leafRim: [158, 206, 168],
      padDark: [15, 45, 33], padMid: [42, 92, 65], padHi: [96, 148, 110],
      pinkLo: [106, 44, 68], pinkMid: [184, 102, 132], pinkHi: [222, 182, 196], pinkTip: [166, 62, 96],
      whiteLo: [102, 118, 112], whiteMid: [174, 188, 182], whiteHi: [214, 222, 216], whiteTip: [194, 198, 190],
      heartGold: [208, 166, 68], heartPod: [118, 142, 82],
      rainCol: [176, 206, 194],
      rippleMid: [108, 148, 132], rippleHi: [202, 228, 218],
      dewCol: [224, 242, 236],
      accents: ["#DF8EB0", "#8CDCB6", "#DFC674", "#B8DCE4", "#D8E8E2"],
      crushBase: [-1, 2, 0],
      grid: "rgba(162, 208, 188, 0.010)",
    },
    obsidian_lily: {
      // 玄墨白莲：镜面乌黑墨潭 + 广袤银灰天光倒影 + 深橄榄浮荷立荷 + 温润玉脂金心白睡莲
      isLightFog: false,
      bgTop: [22, 26, 28],
      bgMid: [12, 14, 16],
      bgBot: [5, 6, 7],
      waterTint: [11, 14, 16],
      mistVeilRGB: "148,158,164",
      skyReflRGB: "184,196,202", skyReflAlpha: 0.25,
      shoreShadowRGB: "2,3,4",
      boughCol: [4, 5, 6], boughEdge: [18, 20, 22],
      rockLo: [8, 9, 10], rockMid: [24, 26, 28], rockHi: [64, 68, 72],
      stemCol: [26, 42, 27], stemHi: [70, 102, 60],
      leafDark: [19, 40, 27], leafMid: [50, 86, 55], leafHi: [102, 144, 98], leafRim: [152, 184, 144],
      padDark: [17, 36, 25], padMid: [45, 78, 52], padHi: [92, 130, 88],
      pinkLo: [116, 78, 86], pinkMid: [186, 152, 154], pinkHi: [218, 204, 202], pinkTip: [164, 108, 118],
      whiteLo: [98, 108, 106], whiteMid: [170, 178, 174], whiteHi: [212, 218, 212], whiteTip: [190, 194, 188],
      heartGold: [208, 166, 66], heartPod: [116, 134, 78],
      rainCol: [190, 200, 206],
      rippleMid: [112, 122, 128], rippleHi: [214, 224, 230],
      dewCol: [228, 238, 242],
      accents: ["#DFC878", "#AAD6BA", "#C2D4E4", "#DCAAB8", "#DCE2E6"],
      crushBase: [0, 0, 1],
      grid: "rgba(202, 210, 214, 0.010)",
    },
    fog_blossom: {
      // 雾岚粉荷：江南空濛烟雾灰塘 + 贴水湿黑湖石 + 温润国画水墨倒影 + 清雅粉白重瓣莲
      isLightFog: true,
      bgTop: [170, 178, 172],
      bgMid: [126, 136, 130],
      bgBot: [68, 78, 74],
      waterTint: [98, 110, 104],
      mistVeilRGB: "208,216,210",
      skyReflRGB: "232,240,234", skyReflAlpha: 0.34,
      shoreShadowRGB: "36,48,42",
      boughCol: [42, 54, 46], boughEdge: [82, 98, 88],
      rockLo: [16, 19, 19], rockMid: [35, 41, 40], rockHi: [78, 88, 84],
      stemCol: [30, 54, 36], stemHi: [70, 106, 74],
      leafDark: [25, 56, 40], leafMid: [55, 102, 76], leafHi: [110, 158, 124], leafRim: [168, 202, 176],
      padDark: [23, 50, 37], padMid: [51, 94, 70], padHi: [102, 144, 114],
      pinkLo: [126, 54, 80], pinkMid: [198, 114, 144], pinkHi: [232, 194, 208], pinkTip: [176, 72, 108],
      whiteLo: [134, 144, 140], whiteMid: [198, 206, 200], whiteHi: [232, 236, 232], whiteTip: [208, 212, 206],
      heartGold: [208, 166, 66], heartPod: [112, 136, 78],
      rainCol: [68, 80, 74],
      rippleMid: [54, 66, 60], rippleHi: [222, 232, 226],
      dewCol: [236, 244, 240],
      accents: ["#E47EA4", "#44906C", "#D6A842", "#DCE6E0", "#324A42"],
      crushBase: [0, 0, 0],
      grid: "rgba(48, 62, 54, 0.012)",
    },
  };

  class AsciiLotusRainEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "misty_jade",
        seed: 26,
        speedScale: 1.20,
        accentRate: 1.24,
        rainIntensity: 1.0,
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

      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 26), 1, 99);
      this.theme = this._resolveTheme(this.opts.theme);
      this.time = 0; this.paused = false; this.disposed = false;
      this.rafId = 0; this.lastTs = 0; this.lastRenderTs = 0;
      this.width = 0; this.height = 0;
      this.cw = 7; this.ch = 9; this.cols = 0; this.rows = 0;
      this.pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, lastTs: 0, lastRippleTs: 0 };

      this.scene = null;
      this.bough = null;
      this.gardenRock = null;
      this.distantLeaves = [];
      this.distantLotuses = [];
      this.pads = [];
      this.standing = [];
      this.lotuses = [];
      this.rain = [];
      this.ripples = [];
      this.drips = [];

      this._bufCanvas = null; this._bufCtx = null;
      this._shimmerCanvasA = null; this._shimmerCtxA = null;
      this._shimmerCanvasB = null; this._shimmerCtxB = null;
      this._shimmerDirty = true;
      this._blurCanvas = null; this._blurCtx = null;
      this._blurMixCanvas = null; this._blurMixCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null;
      this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null;
      this._patinaNoiseCanvas = null; this._patinaNoisePattern = null;
      this._grainCanvas = null; this._grainPattern = null;
      this._waterStaticCanvas = null; this._waterStaticCtx = null;
      this._crushCanvas = null; this._crushCtx = null;
      this._skyPoolSprite = null;
      this._shoreShadowSprite = null;
      this._leafAoSprite = null;
      this._lotusShadowSprite = null;
      this._mistBandSprite = null;
      this._bandSpriteCache = new Map();
      this._staticAtlas = null;
      this._liveAtlas = null;
      this._rockSprite = null;
      this._boughSprites = null;
      this._boughReflSprite = null;
      this._rockReflSprite = null;
      this._themeCss = null;
      this._themeSpritesDirty = true;
      this._staticBgDirty = true;
      this._shimmerDirty = true;
      this._crushDirty = true;
      this._entitySpritesDirty = true;
      this._frameIdx = 0;
      this._bufScaleX = 0.68;
      this._bufScaleY = 0.68;

      this._initBuffers();
      this.resize(this.opts.width, this.opts.height);
      this._buildSeededPond();
      this._bindEvents();
      this.setBrightness(this.opts.brightness);
      this.render();
      if (this.opts.autoStart !== false) this.start();
    }

    _mapBlurLevel(u) {
      const v = clamp(Number.isFinite(u) ? u : 1.0, 0.10, 1.60);
      const sOld = 1.18;
      const kMax = 1.65;
      if (v <= 1.0) return 0.10 + ((v - 0.10) / 0.90) * (sOld - 0.10);
      return sOld + ((v - 1.0) / 0.60) * (kMax - sOld);
    }

    _resolveTheme(name) {
      if (THEMES[name]) return THEMES[name];
      return THEMES.misty_jade;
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
          img.data[i] = 2; img.data[i + 1] = 3; img.data[i + 2] = 3;
          img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 919) * 14);
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = grain;
      }
      const pNoise = this._makeOffscreen(64, 64);
      if (pNoise) {
        const nctx = pNoise.getContext("2d"), img = nctx.createImageData(64, 64);
        for (let i = 0; i < img.data.length; i += 4) {
          const p = i >> 2;
          const x = p & 63, y = p >> 6;
          const h = hash3(x, y, 409);
          const v = h > 0.5 ? 255 : 0;
          img.data[i] = v;
          img.data[i + 1] = v;
          img.data[i + 2] = v;
          img.data[i + 3] = Math.floor(Math.abs(h - 0.5) * 28);
        }
        nctx.putImageData(img, 0, 0);
        this._patinaNoiseCanvas = pNoise;
      }
      this._bufCanvas = this._makeOffscreen(320, 240); this._bufCtx = this._bufCanvas ? this._bufCanvas.getContext("2d") : null;
      this._shimmerCanvasA = this._makeOffscreen(320, 240); this._shimmerCtxA = this._shimmerCanvasA ? this._shimmerCanvasA.getContext("2d") : null;
      this._shimmerCanvasB = this._makeOffscreen(320, 240); this._shimmerCtxB = this._shimmerCanvasB ? this._shimmerCanvasB.getContext("2d") : null;
      this._waterStaticCanvas = this._makeOffscreen(320, 240); this._waterStaticCtx = this._waterStaticCanvas ? this._waterStaticCanvas.getContext("2d") : null;
      this._crushCanvas = this._makeOffscreen(160, 90); this._crushCtx = this._crushCanvas ? this._crushCanvas.getContext("2d") : null;
      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blurMixCanvas = this._makeOffscreen(160, 120); this._blurMixCtx = this._blurMixCanvas ? this._blurMixCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(144, 82); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d") : null;
      this._skyPoolSprite = this._makeOffscreen(128, 128);
      this._shoreShadowSprite = this._makeOffscreen(128, 128);
      this._leafAoSprite = this._makeOffscreen(128, 128);
      this._lotusShadowSprite = this._makeOffscreen(128, 128);
      this._mistBandSprite = this._makeOffscreen(1, 128);
      const makeAtlasCanvas = (w, h) => this._makeOffscreen(w, h);
      this._staticAtlas = new SpriteShelfAtlas(makeAtlasCanvas, 1024, 2);
      this._liveAtlas = new SpriteShelfAtlas(makeAtlasCanvas, 1024, 2);
    }

    _rebuildThemeSprites() {
      this._themeSpritesDirty = false;
      const th = this.theme;
      this._bandSpriteCache.clear();
      const rippleMix = new Array(17);
      for (let i = 0; i <= 16; i++) {
        rippleMix[i] = rgbCss(mixRgb(th.rippleMid, th.rippleHi, i / 16));
      }
      this._themeCss = {
        bgBot: rgbCss(th.bgBot),
        rippleHi: rgbCss(th.rippleHi),
        rippleMid: rgbCss(th.rippleMid),
        dewCol: rgbCss(th.dewCol),
        rainCol: rgbCss(th.rainCol),
        stemCol94: rgbCss(th.stemCol, 0.94),
        stemHi48: rgbCss(th.stemHi, 0.48),
        rippleMix,
      };
      if (this._skyPoolSprite) {
        const c = this._skyPoolSprite.getContext("2d");
        c.clearRect(0, 0, 128, 128);
        const g = c.createRadialGradient(64, 64, 3.2, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.skyReflRGB},1)`);
        g.addColorStop(0.38, `rgba(${th.skyReflRGB},0.68)`);
        g.addColorStop(0.72, `rgba(${th.skyReflRGB},0.25)`);
        g.addColorStop(1, `rgba(${th.skyReflRGB},0)`);
        c.fillStyle = g; c.fillRect(0, 0, 128, 128);
      }
      if (this._shoreShadowSprite) {
        const c = this._shoreShadowSprite.getContext("2d");
        c.clearRect(0, 0, 128, 128);
        const g = c.createRadialGradient(64, 64, 3.84, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.shoreShadowRGB},1)`);
        g.addColorStop(0.55, `rgba(${th.shoreShadowRGB},0.48)`);
        g.addColorStop(1, `rgba(${th.shoreShadowRGB},0)`);
        c.fillStyle = g; c.fillRect(0, 0, 128, 128);
      }
      if (this._leafAoSprite) {
        const c = this._leafAoSprite.getContext("2d");
        c.clearRect(0, 0, 128, 128);
        const g = c.createRadialGradient(64, 64, 7.68, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.shoreShadowRGB},1)`);
        g.addColorStop(0.65, `rgba(${th.shoreShadowRGB},0.50)`);
        g.addColorStop(1, `rgba(${th.shoreShadowRGB},0)`);
        c.fillStyle = g; c.fillRect(0, 0, 128, 128);
      }
      if (this._lotusShadowSprite) {
        const c = this._lotusShadowSprite.getContext("2d");
        c.clearRect(0, 0, 128, 128);
        const g = c.createRadialGradient(64, 64, 6.95, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.shoreShadowRGB},1)`);
        g.addColorStop(1, `rgba(${th.shoreShadowRGB},0)`);
        c.fillStyle = g; c.fillRect(0, 0, 128, 128);
      }
      if (this._mistBandSprite) {
        const c = this._mistBandSprite.getContext("2d");
        c.clearRect(0, 0, 1, 128);
        const g = c.createLinearGradient(0, 0, 0, 128);
        g.addColorStop(0, `rgba(${th.mistVeilRGB},0)`);
        g.addColorStop(0.5, `rgba(${th.mistVeilRGB},1)`);
        g.addColorStop(1, `rgba(${th.mistVeilRGB},0)`);
        c.fillStyle = g; c.fillRect(0, 0, 1, 128);
      }
    }

    _getBandSprite(rgb) {
      const key = (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
      let sp = this._bandSpriteCache.get(key);
      if (sp) return sp;
      if (!this._staticAtlas) return null;
      const c0 = rgbCss(rgb, 0);
      const c1 = rgbCss(rgb, 0.82);
      const c2 = rgbCss(rgb, 1);
      sp = this._staticAtlas.alloc(128, 2, (c) => {
        const g = c.createLinearGradient(0, 0, 128, 0);
        g.addColorStop(0, c0);
        g.addColorStop(0.28, c1);
        g.addColorStop(0.50, c2);
        g.addColorStop(0.72, c1);
        g.addColorStop(1, c0);
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 4);
      }, 1);
      this._bandSpriteCache.set(key, sp);
      return sp;
    }

    _rebuildStaticWaterBg() {
      this._staticBgDirty = false;
      if (!this._waterStaticCanvas || !this._waterStaticCtx) return;
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const sctx = this._waterStaticCtx;
      sctx.save();
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, this._waterStaticCanvas.width, this._waterStaticCanvas.height);
      sctx.setTransform(this._waterStaticCanvas.width / W, 0, 0, this._waterStaticCanvas.height / H, 0, 0);

      const bg = sctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, rgbCss(th.bgTop));
      bg.addColorStop(0.42, rgbCss(th.bgMid));
      bg.addColorStop(1, rgbCss(th.bgBot));
      sctx.fillStyle = bg;
      sctx.fillRect(0, 0, W, H);
      sctx.restore();

      // 另预烘焙上下纵深压暗 + 细网格的透明叠层（叠在 skyPools/shoreShadows 之上！）
      if (!this._waterVignetteGridCanvas) {
        this._waterVignetteGridCanvas = this._makeOffscreen(this._waterStaticCanvas.width, this._waterStaticCanvas.height);
      }
      if (this._waterVignetteGridCanvas) {
        this._waterVignetteGridCanvas.width = this._waterStaticCanvas.width;
        this._waterVignetteGridCanvas.height = this._waterStaticCanvas.height;
        const vctx = this._waterVignetteGridCanvas.getContext("2d");
        vctx.save();
        vctx.setTransform(this._waterVignetteGridCanvas.width / W, 0, 0, this._waterVignetteGridCanvas.height / H, 0, 0);
        const vFade = vctx.createLinearGradient(0, 0, 0, H);
        vFade.addColorStop(0, rgbCss(th.bgTop, th.isLightFog ? 0.18 : 0.42));
        vFade.addColorStop(0.18, rgbCss(th.bgTop, th.isLightFog ? 0.05 : 0.12));
        vFade.addColorStop(0.40, "rgba(0,0,0,0)");
        vFade.addColorStop(0.88, "rgba(0,0,0,0)");
        vFade.addColorStop(1, rgbCss(th.bgBot, th.isLightFog ? 0.14 : 0.18));
        vctx.fillStyle = vFade;
        vctx.fillRect(0, 0, W, H);
        vctx.restore();
      }
    }

    _rebuildCrushCache(k) {
      this._crushDirty = false;
      if (!this._crushCanvas || !this._crushCtx || !this.theme || this.theme.isLightFog) return;
      const cw = this._crushCanvas.width, ch = this._crushCanvas.height;
      const cctx = this._crushCtx;
      const kGlow = Math.min(k, 1.28);
      const glowA = 0.055 + 0.042 * kGlow;
      const totalGain = 1.0 + 0.075 + glowA;
      const cVal = clamp(Math.round(255 * (0.99 - 0.02 * kGlow) / totalGain), 192, 236);
      const mVal = Math.round(cVal * 0.92), eVal = Math.round(cVal * 0.76), cb = this.theme.crushBase || [0, 0, 0];
      const crush = cctx.createRadialGradient(cw * 0.5, ch * 0.50, Math.min(cw, ch) * 0.24, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.86);
      crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
      crush.addColorStop(0.62, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + cb[1], 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
      crush.addColorStop(1, `rgb(${clamp(eVal + cb[0], 0, 255)},${clamp(eVal + cb[1], 0, 255)},${clamp(eVal + cb[2], 0, 255)})`);
      cctx.fillStyle = crush;
      cctx.fillRect(0, 0, cw, ch);
      this._crushKey = `${this.opts.theme}|${k.toFixed(3)}`;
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

      const bw = Math.max(240, Math.round(W * 0.54));
      const bh = Math.max(140, Math.round(H * 0.54));
      this._bufScaleX = bw / W;
      this._bufScaleY = bh / H;
      if (this._bufCanvas && this._bufCtx) {
        this._bufCanvas.width = bw;
        this._bufCanvas.height = bh;
        this._bufCtx.setTransform(this._bufScaleX, 0, 0, this._bufScaleY, 0, 0);
      }
      if (this._shimmerCanvasA) { this._shimmerCanvasA.width = bw; this._shimmerCanvasA.height = bh; }
      if (this._shimmerCanvasB) { this._shimmerCanvasB.width = bw; this._shimmerCanvasB.height = bh; }
      this._shimmerDirty = true;
      if (this._waterStaticCanvas) { this._waterStaticCanvas.width = bw; this._waterStaticCanvas.height = bh; }
      if (this._crushCanvas) { this._crushCanvas.width = Math.max(160, Math.round(W * 0.30)); this._crushCanvas.height = Math.max(90, Math.round(H * 0.30)); }
      const blW = Math.max(96, Math.round(W * 0.28)), blH = Math.max(60, Math.round(H * 0.28));
      if (this._blurCanvas) { this._blurCanvas.width = blW; this._blurCanvas.height = blH; }
      if (this._blurMixCanvas) { this._blurMixCanvas.width = blW; this._blurMixCanvas.height = blH; }
      if (this._blur2Canvas) { this._blur2Canvas.width = Math.max(48, Math.round(W * 0.13)); this._blur2Canvas.height = Math.max(30, Math.round(H * 0.13)); }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.052)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.052)); }
      if (this._patinaCanvas) {
        const mBlk = clamp(Math.round(Math.min(W, H) / 96), 7, 12);
        this._patinaCanvas.width = Math.max(64, Math.round(W / mBlk));
        this._patinaCanvas.height = Math.max(40, Math.round(H / mBlk));
      }
      if (this._grainCanvas && this.ctx.createPattern) this._grainPattern = this.ctx.createPattern(this._grainCanvas, "repeat");
      if (this._patinaNoiseCanvas && this._patinaCtx && this._patinaCtx.createPattern) {
        this._patinaNoisePattern = this._patinaCtx.createPattern(this._patinaNoiseCanvas, "repeat");
      }

      const bs = clamp(this.opts.blockScale != null ? this.opts.blockScale : 1.0, 0.50, 1.50);
      const baseCw = Math.min(W / 86, Math.sqrt(H) * 0.245);
      this.cw = clamp(Math.round(baseCw * bs * 0.93), 3, 15);
      this.ch = Math.round(this.cw * 1.32);
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);

      this._staticBgDirty = true;
      this._crushDirty = true;
      this._entitySpritesDirty = true;

      if (this.scene && (prevW !== W || prevH !== H)) {
        this._buildSeededPond();
      }
      this._renderIfPaused();
    }

    // 根据 1–99 号种子构建自然丰茂的江南烟雨荷塘：
    // ~74% 繁密大荷丛（单主丛 11–18+ 片层叠荷叶簇拥 2–4 朵莲花 + 数支花蕾，高茎自然拔升至 0.20H–0.35H 彻底破除水平压线）
    // + ~26% 清疏雅逸意境态 + 宽阔多区天光水影与留白侧远景透视小荷！
    _buildSeededPond() {
      const W = this.width, H = this.height, ms = Math.min(W, H);
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 421 + 67);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);

      const arch = sd === 1 ? 0 : (sd - 1) % 3;
      const mirrorX = sd > 1 && rng() < 0.45;
      const mapX = (u) => (mirrorX ? (1 - u) : u) * W;

      // 约 74% 种子为繁密大荷丛（含 Seed #1 与绝大部分湿石繁荷），约 26% 保留清疏雅逸态
      const isDense = sd === 1 ? true : (arch === 1 ? rng() < 0.85 : rng() < 0.68);
      const denseModes = ["peak_cluster", "slope_cascade", "twin_peaks", "corner_surge"];
      const clusterMode = !isDense
        ? "airy_poetic"
        : (sd === 1 ? "peak_cluster" : (arch === 1 ? (rng() < 0.66 ? "slope_cascade" : "corner_surge") : denseModes[Math.floor(rng() * denseModes.length)]));

      // 1. 贴合画面上角边缘垂下的暗色烟雨枝叶（先定构图锚点，方便后续光影与荷丛避让）
      this.bough = null;
      if (arch === 0 || (arch === 2 && rng() < 0.70)) {
        const dir = mirrorX ? -1 : 1;
        const ox = mirrorX ? W + 10 : -10;
        const oy = -10;
        const sprays = [];
        const spN = 5 + Math.floor(rng() * 3);
        for (let i = 0; i < spN; i++) {
          const frac = i / Math.max(1, spN - 1);
          const ang = (mirrorX ? Math.PI : 0) + dir * lerp(0.16, 0.66, frac);
          const len = ms * sRand(0.22, 0.42) * (1.04 - frac * 0.26);
          const leaflets = [];
          const lfN = 5 + Math.floor(rng() * 4);
          for (let k = 0; k < lfN; k++) {
            const lf = lerp(0.26, 1.0, k / Math.max(1, lfN - 1));
            leaflets.push({
              t: lf,
              side: (k % 2 === 0 ? 1 : -1) * sRand(10, 24),
              rx: ms * sRand(0.032, 0.058),
              ry: ms * sRand(0.016, 0.030),
              ang: ang + (k % 2 === 0 ? 0.42 : -0.42),
            });
          }
          sprays.push({ ox, oy, ang, len, bend: dir * sRand(0.10, 0.22), phase: sRand(0, 6.28), leaflets });
        }
        this.bough = { sprays, mirrorX };
      }

      // 2. 扎根在池岸与水面的天然非对称湿润太湖暗石（图 3 湿石繁荷构图专属）
      this.gardenRock = null;
      if (arch === 1) {
        const rx = ms * sRand(0.17, 0.23);
        const ry = ms * sRand(0.24, 0.31);
        const ryCenter = H * sRand(0.60, 0.68);
        this.gardenRock = {
          x: mapX(sRand(0.92, 0.98)),
          y: ryCenter,
          waterY: clamp(ryCenter + ry * 0.62, H * 0.74, H * 0.85),
          rx, ry,
          lean: (mirrorX ? 1 : -1) * sRand(0.14, 0.28),
          shoulderShift: sRand(0.25, 0.55),
          jagged: sRand(0.08, 0.14),
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 999)),
        };
      }

      // 3. 设定主体大荷丛中心与留白水湾方向（做到「密处密不透风，疏处留白见水影」！）
      let mainU, mainSpanU, openWaterU;
      if (clusterMode === "peak_cluster") {
        mainU = sd === 1 ? 0.38 : sRand(0.32, 0.52);
        mainSpanU = sRand(0.22, 0.28);
        openWaterU = mainU < 0.5 ? sRand(0.68, 0.84) : sRand(0.16, 0.32);
      } else if (clusterMode === "slope_cascade") {
        mainU = arch === 1 ? sRand(0.62, 0.72) : sRand(0.58, 0.72);
        mainSpanU = sRand(0.24, 0.30);
        openWaterU = sRand(0.18, 0.36);
      } else if (clusterMode === "twin_peaks") {
        mainU = sRand(0.26, 0.38);
        mainSpanU = sRand(0.18, 0.23);
        openWaterU = sRand(0.48, 0.62);
      } else if (clusterMode === "corner_surge") {
        mainU = arch === 1 ? sRand(0.64, 0.75) : sRand(0.62, 0.76);
        mainSpanU = sRand(0.22, 0.28);
        openWaterU = sRand(0.18, 0.38);
      } else {
        // airy_poetic：清疏态也有偏心重心，而非平板均分
        mainU = sRand(0.34, 0.60);
        mainSpanU = sRand(0.26, 0.34);
        openWaterU = mainU < 0.5 ? sRand(0.70, 0.84) : sRand(0.16, 0.30);
      }

      // 4. 宽阔多区烟雨天光倒影 + 岸林暗影（优先照亮留白水湾，与丰茂荷丛形成迷人明暗对比！）
      const skyPools = [];
      skyPools.push({
        x: mapX(openWaterU),
        yCenter: H * sRand(0.42, 0.58),
        wTop: W * sRand(0.26, 0.38),
        wBot: W * sRand(0.40, 0.56),
        ySpan: H * sRand(0.50, 0.66),
        alphaMul: sRand(0.98, 1.20),
        phase: sRand(0, 6.28),
        driftAmp: sRand(14, 26),
        shimmerScale: sRand(1.00, 1.28),
      });

      const secU = clamp(1.0 - openWaterU + sRand(-0.14, 0.14), 0.14, 0.86);
      skyPools.push({
        x: mapX(secU),
        yCenter: H * sRand(0.28, 0.46),
        wTop: W * sRand(0.20, 0.34),
        wBot: W * sRand(0.30, 0.44),
        ySpan: H * sRand(0.36, 0.50),
        alphaMul: sRand(0.60, 0.88),
        phase: sRand(0, 6.28),
        driftAmp: sRand(12, 22),
        shimmerScale: sRand(0.84, 1.12),
      });

      if (sd === 1 || rng() < 0.86) {
        const thirdU = clamp(lerp(openWaterU, 0.50, 0.45) + sRand(-0.10, 0.10), 0.22, 0.78);
        skyPools.push({
          x: mapX(thirdU),
          yCenter: H * sRand(0.68, 0.84),
          wTop: W * sRand(0.32, 0.48),
          wBot: W * sRand(0.44, 0.62),
          ySpan: H * sRand(0.24, 0.36),
          alphaMul: sRand(0.58, 0.86),
          phase: sRand(0, 6.28),
          driftAmp: sRand(16, 28),
          shimmerScale: sRand(0.92, 1.22),
        });
      }

      const shoreShadows = [];
      const shN = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < shN; i++) {
        const edgeSide = i === 0 ? 0.08 : (i === 1 ? 0.92 : sRand(0.22, 0.78));
        shoreShadows.push({
          x: mapX(clamp(edgeSide + sRand(-0.07, 0.07), 0.02, 0.98)),
          yTop: H * sRand(0.0, 0.14),
          yBot: H * sRand(0.42, 0.70),
          w: W * sRand(0.18, 0.30),
          alpha: sRand(0.28, 0.46),
          phase: sRand(0, 6.28),
        });
      }

      // 5. 构建丰茂立荷（standing）、贴水浮荷（pads）与重瓣荷花/尖蕾（lotuses）
      // 彻底废除 0.45H 水平天花板，改用自然山峰/斜坡轮廓包络，实现高低极大落差与十几片紧密叠压荷丛！
      this.pads = [];
      this.standing = [];
      this.lotuses = [];

      const makeDews = (isBig) => {
        const dews = [];
        const dewN = isBig ? (8 + Math.floor(rng() * 6)) : (4 + Math.floor(rng() * 5));
        for (let d = 0; d < dewN; d++) {
          const da = sRand(0, 6.28);
          const dr = Math.sqrt(rng()) * 0.72;
          dews.push({
            lx: Math.cos(da) * dr,
            ly: Math.sin(da) * dr * 0.65 + 0.10,
            big: rng() < 0.34,
            phase: sRand(0, 6.28),
          });
        }
        return dews;
      };

      const rockXClamp = (u) => {
        if (!this.gardenRock) return clamp(u, 0.04, 0.96);
        // 靠太湖石时允许荷叶紧依石脚侧边而不完全埋进石头中心
        return clamp(u, 0.05, 0.85);
      };

      // 山峰/斜坡轮廓高度包络函数：阶梯式自然起伏（1 枝最高突围 0.21–0.30H + 次高承托 + 紧实饱满中低叶团）
      const peakX = mainU + (clusterMode === "slope_cascade" || clusterMode === "corner_surge" ? mainSpanU * 0.34 : sRand(-0.04, 0.04));
      const envelopeTopY = (u, tier, idxFrac) => {
        const dist = Math.abs(u - peakX) / Math.max(0.14, mainSpanU * 1.18);
        const hill = Math.exp(-dist * dist * 1.25);
        if (tier === "tall") {
          // 阶梯错落高挑层：防止 4 片高叶齐平排顶或露出大片裸竿
          const stepDrop = (idxFrac != null ? idxFrac : 0.5) * 0.13;
          return clamp(lerp(0.49, 0.24, hill) + stepDrop + sRand(-0.025, 0.045), 0.21, 0.60);
        }
        if (tier === "mid") {
          // 中层紧实叠叶层：紧密衔接高株茎腰，呈现丰茂抱团立体叶冠（0.36H–0.74H）
          return clamp(lerp(0.68, 0.37, hill) + sRand(-0.04, 0.07), 0.34, 0.76);
        }
        // 前景/低伏厚重衬底叶层（0.62H–0.92H）
        return clamp(lerp(0.85, 0.63, hill * 0.65) + sRand(-0.04, 0.06), 0.60, 0.92);
      };

      const addStandingLeaf = (uRaw, tier, depthLo, depthHi, sizeMul, shadeBias, idxFrac) => {
        const u = rockXClamp(uRaw);
        const baseX = mapX(u);
        const depth = sRand(depthLo, depthHi);
        const topYFrac = envelopeTopY(u, tier, idxFrac);
        const topY = H * topYFrac;
        const isForeground = tier === "low" && depth > 0.84;

        // 合理入水点：收敛过长裸茎，令荷叶丛上下抱团丰盈且不露生硬长黑铁丝
        let waterY;
        if (isForeground) {
          waterY = H * sRand(0.94, 1.04);
        } else if (tier === "tall") {
          waterY = clamp(topY + H * sRand(0.20, 0.30), H * 0.52, H * 0.78);
        } else if (tier === "mid") {
          waterY = clamp(topY + H * sRand(0.14, 0.24), H * 0.60, H * 0.86);
        } else {
          waterY = clamp(topY + H * sRand(0.10, 0.18), H * 0.75, H * 0.97);
        }

        const rxBase = isForeground ? sRand(0.128, 0.178) : (tier === "tall" ? sRand(0.088, 0.130) : sRand(0.084, 0.138));
        const rx = ms * rxBase * lerp(0.70, 1.08, depth) * (sizeMul || 1.0);
        const ry = rx * sRand(0.36, 0.48);
        const leanDir = (u - peakX) * 44;

        this.standing.push({
          baseX, baseY: waterY, waterY,
          topX: clamp(baseX + leanDir * 0.35 + sRand(-22, 22), W * 0.03, W * 0.97),
          topY,
          bend: clamp(leanDir * 0.28 + sRand(-16, 16), -28, 28),
          rx, ry, depth,
          isForeground,
          tier,
          shadeBias: shadeBias != null ? shadeBias : sRand(-0.08, 0.08),
          tintWarm: sRand(-0.12, 0.12),
          folds: 5 + Math.floor(rng() * 4),
          tiltSide: clamp((u - peakX) * 0.85 + sRand(-0.24, 0.24), -0.38, 0.38),
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 999)),
          dews: makeDews(isForeground || rx > ms * 0.11),
          nod: 0,
        });
      };

      const addFloatingPad = (uRaw, yMinF, yMaxF, depthLo, depthHi, sizeMul) => {
        const u = rockXClamp(uRaw);
        const depth = sRand(depthLo, depthHi);
        const py = lerp(H * yMinF, H * yMaxF, Math.pow(depth, 0.85));
        const sc = lerp(0.50, 1.12, depth) * (sizeMul || 1.0);
        const rx = ms * sRand(0.064, 0.104) * sc;
        const ry = rx * lerp(0.32, 0.50, depth);
        this.pads.push({
          x: mapX(u), y: py, rx, ry, depth,
          notchAng: sRand(0, 6.28),
          veins: 9 + Math.floor(rng() * 5),
          shadeBias: sRand(-0.09, 0.07),
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 999)),
          hasDew: rng() < 0.68,
        });
      };

      const addLotus = (uRaw, depth, isBud, isWhite, isWaterLily, topYFrac, waterYFrac, sizeMul) => {
        const u = rockXClamp(uRaw);
        const topY = H * clamp(topYFrac, 0.18, 0.88);
        const waterY = isWaterLily
          ? topY + ms * 0.012
          : H * (waterYFrac != null ? waterYFrac : clamp(topYFrac + sRand(0.22, 0.34), 0.56, 0.86));
        const x = mapX(u);
        const r = (isBud ? ms * sRand(0.024, 0.034) : ms * sRand(0.072, 0.102)) * lerp(0.74, 1.08, depth) * (sizeMul || 1.0);
        this.lotuses.push({
          baseX: x, baseY: waterY, waterY,
          topX: clamp(x + (isWaterLily ? 0 : sRand(-16, 16)), W * 0.05, W * 0.95),
          topY,
          bend: isWaterLily ? 0 : sRand(-15, 15),
          r, depth, isBud, isWhite, isWaterLily,
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 999)),
        });
      };

      // 按密集度与地势原型生成饱满自然的荷叶与荷花集群！
      let mainClusterLeafCount = 0;
      let mainClusterLotusCount = 0;

      if (isDense) {
        // 繁密大荷丛：主丛内集中 13–17 片紧密层叠立荷 + 4–6 片贴丛浮荷（中层加密承托茎腰，丰茂饱满不露空竿！）
        const mainStandN = clusterMode === "twin_peaks"
          ? (11 + Math.floor(rng() * 3))  // 11–13 片在主丛 + 4–5 片在副丛
          : (13 + Math.floor(rng() * 5)); // 13–17 片集中在一个丰茂大荷丛！

        const tallN = 3 + (rng() < 0.45 ? 1 : 0); // 3–4 片阶梯错落高挑叶
        const lowN = 3 + Math.floor(rng() * 2);   // 3–4 片低伏宽大前景叶厚重托底
        const midN = Math.max(6, mainStandN - tallN - lowN);

        // 先确定低层贴水浮莲的横向锚点，让前景大叶自然侧拥而不把它挡死
        let subU = clamp(1.0 - mainU + sRand(-0.08, 0.08), 0.64, 0.86);
        const lowSide = mainU < 0.5 ? 1 : -1;
        const lowLilyU = clusterMode === "twin_peaks"
          ? subU + sRand(-0.05, 0.05)
          : rockXClamp(mainU + lowSide * sRand(0.10, mainSpanU * 0.88));

        // 后排高挑立荷（阶梯式错落，1 枝最高突围 + 2–3 枝顺坡承托，绝不齐平）
        for (let i = 0; i < tallN; i++) {
          const spread = (i - (tallN - 1) * 0.5) / Math.max(1, tallN) * mainSpanU * 1.18;
          const u = peakX + spread + sRand(-0.04, 0.04);
          const idxFrac = i / Math.max(1, tallN - 1);
          addStandingLeaf(u, "tall", 0.30, 0.52, sRand(0.88, 1.10), sRand(-0.13, -0.02), idxFrac);
          mainClusterLeafCount++;
        }
        // 中层密集叠压荷叶（紧簇在主丛腰腹，自然托住高茎、前后明暗分明！）
        for (let i = 0; i < midN; i++) {
          const gOff = (rng() + rng() - 1.0) * mainSpanU * 1.12;
          const u = mainU + gOff;
          const depth = lerp(0.40, 0.78, (i + sRand(0.1, 0.9)) / midN);
          const bias = (i % 2 === 0 ? -0.11 : 0.06) + sRand(-0.04, 0.04);
          addStandingLeaf(u, "mid", Math.max(0.36, depth - 0.05), Math.min(0.82, depth + 0.05), sRand(0.86, 1.14), bias);
          mainClusterLeafCount++;
        }
        // 前景宽大卷边荷叶（错落压角框景，与低层浮水莲保持自然错位留出花面与水影！）
        for (let i = 0; i < lowN; i++) {
          let u = mainU + (i / Math.max(1, lowN - 1) - 0.5) * mainSpanU * 1.62 + sRand(-0.035, 0.035);
          if (Math.abs(u - lowLilyU) < 0.065) {
            u += (u >= lowLilyU ? 0.075 : -0.075);
          }
          addStandingLeaf(u, "low", 0.80, 0.97, sRand(0.92, 1.14), sRand(0.02, 0.11));
          mainClusterLeafCount++;
        }

        // 丛脚与近水层叠浮荷（紧贴大荷丛底部边缘铺展，再在留白水域点缀 1–2 片孤叶）
        const clusterPadN = 4 + Math.floor(rng() * 3);
        for (let i = 0; i < clusterPadN; i++) {
          const u = mainU + (rng() + rng() - 1.0) * mainSpanU * 1.38;
          addFloatingPad(u, 0.56, 0.90, 0.34, 0.86, sRand(0.82, 1.06));
          mainClusterLeafCount++;
        }
        const openPadN = 2 + Math.floor(rng() * 2);
        for (let i = 0; i < openPadN; i++) {
          const u = openWaterU + sRand(-0.16, 0.16);
          addFloatingPad(u, 0.54, 0.88, 0.28, 0.80, sRand(0.76, 1.02));
        }

        // 双丛形态：在另一侧前中景补充一处错落偏低的副荷丛
        if (clusterMode === "twin_peaks") {
          const subN = 4 + Math.floor(rng() * 2);
          for (let i = 0; i < subN; i++) {
            let su = subU + (rng() + rng() - 1.0) * 0.14;
            if (Math.abs(su - lowLilyU) < 0.055) su += (su >= lowLilyU ? 0.065 : -0.065);
            const tier = i === 0 ? "mid" : "low";
            addStandingLeaf(su, tier, 0.56, 0.90, sRand(0.78, 1.02), (i % 2 === 0 ? -0.06 : 0.06));
          }
          addFloatingPad(subU + sRand(-0.08, 0.08), 0.64, 0.90, 0.45, 0.84, 0.90);
        }

        // 主荷丛内紧密簇拥的 3–4 朵重瓣粉白莲花 + 2–4 支高低参差的含苞尖蕾！
        const bloomN = arch === 1 ? (3 + (rng() < 0.72 ? 1 : 0)) : (2 + (rng() < 0.80 ? 1 : 0) + (rng() < 0.25 ? 1 : 0));
        const budN = 2 + Math.floor(rng() * 3);
        const preferWhite = arch === 2;

        // 1) 最高亭亭主角荷花：优雅立于 0.21H–0.32H，茎身被中层密叶自然承托，绝不僵直裸露！
        const heroU = peakX + sRand(-0.05, 0.05);
        const heroTopY = sRand(0.22, 0.32);
        addLotus(heroU, sRand(0.60, 0.74), false, preferWhite ? (rng() < 0.65) : false, false, heroTopY, clamp(heroTopY + sRand(0.28, 0.36), 0.54, 0.70), 1.04);
        mainClusterLotusCount++;

        // 2) 中层簇拥荷花（1–2 朵，与繁密层叠荷叶亲密簇拥于 0.45H–0.66H）
        const midBloomN = Math.max(1, bloomN - 2);
        for (let i = 0; i < midBloomN; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const bu = mainU + side * sRand(0.04, mainSpanU * 0.62);
          const bTopY = lerp(0.46, 0.64, (i + sRand(0.15, 0.85)) / Math.max(1, midBloomN));
          const isW = preferWhite ? (rng() < 0.80) : (i > 0 && rng() < 0.52);
          addLotus(bu, sRand(0.70, 0.84), false, isW, false, bTopY, clamp(bTopY + sRand(0.16, 0.24), 0.66, 0.84), sRand(0.92, 1.04));
          mainClusterLotusCount++;
        }

        // 3) 低层贴水浮莲（依偎在荷丛前缘水面，完整露花并映出极美波纹倒影！）
        if (bloomN >= 2) {
          const lTopY = sRand(0.72, 0.82);
          addLotus(lowLilyU, sRand(0.88, 0.96), false, arch === 1 || arch === 2 || rng() < 0.78, true, lTopY, null, sRand(0.95, 1.06));
          mainClusterLotusCount++;
        }

        // 4) 含苞尖蕾（高低参差：1 支瘦高探升到 0.20H–0.34H，其余穿插叶丛！）
        for (let i = 0; i < budN; i++) {
          const isHighBud = i === 0;
          const bu = isHighBud
            ? peakX + (rng() < 0.5 ? -1 : 1) * sRand(0.06, 0.14)
            : mainU + (rng() + rng() - 1.0) * mainSpanU * 1.12;
          const bTopY = isHighBud ? sRand(0.20, 0.34) : sRand(0.42, 0.66);
          addLotus(bu, sRand(0.48, 0.78), true, preferWhite && rng() < 0.35, false, bTopY, clamp(bTopY + sRand(0.20, 0.30), 0.54, 0.82), sRand(0.92, 1.10));
        }
      } else {
        // 清疏雅逸态（仅 ~26% 种子）：叶数较少但同样打破水平压线，一两枝高挑探入 0.25H–0.36H！
        const standN = 6 + Math.floor(rng() * 4); // 6–9 片
        for (let i = 0; i < standN; i++) {
          const tier = i < 2 ? "tall" : (i < standN - 2 ? "mid" : "low");
          const u = mainU + (rng() + rng() - 1.0) * mainSpanU * 1.35;
          addStandingLeaf(u, tier, lerp(0.32, 0.86, i / standN), lerp(0.46, 0.98, i / standN), sRand(0.84, 1.08), (i % 2 === 0 ? -0.07 : 0.06));
          mainClusterLeafCount++;
        }
        const padN = 5 + Math.floor(rng() * 4);
        for (let i = 0; i < padN; i++) {
          addFloatingPad(sRand(0.10, 0.90), 0.50, 0.90, 0.26, 0.86, sRand(0.78, 1.06));
        }

        // 高挑孤莲探升 0.26H–0.36H + 1–2 朵贴水浮莲 + 1–2 支花蕾
        const heroTopY = sRand(0.26, 0.36);
        addLotus(peakX + sRand(-0.06, 0.06), 0.70, false, arch === 2 ? (rng() < 0.5) : false, false, heroTopY, clamp(heroTopY + sRand(0.30, 0.38), 0.60, 0.75), 1.02);
        mainClusterLotusCount++;
        addLotus(openWaterU + sRand(-0.14, 0.14), 0.86, false, true, true, sRand(0.66, 0.80), null, 0.98);
        mainClusterLotusCount++;
        if (arch === 2 || rng() < 0.55) {
          addLotus(clamp(openWaterU + sRand(-0.18, 0.18), 0.14, 0.86), 0.54, false, true, true, sRand(0.46, 0.56), null, 0.86);
          mainClusterLotusCount++;
        }
        const budN = 1 + (rng() < 0.65 ? 1 : 0);
        for (let i = 0; i < budN; i++) {
          const bTopY = sRand(0.36, 0.60);
          addLotus(mainU + sRand(-0.20, 0.20), 0.62, true, false, false, bTopY, clamp(bTopY + sRand(0.22, 0.30), 0.62, 0.82), 1.0);
        }
      }

      this.pads.sort((a, b) => a.depth - b.depth);
      this.standing.sort((a, b) => a.depth - b.depth);
      this.lotuses.sort((a, b) => a.depth - b.depth);

      // 6. 远景透视小荷簇（0.20H–0.41H：智能落于主荷丛高峰之外的开阔远水带，且 100% 避让太湖石与垂枝！）
      this.distantLeaves = [];
      this.distantLotuses = [];
      const heroPeakScreenX = mapX(peakX);
      const avoidObstacles = (cx) => {
        let x = cx;
        // 避开太湖石区域
        if (this.gardenRock) {
          const rk = this.gardenRock;
          const safeR = rk.rx * 1.48;
          if (Math.abs(x - rk.x) < safeR) {
            x = rk.x < W * 0.5 ? clamp(rk.x + safeR + sRand(28, 70), W * 0.24, W * 0.90) : clamp(rk.x - safeR - sRand(28, 70), W * 0.10, W * 0.76);
          }
        }
        // 避开高挑主峰（topY < 0.38H 的密集高冠），让远景小荷优雅显露在留白远水湾里！
        if (Math.abs(x - heroPeakScreenX) < W * 0.15) {
          const towardOpen = mapX(openWaterU) >= heroPeakScreenX ? 1 : -1;
          x = clamp(heroPeakScreenX + towardOpen * (W * sRand(0.19, 0.34)), W * 0.10, W * 0.90);
          if (this.gardenRock && Math.abs(x - this.gardenRock.x) < this.gardenRock.rx * 1.45) {
            x = this.gardenRock.x < W * 0.5 ? clamp(this.gardenRock.x + this.gardenRock.rx * 1.55, W * 0.26, W * 0.90) : clamp(this.gardenRock.x - this.gardenRock.rx * 1.55, W * 0.10, W * 0.74);
          }
        }
        return x;
      };

      const clusterN = 2 + (rng() < 0.38 ? 1 : 0);
      const clusters = [];
      for (let c = 0; c < clusterN; c++) {
        // 第一个远景小荷丛锚定在留白远水湾，其余散落在另一侧或更远处
        let cu;
        if (c === 0) cu = clamp(openWaterU + sRand(-0.10, 0.10), 0.14, 0.88);
        else if (c === 1) cu = clamp(openWaterU + (openWaterU > 0.5 ? -sRand(0.18, 0.30) : sRand(0.18, 0.30)), 0.12, 0.88);
        else cu = sRand(0.18, 0.84);
        if (this.bough && !mirrorX && cu < 0.28) cu += 0.12;
        if (this.bough && mirrorX && cu > 0.72) cu -= 0.12;
        const cx = avoidObstacles(mapX(cu));
        const cy = H * lerp(0.22, 0.39, (c + sRand(0.18, 0.82)) / clusterN);
        clusters.push({ cx, y: cy, spreadX: W * sRand(0.036, 0.064), spreadY: H * sRand(0.015, 0.030) });
      }
      clusters.sort((a, b) => a.y - b.y);

      const distLeafTotal = 5 + Math.floor(rng() * 4); // 5–8 片远景小荷叶，克制疏朗
      const clusterLeaves = clusters.map(() => []);
      for (let i = 0; i < distLeafTotal; i++) {
        const cIdx = i % clusters.length;
        const cl = clusters[cIdx];
        const py = clamp(cl.y + sRand(-cl.spreadY, cl.spreadY), H * 0.21, H * 0.41);
        const depthNorm = clamp((py - H * 0.20) / (H * 0.23), 0, 1);
        const persp = lerp(0.40, 0.68, depthNorm);
        const isStanding = rng() < 0.48;
        const rx = ms * sRand(0.064, 0.094) * persp;
        const ry = rx * (isStanding ? sRand(0.32, 0.42) : sRand(0.26, 0.36));
        const stemH = isStanding ? ms * sRand(0.034, 0.064) * persp : 0;
        const cx = avoidObstacles(clamp(cl.cx + sRand(-cl.spreadX, cl.spreadX), W * 0.08, W * 0.92));
        const leafObj = {
          x: cx,
          topY: py - stemH,
          waterY: py,
          rx, ry,
          isStanding,
          bend: sRand(-5, 5),
          notchAng: sRand(0, 6.28),
          folds: 4 + Math.floor(rng() * 3),
          depthNorm,
          fogMix: lerp(0.46, 0.24, depthNorm),
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 999)),
        };
        this.distantLeaves.push(leafObj);
        clusterLeaves[cIdx].push(leafObj);
      }
      this.distantLeaves.sort((a, b) => a.waterY - b.waterY);

      const distLotusTotal = 2 + (rng() < 0.40 ? 1 : 0); // 2–3 朵紧贴伴叶的远景小花/微蕾
      for (let i = 0; i < distLotusTotal; i++) {
        const cIdx = i % clusters.length;
        const cl = clusters[cIdx];
        const anchorLeaf = clusterLeaves[cIdx][0];
        const baseX = anchorLeaf ? anchorLeaf.x : cl.cx;
        const baseY = anchorLeaf ? anchorLeaf.waterY : cl.y;
        const waterY = clamp(baseY + sRand(-9, 9), H * 0.22, H * 0.40);
        const depthNorm = clamp((waterY - H * 0.20) / (H * 0.23), 0, 1);
        const persp = lerp(0.44, 0.72, depthNorm);
        const isBud = i === distLotusTotal - 1 && rng() < 0.48;
        const isWhite = arch === 2 ? (rng() < 0.72) : (rng() < 0.38);
        const stemH = isBud ? ms * sRand(0.048, 0.082) * persp : ms * sRand(0.030, 0.058) * persp;
        const r = (isBud ? ms * sRand(0.021, 0.028) : ms * sRand(0.054, 0.070)) * persp;
        const offsetSign = rng() < 0.5 ? -1 : 1;
        const cx = avoidObstacles(clamp(baseX + offsetSign * sRand(14, 38), W * 0.09, W * 0.91));
        this.distantLotuses.push({
          x: cx,
          topX: cx + sRand(-4, 4),
          topY: waterY - stemH,
          waterY,
          bend: sRand(-4, 4),
          r,
          isBud,
          isWhite,
          depthNorm,
          fogMix: lerp(0.44, 0.22, depthNorm),
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 999)),
        });
      }
      this.distantLotuses.sort((a, b) => a.waterY - b.waterY);

      this.scene = {
        sd, arch, mirrorX,
        isDense,
        clusterMode,
        mainClusterLeafCount,
        mainClusterLotusCount,
        reflX: skyPools[0].x,
        reflW: skyPools[0].wTop,
        skyPools,
        shoreShadows,
        mistBandY: H * sRand(0.35, 0.43),
        mistAlpha: sRand(0.050, 0.095),
      };

      // 7. 江南细雨斜丝与透视椭圆同心雨纹
      this.rain = [];
      for (let i = 0; i < 96; i++) {
        this.rain.push({
          x: sRand(-40, W + 40),
          y: sRand(-H * 0.2, H),
          vy: sRand(340, 560),
          vx: sRand(-36, -14),
          len: sRand(16, 36),
          alpha: sRand(0.18, 0.44),
          landY: sRand(H * 0.22, H * 0.94),
        });
      }

      this.ripples = [];
      for (let i = 0; i < 16; i++) {
        const isDist = i < 4;
        const py = isDist ? sRand(H * 0.23, H * 0.42) : sRand(H * 0.42, H * 0.94);
        const v = clamp((py - H * 0.20) / (H * 0.78), 0, 1);
        this.ripples.push({
          x: sRand(W * 0.06, W * 0.94),
          y: py,
          r: isDist ? sRand(26, 54) : sRand(36, 98),
          maxR: sRand(86, 168) * lerp(0.44, 1.22, v),
          squash: lerp(0.24, 0.50, v),
          rings: isDist ? 2 : (rng() < 0.78 ? 3 : 2),
          strength: isDist ? sRand(0.38, 0.58) : sRand(0.72, 0.94),
          depthScale: v,
        });
      }
      this.drips = [];
      this._entitySpritesDirty = true;
    }

    _spawnRipple(x, y, strength) {
      const H = this.height;
      const v = clamp((y - H * 0.20) / (H * 0.78), 0, 1);
      const isDist = y < H * 0.42;
      this.ripples.push({
        x, y,
        r: isDist ? 14 : 18,
        maxR: rand(86, 168) * lerp(0.44, 1.22, v) * (0.80 + 0.28 * (strength || 1)),
        squash: lerp(0.24, 0.50, v),
        rings: isDist ? 2 : (Math.random() < 0.78 ? 3 : 2),
        strength: (strength || 0.92) * (isDist ? 0.56 : 1.0),
        depthScale: v,
      });
      if (this.ripples.length > 28) this.ripples.shift();
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height;
      const rainMul = clamp(this.opts.rainIntensity != null ? this.opts.rainIntensity : 1.0, 0.2, 2.0);
      const activeRain = Math.min(this.rain.length, Math.round(this.rain.length * clamp(rainMul, 0.25, 1.0)));

      for (let i = 0; i < activeRain; i++) {
        const rn = this.rain[i];
        rn.x += rn.vx * dt * rainMul;
        rn.y += rn.vy * dt * rainMul;
        if (rn.y >= rn.landY) {
          if (Math.random() < 0.45 * rainMul) {
            this._spawnRipple(rn.x, rn.landY, rand(0.64, 0.94));
          }
          for (const st of this.standing) {
            if (Math.abs(rn.x - st.topX) < st.rx * 0.8 && Math.abs(rn.landY - st.topY) < st.ry * 0.9) {
              st.nod = Math.min(1.0, st.nod + 0.55);
              if (this.drips.length < 8 && Math.random() < 0.35) {
                const side = Math.random() < 0.5 ? -1 : 1;
                this.drips.push({
                  x: st.topX + side * st.rx * 0.78,
                  y: st.topY + st.ry * 0.20,
                  vy: 30,
                  landY: clamp(st.waterY - 4, H * 0.60, H * 0.95),
                });
              }
              break;
            }
          }
          rn.x = rand(-30, W + 40);
          rn.y = rand(-80, -10);
          rn.landY = rand(H * 0.22, H * 0.94);
        }
      }

      for (let i = this.drips.length - 1; i >= 0; i--) {
        const dr = this.drips[i];
        dr.vy += 420 * dt;
        dr.y += dr.vy * dt;
        if (dr.y >= dr.landY) {
          this._spawnRipple(dr.x, dr.landY, 1.0);
          this.drips.splice(i, 1);
        }
      }

      for (const st of this.standing) st.nod *= Math.exp(-dt * 3.8);

      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += lerp(16, 34, rp.depthScale != null ? rp.depthScale : 0.7) * dt;
        if (rp.r >= rp.maxR) this.ripples.splice(i, 1);
      }

      this.pointer.vx *= Math.exp(-dt * 5.0);
      this.pointer.vy *= Math.exp(-dt * 5.0);
    }

    _pickAccent(col, r, seed, tick, baseProb) {
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      if (ar <= 0.001) return null;
      const p = clamp(baseProb * ar, 0, 0.38);
      if (hash3(col * 3 + 5, r * 7 + 11, seed * 19 + tick) < p) {
        const idx = Math.floor(hash3(col * 11 + 3, r * 5 + 17, tick * 13 + seed) * this.theme.accents.length);
        return this.theme.accents[idx % this.theme.accents.length];
      }
      return null;
    }

    _swayOffset(x, y, phase, amp) {
      let sx = Math.sin(this.time * 1.05 + phase) * amp + Math.sin(this.time * 0.45 + x * 0.006) * (amp * 0.45);
      if (this.opts.pointer && this.pointer.active) {
        const dx = x - this.pointer.x, dy = y - this.pointer.y, d = Math.hypot(dx, dy);
        if (d < 165) sx += Math.sign(dx || 1) * (1 - d / 165) * 18;
      }
      return sx;
    }

    _renderShimmerLayer(targetCanvas, targetCtx, parity) {
      if (!targetCanvas || !targetCtx) return;
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      const css = this._themeCss;
      targetCtx.save();
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
      targetCtx.setTransform(targetCanvas.width / W, 0, 0, targetCanvas.height / H, 0, 0);
      targetCtx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
      targetCtx.textAlign = "center";
      targetCtx.textBaseline = "middle";
      targetCtx.fillStyle = css.rippleHi;
      const rStartBase = Math.floor((H * 0.17) / ch);
      const rStart = rStartBase + (((rStartBase & 2) === (parity ? 2 : 0)) ? 0 : 2);
      const skyPools = this.scene.skyPools;
      const poolLen = skyPools.length;
      const aScale = th.isLightFog ? 0.34 : 0.46;
      for (let r = rStart; r < this.rows; r += 4) {
        const cy0 = r * ch + ch * 0.5;
        const depthF = clamp((cy0 - H * 0.17) / (H * 0.83), 0, 1);
        const wFreq = lerp(0.052, 0.026, depthF);
        const wAmp = lerp(10, 26, depthF);
        for (let p = 0; p < poolLen; p++) {
          const pl = skyPools[p];
          const dyNorm = (cy0 - pl.yCenter) / Math.max(1, pl.ySpan * 0.80);
          if (Math.abs(dyNorm) > 1.18) continue;
          const vEnv = Math.exp(-dyNorm * dyNorm * 1.65);
          const drift = Math.sin(t * 0.48 + pl.phase) * pl.driftAmp;
          const wOff = Math.sin(cy0 * wFreq - t * 1.7 + pl.phase) * wAmp;
          const centerX = pl.x + drift + wOff;
          const localSpan = lerp(pl.wTop, pl.wBot, depthF) * lerp(0.76, 1.16, vEnv);
          const invSpan = 1 / Math.max(1, localSpan);
          const c0 = Math.max(0, Math.floor((centerX - localSpan) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((centerX + localSpan) / cw));
          const rowPhase = cy0 * 0.082 - t * 2.4 + pl.phase;
          const envScale = vEnv * pl.shimmerScale;
          for (let col = c0; col <= c1; col++) {
            const cx0 = col * cw + cw * 0.5;
            const d = Math.abs(cx0 - centerX) * invSpan;
            const shimmer = Math.exp(-d * d * 2.0) * envScale * (0.45 + 0.55 * Math.sin(cx0 * 0.034 + rowPhase));
            if (shimmer < 0.27) continue;
            targetCtx.globalAlpha = clamp(shimmer * aScale, 0.09, 0.48);
            targetCtx.fillText(shimmer > 0.66 ? "~" : (shimmer > 0.44 ? "-" : ":"), cx0, cy0 + 1);
          }
        }
      }
      targetCtx.restore();
    }

    // 宽阔多区烟雨天光倒影 + 岸林暗影倒影 + 透视横向微澜水波（全预烘焙精灵 + 交错双缓冲水波，稳态 0 gradient！）
    _drawWaterBackdrop(ctx) {
      const W = this.width, H = this.height, th = this.theme, t = this.time;
      const css = this._themeCss;

      if (this._waterStaticCanvas) {
        ctx.drawImage(this._waterStaticCanvas, 0, 0, W, H);
      } else {
        ctx.fillStyle = css.bgBot;
        ctx.fillRect(0, 0, W, H);
      }

      if (this._skyPoolSprite) {
        ctx.save();
        ctx.globalCompositeOperation = th.isLightFog ? "screen" : "lighter";
        for (const pl of this.scene.skyPools) {
          const drift = Math.sin(t * 0.48 + pl.phase) * pl.driftAmp;
          const cx = pl.x + drift;
          const cy = pl.yCenter;
          const rx = (pl.wTop + pl.wBot) * 0.78;
          const ry = pl.ySpan * 0.80;
          ctx.globalAlpha = clamp(th.skyReflAlpha * pl.alphaMul, 0.06, 0.36);
          ctx.drawImage(this._skyPoolSprite, cx - rx, cy - ry, rx * 2, ry * 2);
        }
        ctx.restore();
      }

      if (this._shoreShadowSprite) {
        ctx.save();
        for (const sh of this.scene.shoreShadows) {
          const sway = Math.sin(t * 0.42 + sh.phase) * 10;
          const cx = sh.x + sway;
          const cy = (sh.yTop + sh.yBot) * 0.5;
          const rx = sh.w;
          const ry = Math.max(44, (sh.yBot - sh.yTop) * 0.72);
          ctx.globalAlpha = th.isLightFog ? sh.alpha * 0.85 : sh.alpha;
          ctx.drawImage(this._shoreShadowSprite, cx - rx, cy - ry, rx * 2, ry * 2);
        }
        ctx.restore();
      }

      if (this._waterVignetteGridCanvas) {
        ctx.drawImage(this._waterVignetteGridCanvas, 0, 0, W, H);
      }

      // 5. 交错双缓冲横向微澜水波光丝（每帧仅刷一半奇偶行 = 30Hz 丝滑且无尖峰！）
      if (this._shimmerDirty) {
        this._renderShimmerLayer(this._shimmerCanvasA, this._shimmerCtxA, 0);
        this._renderShimmerLayer(this._shimmerCanvasB, this._shimmerCtxB, 1);
        this._shimmerDirty = false;
      } else if ((this._frameIdx & 1) === 0) {
        this._renderShimmerLayer(this._shimmerCanvasA, this._shimmerCtxA, 0);
      } else {
        this._renderShimmerLayer(this._shimmerCanvasB, this._shimmerCtxB, 1);
      }
      if (this._shimmerCanvasA) ctx.drawImage(this._shimmerCanvasA, 0, 0, W, H);
      if (this._shimmerCanvasB) ctx.drawImage(this._shimmerCanvasB, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    // 预烘焙单个水影物体的无波 ASCII 基底精灵（精确按行高切齐，供 60Hz 实时水平水波切丝渲染！）
    _bakeRippleBlobSprite(rx, ry, baseRgb, hiRgb, alphaMax, seed, isBrightFlower, shapeMode) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      if (rx < 2 || ry < 2 || !this._staticAtlas) return null;
      const totalH = ry * 2.15;
      const halfW = Math.ceil((rx * 1.48) / cw) * cw + cw * 2;
      const w = halfW * 2;
      const nRows = Math.max(1, Math.ceil(totalH / ch));
      const h = nRows * ch;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const rowPxH = Math.max(2, Math.round(ch * spScale));
      const pxH = nRows * rowPxH;

      const waterBlend = th.waterTint;
      const bandRgb = mixRgb(waterBlend, isBrightFlower ? baseRgb : hiRgb, isBrightFlower ? 0.66 : 0.56);
      const bandSprite = this._getBandSprite(bandRgb);
      const colsLocal = Math.ceil(w / cw);

      const slot = this._staticAtlas.alloc(pxW, pxH, (sctx) => {
        sctx.scale(pxW / w, rowPxH / ch);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center";
        sctx.textBaseline = "middle";

        for (let r = 0; r < nRows; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          const vProg = clamp(cy0 / Math.max(1, totalH), 0, 1);
          let widthEnv;
          if (shapeMode === "flower") {
            widthEnv = Math.sin(Math.pow(clamp(vProg, 0.02, 0.98), 0.62) * Math.PI) * (1.12 - 0.36 * vProg);
          } else if (shapeMode === "rock") {
            widthEnv = (1.10 - 0.26 * vProg) * smoothstep(1.0, 0.72, vProg);
          } else {
            widthEnv = Math.sin(Math.pow(clamp(vProg, 0.02, 0.98), 0.70) * Math.PI);
          }
          if (widthEnv < 0.12) continue;

          const rowRx = Math.max(cw * 0.8, rx * widthEnv * (1.0 + vProg * 0.24));
          const rowFadeBase = 1.0 - vProg * 0.58;
          const c0 = Math.max(0, Math.floor((halfW - rowRx * 1.08) / cw));
          const c1 = Math.min(colsLocal - 1, Math.ceil((halfW + rowRx * 1.08) / cw));

          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const nx = Math.abs(cx0 - halfW) / rowRx;
            if (nx > 1.06) continue;
            const petalMod = shapeMode === "flower"
              ? (1.0 + 0.16 * Math.cos(nx * 5.2 + vProg * 3.0 + seed))
              : 1.0;
            const d = nx / petalMod;
            if (d > 1.04) continue;

            const hv = hash3(col, r, seed * 29 + 7);
            const core = smoothstep(1.04, 0.10, d);
            const a = clamp(core * rowFadeBase * alphaMax, 0, 0.78);
            if (a < 0.05) continue;

            const toneMix = clamp(core * (isBrightFlower ? 0.78 : 0.80) * (1 - vProg * 0.28), 0.16, 0.88);
            const cRgb = mixRgb(waterBlend, d < 0.44 && vProg < 0.52 ? hiRgb : baseRgb, toneMix);

            if (d < 0.88) {
              sctx.globalAlpha = a * (isBrightFlower ? 0.56 : 0.62);
              sctx.fillStyle = rgbCss(cRgb);
              sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            }
            sctx.globalAlpha = clamp(a * 0.94, 0.08, 0.74);
            sctx.fillStyle = rgbCss(mixRgb(cRgb, hiRgb, isBrightFlower ? 0.26 : 0.22));
            const gIdx = core > 0.64 ? 0 : (core > 0.36 ? (hv < 0.5 ? 1 : 2) : (hv < 0.5 ? 3 : 5));
            sctx.fillText(REFL_GLYPHS[gIdx], cx0, cy0 + 1);
          }
        }
      });
      slot.w = w; slot.h = h; slot.halfW = halfW; slot.totalH = totalH;
      slot.nRows = nRows; slot.rowPxH = rowPxH; slot.bandSprite = bandSprite;
      return slot;
    }

    // 60Hz 实时水波切丝倒影渲染（横向渐变带精灵 + 逐行水平摇曳切片，0 gradient，100% 等价动态！）
    _drawRippleBlobReflectionSprite(ctx, sp, cx, topWaterY, rx, ry, alphaMax, waveAmp, seed, isBrightFlower, shapeMode) {
      if (!sp || !sp.canvas) return;
      const ch = this.ch, t = this.time, H = this.height;
      const totalH = sp.totalH;
      const yEnd = Math.min(H + ch, topWaterY + totalH);
      if (topWaterY >= H || yEnd <= 0) return;

      // 1. 柔和横向摇曳的水平拉丝水痕（使用预烘焙水平渐变精灵，0 gradient）
      if (sp.bandSprite && sp.bandSprite.canvas) {
        const bs = sp.bandSprite;
        const bandStep = Math.max(ch * 1.15, 11);
        const mul = isBrightFlower ? 0.30 : 0.32;
        for (let py = topWaterY + 3; py < yEnd - 2; py += bandStep) {
          if (py < -6 || py > H + 6) continue;
          const vProg = clamp((py - topWaterY) / Math.max(1, totalH), 0, 1);
          const profile = shapeMode === "flower"
            ? Math.sin(Math.pow(vProg, 0.65) * Math.PI) * (1.08 - 0.30 * vProg)
            : (shapeMode === "rock" ? (1.06 - 0.22 * vProg) : Math.sin(Math.pow(vProg, 0.72) * Math.PI));
          if (profile < 0.14) continue;
          const wSpan = rx * profile * (1.0 + vProg * 0.28);
          const waveX = Math.sin(py * 0.082 - t * 2.2 + seed) * waveAmp * (0.45 + 0.85 * vProg);
          const ripGate = 0.45 + 0.55 * Math.sin(py * 0.34 - t * 3.1 + seed * 1.3);
          const ba = clamp(alphaMax * mul * (1 - vProg * 0.56) * ripGate, 0, 0.26);
          if (ba < 0.025) continue;
          ctx.globalAlpha = ba;
          ctx.drawImage(bs.canvas, bs.sx, bs.sy, bs.sw, bs.sh, cx + waveX - wSpan, py - 2.2, wSpan * 2, 4.4);
        }
      }

      // 2. 逐行水波水平切片与闪断（细格自动双行合切，60Hz 丝滑摇曳！）
      const sx = sp.sx, sy = sp.sy, sw = sp.sw, rowPxH = sp.rowPxH, w = sp.w, halfW = sp.halfW;
      const stepR = ch < 8 ? 2 : 1;
      for (let r = 0; r < sp.nRows; r += stepR) {
        const take = Math.min(stepR, sp.nRows - r);
        const destY = topWaterY + r * ch;
        const sliceH = take * ch;
        if (destY + sliceH < 0) continue;
        if (destY > H) break;
        const cy0 = destY + sliceH * 0.5;
        const vProg = clamp((cy0 - topWaterY) / Math.max(1, totalH), 0, 1);
        const ripWave = 0.5 + 0.5 * Math.sin(cy0 * 0.32 - t * 3.0 + seed * 0.9);
        if (vProg > 0.18 && ripWave < 0.20) continue;
        const waveX = Math.sin(cy0 * 0.082 - t * 2.2 + seed) * waveAmp * (0.42 + 0.92 * vProg)
          + Math.sin(cy0 * 0.18 + t * 1.5 - seed * 0.5) * waveAmp * 0.34;
        ctx.globalAlpha = 0.58 + 0.42 * ripWave;
        ctx.drawImage(sp.canvas, sx, sy + r * rowPxH, sw, take * rowPxH, cx - halfW + waveX, destY, w, sliceH);
      }
      ctx.globalAlpha = 1;
    }

    // 统一重建本轮场景的全部静态与局部可刷新实体精灵（仅在 resize/seed/theme/blockScale 时跑一次）
    _rebuildEntitySprites() {
      this._entitySpritesDirty = false;
      this._bandSpriteCache.clear();
      if (this._staticAtlas) this._staticAtlas.beginBatch();
      if (this._liveAtlas) this._liveAtlas.beginBatch();
      const th = this.theme;
      const fogRgb = mixRgb(th.bgTop, th.bgMid, 0.52);

      // 1. 太湖石本体与倒影精灵
      this._rockSprite = this.gardenRock ? this._bakeRockSprite() : null;
      if (this.gardenRock) {
        const rk = this.gardenRock;
        const rockBase = th.isLightFog ? th.rockLo : [5, 10, 9];
        const rockHi = th.isLightFog ? th.rockMid : th.rockLo;
        this._rockReflSprite = this._bakeRippleBlobSprite(
          rk.rx * 1.24, rk.ry * 0.95, rockBase, rockHi,
          th.isLightFog ? 0.74 : 0.80, rk.seed, false, "rock"
        );
      } else {
        this._rockReflSprite = null;
      }

      // 2. 上角垂枝本体与倒影精灵
      this._boughSprites = this.bough ? this._bakeUpperBoughSprites() : null;
      this._boughReflSprite = this.bough
        ? this._bakeRippleBlobSprite(this.width * 0.14, this.height * 0.14, th.boughCol, th.boughEdge, th.isLightFog ? 0.24 : 0.30, 503, false, "leaf")
        : null;

      // 3. 远景小荷叶与小荷花本体及倒影精灵
      for (const dl of this.distantLeaves) {
        const leafRgb = mixRgb(th.padDark, fogRgb, dl.fogMix * 0.78);
        const hiRgb = mixRgb(th.padMid, fogRgb, dl.fogMix * 0.74);
        dl._reflSprite = this._bakeRippleBlobSprite(dl.rx * 0.92, dl.ry * 0.95, leafRgb, hiRgb, lerp(0.28, 0.44, dl.depthNorm), dl.seed + 17, false, "leaf");
        dl._sprite = this._bakeDistantLeafSprite(dl, fogRgb);
      }
      for (const df of this.distantLotuses) {
        const baseRgb = mixRgb(df.isWhite ? th.whiteLo : th.pinkLo, fogRgb, df.fogMix * 0.76);
        const hiRgb = mixRgb(df.isWhite ? th.whiteMid : th.pinkMid, fogRgb, df.fogMix * 0.72);
        df._reflSprite = this._bakeRippleBlobSprite(
          df.isBud ? df.r * 0.72 : df.r * 0.96, df.isBud ? df.r * 0.84 : df.r * 0.92,
          baseRgb, hiRgb, lerp(0.28, 0.44, df.depthNorm), df.seed + 41, true, "flower"
        );
        df._sprite = this._bakeDistantLotusSprite(df, fogRgb);
      }

      // 4. 浮荷本体与倒影精灵
      for (const pd of this.pads) {
        pd._reflSprite = this._bakeRippleBlobSprite(
          pd.rx * 0.96, pd.ry * 0.88, th.padDark, th.padMid,
          (th.isLightFog ? 0.48 : 0.46) * lerp(0.64, 1.0, pd.depth), pd.seed + 31, false, "leaf"
        );
        pd._sprite = this._bakeFloatingPadSprite(pd);
      }

      // 5. 立荷本体（支持轮询活码重烘）与倒影精灵
      const leafReflMul = this.scene && this.scene.isDense ? 0.74 : 1.0;
      const tickLeaf = Math.floor(this.time * 2.0);
      for (const st of this.standing) {
        st._reflSprite = this._bakeRippleBlobSprite(
          st.rx * 1.08, st.ry * 1.38, th.leafDark, th.leafMid,
          (th.isLightFog ? 0.60 : 0.64) * leafReflMul, st.seed + 11, false, "leaf"
        );
        st._sprite = null;
        this._bakeStandingLeafSprite(st, tickLeaf, this.time);
      }

      // 6. 盛放莲花与花蕾本体（支持轮询活码重烘）与倒影精灵
      const tickLotus = Math.floor(this.time * 2.2);
      for (const lt of this.lotuses) {
        const baseRgb = lt.isWhite ? th.whiteMid : th.pinkMid;
        const darkRgb = lt.isWhite ? th.whiteLo : th.pinkLo;
        const rxR = lt.isWaterLily ? lt.r * 1.16 : (lt.isBud ? lt.r * 0.66 : lt.r * 1.14);
        const ryR = lt.isWaterLily ? lt.r * 1.32 : (lt.isBud ? lt.r * 0.88 : lt.r * 1.12);
        const aR = lt.isBud ? (th.isLightFog ? 0.36 : 0.42) : (th.isLightFog ? 0.60 : 0.66);
        lt._reflSprite = this._bakeRippleBlobSprite(rxR, ryR, darkRgb, baseRgb, aR, lt.seed + (lt.isWaterLily ? 97 : 71), true, "flower");
        lt._heartReflSprite = !lt.isBud
          ? this._bakeRippleBlobSprite(lt.r * 0.38, lt.r * 0.34, th.heartGold, baseRgb, th.isLightFog ? (lt.isWaterLily ? 0.30 : 0.28) : (lt.isWaterLily ? 0.36 : 0.34), lt.seed + (lt.isWaterLily ? 109 : 83), true, "flower")
          : null;
        lt._sprite = null;
        this._bakeLotusSprite(lt, tickLotus);
      }

      if (this._staticAtlas) this._staticAtlas.endBatch();
      if (this._liveAtlas) this._liveAtlas.endBatch();
    }

    // 荷茎水中倒影（斜俯视透视压缩，与叶/花倒影精准对接）+ 极细入水微弧
    _drawStemReflection(ctx, xWater, waterY, topX, topY, bend, thickness, alpha, seed, vCompress) {
      const th = this.theme, t = this.time;
      const stemH = waterY - topY;
      if (stemH <= 4 || waterY >= this.height + 12) return;
      const reflLen = stemH * (vCompress || 0.58);
      const segs = 8;
      ctx.save();
      ctx.strokeStyle = rgbCss(mixRgb(th.waterTint, th.stemCol, 0.68), alpha);
      ctx.lineWidth = Math.max(1.6, thickness * 0.92);
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const mt = 1 - u;
        const origX = mt * mt * xWater + 2 * mt * u * ((xWater + topX) * 0.5 + bend) + u * u * topX;
        const py = waterY + u * reflLen;
        const waveX = Math.sin(py * 0.095 - t * 2.4 + seed) * (2.2 + u * 7.0);
        if (i === 0) ctx.moveTo(origX + waveX, py);
        else ctx.lineTo(origX + waveX, py);
      }
      ctx.stroke();

      if (waterY < this.height - 2) {
        ctx.strokeStyle = rgbCss(th.rippleHi, clamp(alpha * 0.72, 0.14, 0.40));
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(xWater, waterY + 1, Math.max(5.5, thickness * 2.5), Math.max(2.0, thickness * 0.88), 0, 0.10 * Math.PI, 0.90 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 完整的水中物体倒影层（全部使用预烘焙倒影精灵 + 60Hz 实时水波切丝，稳态 0 gradient！）
    _drawPondReflections(ctx) {
      const th = this.theme, t = this.time;

      if (this.gardenRock && this._rockReflSprite) {
        const rk = this.gardenRock;
        this._drawRippleBlobReflectionSprite(
          ctx, this._rockReflSprite,
          rk.x - rk.rx * 0.08, rk.waterY - rk.ry * 0.06,
          rk.rx * 1.24, rk.ry * 0.95,
          th.isLightFog ? 0.74 : 0.80, 11, rk.seed, false, "rock"
        );
      }

      if (this.bough && this._boughReflSprite) {
        const bx = this.bough.mirrorX ? this.width * 0.86 : this.width * 0.14;
        this._drawRippleBlobReflectionSprite(
          ctx, this._boughReflSprite, bx, this.height * 0.24,
          this.width * 0.14, this.height * 0.14,
          th.isLightFog ? 0.24 : 0.30, 10, 503, false, "leaf"
        );
      }

      for (const pd of this.pads) {
        const px0 = pd.x + Math.sin(t * 0.8 + pd.phase) * 4;
        const py0 = pd.y + Math.cos(t * 0.7 + pd.phase) * 1.8;
        this._drawRippleBlobReflectionSprite(
          ctx, pd._reflSprite, px0, py0 + pd.ry * 0.34,
          pd.rx * 0.96, pd.ry * 0.88,
          (th.isLightFog ? 0.48 : 0.46) * lerp(0.64, 1.0, pd.depth), 6.5, pd.seed + 31, false, "leaf"
        );
      }

      const leafReflMul = this.scene && this.scene.isDense ? 0.74 : 1.0;
      for (const st of this.standing) {
        if (st.waterY >= this.height + 16) continue;
        const sway = this._swayOffset(st.topX, st.topY, st.phase, 9 * st.depth);
        const tx = st.topX + sway;
        const ty = st.topY + st.nod * 9;
        const stemH = st.waterY - ty;
        const vComp = st.tier === "tall" ? 0.44 : 0.54;

        this._drawStemReflection(
          ctx, st.baseX, st.waterY, tx, ty + st.ry * 0.28,
          st.bend + sway * 0.35, lerp(2.0, 3.8, st.depth),
          (th.isLightFog ? 0.36 : 0.40) * leafReflMul, st.seed, vComp
        );

        const reflTopY = st.waterY + stemH * vComp - st.ry * 0.55;
        if (reflTopY < this.height) {
          this._drawRippleBlobReflectionSprite(
            ctx, st._reflSprite, tx, reflTopY,
            st.rx * 1.08, st.ry * 1.38,
            (th.isLightFog ? 0.60 : 0.64) * leafReflMul, 10.5, st.seed + 11, false, "leaf"
          );
        }
      }

      for (const lt of this.lotuses) {
        const sway = lt.isWaterLily
          ? Math.sin(t * 0.8 + lt.phase) * 3
          : this._swayOffset(lt.topX, lt.topY, lt.phase, 8 * lt.depth);
        const tx = lt.topX + sway;
        const ty = lt.topY + (lt.isWaterLily ? Math.cos(t * 0.7 + lt.phase) * 1.5 : 0);

        if (!lt.isWaterLily) {
          const stemH = lt.waterY - ty;
          const vComp = stemH > this.height * 0.28 ? 0.46 : 0.54;
          this._drawStemReflection(
            ctx, lt.baseX, lt.waterY, tx, ty + lt.r * 0.16,
            lt.bend + sway * 0.35, lerp(1.9, 3.3, lt.depth),
            th.isLightFog ? 0.40 : 0.46, lt.seed + 5, vComp
          );
          const reflTopY = lt.waterY + stemH * vComp - lt.r * 0.36;
          if (reflTopY < this.height) {
            this._drawRippleBlobReflectionSprite(
              ctx, lt._reflSprite, tx, reflTopY,
              lt.isBud ? lt.r * 0.66 : lt.r * 1.14, lt.isBud ? lt.r * 0.88 : lt.r * 1.12,
              lt.isBud ? (th.isLightFog ? 0.36 : 0.42) : (th.isLightFog ? 0.60 : 0.66),
              lt.isBud ? 5.0 : 12.5, lt.seed + 71, true, "flower"
            );
            if (!lt.isBud && lt._heartReflSprite) {
              this._drawRippleBlobReflectionSprite(
                ctx, lt._heartReflSprite, tx, reflTopY + lt.r * 0.16,
                lt.r * 0.38, lt.r * 0.34,
                th.isLightFog ? 0.28 : 0.34, 8.5, lt.seed + 83, true, "flower"
              );
            }
          }
        } else {
          const reflTopY = ty + lt.r * 0.08;
          this._drawRippleBlobReflectionSprite(
            ctx, lt._reflSprite, tx, reflTopY,
            lt.r * 1.16, lt.r * 1.32,
            th.isLightFog ? 0.60 : 0.66, 12.0, lt.seed + 97, true, "flower"
          );
          if (lt._heartReflSprite) {
            this._drawRippleBlobReflectionSprite(
              ctx, lt._heartReflSprite, tx, reflTopY + lt.r * 0.14,
              lt.r * 0.38, lt.r * 0.34,
              th.isLightFog ? 0.30 : 0.36, 8.0, lt.seed + 109, true, "flower"
            );
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    _bakeDistantLeafSprite(dl, fogRgb) {
      if (!this._staticAtlas) return null;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ox = Math.ceil((dl.rx * 1.24) / cw) * cw + cw;
      const oy = Math.ceil((dl.ry * 1.30) / ch) * ch + ch;
      const w = ox * 2, h = oy * 2;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const pxH = Math.max(4, Math.ceil(h * spScale));

      const slot = this._staticAtlas.alloc(pxW, pxH, (sctx) => {
        sctx.scale(pxW / w, pxH / h);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center"; sctx.textBaseline = "middle";

        const alphaBase = lerp(0.68, 0.90, dl.depthNorm);
        const lDark = mixRgb(dl.isStanding ? th.leafDark : th.padDark, fogRgb, dl.fogMix);
        const lMid = mixRgb(dl.isStanding ? th.leafMid : th.padMid, fogRgb, dl.fogMix);
        const lHi = mixRgb(dl.isStanding ? th.leafHi : th.padHi, fogRgb, dl.fogMix);
        const lRim = mixRgb(th.leafRim, fogRgb, dl.fogMix * 0.92);
        const colsN = Math.ceil(w / cw), rowsN = Math.ceil(h / ch);

        for (let r = 0; r < rowsN; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = 0; col < colsN; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const dx = (cx0 - ox) / Math.max(1, dl.rx);
            const dy = (cy0 - oy) / Math.max(1, dl.ry) + (dl.isStanding ? dx * dx * 0.18 : 0);
            const ang = Math.atan2(dy, dx);
            if (!dl.isStanding) {
              let dAng = Math.abs(ang - dl.notchAng);
              if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
              if (dAng < 0.18 && Math.hypot(dx, dy) > 0.24) continue;
            }
            const ruffle = 1.0 + 0.06 * Math.sin(ang * dl.folds + dl.seed);
            const d = Math.hypot(dx, dy) / ruffle;
            if (d > 1.12) continue;
            const hv = hash3(col, r, dl.seed * 13);
            if (d > 0.92) {
              if (hv < 0.48) {
                sctx.globalAlpha = alphaBase * 0.48;
                sctx.fillStyle = rgbCss(lRim);
                sctx.fillText(".", cx0, cy0 + 1);
              }
              continue;
            }
            const sh = clamp(0.58 - d * 0.34 - dy * 0.24, 0.14, 0.92);
            const fRgb = sh < 0.48 ? mixRgb(lDark, lMid, sh / 0.48) : mixRgb(lMid, lHi, (sh - 0.48) / 0.52);
            sctx.globalAlpha = alphaBase * 0.90;
            sctx.fillStyle = rgbCss(fRgb);
            sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            sctx.fillStyle = rgbCss(mixRgb(fRgb, lRim, 0.38));
            sctx.globalAlpha = alphaBase * 0.78;
            sctx.fillText(sh > 0.56 ? ":" : ";", cx0, cy0 + 1);
          }
        }
      });
      slot.ox = ox; slot.oy = oy; slot.w = w; slot.h = h;
      return slot;
    }

    _bakeDistantLotusSprite(df, fogRgb) {
      if (!this._staticAtlas) return null;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ox = Math.ceil((df.r * 1.32) / cw) * cw + cw;
      const oyTop = Math.ceil((df.r * 1.32) / ch) * ch + ch;
      const oyBot = Math.ceil((df.r * 0.62) / ch) * ch + ch;
      const w = ox * 2, h = oyTop + oyBot;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const pxH = Math.max(4, Math.ceil(h * spScale));

      const slot = this._staticAtlas.alloc(pxW, pxH, (sctx) => {
        sctx.scale(pxW / w, pxH / h);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center"; sctx.textBaseline = "middle";

        const distPetals = [
          { a: -Math.PI * 0.5 - 1.12, len: 1.02, wid: 0.27 },
          { a: -Math.PI * 0.5 - 0.56, len: 1.06, wid: 0.28 },
          { a: -Math.PI * 0.5,        len: 1.05, wid: 0.29 },
          { a: -Math.PI * 0.5 + 0.56, len: 1.06, wid: 0.28 },
          { a: -Math.PI * 0.5 + 1.12, len: 1.02, wid: 0.27 },
        ];
        const alphaBase = lerp(0.70, 0.90, df.depthNorm);
        const pLo = mixRgb(df.isWhite ? th.whiteLo : th.pinkLo, fogRgb, df.fogMix * 0.80);
        const pMid = mixRgb(df.isWhite ? th.whiteMid : th.pinkMid, fogRgb, df.fogMix * 0.72);
        const pHi = mixRgb(df.isWhite ? th.whiteHi : th.pinkHi, fogRgb, df.fogMix * 0.66);
        const pTip = mixRgb(df.isWhite ? th.whiteTip : th.pinkTip, fogRgb, df.fogMix * 0.74);
        const pHeart = mixRgb(th.heartGold, fogRgb, df.fogMix * 0.68);
        const colsN = Math.ceil(w / cw), rowsN = Math.ceil(h / ch);

        for (let r = 0; r < rowsN; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = 0; col < colsN; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const dx = (cx0 - ox) / Math.max(1, df.r);
            const dy = (cy0 - oyTop) / Math.max(1, df.r);

            let ins = false, sh = 0.5, isEdge = false, isHeart = false, tipMix = 0;
            if (df.isBud) {
              const ev = evalPetal(dx, dy - 0.22, -Math.PI * 0.5, 1.32, 0.48);
              if (ev) {
                ins = true;
                isEdge = ev.d > 0.90;
                sh = clamp(0.70 - ev.d * 0.34 - dy * 0.18, 0.18, 0.82);
                tipMix = smoothstep(0.50, 0.96, ev.u) * 0.42;
              }
            } else {
              let best = null, secD = 9.0;
              for (let i = 0; i < distPetals.length; i++) {
                const p = distPetals[i];
                const ev = evalPetal(dx, dy - 0.04, p.a, p.len, p.wid);
                if (!ev) continue;
                if (!best || ev.d < best.d) {
                  if (best) secD = Math.min(secD, best.d);
                  best = ev;
                } else {
                  secD = Math.min(secD, ev.d);
                }
              }
              const cupBase = Math.hypot(dx / 0.55, (dy - 0.05) / 0.24);
              if (best && best.d <= 1.12) {
                ins = true;
                isEdge = best.d > 0.90;
                const seam = secD < 1.05 ? (1.05 - secD) * 0.28 : 0;
                sh = clamp(0.74 - best.d * 0.28 - seam - best.u * 0.14, 0.20, 0.82);
                tipMix = smoothstep(0.56, 0.96, best.u) * (df.isWhite ? 0.14 : 0.46);
              } else if (cupBase <= 1.02) {
                ins = true;
                isEdge = cupBase > 0.86;
                sh = clamp(0.44 - cupBase * 0.24, 0.14, 0.58);
              }
              if (Math.hypot(dx / 0.22, (dy + 0.04) / 0.14) <= 1.0) {
                ins = true; isHeart = true; isEdge = false;
              }
            }
            if (!ins) continue;
            if (isEdge) {
              sctx.globalAlpha = alphaBase * 0.48;
              sctx.fillStyle = rgbCss(pMid);
              sctx.fillText(".", cx0, cy0 + 1);
              continue;
            }
            let fRgb = isHeart ? pHeart : (sh < 0.5 ? mixRgb(pLo, pMid, sh / 0.5) : mixRgb(pMid, pHi, (sh - 0.5) / 0.5));
            if (!isHeart && tipMix > 0.02) fRgb = mixRgb(fRgb, pTip, tipMix);
            sctx.globalAlpha = alphaBase * 0.92;
            sctx.fillStyle = rgbCss(fRgb);
            sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            sctx.fillStyle = rgbCss(mixRgb(fRgb, pHi, 0.22));
            sctx.globalAlpha = alphaBase * 0.80;
            sctx.fillText(isHeart ? ":" : (sh > 0.56 ? ";" : ":"), cx0, cy0 + 1);
          }
        }
      });
      slot.ox = ox; slot.oy = oyTop; slot.w = w; slot.h = h;
      return slot;
    }

    // 远景烟雨透视荷群（精灵渲染 + 60Hz 摇曳与波纹切丝倒影 + 预烘焙中景雾带，稳态 0 gradient！）
    _drawDistantPond(ctx) {
      const th = this.theme, t = this.time;
      const fogRgb = mixRgb(th.bgTop, th.bgMid, 0.52);

      for (const dl of this.distantLeaves) {
        const sx = dl.x + Math.sin(t * 0.65 + dl.phase) * (1.8 + dl.depthNorm * 2.0);
        this._drawRippleBlobReflectionSprite(
          ctx, dl._reflSprite, sx, dl.waterY + dl.ry * 0.24,
          dl.rx * 0.92, dl.ry * 0.95, lerp(0.28, 0.44, dl.depthNorm), 4.8, dl.seed + 17, false, "leaf"
        );
      }
      for (const df of this.distantLotuses) {
        const sx = df.topX + Math.sin(t * 0.70 + df.phase) * (1.6 + df.depthNorm * 1.8);
        this._drawRippleBlobReflectionSprite(
          ctx, df._reflSprite, sx, df.waterY + 1,
          df.isBud ? df.r * 0.72 : df.r * 0.96, df.isBud ? df.r * 0.84 : df.r * 0.92,
          lerp(0.28, 0.44, df.depthNorm), 5.0, df.seed + 41, true, "flower"
        );
      }

      for (const dl of this.distantLeaves) {
        const sway = Math.sin(t * 0.65 + dl.phase) * (1.8 + dl.depthNorm * 2.0);
        const tx = dl.x + sway;
        const ty = dl.topY + Math.cos(t * 0.55 + dl.phase) * 0.8;
        if (dl.isStanding) {
          const alphaBase = lerp(0.68, 0.90, dl.depthNorm);
          ctx.save();
          ctx.strokeStyle = rgbCss(mixRgb(th.stemCol, fogRgb, dl.fogMix * 0.85), alphaBase * 0.84);
          ctx.lineWidth = lerp(1.3, 2.0, dl.depthNorm);
          ctx.beginPath();
          ctx.moveTo(dl.x, dl.waterY);
          ctx.quadraticCurveTo((dl.x + tx) * 0.5 + dl.bend, (dl.waterY + ty) * 0.5, tx, ty + dl.ry * 0.25);
          ctx.stroke();
          ctx.restore();
        }
        const sp = dl._sprite;
        if (sp && sp.canvas) {
          ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, tx - sp.ox, ty - sp.oy, sp.w, sp.h);
        }
      }

      for (const df of this.distantLotuses) {
        const sway = Math.sin(t * 0.70 + df.phase) * (1.6 + df.depthNorm * 1.8);
        const tx = df.topX + sway;
        const ty = df.topY;
        const alphaBase = lerp(0.70, 0.90, df.depthNorm);
        ctx.save();
        ctx.strokeStyle = rgbCss(mixRgb(th.stemCol, fogRgb, df.fogMix * 0.85), alphaBase * 0.84);
        ctx.lineWidth = lerp(1.2, 1.8, df.depthNorm);
        ctx.beginPath();
        ctx.moveTo(df.x, df.waterY);
        ctx.quadraticCurveTo((df.x + tx) * 0.5 + df.bend, (df.waterY + ty) * 0.5, tx, ty + df.r * 0.14);
        ctx.stroke();
        ctx.restore();
        const sp = df._sprite;
        if (sp && sp.canvas) {
          ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, tx - sp.ox, ty - sp.oy, sp.w, sp.h);
        }
      }

      // 4. 江南烟雨中景轻岚薄雾（使用预烘焙 _mistBandSprite，稳态 0 gradient）
      if (this._mistBandSprite) {
        const W = this.width, H = this.height;
        const my = this.scene.mistBandY;
        const ma = th.isLightFog ? this.scene.mistAlpha * 1.25 : this.scene.mistAlpha;
        ctx.globalAlpha = ma;
        ctx.drawImage(this._mistBandSprite, 0, my - H * 0.15, W, H * 0.30);
      }
      ctx.globalAlpha = 1;
    }

    _bakeUpperBoughSprites() {
      if (!this.bough || !this._staticAtlas) return null;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const out = [];
      for (const sp of this.bough.sprays) {
        const a0 = sp.ang;
        const a1 = a0 + sp.bend;
        const mx = Math.cos(a0) * sp.len * 0.52;
        const my = Math.sin(a0) * sp.len * 0.52;
        const ex = Math.cos(a1) * sp.len;
        const ey = Math.sin(a1) * sp.len;
        let minX = Math.min(0, mx, ex), maxX = Math.max(0, mx, ex);
        let minY = Math.min(0, my, ey), maxY = Math.max(0, my, ey);
        for (const lf of sp.leaflets) {
          const mt = 1 - lf.t;
          const bx = 2 * mt * lf.t * mx + lf.t * lf.t * ex;
          const by = 2 * mt * lf.t * my + lf.t * lf.t * ey;
          const lx0 = bx + Math.cos(lf.ang) * lf.side;
          const ly0 = by + Math.sin(lf.ang) * lf.side;
          const pad = Math.max(lf.rx, lf.ry) * 1.25 + cw;
          if (lx0 - pad < minX) minX = lx0 - pad;
          if (lx0 + pad > maxX) maxX = lx0 + pad;
          if (ly0 - pad < minY) minY = ly0 - pad;
          if (ly0 + pad > maxY) maxY = ly0 + pad;
        }
        const ox = Math.floor(minX / cw) * cw - cw;
        const oy = Math.floor(minY / ch) * ch - ch;
        const w = Math.ceil((maxX - ox) / cw) * cw + cw;
        const h = Math.ceil((maxY - oy) / ch) * ch + ch;
        const pxW = Math.max(4, Math.ceil(w * spScale));
        const pxH = Math.max(4, Math.ceil(h * spScale));

        const slot = this._staticAtlas.alloc(pxW, pxH, (sctx) => {
          sctx.scale(pxW / w, pxH / h);
          sctx.translate(-ox, -oy);
          sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
          sctx.textAlign = "center"; sctx.textBaseline = "middle";

          sctx.strokeStyle = rgbCss(th.boughCol, 0.65);
          sctx.lineWidth = 2.4;
          sctx.beginPath(); sctx.moveTo(0, 0); sctx.quadraticCurveTo(mx, my, ex, ey); sctx.stroke();

          const bColCss = rgbCss(th.boughCol), bEdgeCss = rgbCss(th.boughEdge);
          for (const lf of sp.leaflets) {
            const mt = 1 - lf.t;
            const bx = 2 * mt * lf.t * mx + lf.t * lf.t * ex;
            const by = 2 * mt * lf.t * my + lf.t * lf.t * ey;
            const lx0 = bx + Math.cos(lf.ang) * lf.side;
            const ly0 = by + Math.sin(lf.ang) * lf.side;
            const ca = Math.cos(-lf.ang), sa = Math.sin(-lf.ang);
            const pad = Math.max(lf.rx, lf.ry) * 1.25;
            const c0 = Math.floor((lx0 - pad) / cw), c1 = Math.ceil((lx0 + pad) / cw);
            const r0 = Math.floor((ly0 - pad) / ch), r1 = Math.ceil((ly0 + pad) / ch);
            for (let r = r0; r <= r1; r++) {
              const y0 = r * ch, cy0 = y0 + ch * 0.5;
              for (let col = c0; col <= c1; col++) {
                const x0 = col * cw, cx0 = x0 + cw * 0.5;
                const dx = cx0 - lx0, dy = cy0 - ly0;
                const ux = (dx * ca - dy * sa) / lf.rx, uy = (dx * sa + dy * ca) / lf.ry;
                const d = Math.hypot(ux, uy);
                if (d > 1.15) continue;
                if (d > 0.85) {
                  sctx.globalAlpha = 0.28;
                  sctx.fillStyle = bEdgeCss;
                  sctx.fillText(".", cx0, cy0 + 1);
                  continue;
                }
                sctx.globalAlpha = clamp(0.62 - d * 0.25, 0.26, 0.64);
                sctx.fillStyle = bColCss;
                sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
                sctx.fillStyle = bEdgeCss;
                sctx.globalAlpha = 0.36;
                sctx.fillText(":", cx0, cy0 + 1);
              }
            }
          }
        });
        slot.sp = sp; slot.ox = ox; slot.oy = oy; slot.w = w; slot.h = h;
        out.push(slot);
      }
      return out;
    }

    // 贴合画面上角边缘垂下的纤细烟雨枝叶（60Hz 随风旋转精灵）
    _drawUpperBough(ctx) {
      if (!this.bough || !this._boughSprites) return;
      const t = this.time;
      for (let i = 0; i < this._boughSprites.length; i++) {
        const bs = this._boughSprites[i];
        if (!bs.canvas) continue;
        const sway = Math.sin(t * 0.85 + bs.sp.phase) * 0.05;
        ctx.save();
        ctx.translate(bs.sp.ox, bs.sp.oy);
        ctx.rotate(sway);
        ctx.drawImage(bs.canvas, bs.sx, bs.sy, bs.sw, bs.sh, bs.ox, bs.oy, bs.w, bs.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    _bakeRockSprite() {
      const rk = this.gardenRock;
      if (!rk || !this._staticAtlas) return null;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const c0 = Math.max(0, Math.floor((rk.x - rk.rx * 1.45) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((rk.x + rk.rx * 1.45) / cw));
      const r0 = Math.max(0, Math.floor((rk.y - rk.ry * 1.38) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((rk.waterY + ch * 2.5) / ch));
      const bx = Math.max(0, Math.min(c0 * cw, Math.floor(rk.x - rk.rx * 1.42) - 4));
      const by = Math.max(0, r0 * ch);
      const maxX = Math.min(this.width, Math.max((c1 + 1) * cw, Math.ceil(rk.x + rk.rx * 1.42) + 4));
      const maxY = Math.min(this.height, Math.max((r1 + 1) * ch, Math.ceil(rk.waterY + 28)));
      const w = Math.max(cw, maxX - bx), h = Math.max(ch, maxY - by);
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const pxH = Math.max(4, Math.ceil(h * spScale));

      const slot = this._staticAtlas.alloc(pxW, pxH, (sctx) => {
        sctx.scale(pxW / w, pxH / h);
        sctx.translate(-bx, -by);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center"; sctx.textBaseline = "middle";

        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const localWaterY = rk.waterY + Math.sin(cx0 * 0.032 + rk.phase) * 7 + Math.cos(cx0 * 0.075) * 2.5;
            const belowWater = (cy0 - localWaterY) / (ch * 2.4);
            if (belowWater > 1.0) continue;

            const dy = (cy0 - rk.y) / rk.ry;
            const tiltX = rk.lean * (dy < 0 ? -dy : dy * 0.35);
            const baseSpread = 1.0 + Math.max(0, dy) * 0.36;
            const dx = ((cx0 - rk.x) / rk.rx - tiltX) / baseSpread;
            const ang = Math.atan2(dy, dx);
            const contour = 1.0
              + rk.jagged * Math.sin(ang * 2.0 + rk.phase + rk.shoulderShift)
              + rk.jagged * 0.62 * Math.cos(ang * 3.0 - rk.phase * 1.4)
              + rk.jagged * 0.32 * Math.sin(ang * 5.0 + rk.seed);
            const d = Math.hypot(dx, dy * 0.96) / contour;
            if (d > 1.12) continue;

            const hv = hash3(col, r, rk.seed * 17);
            const waterFade = belowWater > 0 ? smoothstep(1.0, 0.0, belowWater) : 1.0;
            const wetSpec = clamp(0.58 - d * d * 0.44 - clamp(dy, -1, 1) * 0.30 - dx * 0.26, 0.06, 0.94);

            if (d > 0.94) {
              if (hv < 0.50) {
                sctx.globalAlpha = 0.42 * waterFade;
                sctx.fillStyle = rgbCss(th.rockHi);
                sctx.fillText(":", cx0, cy0 + 1);
              }
              continue;
            }
            const fRgb = wetSpec < 0.52 ? mixRgb(th.rockLo, th.rockMid, wetSpec / 0.52) : mixRgb(th.rockMid, th.rockHi, (wetSpec - 0.52) / 0.48);
            const submergedRgb = belowWater > 0 ? mixRgb(fRgb, th.waterTint, belowWater * 0.65) : fRgb;
            sctx.globalAlpha = 0.96 * waterFade;
            sctx.fillStyle = rgbCss(submergedRgb);
            sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);

            const isWaterline = Math.abs(cy0 - localWaterY) < ch * 0.72;
            sctx.fillStyle = isWaterline
              ? rgbCss(th.rippleHi)
              : rgbCss(mixRgb(submergedRgb, th.dewCol, wetSpec > 0.72 ? 0.46 : 0.20));
            sctx.globalAlpha = clamp((isWaterline ? 0.54 : (0.38 + wetSpec * 0.42)) * waterFade, 0.16, 0.84);
            sctx.fillText(isWaterline ? "~" : (wetSpec > 0.78 && hv < 0.28 ? "*" : ROCK_GLYPHS[Math.floor(hv * ROCK_GLYPHS.length)]), cx0, cy0 + 1);
          }
        }
        sctx.globalAlpha = 1;
        for (let k = 0; k < 2; k++) {
          sctx.strokeStyle = rgbCss(th.rippleHi, (th.isLightFog ? 0.34 : 0.28) * (1 - k * 0.38));
          sctx.lineWidth = 1.2;
          sctx.beginPath();
          const ryArc = 8 + k * 7;
          const rxArc = rk.rx * (1.22 + k * 0.14);
          sctx.ellipse(rk.x, rk.waterY + 2 + k * 6, rxArc, ryArc, 0, 0.04 * Math.PI, 0.96 * Math.PI);
          sctx.stroke();
        }
      });
      slot.x = bx; slot.y = by; slot.w = w; slot.h = h;
      return slot;
    }

    // 天然非对称湿润太湖暗石（预烘焙精灵）
    _drawGardenRock(ctx) {
      const sp = this._rockSprite;
      if (!sp || !sp.canvas) return;
      ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, sp.x, sp.y, sp.w, sp.h);
    }

    // 丝滑连贯的屏幕空间椭圆同心雨纹（60Hz 实时动态 + 预建颜色 LUT 零每帧字符串分配）
    _drawRainRipples(ctx) {
      const cw = this.cw, ch = this.ch, th = this.theme, tick = Math.floor(this.time * 3.5);
      const css = this._themeCss;
      const RING_CH = ["~", "-", ":", ";", "."];
      const fogMul = th.isLightFog ? 0.74 : 0.84;

      for (const rp of this.ripples) {
        const life = clamp(1 - rp.r / rp.maxR, 0, 1);
        if (life <= 0.04 || rp.r < 22) continue;
        const activeRings = rp.r < 44 ? 1 : (rp.r < 68 ? Math.min(2, rp.rings) : rp.rings);
        const maxX = rp.r + cw * 2.2;
        const maxY = rp.r * rp.squash + ch * 2.2;
        const c0 = Math.max(0, Math.floor((rp.x - maxX) / cw));
        const c1 = Math.min(this.cols - 1, Math.ceil((rp.x + maxX) / cw));
        const r0 = Math.max(0, Math.floor((rp.y - maxY) / ch));
        const r1 = Math.min(this.rows - 1, Math.ceil((rp.y + maxY) / ch));
        const invSquash = 1 / rp.squash;
        const outerLim = rp.r + cw * 2.2;
        const innerLim = Math.max(6, rp.r - activeRings * cw * 3.5);
        const outerLim2 = outerLim * outerLim;
        const innerLim2 = innerLim * innerLim;
        const lifeBase = Math.pow(life, 0.68) * rp.strength * smoothstep(14, 34, rp.r) * fogMul;
        const canBox = life > 0.18 && rp.r > 28;
        const bandW = cw * 1.06;

        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          const ey = (cy0 - rp.y) * invSquash;
          const ey2 = ey * ey;
          if (ey2 > outerLim2) continue;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const ex = cx0 - rp.x;
            const d2 = ex * ex + ey2;
            if (d2 > outerLim2 || d2 < innerLim2) continue;
            const d = Math.sqrt(d2);
            const scaleAtAng = Math.hypot(ex / d, (ey / d) * rp.squash);

            let peak = 0, ringIdx = 0;
            for (let k = 0; k < activeRings; k++) {
              const tr = rp.r - k * (cw * 2.8);
              if (tr < 10) continue;
              const pxDiff = Math.abs(d - tr) * scaleAtAng;
              if (pxDiff < bandW) {
                const p = (1 - pxDiff / bandW) * (1 - k * 0.22);
                if (p > peak) { peak = p; ringIdx = k; }
              }
            }
            if (peak < 0.16) continue;

            const a = clamp(peak * lifeBase, 0.10, 0.84);
            const acc = ringIdx === 0 && peak > 0.72 ? this._pickAccent(col, r, 73, tick, 0.045) : null;
            const colCss = acc || (th.isLightFog
              ? (ringIdx === 0 ? css.rippleMid : css.rippleHi)
              : css.rippleMix[clamp(Math.round(peak * 16), 0, 16)]);
            ctx.fillStyle = colCss;
            if (canBox && peak > 0.48) {
              ctx.globalAlpha = a * 0.42;
              ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            }
            ctx.globalAlpha = a;
            ctx.fillText(RING_CH[ringIdx === 0 && peak > 0.60 ? 0 : (peak > 0.38 ? 2 : 4)], cx0, cy0 + 1);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    _bakeFloatingPadSprite(pd) {
      if (!this._staticAtlas) return null;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ox = Math.ceil((pd.rx * 1.24) / cw) * cw + cw;
      const oy = Math.ceil((pd.ry * 1.24) / ch) * ch + ch;
      const w = ox * 2, h = oy * 2;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const pxH = Math.max(4, Math.ceil(h * spScale));

      const slot = this._staticAtlas.alloc(pxW, pxH, (sctx) => {
        sctx.scale(pxW / w, pxH / h);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center"; sctx.textBaseline = "middle";
        const colsN = Math.ceil(w / cw), rowsN = Math.ceil(h / ch);

        for (let r = 0; r < rowsN; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = 0; col < colsN; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const dx = (cx0 - ox) / pd.rx, dy = (cy0 - oy) / pd.ry;
            const ang = Math.atan2(dy, dx);
            let dAng = Math.abs(ang - pd.notchAng);
            if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
            if (dAng < 0.16 && Math.hypot(dx, dy) > 0.22) continue;

            const wave = 1.0 + 0.05 * Math.sin(ang * pd.veins + pd.seed);
            const d = Math.hypot(dx, dy) / wave;
            if (d > 1.14) continue;

            const hv = hash3(col, r, pd.seed * 19);
            if (d > 0.96) {
              if (hv < 0.52) {
                sctx.globalAlpha = 0.42 * pd.depth;
                sctx.fillStyle = rgbCss(th.rippleHi);
                sctx.fillText(d < 1.05 ? ":" : ".", cx0, cy0 + 1);
              }
              continue;
            }

            const vein = Math.pow(Math.abs(Math.cos(ang * pd.veins * 0.5)), 8);
            const sh = clamp(0.66 - d * 0.42 - dy * 0.24 + vein * 0.26 + (pd.shadeBias || 0), 0.08, 0.94);
            const isDew = pd.hasDew && d < 0.65 && hv > 0.92;
            const cRgb = sh < 0.50 ? mixRgb(th.padDark, th.padMid, sh / 0.50) : mixRgb(th.padMid, th.padHi, (sh - 0.50) / 0.50);

            sctx.globalAlpha = clamp(0.78 + pd.depth * 0.20, 0.66, 0.96);
            sctx.fillStyle = isDew ? rgbCss(th.dewCol) : rgbCss(cRgb);
            sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            sctx.fillStyle = isDew ? rgbCss(th.dewCol) : rgbCss(mixRgb(cRgb, th.leafRim, vein > 0.5 ? 0.52 : 0.26));
            sctx.globalAlpha = 0.80;
            sctx.fillText(isDew ? "*" : (vein > 0.6 ? ":" : SKIN_RAMP[clamp(Math.floor(sh * SKIN_RAMP.length), 0, SKIN_RAMP.length - 1)]), cx0, cy0 + 1);
          }
        }
      });
      slot.ox = ox; slot.oy = oy; slot.w = w; slot.h = h;
      return slot;
    }

    // 浮贴水面的平展「浮荷」（预烘焙精灵 + 60Hz 水波漂移）
    _drawFloatingPad(ctx, pd) {
      const sp = pd._sprite;
      if (!sp || !sp.canvas) return;
      const t = this.time;
      const px0 = pd.x + Math.sin(t * 0.8 + pd.phase) * 4;
      const py0 = pd.y + Math.cos(t * 0.7 + pd.phase) * 1.8;
      ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, px0 - sp.ox, py0 - sp.oy, sp.w, sp.h);
    }

    // 细长挺拔微弯荷茎
    _drawStem(ctx, x0, y0, x1, y1, bend, thickness) {
      const css = this._themeCss;
      const mx = (x0 + x1) * 0.5 + bend;
      const my = (y0 + y1) * 0.5;
      ctx.save();
      ctx.strokeStyle = css.stemCol94;
      ctx.lineWidth = Math.max(2.0, thickness);
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();

      ctx.strokeStyle = css.stemHi48;
      ctx.lineWidth = Math.max(1.0, thickness * 0.42);
      ctx.beginPath(); ctx.moveTo(x0 + 1, y0); ctx.quadraticCurveTo(mx + 1, my, x1 + 1, y1); ctx.stroke();
      ctx.restore();
    }

    _bakeStandingLeafSprite(st, tick, tNow) {
      if (!this._liveAtlas) return;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ox = Math.ceil((st.rx * 1.28) / cw) * cw + cw;
      const oyTop = Math.ceil((st.ry * 1.36) / ch) * ch + ch;
      const oyBot = Math.ceil((st.ry * 1.28) / ch) * ch + ch;
      const w = ox * 2, h = oyTop + oyBot;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const pxH = Math.max(4, Math.ceil(h * spScale));

      const paintLeaf = (sctx) => {
        sctx.scale(pxW / w, pxH / h);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center"; sctx.textBaseline = "middle";

        const colsN = Math.ceil(w / cw), rowsN = Math.ceil(h / ch);
        const shadeBias = st.shadeBias || 0;
        const leafRimCss = rgbCss(th.leafRim), dewCss = rgbCss(th.dewCol);

        for (let r = 0; r < rowsN; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = 0; col < colsN; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const dx = (cx0 - ox) / st.rx;
            const cupLift = (dx * dx) * 0.24 - st.tiltSide * dx * 0.16;
            const dy = (cy0 - oyTop) / st.ry + cupLift;
            const ang = Math.atan2(dy, dx);
            const ruffle = 1.0 + 0.085 * Math.sin(ang * st.folds + st.seed + tNow * 0.5) + 0.04 * Math.cos(ang * (st.folds * 2 - 1) - st.seed);
            const d = Math.hypot(dx, dy) / ruffle;
            if (d > 1.20) continue;

            const hv = hash3(col, r, st.seed * 23 + 3);
            const hc = Math.floor(hash3(col, r, tick * 13 + st.seed) * 256);

            if (d > 0.96) {
              if (hv < clamp((1.20 - d) * 3.0, 0.14, 0.78)) {
                sctx.globalAlpha = clamp((1.20 - d) * 2.2, 0.16, 0.68);
                sctx.fillStyle = leafRimCss;
                sctx.fillText(d < 1.07 ? EDGE_HEAVY[hc % 2] : EDGE_LIGHT[hc % 3], cx0, cy0 + 1);
              }
              continue;
            }

            const vein = Math.pow(Math.abs(Math.cos(ang * 5.5 + st.seed * 0.1)), 7);
            const isRimLip = d > 0.76 && dy < 0.22;
            const sh = clamp(0.36 + d * 0.34 - dy * 0.25 + vein * 0.24 + (isRimLip ? 0.20 : 0) + shadeBias, 0.08, 0.94);
            const acc = isRimLip ? this._pickAccent(col, r, st.seed, tick, 0.05) : null;
            const fRgb = sh < 0.48
              ? mixRgb(th.leafDark, th.leafMid, sh / 0.48)
              : (sh < 0.82 ? mixRgb(th.leafMid, th.leafHi, (sh - 0.48) / 0.34) : mixRgb(th.leafHi, th.leafRim, (sh - 0.82) / 0.18));

            sctx.globalAlpha = 0.95;
            sctx.fillStyle = acc || rgbCss(fRgb);
            sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            sctx.fillStyle = acc ? dewCss : rgbCss(mixRgb(fRgb, th.leafRim, vein > 0.5 || isRimLip ? 0.52 : 0.26));
            sctx.globalAlpha = 0.82;
            sctx.fillText(vein > 0.62 ? ":" : SKIN_RAMP[clamp(Math.floor(sh * SKIN_RAMP.length), 0, SKIN_RAMP.length - 1)], cx0, cy0 + 1);
          }
        }
        sctx.globalAlpha = 1;
      };

      if (this._liveAtlas.isBatching) {
        const slot = this._liveAtlas.alloc(pxW, pxH, paintLeaf);
        slot.ox = ox; slot.oy = oyTop; slot.w = w; slot.h = h;
        st._sprite = slot;
      } else if (st._sprite && st._sprite.canvas && st._sprite.sw === pxW && st._sprite.sh === pxH) {
        this._liveAtlas.repaintSlot(st._sprite, paintLeaf);
      } else {
        this._entitySpritesDirty = true;
      }
    }

    // 宽大优雅的「卷边伞状立荷」（60Hz 实时荷茎+叶下精灵阴影+轮询活码叶精灵+60Hz 滚动水珠，稳态 0 gradient！）
    _drawStandingLeaf(ctx, st) {
      const th = this.theme, t = this.time, css = this._themeCss;
      const sway = this._swayOffset(st.topX, st.topY, st.phase, 9 * st.depth);
      const tx = st.topX + sway;
      const ty = st.topY + st.nod * 9;

      this._drawStem(ctx, st.baseX, st.waterY, tx, ty + st.ry * 0.32, st.bend + sway * 0.35, lerp(2.2, 4.0, st.depth));

      if (this._leafAoSprite) {
        const aoRx = st.rx * 1.06, aoRy = st.ry * 0.72;
        ctx.globalAlpha = th.isLightFog ? 0.28 : 0.40;
        ctx.drawImage(this._leafAoSprite, tx - aoRx, ty + st.ry * 0.36 - aoRy, aoRx * 2, aoRy * 2);
        ctx.globalAlpha = 1;
      }

      const sp = st._sprite;
      if (sp && sp.canvas) {
        ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, tx - sp.ox, ty - sp.oy, sp.w, sp.h);
      }

      ctx.fillStyle = css.dewCol;
      for (const dw of st.dews) {
        const roll = Math.sin(t * 1.6 + dw.phase) * 0.06;
        const wx = tx + (dw.lx + roll) * st.rx;
        const wy = ty + (dw.ly + Math.abs(roll) * 0.4) * st.ry;
        const tw = 0.60 + 0.35 * Math.sin(t * 3.0 + dw.phase);
        ctx.globalAlpha = clamp(tw, 0.44, 0.92);
        ctx.fillText(dw.big ? "o" : "*", wx, wy);
      }
      ctx.globalAlpha = 1;
    }

    _bakeLotusSprite(lt, tick) {
      if (!this._liveAtlas) return;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ox = Math.ceil((lt.r * 1.36) / cw) * cw + cw;
      const oyTop = Math.ceil((lt.r * 1.36) / ch) * ch + ch;
      const oyBot = Math.ceil((lt.r * 0.66) / ch) * ch + ch;
      const w = ox * 2, h = oyTop + oyBot;
      const spScale = Math.min(1, Math.max(0.70, this._bufScaleX));
      const pxW = Math.max(4, Math.ceil(w * spScale));
      const pxH = Math.max(4, Math.ceil(h * spScale));

      const paintLotus = (sctx) => {
        sctx.scale(pxW / w, pxH / h);
        sctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        sctx.textAlign = "center"; sctx.textBaseline = "middle";

        const pLo = lt.isWhite ? th.whiteLo : th.pinkLo;
        const pMid = lt.isWhite ? th.whiteMid : th.pinkMid;
        const pHi = lt.isWhite ? th.whiteHi : th.pinkHi;
        const pTip = lt.isWhite ? th.whiteTip : th.pinkTip;
        const edgeCss = rgbCss(mixRgb(pLo, pMid, 0.62));
        const colsN = Math.ceil(w / cw), rowsN = Math.ceil(h / ch);

        const outerPetals = [
          { a: -Math.PI * 0.5 - 1.36, len: 1.06, wid: 0.23 },
          { a: -Math.PI * 0.5 - 0.90, len: 1.08, wid: 0.24 },
          { a: -Math.PI * 0.5 - 0.44, len: 1.05, wid: 0.25 },
          { a: -Math.PI * 0.5,        len: 1.02, wid: 0.25 },
          { a: -Math.PI * 0.5 + 0.44, len: 1.05, wid: 0.25 },
          { a: -Math.PI * 0.5 + 0.90, len: 1.08, wid: 0.24 },
          { a: -Math.PI * 0.5 + 1.36, len: 1.06, wid: 0.23 },
        ];
        const innerPetals = [
          { a: -Math.PI * 0.5 - 0.66, len: 0.78, wid: 0.22 },
          { a: -Math.PI * 0.5 - 0.23, len: 0.84, wid: 0.23 },
          { a: -Math.PI * 0.5 + 0.23, len: 0.84, wid: 0.23 },
          { a: -Math.PI * 0.5 + 0.66, len: 0.78, wid: 0.22 },
        ];

        for (let r = 0; r < rowsN; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = 0; col < colsN; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const dx = (cx0 - ox) / lt.r;
            const dy = (cy0 - oyTop) / lt.r;

            let ins = false, sh = 0.5, isHeart = false, isPod = false, isEdge = false, tipMix = 0;
            if (lt.isBud) {
              const ev = evalPetal(dx, dy - 0.24, -Math.PI * 0.5, 1.35, 0.46);
              if (ev) {
                ins = true;
                isEdge = ev.d > 0.92;
                const ribLight = (1 - ev.d) * 0.26 - ev.side * 0.12;
                sh = clamp(0.46 + ribLight + (1 - ev.u) * 0.14 - Math.max(0, dy) * 0.25, 0.14, 0.84);
                tipMix = smoothstep(0.48, 0.96, ev.u) * (lt.isWhite ? 0.16 : 0.55);
              }
            } else {
              let bestIn = null, secInD = 9.0;
              for (let i = 0; i < innerPetals.length; i++) {
                const p = innerPetals[i];
                const ev = evalPetal(dx, dy - 0.08, p.a, p.len, p.wid);
                if (!ev) continue;
                if (!bestIn || ev.d < bestIn.d) {
                  if (bestIn) secInD = Math.min(secInD, bestIn.d);
                  bestIn = ev;
                } else {
                  secInD = Math.min(secInD, ev.d);
                }
              }
              let bestOut = null, secOutD = 9.0;
              for (let i = 0; i < outerPetals.length; i++) {
                const p = outerPetals[i];
                const ev = evalPetal(dx, dy - 0.04, p.a, p.len, p.wid);
                if (!ev) continue;
                if (!bestOut || ev.d < bestOut.d) {
                  if (bestOut) secOutD = Math.min(secOutD, bestOut.d);
                  bestOut = ev;
                } else {
                  secOutD = Math.min(secOutD, ev.d);
                }
              }
              const cupBase = Math.hypot(dx / 0.56, (dy - 0.07) / 0.25);

              if (bestIn && bestIn.d <= 1.0) {
                ins = true;
                const seamShadow = secInD < 1.06 ? (1.06 - secInD) * 0.34 : 0;
                const edgeShade = smoothstep(0.60, 1.0, bestIn.d) * 0.24;
                const rootShade = (1 - smoothstep(0.0, 0.34, bestIn.u)) * 0.22;
                const sideLight = -bestIn.side * 0.09;
                sh = clamp(0.76 - edgeShade - seamShadow - rootShade + sideLight, 0.28, 0.88);
                tipMix = smoothstep(0.60, 0.98, bestIn.u) * (lt.isWhite ? 0.14 : 0.44);
              } else if (bestOut && bestOut.d <= 1.15) {
                ins = true;
                isEdge = bestOut.d > 0.94;
                const seamShadow = secOutD < 1.08 ? (1.08 - secOutD) * 0.30 : 0;
                const innerCast = bestIn && bestIn.d < 1.32 ? (1.32 - bestIn.d) * 0.38 : 0;
                const edgeShade = smoothstep(0.55, 0.98, bestOut.d) * 0.24;
                const rootShade = (1 - smoothstep(0.0, 0.36, bestOut.u)) * 0.26;
                const droopShade = Math.max(0, dy + 0.06) * 0.28;
                sh = clamp(0.66 - edgeShade - seamShadow - innerCast - rootShade - droopShade - bestOut.side * 0.07, 0.14, 0.78);
                tipMix = smoothstep(0.56, 0.96, bestOut.u) * (lt.isWhite ? 0.18 : 0.56);
              } else if (cupBase <= 1.06) {
                ins = true;
                isEdge = cupBase > 0.90;
                sh = clamp(0.38 - cupBase * 0.22 - Math.max(0, dy) * 0.20, 0.10, 0.48);
              }

              const hDist = Math.hypot(dx / 0.24, (dy + 0.05) / 0.15);
              if (hDist <= 1.0) {
                ins = true; isHeart = true; isEdge = false;
                isPod = hDist < 0.44 && dy > -0.09;
              }
            }

            if (!ins) continue;
            const hc = Math.floor(hash3(col, r, tick * 11 + lt.seed) * 256);

            if (isEdge) {
              sctx.globalAlpha = 0.56;
              sctx.fillStyle = edgeCss;
              sctx.fillText(hc % 2 === 0 ? ":" : ".", cx0, cy0 + 1);
              continue;
            }

            const acc = !isHeart ? this._pickAccent(col, r, lt.seed, tick, 0.035) : null;
            let fRgb;
            if (isHeart) {
              fRgb = isPod ? th.heartPod : th.heartGold;
            } else {
              fRgb = sh < 0.52 ? mixRgb(pLo, pMid, sh / 0.52) : mixRgb(pMid, pHi, (sh - 0.52) / 0.48);
              if (tipMix > 0.02) fRgb = mixRgb(fRgb, pTip, tipMix);
            }

            sctx.globalAlpha = 0.96;
            sctx.fillStyle = acc || rgbCss(fRgb);
            sctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);

            const glyphRgb = isHeart
              ? mixRgb(fRgb, [242, 224, 152], 0.34)
              : (acc ? mixRgb(fRgb, pHi, 0.25) : mixRgb(fRgb, pHi, sh > 0.58 ? 0.24 : 0.18));
            sctx.fillStyle = rgbCss(glyphRgb);
            sctx.globalAlpha = isHeart ? 0.86 : 0.80;
            const rampIdx = clamp(Math.floor(sh * (SKIN_RAMP.length - 1)), 0, SKIN_RAMP.length - 2);
            sctx.fillText(isHeart ? (isPod ? "o" : ":") : SKIN_RAMP[rampIdx], cx0, cy0 + 1);
          }
        }
        sctx.globalAlpha = 1;
      };

      if (this._liveAtlas.isBatching) {
        const slot = this._liveAtlas.alloc(pxW, pxH, paintLotus);
        slot.ox = ox; slot.oy = oyTop; slot.w = w; slot.h = h;
        lt._sprite = slot;
      } else if (lt._sprite && lt._sprite.canvas && lt._sprite.sw === pxW && lt._sprite.sh === pxH) {
        this._liveAtlas.repaintSlot(lt._sprite, paintLotus);
      } else {
        this._entitySpritesDirty = true;
      }
    }

    // 湿润温雅的解剖级重瓣盛放粉/白莲花（60Hz 实时花茎+花托精灵阴影+轮询活码莲花精灵，稳态 0 gradient！）
    _drawLotus(ctx, lt) {
      const th = this.theme, t = this.time;
      const sway = lt.isWaterLily ? Math.sin(t * 0.8 + lt.phase) * 3 : this._swayOffset(lt.topX, lt.topY, lt.phase, 8 * lt.depth);
      const tx = lt.topX + sway;
      const ty = lt.topY + (lt.isWaterLily ? Math.cos(t * 0.7 + lt.phase) * 1.5 : 0);

      if (!lt.isWaterLily) {
        this._drawStem(ctx, lt.baseX, lt.waterY, tx, ty + lt.r * 0.16, lt.bend + sway * 0.35, lerp(2.0, 3.5, lt.depth));
      }

      if (!lt.isBud && this._lotusShadowSprite) {
        const sdR = lt.r * 0.92;
        ctx.globalAlpha = th.isLightFog ? 0.18 : 0.28;
        ctx.drawImage(this._lotusShadowSprite, tx - sdR, ty + lt.r * 0.18 - sdR * 0.42, sdR * 2, sdR * 0.84);
        ctx.globalAlpha = 1;
      }

      const sp = lt._sprite;
      if (sp && sp.canvas) {
        ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, tx - sp.ox, ty - sp.oy, sp.w, sp.h);
      }
    }

    _renderScene(ctx) {
      const cw = this.cw, th = this.theme;
      if (this._themeSpritesDirty) this._rebuildThemeSprites();
      if (this._staticBgDirty) this._rebuildStaticWaterBg();
      if (this._entitySpritesDirty) {
        this._rebuildEntitySprites();
      } else {
        // 错峰轮询刷新：偶数帧刷 1 片立荷（~2Hz 精准匹配原版 tick），每 3 帧奇数槽刷 1 朵莲花（~3Hz），削平 p95！
        if ((this._frameIdx & 1) === 0 && this.standing.length > 0) {
          const stIdx = (this._frameIdx >> 1) % this.standing.length;
          this._bakeStandingLeafSprite(this.standing[stIdx], Math.floor(this.time * 2.0), this.time);
        } else if ((this._frameIdx % 3) === 1 && this.lotuses.length > 0) {
          const ltIdx = Math.floor(this._frameIdx / 3) % this.lotuses.length;
          this._bakeLotusSprite(this.lotuses[ltIdx], Math.floor(this.time * 2.2));
        }
      }
      this._frameIdx++;

      ctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      this._drawWaterBackdrop(ctx);
      this._drawDistantPond(ctx);
      this._drawPondReflections(ctx);
      this._drawUpperBough(ctx);
      this._drawGardenRock(ctx);
      this._drawRainRipples(ctx);
      for (const pd of this.pads) this._drawFloatingPad(ctx, pd);

      const items = [];
      for (const st of this.standing) items.push({ kind: "leaf", depth: st.depth, obj: st });
      for (const lt of this.lotuses) items.push({ kind: "lotus", depth: lt.depth + (lt.isBud ? 0.01 : 0.04), obj: lt });
      items.sort((a, b) => a.depth - b.depth);
      for (const it of items) {
        if (it.kind === "leaf") this._drawStandingLeaf(ctx, it.obj);
        else this._drawLotus(ctx, it.obj);
      }

      const css = this._themeCss;
      ctx.save();
      ctx.fillStyle = css.dewCol;
      ctx.globalAlpha = 0.88;
      for (const dr of this.drips) {
        ctx.fillText("o", dr.x, dr.y);
      }

      const rainMul = clamp(this.opts.rainIntensity != null ? this.opts.rainIntensity : 1.0, 0.2, 2.0);
      const activeRain = Math.min(this.rain.length, Math.round(this.rain.length * clamp(rainMul, 0.25, 1.0)));
      ctx.strokeStyle = css.rainCol;
      ctx.lineWidth = 1.05;
      const fogRainMul = th.isLightFog ? 0.56 : 0.72;
      for (let i = 0; i < activeRain; i++) {
        const rn = this.rain[i];
        ctx.globalAlpha = rn.alpha * fogRainMul;
        ctx.beginPath();
        ctx.moveTo(rn.x, rn.y);
        ctx.lineTo(rn.x - rn.vx * 0.045, rn.y - rn.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 零 getImageData 实时低分电子包浆（动态贴合摇曳荷叶零残影 + 离线微噪纹 Pattern！）
    _updatePatinaFrame() {
      if (!this._patinaCanvas || !this._patinaCtx || !this._blurCanvas) return false;
      const pw = this._patinaCanvas.width, ph = this._patinaCanvas.height;
      if (pw < 16 || ph < 12) return false;
      const pctx = this._patinaCtx;
      pctx.globalCompositeOperation = "source-over";
      pctx.globalAlpha = 1;
      pctx.imageSmoothingEnabled = true;
      pctx.clearRect(0, 0, pw, ph);
      pctx.drawImage(this._blurCanvas, 0, 0, pw, ph);
      if (this._patinaNoisePattern) {
        pctx.globalAlpha = 0.22;
        pctx.fillStyle = this._patinaNoisePattern;
        pctx.fillRect(0, 0, pw, ph);
        pctx.globalAlpha = 1;
      }
      return true;
    }

    render() {
      const ctx = this.ctx, W = this.width, H = this.height, th = this.theme;
      if (!this.opts.copyBlur || !this._bufCtx || !this._bufCanvas) { this._renderScene(ctx); return; }
      const k = this._mapBlurLevel(this.opts.blurLevel);
      const isLight = Boolean(th.isLightFog);
      this._renderScene(this._bufCtx);

      const blW = this._blurCanvas.width, blH = this._blurCanvas.height;
      if (this._blurCtx) {
        this._blurCtx.imageSmoothingEnabled = true;
        this._blurCtx.clearRect(0, 0, blW, blH);
        this._blurCtx.drawImage(this._bufCanvas, 0, 0, blW, blH);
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
      const hasPatina = this._updatePatinaFrame();

      // 精确匹配原混合权重（k <= 1.18 完全保持原公式；k > 1.25 平滑增强柔和深度且零网格）
      const extraStart = 1.25;
      const ex = k > extraStart ? clamp((k - extraStart) / (1.65 - extraStart), 0, 1) : 0;
      let sharpA = clamp(1.0 - Math.max(0, k - 0.68) * 0.96, 0.14, 1.0);
      const a1 = clamp((k - 0.05) * 0.84, 0.10, 0.82);
      const aPat = hasPatina ? clamp(0.08 + k * 0.08, 0.07, 0.20) * (isLight ? 0.68 : 1.0) : 0;
      let mix2 = clamp((k - 0.24) * 0.88, 0, 0.78);
      let mix3 = clamp((k - 0.62) * 0.80, 0, 0.70);
      if (ex > 0) {
        sharpA = clamp(sharpA - ex * (isLight ? 0.10 : 0.07), 0.07, 1.0);
        mix2 = clamp(mix2 + ex * 0.10, 0, 0.88);
        mix3 = clamp(mix3 + ex * 0.15, 0, 0.85);
      }

      // 在低分 _blurMixCanvas 上代数等价合并 blur1 -> patina -> blur2 -> blur3
      let aTotal = a1;
      if (this._blurMixCtx && this._blurMixCanvas) {
        const mctx = this._blurMixCtx;
        mctx.save();
        mctx.globalCompositeOperation = "source-over";
        mctx.globalAlpha = 1;
        mctx.imageSmoothingEnabled = true;
        mctx.clearRect(0, 0, blW, blH);
        mctx.drawImage(this._blurCanvas, 0, 0, blW, blH);
        if (aPat > 0.005) {
          const aNext = 1 - (1 - aTotal) * (1 - aPat);
          mctx.imageSmoothingEnabled = true;
          mctx.globalAlpha = clamp(aPat / aNext, 0, 1);
          mctx.drawImage(this._patinaCanvas, 0, 0, blW, blH);
          aTotal = aNext;
        }
        if (this._blur2Canvas && mix2 > 0.01) {
          const aNext = 1 - (1 - aTotal) * (1 - mix2);
          mctx.globalAlpha = clamp(mix2 / aNext, 0, 1);
          mctx.drawImage(this._blur2Canvas, 0, 0, blW, blH);
          aTotal = aNext;
        }
        if (this._blur3Canvas && mix3 > 0.01) {
          const aNext = 1 - (1 - aTotal) * (1 - mix3);
          mctx.globalAlpha = clamp(mix3 / aNext, 0, 1);
          mctx.drawImage(this._blur3Canvas, 0, 0, blW, blH);
          if (ex > 0.01) {
            const off = ex * 5.2 * (blW / W);
            const pad = Math.ceil(Math.abs(off)) + 2;
            mctx.globalAlpha = clamp((mix3 * 0.34 * ex) / aNext, 0, 0.36);
            mctx.drawImage(this._blur3Canvas, off - pad, off * 0.5 - pad, blW + pad * 2, blH + pad * 2);
            mctx.drawImage(this._blur3Canvas, -off - pad, -off * 0.5 - pad, blW + pad * 2, blH + pad * 2);
          }
          aTotal = aNext;
        }
        mctx.restore();
      }

      // 直接在 _bufCanvas 上原地完成柔焦 + 暗底柔光 + 缓存暗角合成（对标 13 号，省掉整屏 copy 与 2 次多余 lighter！）
      const bw = this._bufCanvas.width, bh = this._bufCanvas.height;
      const bctx = this._bufCtx;
      bctx.save();
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.globalCompositeOperation = "source-over";
      bctx.imageSmoothingEnabled = true;

      if (sharpA < 0.999) {
        bctx.globalAlpha = 1 - sharpA;
        bctx.fillStyle = this._themeCss ? this._themeCss.bgBot : rgbCss(th.bgBot);
        bctx.fillRect(0, 0, bw, bh);
      }

      if (this._blurMixCanvas && aTotal > 0.01) {
        bctx.globalAlpha = clamp(aTotal, 0.08, 0.99);
        bctx.drawImage(this._blurMixCanvas, 0, 0, bw, bh);
      }

      if (!isLight) {
        const kGlow = Math.min(k, 1.28);
        const glowA = 0.055 + 0.042 * kGlow;
        if (this._blurCanvas) {
          bctx.globalCompositeOperation = "lighter";
          bctx.globalAlpha = clamp(glowA + 0.075, 0.08, 0.34);
          bctx.drawImage(this._blurCanvas, 0, 0, bw, bh);
        }

        const crushKey = `${this.opts.theme}|${k.toFixed(3)}`;
        if (this._crushDirty || this._crushKey !== crushKey) this._rebuildCrushCache(k);
        if (this._crushCanvas) {
          bctx.globalCompositeOperation = "multiply";
          bctx.globalAlpha = 1;
          bctx.drawImage(this._crushCanvas, 0, 0, bw, bh);
        }
      }
      bctx.restore();

      // 主画布 1 次不透明 blit + 极轻无周期胶片微粒（彻底无 3px 扫描线）
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this._bufCanvas, 0, 0, W, H);
      if (this._grainPattern) { ctx.fillStyle = this._grainPattern; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }

    _renderIfPaused() { if (this.paused && !this.disposed && this.scene) this.render(); }
    _loop = (ts) => {
      if (this.disposed || this.paused) { this.rafId = 0; return; }
      const fps = this.opts.targetFps || 60;
      if (fps > 0 && fps < 144 && this.lastRenderTs && (ts - this.lastRenderTs) < (1000 / fps - 1.5)) { this.rafId = requestAnimationFrame(this._loop); return; }
      this.lastRenderTs = ts;
      const rawDt = this.lastTs ? (ts - this.lastTs) / 1000 : (1 / 60); this.lastTs = ts;
      const dt = clamp(rawDt > 0 ? rawDt : (1 / 60), 0.001, 0.05);
      const sc = clamp(this.opts.speedScale != null ? this.opts.speedScale : 1.0, 0.2, 2.5);
      try {
        let rem = dt * sc;
        while (rem > 0.0001) {
          const s = Math.min(rem, 0.045);
          this.time += s; this._stepWorld(s); rem -= s;
        }
        this.render();
      } catch (err) {
        if (typeof console !== "undefined" && console.error) console.error("[AsciiLotusRain]", err);
      }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop); else this.rafId = 0;
    };

    step(dt) { const s = clamp(dt || (1 / 60), 0.001, 0.05); this.time += s; this._stepWorld(s); }
    start() { if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") { this.lastTs = 0; this.lastRenderTs = 0; this.rafId = requestAnimationFrame(this._loop); } }
    setPaused(f) { const n = Boolean(f); if (this.paused === n) return this.paused; this.paused = n; if (n) { if (this.rafId && typeof cancelAnimationFrame !== "undefined") { cancelAnimationFrame(this.rafId); this.rafId = 0; } } else { this.lastTs = 0; this.lastRenderTs = 0; this.start(); } return this.paused; }
    setTheme(n) {
      this.opts.theme = n;
      this.theme = this._resolveTheme(n);
      this._themeSpritesDirty = true;
      this._staticBgDirty = true;
      this._shimmerDirty = true;
      this._crushDirty = true;
      this._entitySpritesDirty = true;
      this._renderIfPaused();
    }
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 26), 1, 99);
      if (this.opts.seed === next && this.scene) return;
      this.opts.seed = next;
      this._buildSeededPond();
      this._renderIfPaused();
    }
    setSpeedScale(v) { const n = Number(v); this.opts.speedScale = clamp(Number.isFinite(n) ? n : 1.20, 0.2, 2.5); }
    setAccentRate(v) {
      const n = Number(v);
      this.opts.accentRate = clamp(Number.isFinite(n) ? n : 1.24, 0, 2.5);
      this._entitySpritesDirty = true;
      this._renderIfPaused();
    }
    setRainIntensity(v) { const n = Number(v); this.opts.rainIntensity = clamp(Number.isFinite(n) ? n : 1.0, 0.2, 2.0); }
    setPointerEnabled(f) { this.opts.pointer = Boolean(f); if (!f) this.pointer.active = false; }
    setCopyBlur(f) {
      const next = Boolean(f);
      if (this.opts.copyBlur === next) return;
      this.opts.copyBlur = next;
      if (this.canvas && this.ctx && this.width > 0 && this.height > 0) {
        const dpr = next ? 1 : Math.min(2, this.opts.dpr || 1);
        const tw = Math.round(this.width * dpr);
        const th = Math.round(this.height * dpr);
        if (this.canvas.width !== tw || this.canvas.height !== th) {
          this.canvas.width = tw;
          this.canvas.height = th;
        }
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      this._renderIfPaused();
    }
    setBlurLevel(v) { const n = Number(v); this.opts.blurLevel = clamp(Number.isFinite(n) ? n : 1.0, 0.10, 1.60); this._crushDirty = true; this._renderIfPaused(); }
    setBlockScale(v) { this.opts.blockScale = clamp(Number(v) || 1.0, 0.50, 1.50); this.resize(); }
    setBrightness(v) { const b = clamp(Number(v) || 1, 0.5, 1.5); this.opts.brightness = b; if (this.canvas && this.canvas.style) this.canvas.style.filter = Math.abs(b - 1) < 0.005 ? "" : `brightness(${b.toFixed(2)})`; this._renderIfPaused(); }
    setTargetFps(fps) { this.opts.targetFps = clamp(Number(fps) || 60, 10, 144); }

    _bindEvents() {
      if (typeof window === "undefined") return;
      this._onMove = (e) => {
        if (!this.opts.pointer) return;
        const r = this.canvas.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
        const now = performance.now ? performance.now() : Date.now();
        if (this.pointer.lastTs) {
          const dt = Math.max(0.012, (now - this.pointer.lastTs) / 1000);
          this.pointer.vx = clamp((nx - this.pointer.x) / dt, -520, 520);
          this.pointer.vy = clamp((ny - this.pointer.y) / dt, -520, 520);
        }
        this.pointer.x = nx; this.pointer.y = ny; this.pointer.lastTs = now;
        this.pointer.active = nx >= 0 && ny >= 0 && nx <= r.width && ny <= r.height;
        if (this.pointer.active && ny > this.height * 0.26 && Math.hypot(this.pointer.vx, this.pointer.vy) > 95 && now - this.pointer.lastRippleTs > 240) {
          this.pointer.lastRippleTs = now;
          this._spawnRipple(nx, ny, 0.80);
        }
      };
      this._onClick = (e) => {
        if (!this.opts.pointer) return;
        const r = this.canvas.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
        if (nx < 0 || ny < 0 || nx > r.width || ny > r.height) return;
        this._spawnRipple(nx, Math.max(ny, this.height * 0.24), 1.05);
      };
      this._onLeave = () => { this.pointer.active = false; };
      this._onResize = () => this.resize();
      window.addEventListener("pointermove", this._onMove);
      window.addEventListener("mousemove", this._onMove);
      window.addEventListener("click", this._onClick);
      window.addEventListener("pointerleave", this._onLeave);
      window.addEventListener("resize", this._onResize);
    }

    dispose() {
      this.disposed = true;
      if (this.rafId && typeof cancelAnimationFrame !== "undefined") {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      if (typeof window !== "undefined" && this._onMove) {
        window.removeEventListener("pointermove", this._onMove);
        window.removeEventListener("mousemove", this._onMove);
        window.removeEventListener("click", this._onClick);
        window.removeEventListener("pointerleave", this._onLeave);
        window.removeEventListener("resize", this._onResize);
      }
      if (this._staticAtlas) this._staticAtlas.dispose();
      if (this._liveAtlas) this._liveAtlas.dispose();
      if (this._bandSpriteCache) this._bandSpriteCache.clear();
      this._rockSprite = null;
      this._boughSprites = null;
      this._boughReflSprite = null;
      this._rockReflSprite = null;
      for (const dl of this.distantLeaves) { dl._sprite = null; dl._reflSprite = null; }
      for (const df of this.distantLotuses) { df._sprite = null; df._reflSprite = null; }
      for (const pd of this.pads) { pd._sprite = null; pd._reflSprite = null; }
      for (const st of this.standing) { st._sprite = null; st._reflSprite = null; }
      for (const lt of this.lotuses) { lt._sprite = null; lt._reflSprite = null; lt._heartReflSprite = null; }
    }

    destroy() {
      this.dispose();
    }
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiLotusRainEngine, THEMES };
  globalScope.AsciiLotusRainEngine = AsciiLotusRainEngine;
})(typeof window !== "undefined" ? window : globalThis);
