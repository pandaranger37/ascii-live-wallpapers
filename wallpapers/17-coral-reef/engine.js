/**
 * ASCII Eye-Level 5-Layer Volumetric Coral Reef Engine v5.2 — 17 · 立体岩床景深百态珊瑚礁（13 物种 + 局部紫外荧光 + 10% 深海潜艇彩蛋）
 * ---------------------------------------------------------------------------
 * 100% Original pure Canvas 2D ASCII underwater reef aquascape (zero humans, zero insects/worms/snails, zero deps):
 * - True 5-layer volumetric 3D coral reef rockscape (Far Abyssal -> Mid-Far -> Midground -> Mid-Near -> Foreground):
 *   replaces flat sand floors with sculpted overlapping limestone rock mounds, terraced reef ridges, steep lateral
 *   cliff crags, sedimentary strata, deep shadow fissures, contact ambient occlusion & caustic-lit top crests.
 * - Rich 13-species biological coral taxonomy across 99 deterministic seeds with generous broad/flat architectural
 *   corals balanced against delicate branching & tentacle species (100% rock-anchored, zero floating):
 *   Broad/Chunky (7): plate_tier (Montipora terraced flat plates), cabbage_foliose (broad foliose lettuce petals),
 *   massive_boulder (honeycomb/star-polyp boulder dome), mushroom_disc (radial Fungia disc), cliff_shelf (cantilevered
 *   Turbinaria cliff ear shelves), table (tiered table plates), brain (labyrinth brain dome).
 *   Delicate/Vertical (6): staghorn, tubes, chalice, zoanthid, anemone, seafan.
 * - Living reef ecosystem & 10% distant deep-sea miniature submarine easter egg:
 *   3 undulating far-water schooling reef fish shoals, 3 cruising midground tropical reef fish (yellow butterflyfish,
 *   regal blue tang, striped angelfish), 3 shy anemone-dwelling clownfish, 1 serene distant sea turtle silhouette,
 *   plus a 10%-chance distant deep-sea research submarine cruising quietly behind the midground reef (10 deterministic
 *   seeds out of 99 + 10% periodic roll every 45–70s during live playback).
 * - Refined UV Actinic Fluorescence (uv_actinic): dark royal-indigo bodies + localized tip/rim/mouth/ridge glow.
 * - Preserves Inverted B&W/Gray Heterochrome slider (accentRate 0% pure color -> 250% crisp B&W/Gray live ASCII code),
 *   50%–150% blockScale, 10%–160% myopia optical soft blur + _buildPatinaFrame, pointer interaction, setPaused & dt guard.
 */

(function (globalScope) {
  "use strict";

  const SKIN_RAMP = ":;t%SX8#@";
  const ROCK_RAMP = "#@8%Xt;:";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const DIFF_MID = ":;*~+";
  const MONO_HEX = ["#FFFFFF", "#DCE2E8", "#8B939E", "#2C323D", "#080B10"];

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
      (a[0] + (b[0] - a[0]) * k + 0.5) | 0,
      (a[1] + (b[1] - a[1]) * k + 0.5) | 0,
      (a[2] + (b[2] - a[2]) * k + 0.5) | 0,
    ];
  }
  function rgbCss(c, a) {
    return a == null || a >= 0.995
      ? `rgb(${c[0]},${c[1]},${c[2]})`
      : `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(3)})`;
  }

  const THEMES = {
    sunlit_canyon: {
      // 蔚蓝礁谷：通透蔚蓝表水 -> 深暗远海景深地平线 + 立体礁岩 + 绚丽自然珊瑚群落
      isUV: false,
      isTwilight: false,
      skyTop: [20, 118, 184],
      waterMid: [8, 54, 112],
      waterHorizon: [4, 22, 54],
      waterDeep: [2, 10, 26],
      waterFog: [5, 24, 58],
      farRockLo: [3, 12, 30],
      farRockMid: [8, 26, 56],
      farRockRim: [32, 86, 134],
      surfaceHi: [218, 248, 255],
      surfaceMid: [88, 190, 238],
      rayRGB: "148,228,255", rayAlpha: 0.125,
      crushBase: [-2, 1, 5],
      grid: "rgba(130, 212, 255, 0.013)",
      rockShadow: [4, 9, 19],
      rockLo: [12, 23, 40],
      rockMid: [29, 49, 73],
      rockHi: [64, 92, 120],
      rockRim: [120, 174, 212],
      causticCol: [176, 238, 255],
      planktonCol: [218, 246, 255],
      schoolPalettes: [
        [168, 228, 252],
        [244, 198, 138],
        [134, 224, 242],
      ],
      turtleBody: [14, 48, 86],
      turtleRim: [66, 136, 182],
      clownBody: [255, 116, 34], clownStripe: [255, 252, 246], clownTrim: [18, 16, 20],
      palettes: [
        { lo: [124, 34, 52],  mid: [228, 98, 118],  hi: [255, 178, 188], tip: [255, 236, 236], glow: "255,142,154" }, // 珊瑚粉霞
        { lo: [116, 28, 86],  mid: [222, 70, 162],  hi: [255, 160, 220], tip: [255, 228, 246], glow: "252,104,196" }, // 玫红珊瑚
        { lo: [64, 42, 134],  mid: [138, 96, 224],  hi: [204, 176, 255], tip: [242, 230, 255], glow: "168,128,255" }, // 薰衣草紫
        { lo: [14, 94, 124],  mid: [36, 182, 218],  hi: [138, 240, 255], tip: [224, 252, 255], glow: "74,224,252" },  // 琉璃湖青
        { lo: [142, 66, 20],  mid: [240, 144, 54],  hi: [255, 210, 124], tip: [255, 246, 204], glow: "255,176,82" },  // 暖阳橘金
        { lo: [22, 108, 84],  mid: [56, 194, 152],  hi: [148, 244, 212], tip: [224, 255, 244], glow: "88,236,192" },  // 翡翠薄荷绿
        { lo: [138, 26, 34],  mid: [232, 58, 66],   hi: [255, 144, 138], tip: [255, 218, 208], glow: "255,94,92" },   // 红宝石绯红
        { lo: [118, 94, 74],  mid: [204, 176, 148], hi: [244, 226, 202], tip: [255, 248, 236], glow: "242,222,196" }, // 奶油象牙
        { lo: [28, 58, 140],  mid: [66, 128, 238],  hi: [154, 202, 255], tip: [226, 244, 255], glow: "102,168,255" }, // 皇家钴蓝
        { lo: [116, 102, 24], mid: [212, 194, 56],  hi: [255, 240, 132], tip: [255, 252, 212], glow: "246,230,96" },  // 琥珀鹅黄
      ],
    },
    uv_actinic: {
      // 紫外荧光（高级海水缸 420nm 皇家蓝紫外灯）：暗沉高级紫外靛蓝本体 + 精致局部尖端/口缘/眼盘/脊纹荧光！
      isUV: true,
      isTwilight: false,
      skyTop: [12, 18, 84],
      waterMid: [5, 8, 44],
      waterHorizon: [2, 4, 22],
      waterDeep: [1, 2, 11],
      waterFog: [4, 6, 30],
      farRockLo: [2, 3, 14],
      farRockMid: [6, 8, 30],
      farRockRim: [36, 44, 124],
      surfaceHi: [122, 138, 246],
      surfaceMid: [46, 56, 186],
      rayRGB: "72,88,236", rayAlpha: 0.105,
      crushBase: [1, 2, 7],
      grid: "rgba(92, 108, 240, 0.013)",
      rockShadow: [3, 3, 13],
      rockLo: [8, 8, 29],
      rockMid: [18, 17, 52],
      rockHi: [36, 32, 88],
      rockRim: [74, 68, 162],
      causticCol: [104, 118, 244],
      planktonCol: [124, 232, 196],
      schoolPalettes: [
        [96, 188, 248],
        [104, 228, 176],
        [152, 134, 246],
      ],
      turtleBody: [8, 12, 46],
      turtleRim: [52, 76, 168],
      clownBody: [232, 92, 32], clownStripe: [198, 218, 248], clownTrim: [10, 8, 24],
      // 每种配色严格区分暗体（lo/mid/hi 压暗为丝绒暗靛/暗梅紫/暗青黑）与局部发光尖端（tipLo/tip/glow）！
      palettes: [
        { lo: [9, 13, 36],  mid: [18, 32, 60],  hi: [32, 60, 84],  tipLo: [24, 192, 116], tip: [98, 255, 170],  glow: "52,238,144" }, // 暗靛体 + 荧光翡翠绿尖
        { lo: [12, 11, 38], mid: [24, 28, 60],  hi: [40, 56, 78],  tipLo: [64, 202, 82],  tip: [154, 255, 136], glow: "96,236,98" },  // 暗蓝紫体 + 荧光翠绿尖
        { lo: [8, 14, 40],  mid: [16, 30, 68],  hi: [28, 56, 98],  tipLo: [26, 192, 224], tip: [120, 248, 255], glow: "48,218,246" }, // 暗海蓝体 + 荧光冰青尖
        { lo: [20, 9, 38],  mid: [42, 18, 66],  hi: [68, 30, 94],  tipLo: [216, 52, 142], tip: [255, 138, 210], glow: "242,74,166" }, // 暗梅紫体 + 荧光珊瑚玫粉尖
        { lo: [20, 11, 34], mid: [44, 22, 52],  hi: [74, 38, 68],  tipLo: [228, 110, 38], tip: [255, 192, 100], glow: "248,134,56" }, // 暗紫褐体 + 荧光琥珀橘尖
        { lo: [8, 16, 38],  mid: [18, 36, 66],  hi: [32, 66, 92],  tipLo: [24, 204, 168], tip: [116, 255, 226], glow: "44,232,192" }, // 暗靛青体 + 荧光碧绿尖
        { lo: [16, 11, 42], mid: [34, 22, 78],  hi: [60, 40, 116], tipLo: [152, 90, 240], tip: [216, 176, 255], glow: "168,110,252" },// 暗夜紫体 + 荧光电紫尖
        { lo: [22, 10, 34], mid: [48, 20, 54],  hi: [78, 32, 72],  tipLo: [230, 64, 92],  tip: [255, 148, 146], glow: "246,88,104" }, // 暗绯靛体 + 荧光珊瑚红尖
      ],
    },
    twilight_bio: {
      // 幽夜微光：深海暮色墨蓝景深 + 幽暗远礁鱼影 + 冰蓝橘尖与微光珊瑚
      isUV: false,
      isTwilight: true,
      skyTop: [12, 48, 82],
      waterMid: [5, 22, 44],
      waterHorizon: [2, 10, 24],
      waterDeep: [1, 5, 13],
      waterFog: [3, 13, 30],
      farRockLo: [2, 6, 16],
      farRockMid: [6, 16, 34],
      farRockRim: [28, 64, 98],
      surfaceHi: [148, 222, 246],
      surfaceMid: [48, 128, 164],
      rayRGB: "96,196,236", rayAlpha: 0.095,
      crushBase: [-2, 1, 4],
      grid: "rgba(116, 196, 236, 0.012)",
      rockShadow: [3, 6, 14],
      rockLo: [8, 14, 28],
      rockMid: [18, 30, 50],
      rockHi: [42, 62, 90],
      rockRim: [88, 138, 180],
      causticCol: [132, 212, 242],
      planktonCol: [186, 238, 255],
      schoolPalettes: [
        [124, 216, 246],
        [152, 232, 218],
        [192, 178, 242],
      ],
      turtleBody: [8, 26, 52],
      turtleRim: [54, 114, 152],
      clownBody: [248, 112, 40], clownStripe: [240, 248, 255], clownTrim: [14, 12, 18],
      palettes: [
        { lo: [22, 58, 86],   mid: [74, 152, 196],  hi: [164, 222, 246], tip: [255, 140, 78],  glow: "126,210,248" }, // 冰蓝橘尖
        { lo: [68, 20, 44],   mid: [152, 54, 98],   hi: [228, 118, 172], tip: [255, 102, 72],  glow: "255,108,88" },  // 暗绯橘边
        { lo: [60, 32, 106],  mid: [142, 86, 210],  hi: [216, 156, 248], tip: [255, 138, 204], glow: "234,128,214" }, // 紫粉海葵
        { lo: [12, 72, 112],  mid: [30, 170, 228],  hi: [122, 232, 252], tip: [220, 252, 255], glow: "68,220,252" },  // 电光海青
        { lo: [18, 90, 76],   mid: [50, 188, 154],  hi: [140, 242, 212], tip: [220, 255, 244], glow: "84,236,198" },  // 幽碧微光
        { lo: [106, 40, 24],  mid: [214, 96, 52],   hi: [252, 172, 108], tip: [255, 230, 182], glow: "252,142,82" },  // 深海琥珀
        { lo: [46, 46, 96],   mid: [108, 112, 190], hi: [182, 188, 244], tip: [238, 240, 255], glow: "148,158,240" }, // 霜蓝月紫
      ],
    },
  };

  const BROAD_SPECIES = [
    "plate_tier", "cabbage_foliose", "massive_boulder", "mushroom_disc", "cliff_shelf", "table", "brain",
  ];
  const DELICATE_SPECIES = [
    "staghorn", "tubes", "chalice", "zoanthid", "anemone", "seafan",
  ];
  const SPECIES_LIST = BROAD_SPECIES.concat(DELICATE_SPECIES);
  const BROAD_SET = new Set(BROAD_SPECIES);
  // 99 种子中精选 10 个（10.1% 概率，均匀覆盖 6 种地貌且 #1 默认不抢戏）初始即带极远深海小潜水艇彩蛋
  const SUBMARINE_SEEDS = new Set([7, 14, 21, 28, 35, 42, 55, 68, 81, 94]);
  const LAYER_DEPTHS = [0.16, 0.36, 0.56, 0.78, 0.95];
  const BLUR_OLD_DEFAULT = 1.60;
  const BLUR_K_MAX = Math.max(1.65, Number((BLUR_OLD_DEFAULT * 1.38).toFixed(3))); // 2.208
  const BLOCK_OLD_DEFAULT = 0.87;

  class AsciiCoralReefEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "sunlit_canyon",
        seed: 28,
        speedScale: 1.17,
        accentRate: 0.81,
        currentStrength: 1.0,
        bubbleCount: 32,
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

      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 28), 1, 99);
      this.opts.speedScale = clamp(Number.isFinite(Number(this.opts.speedScale)) ? Number(this.opts.speedScale) : 1.17, 0.2, 2.5);
      this.opts.accentRate = clamp(Number.isFinite(Number(this.opts.accentRate)) ? Number(this.opts.accentRate) : 0.81, 0, 2.5);
      this.opts.blurLevel = clamp(Number.isFinite(Number(this.opts.blurLevel)) ? Number(this.opts.blurLevel) : 1.0, 0.10, 1.60);
      this.opts.blockScale = clamp(Number(this.opts.blockScale) || 1.0, 0.50, 1.50);
      this.theme = this._resolveTheme(this.opts.theme);
      this.time = 0; this.paused = false; this.disposed = false;
      this.rafId = 0; this.lastTs = 0; this.lastRenderTs = 0;
      this.width = 0; this.height = 0;
      this.cw = 7; this.ch = 9; this.cols = 0; this.rows = 0;
      this.pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, lastTs: 0 };

      this.reefArch = 0;
      this.valleyX = 0.5;
      this.rockLayers = [[], [], [], [], []];
      this._layerTopY = [null, null, null, null, null];
      this._layerCaustics = [[], [], [], [], []];
      this.corals = [];
      this.coralsByLayer = [[], [], [], [], []];
      this.farSchools = [];
      this.reefFish = [];
      this.clowns = [];
      this.turtle = null;
      this.submarine = { active: false, x: 0, y: 0, baseY: 0, vx: 0, facing: 1, scale: 80, phase: 0, wakeTimer: 0, wake: [] };
      this.subCooldown = 55;
      this._subRollCount = 0;
      this._subTriggerCount = 0;
      this.plankton = [];
      this.bubbles = [];
      this.rays = [];

      // 复用高速线段栅格化缓冲（支持独立局部荧光强度 _segFluor）
      this._segDist = null;
      this._segSh = null;
      this._segFluor = null;
      this._segTip = null;
      this._segStamp = null;
      this._stampId = 1;

      this._bufCanvas = null; this._bufCtx = null;
      this._compCanvas = null; this._compCtx = null;
      this._bgCanvas = null; this._bgCtx = null; this._bgDirty = true;
      this._rockCanvases = [null, null, null, null, null];
      this._rockCtxs = [null, null, null, null, null];
      this._farCoralCanvas = null; this._farCoralCtx = null;
      this._farCoralCacheKey = "";
      this._blurCanvas = null; this._blurCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null;
      this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null;
      this._patinaCopy = null; this._patinaDirty = true; this._hasPatinaFrame = false;
      this._crushCanvas = null; this._crushDirty = true;
      this._grainCanvas = null; this._grainPattern = null;
      this._grainScanCanvas = null; this._grainScanPattern = null;
      this._raySpriteCanvas = null;
      this._subBeamSprite = null;
      this._glowAtlasCanvas = null; this._glowAtlasCtx = null;
      this._glowSpriteCount = 0;
      this._coralAtlasCanvas = null; this._coralAtlasCtx = null;
      this._coralAtlasW = 1024; this._coralAtlasH = 1024;
      this._coralAtlasX = 2; this._coralAtlasY = 2; this._coralAtlasRowH = 0;
      this._coralAtlasNeedPack = true;
      this._coralLuts = null;
      this._activeCoralLut = null;
      this._themeCss = null;
      this._spritesDirty = true;

      this._initBuffers();
      this.resize(this.opts.width, this.opts.height);
      this._buildSeededWorld();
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

    _resolveTheme(name) {
      if (THEMES[name]) return THEMES[name];
      if (name === "tropical_glow") return THEMES.sunlit_canyon;
      if (name === "violet_reef") return THEMES.uv_actinic;
      if (name === "jade_lagoon") return THEMES.twilight_bio;
      return THEMES.sunlit_canyon;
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
          img.data[i] = 2; img.data[i + 1] = 3; img.data[i + 2] = 5;
          img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 757) * 14);
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = grain;
        this._grainScanCanvas = null;
      }
      this._bufCanvas = this._makeOffscreen(320, 240);
      this._bufCtx = this._bufCanvas ? this._bufCanvas.getContext("2d") : null;
      this._compCanvas = this._makeOffscreen(320, 240);
      this._compCtx = this._compCanvas ? this._compCanvas.getContext("2d") : null;
      this._bgCanvas = this._makeOffscreen(320, 240);
      this._bgCtx = this._bgCanvas ? this._bgCanvas.getContext("2d") : null;
      for (let i = 0; i < 5; i++) {
        this._rockCanvases[i] = this._makeOffscreen(320, 240);
        this._rockCtxs[i] = this._rockCanvases[i] ? this._rockCanvases[i].getContext("2d") : null;
      }
      this._farCoralCanvas = this._makeOffscreen(320, 240);
      this._farCoralCtx = this._farCoralCanvas ? this._farCoralCanvas.getContext("2d") : null;

      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(144, 82); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d", { willReadFrequently: true }) : null;
      this._crushCanvas = this._makeOffscreen(320, 180);
      this._raySpriteCanvas = this._makeOffscreen(256, 256);
      this._subBeamSprite = this._makeOffscreen(128, 64);
      // 合并全部局部微晕径向精灵为单张横向图集条（每槽 64px + 2px 间隙防双线性插值溢色，换肤原地重绘零新建 canvas）
      this._glowAtlasCanvas = this._makeOffscreen(66 * 12, 64);
      this._glowAtlasCtx = this._glowAtlasCanvas ? this._glowAtlasCanvas.getContext("2d") : null;
      // 合并全部石珊瑚局部精灵为单张共享 Shelf-Packed 纹理图集（替代数十个独立碎片画布，大幅瘦身显存与进程私有内存！）
      this._coralAtlasCanvas = this._makeOffscreen(this._coralAtlasW, this._coralAtlasH);
      this._coralAtlasCtx = this._coralAtlasCanvas ? this._coralAtlasCanvas.getContext("2d") : null;
    }

    _resetCoralAtlas() {
      const targetW = (this._bufCanvas && this._bufCanvas.width > 1280) ? 2048 : 1024;
      this._coralAtlasW = targetW;
      this._coralAtlasX = 2;
      this._coralAtlasY = 2;
      this._coralAtlasRowH = 0;
      this._coralAtlasNeedPack = true;
      for (let i = 0; i < this.corals.length; i++) {
        this.corals[i]._atlasSlot = null;
        this.corals[i]._spriteDirty = true;
      }
    }

    // 高度降序紧致行排（FFDH）+ 单帧统一写入合批：既把 1080p 图集压进最紧致高度，又彻底消除渲染层间读-写交替导致的 GPU 管线冲刷！
    _syncCoralAtlas() {
      if (!this._bufCanvas || !this._coralAtlasCanvas || !this._coralAtlasCtx) return;
      const sx = this._bufCanvas.width / Math.max(1, this.width);
      const sy = this._bufCanvas.height / Math.max(1, this.height);
      const pad = 2;

      if (this._coralAtlasNeedPack) {
        this._coralAtlasNeedPack = false;
        const items = [];
        let maxW = 0;
        for (let li = 1; li < 5; li++) {
          const list = this.coralsByLayer[li];
          for (let i = 0; i < list.length; i++) {
            const c = list[i];
            if (c.species === "anemone" || c.species === "seafan") continue;
            if (!c._bbox) c._bbox = this._computeCoralBBox(c);
            const bb = c._bbox;
            const bxPx = Math.floor(bb.bx * sx);
            const byPx = Math.floor(bb.by * sy);
            const sw = Math.max(8, Math.ceil((bb.bx + bb.bw) * sx) - bxPx);
            const sh = Math.max(8, Math.ceil((bb.by + bb.bh) * sy) - byPx);
            if (sw > maxW) maxW = sw;
            items.push({ c, bxPx, byPx, sw, sh });
          }
        }
        items.sort((a, b) => b.sh - a.sh || b.sw - a.sw);
        let targetW = (this._bufCanvas.width > 1280) ? 2048 : 1024;
        while (targetW < maxW + pad * 2 && targetW < 4096) targetW *= 2;
        targetW = Math.max(targetW, maxW + pad * 2);

        let cx = pad, cy = pad, rowH = 0;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (cx + it.sw + pad > targetW) {
            cx = pad;
            cy += rowH + pad;
            rowH = 0;
          }
          it.c._atlasSlot = {
            x: cx, y: cy, w: it.sw, h: it.sh,
            dx: it.bxPx / sx, dy: it.byPx / sy, dw: it.sw / sx, dh: it.sh / sy,
          };
          it.c._spriteDirty = true;
          cx += it.sw + pad;
          if (it.sh > rowH) rowH = it.sh;
        }
        const usedH = cy + rowH + pad;
        const targetH = Math.max(256, Math.ceil(usedH / 256) * 256);
        this._coralAtlasW = targetW;
        this._coralAtlasH = targetH;
        this._coralAtlasX = cx;
        this._coralAtlasY = cy;
        this._coralAtlasRowH = rowH;
        if (this._coralAtlasCanvas.width !== targetW || this._coralAtlasCanvas.height !== targetH) {
          this._coralAtlasCanvas.width = targetW;
          this._coralAtlasCanvas.height = targetH;
        } else {
          this._coralAtlasCtx.setTransform(1, 0, 0, 1, 0, 0);
          this._coralAtlasCtx.clearRect(0, 0, targetW, targetH);
        }
      }

      const actx = this._coralAtlasCtx;
      const fontCss = `600 ${Math.round(this.cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
      for (let li = 1; li < 5; li++) {
        const list = this.coralsByLayer[li];
        for (let i = 0; i < list.length; i++) {
          const c = list[i];
          if (c.species === "anemone" || c.species === "seafan") continue;
          const liveTick = Math.floor(this.time * (1.8 + c.depth * 0.8) + (c.seed % 11) * 0.09);
          if (!c._bbox) c._bbox = this._computeCoralBBox(c);
          const bb = c._bbox;
          const bxPx = Math.floor(bb.bx * sx);
          const byPx = Math.floor(bb.by * sy);
          const sw = Math.max(8, Math.ceil((bb.bx + bb.bw) * sx) - bxPx);
          const sh = Math.max(8, Math.ceil((bb.by + bb.bh) * sy) - byPx);
          let slot = c._atlasSlot;
          if (!slot || slot.w !== sw || slot.h !== sh) {
            slot = this._allocCoralAtlasSlot(c, sw, sh);
            if (!slot) continue;
            slot.dx = bxPx / sx; slot.dy = byPx / sy; slot.dw = sw / sx; slot.dh = sh / sy;
          }
          if (c._spriteDirty || c._spriteTick !== liveTick) {
            const ax = slot.x, ay = slot.y;
            actx.setTransform(1, 0, 0, 1, 0, 0);
            actx.save();
            actx.beginPath();
            actx.rect(ax, ay, sw, sh);
            actx.clip();
            actx.clearRect(ax, ay, sw, sh);
            actx.setTransform(sx, 0, 0, sy, ax - bxPx, ay - byPx);
            actx.font = fontCss;
            actx.textAlign = "center";
            actx.textBaseline = "middle";
            this._drawCoral(actx, c, true, liveTick);
            actx.restore();
            c._spriteTick = liveTick;
            c._spriteDirty = false;
          }
        }
      }
    }

    _allocCoralAtlasSlot(c, sw, sh) {
      if (!this._coralAtlasCanvas || !this._coralAtlasCtx) return null;
      const pad = 2;
      // 若单株珊瑚宽度超过当前图集宽度，原地扩宽并重置全图集排布（零新建 canvas！）
      if (sw + pad * 2 > this._coralAtlasW) {
        let newW = this._coralAtlasW;
        while (newW < sw + pad * 2 && newW < 4096) newW *= 2;
        this._coralAtlasW = Math.max(newW, sw + pad * 2);
        this._coralAtlasCanvas.width = this._coralAtlasW;
        this._coralAtlasCanvas.height = this._coralAtlasH;
        this._coralAtlasX = pad;
        this._coralAtlasY = pad;
        this._coralAtlasRowH = 0;
        for (let i = 0; i < this.corals.length; i++) {
          this.corals[i]._atlasSlot = null;
          this.corals[i]._spriteDirty = true;
        }
      }
      // 当前行放不下则换行
      if (this._coralAtlasX + sw + pad > this._coralAtlasW) {
        this._coralAtlasX = pad;
        this._coralAtlasY += this._coralAtlasRowH + pad;
        this._coralAtlasRowH = 0;
      }
      // 图集高度超限时原地倍增扩容，并标记全部槽位 _spriteDirty = true 以便下帧重绘保留槽坐标（零新建 canvas！）
      if (this._coralAtlasY + sh + pad > this._coralAtlasH) {
        let newH = this._coralAtlasH;
        while (this._coralAtlasY + sh + pad > newH) newH *= 2;
        this._coralAtlasH = newH;
        this._coralAtlasCanvas.height = newH;
        for (let i = 0; i < this.corals.length; i++) {
          this.corals[i]._spriteDirty = true;
        }
      }
      const slot = { x: this._coralAtlasX, y: this._coralAtlasY, w: sw, h: sh };
      this._coralAtlasX += sw + pad;
      if (sh > this._coralAtlasRowH) this._coralAtlasRowH = sh;
      c._atlasSlot = slot;
      c._spriteDirty = true;
      return slot;
    }

    _invalidateCoralCaches() {
      for (let i = 0; i < this.corals.length; i++) {
        this.corals[i]._spriteDirty = true;
        this.corals[i]._bbox = null;
      }
      this._farCoralCacheKey = "";
    }

    _rebuildThemeSprites() {
      this._spritesDirty = false;
      const th = this.theme;

      // 1. 预烘焙水下斜射光柱梯形精灵（稳态 0 createLinearGradient！）
      if (this._raySpriteCanvas) {
        const rctx = this._raySpriteCanvas.getContext("2d");
        rctx.clearRect(0, 0, 256, 256);
        const grad = rctx.createLinearGradient(128, 0, 128, 250);
        grad.addColorStop(0, `rgba(${th.rayRGB},1)`);
        grad.addColorStop(0.45, `rgba(${th.rayRGB},0.34)`);
        grad.addColorStop(1, `rgba(${th.rayRGB},0)`);
        rctx.fillStyle = grad;
        // 梯形顶宽 1.10 / 底宽 2.90（中心偏移 +0.20）与原路径完全几何等价
        rctx.beginPath();
        rctx.moveTo(128 - 48.5, 0);
        rctx.lineTo(128 + 48.5, 0);
        rctx.lineTo(256, 256);
        rctx.lineTo(0, 256);
        rctx.closePath();
        rctx.fill();
      }

      // 2. 预烘焙潜水艇探照灯光锥精灵（稳态 0 createLinearGradient！）
      if (this._subBeamSprite) {
        const sctx = this._subBeamSprite.getContext("2d");
        sctx.clearRect(0, 0, 128, 64);
        const beamColor = th.isUV ? "128,196,255" : "188,236,248";
        const bg = sctx.createLinearGradient(0, 32, 128, 32);
        bg.addColorStop(0, `rgba(${beamColor},0.13)`);
        bg.addColorStop(0.55, `rgba(${beamColor},0.05)`);
        bg.addColorStop(1, `rgba(${beamColor},0)`);
        sctx.fillStyle = bg;
        sctx.beginPath();
        sctx.moveTo(0, 28);
        sctx.lineTo(128, 0);
        sctx.lineTo(128, 64);
        sctx.lineTo(0, 36);
        sctx.closePath();
        sctx.fill();
      }

      // 3. 预烘焙每个珊瑚配色的局部荧光微晕径向精灵至单张共享图集条（紫外荧光/幽夜微光稳态 0 createRadialGradient，换肤零新建 canvas！）
      const pCount = th.palettes.length;
      this._glowSpriteCount = pCount;
      if (this._glowAtlasCanvas && this._glowAtlasCtx) {
        const needW = Math.max(66, pCount * 66);
        if (this._glowAtlasCanvas.width < needW) this._glowAtlasCanvas.width = needW;
        const gctx = this._glowAtlasCtx;
        gctx.clearRect(0, 0, this._glowAtlasCanvas.width, 64);
        for (let pi = 0; pi < pCount; pi++) {
          const ox = pi * 66;
          const glowRgb = th.palettes[pi].glow;
          const g = gctx.createRadialGradient(ox + 32, 32, 1, ox + 32, 32, 32);
          g.addColorStop(0, `rgba(${glowRgb},1)`);
          g.addColorStop(0.45, `rgba(${glowRgb},0.32)`);
          g.addColorStop(1, `rgba(${glowRgb},0)`);
          gctx.fillStyle = g;
          gctx.fillRect(ox, 0, 64, 64);
        }
      }

      // 4. 预建 5 层 × 全部色板的珊瑚 CSS 色彩查表 LUT（消除热循环数万次 mixRgb + rgbCss！）
      this._coralLuts = new Array(5);
      for (let li = 0; li < 5; li++) {
        const depth = LAYER_DEPTHS[li];
        const fogW = depth < 0.25 ? 0.78 : (depth < 0.45 ? 0.48 : (depth < 0.65 ? 0.22 : (depth < 0.85 ? 0.08 : 0.0)));
        const layerPals = new Array(th.palettes.length);
        for (let pi = 0; pi < th.palettes.length; pi++) {
          const pal = th.palettes[pi];
          if (th.isUV) {
            const base = new Array(64), glyph = new Array(64), edge0 = new Array(64), lum = new Float32Array(64);
            for (let si = 0; si < 8; si++) {
              const s = (si + 0.5) / 8;
              const bodyRgb = s < 0.50
                ? mixRgb(pal.lo, pal.mid, s / 0.50)
                : mixRgb(pal.mid, pal.hi, (s - 0.50) / 0.50);
              for (let fi = 0; fi < 8; fi++) {
                const fl = fi / 7;
                const uvTipMask = smoothstep(0.28, 0.96, fl);
                const uvTipRgb = uvTipMask > 0.01
                  ? mixRgb(pal.tipLo, pal.tip, clamp((fl - 0.35) / 0.65, 0, 1))
                  : bodyRgb;
                let bRgb = mixRgb(bodyRgb, uvTipRgb, Math.pow(uvTipMask, 1.25));
                const uvFog = clamp(fogW * (1 - uvTipMask * 0.36), 0, 0.82);
                bRgb = mixRgb(bRgb, th.waterFog, uvFog);
                let gRgb = uvTipMask > 0.45
                  ? mixRgb(pal.tip, [242, 252, 255], 0.32 * uvTipMask)
                  : mixRgb(bRgb, pal.hi, 0.45);
                gRgb = mixRgb(gRgb, th.waterFog, uvFog * 0.55);
                const idx = (si << 3) | fi;
                base[idx] = rgbCss(bRgb);
                glyph[idx] = rgbCss(gRgb);
                edge0[idx] = rgbCss(mixRgb(bRgb, gRgb, 0.35));
                lum[idx] = clamp(0.14 + s * 0.22 + uvTipMask * 0.64, 0.08, 0.98);
              }
            }
            layerPals[pi] = { isUV: true, base, glyph, edge0, lum };
          } else {
            const base = new Array(25), glyph = new Array(25), edge0 = new Array(25);
            for (let si = 0; si <= 24; si++) {
              const isTipSlot = si === 24;
              const s = isTipSlot ? 0.95 : (si + 0.5) / 24;
              let bRgb;
              if (isTipSlot) {
                bRgb = mixRgb(pal.hi, pal.tip, th.isTwilight ? 0.82 : 0.68);
              } else if (s < 0.46) {
                bRgb = mixRgb(pal.lo, pal.mid, s / 0.46);
              } else {
                bRgb = mixRgb(pal.mid, pal.hi, (s - 0.46) / 0.54);
              }
              if (depth < 0.25) {
                bRgb = mixRgb(bRgb, th.farRockMid, 0.76);
                if (isTipSlot || s > 0.72) bRgb = mixRgb(bRgb, th.farRockRim, 0.42);
              } else {
                bRgb = mixRgb(bRgb, th.waterFog, fogW);
              }
              const gRaw = isTipSlot
                ? mixRgb(pal.tip, [255, 255, 255], 0.42)
                : mixRgb(bRgb, pal.tip, clamp(0.32 + s * 0.44, 0.24, 0.82));
              const gRgb = mixRgb(gRaw, th.waterFog, fogW * 0.48);
              base[si] = rgbCss(bRgb);
              glyph[si] = rgbCss(gRgb);
              edge0[si] = rgbCss(mixRgb(bRgb, gRgb, 0.35));
            }
            layerPals[pi] = { isUV: false, base, glyph, edge0 };
          }
        }
        this._coralLuts[li] = layerPals;
      }

      // 5. 预建水面、焦散、浮游、气泡、海龟、小丑鱼、远鱼群、潜艇等静态主题 CSS 字符串
      const surfLut = new Array(32);
      for (let i = 0; i < 32; i++) {
        surfLut[i] = rgbCss(mixRgb(th.surfaceMid, th.surfaceHi, i / 31));
      }
      const schoolCss0 = th.schoolPalettes.map((p) => ({
        body: rgbCss(mixRgb(p, th.waterFog, 0.44)),
        hi: rgbCss(mixRgb(p, [255, 255, 255], 0.42)),
      }));
      const schoolCss1 = th.schoolPalettes.map((p) => ({
        body: rgbCss(mixRgb(p, th.waterFog, 0.20)),
        hi: rgbCss(mixRgb(p, [255, 255, 255], 0.42)),
      }));
      const hullDark = rgbCss(mixRgb(th.farRockLo, th.waterFog, 0.38));
      const hullMid = rgbCss(mixRgb(th.farRockMid, th.waterFog, 0.42));
      const hullRim = rgbCss(mixRgb(th.farRockRim, th.surfaceMid, 0.28));
      const windowCss = rgbCss(th.isUV ? [156, 232, 255] : [252, 224, 152]);
      this._themeCss = {
        waterDeep: rgbCss(th.waterDeep),
        surfLut,
        surfHi: rgbCss(th.surfaceHi),
        caustic: rgbCss(th.causticCol),
        plankton: rgbCss(th.planktonCol),
        turtleBody: rgbCss(th.turtleBody),
        turtleRim: rgbCss(th.turtleRim),
        clownBody: rgbCss(th.clownBody),
        clownStripe: rgbCss(th.clownStripe),
        clownTrim: rgbCss(th.clownTrim),
        schoolCss: [schoolCss0, schoolCss1],
        subHullDark: hullDark,
        subHullMid: hullMid,
        subHullRim: hullRim,
        subWindow: windowCss,
      };
    }

    _rebuildBgCache() {
      this._bgDirty = false;
      if (!this._bgCanvas || !this._bgCtx) return;
      const bctx = this._bgCtx, W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      bctx.save();
      bctx.clearRect(0, 0, W, H);
      const bg = bctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0.0, rgbCss(th.skyTop));
      bg.addColorStop(0.32, rgbCss(th.waterMid));
      bg.addColorStop(0.62, rgbCss(th.waterHorizon));
      bg.addColorStop(1.0, rgbCss(th.waterDeep));
      bctx.fillStyle = bg;
      bctx.fillRect(0, 0, W, H);
      bctx.restore();
    }

    _rebuildCrushCache() {
      this._crushDirty = false;
      if (!this._crushCanvas || !this.theme) return;
      const th = this.theme;
      const cw = this._crushCanvas.width, ch = this._crushCanvas.height;
      const cctx = this._crushCanvas.getContext("2d");
      const k = this._mapBlurLevel(this.opts.blurLevel);
      const kGlow = Math.min(k, 1.28);
      const glowA = (th.isUV ? 0.18 : 0.15) + (th.isUV ? 0.08 : 0.10) * kGlow;
      const totalGain = 1.0 + (th.isUV ? 0.16 : 0.16) + glowA * (th.isUV ? 0.78 : 0.96);
      const cVal = clamp(Math.round(255 * (th.isUV ? 0.98 : 0.98 - 0.03 * kGlow) / totalGain), 152, 224);
      const mVal = Math.round(cVal * (th.isUV ? 0.88 : 0.87)), eVal = Math.round(cVal * (th.isUV ? 0.68 : 0.66)), cb = th.crushBase || [0, 0, 0];
      const crush = cctx.createRadialGradient(cw * 0.5, ch * 0.46, Math.min(cw, ch) * 0.24, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.86);
      crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
      crush.addColorStop(0.62, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + cb[1], 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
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

      const bw = Math.max(220, Math.round(W * 0.52));
      const bh = Math.max(130, Math.round(H * 0.52));
      const sx = bw / W, sy = bh / H;
      if (this._bufCanvas && this._bufCtx) {
        this._bufCanvas.width = bw; this._bufCanvas.height = bh;
        this._bufCtx.setTransform(sx, 0, 0, sy, 0, 0);
      }
      if (this._compCanvas) {
        this._compCanvas.width = bw; this._compCanvas.height = bh;
      }
      if (this._bgCanvas && this._bgCtx) {
        this._bgCanvas.width = bw; this._bgCanvas.height = bh;
        this._bgCtx.setTransform(sx, 0, 0, sy, 0, 0);
      }
      if (this._crushCanvas) {
        this._crushCanvas.width = Math.max(160, Math.round(W * 0.35));
        this._crushCanvas.height = Math.max(90, Math.round(H * 0.35));
      }
      for (let i = 0; i < 5; i++) {
        if (this._rockCanvases[i] && this._rockCtxs[i]) {
          this._rockCanvases[i].width = bw; this._rockCanvases[i].height = bh;
          this._rockCtxs[i].setTransform(sx, 0, 0, sy, 0, 0);
        }
      }
      if (this._farCoralCanvas && this._farCoralCtx) {
        this._farCoralCanvas.width = bw; this._farCoralCanvas.height = bh;
        this._farCoralCtx.setTransform(sx, 0, 0, sy, 0, 0);
      }
      this._farCoralCacheKey = "";

      if (this._blurCanvas) { this._blurCanvas.width = Math.max(92, Math.round(W * 0.25)); this._blurCanvas.height = Math.max(58, Math.round(H * 0.25)); }
      if (this._blur2Canvas) { this._blur2Canvas.width = Math.max(46, Math.round(W * 0.11)); this._blur2Canvas.height = Math.max(28, Math.round(H * 0.11)); }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.048)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.048)); }
      if (this._patinaCanvas) {
        const mBlk = clamp(Math.round(Math.min(W, H) / 96), 7, 12);
        this._patinaCanvas.width = Math.max(64, Math.round(W / mBlk));
        this._patinaCanvas.height = Math.max(40, Math.round(H / mBlk));
      }
      const patCtx = this._compCtx || this.ctx;
      if (this._grainCanvas && patCtx && patCtx.createPattern) this._grainPattern = patCtx.createPattern(this._grainCanvas, "repeat");
      if (this._grainScanCanvas && patCtx && patCtx.createPattern) this._grainScanPattern = patCtx.createPattern(this._grainScanCanvas, "repeat");

      // 以旧版 87% 为新 100% 中心，完整支持 50%–150% blockScale 线性缩放
      const bs = clamp(this.opts.blockScale || 1.0, 0.50, 1.50);
      const effBs = bs * BLOCK_OLD_DEFAULT;
      const baseCw = Math.min(W / 84, Math.sqrt(H) * 0.245);
      this.cw = clamp(Math.round(baseCw * effBs), 3, 16);
      this.ch = Math.max(4, Math.round(this.cw * 1.32));
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);
      this._colX = new Float32Array(this.cols + 2);
      this._rowY = new Float32Array(this.rows + 2);
      for (let c = 0; c <= this.cols + 1; c++) this._colX[c] = Math.round(c * this.cw * sx) / sx;
      for (let r = 0; r <= this.rows + 1; r++) this._rowY[r] = Math.round(r * this.ch * sy) / sy;

      const nCells = this.cols * this.rows;
      this._segDist = new Float32Array(nCells);
      this._segSh = new Float32Array(nCells);
      this._segFluor = new Float32Array(nCells);
      this._segTip = new Uint8Array(nCells);
      this._segStamp = new Uint32Array(nCells);
      this._stampId = 1;

      this._bgDirty = true;
      this._crushDirty = true;
      this._patinaDirty = true;
      this._spritesDirty = true;

      if (this.rockLayers[0].length && (prevW !== W || prevH !== H)) {
        this._buildSeededWorld();
      } else if (this.rockLayers[0].length) {
        this._rebakeAllRockLayers();
        this._resetCoralAtlas();
        this._invalidateCoralCaches();
      } else {
        this._resetCoralAtlas();
      }
      this._renderIfPaused();
    }

    // 精确解析单块 3D 立体礁岩在水平位置 x 处的顶面轮廓 Y（不在岩块宽度内返回 null）
    _evalRockTopY(rock, x) {
      const u = (x - rock.cx) / rock.rx;
      if (Math.abs(u) >= 0.995) return null;
      const us = clamp(u + rock.skew * (1 - u * u), -0.994, 0.994);
      const p = lerp(1.9, 3.5, rock.flatness);
      const inner = Math.max(0, 1 - Math.pow(Math.abs(us), p));
      const dome = Math.pow(inner, 0.54);
      const crag = (
        Math.sin(u * rock.cragF1 + rock.cragP1) * rock.cragA1 +
        Math.cos(u * rock.cragF2 + rock.cragP2) * rock.cragA2 +
        Math.sin(u * rock.cragF3 + rock.cragP3) * rock.cragA3
      ) * Math.pow(dome, 0.42);
      return rock.baseY - Math.max(0.02, dome + crag) * rock.ry;
    }

    // 计算单块礁岩在 x 处的精确外法线 (nx, ny)（ny < 0 朝向上方水面）
    _evalRockNormal(rock, x) {
      const eps = Math.max(4, rock.rx * 0.03);
      const xL = clamp(x - eps, rock.cx - rock.rx * 0.95, rock.cx + rock.rx * 0.95);
      const xR = clamp(x + eps, rock.cx - rock.rx * 0.95, rock.cx + rock.rx * 0.95);
      const yL = this._evalRockTopY(rock, xL);
      const yR = this._evalRockTopY(rock, xR);
      if (yL == null || yR == null || Math.abs(xR - xL) < 1) return { nx: 0, ny: -1 };
      const dx = xR - xL, dy = yR - yL;
      const len = Math.hypot(dx, dy) || 1;
      return { nx: dy / len, ny: -dx / len };
    }

    // 预采样宿主礁岩顶面轮廓（21 点），供丘状/块状/阔叶/底座珊瑚贴合岩坡与弧底渲染，零每帧重算开销
    _buildRockBaseProfile(rock, centerX, refY, spanRx) {
      const N = 21;
      const samples = new Float32Array(N);
      const halfSpan = Math.max(12, spanRx * 1.25);
      const minX = rock.cx - rock.rx * 0.90;
      const maxX = rock.cx + rock.rx * 0.90;
      const yMinEdge = this._evalRockTopY(rock, minX);
      const yMaxEdge = this._evalRockTopY(rock, maxX);
      const nL = this._evalRockNormal(rock, minX + Math.min(8, rock.rx * 0.08));
      const nR = this._evalRockNormal(rock, maxX - Math.min(8, rock.rx * 0.08));
      // dy/dx = -nx / ny（ny < 0）
      const slopeL = clamp(-nL.nx / Math.min(-0.25, nL.ny), -0.95, 0.95);
      const slopeR = clamp(-nR.nx / Math.min(-0.25, nR.ny), -0.95, 0.95);
      let maxDrop = 0;
      let minDrop = 0;
      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * 2 - 1;
        const px = centerX + u * halfSpan;
        let dy;
        if (px >= minX && px <= maxX) {
          const y = this._evalRockTopY(rock, px);
          dy = (y != null ? y : refY) - refY;
        } else if (px < minX) {
          const y0 = yMinEdge != null ? yMinEdge : refY;
          dy = (y0 - refY) + Math.abs(minX - px) * Math.max(0.28, -slopeL);
        } else {
          const y0 = yMaxEdge != null ? yMaxEdge : refY;
          dy = (y0 - refY) + Math.abs(px - maxX) * Math.max(0.28, slopeR);
        }
        dy = clamp(dy, -spanRx * 0.45, spanRx * 0.85);
        samples[i] = dy;
        if (dy > maxDrop) maxDrop = dy;
        if (dy < minDrop) minDrop = dy;
      }
      // 索引 2 与 18 分别对应 -1.0 * spanRx 与 +1.0 * spanRx，索引 10 为中心
      const edgeDrop = 0.5 * (samples[2] + samples[18]) - samples[10];
      const slopeSpan = samples[18] - samples[2];
      return { samples, halfSpan, maxDrop, minDrop, edgeDrop, slopeSpan };
    }

    _sampleRockProfile(prof, dxPx) {
      if (!prof) return 0;
      const t = clamp((dxPx / prof.halfSpan + 1) * 0.5, 0, 1) * (prof.samples.length - 1);
      const i0 = Math.floor(t);
      const i1 = Math.min(prof.samples.length - 1, i0 + 1);
      return lerp(prof.samples[i0], prof.samples[i1], t - i0);
    }

    // 仅提取宿主岩面的反对称坡度分量（绝不叠加对称下拱分量，彻底杜绝与珊瑚上弯弧底相消变直！）
    _sampleRockSlope(prof, dxPx) {
      if (!prof) return 0;
      return 0.5 * (this._sampleRockProfile(prof, dxPx) - this._sampleRockProfile(prof, -dxPx));
    }

    // 采样陡峭岩壁侧面的精确侧生锚点（专供海扇珊瑚牢牢扎根于峭壁岩面，绝不悬空！）
    _evalCliffSideAnchor(rock, inwardDir, fracFromTop) {
      // inwardDir = +1 表示左崖朝右向水谷生长，-1 表示右崖朝左向水谷生长
      const uTarget = inwardDir > 0 ? lerp(0.42, 0.72, fracFromTop) : -lerp(0.42, 0.72, fracFromTop);
      const xEdge = clamp(rock.cx + uTarget * rock.rx, 18, this.width - 18);
      const embed = Math.max(7, this.cw * 1.10);
      const anchorX = clamp(xEdge - inwardDir * embed * 0.70, Math.max(12, rock.cx - rock.rx * 0.88), Math.min(this.width - 12, rock.cx + rock.rx * 0.88));
      const ySurf = this._evalRockTopY(rock, anchorX);
      const nrm = this._evalRockNormal(rock, anchorX);
      const anchorY = (ySurf != null ? ySurf : rock.baseY - rock.ry * 0.55) + embed * 0.55;
      return {
        x: anchorX,
        y: anchorY,
        nx: clamp(nrm.nx * 0.55 + inwardDir * 0.78, -1, 1),
        ny: clamp(nrm.ny * 0.55 - 0.34, -1, 0.20),
      };
    }

    // 查询某层在某 x 处的最高实心岩面 Y（用于前后遮挡检测与分层构建）
    _getLayerMinY(layerIdx, x) {
      const arr = this._layerTopY[layerIdx];
      if (!arr) return this.height;
      const col = clamp(Math.floor(x / this.cw), 0, this.cols - 1);
      return arr[col];
    }

    // 预烘焙单层 3D 体积礁岩群（含受光顶面、分层岩理、立体坡面块面、深暗裂隙与块间投影！）
    _bakeRockLayer(layerIdx) {
      const rCtx = this._rockCtxs[layerIdx];
      const rCan = this._rockCanvases[layerIdx];
      if (!rCtx || !rCan) return;

      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const rocks = this.rockLayers[layerIdx];
      const depth = LAYER_DEPTHS[layerIdx];
      const isFar = layerIdx === 0;
      const isMidFar = layerIdx === 1;

      rCtx.clearRect(0, 0, W, H);
      rCtx.font = `600 ${Math.round(cw * 1.10)}px Consolas, "Cascadia Mono", monospace`;
      rCtx.textAlign = "center";
      rCtx.textBaseline = "middle";

      // 深海透视雾化：远景沉入深暗海蓝/深靛，保留轮廓层次而不泛白！
      const fogW = isFar ? 0.80 : (isMidFar ? 0.50 : (layerIdx === 2 ? 0.24 : (layerIdx === 3 ? 0.09 : 0.0)));
      const caustics = [];
      const topYArr = new Float32Array(this.cols);
      topYArr.fill(H + 20);

      // 主光向量（来自上方水面微斜射入水底）
      const Lx = -0.24, Ly = -0.88, Lz = 0.41;

      for (let ri = 0; ri < rocks.length; ri++) {
        const rock = rocks[ri];
        const col0 = clamp(Math.floor((rock.cx - rock.rx) / cw), 0, this.cols - 1);
        const col1 = clamp(Math.ceil((rock.cx + rock.rx) / cw), 0, this.cols - 1);
        if (col0 > col1) continue;

        // 1. 先绘制岩石后沿/底缘柔和接触投影，让同层前后错落的巨岩立刻拉开 3D 体积分离感！
        if (ri > 0 && layerIdx >= 1) {
          rCtx.save();
          rCtx.fillStyle = rgbCss(th.rockShadow, isMidFar ? 0.34 : 0.52);
          rCtx.beginPath();
          let started = false;
          for (let c = col0; c <= col1; c++) {
            const px = c * cw + cw * 0.5;
            const py = this._evalRockTopY(rock, px);
            if (py == null) continue;
            if (!started) { rCtx.moveTo(px + 6, H + 8); rCtx.lineTo(px + 6, py + 7); started = true; }
            else rCtx.lineTo(px + 6, py + 7);
          }
          if (started) {
            rCtx.lineTo(col1 * cw + cw + 8, H + 8);
            rCtx.closePath();
            rCtx.fill();
          }
          rCtx.restore();
        }

        // 2. 绘制实心 3D 岩石基底剪影（消除任何块间缝隙与底部黑洞）
        const minTopY = rock.baseY - rock.ry * 1.15;
        const baseTopC = isFar ? th.farRockMid : mixRgb(th.rockMid, th.waterFog, fogW);
        const baseBotC = isFar ? th.farRockLo : mixRgb(th.rockShadow, th.waterFog, fogW * 0.82);
        const grad = rCtx.createLinearGradient(rock.cx - rock.rx * 0.2, minTopY, rock.cx + rock.rx * 0.2, Math.min(H, rock.baseY + rock.ry * 0.3));
        grad.addColorStop(0, rgbCss(baseTopC, isFar ? 0.90 : 0.98));
        grad.addColorStop(0.55, rgbCss(mixRgb(baseTopC, baseBotC, 0.55), isFar ? 0.93 : 0.99));
        grad.addColorStop(1, rgbCss(baseBotC, 0.99));
        rCtx.fillStyle = grad;
        rCtx.beginPath();
        let started = false;
        let firstX = 0, lastX = 0;
        for (let c = col0; c <= col1; c++) {
          const px = c * cw + cw * 0.5;
          const py = this._evalRockTopY(rock, px);
          if (py == null) continue;
          if (py < topYArr[c]) topYArr[c] = py;
          if (!started) { firstX = px - cw * 0.5; rCtx.moveTo(firstX, H + 8); rCtx.lineTo(px, py); started = true; }
          else rCtx.lineTo(px, py);
          lastX = px + cw * 0.5;
        }
        if (started) {
          rCtx.lineTo(lastX, H + 8);
          rCtx.closePath();
          rCtx.fill();
        }

        // 3. 逐格 3D 体积法线光照 + 沉积岩台阶 + 幽深裂缝 + 受光顶缘焦散 ASCII 雕刻！
        const maxRockY = Math.min(H, rock.baseY + rock.ry * 0.55 + (layerIdx === 4 ? H * 0.25 : 0));
        const rEndMax = Math.min(this.rows - 1, Math.ceil(maxRockY / ch));

        for (let col = col0; col <= col1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const surfY = this._evalRockTopY(rock, cx0);
          if (surfY == null) continue;

          const u = (cx0 - rock.cx) / rock.rx;
          const nrm2d = this._evalRockNormal(rock, cx0);
          const rStart = Math.max(0, Math.floor((surfY - ch * 0.72) / ch));
          const rEnd = Math.min(rEndMax, this.rows - 1);

          // 收集顶缘焦散点（仅用于中近景层实时轻微波光闪烁）
          if (layerIdx >= 2 && (col % 3 === 0) && hash3(col, layerIdx, rock.id * 17) < 0.42) {
            caustics.push({
              x: cx0,
              y: surfY + ch * (0.2 + hash3(col, rock.id, 91) * 1.4),
              phase: hash3(col, rock.id, 37) * 6.28,
              strength: clamp(0.45 - nrm2d.ny * 0.4, 0.25, 0.85),
            });
          }

          for (let r = rStart; r <= rEnd; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            const dy = cy0 - surfY;
            if (dy < -ch * 0.68) continue;

            const hv = hash3(col, r, rock.id * 43 + layerIdx * 113);

            // 岩石顶部 1 格柔化羽化轮廓微码
            if (dy < 0) {
              if (hv < (isFar ? 0.34 : 0.48)) {
                const rimCol = isFar ? th.farRockRim : mixRgb(th.rockRim, th.waterFog, fogW * 0.72);
                rCtx.globalAlpha = isFar ? 0.28 : clamp(0.24 + 0.30 * depth, 0.22, 0.54);
                rCtx.fillStyle = rgbCss(rimCol);
                rCtx.fillText(hv < 0.20 ? ":" : ".", cx0, cy0 + 1);
              }
              continue;
            }

            // 构造自然 3D 巨岩体积法线：平滑受光顶冠 + 柔和弯曲岩台 + 稀疏自然裂缝（告别周期斜条纹！）
            const depthNorm = clamp(dy / Math.max(28, rock.ry * 0.94), 0, 1.35);
            const crestBand = Math.exp(-dy / Math.max(14, ch * 3.8));
            const warpA = Math.sin(cx0 * 0.011 + rock.strataPhase) * 2.6 + Math.cos(cy0 * 0.014 - rock.creviceSeed) * 1.9;
            const warpB = Math.cos(cx0 * 0.019 - cy0 * 0.013 + rock.creviceSeed * 1.3) * 1.4;
            const strataWave = Math.sin(cy0 * rock.strataFreq * 0.62 + warpA * 0.75);
            const terraceLip = smoothstep(0.46, 0.92, strataWave) * (1 - depthNorm * 0.32);
            const terraceUndercut = smoothstep(-0.48, -0.92, strataWave) * 0.78;

            // 稀疏自然岩缝：仅在两道非谐波扭曲脊交汇处刻出深暗裂隙，绝无规则斜纹！
            const f1 = Math.abs(Math.sin(cx0 * 0.021 + warpA * 0.95 + rock.id * 1.3));
            const f2 = Math.abs(Math.cos(cy0 * 0.019 - warpB * 1.2 + rock.creviceSeed));
            const isCrevice = (f1 < 0.14 && f2 < 0.42) && dy > ch * 1.5;

            // 大尺度凿面块体法线扰动（让整块巨岩呈现厚重雕塑面而非平涂椭圆！）
            const boulderFacet = Math.sin(cx0 * 0.013 + warpB) * 0.24 + Math.cos(cy0 * 0.016 + warpA * 0.5) * 0.16;

            let nx = clamp(lerp(nrm2d.nx * 0.62, u * 0.82 + boulderFacet, clamp(depthNorm * 1.1, 0, 1)), -0.92, 0.92);
            let ny = clamp(lerp(nrm2d.ny, -0.14 + terraceLip * 0.22 - terraceUndercut * 0.26, clamp(depthNorm * 1.05, 0, 1)), -0.96, 0.58);
            let nz = Math.sqrt(Math.max(0.08, 1 - nx * nx - ny * ny));

            const ndotl = clamp(nx * Lx + ny * Ly + nz * Lz, 0, 1);
            const sideShadow = clamp((u * 0.38 + 0.10) * depthNorm, -0.24, 0.38);
            const botAO = smoothstep(0.48, 1.22, depthNorm) * 0.36;
            let lit = ndotl * 0.64 + crestBand * 0.44 + terraceLip * 0.14 - terraceUndercut * 0.18 - sideShadow - botAO;
            if (isCrevice) lit -= 0.40;
            lit = clamp(lit + (hv - 0.5) * 0.10, 0.02, 0.99);

            // 远景层（Layer 0）：深暗海蓝轮廓 + 微弱顶缘冷光，拉开强烈深海景深！
            if (isFar) {
              if (crestBand < 0.16 && hv > 0.32) continue;
              const farCol = lit > 0.56
                ? mixRgb(th.farRockMid, th.farRockRim, (lit - 0.56) / 0.44)
                : mixRgb(th.farRockLo, th.farRockMid, lit / 0.56);
              if (crestBand > 0.22 || hv < 0.24) {
                const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
                const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
                rCtx.globalAlpha = clamp(0.42 + crestBand * 0.36, 0.30, 0.78);
                rCtx.fillStyle = rgbCss(farCol);
                rCtx.fillRect(rx0, ry0, rw0, rh0);
              }
              rCtx.globalAlpha = clamp(0.24 + crestBand * 0.34, 0.16, 0.56);
              rCtx.fillStyle = rgbCss(mixRgb(farCol, th.farRockRim, 0.36));
              rCtx.fillText(crestBand > 0.45 ? ":" : ROCK_RAMP[Math.floor(lit * 6) % ROCK_RAMP.length], cx0, cy0 + 1);
              continue;
            }

            // 中远至前景层：完整 3D 体积岩块质感（阴影面深沉立体，受光坡面棱角分明，顶脊带水波高光！）
            let rRgb;
            if (lit < 0.26) {
              rRgb = mixRgb(th.rockShadow, th.rockLo, lit / 0.26);
            } else if (lit < 0.58) {
              rRgb = mixRgb(th.rockLo, th.rockMid, (lit - 0.26) / 0.32);
            } else if (lit < 0.82) {
              rRgb = mixRgb(th.rockMid, th.rockHi, (lit - 0.58) / 0.24);
            } else {
              rRgb = mixRgb(th.rockHi, th.rockRim, (lit - 0.82) / 0.18);
            }
            const finalRock = mixRgb(rRgb, th.waterFog, fogW);

            // 稀疏跳过极深处重复格提升肌理呼吸感，同时保证整块礁岩饱满有实体厚度！
            const drawBlock = crestBand > 0.15 || terraceLip > 0.45 || isCrevice || hv < (0.58 + depth * 0.24);
            if (drawBlock) {
              const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
              const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
              rCtx.globalAlpha = isCrevice ? 0.88 : clamp(0.56 + lit * 0.28 + depth * 0.12, 0.42, 0.94);
              rCtx.fillStyle = rgbCss(finalRock);
              rCtx.fillRect(rx0, ry0, rw0, rh0);
            }

            if (hv < 0.74 || crestBand > 0.35 || isCrevice) {
              const glyphCol = isCrevice
                ? mixRgb(th.rockShadow, th.rockLo, 0.35)
                : mixRgb(finalRock, lit > 0.65 ? th.causticCol : th.rockRim, clamp(0.26 + lit * 0.36, 0.18, 0.66));
              rCtx.globalAlpha = isCrevice ? 0.55 : clamp(0.32 + lit * 0.46, 0.24, 0.80);
              rCtx.fillStyle = rgbCss(glyphCol);
              const gIdx = clamp(Math.floor((1 - lit) * ROCK_RAMP.length) + ((col + r) & 1), 0, ROCK_RAMP.length - 1);
              rCtx.fillText(isCrevice ? "#" : (crestBand > 0.58 && hv < 0.4 ? "=" : ROCK_RAMP[gIdx]), cx0, cy0 + 1);
            }
          }
        }
      }

      rCtx.globalAlpha = 1;
      this._layerTopY[layerIdx] = topYArr;
      this._layerCaustics[layerIdx] = caustics;
    }

    _rebakeAllRockLayers() {
      for (let li = 0; li < 5; li++) this._bakeRockLayer(li);
      this._farCoralCacheKey = "";
    }

    // 根据 1–99 号种子构建 6 种立体 5 层珊瑚礁岩床地形 + 8 物种真实扎根珊瑚群落 + 远近海洋生灵！
    _buildSeededWorld() {
      this._resetCoralAtlas();
      const W = this.width, H = this.height;
      const sz = clamp(H / 720, 0.78, 1.65);
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 313 + 79);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);

      // 1. 6 种立体海底珊瑚礁岩床地貌原型（彻底告别沙漠/平沙，全是层峦叠嶂的立体珊瑚礁岩！）
      const arch = (sd - 1) % 6;
      this.reefArch = arch;
      const valleyX = arch === 1 ? sRand(0.62, 0.72)
                    : arch === 2 ? sRand(0.28, 0.38)
                    : sRand(0.44, 0.56);
      this.valleyX = valleyX;

      this.rockLayers = [[], [], [], [], []];
      let nextRockId = 1;

      const makeRock = (layer, cx, topY, baseY, rx, opts) => {
        const o = opts || {};
        const ry = Math.max(24 * sz, baseY - topY);
        return {
          id: nextRockId++,
          layer,
          depth: LAYER_DEPTHS[layer],
          cx, topY, baseY, rx, ry,
          flatness: o.flatness != null ? o.flatness : sRand(0.22, 0.66),
          skew: o.skew != null ? o.skew : sRand(-0.28, 0.28),
          cragF1: sRand(3.2, 5.8), cragP1: sRand(0, 6.28), cragA1: sRand(0.05, 0.11),
          cragF2: sRand(7.5, 13.0), cragP2: sRand(0, 6.28), cragA2: sRand(0.025, 0.055),
          cragF3: sRand(16.0, 24.0), cragP3: sRand(0, 6.28), cragA3: sRand(0.010, 0.024),
          strataFreq: sRand(0.085, 0.14) / Math.max(0.7, sz),
          strataAng: sRand(-0.018, 0.018),
          strataPhase: sRand(0, 6.28),
          creviceSeed: sRand(0, 6.28),
          isCliff: Boolean(o.isCliff),
          sideSign: o.sideSign || 0,
        };
      };

      // 计算地貌原型对横向位置 u 的立体高程偏置（左右高起成礁峰/单侧大斜坡/双岩墩/中央海底山峰）
      const archLift = (layer, u) => {
        const leftProx = clamp(1 - u / 0.38, 0, 1);
        const rightProx = clamp((u - 0.62) / 0.38, 0, 1);
        const vDist = Math.abs(u - valleyX);
        const valleyDip = Math.exp(-(vDist * vDist) / 0.042) * (layer <= 1 ? 0.055 : (layer === 2 ? 0.075 : 0.045));

        if (arch === 0) {
          // 经典层叠珊瑚礁谷：两侧立体礁坡 + 中央微凹深邃纵深通道
          return (Math.pow(leftProx, 1.35) * 0.21 + Math.pow(rightProx, 1.35) * 0.22) - valleyDip;
        } else if (arch === 1) {
          // 左侧巍峨大礁崖，向右阶梯跌落至深海远景
          return (Math.pow(clamp(1 - u / 0.60, 0, 1), 1.35) * 0.28 + Math.pow(rightProx, 1.6) * 0.10) - valleyDip * 0.8;
        } else if (arch === 2) {
          // 右侧巍峨大礁崖，向左阶梯跌落至深海远景
          return (Math.pow(clamp((u - 0.40) / 0.60, 0, 1), 1.35) * 0.28 + Math.pow(leftProx, 1.6) * 0.10) - valleyDip * 0.8;
        } else if (arch === 3) {
          // 双岩墩珊瑚剧场：两侧高崖 + 中间左右两座立体岩墩夹出幽深通道
          const b1 = Math.exp(-Math.pow((u - 0.30) / 0.11, 2)) * 0.12;
          const b2 = Math.exp(-Math.pow((u - 0.70) / 0.11, 2)) * 0.12;
          return (Math.pow(leftProx, 1.3) * 0.20 + Math.pow(rightProx, 1.3) * 0.20 + b1 + b2) - valleyDip;
        } else if (arch === 4) {
          // 全景连绵丘陵珊瑚花园：横向舒展多层立体礁丘
          const rolling = 0.06 * Math.sin(u * 6.5 + sd) + 0.04 * Math.cos(u * 11.0 - sd);
          return (Math.pow(leftProx, 1.5) * 0.14 + Math.pow(rightProx, 1.5) * 0.15 + rolling) - valleyDip * 0.6;
        } else {
          // 深海海底山峰礁：远中景中央巍然耸立一座珊瑚礁峰
          const spire = (layer <= 2 ? Math.exp(-Math.pow((u - valleyX) / 0.115, 2)) * (layer === 0 ? 0.17 : 0.12) : 0);
          return (Math.pow(leftProx, 1.35) * 0.19 + Math.pow(rightProx, 1.35) * 0.19 + spire) - (layer >= 3 ? valleyDip * 0.5 : 0);
        }
      };

      // 逐层搭建 5 层无缝重叠的 3D 体积礁岩群！
      const layerSpecs = [
        // L0 远景深暗海蓝礁脊与远峰轮廓（略抬高远景山脊，让各种子都能隐约望见绵延远礁与远珊瑚！）
        { count: 8, baseTopY: 0.515, baseBotY: 0.90, rxMin: 0.14, rxMax: 0.23, jitterY: 0.055, cliffLift: 0.09 },
        // L1 中远礁台与丘状岩群
        { count: 7, baseTopY: 0.635, baseBotY: 0.96, rxMin: 0.13, rxMax: 0.21, jitterY: 0.055, cliffLift: 0.12 },
        // L2 中景雕塑大礁岩、左右陡崖与中央岩墩
        { count: 8, baseTopY: 0.715, baseBotY: 1.02, rxMin: 0.12, rxMax: 0.20, jitterY: 0.055, cliffLift: 0.16 },
        // L3 中近景厚重错落礁石（自然前挡中景珊瑚下半截！）
        { count: 7, baseTopY: 0.795, baseBotY: 1.06, rxMin: 0.13, rxMax: 0.21, jitterY: 0.045, cliffLift: 0.12 },
        // L4 前景巨型体积礁床基岩（严密铺满整条底边与左下/右下角，零平沙、零黑角！）
        { count: 6, baseTopY: 0.872, baseBotY: 1.10, rxMin: 0.16, rxMax: 0.25, jitterY: 0.036, cliffLift: 0.10 },
      ];

      for (let li = 0; li < 5; li++) {
        const sp = layerSpecs[li];
        const rocks = [];
        for (let i = 0; i < sp.count; i++) {
          const frac = sp.count > 1 ? i / (sp.count - 1) : 0.5;
          const u = clamp(lerp(-0.02, 1.02, frac) + (i > 0 && i < sp.count - 1 ? sRand(-0.045, 0.045) : 0), -0.04, 1.04);
          const isLeftEdge = i === 0;
          const isRightEdge = i === sp.count - 1;
          const lift = archLift(li, clamp(u, 0, 1)) + ((isLeftEdge || isRightEdge) ? sp.cliffLift : 0);
          const topY = H * clamp(sp.baseTopY - lift + sRand(-sp.jitterY, sp.jitterY), li === 2 ? 0.27 : (li === 0 ? 0.34 : 0.38), 0.925);
          const botY = H * sp.baseBotY;
          const rx = W * sRand(sp.rxMin, sp.rxMax) * ((isLeftEdge || isRightEdge) ? 1.15 : 1.0);
          rocks.push(makeRock(li, u * W, topY, botY, rx, {
            isCliff: (li === 2 || li === 3) && (isLeftEdge || isRightEdge),
            sideSign: isLeftEdge ? -1 : (isRightEdge ? 1 : 0),
            skew: isLeftEdge ? -0.22 : (isRightEdge ? 0.22 : sRand(-0.24, 0.24)),
            flatness: (li === 4 && !isLeftEdge && !isRightEdge) ? sRand(0.32, 0.68) : sRand(0.18, 0.64),
          }));
        }
        // 在 L2 补充左右高耸峭壁岩肩（作为悬垂海扇的坚实岩石基座）
        if (li === 2) {
          const lCliffTop = H * clamp(arch === 2 ? 0.44 : 0.30 + sRand(-0.03, 0.04), 0.24, 0.48);
          const rCliffTop = H * clamp(arch === 1 ? 0.44 : 0.29 + sRand(-0.03, 0.04), 0.24, 0.48);
          rocks.unshift(makeRock(2, -W * 0.01, lCliffTop, H * 0.98, W * sRand(0.17, 0.23), {
            isCliff: true, sideSign: -1, skew: -0.26, flatness: 0.44,
          }));
          rocks.unshift(makeRock(2, W * 1.01, rCliffTop, H * 0.98, W * sRand(0.17, 0.23), {
            isCliff: true, sideSign: 1, skew: 0.26, flatness: 0.44,
          }));
        }
        // 打乱同层左右绘制顺序（先画两侧再画中心微前块，形成生动块间投影）
        rocks.sort((a, b) => Math.abs(b.cx - W * 0.5) - Math.abs(a.cx - W * 0.5));
        this.rockLayers[li] = rocks;
      }

      // 烘焙 5 层 3D 体积礁岩并生成每层精确表层轮廓数组 _layerTopY[0..4]
      this._rebakeAllRockLayers();

      // 2. 构建严格遵循生物生长逻辑与岩面精准扎根的 13 大珊瑚物种骨架！
      const buildCoral = (species, hostRock, anchorX, anchorSurfaceY, surfaceNormal, scaleMul, palSpec, isCliffFan) => {
        const palIdx = (palSpec && typeof palSpec === "object") ? palSpec.palIdx : (palSpec | 0);
        const uvPalIdx = (palSpec && typeof palSpec === "object" && palSpec.uvPalIdx != null) ? palSpec.uvPalIdx : palIdx;
        const layer = hostRock.layer;
        const depth = LAYER_DEPTHS[layer];
        const perspScale = [0.40, 0.56, 0.76, 0.94, 1.12][layer];
        const sc = perspScale * scaleMul * sz;
        const embedPx = Math.max(4, 6.5 * sc);
        const cx = anchorX;
        const cy = anchorSurfaceY + (isCliffFan ? 0 : embedPx * 0.75);

        const safeRockY = (px, extraEmbed) => {
          const clampedX = clamp(px, hostRock.cx - hostRock.rx * 0.90, hostRock.cx + hostRock.rx * 0.90);
          const ry = this._evalRockTopY(hostRock, clampedX);
          return (ry != null ? ry : anchorSurfaceY) + (extraEmbed != null ? extraEmbed : embedPx);
        };

        // 限制宽体珊瑚水平半径留在宿主岩石有效冠面内，杜绝越岩悬空横跨岩谷
        const rockLeftSafe = hostRock.cx - hostRock.rx * 0.88;
        const rockRightSafe = hostRock.cx + hostRock.rx * 0.88;
        const minDistToEdge = Math.max(0, Math.min(cx - rockLeftSafe, rockRightSafe - cx));
        const safeRockHalfW = Math.max(18 * sc, minDistToEdge * 0.96);
        const anchorRockSlope = clamp(-surfaceNormal.nx / Math.min(-0.30, surfaceNormal.ny), -0.65, 0.65);

        const c = {
          species,
          hostRockId: hostRock.id,
          layer,
          depth,
          anchorX,
          anchorSurfaceY,
          surfaceNormal: { nx: surfaceNormal.nx, ny: surfaceNormal.ny },
          embedPx,
          cx, cy, sc, palIdx, uvPalIdx,
          isCliffFan: Boolean(isCliffFan),
          sideDir: hostRock.sideSign || (anchorX < W * 0.5 ? -1 : 1),
          phase: sRand(0, 6.28),
          swayAmp: species === "anemone" ? sRand(8, 14) : (species === "seafan" ? sRand(4, 8) : sRand(1.0, 2.8)),
          seed: Math.floor(sRand(1, 999)),
          holdfastR: 0,
          parts: [],
        };

        // 计算顺着岩石法线微倾向上（向光生长）的基础生长角
        const upAngle = -Math.PI * 0.5 + clamp(surfaceNormal.nx * 0.34, -0.34, 0.34);

        if (species === "staghorn") {
          // 鹿角珊瑚：每根主干各自精准查询岩面坐标扎根，带钙化底座，3 级优美分叉向上迎光舒展！
          const stems = layer === 0 ? 3 : (3 + Math.floor(rng() * 3));
          const maxLvl = layer === 0 ? 1 : 2;
          c.holdfastR = 14 * sc;
          const grow = (x0, y0, ang, len, thick, lvl) => {
            const bend = sRand(-0.24, 0.24);
            const mx = x0 + Math.cos(ang + bend * 0.5) * len * 0.52;
            const my = y0 + Math.sin(ang + bend * 0.5) * len * 0.52;
            const x1 = x0 + Math.cos(ang + bend) * len;
            const y1 = y0 + Math.sin(ang + bend) * len;
            c.parts.push({ ax: x0, ay: y0, mx, my, bx: x1, by: y1, r0: thick, r1: thick * 0.60, isTip: lvl === 0 });
            if (lvl > 0) {
              const kids = lvl === 2 ? (2 + (rng() < 0.5 ? 1 : 0)) : 2;
              for (let k = 0; k < kids; k++) {
                const spread = kids === 2 ? (k === 0 ? -1 : 1) : (k - 1);
                const na = ang + bend + spread * sRand(0.30, 0.52) + sRand(-0.08, 0.08);
                const nf = k === 0 ? sRand(0.50, 0.88) : sRand(0.66, 1.0);
                const mt = 1 - nf;
                const sx = mt * mt * x0 + 2 * mt * nf * mx + nf * nf * x1;
                const sy = mt * mt * y0 + 2 * mt * nf * my + nf * nf * y1;
                grow(sx, sy, na, len * sRand(0.62, 0.78), thick * 0.66, lvl - 1);
              }
            }
          };
          for (let i = 0; i < stems; i++) {
            const frac = stems > 1 ? (i / (stems - 1) - 0.5) * 2 : 0;
            const bx = clamp(cx + frac * 17 * sc, hostRock.cx - hostRock.rx * 0.84, hostRock.cx + hostRock.rx * 0.84);
            const by = safeRockY(bx, 5.5 * sc);
            const baseAng = upAngle + frac * sRand(0.34, 0.54) + sRand(-0.08, 0.08);
            grow(bx, by, baseAng, sRand(44, 68) * sc, sRand(4.8, 7.6) * sc, maxLvl);
          }
        } else if (species === "tubes") {
          // 管状海绵珊瑚簇：每根海绵管独立查询岩面坡度扎根，底部自然弧形收口贴岩！
          const n = layer === 0 ? 4 : (5 + Math.floor(rng() * 4));
          const spreadSpan = sRand(46, 74) * sc;
          for (let i = 0; i < n; i++) {
            const frac = (i / Math.max(1, n - 1)) - 0.5;
            const bx = clamp(cx + frac * spreadSpan + sRand(-3, 3) * sc, hostRock.cx - hostRock.rx * 0.84, hostRock.cx + hostRock.rx * 0.84);
            const by = safeRockY(bx, 6.5 * sc);
            const h = sRand(54, 104) * sc * (1.0 - Math.abs(frac) * 0.24);
            const r = sRand(8.2, 13.5) * sc;
            const lean = (frac * sRand(14, 28) + surfaceNormal.nx * 24) * sc + sRand(-5, 5) * sc;
            const tn = this._evalRockNormal(hostRock, bx);
            const rockSlope = clamp(-tn.nx / Math.min(-0.30, tn.ny), -0.65, 0.65);
            c.parts.push({ bx, by, tx: bx + lean, ty: by - h, r, h, subDepth: sRand(0, 1), rockSlope });
          }
          c.parts.sort((a, b) => a.subDepth - b.subDepth);
        } else if (species === "chalice") {
          // 波浪卷边杯珊瑚：粗壮钙化茎杆嵌入岩面，底部顺岩弧形过渡，上方盛放波浪荷叶卷边杯口！
          const cups = (layer >= 2 && rng() < 0.46) ? 2 : 1;
          for (let i = 0; i < cups; i++) {
            const offX = cups === 1 ? 0 : (i === 0 ? -22 * sc : 25 * sc);
            const px = clamp(cx + offX, hostRock.cx - hostRock.rx * 0.80, hostRock.cx + hostRock.rx * 0.80);
            const py = safeRockY(px, 7.0 * sc);
            const cn = this._evalRockNormal(hostRock, px);
            const rockSlope = clamp(-cn.nx / Math.min(-0.30, cn.ny), -0.65, 0.65);
            c.parts.push({
              x: px, y: py,
              rx: sRand(38, 66) * sc * (i === 0 ? 1.0 : 0.78),
              ry: sRand(19, 32) * sc * (i === 0 ? 1.0 : 0.78),
              cupH: sRand(34, 58) * sc * (i === 0 ? 1.0 : 0.78),
              folds: 5 + Math.floor(rng() * 4),
              foldPhase: sRand(0, 6.28),
              tiltX: surfaceNormal.nx * 14 * sc,
              rockSlope,
            });
          }
        } else if (species === "zoanthid") {
          // 荧光纽扣珊瑚群：紧密聚拢的圆丘水螅垫，紧贴目标圆岩冠面生长，带顺岩起伏暗色肉垫基托（绝不越岩悬空！）
          const rawBaseRx = sRand(38, 64) * sc;
          const baseRx = clamp(rawBaseRx, Math.min(24, safeRockHalfW), Math.min(hostRock.rx * 0.44, safeRockHalfW));
          const baseRy = sRand(18, 30) * sc;
          const count = 16 + Math.floor(rng() * 9);
          const polyps = [];
          for (let i = 0; i < count; i++) {
            const ang = i * 2.39996 + sRand(-0.15, 0.15);
            const rad = Math.sqrt((i + 0.35) / count);
            const px = clamp(cx + Math.cos(ang) * baseRx * 0.84 * rad, hostRock.cx - hostRock.rx * 0.82, hostRock.cx + hostRock.rx * 0.82);
            const surfAtP = safeRockY(px, 2.0 * sc);
            // 柔和顺应岩丘曲面，避免陡坡拉成斜条
            const py = lerp(anchorSurfaceY + 2.0 * sc, surfAtP, 0.55) + Math.sin(ang) * baseRy * 0.56 * rad - baseRy * 0.16;
            polyps.push({
              px, py,
              pr: sRand(8.0, 12.8) * sc * (1.06 - rad * 0.22),
              phase: sRand(0, 6.28),
            });
          }
          const rockProfile = this._buildRockBaseProfile(hostRock, cx, anchorSurfaceY, baseRx);
          c.parts.push({ baseRx, baseRy, polyps, matCy: anchorSurfaceY - baseRy * 0.12, rockProfile });
        } else if (species === "anemone") {
          // 火炬/触手海葵：肥厚足盘深嵌岩缝岩台，每条触手从贴岩足盘向上摇曳伸展！
          const n = 18 + Math.floor(rng() * 9);
          c.holdfastR = 24 * sc;
          for (let i = 0; i < n; i++) {
            const frac = (i / (n - 1)) * 2 - 1;
            const bx = clamp(cx + frac * 28 * sc, hostRock.cx - hostRock.rx * 0.84, hostRock.cx + hostRock.rx * 0.84);
            const by = safeRockY(bx, 5.5 * sc);
            const ang = upAngle + frac * sRand(0.84, 1.18) + sRand(-0.07, 0.07);
            const len = sRand(46, 86) * sc * (1.0 - Math.abs(frac) * 0.22);
            c.parts.push({
              bx, by, ang, len,
              r: sRand(3.2, 5.2) * sc,
              phase: sRand(0, 6.28),
              freq: sRand(1.1, 1.85),
            });
          }
        } else if (species === "brain") {
          // 迷宫脑珊瑚：圆浑球丘紧贴并自然弧底包裹圆岩隆起面，绝不平底硬切或跨谷悬空！
          const rawRx = sRand(44, 78) * sc;
          const rx = clamp(rawRx, Math.min(24, safeRockHalfW), Math.min(hostRock.rx * 0.52, safeRockHalfW));
          const rawRy = sRand(30, 54) * sc;
          const ry = Math.min(rawRy, Math.max(22 * sc, rx * 0.92));
          const rockProfile = this._buildRockBaseProfile(hostRock, cx, anchorSurfaceY, rx);
          const macroSlopeAng = Math.atan2(rockProfile.slopeSpan, Math.max(20, rx * 2.0));
          const nrmAng = Math.atan2(surfaceNormal.nx, -surfaceNormal.ny);
          let tilt = clamp(lerp(nrmAng, macroSlopeAng, 0.55) * 0.72, -0.40, 0.40);
          if (Math.abs(tilt) < 0.07) tilt += ((c.seed & 1) ? 1 : -1) * (0.07 - Math.abs(tilt));
          const basePhase = ((c.seed * 0.73) % 6.28);
          c.cy = anchorSurfaceY + ry * 0.26;
          c.parts.push({
            rx, ry, tilt,
            cosT: Math.cos(-tilt), sinT: Math.sin(-tilt),
            freq: sRand(0.115, 0.16) / Math.max(0.55, sc),
            warp: sRand(1.9, 3.0),
            rockProfile, basePhase,
          });
        } else if (species === "seafan") {
          // 羽状海扇/柳珊瑚：牢牢侧生于峭壁岩面或陡坡岩肩，沿岩面外法线向水流舒展蕾丝羽枝！
          c.holdfastR = 11 * sc;
          const normAng = Math.atan2(surfaceNormal.ny, surfaceNormal.nx);
          const baseDir = isCliffFan
            ? normAng + sRand(-0.18, 0.18)
            : (-Math.PI * 0.5 + surfaceNormal.nx * 0.55 + sRand(-0.22, 0.22));
          const fanSpan = isCliffFan ? sRand(0.92, 1.32) : sRand(1.08, 1.48);
          const ribs = layer === 0 ? 5 : (isCliffFan ? (7 + Math.floor(rng() * 4)) : (6 + Math.floor(rng() * 3)));
          const maxLen = (isCliffFan ? sRand(124, 186) : sRand(84, 134)) * sc;
          for (let i = 0; i < ribs; i++) {
            const frac = (i / Math.max(1, ribs - 1)) - 0.5;
            const a = baseDir + frac * fanSpan;
            const len = maxLen * (1.0 - Math.abs(frac) * 0.28) * sRand(0.86, 1.12);
            const archDir = c.sideDir > 0 ? 0.30 : -0.30;
            const curve = (isCliffFan ? archDir + frac * 0.18 : frac * 0.30) + sRand(-0.08, 0.08);
            c.parts.push({ ang: a, len, curve, thick: sRand(2.4, 4.0) * sc });
          }
        } else if (species === "plate_tier") {
          // 多层扁盘灵芝珊瑚（Montipora Plate Tier）：宽大扁平波浪薄盘像梯田般 2–4 层错落水平叠展，带年轮与卷边！
          const tiers = layer === 0 ? 2 : (3 + (rng() < 0.52 ? 1 : 0));
          const stalkBaseY = safeRockY(cx, 7.5 * sc);
          const stalkTopY = anchorSurfaceY - sRand(8, 15) * sc;
          c.stalk = { x: cx, baseY: stalkBaseY, topY: stalkTopY, r: sRand(13, 20) * sc, rockSlope: anchorRockSlope };
          const dirBias = surfaceNormal.nx !== 0 ? Math.sign(surfaceNormal.nx) : (rng() < 0.5 ? -1 : 1);
          for (let i = 0; i < tiers; i++) {
            const frac = i / Math.max(1, tiers - 1);
            const stepSign = (i % 2 === 0 ? 1 : -1) * dirBias;
            c.parts.push({
              x: cx + stepSign * sRand(8, 28) * sc + surfaceNormal.nx * frac * 22 * sc,
              y: stalkTopY - i * sRand(13, 19) * sc,
              rx: sRand(72, 122) * sc * (1.10 - frac * 0.24),
              ry: sRand(11, 17.5) * sc * (1.05 - frac * 0.14),
              folds: 5 + Math.floor(rng() * 5),
              phase: sRand(0, 6.28),
              ringPhase: sRand(0, 6.28),
            });
          }
        } else if (species === "cabbage_foliose") {
          // 阔叶千层花瓣/莴苣珊瑚（Foliose Lettuce Coral）：5–7 片宽阔卷曲大扁叶前后叠展成厚实花瓣丘，全弧底花托顺岩贴合！
          const leafCount = layer === 0 ? 4 : (5 + Math.floor(rng() * 3));
          c.holdfastR = 26 * sc;
          for (let i = 0; i < leafCount; i++) {
            const row = i < Math.ceil(leafCount * 0.45) ? 0 : 1; // 后排略高，前排错落覆盖
            const rowN = row === 0 ? Math.ceil(leafCount * 0.45) : (leafCount - Math.ceil(leafCount * 0.45));
            const idxInRow = row === 0 ? i : (i - Math.ceil(leafCount * 0.45));
            const frac = rowN > 1 ? (idxInRow / (rowN - 1) - 0.5) * 2 : 0;
            const lx = clamp(cx + frac * sRand(34, 52) * sc + sRand(-6, 6) * sc, hostRock.cx - hostRock.rx * 0.80, hostRock.cx + hostRock.rx * 0.80);
            const baseY = safeRockY(lx, 5.5 * sc);
            const liftY = (row === 0 ? sRand(22, 34) : sRand(10, 20)) * sc;
            const tilt = clamp(frac * 0.42 + surfaceNormal.nx * 0.25 + sRand(-0.10, 0.10), -0.58, 0.58);
            const rawLeafRx = sRand(34, 56) * sc * (row === 0 ? 1.04 : 0.94);
            const leafSafeW = Math.max(16 * sc, Math.min(lx - rockLeftSafe, rockRightSafe - lx) * 1.05);
            const leafRx = Math.min(rawLeafRx, leafSafeW);
            const leafRy = sRand(20, 33) * sc * (row === 0 ? 1.04 : 0.92);
            const rockProfile = this._buildRockBaseProfile(hostRock, lx, baseY, leafRx);
            c.parts.push({
              x: lx,
              y: baseY - liftY,
              baseY,
              rx: leafRx,
              ry: leafRy,
              tilt,
              cosT: Math.cos(-tilt),
              sinT: Math.sin(-tilt),
              scallops: 4 + Math.floor(rng() * 4),
              phase: sRand(0, 6.28),
              row,
              rockProfile,
              basePhase: ((c.seed * 0.51 + i * 1.37) % 6.28),
            });
          }
        } else if (species === "massive_boulder") {
          // 巨型扁圆星孔/蜂窝块状珊瑚（Porites/Favia Boulder）：厚重宽扁巨丘 + 圆润弧底贴岩包裹，绝无平直底线或跨谷悬桥！
          const rawRx = sRand(64, 108) * sc;
          const rx = clamp(rawRx, Math.min(34, safeRockHalfW), Math.min(hostRock.rx * 0.62, safeRockHalfW));
          const rawRy = sRand(32, 52) * sc;
          const ry = Math.min(rawRy, Math.max(22 * sc, rx * 0.80));
          const rockProfile = this._buildRockBaseProfile(hostRock, cx, anchorSurfaceY, rx);
          const macroSlopeAng = Math.atan2(rockProfile.slopeSpan, Math.max(20, rx * 2.0));
          const nrmAng = Math.atan2(surfaceNormal.nx, -surfaceNormal.ny);
          let tilt = clamp(lerp(nrmAng, macroSlopeAng, 0.55) * 0.70, -0.38, 0.38);
          if (Math.abs(tilt) < 0.07) tilt += ((c.seed & 1) ? 1 : -1) * (0.07 - Math.abs(tilt));
          const basePhase = ((c.seed * 0.73) % 6.28);
          c.cy = anchorSurfaceY + ry * 0.28;
          c.parts.push({
            rx, ry, tilt,
            cosT: Math.cos(-tilt), sinT: Math.sin(-tilt),
            cellFreq: sRand(0.145, 0.195) / Math.max(0.55, sc),
            patchPhase: sRand(0, 6.28),
            rockProfile, basePhase,
          });
        } else if (species === "mushroom_disc") {
          // 宽扁放射纹蘑菇盘珊瑚（Fungia Disc）：大号扁圆盘贴伏于平缓礁台，限定在宿主岩冠内绝不跨谷！
          const rawRx = sRand(58, 96) * sc;
          const rx = clamp(rawRx, Math.min(32, safeRockHalfW), Math.min(hostRock.rx * 0.58, safeRockHalfW));
          const rawRy = sRand(19, 30) * sc;
          const ry = Math.min(rawRy, Math.max(15 * sc, rx * 0.45));
          const rockProfile = this._buildRockBaseProfile(hostRock, cx, anchorSurfaceY, rx);
          const macroSlopeAng = Math.atan2(rockProfile.slopeSpan, Math.max(20, rx * 2.0));
          const nrmAng = Math.atan2(surfaceNormal.nx, -surfaceNormal.ny);
          let tilt = clamp(lerp(nrmAng, macroSlopeAng, 0.55) * 0.68, -0.34, 0.34);
          if (Math.abs(tilt) < 0.08) tilt += ((c.seed & 1) ? 1 : -1) * (0.08 - Math.abs(tilt));
          const basePhase = ((c.seed * 0.61) % 6.28);
          c.cy = safeRockY(cx, 3.5 * sc) - ry * 0.14;
          c.parts.push({
            rx, ry, tilt,
            cosT: Math.cos(-tilt), sinT: Math.sin(-tilt),
            septa: 18 + Math.floor(rng() * 9),
            phase: sRand(0, 6.28),
            rockProfile, basePhase,
          });
        } else if (species === "cliff_shelf") {
          // 宽耳悬棚盘珊瑚（Turbinaria Shelf）：从陡壁或岩肩成排水平探出的宽扁大耳盘/浅卷杯！
          const tiers = layer === 0 ? 2 : (2 + (rng() < 0.65 ? 1 : 0));
          const outDir = isCliffFan
            ? (surfaceNormal.nx >= 0 ? 1 : -1)
            : (surfaceNormal.nx !== 0 ? Math.sign(surfaceNormal.nx) : (anchorX < W * 0.5 ? 1 : -1));
          c.holdfastR = 16 * sc;
          for (let i = 0; i < tiers; i++) {
            const frac = i / Math.max(1, tiers - 1);
            const rx = sRand(56, 98) * sc * (1.08 - frac * 0.20);
            const ry = sRand(13, 21) * sc * (1.04 - frac * 0.14);
            // 从岩壁锚点水平探向水谷外侧，内端牢牢卡在实心岩体里
            const px = cx + outDir * (rx * 0.44 + i * 7 * sc);
            const py = anchorSurfaceY - i * sRand(16, 24) * sc + (isCliffFan ? 4 * sc : -8 * sc);
            c.parts.push({
              x: px, y: py, rx, ry,
              outDir,
              folds: 4 + Math.floor(rng() * 4),
              phase: sRand(0, 6.28),
            });
          }
        } else {
          // table: 层叠桌状珊瑚（带清晰钙化中柱牢牢嵌入岩顶，底部顺岩弧形收口！）
          const tiers = layer === 0 ? 2 : (3 + (rng() < 0.45 ? 1 : 0));
          const stalkBaseY = safeRockY(cx, 7.5 * sc);
          const stalkTopY = anchorSurfaceY - sRand(12, 20) * sc;
          const stalkR = sRand(10, 15) * sc;
          c.stalk = { x: cx, baseY: stalkBaseY, topY: stalkTopY, r: stalkR, rockSlope: anchorRockSlope };
          for (let i = 0; i < tiers; i++) {
            const frac = i / Math.max(1, tiers - 1);
            c.parts.push({
              x: cx + sRand(-18, 18) * sc + surfaceNormal.nx * frac * 18 * sc,
              y: stalkTopY - i * sRand(15, 22) * sc,
              rx: sRand(56, 98) * sc * (1.10 - frac * 0.25),
              ry: sRand(10, 16) * sc * (1.04 - frac * 0.16),
              folds: 4 + Math.floor(rng() * 4),
              phase: sRand(0, 6.28),
            });
          }
        }
        if (c.holdfastR > 0) {
          c.holdfastProfile = this._buildRockBaseProfile(hostRock, cx, anchorSurfaceY, c.holdfastR);
        }
        return c;
      };

      // 3. 按 5 层纵深与物种生态位撒播 62–72 株丰满珊瑚群落（严禁依赖 this.theme 分支消耗 rng，保证同种子换肤 100% 同一幅画只换配色！）
      this.corals = [];
      this.coralsByLayer = [[], [], [], [], []];
      const pickPal = (sp, idx) => {
        const baseIdx = Math.floor(rng() * 8);
        const uvIdx = (sp === "zoanthid" || sp === "mushroom_disc")
          ? [0, 1, 2, 5][(idx + sd) % 4]
          : baseIdx;
        return { palIdx: baseIdx, uvPalIdx: uvIdx };
      };
      const pickWeightedSpecies = (broadWeight) => {
        if (rng() < broadWeight) return BROAD_SPECIES[Math.floor(rng() * BROAD_SPECIES.length)];
        return DELICATE_SPECIES[Math.floor(rng() * DELICATE_SPECIES.length)];
      };

      const FLAT_TOP_SPECIES = new Set(["brain", "table", "zoanthid", "plate_tier", "cabbage_foliose", "massive_boulder", "mushroom_disc"]);

      const tryPlaceOnLayer = (layerIdx, species, preferSide, scaleLo, scaleHi, idxTag) => {
        const rocks = this.rockLayers[layerIdx];
        if (!rocks || !rocks.length) return false;
        const existing = this.coralsByLayer[layerIdx];
        const minSpacing = [44, 52, 60, 70, 78][layerIdx] * sz;

        for (let attempt = 0; attempt < 30; attempt++) {
          let rock;
          if (preferSide === -1) {
            const cands = rocks.filter((r) => r.cx < W * 0.42);
            rock = cands.length ? cands[Math.floor(rng() * cands.length)] : rocks[Math.floor(rng() * rocks.length)];
          } else if (preferSide === 1) {
            const cands = rocks.filter((r) => r.cx > W * 0.58);
            rock = cands.length ? cands[Math.floor(rng() * cands.length)] : rocks[Math.floor(rng() * rocks.length)];
          } else if (preferSide === 0) {
            const cands = rocks.filter((r) => r.cx >= W * 0.24 && r.cx <= W * 0.76);
            rock = cands.length ? cands[Math.floor(rng() * cands.length)] : rocks[Math.floor(rng() * rocks.length)];
          } else {
            rock = rocks[Math.floor(rng() * rocks.length)];
          }

          // 宽扁大块类与圆丘类仅落位于非陡崖宽阔岩冠与礁台；宽耳悬棚盘可生长于侧坡或岩肩！
          if (FLAT_TOP_SPECIES.has(species) && rock.isCliff) continue;
          let uRange = 0.68;
          if (species === "staghorn" || species === "table" || species === "brain" || species === "plate_tier" || species === "cabbage_foliose") uRange = 0.52;
          if (species === "massive_boulder" || species === "mushroom_disc" || species === "zoanthid") uRange = 0.44;
          const u = sRand(-uRange, uRange);
          const ax = clamp(rock.cx + u * rock.rx, 24, W - 24);
          const surfY = this._evalRockTopY(rock, ax);
          if (surfY == null || surfY < H * 0.22 || surfY > H * 0.965) continue;

          // 检查同层后面绘制的岩石是否完全遮住这个锚点
          const rIdx = rocks.indexOf(rock);
          let hiddenSameLayer = false;
          for (let j = rIdx + 1; j < rocks.length; j++) {
            const oy = this._evalRockTopY(rocks[j], ax);
            if (oy != null && oy < surfY - 6) { hiddenSameLayer = true; break; }
          }
          if (hiddenSameLayer) continue;

          // 检查更前景层是否把这个珊瑚整株彻底盖死（保留自然前后遮挡！）
          const estH = (species === "staghorn" || species === "tubes" || species === "seafan" ? 102 : 70) * [0.40, 0.56, 0.76, 0.94, 1.12][layerIdx] * sz;
          let minNearY = H + 40;
          for (let nl = layerIdx + 1; nl < 5; nl++) {
            const ny = this._getLayerMinY(nl, ax);
            if (ny < minNearY) minNearY = ny;
          }
          if (minNearY < surfY - estH * 0.52) continue;

          const nrm = this._evalRockNormal(rock, ax);
          if ((species === "zoanthid" || species === "mushroom_disc" || species === "massive_boulder") && Math.abs(nrm.nx) > 0.38) continue;
          if ((species === "brain" || species === "table" || species === "plate_tier" || species === "cabbage_foliose") && Math.abs(nrm.nx) > 0.48) continue;
          if (species === "staghorn" && Math.abs(nrm.nx) > 0.55) continue;

          let tooClose = false;
          for (let e = 0; e < existing.length; e++) {
            const d = Math.hypot(existing[e].anchorX - ax, (existing[e].anchorSurfaceY - surfY) * 1.35);
            if (d < minSpacing * (attempt > 16 ? 0.62 : 1.0)) { tooClose = true; break; }
          }
          if (tooClose) continue;

          const coral = buildCoral(species, rock, ax, surfY, nrm, sRand(scaleLo, scaleHi), pickPal(species, idxTag), false);
          this.corals.push(coral);
          this.coralsByLayer[layerIdx].push(coral);
          return true;
        }
        return false;
      };

      // 3a. 打乱全 13 物种保障序列（先排扁平大块类、再排灵动枝叶类，每个种子都显出大块建筑感！）
      const shuffledBroad = BROAD_SPECIES.slice();
      for (let i = shuffledBroad.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = shuffledBroad[i]; shuffledBroad[i] = shuffledBroad[j]; shuffledBroad[j] = tmp;
      }
      const shuffledDelicate = DELICATE_SPECIES.slice();
      for (let i = shuffledDelicate.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = shuffledDelicate[i]; shuffledDelicate[i] = shuffledDelicate[j]; shuffledDelicate[j] = tmp;
      }

      // 3b. 在左右陡峭岩崖壁上牢牢侧生：羽状海扇 + 宽耳悬棚盘珊瑚（直接嵌入实心岩壁，100% 零悬空！）
      const lCliff = this.rockLayers[2].find((r) => r.isCliff && r.sideSign < 0) || this.rockLayers[2][0];
      const rCliff = this.rockLayers[2].find((r) => r.isCliff && r.sideSign > 0) || this.rockLayers[2][this.rockLayers[2].length - 1];
      if (rCliff) {
        const anc = this._evalCliffSideAnchor(rCliff, -1, sRand(0.22, 0.44));
        const fan = buildCoral("seafan", rCliff, anc.x, anc.y, { nx: anc.nx, ny: anc.ny }, sRand(0.92, 1.14), { palIdx: 0, uvPalIdx: 3 }, true);
        this.corals.push(fan);
        this.coralsByLayer[2].push(fan);

        const ancShelfR = this._evalCliffSideAnchor(rCliff, -1, sRand(0.60, 0.80));
        const shelfR = buildCoral("cliff_shelf", rCliff, ancShelfR.x, ancShelfR.y, { nx: ancShelfR.nx, ny: ancShelfR.ny }, sRand(0.96, 1.18), pickPal("cliff_shelf", 2), true);
        this.corals.push(shelfR);
        this.coralsByLayer[2].push(shelfR);
      }
      if (lCliff) {
        const ancShelfL = this._evalCliffSideAnchor(lCliff, 1, sRand(0.24, 0.46));
        const shelfL = buildCoral("cliff_shelf", lCliff, ancShelfL.x, ancShelfL.y, { nx: ancShelfL.nx, ny: ancShelfL.ny }, sRand(0.96, 1.18), pickPal("cliff_shelf", 3), true);
        this.corals.push(shelfL);
        this.coralsByLayer[2].push(shelfL);

        const ancFanL = this._evalCliffSideAnchor(lCliff, 1, sRand(0.58, 0.78));
        const fanL = buildCoral("seafan", lCliff, ancFanL.x, ancFanL.y, { nx: ancFanL.nx, ny: ancFanL.ny }, sRand(0.86, 1.06), pickPal("seafan", 1), true);
        this.corals.push(fanL);
        this.coralsByLayer[2].push(fanL);
      }

      // 3c. Layer 0 远景深暗海蓝远礁轮廓珊瑚（12–14 株：扁平桌盘、灵芝盘与远景鹿角错落剪影！）
      const farSpecies = ["plate_tier", "table", "massive_boulder", "staghorn", "plate_tier", "seafan", "cabbage_foliose", "tubes"];
      const l0Target = 12 + Math.floor(rng() * 3);
      for (let i = 0; i < l0Target; i++) {
        const sp = farSpecies[(i + sd) % farSpecies.length];
        tryPlaceOnLayer(0, sp, null, 0.92, 1.24, i);
      }

      // 3d. Layer 1 中远礁台珊瑚群（12–14 株，偏重宽扁层叠大块盘！）
      const l1Target = 12 + Math.floor(rng() * 3);
      for (let i = 0; i < l1Target; i++) {
        const sp = i < 4 ? shuffledBroad[(i + sd) % shuffledBroad.length] : pickWeightedSpecies(0.64);
        tryPlaceOnLayer(1, sp, i % 3 === 0 ? -1 : (i % 3 === 1 ? 1 : 0), 0.88, 1.18, i + 20);
      }

      // 3e. Layer 2 中景丰茂珊瑚群落（13–15 株：大片灵芝扁盘、莴苣花瓣、星孔巨块、蘑菇盘与鹿角海绵刚柔并济！）
      const l2Forced = ["plate_tier", "cabbage_foliose", "massive_boulder", "mushroom_disc", "table", "brain", "staghorn", "tubes", "chalice"];
      const l2Target = 13 + Math.floor(rng() * 3);
      for (let i = 0; i < l2Target; i++) {
        const sp = i < l2Forced.length ? l2Forced[(i + sd) % l2Forced.length] : pickWeightedSpecies(0.62);
        tryPlaceOnLayer(2, sp, i < 4 ? (i % 2 === 0 ? -1 : 1) : null, 0.92, 1.20, i + 40);
      }

      // 3f. Layer 3 中近景立体巨岩珊瑚（13–15 株：重磅大块扁盘为主骨 + 2 株摇曳海葵护巢小丑鱼！）
      const l3Forced = ["plate_tier", "massive_boulder", "cabbage_foliose", "anemone", "mushroom_disc", "cliff_shelf", "anemone", "zoanthid", "brain", "chalice"];
      const l3Target = 13 + Math.floor(rng() * 3);
      for (let i = 0; i < l3Target; i++) {
        const sp = i < l3Forced.length ? l3Forced[(i + sd) % l3Forced.length] : pickWeightedSpecies(0.62);
        tryPlaceOnLayer(3, sp, i % 3 === 0 ? -1 : (i % 3 === 1 ? 1 : 0), 0.90, 1.18, i + 60);
      }

      // 3g. Layer 4 前景主角礁岩珊瑚群（11–13 株：厚重大块扁盘与阔叶珊瑚稳稳压住前景视觉重心！）
      const l4Forced = ["plate_tier", "cabbage_foliose", "massive_boulder", "mushroom_disc", "table", "brain", "chalice", "anemone", "zoanthid", "tubes"];
      const l4Target = 11 + Math.floor(rng() * 3);
      for (let i = 0; i < l4Target; i++) {
        const sp = i < l4Forced.length ? l4Forced[(i + sd) % l4Forced.length] : pickWeightedSpecies(0.66);
        tryPlaceOnLayer(4, sp, i === 0 ? 0 : (i % 2 === 0 ? -1 : 1), 0.92, 1.18, i + 80);
      }

      // 保底检查：确保全 13 种珊瑚在 1–99 号任意种子中 100% 全部登场且 0 悬空！
      const presentSet = new Set(this.corals.map((c) => c.species));
      for (let si = 0; si < SPECIES_LIST.length; si++) {
        const sp = SPECIES_LIST[si];
        if (!presentSet.has(sp)) {
          if (!tryPlaceOnLayer(3, sp, null, 0.88, 1.10, 140 + si) && !tryPlaceOnLayer(4, sp, null, 0.88, 1.10, 160 + si)) {
            const nonCliffs = this.rockLayers[4].filter((r) => !r.isCliff);
            const pool = nonCliffs.length ? nonCliffs : this.rockLayers[4];
            const fallbackRock = pool[si % pool.length];
            const ax = clamp(fallbackRock.cx + ((si % 3) - 1) * fallbackRock.rx * 0.18, 40, W - 40);
            const sy = this._evalRockTopY(fallbackRock, ax) || fallbackRock.topY;
            const nrm = this._evalRockNormal(fallbackRock, ax);
            const c = buildCoral(sp, fallbackRock, ax, sy, nrm, 0.94, pickPal(sp, 180 + si), false);
            this.corals.push(c);
            this.coralsByLayer[4].push(c);
          }
        }
      }

      // 4. 远景游弋的 3 群灵动珊瑚小鱼群（花鮨/蓝魔小鱼，波浪形群体游迹穿梭于远礁上空！）
      this.farSchools = [];
      const schoolSpecs = [
        { layer: 0, depth: 0.21, count: 14 + Math.floor(rng() * 5), baseY: H * sRand(0.19, 0.30), vx: sRand(16, 25), dir: 1, spreadX: 115 * sz, spreadY: 36 * sz, waveAmp: 24 * sz, palIdx: 0 },
        { layer: 1, depth: 0.34, count: 12 + Math.floor(rng() * 5), baseY: H * sRand(0.28, 0.42), vx: sRand(20, 32), dir: -1, spreadX: 125 * sz, spreadY: 42 * sz, waveAmp: 30 * sz, palIdx: 1 },
        { layer: 1, depth: 0.42, count: 10 + Math.floor(rng() * 5), baseY: H * sRand(0.36, 0.49), vx: sRand(18, 28), dir: (sd % 2 === 0 ? 1 : -1), spreadX: 105 * sz, spreadY: 34 * sz, waveAmp: 22 * sz, palIdx: 2 },
      ];
      for (let si = 0; si < schoolSpecs.length; si++) {
        const sp = schoolSpecs[si];
        const members = [];
        for (let i = 0; i < sp.count; i++) {
          // 纺锤形鱼群编队分布（前疏中密尾收拢，极像真实花鮨鱼群！）
          const u = sRand(-1, 1);
          const env = Math.sqrt(Math.max(0.12, 1 - u * u * 0.72));
          members.push({
            ox: u * sp.spreadX + sRand(-10, 10) * sz,
            oy: sRand(-1, 1) * sp.spreadY * env,
            phase: sRand(0, 6.28),
            wobbleFreq: sRand(1.4, 2.6),
            big: rng() < 0.35,
          });
        }
        this.farSchools.push({
          layer: sp.layer,
          depth: sp.depth,
          cx: W * sRand(0.15, 0.85),
          baseY: sp.baseY,
          vx: sp.vx * sp.dir,
          dir: sp.dir,
          waveAmp: sp.waveAmp,
          waveFreq: sRand(0.35, 0.58),
          phase: sRand(0, 6.28),
          palIdx: sp.palIdx,
          members,
        });
      }

      // 5. 中景珊瑚丛间巡游的 3 条绚丽热带礁鱼（黄蝶鱼 / 蓝吊 / 蓝纹神仙鱼，优雅流畅体态，零人类零虫！）
      const fishKinds = ["butterfly", "bluetang", "angelfish"];
      this.reefFish = [];
      for (let i = 0; i < fishKinds.length; i++) {
        const kind = fishKinds[i];
        const dir = i % 2 === 0 ? 1 : -1;
        const patrolY = H * (0.41 + i * 0.08 + sRand(-0.025, 0.025));
        this.reefFish.push({
          kind,
          x: W * lerp(0.22, 0.78, (i + sRand(0.15, 0.85)) / 3),
          y: patrolY,
          homeY: patrolY,
          vx: dir * sRand(22, 34),
          vy: 0,
          facing: dir,
          phase: sRand(0, 6.28),
          turnTimer: sRand(5, 11),
          scale: (kind === "butterfly" ? sRand(34, 40) : (kind === "angelfish" ? sRand(38, 44) : sRand(36, 42))) * sz,
          depth: 0.62 + i * 0.04,
        });
      }

      // 6. 栖居于前景/中近景海葵间的 3 条条纹小丑鱼（随海葵探头穿梭，鼠标靠近害羞钻回海葵！）
      const anemones = this.corals.filter((c) => (c.species === "anemone" || c.species === "staghorn") && c.layer >= 2);
      this.clowns = [];
      const clownN = 3;
      for (let i = 0; i < clownN; i++) {
        const home = anemones.length ? anemones[(i * 2) % anemones.length] : { cx: W * (0.3 + i * 0.2), cy: H * 0.78, layer: 3, depth: 0.82 };
        this.clowns.push({
          x: home.cx + sRand(-38, 38) * sz,
          y: home.cy - sRand(34, 68) * sz,
          homeX: home.cx,
          homeY: home.cy - 22 * sz,
          homeLayer: clamp(home.layer || 3, 2, 4),
          vx: sRand(-18, 18),
          vy: sRand(-7, 7),
          facing: rng() < 0.5 ? 1 : -1,
          phase: sRand(0, 6.28),
          scale: sRand(22, 28) * sz,
          depth: clamp((home.depth || 0.82) + 0.03, 0.66, 0.96),
          hiding: 0,
        });
      }

      // 7. 远景高处缓缓滑翔掠过的 1 只剪影小海龟（柔和融入远景水光与深海景深！）
      const tDir = rng() < 0.5 ? 1 : -1;
      this.turtle = {
        x: W * sRand(0.24, 0.76),
        y: H * sRand(0.16, 0.23),
        baseY: H * sRand(0.17, 0.23),
        vx: tDir * sRand(14, 21),
        facing: tDir,
        phase: sRand(0, 6.28),
        scale: sRand(42, 52) * sz,
        depth: 0.18,
      };

      // 7b. 10% 概率惊喜彩蛋：极远深海背景小潜水艇（10/99 个精选种子初始即在后方深海缓缓巡游 + 长时播放每 45–70s 按 10% 概率触发！）
      this.subCooldown = sRand(45, 70);
      if (SUBMARINE_SEEDS.has(sd)) {
        const subDir = (sd % 2 === 0) ? 1 : -1;
        const subY = H * sRand(0.27, 0.36);
        const subScale = W * sRand(0.046, 0.054); // 总长约占画宽 5.8%–6.8%（小巧克制的远景潜艇！）
        const subX = W * (subDir > 0 ? sRand(0.28, 0.58) : sRand(0.42, 0.72));
        const initWake = [];
        for (let k = 0; k < 6; k++) {
          initWake.push({
            x: subX - subDir * (subScale * 0.68 + k * 14 * sz),
            y: subY + (k * 2.5 - 4) * sz,
            vy: 8 + k * 1.4,
            life: k * 0.45,
            maxLife: 3.4,
            ch: k % 3 === 0 ? "o" : (k % 2 === 0 ? "'" : "."),
          });
        }
        this.submarine = {
          active: true,
          x: subX, y: subY, baseY: subY,
          vx: subDir * sRand(16, 23) * sz,
          facing: subDir,
          scale: subScale,
          phase: sRand(0, 6.28),
          wakeTimer: 0.2,
          wake: initWake,
        };
      } else {
        this.submarine = { active: false, x: -200, y: H * 0.30, baseY: H * 0.30, vx: 18, facing: 1, scale: W * 0.05, phase: 0, wakeTimer: 0, wake: [] };
      }

      // 8. 深水飘浮的星点微光浮游生物
      this.plankton = [];
      const plN = 56 + Math.floor(rng() * 20);
      for (let i = 0; i < plN; i++) {
        this.plankton.push({
          x: W * sRand(0.06, 0.94),
          y: H * sRand(0.13, 0.72),
          vx: sRand(2.5, 9.5) * (rng() < 0.5 ? 1 : -1),
          vy: sRand(-4.5, 3.5),
          phase: sRand(0, 6.28),
          bright: sRand(0.45, 0.95),
          isStar: rng() < 0.55,
        });
      }

      // 9. 柔和斜射水下折射光柱
      this.rays = [];
      for (let i = 0; i < 6; i++) {
        this.rays.push({
          u: lerp(0.14, 0.86, (i + sRand(0.12, 0.88)) / 6),
          width: sRand(0.045, 0.092),
          tilt: sRand(0.05, 0.13),
          phase: sRand(0, 6.28),
          speed: sRand(0.24, 0.48),
        });
      }

      this._farCoralCacheKey = "";
      this._syncBubbles();
    }

    _syncBubbles() {
      const W = this.width, H = this.height;
      const target = clamp(Math.round(this.opts.bubbleCount || 32), 0, 80);
      while (this.bubbles.length < target) {
        this.bubbles.push({
          x: Math.random() * W,
          y: H * (0.16 + Math.random() * 0.84),
          vy: 18 + Math.random() * 34,
          phase: Math.random() * 6.28,
          big: Math.random() < 0.26,
        });
      }
      if (this.bubbles.length > target) this.bubbles.length = target;
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height;
      const cur = clamp(this.opts.currentStrength || 1.0, 0.2, 2.0);
      const t = this.time;

      // 远景小鱼群波浪形游动（每次游出画面后真随机换方向、水层高度、速度与配色，永不固定轨迹重复）
      for (let si = 0; si < this.farSchools.length; si++) {
        const sc = this.farSchools[si];
        sc.phase += dt * sc.waveFreq * cur;
        sc.cx += sc.vx * cur * dt;
        if ((sc.dir > 0 && sc.cx > W + 165) || (sc.dir < 0 && sc.cx < -165)) {
          const newDir = Math.random() < 0.5 ? 1 : -1;
          sc.dir = newDir;
          const spd = 15 + Math.random() * 19;
          sc.vx = spd * newDir;
          sc.cx = newDir > 0 ? -(150 + Math.random() * 180) : (W + 150 + Math.random() * 180);
          sc.baseY = H * (sc.layer === 0 ? (0.17 + Math.random() * 0.16) : (0.26 + Math.random() * 0.24));
          sc.waveAmp = (18 + Math.random() * 18) * clamp(H / 720, 0.78, 1.65);
          sc.waveFreq = 0.30 + Math.random() * 0.34;
          sc.palIdx = Math.floor(Math.random() * 3);
        }
        for (let i = 0; i < sc.members.length; i++) {
          sc.members[i].phase += dt * sc.members[i].wobbleFreq * 2.1;
        }
      }

      // 中景热带礁鱼悠然巡游（自然随机掉头、随机切换巡游水层高度与游速，鼠标猛靠近微避）
      for (let i = 0; i < this.reefFish.length; i++) {
        const rf = this.reefFish[i];
        rf.phase += dt * 4.6;
        rf.turnTimer -= dt;
        if (rf.turnTimer <= 0 || rf.x < W * 0.08 || rf.x > W * 0.92) {
          if (rf.x < W * 0.12) rf.facing = 1;
          else if (rf.x > W * 0.88) rf.facing = -1;
          else rf.facing = Math.random() < 0.78 ? -rf.facing : rf.facing;
          rf.turnTimer = 5.5 + Math.random() * 8.5;
          rf.homeY = H * (0.35 + Math.random() * 0.27);
          rf.cruiseSpd = 20 + Math.random() * 16;
        }
        let targetVx = rf.facing * (rf.cruiseSpd || (24 + (i % 2) * 8)) * cur;
        let targetY = rf.homeY + Math.sin(t * 0.65 + rf.phase * 0.12) * 34;

        if (this.opts.pointer && this.pointer.active) {
          const dx = rf.x - this.pointer.x, dy = rf.y - this.pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 165 && dist > 1) {
            targetVx += (dx / dist) * 70;
            targetY += (dy / dist) * 42;
          }
        }
        rf.vx = lerp(rf.vx, targetVx, Math.min(1, dt * 2.2));
        rf.vy = lerp(rf.vy, (targetY - rf.y) * 1.4, Math.min(1, dt * 2.4));
        rf.x = clamp(rf.x + rf.vx * dt, 24, W - 24);
        rf.y = clamp(rf.y + rf.vy * dt, H * 0.24, H * 0.72);
        if (Math.abs(rf.vx) > 6) rf.facing = rf.vx >= 0 ? 1 : -1;
      }

      // 海葵小丑鱼探头巡游与害羞躲藏
      for (let i = 0; i < this.clowns.length; i++) {
        const cf = this.clowns[i];
        cf.phase += dt * 5.6;
        const pDist = (this.opts.pointer && this.pointer.active)
          ? Math.hypot(cf.x - this.pointer.x, cf.y - this.pointer.y) : 9999;
        const scared = pDist < 175;
        cf.hiding = lerp(cf.hiding, scared ? 1 : 0, Math.min(1, dt * 4.5));

        const roamX = cf.homeX + Math.sin(t * 0.58 + cf.phase * 0.08 + i * 2.1) * 74;
        const roamY = cf.homeY - 22 + Math.cos(t * 0.76 + cf.phase * 0.08 + i) * 28;
        const tx = lerp(roamX, cf.homeX, cf.hiding);
        const ty = lerp(roamY, cf.homeY + 12, cf.hiding);

        cf.vx += (tx - cf.x) * (scared ? 4.8 : 1.45) * dt;
        cf.vy += (ty - cf.y) * (scared ? 4.8 : 1.45) * dt;
        cf.vx *= Math.exp(-dt * 2.6);
        cf.vy *= Math.exp(-dt * 2.6);
        cf.x = clamp(cf.x + cf.vx * dt, 26, W - 26);
        cf.y = clamp(cf.y + cf.vy * dt, H * 0.24, H * 0.90);
        if (Math.abs(cf.vx) > 4.5) cf.facing = cf.vx >= 0 ? 1 : -1;
      }

      // 远景高处海龟缓慢优雅滑翔（出屏后真随机换方向、高度、滑翔速度与蓄势间距，绝不机械往返）
      if (this.turtle) {
        const tu = this.turtle;
        tu.phase += dt * 1.65;
        tu.x += tu.vx * cur * dt;
        tu.y = tu.baseY + Math.sin(tu.phase * 0.55) * 18;
        if ((tu.facing > 0 && tu.x > W + 160) || (tu.facing < 0 && tu.x < -160)) {
          const newDir = Math.random() < 0.5 ? 1 : -1;
          tu.facing = newDir;
          tu.vx = newDir * (12 + Math.random() * 11);
          tu.baseY = H * (0.14 + Math.random() * 0.13);
          const pad = 140 + Math.random() * 280;
          tu.x = newDir > 0 ? -pad : (W + pad);
        }
      }

      // 极远深海背景小潜水艇彩蛋推进 + 每 45–70 秒 10% 概率动态触发
      const sub = this.submarine;
      if (sub && sub.active) {
        sub.phase += dt * 2.4;
        sub.x += sub.vx * cur * dt;
        sub.y = sub.baseY + Math.sin(sub.phase * 0.42) * 8;
        sub.wakeTimer -= dt;
        if (sub.wakeTimer <= 0) {
          sub.wakeTimer = 0.28 + Math.random() * 0.22;
          sub.wake.push({
            x: sub.x - sub.facing * sub.scale * 0.68,
            y: sub.y + (Math.random() - 0.5) * 5,
            vy: 9 + Math.random() * 7,
            life: 0,
            maxLife: 2.8 + Math.random() * 1.4,
            ch: Math.random() < 0.28 ? "o" : (Math.random() < 0.5 ? "'" : "."),
          });
          if (sub.wake.length > 14) sub.wake.shift();
        }
        for (let i = sub.wake.length - 1; i >= 0; i--) {
          const b = sub.wake[i];
          b.life += dt;
          b.y -= b.vy * dt;
          b.x += Math.sin(b.life * 3.0 + i) * 4 * dt;
          if (b.life >= b.maxLife) sub.wake.splice(i, 1);
        }
        const padOut = sub.scale * 2.4 + 60;
        if ((sub.facing > 0 && sub.x > W + padOut) || (sub.facing < 0 && sub.x < -padOut)) {
          sub.active = false;
          sub.wake.length = 0;
          this.subCooldown = 45 + Math.random() * 25;
        }
      } else {
        this.subCooldown -= dt;
        if (this.subCooldown <= 0) {
          this.subCooldown = 45 + Math.random() * 25;
          this._subRollCount++;
          if (Math.random() < 0.10) {
            this._spawnSubmarine(false);
          }
        }
      }

      for (let i = 0; i < this.plankton.length; i++) {
        const pl = this.plankton[i];
        pl.phase += dt * 1.7;
        pl.x += (pl.vx + Math.sin(pl.phase) * 6) * cur * dt;
        pl.y += (pl.vy + Math.cos(pl.phase * 0.8) * 3.5) * dt;
        if (pl.x > W + 16) pl.x = -14;
        if (pl.x < -16) pl.x = W + 14;
        if (pl.y < H * 0.12) pl.y = H * 0.72;
        if (pl.y > H * 0.76) pl.y = H * 0.14;
      }

      for (let i = 0; i < this.bubbles.length; i++) {
        const bb = this.bubbles[i];
        bb.phase += dt * 3.0;
        bb.y -= bb.vy * dt;
        bb.x += Math.sin(bb.phase) * 14 * cur * dt;
        if (bb.y < H * 0.08) {
          bb.y = H * (0.76 + Math.random() * 0.24);
          bb.x = Math.random() * W;
        }
      }

      this.pointer.vx *= Math.exp(-dt * 5.0);
      this.pointer.vy *= Math.exp(-dt * 5.0);
    }

    // 核心珊瑚单元格渲染：使用预建查表 LUT（零每格 mixRgb/rgbCss 分配！）完整保留局部紫外荧光与反向黑白灰异色！
    _drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, shade, edgeKind, depth, seed, tick, fluor) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 0.81, 0, 2.5);
      const hv = hash3(col, r, seed * 17 + 31);
      const hc = (hash3(col, r, tick * 13 + seed) * 256) | 0;
      const fl = clamp(fluor != null ? fluor : (edgeKind === 3 ? 0.92 : 0.0), 0, 1);
      const s = clamp(shade, 0, 1);

      const lut = this._activeCoralLut;
      let baseCss, glyphCss, edge0Css, effLum;
      if (lut) {
        if (lut.isUV) {
          const si = s >= 0.999 ? 7 : ((s * 8) | 0);
          const fi = clamp((fl * 7 + 0.5) | 0, 0, 7);
          const idx = (si << 3) | fi;
          baseCss = lut.base[idx];
          glyphCss = lut.glyph[idx];
          edge0Css = lut.edge0[idx];
          effLum = lut.lum[idx];
        } else {
          const idx = (edgeKind === 3 || fl > 0.78) ? 24 : (s >= 0.999 ? 23 : ((s * 24) | 0));
          baseCss = lut.base[idx];
          glyphCss = lut.glyph[idx];
          edge0Css = lut.edge0[idx];
          effLum = s;
        }
      } else {
        baseCss = rgbCss(pal.mid);
        glyphCss = rgbCss(pal.tip);
        edge0Css = baseCss;
        effLum = s;
      }

      // 独创反向黑白灰异色（0% 零黑白纯彩 -> 100% 约 20% -> 250% 约 55% 鲜明黑白灰活码！）
      let isMono = false;
      let monoIdx = 0;
      if (ar > 0.001 && depth >= 0.26) {
        const blockHash = hash3((col >> 1) * 5 + 3, (r >> 1) * 7 + 11, seed * 19 + (tick >> 1));
        const cellHash = hash3(col * 3 + 7, r * 5 + 13, seed * 29 + tick);
        const blended = blockHash * 0.52 + cellHash * 0.48;
        const monoProb = clamp((edgeKind >= 2 ? 0.21 : 0.24) * ar * (0.68 + 0.32 * depth), 0, 0.62);
        if (blended < monoProb) {
          isMono = true;
          const mRoll = hash3((col >> 1) * 11 + col, (r >> 1) * 13 + r, tick * 17 + seed);
          if (th.isUV && fl < 0.32) {
            monoIdx = mRoll < 0.52 ? 4 : (mRoll < 0.86 ? 3 : 2);
          } else if (edgeKind === 3 || effLum > 0.74) {
            monoIdx = mRoll < 0.62 ? 0 : (mRoll < 0.84 ? 1 : 4);
          } else if (effLum < 0.30) {
            monoIdx = mRoll < 0.56 ? 4 : (mRoll < 0.80 ? 3 : 1);
          } else {
            monoIdx = mRoll < 0.26 ? 0 : (mRoll < 0.48 ? 1 : (mRoll < 0.68 ? 2 : (mRoll < 0.84 ? 3 : 4)));
          }
        }
      }

      if (edgeKind === 0) {
        ctx.globalAlpha = clamp((0.26 + 0.36 * depth) * (0.72 + 0.28 * hv), 0.14, 0.66);
        ctx.fillStyle = isMono ? MONO_HEX[monoIdx === 4 ? 2 : monoIdx] : edge0Css;
        ctx.fillText(hc % 3 === 0 ? DIFF_MID[hc % DIFF_MID.length] : EDGE_LIGHT[hc % 3], cx0, cy0 + 1);
        return;
      }

      const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
      const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;

      if (edgeKind === 1) {
        if (hv > 0.38 || isMono) {
          ctx.globalAlpha = isMono ? clamp(0.74 + 0.18 * depth, 0.58, 0.92) : clamp(0.42 + 0.28 * depth, 0.28, 0.74);
          ctx.fillStyle = isMono ? MONO_HEX[monoIdx] : baseCss;
          ctx.fillRect(rx0, ry0, rw0, rh0);
        }
        ctx.globalAlpha = clamp(0.64 + 0.26 * depth, 0.44, 0.92);
        ctx.fillStyle = isMono ? MONO_HEX[monoIdx <= 1 ? 4 : 0] : glyphCss;
        ctx.fillText(hc % 2 === 0 ? EDGE_HEAVY[hc % 2] : DIFF_MID[hc % DIFF_MID.length], cx0, cy0 + 1);
        return;
      }

      const cellAlpha = (edgeKind === 3 && (!th.isUV || fl > 0.55))
        ? clamp(0.86 + 0.12 * depth, 0.74, 0.99)
        : clamp(0.70 + 0.24 * depth, 0.58, 0.95);

      if (isMono) {
        ctx.globalAlpha = clamp(cellAlpha + 0.05, 0.74, 0.98);
        ctx.fillStyle = MONO_HEX[monoIdx];
        ctx.fillRect(rx0, ry0, rw0, rh0);
        ctx.fillStyle = monoIdx <= 1 ? "#080B10" : (monoIdx === 2 ? "#FFFFFF" : "#DCE4EC");
        ctx.globalAlpha = th.isUV && fl < 0.32 ? 0.74 : 0.94;
        const rIdx = clamp(Math.floor(effLum * SKIN_RAMP.length) + ((hc % 3) - 1), 0, SKIN_RAMP.length - 1);
        ctx.fillText(edgeKind === 3 && fl > 0.6 ? (hc % 2 ? "@" : "*") : SKIN_RAMP[rIdx], cx0, cy0 + 1);
      } else {
        ctx.globalAlpha = cellAlpha;
        ctx.fillStyle = baseCss;
        ctx.fillRect(rx0, ry0, rw0, rh0);
        ctx.fillStyle = glyphCss;
        ctx.globalAlpha = (th.isUV && fl < 0.25) ? clamp(0.46 + 0.24 * depth, 0.36, 0.72) : clamp(0.72 + 0.24 * depth, 0.56, 0.96);
        const rIdx = clamp(Math.floor(effLum * SKIN_RAMP.length) + ((hc % 3) - 1), 0, SKIN_RAMP.length - 1);
        ctx.fillText((edgeKind === 3 && fl > 0.65) ? (hc % 3 === 0 ? "O" : (hc % 2 ? "@" : "*")) : SKIN_RAMP[rIdx], cx0, cy0 + 1);
      }
    }

    // 绘制珊瑚与岩石接合处的钙化根盘与接触微暗影（完整弧底并顺岩斜率贴合，零相消变直！）
    _drawHoldfast(ctx, c, pal, tickBase) {
      if (!c.holdfastR || c.layer === 0) return;
      const cw = this.cw, ch = this.ch;
      const rx = c.holdfastR, ry = Math.max(ch * 1.8, c.holdfastR * 0.56);
      const prof = c.holdfastProfile;
      const maxDrop = prof ? Math.max(0, prof.maxDrop) : 0;
      const minDrop = prof ? Math.min(0, prof.minDrop) : 0;
      const c0 = Math.max(0, Math.floor((c.cx - rx * 1.18) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((c.cx + rx * 1.18) / cw));
      const r0 = Math.max(0, Math.floor((c.cy + minDrop * 0.55 - ry * 1.25) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((c.cy + maxDrop * 0.55 + ry * 1.35) / ch));
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const ox = cx0 - c.cx;
          const rockSlopeDy = prof ? this._sampleRockSlope(prof, ox) * 0.55 : 0;
          const dx = ox / rx;
          const dy = (cy0 - (c.cy + rockSlopeDy)) / ry;
          const hfLobe = (Math.max(ch * 0.58, ry * 0.11) * Math.sin(dx * 6.4 + c.seed) + Math.max(ch * 0.28, ry * 0.055) * Math.cos(dx * 10.4 - c.seed)) / Math.max(1, ry);
          const wave = 1.0 + hfLobe;
          const d = (dy > 0 ? Math.pow(Math.pow(Math.abs(dx), 1.66) + Math.pow(dy, 1.66), 1 / 1.66) : Math.hypot(dx, dy)) / wave;
          if (d > 1.06) continue;
          const botAO = smoothstep(0.25, 1.02, dy);
          const sh = clamp((0.24 - d * 0.13) * lerp(1.0, 0.58, botAO), 0.05, 0.26);
          const ek = d < 0.70 ? 2 : (d < 0.92 ? 1 : 0);
          this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed + 5, tickBase, 0.0);
        }
      }
    }

    // 局部紫外克制微晕（从单张共享微晕图集条切片绘制，稳态 0 createRadialGradient、零新建 canvas！）
    _drawLocalMicroGlow(ctx, x, y, radius, palIdx, alpha) {
      if (alpha <= 0.015 || radius < 6) return;
      if (!this._glowAtlasCanvas || !this._glowSpriteCount) return;
      const sx = (palIdx % this._glowSpriteCount) * 66;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = alpha;
      ctx.drawImage(this._glowAtlasCanvas, sx, 0, 64, 64, x - radius, y - radius, radius * 2, radius * 2);
      ctx.restore();
    }

    // 高速紧包围盒线段栅格化器（支持精确逐段荧光梯度 _segFluor！）
    _rasterizeSegments(ctx, segs, maxNorm, c, pal, tickBase, mode) {
      const cw = this.cw, ch = this.ch, cols = this.cols, rows = this.rows;
      const stamp = ++this._stampId;
      const distBuf = this._segDist, shBuf = this._segSh, flBuf = this._segFluor, tipBuf = this._segTip, stBuf = this._segStamp;
      let gC0 = cols, gC1 = -1, gR0 = rows, gR1 = -1;

      for (let i = 0; i < segs.length; i++) {
        const sg = segs[i];
        const padX = sg.r * maxNorm + cw;
        const padY = sg.r * maxNorm + ch;
        const c0 = Math.max(0, Math.floor((Math.min(sg.ax, sg.bx) - padX) / cw));
        const c1 = Math.min(cols - 1, Math.ceil((Math.max(sg.ax, sg.bx) + padX) / cw));
        const r0 = Math.max(0, Math.floor((Math.min(sg.ay, sg.by) - padY) / ch));
        const r1 = Math.min(rows - 1, Math.ceil((Math.max(sg.ay, sg.by) + padY) / ch));
        if (c0 > c1 || r0 > r1) continue;
        if (c0 < gC0) gC0 = c0; if (c1 > gC1) gC1 = c1;
        if (r0 < gR0) gR0 = r0; if (r1 > gR1) gR1 = r1;

        const sx = sg.bx - sg.ax, sy = sg.by - sg.ay, len2 = sx * sx + sy * sy + 1e-6;
        const invR = 1 / Math.max(1, sg.r);

        for (let r = r0; r <= r1; r++) {
          const cy0 = r * ch + ch * 0.5;
          const rowOff = r * cols;
          for (let col = c0; col <= c1; col++) {
            const cx0 = col * cw + cw * 0.5;
            const tt = clamp(((cx0 - sg.ax) * sx + (cy0 - sg.ay) * sy) / len2, 0, 1);
            const px = sg.ax + tt * sx, py = sg.ay + tt * sy;
            const nd = Math.hypot(cx0 - px, cy0 - py) * invR;
            if (nd > maxNorm) continue;
            const idx = rowOff + col;
            if (stBuf[idx] !== stamp || nd < distBuf[idx]) {
              stBuf[idx] = stamp;
              distBuf[idx] = nd;
              if (mode === 0) {
                // staghorn：仅终级枝末梢 30% 发出精致荧光！
                shBuf[idx] = clamp(0.56 - ((cx0 - px) * 0.35 + (cy0 - py) * 0.65) * invR * 0.45, 0.14, 0.96);
                const tipFl = sg.isTip ? smoothstep(0.28, 0.95, tt) : 0.0;
                flBuf[idx] = tipFl;
                tipBuf[idx] = tipFl > 0.52 ? 1 : 0;
              } else if (mode === 1) {
                // anemone：触手下 72% 暗体，仅最末 24% 珠尖激发璀璨荧光！
                const along = sg.isTip ? (0.5 + 0.5 * tt) : (0.5 * tt);
                shBuf[idx] = clamp(0.22 + along * 0.72, 0.14, 0.98);
                const tipFl = sg.isTip ? smoothstep(0.52, 0.96, tt) : 0.0;
                flBuf[idx] = tipFl;
                tipBuf[idx] = tipFl > 0.56 ? 1 : 0;
              } else {
                // seafan：主干深暗，仅最外侧细羽末梢星点荧光！
                shBuf[idx] = clamp(0.84 - nd * 0.36, 0.18, 0.94);
                const tipFl = sg.isTip ? smoothstep(0.45, 0.96, tt) : 0.0;
                flBuf[idx] = tipFl;
                tipBuf[idx] = tipFl > 0.58 ? 1 : 0;
              }
            }
          }
        }
      }

      if (gC0 > gC1 || gR0 > gR1) return;
      const coreTh = mode === 2 ? 0.86 : 0.88;
      const midTh = mode === 2 ? 1.28 : 1.22;
      for (let r = gR0; r <= gR1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const rowOff = r * cols;
        for (let col = gC0; col <= gC1; col++) {
          const idx = rowOff + col;
          if (stBuf[idx] !== stamp) continue;
          const nd = distBuf[idx];
          const ek = nd <= coreTh ? (tipBuf[idx] ? 3 : 2) : (nd <= midTh ? 1 : 0);
          this._drawCoralCell(ctx, col, r, col * cw, y0, col * cw + cw * 0.5, cy0, pal, shBuf[idx], ek, c.depth, c.seed, tickBase, flBuf[idx]);
        }
      }
    }

    // 渲染单株珊瑚（13 大形态 + 精准贴岩根基 + 预建 LUT 零分配 + 精灵局部微晕！）
    _drawCoral(ctx, c, skipGlow, tickOverride) {
      const cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      const cur = clamp(this.opts.currentStrength || 1.0, 0.2, 2.0);
      const effPalIdx = ((th.isUV && c.uvPalIdx != null) ? c.uvPalIdx : c.palIdx) % th.palettes.length;
      const pal = th.palettes[effPalIdx];
      this._activeCoralLut = (this._coralLuts && this._coralLuts[c.layer]) ? this._coralLuts[c.layer][effPalIdx] : null;
      const sway = Math.sin(t * 1.12 * cur + c.phase) * c.swayAmp;
      const tickBase = tickOverride != null ? tickOverride : Math.floor(t * (1.8 + c.depth * 0.8));
      const doLocalGlow = (th.isUV || th.isTwilight) && c.layer >= 2;
      const glowPts = doLocalGlow ? [] : null;

      if (c.species === "staghorn") {
        this._drawHoldfast(ctx, c, pal, tickBase);
        const segs = [];
        for (let i = 0; i < c.parts.length; i++) {
          const b = c.parts[i];
          const sw0 = sway * clamp((c.cy - b.ay) / (120 * c.sc), 0, 1.25);
          const sw1 = sway * clamp((c.cy - b.by) / (120 * c.sc), 0, 1.25);
          const ax = b.ax + sw0, ay = b.ay;
          const mx = b.mx + (sw0 + sw1) * 0.5, my = b.my;
          const bx = b.bx + sw1, by = b.by;
          if (glowPts && b.isTip && (i & 1) === 0) glowPts.push({ x: bx, y: by, r: 24 * c.sc });
          for (let s = 0; s < 3; s++) {
            const f0 = s / 3, f1 = (s + 1) / 3, m0 = 1 - f0, m1 = 1 - f1;
            const p0x = m0 * m0 * ax + 2 * m0 * f0 * mx + f0 * f0 * bx;
            const p0y = m0 * m0 * ay + 2 * m0 * f0 * my + f0 * f0 * by;
            const p1x = m1 * m1 * ax + 2 * m1 * f1 * mx + f1 * f1 * bx;
            const p1y = m1 * m1 * ay + 2 * m1 * f1 * my + f1 * f1 * by;
            const rad = Math.max(cw * 0.40, lerp(b.r0, b.r1, (f0 + f1) * 0.5));
            segs.push({ ax: p0x, ay: p0y, bx: p1x, by: p1y, r: rad, isTip: b.isTip && s === 2 });
          }
        }
        this._rasterizeSegments(ctx, segs, 1.50, c, pal, tickBase, 0);
      } else if (c.species === "tubes") {
        for (let ti = 0; ti < c.parts.length; ti++) {
          const tb = c.parts[ti];
          const tx = tb.tx + sway * 0.95, ty = tb.ty;
          const tSlope = tb.rockSlope || 0;
          if (glowPts && (ti & 1) === 0) glowPts.push({ x: tx, y: ty, r: tb.r * 2.3 });
          const pad = tb.r + cw * 1.3;
          const c0 = Math.max(0, Math.floor((Math.min(tb.bx, tx) - pad) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((Math.max(tb.bx, tx) + pad) / cw));
          const r0 = Math.max(0, Math.floor((ty - tb.r * 0.7 - ch) / ch));
          const r1 = Math.min(this.rows - 1, Math.ceil((tb.by + tb.r * 0.95 + ch * 1.5) / ch));
          for (let r = r0; r <= r1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            const uY = clamp((cy0 - ty) / Math.max(1, tb.by - ty), -0.35, 1.35);
            const axisX = lerp(tx, tb.bx, clamp(uY, 0, 1));
            for (let col = c0; col <= c1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const mDx = (cx0 - tx) / (tb.r * 1.12);
              const mDy = (cy0 - ty) / (tb.r * 0.46);
              const mD = Math.hypot(mDx, mDy);
              if (mD <= 1.24) {
                if (mD < 0.60) {
                  // 管口深暗空腔：完全不发光
                  this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.05, 2, c.depth, c.seed + ti, tickBase, 0.0);
                } else if (mD <= 1.04) {
                  // 仅管口厚唇环发出局部荧光！
                  this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.96, 3, c.depth, c.seed + ti, tickBase, 0.98);
                } else {
                  this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.72, 1, c.depth, c.seed + ti, tickBase, 0.55);
                }
                continue;
              }
              if (cy0 < ty) continue;
              const widthAtY = tb.r * lerp(1.04, 0.88, clamp(uY, 0, 1));
              const nx = (cx0 - axisX) / Math.max(1, widthAtY);
              const adx = Math.abs(nx);
              if (adx > 1.32) continue;
              // 管底圆润弧形收口并顺着岩面斜率自然贴岩
              const footArc = Math.sqrt(Math.max(0, 1 - Math.min(1, (nx / 1.32) * (nx / 1.32)))) * Math.max(ch * 1.1, tb.r * 0.52);
              const localBaseY = tb.by + (cx0 - tb.bx) * tSlope * 0.62 + footArc;
              if (cy0 > localBaseY) continue;
              const botDist = localBaseY - cy0;
              const botAO = smoothstep(Math.max(ch * 1.6, tb.r * 0.65), 0, botDist);
              const rib = 0.08 * Math.sin(clamp(uY, 0, 1) * 22.0 + ti);
              const cylSh = clamp((0.68 - adx * 0.42 - nx * 0.18 + (1 - clamp(uY, 0, 1)) * 0.22 + rib) * lerp(1.0, 0.48, botAO), 0.06, 0.92);
              // 管身本体压暗，仅贴近顶唇 12% 略带微弱荧光过渡
              const wallFl = smoothstep(0.16, 0.0, clamp(uY, 0, 1)) * 0.48;
              let ek = adx <= 0.92 ? 2 : (adx <= 1.14 ? 1 : 0);
              if (botDist < ch * 0.72) ek = Math.min(ek, 0);
              else if (botDist < ch * 1.35) ek = Math.min(ek, 1);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, cylSh, ek, c.depth, c.seed + ti, tickBase, wallFl);
            }
          }
        }
      } else if (c.species === "chalice") {
        for (let ci = 0; ci < c.parts.length; ci++) {
          const cp = c.parts[ci];
          const px0 = cp.x + cp.tiltX + sway * 0.42, topY = cp.y - cp.cupH;
          const cSlope = cp.rockSlope || 0;
          const footArcR = Math.max(ch * 1.4, cp.rx * 0.24);
          if (glowPts) {
            glowPts.push({ x: px0 - cp.rx * 0.65, y: topY, r: 24 * c.sc });
            glowPts.push({ x: px0 + cp.rx * 0.65, y: topY, r: 24 * c.sc });
          }
          const c0 = Math.max(0, Math.floor((Math.min(cp.x, px0) - cp.rx * 1.38) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((Math.max(cp.x, px0) + cp.rx * 1.38) / cw));
          const r0 = Math.max(0, Math.floor((topY - cp.ry * 1.32) / ch));
          const r1 = Math.min(this.rows - 1, Math.ceil((cp.y + footArcR + cp.rx * 0.26 + ch * 1.5) / ch));
          for (let r = r0; r <= r1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            for (let col = c0; col <= c1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const rdx = (cx0 - px0) / cp.rx;
              const rdy = (cy0 - topY) / cp.ry;
              const ang = Math.atan2(rdy, rdx);
              const ruffle = 1.0 + 0.16 * Math.sin(ang * cp.folds + cp.foldPhase + t * 0.65);
              const rd = Math.hypot(rdx, rdy) / ruffle;
              if (rd <= 1.22) {
                if (rd >= 0.77 && rd <= 1.04) {
                  // 仅波浪杯口薄唇缘发光！
                  this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.97, 3, c.depth, c.seed + ci, tickBase, 0.98);
                } else if (rd < 0.77) {
                  // 内杯腔压暗，偶尔点缀极细小荧光珊瑚芽点
                  const speck = hash3(col, r, c.seed * 7 + ci) > 0.93 && rd > 0.25 ? 0.72 : 0.08;
                  const inSh = clamp(0.14 + rd * 0.48 + 0.08 * Math.sin(ang * cp.folds), 0.08, 0.68);
                  this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, inSh, speck > 0.5 ? 3 : 2, c.depth, c.seed + ci, tickBase, speck);
                } else {
                  this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.62, 1, c.depth, c.seed + ci, tickBase, 0.45);
                }
                continue;
              }
              if (cy0 > topY) {
                const v = clamp((cy0 - topY) / Math.max(1, cp.cupH), 0, 1.35);
                const vClamped = Math.min(1, v);
                const axisX = lerp(px0, cp.x, vClamped);
                const halfW = cp.rx * lerp(0.94, 0.36, Math.pow(vClamped, 0.74));
                const nx = (cx0 - axisX) / Math.max(1, halfW);
                const adx = Math.abs(nx);
                if (adx > 1.28) continue;
                // 茎底顺岩斜率弧形圆融收口，告别平直横切！
                const footArc = Math.sqrt(Math.max(0, 1 - Math.min(1, (nx / 1.28) * (nx / 1.28)))) * footArcR;
                const localBaseY = cp.y + (cx0 - cp.x) * cSlope * 0.58 + footArc;
                if (cy0 > localBaseY) continue;
                const botDist = localBaseY - cy0;
                const botAO = smoothstep(Math.max(ch * 1.8, footArcR * 1.1), 0, botDist);
                const fluting = 0.11 * Math.sin(nx * cp.folds * 2.2 + cp.foldPhase);
                const sh = clamp((0.50 - vClamped * 0.34 - adx * 0.24 + fluting) * lerp(1.0, 0.48, botAO), 0.06, 0.84);
                let ek = adx <= 0.94 ? 2 : (adx <= 1.14 ? 1 : 0);
                if (botDist < ch * 0.72) ek = Math.min(ek, 0);
                else if (botDist < ch * 1.35) ek = Math.min(ek, 1);
                // 杯体外壁与贴岩基茎一律暗体不发光！
                this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed + ci, tickBase, 0.0);
              }
            }
          }
        }
      } else if (c.species === "zoanthid") {
        const zd = c.parts[0];
        const zProf = zd.rockProfile;
        const profDrop = zProf ? Math.max(0, zProf.maxDrop) : 0;
        const zRyBot = Math.max(ch * 3.0, zd.baseRy * 1.18);
        let minX = c.cx - zd.baseRx * 1.24, maxX = c.cx + zd.baseRx * 1.24;
        let minY = zd.matCy - zd.baseRy * 1.35, maxY = zd.matCy + zRyBot * 1.56 + profDrop * 0.62 + ch * 2.4;
        for (let pi = 0; pi < zd.polyps.length; pi++) {
          const p = zd.polyps[pi];
          if (p.px - p.pr * 1.4 < minX) minX = p.px - p.pr * 1.4;
          if (p.px + p.pr * 1.4 > maxX) maxX = p.px + p.pr * 1.4;
          if (p.py - p.pr * 1.4 < minY) minY = p.py - p.pr * 1.4;
          if (p.py + p.pr * 1.4 > maxY) maxY = p.py + p.pr * 1.4;
          if (glowPts && (pi % 4 === 0)) glowPts.push({ x: p.px, y: p.py, r: p.pr * 1.85 });
        }
        const c0 = Math.max(0, Math.floor(minX / cw));
        const c1 = Math.min(this.cols - 1, Math.ceil(maxX / cw));
        const r0 = Math.max(0, Math.floor(minY / ch));
        const r1 = Math.min(this.rows - 1, Math.ceil(maxY / ch));
        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            let bestP = 1e9;
            for (let pi = 0; pi < zd.polyps.length; pi++) {
              const p = zd.polyps[pi];
              const breath = 1.0 + 0.07 * Math.sin(t * 1.9 + p.phase);
              const d = Math.hypot((cx0 - p.px), (cy0 - p.py) * 1.12) / (p.pr * breath);
              if (d < bestP) bestP = d;
            }
            if (bestP <= 1.22) {
              if (bestP <= 0.44) {
                // 仅纽扣中心口盘眼心发出璀璨荧光！
                this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.98, 3, c.depth, c.seed, tickBase, 1.0);
              } else if (bestP <= 0.94) {
                const sh = clamp(0.16 + (0.94 - bestP) * 0.50, 0.10, 0.56);
                const skirtFl = smoothstep(0.68, 0.44, bestP) * 0.34;
                this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, 2, c.depth, c.seed, tickBase, skirtFl);
              } else {
                this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, 0.32, 0, c.depth, c.seed, tickBase, 0.0);
              }
              continue;
            }
            // 仅顺应岩面反对称坡度 + 圆润有机微弧肉垫底边（柔和圆弧无尖角、零穹顶相消变直！）
            const zSlopeDy = zProf ? this._sampleRockSlope(zProf, cx0 - c.cx) * 0.55 : 0;
            const localMatCy = zd.matCy + zSlopeDy;
            const mdx = (cx0 - c.cx) / zd.baseRx;
            const mdyRaw = cy0 - localMatCy;
            const mdy = mdyRaw > 0 ? (mdyRaw / zRyBot) : (mdyRaw / zd.baseRy);
            const zLobe = (Math.max(ch * 0.62, zRyBot * 0.10) * Math.sin(mdx * 6.4 + c.seed) + Math.max(ch * 0.30, zRyBot * 0.05) * Math.cos(mdx * 10.4 - c.seed)) / Math.max(1, zRyBot);
            const mWave = mdyRaw > 0
              ? (1.0 + zLobe)
              : (1.0 + 0.09 * Math.sin(Math.atan2(mdy, mdx) * 5.0 + c.seed));
            const md = (mdyRaw > 0 ? Math.pow(Math.pow(Math.abs(mdx), 1.64) + Math.pow(mdy, 1.64), 1 / 1.64) : Math.hypot(mdx, mdy)) / mWave;
            if (md <= 1.05) {
              const botAO = smoothstep(0.25, 1.0, mdy);
              const mSh = clamp((0.18 - md * 0.08) * lerp(1.0, 0.56, botAO), 0.06, 0.22);
              const mEk = md < 0.78 ? 2 : (md < 0.94 ? 1 : 0);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, mSh, mEk, c.depth, c.seed, tickBase, 0.0);
            }
          }
        }
      } else if (c.species === "anemone") {
        this._drawHoldfast(ctx, c, pal, tickBase);
        const segs = [];
        for (let i = 0; i < c.parts.length; i++) {
          const tn = c.parts[i];
          const wv = Math.sin(t * tn.freq * cur + tn.phase) * 0.26 + Math.sin(t * 0.68 * cur + c.phase) * 0.16;
          let pAng = 0;
          if (this.opts.pointer && this.pointer.active) {
            const dxp = tn.bx - this.pointer.x, dyp = (tn.by - tn.len * 0.6) - this.pointer.y;
            const dp = Math.hypot(dxp, dyp);
            if (dp < 155) pAng = Math.sign(dxp || 1) * (1 - dp / 155) * 0.62;
          }
          const a0 = tn.ang + wv * 0.42 + pAng * 0.4;
          const a1 = tn.ang + wv * 1.12 + pAng;
          const mx = tn.bx + Math.cos(a0) * tn.len * 0.55;
          const my = tn.by + Math.sin(a0) * tn.len * 0.55;
          const ex = tn.bx + Math.cos(a1) * tn.len;
          const ey = tn.by + Math.sin(a1) * tn.len;
          const r = Math.max(cw * 0.36, tn.r);
          if (glowPts && (i % 3 === 0)) glowPts.push({ x: ex, y: ey, r: 18 * c.sc });
          segs.push({ ax: tn.bx, ay: tn.by, bx: mx, by: my, r, isTip: false });
          segs.push({ ax: mx, ay: my, bx: ex, by: ey, r: r * 0.84, isTip: true });
        }
        this._rasterizeSegments(ctx, segs, 1.46, c, pal, tickBase, 1);
      } else if (c.species === "brain") {
        const br = c.parts[0];
        const bcy = c.anchorSurfaceY - br.ry * 0.08;
        if (glowPts) glowPts.push({ x: c.cx, y: bcy - br.ry * 0.25, r: br.rx * 0.72 });
        const maxR = Math.max(br.rx, br.ry) * 1.28;
        const ryBotBase = Math.max(ch * 2.7, br.ry * 0.72);
        const botReach = ryBotBase * 1.52 + Math.abs(br.rx * br.sinT) + ch * 3.2;
        const c0 = Math.max(0, Math.floor((c.cx - maxR) / cw));
        const c1 = Math.min(this.cols - 1, Math.ceil((c.cx + maxR) / cw));
        const r0 = Math.max(0, Math.floor((bcy - maxR) / ch));
        const r1 = Math.min(this.rows - 1, Math.ceil((bcy + botReach) / ch));
        const bp = br.basePhase || 0;
        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const ox = cx0 - c.cx, oy = cy0 - bcy;
            const rxp = ox * br.cosT - oy * br.sinT;
            const ryp = ox * br.sinT + oy * br.cosT;
            const dx = rxp / br.rx;
            let d, dyEff, contactAO = 0;
            if (ryp <= 0) {
              dyEff = ryp / br.ry;
              d = Math.hypot(dx, dyEff);
            } else {
              // 丰润柔和圆弧底腹（p=1.64 平滑饱满无尖角 + 0.62*ch 级钙化微起伏 + 顺岩倾角，无尖底、无平切！）
              const lobePx = Math.max(ch * 0.62, ryBotBase * 0.098) * Math.sin(dx * 6.4 + bp) + Math.max(ch * 0.30, ryBotBase * 0.05) * Math.cos(dx * 10.4 - bp * 1.3);
              const ryBot = Math.max(ch * 1.7, ryBotBase + lobePx);
              const dyBot = ryp / ryBot;
              d = Math.pow(Math.pow(Math.abs(dx), 1.64) + Math.pow(dyBot, 1.64), 1 / 1.64);
              dyEff = dyBot * 0.65;
              contactAO = smoothstep(0.42, 1.06, dyBot);
            }
            if (d > 1.14) continue;
            const lx = rxp * br.freq, ly = ryp * br.freq;
            const wx = lx + Math.sin(ly * 1.3 + c.seed) * br.warp;
            const wy = ly + Math.cos(lx * 1.2 - c.seed) * br.warp;
            const maze = 0.5 + 0.5 * Math.sin(wx * 2.1 + Math.sin(wy * 2.0) * 1.6);
            const dome = clamp(0.76 - d * d * 0.44 - dyEff * 0.28, 0.10, 0.98);
            const sh = clamp(dome * (0.22 + 0.88 * maze) * lerp(1.0, 0.44, contactAO), 0.05, 0.98);
            // 仅高隆迷宫脊纹顶部发出局部荧光，深沟与贴岩底部接触暗影全暗！
            const ridgeFl = smoothstep(0.68, 0.94, maze) * smoothstep(0.32, 0.72, dome) * (1.0 - contactAO * 0.85);
            const ek = d <= 0.92 ? (ridgeFl > 0.55 ? 3 : 2) : (d <= 1.05 ? 1 : 0);
            this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed, tickBase, ridgeFl);
          }
        }
      } else if (c.species === "seafan") {
        this._drawHoldfast(ctx, c, pal, tickBase);
        const segs = [];
        const fanSway = Math.sin(t * 0.90 * cur + c.phase) * 0.08;
        for (let i = 0; i < c.parts.length; i++) {
          const rb = c.parts[i];
          const a0 = rb.ang + fanSway;
          const a1 = a0 + rb.curve;
          const mx = c.cx + Math.cos(a0) * rb.len * 0.52;
          const my = c.cy + Math.sin(a0) * rb.len * 0.52;
          const ex = mx + Math.cos(a1) * rb.len * 0.52;
          const ey = my + Math.sin(a1) * rb.len * 0.52;
          const r = Math.max(cw * 0.34, rb.thick);
          if (glowPts && (i & 1) === 0) glowPts.push({ x: ex, y: ey, r: 22 * c.sc });
          segs.push({ ax: c.cx, ay: c.cy, bx: mx, by: my, r, isTip: false });
          segs.push({ ax: mx, ay: my, bx: ex, by: ey, r: r * 0.72, isTip: true });
          for (const side of [-1, 1]) {
            const ba1 = a0 + side * 0.48;
            const bx1 = mx + Math.cos(ba1) * rb.len * 0.32;
            const by1 = my + Math.sin(ba1) * rb.len * 0.32;
            segs.push({ ax: mx, ay: my, bx: bx1, by: by1, r: Math.max(cw * 0.27, r * 0.52), isTip: true });
            const mx2 = lerp(mx, ex, 0.56), my2 = lerp(my, ey, 0.56);
            const ba2 = a1 + side * 0.46;
            segs.push({ ax: mx2, ay: my2, bx: mx2 + Math.cos(ba2) * rb.len * 0.23, by: my2 + Math.sin(ba2) * rb.len * 0.23, r: Math.max(cw * 0.25, r * 0.44), isTip: true });
          }
        }
        this._rasterizeSegments(ctx, segs, 1.54, c, pal, tickBase, 2);
      } else if (c.species === "plate_tier") {
        // 多层扁盘灵芝珊瑚：先画坚实入岩基柱，再逐层绘宽大扁平波浪薄盘（带清晰年轮明暗 + 紫外仅外缘生长唇线发光！）
        if (c.stalk) {
          const st = c.stalk;
          const sSlope = st.rockSlope || 0;
          const footArcR = Math.max(ch * 1.3, st.r * 0.52);
          const sc0 = Math.max(0, Math.floor((st.x - st.r * 1.35) / cw));
          const sc1 = Math.min(this.cols - 1, Math.ceil((st.x + st.r * 1.35) / cw));
          const sr0 = Math.max(0, Math.floor((st.topY - ch * 0.4) / ch));
          const sr1 = Math.min(this.rows - 1, Math.ceil((st.baseY + footArcR + st.r * 0.5 + ch) / ch));
          for (let r = sr0; r <= sr1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            const v = clamp((cy0 - st.topY) / Math.max(1, st.baseY - st.topY), 0, 1);
            const rad = st.r * lerp(0.84, 1.24, v);
            for (let col = sc0; col <= sc1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const adx = Math.abs(cx0 - st.x) / Math.max(1, rad);
              if (adx > 1.14) continue;
              const footArc = Math.sqrt(Math.max(0, 1 - Math.min(1, (adx / 1.14) * (adx / 1.14)))) * footArcR;
              const localBaseY = st.baseY + (cx0 - st.x) * sSlope * 0.62 + footArc;
              if (cy0 > localBaseY) continue;
              const botDist = localBaseY - cy0;
              const botAO = smoothstep(Math.max(ch * 1.5, footArcR), 0, botDist);
              let ek = adx <= 0.9 ? 2 : 1;
              if (botDist < ch * 0.7) ek = 0;
              else if (botDist < ch * 1.3) ek = Math.min(ek, 1);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, clamp((0.28 - adx * 0.14) * lerp(1.0, 0.52, botAO), 0.06, 0.30), ek, c.depth, c.seed + 11, tickBase, 0.0);
            }
          }
        }
        for (let ti = 0; ti < c.parts.length; ti++) {
          const pl = c.parts[ti];
          const px0 = pl.x + sway * (0.12 + ti * 0.06);
          if (glowPts && ti >= c.parts.length - 2) {
            glowPts.push({ x: px0 - pl.rx * 0.78, y: pl.y, r: 22 * c.sc });
            glowPts.push({ x: px0 + pl.rx * 0.78, y: pl.y, r: 22 * c.sc });
          }
          const c0 = Math.max(0, Math.floor((px0 - pl.rx * 1.24) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((px0 + pl.rx * 1.24) / cw));
          const r0 = Math.max(0, Math.floor((pl.y - pl.ry * 1.44) / ch));
          const r1 = Math.min(this.rows - 1, Math.ceil((pl.y + pl.ry * 1.40) / ch));
          for (let r = r0; r <= r1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            for (let col = c0; col <= c1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const dx = (cx0 - px0) / pl.rx;
              const dy = (cy0 - pl.y) / pl.ry;
              const ang = Math.atan2(dy, dx);
              const waveEdge = 1.0 + 0.14 * Math.sin(ang * pl.folds + pl.phase);
              const d = Math.hypot(dx, dy) / waveEdge;
              if (d > 1.18) continue;
              // 同心生长年轮与微卷荷叶唇缘
              const rings = 0.5 + 0.5 * Math.sin(d * 13.5 + pl.ringPhase);
              const rimFl = smoothstep(0.74, 0.98, d) * smoothstep(0.55, -0.35, dy);
              const underShadow = dy > 0.30 ? 0.24 : 0;
              const sh = clamp(0.58 - dy * 0.34 + rings * 0.16 + rimFl * 0.24 - underShadow, 0.08, 0.98);
              const ek = d <= 0.94 ? (rimFl > 0.52 ? 3 : 2) : (d <= 1.08 ? 1 : 0);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed + ti * 3, tickBase, rimFl);
            }
          }
        }
      } else if (c.species === "cabbage_foliose") {
        // 阔叶千层花瓣/莴苣珊瑚：阔大波浪花瓣前后层叠展开，全弧底花托顺岩坡贴合，零平底硬切！
        this._drawHoldfast(ctx, c, pal, tickBase);
        for (let li = 0; li < c.parts.length; li++) {
          const lf = c.parts[li];
          const px0 = lf.x + sway * (0.14 + lf.row * 0.06);
          const lProf = lf.rockProfile;
          const profDrop = lProf ? Math.max(0, lProf.maxDrop) : 0;
          const lbp = lf.basePhase || 0;
          const lfRyBot = Math.max(ch * 2.5, lf.ry * (1.02 + 0.10 * Math.sin(lbp)));
          if (glowPts && (li & 1) === 0) glowPts.push({ x: px0, y: lf.y - lf.ry * 0.72, r: 22 * c.sc });
          const maxR = Math.max(lf.rx, lf.ry, lfRyBot) * 1.36;
          const c0 = Math.max(0, Math.floor((px0 - maxR) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((px0 + maxR) / cw));
          const r0 = Math.max(0, Math.floor((lf.y - maxR) / ch));
          const r1 = Math.min(this.rows - 1, Math.ceil((Math.max(lf.baseY + profDrop * 0.55 + ch * 3.2, lf.y + lfRyBot * 1.56 + Math.abs(lf.rx * lf.sinT) + ch * 3.2)) / ch));
          for (let r = r0; r <= r1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            for (let col = c0; col <= c1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const ox = cx0 - px0;
              const rockShift = lProf ? this._sampleRockSlope(lProf, ox) * 0.40 : 0;
              const oy = cy0 - (lf.y + rockShift);
              const rxp = ox * lf.cosT - oy * lf.sinT;
              const ryp = ox * lf.sinT + oy * lf.cosT;
              const dx = rxp / lf.rx;
              const lfLobePx = Math.max(ch * 0.60, lfRyBot * 0.095) * Math.sin(dx * 6.4 + lbp) + Math.max(ch * 0.28, lfRyBot * 0.048) * Math.cos(dx * 10.2 - lbp * 1.2);
              const lfEffBot = Math.max(ch * 1.6, lfRyBot + lfLobePx);
              const dy = ryp > 0 ? (ryp / lfEffBot) : (ryp / lf.ry);
              const ang = Math.atan2(dy, dx);
              const scallop = 1.0 + 0.13 * Math.sin(ang * lf.scallops + lf.phase);
              const rawD = ryp > 0 ? Math.pow(Math.pow(Math.abs(dx), 1.66) + Math.pow(dy, 1.66), 1 / 1.66) : Math.hypot(dx, dy);
              const d = rawD / scallop;
              if (d > 1.16) continue;
              const veins = 0.5 + 0.5 * Math.cos(ang * lf.scallops * 2.4 + d * 4.5);
              const botAO = smoothstep(0.45, 1.08, dy);
              // 仅阔叶上方外卷边缘发柔和荧光，花瓣中心与贴岩底座压暗！
              const rimFl = smoothstep(0.70, 0.96, d) * smoothstep(0.28, -0.45, dy) * (1.0 - botAO * 0.85);
              const rowLift = lf.row === 1 ? 0.10 : -0.06;
              const sh = clamp((0.54 - dy * 0.34 + veins * 0.14 + rowLift + rimFl * 0.24) * lerp(1.0, 0.48, botAO), 0.06, 0.98);
              const ek = d <= 0.94 ? (rimFl > 0.52 ? 3 : 2) : (d <= 1.06 ? 1 : 0);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed + li * 5, tickBase, rimFl);
            }
          }
        }
      } else if (c.species === "massive_boulder") {
        // 巨型扁圆星孔/蜂窝块状珊瑚：宽顶厚重巨丘 + 圆润贴岩微弧底与接触暗影，绝无平直底线亦无尖角！
        const mb = c.parts[0];
        const bcy = c.anchorSurfaceY - mb.ry * 0.08;
        if (glowPts) {
          glowPts.push({ x: c.cx - mb.rx * 0.36, y: bcy - mb.ry * 0.20, r: 24 * c.sc });
          glowPts.push({ x: c.cx + mb.rx * 0.36, y: bcy - mb.ry * 0.18, r: 24 * c.sc });
        }
        const maxR = Math.max(mb.rx, mb.ry) * 1.28;
        const ryBotBase = Math.max(ch * 2.7, mb.ry * 0.72);
        const botReach = ryBotBase * 1.52 + Math.abs(mb.rx * mb.sinT) + ch * 3.2;
        const c0 = Math.max(0, Math.floor((c.cx - maxR) / cw));
        const c1 = Math.min(this.cols - 1, Math.ceil((c.cx + maxR) / cw));
        const r0 = Math.max(0, Math.floor((bcy - maxR) / ch));
        const r1 = Math.min(this.rows - 1, Math.ceil((bcy + botReach) / ch));
        const bp = mb.basePhase || 0;
        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const ox = cx0 - c.cx, oy = cy0 - bcy;
            const rxp = ox * mb.cosT - oy * mb.sinT;
            const ryp = ox * mb.sinT + oy * mb.cosT;
            const dx = rxp / mb.rx;
            let d, dyEff, contactAO = 0;
            if (ryp <= 0) {
              dyEff = ryp / mb.ry;
              // 上部保留标志性厚重宽顶巨石超椭圆轮廓
              d = Math.pow(Math.pow(Math.abs(dx), 2.35) + Math.pow(Math.abs(dyEff), 2.35), 1 / 2.35);
            } else {
              // 下部采用饱满自然椭圆弧底（p=1.62 圆润饱满无尖底）+ 0.62*ch 级柔和钙化叶瓣微起伏 + 顺岩宏观倾角 + 贴岩接触 AO！
              const lobePx = Math.max(ch * 0.62, ryBotBase * 0.098) * Math.sin(dx * 6.4 + bp) + Math.max(ch * 0.30, ryBotBase * 0.05) * Math.cos(dx * 10.4 - bp * 1.3);
              const ryBot = Math.max(ch * 1.7, ryBotBase + lobePx);
              const dyBot = ryp / ryBot;
              d = Math.pow(Math.pow(Math.abs(dx), 1.62) + Math.pow(dyBot, 1.62), 1 / 1.62);
              dyEff = dyBot * 0.65;
              contactAO = smoothstep(0.42, 1.06, dyBot);
            }
            if (d > 1.14) continue;
            const u = rxp * mb.cellFreq, v = ryp * mb.cellFreq;
            // 蜂窝星孔细胞纹理（三向晶格波叠加）
            const h1 = Math.cos(u * 2.1);
            const h2 = Math.cos(u * 1.05 + v * 1.82);
            const h3 = Math.cos(u * 1.05 - v * 1.82);
            const honey = clamp((h1 + h2 + h3) / 3.0 * 0.5 + 0.5, 0, 1);
            const starCore = smoothstep(0.76, 0.95, honey);
            const patch = 0.5 + 0.5 * Math.sin(u * 0.35 + mb.patchPhase) * Math.cos(v * 0.42 - mb.patchPhase);
            const dome = clamp(0.78 - d * d * 0.40 - dyEff * 0.30 + patch * 0.12, 0.10, 0.98);
            const sh = clamp(dome * (0.42 + 0.58 * honey) * lerp(1.0, 0.44, contactAO), 0.06, 0.98);
            // 紫外灯下仅受光顶面蜂窝星孔中心发精致微光，底部接触缝压暗贴岩！
            const starFl = starCore * smoothstep(0.38, 0.78, dome) * (1.0 - contactAO * 0.85);
            const ek = d <= 0.94 ? (starFl > 0.55 ? 3 : 2) : (d <= 1.06 ? 1 : 0);
            this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed, tickBase, starFl);
          }
        }
      } else if (c.species === "mushroom_disc") {
        // 宽扁放射纹蘑菇盘珊瑚（Fungia Disc）：低伏宽圆盘 + 丰满荷叶波浪下弧与贴岩阴影，彻底消除大宽扁盘平直底行！
        const md = c.parts[0];
        if (glowPts) glowPts.push({ x: c.cx, y: c.cy, r: md.rx * 0.55 });
        const ryBotBase = Math.max(ch * 2.7, md.ry * 1.12);
        const maxR = Math.max(md.rx, md.ry, ryBotBase) * 1.36;
        const c0 = Math.max(0, Math.floor((c.cx - maxR) / cw));
        const c1 = Math.min(this.cols - 1, Math.ceil((c.cx + maxR) / cw));
        const r0 = Math.max(0, Math.floor((c.cy - maxR) / ch));
        const r1 = Math.min(this.rows - 1, Math.ceil((c.cy + ryBotBase * 1.52 + Math.abs(md.rx * md.sinT) + ch * 2.4) / ch));
        const mbp = md.basePhase || 0;
        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            const ox = cx0 - c.cx, oy = cy0 - c.cy;
            const rxp = ox * md.cosT - oy * md.sinT;
            const ryp = ox * md.sinT + oy * md.cosT;
            const dx = rxp / md.rx;
            let d, dy;
            if (ryp <= 0) {
              dy = ryp / md.ry;
              d = Math.hypot(dx, dy);
            } else {
              const mdLobePx = Math.max(ch * 0.62, ryBotBase * 0.098) * Math.sin(dx * 6.4 + mbp) + Math.max(ch * 0.30, ryBotBase * 0.05) * Math.cos(dx * 10.6 - mbp * 1.2);
              const mdEffBot = Math.max(ch * 1.7, ryBotBase + mdLobePx);
              const dyBot = ryp / mdEffBot;
              d = Math.pow(Math.pow(Math.abs(dx), 1.66) + Math.pow(dyBot, 1.66), 1 / 1.66);
              dy = dyBot;
            }
            if (d > 1.16) continue;
            const ang = Math.atan2(dy, dx);
            const septa = 0.5 + 0.5 * Math.cos(ang * md.septa + md.phase);
            // 中央拉长口裂 + 外缘放射棱脊局部发光
            const mouthSlit = Math.hypot(dx / 0.28, dy / 0.18) <= 1.0;
            const botAO = smoothstep(0.50, 1.10, dy);
            const rimTipFl = smoothstep(0.70, 0.96, d) * smoothstep(0.45, 0.88, septa) * (1.0 - botAO * 0.65);
            const fl = mouthSlit ? 0.98 : rimTipFl;
            const dome = clamp(0.72 - d * d * 0.38 - dy * 0.26, 0.10, 0.96);
            const sh = mouthSlit ? 0.96 : clamp(dome * (0.34 + 0.72 * septa) * lerp(1.0, 0.56, botAO), 0.06, 0.96);
            const ek = d <= 0.94 ? (fl > 0.55 ? 3 : 2) : (d <= 1.06 ? 1 : 0);
            this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed, tickBase, fl);
          }
        }
      } else if (c.species === "cliff_shelf") {
        // 宽耳悬棚盘珊瑚（Turbinaria Shelf）：成排从陡岩水平探出的宽耳浅盘，带钙化岩壁托座与发光外缘卷唇！
        this._drawHoldfast(ctx, c, pal, tickBase);
        for (let ti = 0; ti < c.parts.length; ti++) {
          const shf = c.parts[ti];
          const px0 = shf.x + sway * (0.10 + ti * 0.05);
          if (glowPts) glowPts.push({ x: px0 + shf.outDir * shf.rx * 0.65, y: shf.y, r: 22 * c.sc });
          const c0 = Math.max(0, Math.floor((px0 - shf.rx * 1.24) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((px0 + shf.rx * 1.24) / cw));
          const r0 = Math.max(0, Math.floor((shf.y - shf.ry * 1.45) / ch));
          const r1 = Math.min(this.rows - 1, Math.ceil((shf.y + shf.ry * 1.42) / ch));
          for (let r = r0; r <= r1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            for (let col = c0; col <= c1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const dx = (cx0 - px0) / shf.rx;
              const dy = (cy0 - shf.y) / shf.ry;
              const ang = Math.atan2(dy, dx);
              const earWave = 1.0 + 0.14 * Math.sin(ang * shf.folds + shf.phase);
              const d = Math.hypot(dx, dy) / earWave;
              if (d > 1.20) continue;
              const outerSide = smoothstep(-0.35, 0.70, dx * shf.outDir);
              const rimFl = smoothstep(0.72, 0.96, d) * (0.45 + 0.55 * outerSide) * smoothstep(0.55, -0.30, dy);
              const wart = hash3(col, r, c.seed * 11 + ti) > 0.90 && d < 0.72 && dy < 0.15 ? 0.68 : 0.0;
              const fl = Math.max(rimFl, wart);
              const underShadow = dy > 0.28 ? 0.28 : 0;
              const sh = clamp(0.62 - dy * 0.36 + (1 - d) * 0.16 - underShadow + (wart > 0 ? 0.20 : 0), 0.08, 0.98);
              const ek = d <= 0.94 ? (fl > 0.52 ? 3 : 2) : (d <= 1.08 ? 1 : 0);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed + ti * 7, tickBase, fl);
            }
          }
        }
      } else {
        // table: 先画顺岩弧底嵌入岩石的实心钙化支撑茎柱，再画层叠水平波浪礁盘（仅外缘生长圈发光！）
        if (c.stalk) {
          const st = c.stalk;
          const sSlope = st.rockSlope || 0;
          const footArcR = Math.max(ch * 1.3, st.r * 0.52);
          const sc0 = Math.max(0, Math.floor((st.x - st.r * 1.35) / cw));
          const sc1 = Math.min(this.cols - 1, Math.ceil((st.x + st.r * 1.35) / cw));
          const sr0 = Math.max(0, Math.floor((st.topY - ch * 0.5) / ch));
          const sr1 = Math.min(this.rows - 1, Math.ceil((st.baseY + footArcR + st.r * 0.5 + ch) / ch));
          for (let r = sr0; r <= sr1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            const v = clamp((cy0 - st.topY) / Math.max(1, st.baseY - st.topY), 0, 1);
            const rad = st.r * lerp(0.82, 1.25, v);
            for (let col = sc0; col <= sc1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const adx = Math.abs(cx0 - st.x) / Math.max(1, rad);
              if (adx > 1.15) continue;
              const footArc = Math.sqrt(Math.max(0, 1 - Math.min(1, (adx / 1.15) * (adx / 1.15)))) * footArcR;
              const localBaseY = st.baseY + (cx0 - st.x) * sSlope * 0.62 + footArc;
              if (cy0 > localBaseY) continue;
              const botDist = localBaseY - cy0;
              const botAO = smoothstep(Math.max(ch * 1.5, footArcR), 0, botDist);
              let ek = adx <= 0.9 ? 2 : 1;
              if (botDist < ch * 0.7) ek = 0;
              else if (botDist < ch * 1.3) ek = Math.min(ek, 1);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, clamp((0.32 - adx * 0.16) * lerp(1.0, 0.52, botAO), 0.06, 0.34), ek, c.depth, c.seed + 9, tickBase, 0.0);
            }
          }
        }
        for (let ti = 0; ti < c.parts.length; ti++) {
          const pl = c.parts[ti];
          const px0 = pl.x + sway * (0.22 + ti * 0.10);
          if (glowPts && ti === c.parts.length - 1) {
            glowPts.push({ x: px0 - pl.rx * 0.72, y: pl.y, r: 22 * c.sc });
            glowPts.push({ x: px0 + pl.rx * 0.72, y: pl.y, r: 22 * c.sc });
          }
          const c0 = Math.max(0, Math.floor((px0 - pl.rx * 1.26) / cw));
          const c1 = Math.min(this.cols - 1, Math.ceil((px0 + pl.rx * 1.26) / cw));
          const r0 = Math.max(0, Math.floor((pl.y - pl.ry * 1.38) / ch));
          const r1 = Math.min(this.rows - 1, Math.ceil((pl.y + pl.ry * 1.38) / ch));
          for (let r = r0; r <= r1; r++) {
            const y0 = r * ch, cy0 = y0 + ch * 0.5;
            for (let col = c0; col <= c1; col++) {
              const x0 = col * cw, cx0 = x0 + cw * 0.5;
              const dx = (cx0 - px0) / pl.rx;
              const dy = (cy0 - pl.y) / pl.ry;
              const ang = Math.atan2(dy, dx);
              const waveEdge = 1.0 + 0.14 * Math.sin(ang * pl.folds + pl.phase);
              const d = Math.hypot(dx, dy) / waveEdge;
              if (d > 1.22) continue;
              const rimFl = smoothstep(0.68, 0.96, d) * smoothstep(0.45, -0.35, dy);
              const sh = clamp(0.60 - dy * 0.38 + (1 - d) * 0.16, 0.10, 0.96);
              const ek = d <= 0.92 ? (rimFl > 0.52 ? 3 : 2) : (d <= 1.08 ? 1 : 0);
              this._drawCoralCell(ctx, col, r, x0, y0, cx0, cy0, pal, sh, ek, c.depth, c.seed + ti, tickBase, rimFl);
            }
          }
        }
      }

      // 克制优雅的局部荧光微晕（仅点缀于实际尖端/口缘，使用预烘焙精灵图零渐变！）
      c._glowPts = glowPts;
      c._effPalIdx = effPalIdx;
      if (!skipGlow && glowPts && glowPts.length) {
        const gAlpha = (th.isUV ? 0.145 : 0.075) * (0.55 + 0.45 * c.depth);
        const maxG = Math.min(glowPts.length, 6);
        for (let i = 0; i < maxG; i++) {
          const gp = glowPts[i];
          this._drawLocalMicroGlow(ctx, gp.x, gp.y, gp.r, effPalIdx, gAlpha);
        }
      }
      ctx.globalAlpha = 1;
    }

    // 计算单株石珊瑚的紧包围盒，用于错峰活码精灵缓存（下界预留完整弧底与岩坡下延安全余量，绝不裁平底边！）
    _computeCoralBBox(c) {
      const cw = this.cw, ch = this.ch;
      const hfDrop = c.holdfastProfile ? Math.max(0, c.holdfastProfile.maxDrop) * 0.60 : 0;
      const hfR = c.holdfastR || 12;
      let minX = c.cx - hfR * 1.2, maxX = c.cx + hfR * 1.2;
      let minY = c.cy - hfR * 1.2, maxY = c.cy + hfR * 0.9 + hfDrop + ch * 1.5;
      const ext = (x0, y0, x1, y1) => {
        if (x0 < minX) minX = x0; if (x1 > maxX) maxX = x1;
        if (y0 < minY) minY = y0; if (y1 > maxY) maxY = y1;
      };
      if (c.stalk) {
        ext(c.stalk.x - c.stalk.r * 1.6, c.stalk.topY - ch, c.stalk.x + c.stalk.r * 1.6, c.stalk.baseY + c.stalk.r * 1.1 + ch * 2.2);
      }
      const sp = c.species, parts = c.parts;
      if (sp === "staghorn") {
        const swPad = Math.abs(c.swayAmp) * 1.4 + 14 * c.sc;
        for (let i = 0; i < parts.length; i++) {
          const b = parts[i];
          ext(Math.min(b.ax, b.mx, b.bx) - swPad, Math.min(b.ay, b.my, b.by) - 16 * c.sc, Math.max(b.ax, b.mx, b.bx) + swPad, Math.max(b.ay, b.my, b.by) + 12 * c.sc);
        }
      } else if (sp === "tubes") {
        const swPad = Math.abs(c.swayAmp) * 1.1;
        for (let i = 0; i < parts.length; i++) {
          const tb = parts[i], p = tb.r * 1.5 + swPad;
          ext(Math.min(tb.bx, tb.tx) - p, tb.ty - tb.r * 1.2, Math.max(tb.bx, tb.tx) + p, tb.by + tb.r * 1.15 + ch * 2.0);
        }
      } else if (sp === "chalice") {
        for (let i = 0; i < parts.length; i++) {
          const cp = parts[i], px = cp.x + cp.tiltX;
          ext(Math.min(cp.x, px) - cp.rx * 1.45, cp.y - cp.cupH - cp.ry * 1.45, Math.max(cp.x, px) + cp.rx * 1.45, cp.y + cp.rx * 0.52 + ch * 2.4);
        }
      } else if (sp === "zoanthid") {
        const zd = parts[0];
        const profDrop = zd.rockProfile ? Math.max(0, zd.rockProfile.maxDrop) : 0;
        const zRyBot = Math.max(ch * 3.0, zd.baseRy * 1.18);
        ext(c.cx - zd.baseRx * 1.32, zd.matCy - zd.baseRy * 1.45, c.cx + zd.baseRx * 1.32, zd.matCy + zRyBot * 1.62 + profDrop * 0.65 + ch * 2.6);
        for (let i = 0; i < zd.polyps.length; i++) {
          const p = zd.polyps[i];
          ext(p.px - p.pr * 1.6, p.py - p.pr * 1.6, p.px + p.pr * 1.6, p.py + p.pr * 1.6);
        }
      } else if (sp === "brain" || sp === "massive_boulder") {
        const p = parts[0];
        const bcy = c.anchorSurfaceY - p.ry * 0.08;
        const maxR = Math.max(p.rx, p.ry) * 1.35;
        const ryBotBase = Math.max(ch * 2.7, p.ry * 0.72);
        const botReach = ryBotBase * 1.58 + Math.abs(p.rx * p.sinT) + ch * 3.6;
        ext(c.cx - maxR, bcy - maxR, c.cx + maxR, bcy + botReach);
      } else if (sp === "mushroom_disc") {
        const p = parts[0];
        const ryBotBase = Math.max(ch * 2.7, p.ry * 1.12);
        const maxR = Math.max(p.rx, p.ry, ryBotBase) * 1.38;
        ext(c.cx - maxR, c.cy - maxR, c.cx + maxR, c.cy + ryBotBase * 1.58 + Math.abs(p.rx * p.sinT) + ch * 2.8);
      } else if (sp === "cabbage_foliose") {
        for (let i = 0; i < parts.length; i++) {
          const lf = parts[i];
          const lfRyBot = Math.max(ch * 2.5, lf.ry * 1.16);
          const maxR = Math.max(lf.rx, lf.ry, lfRyBot) * 1.40;
          const profDrop = lf.rockProfile ? Math.max(0, lf.rockProfile.maxDrop) : 0;
          ext(lf.x - maxR, lf.y - maxR, lf.x + maxR, Math.max(lf.baseY + profDrop * 0.60 + ch * 3.5, lf.y + lfRyBot * 1.60 + Math.abs(lf.rx * lf.sinT) + ch * 3.5));
        }
      } else {
        // plate_tier, cliff_shelf, table
        for (let i = 0; i < parts.length; i++) {
          const pl = parts[i];
          ext(pl.x - pl.rx * 1.35, pl.y - pl.ry * 1.6, pl.x + pl.rx * 1.35, pl.y + pl.ry * 1.6);
        }
      }
      const padX = cw * 2.5 + 6, padY = ch * 2.5 + 6;
      const bx = Math.max(0, Math.floor(minX - padX));
      const by = Math.max(0, Math.floor(minY - padY));
      const bx1 = Math.min(this.width, Math.ceil(maxX + padX));
      const by1 = Math.min(this.height, Math.ceil(maxY + padY));
      return { bx, by, bw: Math.max(8, bx1 - bx), bh: Math.max(8, by1 - by) };
    }

    // 活码错峰共享图集渲染：海葵与海扇每帧全动态直绘；其余石珊瑚共用单张 Shelf-Packed 纹理图集 + 按独立活码节拍错峰刷新（零碎片 canvas，字符活跳零冻结！）
    _drawCoralSmart(ctx, c) {
      if (c.species === "anemone" || c.species === "seafan" || !this._bufCanvas || !this._coralAtlasCanvas || !this._coralAtlasCtx) {
        this._drawCoral(ctx, c, false);
        return;
      }
      const sx = this._bufCanvas.width / Math.max(1, this.width);
      const sy = this._bufCanvas.height / Math.max(1, this.height);
      const cur = clamp(this.opts.currentStrength || 1.0, 0.2, 2.0);
      const liveTick = Math.floor(this.time * (1.8 + c.depth * 0.8) + (c.seed % 11) * 0.09);

      if (!c._bbox) c._bbox = this._computeCoralBBox(c);
      const bb = c._bbox;
      const bxPx = Math.floor(bb.bx * sx);
      const byPx = Math.floor(bb.by * sy);
      const sw = Math.max(8, Math.ceil((bb.bx + bb.bw) * sx) - bxPx);
      const sh = Math.max(8, Math.ceil((bb.by + bb.bh) * sy) - byPx);

      let slot = c._atlasSlot;
      if (!slot || slot.w !== sw || slot.h !== sh) {
        slot = this._allocCoralAtlasSlot(c, sw, sh);
        if (!slot) {
          this._drawCoral(ctx, c, false);
          return;
        }
      }

      const ax = slot.x, ay = slot.y;
      if (c._spriteDirty || c._spriteTick !== liveTick) {
        const actx = this._coralAtlasCtx;
        actx.setTransform(1, 0, 0, 1, 0, 0);
        actx.save();
        actx.beginPath();
        actx.rect(ax, ay, sw, sh);
        actx.clip();
        actx.clearRect(ax, ay, sw, sh);
        actx.setTransform(sx, 0, 0, sy, ax - bxPx, ay - byPx);
        actx.font = `600 ${Math.round(this.cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        actx.textAlign = "center";
        actx.textBaseline = "middle";
        this._drawCoral(actx, c, true, liveTick);
        actx.restore();
        c._spriteTick = liveTick;
        c._spriteDirty = false;
      }

      const gentleSway = (c.species === "brain" || c.species === "massive_boulder" || c.species === "mushroom_disc" || c.species === "zoanthid")
        ? 0
        : Math.sin(this.time * 1.12 * cur + c.phase) * Math.min(c.swayAmp * 0.35, 1.3);
      ctx.globalAlpha = 1;
      ctx.drawImage(this._coralAtlasCanvas, ax, ay, sw, sh, bxPx / sx + gentleSway, byPx / sy, sw / sx, sh / sy);

      if (c._glowPts && c._glowPts.length) {
        const th = this.theme;
        const gAlpha = (th.isUV ? 0.145 : 0.075) * (0.55 + 0.45 * c.depth);
        const maxG = Math.min(c._glowPts.length, 6);
        const pIdx = c._effPalIdx != null ? c._effPalIdx : c.palIdx;
        for (let i = 0; i < maxG; i++) {
          const gp = c._glowPts[i];
          this._drawLocalMicroGlow(ctx, gp.x + gentleSway, gp.y, gp.r, pIdx, gAlpha);
        }
      }
    }

    // 预烘焙并缓存远景第 0 层轮廓珊瑚（随 seed/theme/blockScale/accentRate 更新，保证 60 FPS！）
    _drawFarLayerCorals(ctx) {
      const key = `${this.opts.seed}|${this.opts.theme}|${this.cw}|${(this.opts.accentRate || 0).toFixed(2)}`;
      if (this._farCoralCanvas && this._farCoralCtx) {
        if (this._farCoralCacheKey !== key) {
          const fctx = this._farCoralCtx;
          fctx.clearRect(0, 0, this.width, this.height);
          fctx.font = `600 ${Math.round(this.cw * 1.10)}px Consolas, "Cascadia Mono", monospace`;
          fctx.textAlign = "center";
          fctx.textBaseline = "middle";
          const list = this.coralsByLayer[0];
          for (let i = 0; i < list.length; i++) this._drawCoral(fctx, list[i]);
          fctx.globalAlpha = 1;
          this._farCoralCacheKey = key;
        }
        const gentleDrift = Math.sin(this.time * 0.65) * 1.2;
        ctx.drawImage(this._farCoralCanvas, gentleDrift, 0, this.width, this.height);
      } else {
        const list = this.coralsByLayer[0];
        for (let i = 0; i < list.length; i++) this._drawCoral(ctx, list[i]);
      }
    }

    // 叠加轻盈动态礁石顶缘水波焦散闪烁（让预烘焙的立体礁岩随水波呼吸！）
    _drawLayerCaustics(ctx, layerIdx) {
      const pts = this._layerCaustics[layerIdx];
      if (!pts || !pts.length) return;
      const th = this.theme, t = this.time;
      const cur = clamp(this.opts.currentStrength || 1.0, 0.2, 2.0);
      ctx.save();
      ctx.fillStyle = this._themeCss ? this._themeCss.caustic : rgbCss(th.causticCol);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const w = 0.5 + 0.5 * Math.sin(t * 2.1 * cur + p.phase + p.x * 0.02);
        if (w < 0.62) continue;
        ctx.globalAlpha = clamp((w - 0.62) * 1.35 * p.strength * (th.isUV ? 0.55 : 0.78), 0.06, 0.48);
        ctx.fillText(w > 0.85 ? "~" : ":", p.x, p.y);
      }
      ctx.restore();
    }

    // 顶部水底仰望透视波光水面 + 柔和折射水光柱（预烘焙光柱精灵 + 查表色阶，稳态 0 createLinearGradient！）
    _drawWaterSurfaceAndRays(ctx) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      const cur = clamp(this.opts.currentStrength || 1.0, 0.2, 2.0);
      const tCss = this._themeCss;

      if (this._raySpriteCanvas) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const rayH = H * 0.80;
        for (let i = 0; i < this.rays.length; i++) {
          const ry = this.rays[i];
          const rx = W * (ry.u + Math.sin(t * ry.speed * cur + ry.phase) * 0.05);
          const rw = W * ry.width;
          const shear = (H * ry.tilt) / Math.max(1, rayH);
          const a = th.rayAlpha * (0.58 + 0.42 * Math.sin(t * ry.speed * 1.3 + ry.phase));
          for (let pass = 0; pass < 2; pass++) {
            const wMul = pass === 0 ? 1.55 : 0.72;
            const aMul = pass === 0 ? 0.38 : 0.56;
            const botW = rw * 2.90 * wMul;
            ctx.save();
            ctx.transform(1, 0, shear, 1, rx, 0);
            ctx.globalAlpha = clamp(a * aMul, 0, 1);
            ctx.drawImage(this._raySpriteCanvas, -botW * 0.48, 0, botW, rayH);
            ctx.restore();
          }
        }
        ctx.restore();
      }

      const surfH = H * 0.125;
      const maxSurfRow = Math.min(this.rows - 1, Math.ceil(surfH / ch));
      const SURF_CH = ["~", "=", "-", ":", ".", "'"];
      const surfLut = tCss ? tCss.surfLut : null;
      const surfHi = tCss ? tCss.surfHi : rgbCss(th.surfaceHi);
      const tCur1 = t * 0.9 * cur, tCur2 = t * 1.55 * cur, tCur3 = t * 1.15 * cur, tCur4 = t * 2.0 * cur;
      ctx.save();
      for (let r = 0; r <= maxSurfRow; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const v = cy0 / surfH;
        const perspScale = lerp(0.55, 1.55, v);
        const fade = Math.pow(1 - v, 1.48);
        if (fade < 0.21) continue;
        const ny = cy0 * 0.048;
        const nxStep = 0.011 * perspScale;
        const ny08 = ny * 0.8 + tCur1;
        const ny16 = ny * 1.6 - tCur2;
        const ny22 = tCur3 - ny * 2.2;
        const ny31 = ny * 3.1 - tCur4;
        const crestAllowed = v < 0.55;
        for (let col = 0; col < this.cols; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const nx = cx0 * nxStep;
          const warp = Math.sin(nx * 1.7 + ny08) * 1.45;
          const w1 = Math.sin(nx * 2.3 + warp + ny16);
          const w2 = Math.cos(nx * 4.1 - warp * 0.7 + ny22);
          const w3 = Math.sin(nx * 7.3 + ny31);
          const ridge = clamp((w1 * 0.48 + w2 * 0.34 + w3 * 0.18) * 0.5 + 0.5, 0, 1);
          const energy = ridge * fade;
          if (energy < 0.21) continue;
          const isCrest = crestAllowed && ridge > 0.74;
          const css = isCrest ? surfHi : (surfLut ? surfLut[(ridge * 31) | 0] : surfHi);
          ctx.fillStyle = css;
          if (isCrest) {
            const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
            const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
            ctx.globalAlpha = clamp(fade * 0.50, 0.08, 0.50);
            ctx.fillRect(rx0, ry0, rw0, rh0);
          }
          ctx.globalAlpha = clamp(energy * 0.92, 0.14, 0.90);
          const chIdx = isCrest ? 1 : ((ridge * 5 + hash3(col, r, 33) * 2) | 0) % 6;
          ctx.fillText(SURF_CH[chIdx], cx0, cy0 + 1);
        }
      }
      ctx.restore();
    }

    // 远景高处剪影海龟（柔和朦胧滑翔于远景上层水光中，轮廓优雅清晰！）
    _drawDistantTurtle(ctx) {
      const tu = this.turtle;
      if (!tu) return;
      const cw = this.cw, ch = this.ch, th = this.theme, R = tu.scale;
      const bodyCss = this._themeCss ? this._themeCss.turtleBody : rgbCss(th.turtleBody);
      const rimCss = this._themeCss ? this._themeCss.turtleRim : rgbCss(th.turtleRim);
      const flap = Math.sin(tu.phase) * 0.42;
      const fAngle = 0.42 + flap;
      const cosF = Math.cos(fAngle), sinF = Math.sin(fAngle);
      const c0 = Math.max(0, Math.floor((tu.x - R * 1.25) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((tu.x + R * 1.25) / cw));
      const r0 = Math.max(0, Math.floor((tu.y - R * 0.95) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((tu.y + R * 0.95) / ch));
      ctx.save();
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const ly = (cy0 - tu.y) / R;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const lx = ((cx0 - tu.x) * tu.facing) / R;
          const shell = Math.hypot(lx / 0.56, (ly + 0.03) / 0.24) <= 1.0;
          const head = Math.hypot((lx - 0.68) / 0.22, (ly - 0.01) / 0.12) <= 1.0;
          const rearFin = Math.hypot((lx + 0.64) / 0.24, (ly - 0.09) / 0.10) <= 1.0;
          const fx = (lx - 0.16) * cosF + (ly - 0.04) * sinF;
          const fy = -(lx - 0.16) * sinF + (ly - 0.04) * cosF;
          const frontFin = Math.hypot(fx / 0.17, (fy - 0.26) / 0.44) <= 1.0;
          const upperFin = Math.hypot((lx - 0.05) / 0.20, (ly + 0.22 - flap * 0.18) / 0.24) <= 1.0;
          if (!shell && !head && !rearFin && !frontFin && !upperFin) continue;
          const isTopLit = (shell && ly < -0.09) || (head && ly < -0.04);
          ctx.globalAlpha = shell ? 0.64 : 0.50;
          ctx.fillStyle = isTopLit ? rimCss : bodyCss;
          const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
          const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
          ctx.fillRect(rx0, ry0, rw0, rh0);
          ctx.globalAlpha = isTopLit ? 0.78 : 0.54;
          ctx.fillStyle = rimCss;
          ctx.fillText(isTopLit ? "~" : (shell ? "%" : ":"), cx0, cy0 + 1);
        }
      }
      ctx.restore();
    }

    // 10% 彩蛋：生成并启航极远深海背景小潜水艇（enterFromEdge=false 表示动态从左/右远方边缘驶入）
    _spawnSubmarine(startMidway) {
      const W = this.width, H = this.height;
      const sz = clamp(H / 720, 0.78, 1.65);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const subScale = W * (0.046 + Math.random() * 0.008);
      const subY = H * (0.26 + Math.random() * 0.11);
      const startX = startMidway
        ? W * (0.30 + Math.random() * 0.40)
        : (dir > 0 ? -subScale * 1.4 : W + subScale * 1.4);
      this.submarine = {
        active: true,
        x: startX, y: subY, baseY: subY,
        vx: dir * (16 + Math.random() * 8) * sz,
        facing: dir,
        scale: subScale,
        phase: Math.random() * 6.28,
        wakeTimer: 0.25,
        wake: [],
      };
      this._subTriggerCount++;
    }

    // 对外触发/测试接口（force=false 时严格按 10% 概率掷骰，force=true 便于校验）
    triggerSubmarineEasterEgg(force) {
      this._subRollCount++;
      if (force || Math.random() < 0.10) {
        this._spawnSubmarine(Boolean(force));
        this._renderIfPaused();
        return true;
      }
      return false;
    }

    // 绘制极远深海背景小潜水艇（使用预烘焙探照灯精灵，稳态 0 createLinearGradient！）
    _drawDistantSubmarine(ctx) {
      const sub = this.submarine;
      if (!sub || !sub.active) return;
      const cw = this.cw, ch = this.ch, th = this.theme, R = sub.scale;
      const dir = sub.facing;
      const tCss = this._themeCss;

      ctx.save();

      if (this._subBeamSprite) {
        const noseX = sub.x + dir * R * 0.54;
        const noseY = sub.y + R * 0.03;
        const beamLen = R * 1.50;
        const beamH = R * 0.68;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(noseX, noseY);
        ctx.scale(dir, 1);
        ctx.rotate(Math.atan2(0.26, 1.48));
        ctx.drawImage(this._subBeamSprite, 0, -beamH * 0.5, beamLen, beamH);
        ctx.restore();
      }

      const hullDark = tCss ? tCss.subHullDark : rgbCss(mixRgb(th.farRockLo, th.waterFog, 0.38));
      const hullMid = tCss ? tCss.subHullMid : rgbCss(mixRgb(th.farRockMid, th.waterFog, 0.42));
      const hullRim = tCss ? tCss.subHullRim : rgbCss(mixRgb(th.farRockRim, th.surfaceMid, 0.28));
      const windowCss = tCss ? tCss.subWindow : rgbCss(th.isUV ? [156, 232, 255] : [252, 224, 152]);
      const wakeCss = tCss ? tCss.surfHi : rgbCss(th.surfaceHi);
      const propTick = Math.floor(this.time * 9) % 3;

      const c0 = Math.max(0, Math.floor((sub.x - R * 0.90) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((sub.x + R * 0.90) / cw));
      const r0 = Math.max(0, Math.floor((sub.y - R * 0.62) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((sub.y + R * 0.42) / ch));

      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const ly = (cy0 - sub.y) / R;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const lx = ((cx0 - sub.x) * dir) / R;

          const inHull = Math.hypot(lx / 0.56, ly / 0.19) <= 1.0;
          const inTower = lx >= -0.10 && lx <= 0.19 && ly >= -0.35 && ly <= -0.13;
          const inScope = lx >= 0.03 && lx <= 0.12 && ly >= -0.47 && ly < -0.34;
          const inTailFin = lx >= -0.62 && lx <= -0.44 && Math.abs(ly) <= (-lx - 0.36) * 0.85;
          const inProp = lx >= -0.72 && lx < -0.60 && Math.abs(ly) <= 0.13;

          if (!inHull && !inTower && !inScope && !inTailFin && !inProp) continue;

          const isWin = inHull && Math.abs(ly + 0.01) < 0.075 && (
            Math.abs(lx - 0.30) < 0.055 || Math.abs(lx - 0.08) < 0.055 || Math.abs(lx + 0.14) < 0.055
          );
          const isHeadlight = inHull && lx > 0.46 && Math.abs(ly - 0.02) < 0.075;
          const isTopLit = (inHull && ly < -0.09) || (inTower && ly < -0.27);

          if (isWin || isHeadlight) {
            const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
            const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
            ctx.globalAlpha = isHeadlight ? 0.72 : 0.68;
            ctx.fillStyle = windowCss;
            ctx.fillRect(rx0, ry0, rw0, rh0);
            ctx.fillStyle = "#FFFFFF";
            ctx.globalAlpha = 0.72;
            ctx.fillText(isHeadlight ? "*" : "o", cx0, cy0 + 1);
          } else if (inProp) {
            ctx.globalAlpha = 0.46;
            ctx.fillStyle = hullRim;
            ctx.fillText(propTick === 0 ? "+" : (propTick === 1 ? "x" : ":"), cx0, cy0 + 1);
          } else if (inScope) {
            ctx.globalAlpha = 0.54;
            ctx.fillStyle = hullRim;
            ctx.fillText(ly < -0.42 ? (dir > 0 ? "r" : "7") : "|", cx0, cy0 + 1);
          } else {
            const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
            const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
            ctx.globalAlpha = inHull ? 0.66 : 0.56;
            ctx.fillStyle = isTopLit ? hullRim : (ly > 0.07 ? hullDark : hullMid);
            ctx.fillRect(rx0, ry0, rw0, rh0);
            ctx.globalAlpha = isTopLit ? 0.68 : 0.48;
            ctx.fillStyle = hullRim;
            ctx.fillText(isTopLit ? "=" : (inTower ? "#" : "%"), cx0, cy0 + 1);
          }
        }
      }

      ctx.fillStyle = wakeCss;
      for (let i = 0; i < sub.wake.length; i++) {
        const b = sub.wake[i];
        const fade = clamp(1 - b.life / b.maxLife, 0, 1);
        ctx.globalAlpha = fade * 0.46;
        ctx.fillText(b.ch, b.x, b.y);
      }

      ctx.restore();
    }

    // 远景游弋的珊瑚小鱼群（花鮨/蓝魔成群波浪游动，柔焦下仍灵动可辨！）
    _drawFarSchoolsForLayer(ctx, layerIdx) {
      const th = this.theme, t = this.time, cw = this.cw, ch = this.ch;
      const scPool = this._themeCss ? this._themeCss.schoolCss[layerIdx === 0 ? 0 : 1] : null;
      ctx.save();
      for (let si = 0; si < this.farSchools.length; si++) {
        const sc = this.farSchools[si];
        if (sc.layer !== layerIdx) continue;
        const pCss = scPool ? scPool[sc.palIdx % scPool.length] : null;
        const fishCss = pCss ? pCss.body : rgbCss(mixRgb(th.schoolPalettes[sc.palIdx % th.schoolPalettes.length], th.waterFog, sc.layer === 0 ? 0.44 : 0.20));
        const hiCss = pCss ? pCss.hi : "#FFFFFF";
        const schoolY = sc.baseY + Math.sin(sc.phase) * sc.waveAmp;

        for (let i = 0; i < sc.members.length; i++) {
          const m = sc.members[i];
          const fx = sc.cx + m.ox + Math.sin(m.phase * 0.7) * 5;
          const fy = schoolY + m.oy + Math.cos(m.phase + m.ox * 0.02) * 7;
          if (fx < -24 || fx > this.width + 24) continue;
          const shimmer = 0.5 + 0.5 * Math.sin(t * 3.8 + m.phase);
          const bodyW = (sc.layer === 0 ? 0.72 : 1.05) * cw * (m.big ? 1.25 : 0.92);
          const bodyH = (sc.layer === 0 ? 0.34 : 0.46) * ch;
          ctx.globalAlpha = clamp((sc.layer === 0 ? 0.38 : 0.52) + shimmer * 0.22, 0.28, 0.78);
          ctx.fillStyle = fishCss;
          ctx.fillRect(fx - bodyW * 0.5, fy - bodyH * 0.5, bodyW, bodyH);
          ctx.globalAlpha = clamp((sc.layer === 0 ? 0.56 : 0.72) + shimmer * 0.22, 0.42, 0.94);
          ctx.fillStyle = shimmer > 0.72 ? hiCss : fishCss;
          ctx.fillText(sc.dir > 0 ? (m.big ? "><>" : "~>") : (m.big ? "<><" : "<~"), fx, fy + 0.5);
        }
      }
      ctx.restore();
    }

    // 中景绚丽热带礁鱼（黄蝶鱼 / 蓝吊 / 蓝纹神仙鱼：平滑连贯流线轮廓 + 尾柄无缝衔接！）
    _drawReefFish(ctx, rf) {
      const cw = this.cw, ch = this.ch, th = this.theme, R = rf.scale;
      const tailWag = Math.sin(rf.phase) * 0.16;
      const fogW = th.isUV ? 0.30 : (th.isTwilight ? 0.22 : 0.10);
      const c0 = Math.max(0, Math.floor((rf.x - R * 1.15) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((rf.x + R * 1.15) / cw));
      const r0 = Math.max(0, Math.floor((rf.y - R * 0.85) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((rf.y + R * 0.85) / ch));
      ctx.save();
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const lx = ((cx0 - rf.x) * rf.facing) / R;
          const ly = (cy0 - rf.y) / R;

          let inBody = false, inTail = false, inFin = false;
          if (rf.kind === "butterfly") {
            // 黄蝶鱼：圆润高身菱椭圆 + 流畅尾柄衔接扇尾
            inBody = Math.hypot(lx / 0.56, ly / 0.46) <= 1.0 || Math.hypot((lx - 0.54) / 0.16, ly / 0.14) <= 1.0;
            const peduncle = lx <= -0.34 && lx >= -0.62 && Math.abs(ly - tailWag * (-lx - 0.34) * 0.5) <= 0.16;
            inTail = peduncle || (lx < -0.54 && lx > -0.92 && Math.abs(ly - tailWag * (-lx - 0.42)) < (-lx - 0.44) * 0.72);
          } else if (rf.kind === "bluetang") {
            // 蓝吊：饱满流线椭圆体 + 从体尾平滑伸出的鲜亮楔形黄尾（绝不断开！）
            inBody = Math.hypot(lx / 0.62, ly / 0.38) <= 1.0;
            const peduncle = lx <= -0.38 && lx >= -0.66 && Math.abs(ly - tailWag * (-lx - 0.38) * 0.5) <= 0.14;
            inTail = peduncle || (lx < -0.56 && lx > -0.98 && Math.abs(ly - tailWag * (-lx - 0.46)) < (-lx - 0.44) * 0.74);
          } else {
            // 蓝纹神仙鱼：优雅高身椭圆 + 紧贴体廓向后舒展的飘逸背鳍与臀鳍
            inBody = Math.hypot(lx / 0.58, ly / 0.42) <= 1.0;
            inFin = lx <= 0.12 && lx >= -0.72 && Math.abs(ly) >= 0.24 && Math.abs(ly) <= (0.72 + lx * 0.36);
            const peduncle = lx <= -0.40 && lx >= -0.64 && Math.abs(ly) <= 0.14;
            inTail = peduncle || (lx < -0.56 && lx > -0.90 && Math.abs(ly - tailWag * (-lx - 0.46)) < (-lx - 0.44) * 0.58);
          }
          if (!inBody && !inTail && !inFin) continue;

          let fillRgb, glyph = "%", glyphCol = "#FFFFFF";
          const isEye = Math.hypot(lx - 0.34, ly + 0.08) < 0.09;
          if (rf.kind === "butterfly") {
            const eyeBand = inBody && Math.abs(lx - 0.34) < 0.08;
            const rearSpot = inBody && Math.hypot(lx + 0.22, ly + 0.14) < 0.10;
            fillRgb = isEye ? [14, 16, 22] : (eyeBand || rearSpot ? [28, 30, 42] : (inTail ? [255, 240, 168] : [255, 214, 54]));
            glyph = isEye ? "o" : (inTail ? "<" : (eyeBand ? "|" : "%"));
            glyphCol = (eyeBand || rearSpot || isEye) ? "#E6ECF4" : "#744E06";
          } else if (rf.kind === "bluetang") {
            const paletteMark = inBody && lx > -0.18 && lx < 0.22 && ly < -0.08 && ly > -0.25;
            const yellowTail = inTail || (lx < -0.50 && Math.abs(ly) < 0.16);
            fillRgb = isEye ? [14, 16, 22] : (yellowTail ? [255, 224, 54] : (paletteMark ? [18, 24, 52] : [36, 136, 252]));
            glyph = isEye ? "o" : (yellowTail ? "<" : (paletteMark ? "#" : "S"));
            glyphCol = yellowTail ? "#5A4404" : "#D6EEFF";
          } else {
            const stripe = Math.sin(ly * 19.0 + lx * 2.5) > 0.32;
            fillRgb = isEye ? [14, 16, 22] : (inFin ? [76, 206, 246] : (stripe ? [246, 216, 108] : [34, 88, 202]));
            glyph = isEye ? "o" : (inTail || inFin ? "~" : (stripe ? "=" : "%"));
            glyphCol = stripe ? "#203468" : "#D8F4FF";
          }

          const finalRgb = mixRgb(fillRgb, th.waterFog, fogW);
          const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
          const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
          ctx.globalAlpha = 0.92;
          ctx.fillStyle = rgbCss(finalRgb);
          ctx.fillRect(rx0, ry0, rw0, rh0);
          ctx.fillStyle = glyphCol;
          ctx.globalAlpha = 0.88;
          ctx.fillText(glyph, cx0, cy0 + 1);
        }
      }
      ctx.restore();
    }

    // 海葵条纹小丑鱼
    _drawClownfish(ctx, cf) {
      const cw = this.cw, ch = this.ch, th = this.theme, R = cf.scale;
      const tCss = this._themeCss;
      const bodyCss = tCss ? tCss.clownBody : rgbCss(th.clownBody);
      const stripeCss = tCss ? tCss.clownStripe : rgbCss(th.clownStripe);
      const trimCss = tCss ? tCss.clownTrim : rgbCss(th.clownTrim);
      const tailWag = Math.sin(cf.phase) * 0.22;
      const c0 = Math.max(0, Math.floor((cf.x - R * 1.1) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((cf.x + R * 1.1) / cw));
      const r0 = Math.max(0, Math.floor((cf.y - R * 0.65) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((cf.y + R * 0.65) / ch));
      ctx.save();
      ctx.globalAlpha = 0.94;
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const ly = (cy0 - cf.y) / R;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const lx = ((cx0 - cf.x) * cf.facing) / R;
          const body = Math.hypot(lx / 0.62, ly / 0.34) <= 1.0;
          const tail = lx < -0.45 && lx > -1.02 && Math.abs(ly - tailWag * (-lx - 0.45)) < (-lx - 0.38) * 0.72;
          if (!body && !tail) continue;
          const isStripe = Math.abs(lx - 0.18) < 0.11 || Math.abs(lx + 0.26) < 0.09;
          const isEye = Math.hypot(lx - 0.36, ly + 0.06) < 0.09;
          const rx0 = this._colX ? this._colX[col] : x0, ry0 = this._rowY ? this._rowY[r] : y0;
          const rw0 = this._colX ? (this._colX[col + 1] - rx0) : cw, rh0 = this._rowY ? (this._rowY[r + 1] - ry0) : ch;
          ctx.fillStyle = isEye ? trimCss : (isStripe ? stripeCss : bodyCss);
          ctx.fillRect(rx0, ry0, rw0, rh0);
          ctx.fillStyle = isEye ? "#FFFFFF" : (isStripe ? trimCss : "#FFF6E8");
          ctx.fillText(isEye ? "o" : (tail ? "<" : (isStripe ? "|" : "%")), cx0, cy0 + 1);
        }
      }
      ctx.restore();
    }

    // 5 层纵深立体交错绘制：「远岩+远珊瑚+远鱼群 -> 中远岩+珊瑚+鱼群 -> 中景岩+珊瑚+热带礁鱼 -> 中近岩+珊瑚+小丑鱼 -> 前景巨岩+主角珊瑚」
    _renderScene(ctx) {
      const W = this.width, H = this.height, cw = this.cw, th = this.theme, t = this.time;
      if (this._spritesDirty) this._rebuildThemeSprites();
      if (this._bgDirty) this._rebuildBgCache();
      this._syncCoralAtlas();

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      if (this._bgCanvas) {
        ctx.drawImage(this._bgCanvas, 0, 0, W, H);
      } else {
        ctx.fillStyle = this._themeCss ? this._themeCss.waterDeep : rgbCss(th.waterDeep);
        ctx.fillRect(0, 0, W, H);
      }

      ctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      this._drawWaterSurfaceAndRays(ctx);
      this._drawDistantTurtle(ctx);

      ctx.globalAlpha = 1;
      if (this._rockCanvases[0]) ctx.drawImage(this._rockCanvases[0], 0, 0, W, H);
      this._drawFarLayerCorals(ctx);
      this._drawDistantSubmarine(ctx);
      this._drawFarSchoolsForLayer(ctx, 0);

      ctx.globalAlpha = 1;
      if (this._rockCanvases[1]) ctx.drawImage(this._rockCanvases[1], 0, 0, W, H);
      for (let i = 0; i < this.coralsByLayer[1].length; i++) this._drawCoralSmart(ctx, this.coralsByLayer[1][i]);
      ctx.globalAlpha = 1;
      this._drawFarSchoolsForLayer(ctx, 1);

      ctx.save();
      ctx.fillStyle = this._themeCss ? this._themeCss.plankton : rgbCss(th.planktonCol);
      for (let i = 0; i < this.plankton.length; i++) {
        const pl = this.plankton[i];
        const tw = 0.50 + 0.50 * Math.sin(t * 2.3 + pl.phase);
        ctx.globalAlpha = clamp(pl.bright * tw * 0.80, 0.16, 0.84);
        ctx.fillText(pl.isStar ? "*" : "+", pl.x, pl.y);
      }
      ctx.restore();

      ctx.globalAlpha = 1;
      if (this._rockCanvases[2]) ctx.drawImage(this._rockCanvases[2], 0, 0, W, H);
      this._drawLayerCaustics(ctx, 2);
      for (let i = 0; i < this.coralsByLayer[2].length; i++) this._drawCoralSmart(ctx, this.coralsByLayer[2][i]);
      ctx.globalAlpha = 1;
      for (let i = 0; i < this.reefFish.length; i++) this._drawReefFish(ctx, this.reefFish[i]);

      ctx.globalAlpha = 1;
      if (this._rockCanvases[3]) ctx.drawImage(this._rockCanvases[3], 0, 0, W, H);
      this._drawLayerCaustics(ctx, 3);
      for (let i = 0; i < this.coralsByLayer[3].length; i++) this._drawCoralSmart(ctx, this.coralsByLayer[3][i]);
      ctx.globalAlpha = 1;
      for (let i = 0; i < this.clowns.length; i++) if (this.clowns[i].homeLayer <= 3) this._drawClownfish(ctx, this.clowns[i]);

      ctx.globalAlpha = 1;
      if (this._rockCanvases[4]) ctx.drawImage(this._rockCanvases[4], 0, 0, W, H);
      this._drawLayerCaustics(ctx, 4);
      for (let i = 0; i < this.coralsByLayer[4].length; i++) this._drawCoralSmart(ctx, this.coralsByLayer[4][i]);
      ctx.globalAlpha = 1;
      for (let i = 0; i < this.clowns.length; i++) if (this.clowns[i].homeLayer >= 4) this._drawClownfish(ctx, this.clowns[i]);

      ctx.save();
      ctx.fillStyle = this._themeCss ? this._themeCss.surfHi : rgbCss(th.surfaceHi);
      for (let i = 0; i < this.bubbles.length; i++) {
        const bb = this.bubbles[i];
        ctx.globalAlpha = bb.big ? 0.68 : 0.44;
        ctx.fillText(bb.big ? "o" : ".", bb.x, bb.y);
      }
      ctx.restore();
      ctx.restore();
    }

    // 电子包浆柔焦纹理帧（完整守住既有优秀特性！）
    _buildPatinaFrame(k) {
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
          const b = copy[i + 2] * (1 - driftMix) + copy[iR] * driftMix;
          const qR = Math.round(r * invStep) * step;
          const qG = Math.round(g * invStep) * step;
          const qB = Math.round(b * invStep) * step;
          d[i]     = clamp(Math.round(qR * 0.72 + r * 0.28), 0, 255);
          d[i + 1] = clamp(Math.round(qG * 0.72 + g * 0.28), 0, 255);
          d[i + 2] = clamp(Math.round(qB * 0.72 + b * 0.28), 0, 255);
        }
      }
      pctx.putImageData(img, 0, 0);
      return true;
    }

    render() {
      const ctx = this.ctx, W = this.width, H = this.height, th = this.theme;
      if (!this.opts.copyBlur || !this._bufCtx || !this._bufCanvas) { this._renderScene(ctx); return; }
      const k = this._mapBlurLevel(this.opts.blurLevel);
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
        hasPatina = this._buildPatinaFrame(k);
        this._hasPatinaFrame = hasPatina;
        this._patinaDirty = false;
      }

      const extra = Math.max(0, k - BLUR_OLD_DEFAULT);
      const extNorm = clamp(extra / Math.max(0.01, BLUR_K_MAX - BLUR_OLD_DEFAULT), 0, 1);

      // 在低分 _blurCanvas (0.25x，仅 6% 屏幕像素) 上按精确代数等效透明度合批 patina + blur2 + blur3，100% 精确还原旧 160% 且 101%–160% 柔和梦幻！
      let accA = clamp((k - 0.05) * 0.86, 0.10, 0.86) + extNorm * 0.08;
      if (this._blurCtx && this._blurCanvas) {
        const bctx = this._blurCtx;
        const blW = this._blurCanvas.width, blH = this._blurCanvas.height;
        bctx.save();
        if (hasPatina) {
          const aP = clamp(0.09 + Math.min(k, 1.60) * 0.09, 0.08, 0.22) * (1 - extNorm * 0.80);
          if (aP > 0.002) {
            const nextA = 1 - (1 - accA) * (1 - aP);
            bctx.imageSmoothingEnabled = true;
            bctx.globalAlpha = aP / nextA;
            bctx.drawImage(this._patinaCanvas, 0, 0, blW, blH);
            accA = nextA;
          }
        }
        const mix2 = clamp((k - 0.24) * 0.92, 0, 0.82) + extNorm * 0.10;
        if (this._blur2Canvas && mix2 > 0.01) {
          const a2 = clamp(mix2, 0, 0.94);
          const nextA = 1 - (1 - accA) * (1 - a2);
          bctx.globalAlpha = a2 / nextA;
          bctx.drawImage(this._blur2Canvas, 0, 0, blW, blH);
          accA = nextA;
        }
        const mix3 = clamp((k - 0.62) * 0.84, 0, 0.74) + extNorm * 0.22;
        if (this._blur3Canvas && mix3 > 0.01) {
          const a3 = clamp(mix3, 0, 0.96);
          const nextA = 1 - (1 - accA) * (1 - a3);
          bctx.globalAlpha = a3 / nextA;
          bctx.drawImage(this._blur3Canvas, 0, 0, blW, blH);
          accA = nextA;
          if (extNorm > 0.005) {
            const offX = (4.5 + extNorm * 11.5) * (blW / W);
            const offY = (2.8 + extNorm * 7.2) * (blH / H);
            const padX = Math.ceil(offX) + 1, padY = Math.ceil(offY) + 1;
            bctx.globalAlpha = clamp(mix3 * (0.26 + extNorm * 0.34), 0, 0.56);
            bctx.drawImage(this._blur3Canvas, offX - padX, offY - padY, blW + padX * 2, blH + padY * 2);
            bctx.drawImage(this._blur3Canvas, -offX - padX, -offY - padY, blW + padX * 2, blH + padY * 2);
            bctx.globalAlpha = clamp(mix3 * (0.18 + extNorm * 0.28), 0, 0.44);
            bctx.drawImage(this._blur3Canvas, -offX - padX, offY - padY, blW + padX * 2, blH + padY * 2);
            bctx.drawImage(this._blur3Canvas, offX - padX, -offY - padY, blW + padX * 2, blH + padY * 2);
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
      const baseSharpA = clamp(1.0 - Math.max(0, k - 0.68) * 0.96, 0.14, 1.0);
      const sharpA = baseSharpA * (1 - extNorm * 0.78);
      if (sharpA < 0.99) {
        comp.globalAlpha = 1;
        comp.fillStyle = this._themeCss ? this._themeCss.waterDeep : rgbCss(th.waterDeep);
        comp.fillRect(0, 0, cwOut, chOut);
      }
      comp.globalAlpha = sharpA;
      comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);

      if (this._blurCanvas) {
        comp.globalAlpha = clamp(accA, 0.10, 0.998);
        comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut);
      }

      const kGlow = Math.min(k, 1.28);
      const baseBufGlow = th.isUV ? 0.17 : 0.165;
      const bufGlowA = baseBufGlow * (1 - extNorm * 0.88);
      const glowA = (th.isUV ? 0.18 : 0.15) + (th.isUV ? 0.08 : 0.10) * kGlow;
      comp.globalCompositeOperation = "lighter";
      if (bufGlowA > 0.005) {
        comp.globalAlpha = bufGlowA;
        comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);
      }
      if (this._blurCanvas) {
        comp.globalAlpha = glowA + baseBufGlow * extNorm * 0.88;
        comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut);
      }

      if (this._crushDirty) this._rebuildCrushCache();
      if (this._crushCanvas) {
        comp.globalCompositeOperation = "multiply"; comp.globalAlpha = 1;
        comp.drawImage(this._crushCanvas, 0, 0, cwOut, chOut);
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

    // 只读自检诊断接口：核验 5 层岩床、99 种子唯一性、8 物种覆盖、零悬空扎根与前后穿插遮挡、鱼群/礁鱼/海龟
    getReefDiagnostics() {
      const rockById = new Map();
      let totalRocks = 0;
      for (let li = 0; li < 5; li++) {
        for (let ri = 0; ri < this.rockLayers[li].length; ri++) {
          rockById.set(this.rockLayers[li][ri].id, this.rockLayers[li][ri]);
          totalRocks++;
        }
      }
      let floatingCount = 0;
      let occludedCount = 0;
      let broadCount = 0;
      const speciesCounts = {};
      const speciesSet = new Set();
      const layerCounts = [0, 0, 0, 0, 0];
      for (let i = 0; i < this.corals.length; i++) {
        const c = this.corals[i];
        speciesSet.add(c.species);
        speciesCounts[c.species] = (speciesCounts[c.species] || 0) + 1;
        if (BROAD_SET.has(c.species)) broadCount++;
        layerCounts[c.layer]++;
        const rock = rockById.get(c.hostRockId);
        if (!rock) { floatingCount++; continue; }
        const ry = this._evalRockTopY(rock, c.anchorX);
        if (c.isCliffFan) {
          if (Math.abs(c.anchorX - rock.cx) > rock.rx * 1.02 || ry == null || c.anchorSurfaceY < ry - 18) floatingCount++;
        } else {
          if (ry == null || Math.abs(c.anchorSurfaceY - ry) > 2.5) floatingCount++;
        }
        // 统计是否被更前景层礁岩自然遮挡下半段
        for (let nl = c.layer + 1; nl < 5; nl++) {
          if (this._getLayerMinY(nl, c.anchorX) < c.anchorSurfaceY + 12) {
            occludedCount++;
            break;
          }
        }
      }
      const farFishTotal = this.farSchools.reduce((sum, s) => sum + s.members.length, 0);
      const fingerprint = `${this.reefArch}:${this.corals.slice(0, 8).map((c) => `${c.species.slice(0, 2)}${Math.round(c.anchorX)},${Math.round(c.anchorSurfaceY)}`).join("|")}`;
      return {
        seed: this.opts.seed,
        theme: this.opts.theme,
        reefArch: this.reefArch,
        layerCount: 5,
        rockCount: totalRocks,
        coralCount: this.corals.length,
        broadCoralCount: broadCount,
        broadRatio: Number((broadCount / Math.max(1, this.corals.length)).toFixed(3)),
        coralsPerLayer: layerCounts,
        speciesPresent: Array.from(speciesSet).sort(),
        speciesCounts,
        floatingCoralCount: floatingCount,
        occludedInterleaveCount: occludedCount,
        farSchoolCount: this.farSchools.length,
        farFishTotal,
        reefFishCount: this.reefFish.length,
        clownfishCount: this.clowns.length,
        turtleCount: this.turtle ? 1 : 0,
        submarineSeedMatch: SUBMARINE_SEEDS.has(this.opts.seed),
        submarineActive: Boolean(this.submarine && this.submarine.active),
        submarinePos: this.submarine && this.submarine.active ? { x: Math.round(this.submarine.x), y: Math.round(this.submarine.y), facing: this.submarine.facing, lengthRatio: Number(((this.submarine.scale * 1.26) / Math.max(1, this.width)).toFixed(3)) } : null,
        fingerprint,
      };
    }

    _renderIfPaused() { if (this.paused && !this.disposed && this.corals.length) this.render(); }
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
        if (typeof console !== "undefined" && console.error) console.error("[AsciiCoralReef]", err);
      }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop); else this.rafId = 0;
    };

    step(dt) { const s = clamp(dt || (1 / 60), 0.001, 0.05); this.time += s; this._stepWorld(s); }
    start() { if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") { this.lastTs = 0; this.lastRenderTs = 0; this.rafId = requestAnimationFrame(this._loop); } }
    setPaused(f) { const n = Boolean(f); if (this.paused === n) return this.paused; this.paused = n; if (n) { if (this.rafId && typeof cancelAnimationFrame !== "undefined") { cancelAnimationFrame(this.rafId); this.rafId = 0; } } else { this.lastTs = 0; this.lastRenderTs = 0; this.start(); } return this.paused; }
    setTheme(n) {
      const prevTheme = this.opts.theme;
      this.opts.theme = n;
      this.theme = this._resolveTheme(n);
      this._spritesDirty = true;
      this._bgDirty = true;
      this._crushDirty = true;
      this._patinaDirty = true;
      if (this.rockLayers[0].length && prevTheme !== n) {
        this._rebakeAllRockLayers();
      }
      this._invalidateCoralCaches();
      this._renderIfPaused();
    }
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 28), 1, 99);
      if (this.opts.seed === next && this.corals.length) return;
      this.opts.seed = next;
      this._buildSeededWorld();
      this._patinaDirty = true;
      this._renderIfPaused();
    }
    setSpeedScale(v) { const n = Number(v); this.opts.speedScale = clamp(Number.isFinite(n) ? n : 1.17, 0.2, 2.5); }
    setAccentRate(v) {
      const n = Number(v);
      this.opts.accentRate = clamp(Number.isFinite(n) ? n : 0.81, 0, 2.5);
      this._invalidateCoralCaches();
      this._patinaDirty = true;
      this._renderIfPaused();
    }
    setCurrentStrength(v) { const n = Number(v); this.opts.currentStrength = clamp(Number.isFinite(n) ? n : 1.0, 0.2, 2.0); }
    setBubbleCount(v) { this.opts.bubbleCount = clamp(Math.round(Number(v) || 32), 0, 80); this._syncBubbles(); this._renderIfPaused(); }
    setPointerEnabled(f) { this.opts.pointer = Boolean(f); if (!f) this.pointer.active = false; }
    setCopyBlur(f) {
      const next = Boolean(f);
      if (this.opts.copyBlur === next) return;
      this.opts.copyBlur = next;
      if (this.canvas && this.ctx && this.width > 0 && this.height > 0) {
        const dpr = next ? 1 : Math.min(2, this.opts.dpr || 1);
        const targetW = Math.round(this.width * dpr);
        const targetH = Math.round(this.height * dpr);
        if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
          this.canvas.width = targetW;
          this.canvas.height = targetH;
        }
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      this._renderIfPaused();
    }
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
        const r = this.canvas.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top, now = performance.now();
        if (this.pointer.lastTs) {
          const dt = Math.max(0.012, (now - this.pointer.lastTs) / 1000);
          this.pointer.vx = clamp((nx - this.pointer.x) / dt, -520, 520);
          this.pointer.vy = clamp((ny - this.pointer.y) / dt, -520, 520);
        }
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

    dispose() {
      this.destroy();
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
      const releaseCanvas = (cv) => {
        if (cv) { cv.width = 0; cv.height = 0; }
      };
      releaseCanvas(this._coralAtlasCanvas); this._coralAtlasCanvas = null; this._coralAtlasCtx = null;
      releaseCanvas(this._glowAtlasCanvas); this._glowAtlasCanvas = null; this._glowAtlasCtx = null;
      releaseCanvas(this._bufCanvas); this._bufCanvas = null; this._bufCtx = null;
      releaseCanvas(this._compCanvas); this._compCanvas = null; this._compCtx = null;
      releaseCanvas(this._bgCanvas); this._bgCanvas = null; this._bgCtx = null;
      for (let i = 0; i < this._rockCanvases.length; i++) {
        releaseCanvas(this._rockCanvases[i]);
        this._rockCanvases[i] = null;
        this._rockCtxs[i] = null;
      }
      releaseCanvas(this._farCoralCanvas); this._farCoralCanvas = null; this._farCoralCtx = null;
      releaseCanvas(this._blurCanvas); this._blurCanvas = null; this._blurCtx = null;
      releaseCanvas(this._blur2Canvas); this._blur2Canvas = null; this._blur2Ctx = null;
      releaseCanvas(this._blur3Canvas); this._blur3Canvas = null; this._blur3Ctx = null;
      releaseCanvas(this._patinaCanvas); this._patinaCanvas = null; this._patinaCtx = null;
      releaseCanvas(this._crushCanvas); this._crushCanvas = null;
      releaseCanvas(this._raySpriteCanvas); this._raySpriteCanvas = null;
      releaseCanvas(this._subBeamSprite); this._subBeamSprite = null;
      releaseCanvas(this._grainCanvas); this._grainCanvas = null;
      for (let i = 0; i < this.corals.length; i++) this.corals[i]._atlasSlot = null;
    }
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiCoralReefEngine, THEMES, SPECIES_LIST, BROAD_SPECIES, DELICATE_SPECIES, SUBMARINE_SEEDS };
  globalScope.AsciiCoralReefEngine = AsciiCoralReefEngine;
})(typeof window !== "undefined" ? window : globalThis);
