/**
 * ASCII Sakura Tunnel Avenue Engine v11 — 13 · 樱花隧道与穿梭车影（三层真树遮挡 + 随机夜行漫步者）
 * ---------------------------------------------------------------------------
 * 100% Original 2D ASCII cherry-blossom tunnel avenue wallpaper (zero rain, zero external deps):
 * - Upper ~78% of the viewport is an overwhelming, luminous, backlit arched sakura blossom tunnel
 *   supported by 100% grounded calligraphic ink-black cherry trunks & crisscrossing boughs arching
 *   from both sides. Every blossom cluster (including tier 3 mega hero clouds) belongs to a real
 *   grounded tree and renders in true 3-layer 3D occlusion per tree (depth-sorted far -> near):
 *   (1) Back Canopy Blooms -> (2) Grounded Flared Trunk & Curving Boughs -> (3) Front Overhanging Blooms.
 * - Lower foreground features a FIXED wide-perspective two-lane asphalt road (expansive & immersive near
 *   the bottom edge while narrowing deeply to the distant tunnel vanishing point), dashed warm-amber
 *   center lane markings, and multi-tier feathered ASCII shoulder transitions seamlessly dissolving into
 *   the clean surrounding void — GUARANTEED 100% INVARIANT across all 99 random seeds!
 * - Fixed perspective roadside streetlamps line both sides of the avenue, glowing warmly and breathing
 *   with staggered phases in nocturnal/twilight palettes (casting animated light cones, illuminated
 *   asphalt pools, warm under-lit sakura cluster rims, golden rim-lit strolling pedestrians, and
 *   sparkling lit falling petals).
 * - Changing the random seed (1..99, setSeed) varies the sakura trees, curving branches, 3-layer blossom
 *   cloud layout, AND strolling roadside pedestrians (solo walkers, intimate side-by-side pairs, varied
 *   coats/umbrellas/bags/scarves walking naturally along both shoulders) — NEVER the road or streetlamps!
 * - Occasional 1–2 atmospheric ASCII vehicles (oncoming with warm glowing headlights in the right
 *   lane + departing with luminous ruby-red taillights in the left lane) glide smoothly back and forth
 *   in perspective while pedestrians stroll safely along the outer sakura-lined road shoulders.
 * - Three curated themes: sakura_tunnel (backlit blush-pink filmic tunnel), night_sakura (midnight
 *   lantern-lit cherry tunnel), moon_plum (twilight lavender tunnel); live accentRate (0..2.5),
 *   speedScale (0.2..2.5), 10%–160% deep myopia blur + subtle electronic patina.
 */

(function (globalScope) {
  "use strict";

  const SKIN_RAMP = ":;t%SX8#@";
  const DIFF_MID = ":;*~+";
  const DIFF_SOFT = ":;~,'";
  const DIFF_MIST = ".,'`:";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const SUBSAMPLES = [0.5, 0.5, 0.25, 0.30, 0.75, 0.30, 0.25, 0.72, 0.75, 0.72];

  const THEMES = {
    sakura_tunnel: {
      // 电影感背光浅粉樱花隧道（对标参考图：明亮柔粉白隧道芯 + 深焦墨枝干强剪影 + 暖橘中心线柏油路）
      isBacklit: true,
      farVoidDark: false,
      farFogRgb: [255, 245, 248],
      barkBaseRgb: [24, 16, 19],
      skyTop: "#2A1B20", skyMid: "#F2D5D9", skyCenter: "#FFF6F7", skyLow: "#EAD4DA",
      tunnelGlowRGB: "255,238,242", tunnelGlowA: 0.54,
      seamGlareRGB: "255,252,254", seamGlareA: 0.42,
      crushBase: [3, 0, 1],
      grid: "rgba(96, 52, 64, 0.014)",
      // 强烈深黑褐墨枝干剪影（与明亮粉白樱冠拉开惊艳电影级对比！）
      barkCells: ["#080506", "#110B0D", "#1B1215", "#271A1E", "#36252B", "#4A343B"],
      barkGlyph: "#6E525A", barkRim: "#C99EA8",
      // 路树接缝处偏黑的极深墨绿小草（绝非亮绿，沉稳暗墨松绿自然柔化树脚与马路交界！）
      grassCells: ["#060C09", "#0A140F", "#0F1E16", "#15291E"],
      grassGlyph: "#1E372A", grassTip: "#2E513E",
      // 樱花隧道团簇花云色阶（0=单团底部深暗绯紫影 -> 5=单团顶部透光柔白嫩粉，拉开强立体团簇感！）
      blossomRgb: [
        [74, 38, 52],
        [124, 72, 88],
        [176, 118, 134],
        [218, 164, 178],
        [244, 206, 215],
        [255, 240, 244],
      ],
      blossomHi: "#FFF9FA", blossomMid: "#F7CCD6", blossomLo: "#B87A8B",
      // 固定柏油双车道 + 暖橘中心虚线 + 柔边虚空融色 + 暮色微亮路灯
      roadFar: [58, 46, 50], roadNear: [34, 28, 32], roadGlyph: "#725E66",
      voidRgb: [234, 212, 218],
      centerLine: "#E87654", centerGlowRGB: "238,118,84",
      curbDark: "#241C20", curbTop: "#7B6770", poleColor: "#A89AA0", poleShade: "#3B3036",
      lampIntensity: 0.48,
      lampCoreHex: "#FFF8E4", lampCoreRgb: [255, 236, 186],
      lampGlowInner: "255,212,138", lampGlowOuter: "255,184,132",
      lampRoadRgb: [255, 212, 150], lampBlossomRgb: [255, 220, 174],
      lampPetalHex: "#FFF6DE",
      lampBreathMin: 0.76, lampBreathMax: 1.14,
      // 穿梭车辆配色（柔和奶油灰白小卡/轿车车身 + 暖白大灯 + 朱红尾灯）
      carBodyDark: "#1B1518", carBodyMid: "#4A3C42", carBodyHi: "#C8AEB4", carGlass: "#120D10",
      headlightRGB: [255, 244, 212], headlightGlow: "255,232,176",
      taillightRGB: [255, 68, 56], taillightGlow: "255,64,52",
      // 樱道漫步行人剪影配色（沉稳深墨大衣 + 樱粉透光边缘 + 素雅透光小伞）
      pedCoats: [
        { dark: "#130E12", mid: "#241B21", hi: "#3C2E37" },
        { dark: "#1C141A", mid: "#32242E", hi: "#523D4B" },
        { dark: "#0F1218", mid: "#1F2430", hi: "#383F52" },
      ],
      pedRim: "#F6DCE3", pedGlyph: "#7E646F",
      pedUmbrella: ["#F9EEF1", "#F2D4DC", "#EBE4EA"],
      pedUmbrellaRim: "#5A424D", pedShadowRGB: "18,12,16",
      // 5 档对比跳异色：[清透冰青, 暖阳鎏金, 绯红落樱, 淡紫暮霞, 纯白高光]
      accents: ["#4AE6E0", "#FFD458", "#FF5C78", "#B48AFF", "#FFFFFF"],
      petalA: "#FFF8FA", petalB: "#F5B8C8", petalC: "#FFDCC8",
    },
    night_sakura: {
      // 暗夜樱花隧道：近处暖灯绯樱璀璨，向超深远方逐级暗淡、最远处彻底沉入幽邃暗夜黑雾！
      isBacklit: false,
      farVoidDark: true,
      farFogRgb: [4, 2, 8],
      barkBaseRgb: [18, 11, 26],
      skyTop: "#040208", skyMid: "#0B0514", skyCenter: "#0C0616", skyLow: "#040208",
      tunnelGlowRGB: "255,156,198", tunnelGlowA: 0.11,
      seamGlareRGB: "255,232,244", seamGlareA: 0.0,
      crushBase: [4, -2, 3],
      grid: "rgba(255, 192, 224, 0.014)",
      barkCells: ["#07040B", "#0F0916", "#180F22", "#231630", "#301F42", "#402A56"],
      barkGlyph: "#6B527A", barkRim: "#CE9CBE",
      grassCells: ["#050B09", "#081410", "#0D1E18", "#132A22"],
      grassGlyph: "#1E3D31", grassTip: "#2E5847",
      blossomRgb: [
        [30, 10, 28],
        [62, 20, 52],
        [108, 38, 86],
        [160, 68, 122],
        [212, 110, 162],
        [252, 174, 212],
      ],
      blossomHi: "#FFF4FA", blossomMid: "#FFBADB", blossomLo: "#C66E9A",
      roadFar: [22, 16, 30], roadNear: [11, 9, 17], roadGlyph: "#56476A",
      voidRgb: [5, 3, 9],
      centerLine: "#F08A48", centerGlowRGB: "245,142,72",
      curbDark: "#14101C", curbTop: "#625478", poleColor: "#9282A8", poleShade: "#20192E",
      lampIntensity: 1.06,
      lampCoreHex: "#FFF7DC", lampCoreRgb: [255, 228, 148],
      lampGlowInner: "255,190,82", lampGlowOuter: "255,126,86",
      lampRoadRgb: [255, 188, 96], lampBlossomRgb: [255, 178, 128],
      lampPetalHex: "#FFEEB8",
      lampBreathMin: 0.66, lampBreathMax: 1.24,
      carBodyDark: "#0E0B14", carBodyMid: "#2A2238", carBodyHi: "#7C6E92", carGlass: "#08060D",
      headlightRGB: [255, 246, 208], headlightGlow: "255,228,148",
      taillightRGB: [255, 52, 48], taillightGlow: "255,48,44",
      pedCoats: [
        { dark: "#0A0710", mid: "#171124", hi: "#2D2142" },
        { dark: "#120A18", mid: "#241630", hi: "#422A54" },
        { dark: "#090D16", mid: "#151D30", hi: "#2A3652" },
      ],
      pedRim: "#D89AC0", pedGlyph: "#6D5682",
      pedUmbrella: ["#E8D2E2", "#F4C4DC", "#DED6F0"],
      pedUmbrellaRim: "#6E5278", pedShadowRGB: "4,2,8",
      accents: ["#FFE068", "#4CF2FF", "#C694FF", "#FF687A", "#FFFFFF"],
      petalA: "#FFF4FA", petalB: "#FFA6CE", petalC: "#FFE2BA",
    },
    moon_plum: {
      // 暮紫花廊：黄昏入夜薰衣草紫樱花拱廊 + 暖金珍珠街灯呼吸 + 远方渐入深邃暮蓝夜色
      isBacklit: false,
      farVoidDark: true,
      farFogRgb: [10, 8, 22],
      barkBaseRgb: [16, 14, 32],
      skyTop: "#090716", skyMid: "#1B1536", skyCenter: "#1D1638", skyLow: "#110D22",
      tunnelGlowRGB: "190,168,255", tunnelGlowA: 0.16,
      seamGlareRGB: "212,202,248", seamGlareA: 0.04,
      crushBase: [-1, 0, 5],
      grid: "rgba(202, 210, 255, 0.014)",
      barkCells: ["#060510", "#0E0D1E", "#18162E", "#242142", "#322E58", "#423E72"],
      barkGlyph: "#6B6894", barkRim: "#C0B6E8",
      grassCells: ["#060C0C", "#0B1615", "#11211F", "#182E2B"],
      grassGlyph: "#24433F", grassTip: "#355E58",
      blossomRgb: [
        [34, 24, 62],
        [66, 48, 108],
        [110, 86, 158],
        [158, 132, 206],
        [204, 184, 238],
        [244, 234, 255],
      ],
      blossomHi: "#FAF8FF", blossomMid: "#DFD4FF", blossomLo: "#9A8CC8",
      roadFar: [30, 24, 50], roadNear: [14, 12, 26], roadGlyph: "#625B82",
      voidRgb: [38, 30, 66],
      centerLine: "#EE8C5E", centerGlowRGB: "242,144,96",
      curbDark: "#161226", curbTop: "#706894", poleColor: "#AEA6CC", poleShade: "#2A2542",
      lampIntensity: 0.98,
      lampCoreHex: "#FFF5D2", lampCoreRgb: [255, 228, 146],
      lampGlowInner: "255,194,90", lampGlowOuter: "238,144,182",
      lampRoadRgb: [255, 198, 114], lampBlossomRgb: [255, 198, 152],
      lampPetalHex: "#FFF0BE",
      lampBreathMin: 0.66, lampBreathMax: 1.24,
      carBodyDark: "#12101E", carBodyMid: "#34304C", carBodyHi: "#9A94BA", carGlass: "#0B0A14",
      headlightRGB: [255, 248, 224], headlightGlow: "255,236,184",
      taillightRGB: [255, 62, 72], taillightGlow: "255,58,68",
      pedCoats: [
        { dark: "#0B0917", mid: "#1A1630", hi: "#302A54" },
        { dark: "#141024", mid: "#282246", hi: "#463D72" },
        { dark: "#0D121E", mid: "#1B243A", hi: "#334264" },
      ],
      pedRim: "#CCC2F2", pedGlyph: "#7A74A6",
      pedUmbrella: ["#ECE8FF", "#E2D4FF", "#F4E6F2"],
      pedUmbrellaRim: "#6C6498", pedShadowRGB: "6,4,14",
      accents: ["#FFE26E", "#4CF8EA", "#FF78AC", "#92BAFF", "#FFFFFF"],
      petalA: "#FFFFFF", petalB: "#DCC8FF", petalC: "#FFE6CA",
    },
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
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
  function distSeg(px, py, ax, ay, bx, by) {
    const sx = bx - ax, sy = by - ay, len2 = sx * sx + sy * sy + 1e-6;
    const t = clamp(((px - ax) * sx + (py - ay) * sy) / len2, 0, 1);
    return { d: Math.hypot(px - (ax + t * sx), py - (ay + t * sy)), t };
  }
  function sampleRamp(ramp, t) {
    const u = clamp(t, 0, 1) * (ramp.length - 1);
    const i0 = Math.floor(u), i1 = Math.min(ramp.length - 1, i0 + 1), f = u - i0;
    const a = ramp[i0], b = ramp[i1];
    return [
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f),
    ];
  }
  function mixRgb(a, b, t) {
    const k = clamp(t, 0, 1);
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // 固定不变的超深远宽近景透视双车道樱花大道（远端极细窄收束、绵延数百米纵深感，全 99 号随机种子严格锁定！）
  const ROAD_SPEC = Object.freeze({
    horizonFrac: 0.618,    // 远端消失点微抬深远，拉出修长绵延大道纵深
    vpXFrac: 0.512,        // 深远消失点 X（中置微偏右）
    nearLeftFrac: -0.055,  // 近端左侧大步外扩，铺满近景视野带来宽广临场感
    nearRightFrac: 1.075,  // 近端右侧大步外扩（近景宽广、远端极细！）
    farLeftFrac: 0.502,    // 远端极细窄左侧路缘（收束至 2.0% 宽度，强透视汇聚！）
    farRightFrac: 0.522,   // 远端极细窄右侧路缘
    nearCenterFrac: 0.512, // 近端暖橘色双车道中心虚线 X（笔直对准消失点）
    farCenterFrac: 0.512,  // 远端中心线精准汇入消失点
    widthCurveExp: 0.90,   // 近中景宽阔展开、远端修长收束
    depthExp: 2.35,        // 深远透视纵深压缩指数，把长路远景拉开数百米层次
  });

  class AsciiCherryRainEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false }) || canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "sakura_tunnel",
        seed: 37,
        speedScale: 0.45,
        petalCount: 240,
        treeDensity: 5,
        windStrength: 0.72,
        accentRate: 1.0,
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

      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 37), 1, 99);
      this.theme = this._resolveTheme(this.opts.theme);
      this.time = 0; this.paused = false; this.disposed = false;
      this.rafId = 0; this.lastTs = 0; this.lastRenderTs = 0;
      this.width = 0; this.height = 0;
      this.cw = 13; this.ch = 18; this.cols = 0; this.rows = 0;
      this.pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, lastTs: 0 };

      this.trees = [];       // 随随机种子变化的接地樱花树干与纵横枝干（每棵树自有后层花云 -> 粗干主枝 -> 前层垂挂花云三层真遮挡！）
      this.puffs = [];       // 随随机种子变化的全部樱花拱廊花云（100% 明确归属有根树干 treeId，分 back / front 两层）
      this.bgPuffs = [];     // 随随机种子变化的远端高空发光樱花底云
      this.grassTufts = [];  // 仅紧贴树根落脚处的极柔化低矮幽影细丝（彻底保持路外虚空干净）
      this.poles = [];       // 固定路侧透视复古樱道街灯（全 99 种子不变，夜间明亮呼吸）
      this._lampStates = []; // 当前帧每盏路灯实时呼吸光强、光晕半径与路面光斑投影缓存
      this.cars = [];        // 固定双车道时不时来回穿梭的 1–2 辆车
      this.carSpawnTimer = 2.8;
      this.pedestrians = []; // 随随机种子及时间动态演化的樱道散步行人（独行者 / 并肩双人同行 / 多组随机排布）
      this.pedSpawnTimer = 4.8;
      this._nextPedGroupId = 1;
      this.petals = [];

      this._bufCanvas = null; this._bufCtx = null;
      this._blurCanvas = null; this._blurCtx = null;
      this._blurTmpCanvas = null; this._blurTmpCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null;
      this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null;
      this._patinaCopy = null;
      this._patinaDirty = true;
      this._hasPatinaFrame = false;
      this._grainCanvas = null; this._grainPattern = null;
      this._overlayPatternLight = null; this._overlayPatternDark = null;
      this._vigCanvas = null; this._vigCtx = null;
      this._vigDirty = true; this._vigCacheKey = "";
      this._backdropCanvas = null; this._backdropCtx = null;
      this._midCanopyCanvas = null; this._midCanopyCtx = null;
      this._nearCanopyCanvas = null; this._nearCanopyCtx = null;
      this._backdropDirty = true;
      this._midDirty = true;
      this._nearDirty = true;
      this._bandCursor = 0;
      this._lastCanopyStepTime = -999;
      this._isBakingBackdrop = false;
      this._roadShimmerCells = [];
      this._sprites = null;
      this._blossomCss = [];
      this._blossomWarmCss = [];

      this._initBuffers();
      this._buildThemeSprites();
      this.resize(this.opts.width, this.opts.height);
      this._initWorld();
      this._bindEvents();
      this.setBrightness(this.opts.brightness);
      this.render();
      if (this.opts.autoStart !== false) this.start();
    }

    _invalidateAllCaches() {
      this._backdropDirty = true;
      this._midDirty = true;
      this._nearDirty = true;
      this._patinaDirty = true;
    }

    _buildRadialSprite(size, stops) {
      const c = this._makeOffscreen(size, size);
      if (!c) return null;
      const gctx = c.getContext("2d");
      const r = size * 0.5;
      const g = gctx.createRadialGradient(r, r, 0, r, r, r);
      for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, size, size);
      return c;
    }

    // 预烘焙径向光晕与地影 Sprite + 樱花色板 CSS 字符串查找表（零每帧梯度重建、零热循环 rgb 字符串拼接！）
    _buildThemeSprites() {
      const th = this.theme;
      const sz = 128;
      const shRgb = th.pedShadowRGB || "10,6,14";
      this._sprites = {
        lampPuff: this._buildRadialSprite(sz, [
          [0.0,  `rgba(${th.lampGlowInner},1)`],
          [0.45, `rgba(${th.lampGlowOuter},0.42)`],
          [1.0,  `rgba(${th.lampGlowOuter},0)`],
        ]),
        lampOuter: this._buildRadialSprite(sz, [
          [0.0,  `rgba(${th.lampGlowInner},1)`],
          [0.36, `rgba(${th.lampGlowOuter},0.457)`],
          [0.72, `rgba(${th.lampGlowOuter},0.133)`],
          [1.0,  `rgba(${th.lampGlowOuter},0)`],
        ]),
        lampInner: this._buildRadialSprite(sz, [
          [0.0,  "rgba(255,250,226,1)"],
          [0.35, `rgba(${th.lampGlowInner},0.54)`],
          [0.75, `rgba(${th.lampGlowOuter},0.13)`],
          [1.0,  `rgba(${th.lampGlowOuter},0)`],
        ]),
        headlight: this._buildRadialSprite(sz, [
          [0.0,  `rgba(${th.headlightGlow},1)`],
          [0.45, `rgba(${th.headlightGlow},0.35)`],
          [1.0,  `rgba(${th.headlightGlow},0)`],
        ]),
        taillight: this._buildRadialSprite(sz, [
          [0.0,  `rgba(${th.taillightGlow},1)`],
          [0.45, `rgba(${th.taillightGlow},0.35)`],
          [1.0,  `rgba(${th.taillightGlow},0)`],
        ]),
        pedShadow: this._buildRadialSprite(sz, [
          [0.0,  `rgba(${shRgb},1)`],
          [0.55, `rgba(${shRgb},0.42)`],
          [1.0,  `rgba(${shRgb},0)`],
        ]),
      };

      // 预构建 32 阶樱花主色板 + 16x8 路灯暖光融合色板，消除每帧数万次 rgb() 字符串分配
      const warmRgb = th.lampBlossomRgb || [255, 200, 160];
      const warmMax = th.isBacklit ? 0.42 : 0.68;
      this._blossomCss = new Array(32);
      for (let i = 0; i < 32; i++) {
        const c = sampleRamp(th.blossomRgb, i / 31);
        this._blossomCss[i] = `rgb(${c[0]},${c[1]},${c[2]})`;
      }
      this._blossomWarmCss = new Array(16);
      for (let i = 0; i < 16; i++) {
        const base = sampleRamp(th.blossomRgb, i / 15);
        const row = new Array(8);
        for (let w = 0; w < 8; w++) {
          const mix = clamp((w / 7) * warmMax, 0, 0.72);
          const m = mixRgb(base, warmRgb, mix);
          row[w] = `rgb(${m[0]},${m[1]},${m[2]})`;
        }
        this._blossomWarmCss[i] = row;
      }
    }

    _mapBlurLevel(raw) {
      const u = clamp(Number.isFinite(raw) ? raw : 1.0, 0.10, 1.60);
      const sOld = 0.93;
      const kMax = 1.65; // Math.max(1.65, Number((sOld * 1.38).toFixed(3)))
      if (u <= 1.0) return 0.10 + ((u - 0.10) / 0.90) * (sOld - 0.10);
      return sOld + ((u - 1.0) / 0.60) * (kMax - sOld);
    }

    _rebuildVigCanvas(k, isBacklit) {
      if (!this._vigCanvas || !this._vigCtx) return;
      const vw = this._vigCanvas.width, vh = this._vigCanvas.height;
      const vctx = this._vigCtx, th = this.theme;
      vctx.clearRect(0, 0, vw, vh);
      if (!isBacklit) {
        const kGlow = Math.min(k, 1.30);
        const glowA = 0.16 + 0.14 * kGlow;
        const totalGain = 1.0 + 0.12 + 0.08 + glowA;
        const cVal = clamp(Math.round(255 * (0.95 - 0.04 * kGlow) / totalGain), 132, 198);
        const mVal = Math.round(cVal * 0.83), eVal = Math.round(cVal * 0.58), cb = (th && th.crushBase) || [0, 0, 0];
        const crush = vctx.createRadialGradient(vw * 0.5, vh * 0.44, Math.min(vw, vh) * 0.18, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
        crush.addColorStop(0, `rgb(${clamp(cVal + cb[0], 0, 255)},${clamp(cVal + cb[1], 0, 255)},${clamp(cVal + cb[2], 0, 255)})`);
        crush.addColorStop(0.58, `rgb(${clamp(mVal + cb[0], 0, 255)},${clamp(mVal + cb[1], 0, 255)},${clamp(mVal + cb[2], 0, 255)})`);
        crush.addColorStop(1, `rgb(${clamp(eVal + cb[0], 0, 255)},${clamp(eVal + cb[1], 0, 255)},${clamp(eVal + cb[2], 0, 255)})`);
        vctx.fillStyle = crush;
        vctx.fillRect(0, 0, vw, vh);
      } else {
        const vig = vctx.createRadialGradient(vw * 0.52, vh * 0.44, Math.min(vw, vh) * 0.24, vw * 0.50, vh * 0.50, Math.max(vw, vh) * 0.78);
        vig.addColorStop(0, "rgb(255,252,253)");
        vig.addColorStop(0.65, "rgb(232,222,226)");
        vig.addColorStop(1, "rgb(172,156,164)");
        vctx.fillStyle = vig;
        vctx.fillRect(0, 0, vw, vh);
      }
      this._vigDirty = false;
    }

    _resolveTheme(name) {
      if (THEMES[name]) return THEMES[name];
      if (name === "peach_mist") return THEMES.sakura_tunnel;
      return THEMES.sakura_tunnel;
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
          img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 619) * 16);
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = grain;
      }
      this._bufCanvas = this._makeOffscreen(320, 240); this._bufCtx = this._bufCanvas ? (this._bufCanvas.getContext("2d", { alpha: false }) || this._bufCanvas.getContext("2d")) : null;
      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blurTmpCanvas = this._makeOffscreen(160, 120); this._blurTmpCtx = this._blurTmpCanvas ? this._blurTmpCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(120, 68); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d", { willReadFrequently: true }) : null;
      this._vigCanvas = this._makeOffscreen(128, 72); this._vigCtx = this._vigCanvas ? this._vigCanvas.getContext("2d") : null;
      this._backdropCanvas = this._makeOffscreen(320, 240); this._backdropCtx = this._backdropCanvas ? (this._backdropCanvas.getContext("2d", { alpha: false }) || this._backdropCanvas.getContext("2d")) : null;
      this._midCanopyCanvas = this._makeOffscreen(320, 240); this._midCanopyCtx = this._midCanopyCanvas ? this._midCanopyCanvas.getContext("2d") : null;
      this._nearCanopyCanvas = this._makeOffscreen(320, 240); this._nearCanopyCtx = this._nearCanopyCanvas ? this._nearCanopyCanvas.getContext("2d") : null;

      const makeGrainOnlyPat = () => {
        if (!this._grainCanvas || !this.ctx || !this.ctx.createPattern) return null;
        return this.ctx.createPattern(this._grainCanvas, "repeat");
      };
      this._overlayPatternLight = makeGrainOnlyPat();
      this._overlayPatternDark = this._overlayPatternLight;
    }

    _areaScale() { return clamp((this.width * this.height) / (1280 * 720), 0.72, 2.15); }

    // 固定透视道路查询函数（depth d ∈ [0, 1]：0=超深远消失点，1=屏幕最底端；修长深远 + 强透视收束！）
    _roadSlice(d) {
      const W = this.width, H = this.height;
      const t = clamp(d, 0, 1);
      const persp = Math.pow(t, ROAD_SPEC.depthExp);
      const wP = Math.pow(persp, ROAD_SPEC.widthCurveExp);
      const y = lerp(H * ROAD_SPEC.horizonFrac, H, persp);
      const leftX = lerp(W * ROAD_SPEC.farLeftFrac, W * ROAD_SPEC.nearLeftFrac, wP);
      const rightX = lerp(W * ROAD_SPEC.farRightFrac, W * ROAD_SPEC.nearRightFrac, wP);
      const centerX = lerp(W * ROAD_SPEC.farCenterFrac, W * ROAD_SPEC.nearCenterFrac, persp);
      const scale = lerp(0.052, 1.0, Math.pow(t, 2.02));
      return { y, persp, wP, leftX, rightX, centerX, roadW: rightX - leftX, scale };
    }

    // 反查屏幕 y 对应的固定道路边界（与 _roadSlice 数学严格自洽，y >= horizonY 时有效）
    _roadAtY(py) {
      const W = this.width, H = this.height;
      const horY = H * ROAD_SPEC.horizonFrac;
      if (py < horY) return null;
      const persp = clamp((py - horY) / Math.max(1, H - horY), 0, 1);
      const wP = Math.pow(persp, ROAD_SPEC.widthCurveExp);
      const leftX = lerp(W * ROAD_SPEC.farLeftFrac, W * ROAD_SPEC.nearLeftFrac, wP);
      const rightX = lerp(W * ROAD_SPEC.farRightFrac, W * ROAD_SPEC.nearRightFrac, wP);
      const centerX = lerp(W * ROAD_SPEC.farCenterFrac, W * ROAD_SPEC.nearCenterFrac, persp);
      return { persp, wP, leftX, rightX, centerX, roadW: rightX - leftX };
    }

    getRoadSpec() {
      return Object.assign({}, ROAD_SPEC);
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

      if (this._bufCanvas && this._bufCtx) {
        this._bufCanvas.width = Math.max(220, Math.round(W * 0.54));
        this._bufCanvas.height = Math.max(130, Math.round(H * 0.54));
        this._bufCtx.setTransform(this._bufCanvas.width / W, 0, 0, this._bufCanvas.height / H, 0, 0);
      }
      if (this._blurCanvas) { this._blurCanvas.width = Math.max(96, Math.round(W * 0.26)); this._blurCanvas.height = Math.max(60, Math.round(H * 0.26)); }
      if (this._blurTmpCanvas && this._blurCanvas) { this._blurTmpCanvas.width = this._blurCanvas.width; this._blurTmpCanvas.height = this._blurCanvas.height; }
      if (this._blur2Canvas) { this._blur2Canvas.width = Math.max(48, Math.round(W * 0.12)); this._blur2Canvas.height = Math.max(30, Math.round(H * 0.12)); }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.048)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.048)); }
      if (this._patinaCanvas) {
        const pw = clamp(Math.round(W / 16), 64, 120);
        const ph = clamp(Math.round(H / 16), 38, 68);
        this._patinaCanvas.width = pw;
        this._patinaCanvas.height = ph;
        this._patinaCopy = new Uint8ClampedArray(pw * ph * 4);
      }
      if (this._grainCanvas && this.ctx.createPattern) this._grainPattern = this.ctx.createPattern(this._grainCanvas, "repeat");

      // 代码块大小居中重标定：user 100% (1.00) 精准对齐旧版 117% (bOld=1.17 -> 1080p cw=11, ch=15)，放宽上限确保 150% 明显更大
      const bs = clamp(this.opts.blockScale || 1.0, 0.50, 1.50);
      const effBs = bs * 1.17;
      const baseCw = Math.min(W / 76, Math.sqrt(H) * 0.295);
      this.cw = clamp(Math.round(baseCw * effBs), 5, 22);
      this.ch = Math.round(this.cw * 1.33);
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);

      this._buildFixedPoles();
      if (this.trees.length) { this._buildSeededSakura(); this._refreshPetalPools(); }
      this._invalidateAllCaches();
      this._vigDirty = true;
      if (prevW > 0 && prevH > 0 && (prevW !== W || prevH !== H)) {
        const sx = W / prevW, sy = H / prevH;
        for (const pt of this.petals) { pt.x = clamp(pt.x * sx, 0, W); pt.y = clamp(pt.y * sy, 0, H); }
        this._syncPetals();
      }
      this._renderIfPaused();
    }

    // 固定路侧透视复古樱道街灯（双侧交错 12 盏，自近景绵延至超远雾/黑夜深处，全 99 号随机种子严格锁定不变！）
    _buildFixedPoles() {
      const sz = clamp(this.height / 720, 0.78, 1.65);
      const specs = [
        // [side (-1左/+1右), depth, breathSpeed, breathPhase]
        [-1, 0.88,  0.72, 0.40],
        [ 1, 0.78,  0.80, 2.35],
        [-1, 0.65,  0.68, 4.10],
        [ 1, 0.55,  0.86, 1.25],
        [-1, 0.45,  0.76, 5.20],
        [ 1, 0.37,  0.90, 3.15],
        [-1, 0.30,  0.82, 0.95],
        [ 1, 0.24,  0.74, 4.65],
        [-1, 0.19,  0.88, 2.10],
        [ 1, 0.145, 0.78, 5.55],
        [-1, 0.110, 0.84, 1.60],
        [ 1, 0.082, 0.70, 3.80],
      ];
      this.poles = specs.map((sp, idx) => {
        const side = sp[0], d = sp[1];
        const sl = this._roadSlice(d);
        const sc = sl.scale;
        const baseX = side < 0
          ? sl.leftX - (7 * sc + 1.5) * sz
          : sl.rightX + (7 * sc + 1.5) * sz;
        const baseY = sl.y + (2.5 * sc + 1.0) * sz;
        const poleH = this.height * (0.315 * sc + 0.016 * Math.sqrt(d));
        const topY = baseY - poleH;
        const armReach = (34 * sc + 3.2 * Math.sqrt(d)) * sz * (-side);
        const lampX = baseX + armReach;
        const lampY = topY + (7 * sc + 1.2) * sz;
        const roadSpotX = lampX + (-side) * (24 * sc + 3) * sz;
        const roadSpotY = sl.y + 5 * sc * sz;
        return {
          id: idx,
          side,
          depth: d,
          scale: sc,
          x: baseX,
          baseY,
          topY,
          lampX,
          lampY,
          armReach,
          w: clamp(5.2 * sc * sz, 1.0, 6.8),
          breathSpeed: sp[2],
          breathPhase: sp[3],
          roadSpotX,
          roadSpotY,
          roadGlowRx: (162 * sc + 18 * Math.sqrt(d)) * sz,
          roadGlowRy: (58 * sc + 8 * Math.sqrt(d)) * sz,
          blossomGlowR: (186 * sc + 28 * Math.sqrt(d)) * sz,
          petalGlowR: (146 * sc + 22 * Math.sqrt(d)) * sz,
        };
      });
      this.poles.sort((a, b) => a.depth - b.depth);
      this._updateLampStates();
    }

    // 计算当前帧每盏路灯的呼吸光律与远景逐级暗隐衰减参数（供路面、花簇、行人、街灯、花瓣共用）
    _updateLampStates() {
      const th = this.theme, t = this.time;
      const baseInt = th.lampIntensity != null ? th.lampIntensity : 0.6;
      const bMin = th.lampBreathMin != null ? th.lampBreathMin : 0.76;
      const bMax = th.lampBreathMax != null ? th.lampBreathMax : 1.18;
      this._lampStates = this.poles.map((pl) => {
        const w1 = Math.sin(t * pl.breathSpeed + pl.breathPhase);
        const w2 = Math.sin(t * pl.breathSpeed * 0.53 + pl.breathPhase * 1.7 + 0.8) * 0.34;
        const breath01 = clamp(0.5 + 0.38 * w1 + 0.14 * w2, 0, 1);
        const breathMul = lerp(bMin, bMax, breath01);
        const power = baseInt * breathMul;
        // 超远灯点逐级暗淡收小溶入远雾/黑夜，最深处留出纯粹漆黑夜渊！
        const depthVis = pl.depth < 0.16
          ? lerp(0.06, 0.24, clamp((pl.depth - 0.07) / 0.09, 0, 1))
          : lerp(0.24, 1.0, Math.pow(clamp((pl.depth - 0.16) / 0.84, 0, 1), 0.72));
        return {
          pole: pl,
          breath01,
          breathMul,
          power,
          depthVis,
        };
      });
    }

    // 随 99 号随机种子变化的接地弯曲古樱树干、参差垂樱拱枝、全顶饱满樱穹与严格归属三层遮挡花云（绝不触碰固定道路与路灯！）
    _buildSeededSakura() {
      const W = this.width, H = this.height;
      const sz = clamp(H / 720, 0.78, 1.65);
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 193 + 41);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);
      const fullness = clamp(Number(this.opts.treeDensity) || 5, 2, 8);
      const fullMul = 0.88 + (fullness - 2) * 0.055;

      this.trees = [];
      this.puffs = [];
      this.bgPuffs = [];
      this.grassTufts = [];

      const lushness = lerp(0.90, 1.22, rng());

      // 随 99 种子切换五大高反差参差花帘构图原型，彻底打破“下沿一条水平齐线”！
      // 0=左深垂右高挑 / 1=右深垂左高挑 / 2=双侧深垂拱门(左右错落) / 3=中段探垂波浪 / 4=大起伏参差齿浪
      const curtainMode = (sd + Math.floor(rng() * 5)) % 5;
      const wavePh1 = sRand(0, Math.PI * 2);
      const wavePh2 = sRand(0, Math.PI * 2);
      const waveFreq1 = sRand(2.4, 4.1);
      const waveFreq2 = sRand(5.2, 7.6);
      const sideTilt = curtainMode === 0 ? -1 : (curtainMode === 1 ? 1 : (rng() < 0.5 ? -1 : 1));
      const leftDropTarget = curtainMode === 0 ? sRand(0.60, 0.72)
        : (curtainMode === 1 ? sRand(0.37, 0.48)
        : (curtainMode === 2 ? sRand(0.58, 0.71)
        : (curtainMode === 3 ? (sideTilt < 0 ? sRand(0.60, 0.72) : sRand(0.38, 0.50))
        : sRand(0.52, 0.70))));
      const rightDropTarget = curtainMode === 1 ? sRand(0.60, 0.72)
        : (curtainMode === 0 ? sRand(0.37, 0.48)
        : (curtainMode === 2 ? clamp(leftDropTarget + sRand(-0.11, 0.11), 0.54, 0.72)
        : (curtainMode === 3 ? (sideTilt > 0 ? sRand(0.60, 0.72) : sRand(0.38, 0.50))
        : sRand(0.50, 0.70))));
      const midProbeSide = curtainMode === 3 ? -sideTilt : (rng() < 0.5 ? -1 : 1);
      const midProbeDrop = curtainMode === 3 ? sRand(0.49, 0.61) : sRand(0.40, 0.54);

      // 三次贝塞尔优雅树干求值：底部自然扎根起势、中上段柔润向樱道拱顶斜曲收拢
      const evalTrunk = (tr, f) => {
        const mt = 1 - f;
        const m2 = mt * mt, f2 = f * f;
        return {
          x: m2 * mt * tr.baseX + 3 * m2 * f * tr.c1x + 3 * mt * f2 * tr.c2x + f2 * f * tr.topX,
          y: m2 * mt * tr.baseY + 3 * m2 * f * tr.c1y + 3 * mt * f2 * tr.c2y + f2 * f * tr.topY,
        };
      };
      const evalLimb = (lb, u) => {
        const mt = 1 - u;
        return {
          x: mt * mt * lb.sx + 2 * mt * u * lb.mx + u * u * lb.ex,
          y: mt * mt * lb.sy + 2 * mt * u * lb.my + u * u * lb.ey,
        };
      };

      // 动态参差不齐的花冠下沿包络函数（随 99 种子大幅波浪起伏，两侧可自然深垂至 0.60H–0.73H，同时保中央通透光口！）
      const archCeilingY = (x, isSmallRim, isWeep) => {
        const uX = clamp(x / W, 0, 1);
        const sideSign = uX < 0.51 ? -1 : 1;
        const distC = clamp(Math.abs(uX - 0.51) / 0.49, 0, 1);
        const flankTarget = sideSign < 0 ? leftDropTarget : rightDropTarget;
        // 叠加双频随机参差波浪，确保下沿绝不是一条平齐直线！
        const ripple = Math.sin(uX * Math.PI * waveFreq1 + wavePh1) * 0.055
          + Math.cos(uX * Math.PI * waveFreq2 + wavePh2) * 0.032;
        const centerArch = clamp(0.32 + ripple * 0.62 + (isSmallRim ? 0.055 : 0), 0.25, 0.45);
        // 中段探垂枝在拱口一侧自然压低形成戏剧凹凸感
        const probeBoost = (sideSign === midProbeSide && distC > 0.24 && distC < 0.68)
          ? (midProbeDrop - 0.38) * Math.sin(((distC - 0.24) / 0.44) * Math.PI)
          : 0;
        let frac = lerp(centerArch, flankTarget, Math.pow(distC, 1.12)) + ripple * (0.45 + 0.55 * distC) + probeBoost;
        if (isWeep) {
          frac = Math.max(frac, lerp(0.46, Math.max(flankTarget, 0.62), Math.pow(distC, 0.85)));
        }
        // 中央消失点核心通道（|uX - 0.51| < 0.13）保持通透视野与车流视线
        if (distC < 0.26) {
          frac = Math.min(frac, lerp(0.42, 0.50, distC / 0.26));
        }
        return H * clamp(frac, 0.24, isWeep ? 0.74 : 0.68);
      };

      const pushRootGrass = (gx, gy, sc, side) => {
        const n = 1 + (rng() < 0.65 ? 1 : 0);
        for (let k = 0; k < n; k++) {
          this.grassTufts.push({
            x: gx + sRand(-14, 14) * sz * sc + side * sRand(-2, 8) * sz * sc,
            y: gy + sRand(-2, 4) * sz * sc,
            w: sRand(16, 28) * sz * (0.36 + 0.64 * sc),
            h: sRand(10, 18) * sz * (0.36 + 0.64 * sc),
            scale: sc,
            phase: sRand(0, 6.28),
            seed: Math.floor(sRand(1, 900)),
          });
        }
      };

      // 构建单侧超深远有根樱树列（每侧 8–9 棵，双侧共 17–18 棵！左侧最近前景树前移更靠近屏幕下缘，与全部 12 盏路灯自然错开！）
      const buildSideTrees = (side) => {
        const nearMidDepths = side < 0
          ? [
              clamp(0.916 + sRand(-0.012, 0.014), 0.902, 0.930),
              clamp(0.728 + sRand(-0.022, 0.022), 0.704, 0.752),
              clamp(0.545 + sRand(-0.022, 0.022), 0.520, 0.570),
              clamp(0.388 + sRand(-0.018, 0.018), 0.368, 0.410),
            ]
          : [
              clamp(0.848 + sRand(-0.020, 0.022), 0.82, 0.875),
              clamp(0.642 + sRand(-0.024, 0.024), 0.61, 0.675),
              clamp(0.450 + sRand(-0.022, 0.022), 0.42, 0.48),
            ];
        if (side > 0 && rng() < 0.48) {
          const extraD = sRand(0.502, 0.526);
          if (nearMidDepths.every((bd) => Math.abs(bd - extraD) > 0.055)) {
            nearMidDepths.push(extraD);
          }
        }
        // 深远景 & 超远景樱树列（每侧额外 5 棵逐级变细紧凑收束，在进入黑雾/晨雾尽头前清楚呈现绵延树阵！）
        const deepDepths = side < 0
          ? [
              clamp(0.268 + sRand(-0.012, 0.012), 0.25, 0.285),
              clamp(0.212 + sRand(-0.010, 0.010), 0.20, 0.228),
              clamp(0.162 + sRand(-0.008, 0.008), 0.15, 0.174),
              clamp(0.124 + sRand(-0.006, 0.006), 0.116, 0.134),
              clamp(0.088 + sRand(-0.005, 0.005), 0.080, 0.096),
            ]
          : [
              clamp(0.312 + sRand(-0.012, 0.012), 0.295, 0.330),
              clamp(0.260 + sRand(-0.010, 0.010), 0.248, 0.274),
              clamp(0.198 + sRand(-0.008, 0.008), 0.186, 0.210),
              clamp(0.132 + sRand(-0.006, 0.006), 0.122, 0.142),
              clamp(0.095 + sRand(-0.005, 0.005), 0.088, 0.104),
            ];

        const baseDepths = nearMidDepths.concat(deepDepths);
        baseDepths.sort((a, b) => b - a); // i=0 最近前景树 -> 递增至最深远树

        const sideDrop = side < 0 ? leftDropTarget : rightDropTarget;

        for (let i = 0; i < baseDepths.length; i++) {
          const d = baseDepths[i];
          const isDeep = d < 0.34;
          const isAbyss = d < 0.17;
          const sl = this._roadSlice(d);
          const sc = sl.scale;
          const roadEdge = side < 0 ? sl.leftX : sl.rightX;
          const baseX = clamp(
            roadEdge + side * (isDeep ? sRand(4, 12) * sz * Math.max(0.25, sc * 2.2) : sRand(14, 28) * sz * sc),
            W * 0.020,
            W * 0.980
          );
          const baseY = sl.y + (isDeep ? 2.5 : 4) * sz;
          // 透视真实树高：近景高耸入顶，中远景逐级低矮收缩，超远景收拢进消失点内拱！
          const trunkH = isDeep
            ? H * (lerp(0.085, 0.29, clamp((d - 0.07) / 0.27, 0, 1)) + sRand(-0.012, 0.016))
            : H * (lerp(0.65, 0.38, clamp((0.92 - d) / 0.56, 0, 1)) + sRand(-0.03, 0.04));

          const rootBow = side * (isDeep ? sRand(2, 7) : sRand(4, 18)) * sz * sc;
          const leanIn = -side * (isDeep ? sRand(48, 86) * Math.sqrt(sc) : sRand(110, 190) * sc) * sz * (i === 0 ? 1.08 : 0.92);
          const c1x = baseX + rootBow;
          const c1y = baseY - trunkH * sRand(0.34, 0.44);
          const c2x = baseX + leanIn * sRand(0.32, 0.48);
          const c2y = baseY - trunkH * sRand(0.72, 0.82);
          const topX = clamp(baseX + leanIn, W * 0.08, W * 0.92);
          const topY = clamp(baseY - trunkH, H * 0.06, H * 0.56);
          const midX = (c1x + c2x) * 0.5;
          const midY = (c1y + c2y) * 0.5;
          const trunkW = isDeep
            ? clamp(sRand(4.6, 7.6) * Math.pow(d / 0.34, 0.65) * sz, 1.5, 6.2 * sz)
            : clamp((i === 0 ? sRand(14.0, 19.0) : (i === 1 ? sRand(9.6, 13.8) : sRand(6.2, 9.6))) * sc * sz, 3.6, 20 * sz);
          const rRoll = rng();
          const trunkRole = (i === 0) ? (rRoll < 0.35 ? 0 : 1) : (rRoll < 0.25 ? 0 : (rRoll < 0.70 ? 1 : 2));

          if (!isAbyss) pushRootGrass(baseX, baseY, sc, side);

          const tr = {
            id: -1,
            side,
            depth: d,
            scale: sc,
            rank: i,
            isDeep,
            isAbyss,
            baseX, baseY, c1x, c1y, c2x, c2y, midX, midY, topX, topY,
            trunkH,
            trunkW,
            trunkRole,
            hasGroundRoot: true,
            limbs: [],
            backPuffs: [],
            frontPuffs: [],
            phase: sRand(0, 6.28),
          };

          if (isDeep) {
            // 深远/超远樱树：自然高低错落的内拱樱枝（避免对称钢丝拱门感，呈现真实绵延入雾的远樱隧道！）
            const deepLimbN = isAbyss ? 1 : 2;
            for (let lb = 0; lb < deepLimbN; lb++) {
              const sf = lb === deepLimbN - 1 ? sRand(0.84, 0.96) : sRand(0.64, 0.78);
              const sp = evalTrunk(tr, sf);
              const vpX = W * ROAD_SPEC.vpXFrac;
              // 不对称伸展距离，让左右远树花冠自然交错而非整齐拱架
              const toCenter = (vpX - sp.x) * sRand(0.42, 0.88) + sRand(-18, 18) * sz * Math.max(0.25, sc * 2);
              const ex = clamp(sp.x + toCenter, W * 0.34, W * 0.68);
              const ey = clamp(sp.y - trunkH * sRand(0.10, 0.28) + sRand(-14, 10) * sz, H * 0.28, H * 0.56);
              const mx = lerp(sp.x, ex, sRand(0.38, 0.60)) + sRand(-12, 12) * sz * sc;
              const my = lerp(sp.y, ey, sRand(0.35, 0.58)) - trunkH * sRand(0.04, 0.14);
              tr.limbs.push({
                sx: sp.x, sy: sp.y, mx, my, ex, ey,
                thick: clamp(trunkW * 0.56, 1.3, 4.4 * sz),
                phase: sRand(0, 6.28), isSub: false, isOuter: false, isWeep: false,
              });
            }
          } else {
            // 近/中景主树：完整 2–3 支高拱主枝 + 次级分叉 + 外侧托冠枝 + 生动垂樱枝
            const frac = clamp((0.86 - d) / 0.50, 0, 1);
            const inwardN = i === 0 ? 3 : 2;
            for (let lb = 0; lb < inwardN; lb++) {
              const isHighCrown = (lb === inwardN - 1);
              const sfBase = i === 0 ? 0.48 : 0.64;
              const sf = isHighCrown
                ? sRand(0.92, 0.99)
                : clamp(sfBase + (lb / Math.max(1, inwardN - 1)) * 0.28 + sRand(-0.03, 0.03), sfBase - 0.04, 0.88);
              const sp = evalTrunk(tr, sf);
              const reachX = (-side) * W * (lerp(i === 0 ? 0.34 : 0.24, 0.13, frac) + sRand(-0.02, 0.07)) * (isHighCrown ? 1.12 : 0.82);
              const riseY = isHighCrown
                ? -H * (lerp(0.22, 0.12, frac) + sRand(0.03, 0.10))
                : -H * (lerp(0.10, 0.04, frac) + sRand(-0.03, 0.09));
              const ex = side < 0
                ? clamp(sp.x + reachX, W * 0.14, W * (isHighCrown ? 0.64 : 0.58))
                : clamp(sp.x + reachX, W * (isHighCrown ? 0.36 : 0.42), W * 0.86);
              const ey = isHighCrown
                ? clamp(sp.y + riseY, H * 0.02, H * 0.19)
                : clamp(sp.y + riseY, H * 0.10, archCeilingY(ex, false, false) - 6 * sz);
              const archLift = -sRand(16, 40) * sz * sc;
              const mx = lerp(sp.x, ex, sRand(0.38, 0.56)) + (-side) * sRand(6, 20) * sz * sc;
              const my = lerp(sp.y, ey, sRand(0.34, 0.54)) + archLift;
              const lThick = clamp(trunkW * sRand(0.38, 0.52), 2.8, 9.6 * sz);
              const mainLimb = { sx: sp.x, sy: sp.y, mx, my, ex, ey, thick: lThick, phase: sRand(0, 6.28), isSub: false, isOuter: false, isWeep: false };
              tr.limbs.push(mainLimb);

              if (i <= 1 && lb < 2) {
                const bt = sRand(0.42, 0.68);
                const bp = evalLimb(mainLimb, bt);
                const bex = clamp(bp.x + (-side) * W * sRand(0.04, 0.10), W * 0.08, W * 0.92);
                const dropShift = (side === midProbeSide && lb === 0) ? sRand(0.04, 0.13) : sRand(-0.05, 0.07);
                const bey = clamp(bp.y + H * dropShift, H * 0.07, archCeilingY(bex, true, false));
                const bmx = (bp.x + bex) * 0.5 + sRand(-10, 10) * sz * sc;
                const bmy = (bp.y + bey) * 0.5 - sRand(4, 14) * sz * sc;
                tr.limbs.push({
                  sx: bp.x, sy: bp.y, mx: bmx, my: bmy, ex: bex, ey: bey,
                  thick: clamp(lThick * 0.54, 2.4, 4.8 * sz),
                  phase: sRand(0, 6.28), isSub: true, isOuter: false, isWeep: false,
                });
              }
            }

            if (i <= 1) {
              const osf = sRand(0.58, 0.82);
              const osp = evalTrunk(tr, osf);
              const oex = side < 0
                ? clamp(osp.x - W * sRand(0.09, 0.18), W * 0.02, W * 0.18)
                : clamp(osp.x + W * sRand(0.09, 0.18), W * 0.82, W * 0.98);
              const oey = clamp(osp.y - H * sRand(0.12, 0.24), H * 0.03, H * 0.28);
              const omx = lerp(osp.x, oex, 0.48) + side * sRand(4, 16) * sz * sc;
              const omy = lerp(osp.y, oey, 0.40) - sRand(14, 28) * sz * sc;
              tr.limbs.push({
                sx: osp.x, sy: osp.y, mx: omx, my: omy, ex: oex, ey: oey,
                thick: clamp(trunkW * sRand(0.36, 0.48), 2.8, 8.6 * sz),
                phase: sRand(0, 6.28), isSub: false, isOuter: true, isWeep: false,
              });
            }

            const wantsOuterWeep = (i === 0 && (sideDrop >= 0.54 || rng() < 0.45)) || (i === 1 && sideDrop >= 0.60 && rng() < 0.65);
            if (wantsOuterWeep) {
              const wsf = sRand(0.54, 0.76);
              const wsp = evalTrunk(tr, wsf);
              const wOutX = side < 0
                ? clamp(wsp.x - W * sRand(0.04, 0.13), W * 0.02, W * 0.24)
                : clamp(wsp.x + W * sRand(0.04, 0.13), W * 0.76, W * 0.98);
              const wDropY = clamp(H * (sideDrop - sRand(0.02, 0.08)), wsp.y + H * 0.08, Math.min(H * 0.69, baseY - 46 * sz * sc));
              if (wDropY > wsp.y + 24 * sz) {
                const wmx = lerp(wsp.x, wOutX, 0.58) + side * sRand(8, 26) * sz * sc;
                const wmy = wsp.y - sRand(8, 24) * sz * sc;
                tr.limbs.push({
                  sx: wsp.x, sy: wsp.y, mx: wmx, my: wmy, ex: wOutX, ey: wDropY,
                  thick: clamp(trunkW * sRand(0.28, 0.38), 2.5, 6.4 * sz),
                  phase: sRand(0, 6.28), isSub: false, isOuter: true, isWeep: true,
                });
              }
            }

            const wantsInnerWeep = (i <= 1) && ((side === midProbeSide && i === 1) || (curtainMode === 4 && rng() < 0.58) || (i === 0 && sideDrop >= 0.58 && rng() < 0.55));
            if (wantsInnerWeep && tr.limbs.length > 0) {
              const hostLimb = tr.limbs[0];
              const hostPt = evalLimb(hostLimb, sRand(0.26, 0.58));
              const iEx = side < 0
                ? clamp(hostPt.x + W * sRand(0.02, 0.09), W * 0.16, W * 0.39)
                : clamp(hostPt.x - W * sRand(0.02, 0.09), W * 0.61, W * 0.84);
              const targetInnerY = H * (i === 0 ? sRand(0.50, 0.64) : sRand(0.44, 0.57));
              const iEy = clamp(targetInnerY, hostPt.y + H * 0.07, Math.min(H * 0.64, baseY - 56 * sz * sc));
              if (iEy > hostPt.y + 22 * sz) {
                const imx = lerp(hostPt.x, iEx, 0.55) + (-side) * sRand(6, 18) * sz * sc;
                const imy = hostPt.y + (iEy - hostPt.y) * 0.25;
                tr.limbs.push({
                  sx: hostPt.x, sy: hostPt.y, mx: imx, my: imy, ex: iEx, ey: iEy,
                  thick: clamp(trunkW * sRand(0.24, 0.34), 2.4, 5.4 * sz),
                  phase: sRand(0, 6.28), isSub: true, isOuter: false, isWeep: true,
                });
              }
            }
          }

          this.trees.push(tr);
        }
      };

      buildSideTrees(-1);
      buildSideTrees(1);

      // 严格按远近排序并固化 treeId（最远树 id=0 先绘 -> 逐级穿越景深雾 -> 近树后绘！）
      this.trees.sort((a, b) => a.depth - b.depth);
      for (let ti = 0; ti < this.trees.length; ti++) {
        this.trees[ti].id = ti;
      }

      // 统一花簇挂载函数：强制绑定合法 treeId；近中树支撑满顶与参差垂帘，深远树沿透视逐级缩小构成深邃内拱！
      const addClusterToTree = (tr, cx, cy, tier, layer, anchorX, anchorY, isVeil, isWeepPuff, isTopDome) => {
        const sc = tr.scale;
        const dScale = isTopDome
          ? Math.max(0.96, 0.72 + 0.42 * sc)
          : (tr.isDeep ? lerp(0.28, 0.58, clamp((tr.depth - 0.07) / 0.27, 0, 1)) : (0.58 + 0.46 * sc));
        let rx, ry;
        if (tier === 3) {
          rx = sRand(158, 222) * sz * dScale * fullMul * lushness;
          ry = sRand(104, 148) * sz * dScale * fullMul * lushness;
        } else if (tier === 2) {
          rx = sRand(92, 132) * sz * dScale * fullMul * lushness * (isTopDome ? 1.16 : 1.0);
          ry = sRand(62, 92) * sz * dScale * fullMul * lushness * (isTopDome ? 1.12 : 1.0);
        } else if (tier === 1) {
          rx = sRand(44, 70) * sz * dScale * fullMul * lushness;
          ry = sRand(34, 54) * sz * dScale * fullMul * lushness;
        } else {
          rx = sRand(22, 38) * sz * dScale * fullMul;
          ry = sRand(18, 30) * sz * dScale * fullMul;
        }
        const clampedCx = clamp(cx, -W * 0.03, W * 1.03);
        let maxAllowedY;
        if (isTopDome) {
          maxAllowedY = H * 0.14;
        } else if (tr.isDeep) {
          // 深远树花冠严格按自身远景高度自然收低进内拱（保远端路肩和微灯清晰可辨！）
          maxAllowedY = Math.min(H * 0.585, tr.baseY - Math.max(18 * sz, tr.trunkH * 0.42));
        } else {
          const archMaxY = archCeilingY(clampedCx, tier <= 1, Boolean(isWeepPuff));
          const trunkClearY = isWeepPuff
            ? Math.min(H * 0.74, tr.baseY - Math.max(36 * sz * sc, tr.trunkH * 0.14))
            : (tr.baseY - Math.max(54 * sz * sc, tr.trunkH * 0.26));
          maxAllowedY = Math.max(H * 0.14, Math.min(archMaxY, trunkClearY) - ry * (isWeepPuff ? 0.05 : 0.12));
        }
        const clampedCy = clamp(cy, -H * 0.045, maxAllowedY);
        const puffLayer = layer === "front" ? "front" : "back";
        const puff = {
          treeId: tr.id,
          layer: puffLayer,
          anchorX: anchorX != null ? anchorX : clampedCx,
          anchorY: anchorY != null ? anchorY : clampedCy,
          cx: clampedCx,
          cy: clampedCy,
          rx,
          ry,
          tier,
          depth: clamp(tr.depth + (puffLayer === "front" ? 0.04 : -0.03) + sRand(-0.015, 0.015), 0.04, 0.99),
          isVeil: Boolean(isVeil),
          isWeep: Boolean(isWeepPuff),
          isTopDome: Boolean(isTopDome),
          isDeep: Boolean(tr.isDeep),
          toneBias: sRand(-0.08, 0.09) + (puffLayer === "front" ? 0.04 : -0.03),
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 900)),
        };
        this.puffs.push(puff);
        if (puffLayer === "front") tr.frontPuffs.push(puff);
        else tr.backPuffs.push(puff);
        return puff;
      };

      // 1. 远端高空连贯丰茂樱花穹顶底云（全 99 种子横向铺满顶部 y=0..0.18H，彻底杜绝顶部或中间空一块！）
      const bgTopXs = [0.03, 0.14, 0.26, 0.38, 0.50, 0.62, 0.74, 0.86, 0.97];
      for (let i = 0; i < bgTopXs.length; i++) {
        const bx = W * clamp(bgTopXs[i] + sRand(-0.025, 0.025), -0.02, 1.02);
        const by = H * sRand(0.01, 0.11);
        let ownerId = 0, bestDx = 1e9;
        for (let ti = 0; ti < this.trees.length; ti++) {
          const d = Math.abs(this.trees[ti].topX - bx);
          if (d < bestDx) { bestDx = d; ownerId = ti; }
        }
        this.bgPuffs.push({
          treeId: ownerId,
          layer: "back",
          cx: bx, cy: by,
          rx: sRand(124, 168) * sz * fullMul,
          ry: sRand(72, 108) * sz * fullMul,
          phase: sRand(0, 6.28),
          seed: Math.floor(sRand(1, 900)),
        });
      }

      // 1b. 全 99 种子恒定顶满的连绵樱花上穹带（11 段全宽丰茂交叠花云 + 实木高拱枝托举，确保 topGapSeeds === 0！）
      const topSlots = [0.02, 0.12, 0.22, 0.32, 0.42, 0.51, 0.60, 0.70, 0.80, 0.90, 0.98];
      // 从 11 个顶段里随机挑选 4 个升级为 tier 3 巨型雕塑云顶，其余为饱满交叠 tier 2 立体云顶
      const megaIdxPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      for (let i = megaIdxPool.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = megaIdxPool[i]; megaIdxPool[i] = megaIdxPool[j]; megaIdxPool[j] = tmp;
      }
      const megaSet = new Set(megaIdxPool.slice(0, 4));
      for (let k = 0; k < topSlots.length; k++) {
        const tcx = W * clamp(topSlots[k] + sRand(-0.018, 0.018), -0.01, 1.01);
        const tcy = H * sRand(-0.028, 0.056);
        const targetSide = tcx < W * 0.51 ? -1 : 1;

        // 挑选同侧最稳固的近/中景有根树作为母树（排除深远小树，保证顶穹云团饱满稳固！）
        let owner = null, bestScore = -1e9;
        for (let ti = 0; ti < this.trees.length; ti++) {
          const tr = this.trees[ti];
          if (tr.isDeep || tr.side !== targetSide) continue;
          const dx = Math.abs(tr.topX - tcx) / W;
          const scScore = tr.depth * 1.1 - dx * 1.25;
          if (scScore > bestScore) { bestScore = scScore; owner = tr; }
        }
        if (!owner) owner = this.trees[this.trees.length - 1];

        // 核验母树是否已有高枝探入该顶段，没有则从母树上干自然生长一支高拱托冠枝
        let minLimbD = 1e9, anchorX = owner.topX, anchorY = owner.topY;
        for (let li = 0; li < owner.limbs.length; li++) {
          const lb = owner.limbs[li];
          for (let s = 0; s <= 4; s++) {
            const p = evalLimb(lb, s / 4);
            const d = Math.hypot(p.x - tcx, p.y - (tcy + 46 * sz));
            if (d < minLimbD) { minLimbD = d; anchorX = p.x; anchorY = p.y; }
          }
        }
        if (minLimbD > 110 * sz) {
          const sp = evalTrunk(owner, sRand(0.76, 0.96));
          const limbEy = clamp(tcy + 44 * sz, H * 0.03, H * 0.18);
          const mx = lerp(sp.x, tcx, 0.48) + sRand(-16, 16) * sz * owner.scale;
          const my = lerp(sp.y, limbEy, 0.40) - sRand(12, 24) * sz * owner.scale;
          owner.limbs.push({
            sx: sp.x, sy: sp.y, mx, my, ex: tcx, ey: limbEy,
            thick: clamp(owner.trunkW * 0.36, 2.8, 8.0 * sz),
            phase: sRand(0, 6.28), isSub: false, isOuter: false, isWeep: false,
          });
          anchorX = tcx; anchorY = limbEy;
        }

        const isMega = megaSet.has(k);
        const topLayer = (k % 2 === 0) ? "back" : "front";
        addClusterToTree(owner, tcx, tcy, isMega ? 3 : 2, topLayer, anchorX, anchorY, false, false, true);
      }

      // 2. 为每一棵有根樱树打造「后层透光花云 (back) -> 落地曲干与拱/垂枝 -> 前层垂挂遮枝花团 (front)」三层立体层次！
      for (let ti = 0; ti < this.trees.length; ti++) {
        const tr = this.trees[ti];
        const sc = tr.scale;

        if (tr.isDeep) {
          // 深远景 & 超远景樱树：饱满柔和的远景樱花云团，让进入黑雾/晨雾前的每一排远树都顶着层次清晰的远樱花冠！
          const topP = evalTrunk(tr, 0.90);
          addClusterToTree(tr, topP.x + sRand(-10, 10) * sz, topP.y - 6 * sz, tr.isAbyss ? 1 : 2, "back", topP.x, topP.y, false, false, false);
          for (let li = 0; li < tr.limbs.length; li++) {
            const lb = tr.limbs[li];
            const midP = evalLimb(lb, 0.48);
            const tipP = evalLimb(lb, 0.94);
            addClusterToTree(tr, midP.x, midP.y - 3 * sz, tr.isAbyss ? 1 : 2, "back", midP.x, midP.y, false, false, false);
            addClusterToTree(tr, tipP.x, tipP.y + 2 * sz, tr.isAbyss ? 0 : 1, "front", tipP.x, tipP.y, false, false, false);
          }
          continue;
        }

        const topP = evalTrunk(tr, 0.93);
        addClusterToTree(tr, topP.x + sRand(-16, 16) * sz * sc, topP.y - sRand(4, 20) * sz * sc, tr.rank === 0 ? 2 : 1, "back", topP.x, topP.y, false, false, false);

        for (let li = 0; li < tr.limbs.length; li++) {
          const lb = tr.limbs[li];
          if (lb.isWeep) {
            // 生动垂樱枝：沿弯曲下垂枝条紧密串联 4 团连绵花瀑（饱满交叠不脱节，前后层交错透出幽暗垂枝！）
            const weepSteps = [0.22, 0.48, 0.74, 0.96];
            for (let wk = 0; wk < weepSteps.length; wk++) {
              const u = clamp(weepSteps[wk] + sRand(-0.04, 0.04), 0.18, 0.98);
              const pt = evalLimb(lb, u);
              const tier = wk === 0 ? (lb.isOuter ? 2 : 1) : (wk <= 2 ? 1 : (rng() < 0.55 ? 1 : 0));
              const wLayer = (wk === 1) ? "back" : "front";
              addClusterToTree(
                tr,
                pt.x + sRand(-10, 10) * sz * sc,
                pt.y + sRand(-2, 10) * sz * sc,
                tier,
                wLayer,
                pt.x,
                pt.y,
                false,
                true,
                false
              );
            }
            // 垂枝末梢紧贴缀一朵轻盈下探小花束，柔和收尾绝不脱离枝端！
            const tipP = evalLimb(lb, 1.0);
            addClusterToTree(
              tr,
              tipP.x + sRand(-10, 10) * sz * sc,
              tipP.y + sRand(4, 14) * sz * sc,
              0,
              "front",
              tipP.x,
              tipP.y,
              false,
              true,
              false
            );
          } else if (!lb.isSub) {
            // 常规主拱枝：后层背光花云 + 前层跨枝遮挡花云（保持清晰三层 3D 遮挡，远树也紧贴枝中前段！）
            const backUs = tr.rank === 0 ? [0.24, 0.72] : [0.36, 0.72];
            for (let bk = 0; bk < backUs.length; bk++) {
              const u = clamp(backUs[bk] + sRand(-0.06, 0.06), 0.18, 0.88);
              const pt = evalLimb(lb, u);
              const tier = (tr.rank === 0 && bk === 0) ? 2 : 1;
              addClusterToTree(
                tr,
                pt.x + sRand(-14, 14) * sz * sc,
                pt.y + sRand(-18, 8) * sz * sc,
                tier,
                "back",
                pt.x,
                pt.y,
                false,
                false,
                false
              );
            }

            const frontMidU = clamp(0.42 + sRand(-0.07, 0.08), 0.30, 0.56);
            const ptMid = evalLimb(lb, frontMidU);
            addClusterToTree(
              tr,
              ptMid.x + sRand(-10, 10) * sz * sc,
              ptMid.y + sRand(-4, 14) * sz * sc,
              (tr.rank === 0 && !lb.isOuter) ? (rng() < 0.52 ? 2 : 1) : 1,
              "front",
              ptMid.x,
              ptMid.y,
              false,
              false,
              false
            );
            const ptTip = evalLimb(lb, 0.96);
            addClusterToTree(
              tr,
              ptTip.x + sRand(-10, 10) * sz * sc,
              ptTip.y + sRand(-6, 12) * sz * sc,
              tr.rank <= 1 ? (rng() < 0.45 ? 2 : 1) : (rng() < 0.55 ? 1 : 0),
              "front",
              ptTip.x,
              ptTip.y,
              false,
              false,
              false
            );
          } else {
            // 次级细枝：前层花团裹住枝梢，杜绝光秃黑枝刺入空白天空
            addClusterToTree(
              tr,
              lb.ex + sRand(-6, 6) * sz * sc,
              lb.ey + sRand(-4, 8) * sz * sc,
              rng() < 0.55 ? 1 : 0,
              "front",
              lb.ex,
              lb.ey,
              false,
              false,
              false
            );
          }
        }

        // 树干中上段前层自然遮掩花团（保证落地树干下段清晰可见，上段半藏花后！）
        if (tr.trunkRole >= 1 || tr.rank === 0) {
          const vf = tr.rank === 0 ? sRand(0.70, 0.86) : sRand(0.60, 0.84);
          const vp = evalTrunk(tr, vf);
          addClusterToTree(
            tr,
            vp.x + (-tr.side) * sRand(-8, 16) * sz * sc,
            vp.y + sRand(-8, 10) * sz * sc,
            tr.trunkRole === 2 ? 2 : 1,
            "front",
            vp.x,
            vp.y,
            true,
            false,
            false
          );
        }
      }

      // 3. 沿近中景真实内拱枝梢错落垂挂 7 朵灵动垂花束，让拱廊下沿高低跌宕并承接下方路灯暖光！
      const tipCandidates = [];
      for (let ti = 0; ti < this.trees.length; ti++) {
        const tr = this.trees[ti];
        if (tr.isDeep) continue;
        for (let li = 0; li < tr.limbs.length; li++) {
          const lb = tr.limbs[li];
          if (!lb.isOuter) tipCandidates.push({ tr, lb });
        }
      }
      for (let i = tipCandidates.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = tipCandidates[i]; tipCandidates[i] = tipCandidates[j]; tipCandidates[j] = tmp;
      }
      const archRimN = Math.min(7, tipCandidates.length);
      for (let k = 0; k < archRimN; k++) {
        const { tr, lb } = tipCandidates[k];
        const pt = evalLimb(lb, sRand(0.70, 0.98));
        addClusterToTree(
          tr,
          pt.x + sRand(-16, 16) * sz * tr.scale,
          pt.y + sRand(8, 34) * sz * tr.scale,
          rng() < 0.35 ? 1 : 0,
          rng() < 0.65 ? "front" : "back",
          pt.x,
          pt.y,
          false,
          Boolean(lb.isWeep),
          false
        );
      }
    }

    // 生成一组沿固定道路左右路肩安全漫步的行人（groupSize: 1=独行者, 2=并肩双人同行）
    _makePedestrianGroup(groupSize, side, dir, depth, rngFn) {
      const rNext = rngFn || (() => Math.random());
      const rRange = (lo, hi) => lo + rNext() * (hi - lo);
      const groupId = this._nextPedGroupId++;
      // 真实悠闲漫步速度：约 43–58 秒缓缓走完整段樱花道纵深，严格保持车速的 1/7 – 1/10！
      const groupSpeed = rRange(0.0175, 0.0230);
      const baseShoulderFrac = groupSize === 2 ? rRange(0.875, 0.905) : rRange(0.875, 0.945);
      const basePhase = rRange(0, Math.PI * 2);
      const members = [];

      // 双人同行时随机决定：0 把伞(52%)、1 人撑伞(38%)、或各自撑伞(10%，自动略拉宽肩距不碰伞)
      const pairUmbRoll = rNext();
      const bothUmbrella = groupSize === 2 && pairUmbRoll >= 0.90;
      for (let k = 0; k < groupSize; k++) {
        let hasUmbrella = false;
        if (groupSize === 1) {
          hasUmbrella = rNext() < 0.34;
        } else {
          if (pairUmbRoll < 0.52) hasUmbrella = false;
          else if (pairUmbRoll < 0.90) hasUmbrella = (k === (pairUmbRoll < 0.71 ? 0 : 1));
          else hasUmbrella = true;
        }
        const heightMul = groupSize === 2
          ? (k === 0 ? rRange(0.99, 1.07) : rRange(0.90, 0.97))
          : rRange(0.92, 1.07);
        const coatStyle = Math.floor(rNext() * 3); // 0=长风衣/大衣, 1=中长外套, 2=围巾大衣
        const coatTone = Math.floor(rNext() * 3);
        const hasBag = !hasUmbrella ? (rNext() < 0.44) : (rNext() < 0.24);
        const partnerSlot = groupSize === 2 ? (k === 0 ? -1 : 1) : 0; // -1=靠内肩, +1=靠树列外肩
        const depthOffset = groupSize === 2 ? (k === 0 ? 0 : rRange(-0.014, 0.014)) : 0;
        members.push({
          id: `${groupId}_${k}`,
          groupId,
          groupSize,
          partnerSlot,
          bothUmbrella,
          side,
          dir, // +1=迎面走来(depth增), -1=背向走入隧道深处(depth减)
          depth: clamp(depth + depthOffset, 0.11, 1.02),
          speed: groupSpeed,
          shoulderFrac: baseShoulderFrac,
          stridePhase: basePhase + (k === 0 ? 0 : rRange(0.95, 2.15)),
          // 舒缓优雅的真实散步步频（~1.2–1.45 步/秒，绝不小碎步急行军！）
          strideFreq: rRange(3.75, 4.55) * (groupSpeed / 0.0202),
          baseH: 120,
          heightMul,
          coatStyle,
          coatTone: (coatTone + k) % 3,
          hasUmbrella,
          umbrellaTone: Math.floor(rNext() * 3),
          umbrellaSide: partnerSlot !== 0 ? partnerSlot : (rNext() < 0.5 ? -1 : 1),
          hasBag,
          bagSide: partnerSlot !== 0 ? partnerSlot : (rNext() < 0.5 ? -1 : 1),
          seed: Math.floor(rRange(1, 997)),
        });
      }
      return members;
    }

    // 随 99 号随机种子生成多样的初始樱道散步人群（独行 / 双人并肩 / 错落多组，1–4 人自然分布于左右路肩）
    _buildSeededPedestrians() {
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 317 + 89);
      const rRange = (lo, hi) => lo + rng() * (hi - lo);

      this.pedestrians = [];
      this._nextPedGroupId = sd * 100 + 1;

      // 多样化组合权重：确保 99 种子涵盖 1 人独行、2 人同行、2+1 错落、双独行、以及 4 人双组等自然街景！
      const roll = rng();
      let plan;
      if (roll < 0.20) {
        plan = [1];        // 1 位独行者
      } else if (roll < 0.48) {
        plan = [2];        // 1 组 2 人结伴同行
      } else if (roll < 0.76) {
        plan = [2, 1];     // 1 组 2 人同行 + 1 位独行者（3 人错落景深）
      } else if (roll < 0.90) {
        plan = [1, 1];     // 2 位分处左右/远近的独行者
      } else {
        plan = [2, 2];     // 2 组双人同行分处左右远近（4 人热闹花道）
      }

      const firstSide = rng() < 0.5 ? -1 : 1;
      const usedSlots = [];
      for (let gi = 0; gi < plan.length; gi++) {
        const gSize = plan[gi];
        const side = (gi % 2 === 0) ? firstSide : -firstSide;
        const dir = rng() < 0.52 ? -1 : 1; // 略偏背影走向深邃樱道，也有迎面漫步者
        // 错开景深，保证近中景必有清晰可读的散步剪影，且不与同侧人群重叠
        let d;
        if (gi === 0) {
          d = rRange(0.62, 0.84);
        } else {
          d = rRange(0.38, 0.66);
          for (let tries = 0; tries < 6; tries++) {
            const conflict = usedSlots.some((u) => u.side === side && Math.abs(u.d - d) < 0.20);
            if (!conflict) break;
            d = rRange(0.34, 0.85);
          }
        }
        usedSlots.push({ side, d });
        const grp = this._makePedestrianGroup(gSize, side, dir, d, rng);
        for (let m = 0; m < grp.length; m++) this.pedestrians.push(grp[m]);
      }
      this.pedSpawnTimer = rRange(6.5, 11.5);
    }

    // 生成一辆在固定双车道穿梭的车辆（dir: +1 = 右道迎面开来亮暖白大灯, -1 = 左道驶入隧道亮红尾灯）
    _spawnCar(initialDepth, forcedDir) {
      const dir = forcedDir != null ? forcedDir : (Math.random() < 0.52 ? 1 : -1);
      const isBoxy = Math.random() < 0.45; // 经典日式小货车/厢式车（呼应参考图）或流线轿车轮廓
      const d = initialDepth != null ? initialDepth : (dir > 0 ? 0.03 : 0.98);
      return {
        dir,          // +1 = 右道迎面驶近 (d: 0->1.16), -1 = 左道驶远入隧道 (d: 1.08->0)
        depth: d,
        speed: rand(0.155, 0.195), // 舒适自然的都市樱花道巡航车速（约 5.5–7s 穿过纵深，达到行人步速 7–10 倍！）
        isBoxy,
        laneBias: rand(-0.04, 0.04),
        seed: Math.floor(Math.random() * 997),
      };
    }

    // 按真实树层（0=远景雾树层 / 1=中景树廊层 / 2=近景英雄树层）各自生发纯净细腻的 ASCII 飘樱花瓣！
    _makePetal(initial, burstOrigin) {
      const W = this.width, H = this.height;
      // 自然的远/中/近景深比例：34% 远树层、40% 中树层、26% 近树层（绝不全部糊在眼前！）
      const rDepth = Math.random();
      const depth = burstOrigin
        ? (rDepth < 0.55 ? 1 : 2)
        : (rDepth < 0.34 ? 0 : (rDepth < 0.74 ? 1 : 2));

      // 从对应景深层的真实樱花树花云中生发花瓣，让每一层树都各自向外飘落樱花！
      const pickLayerPuff = () => {
        if (!this.puffs.length) return null;
        let pool = null;
        if (depth === 0) pool = this._puffsFar;
        else if (depth === 1) pool = this._puffsMid;
        else pool = this._puffsNear;
        if (!pool || !pool.length) pool = this.puffs;
        return pool[Math.floor(Math.random() * pool.length)];
      };

      let x, y;
      if (burstOrigin) {
        x = burstOrigin.x + rand(-130, 130);
        y = burstOrigin.y + rand(-70, 60);
      } else if (initial) {
        if (depth === 0) {
          // 远层花瓣集中于深远隧道拱廊视野内飘落
          x = rand(W * 0.24, W * 0.78);
          y = rand(H * 0.14, H * 0.72);
        } else if (depth === 1) {
          x = rand(W * 0.06, W * 0.94);
          y = rand(H * 0.04, H * 0.90);
        } else {
          x = rand(-10, W + 10);
          y = rand(-10, H * 0.96);
        }
      } else {
        const pf = pickLayerPuff();
        if (pf && Math.random() < 0.86) {
          x = pf.cx + rand(-pf.rx * 0.85, pf.rx * 0.85);
          y = pf.cy + rand(-pf.ry * 0.35, pf.ry * 0.72);
        } else if (depth === 0) {
          x = rand(W * 0.28, W * 0.74);
          y = rand(H * 0.14, H * 0.38);
        } else {
          x = rand(-20, W + 20);
          y = rand(-18, H * 0.26);
        }
      }
      const spMul = depth === 0 ? 0.44 : (depth === 1 ? 0.84 : 1.18);
      return {
        x, y, depth,
        vx: rand(14, 38) * spMul,
        vy: rand(18, 38) * spMul,
        phase: rand(0, 6.28),
        freq: rand(1.4, 2.7),
        swayAmp: rand(14, 32) * spMul,
        cIdx: Math.floor(Math.random() * 3),
        seed: Math.floor(Math.random() * 997),
      };
    }

    _refreshPetalPools() {
      this._puffsFar = [];
      this._puffsMid = [];
      this._puffsNear = [];
      for (let i = 0; i < this.puffs.length; i++) {
        const pf = this.puffs[i];
        if (pf.isDeep || pf.depth < 0.34) this._puffsFar.push(pf);
        else if (pf.depth < 0.70) this._puffsMid.push(pf);
        else this._puffsNear.push(pf);
      }
    }

    _syncPetals() {
      const areaMul = clamp(Math.sqrt((this.width * this.height) / (1280 * 720)), 0.85, 1.48);
      const target = clamp(Math.round(this.opts.petalCount * areaMul), 40, 480);
      while (this.petals.length < target) this.petals.push(this._makePetal(true));
      if (this.petals.length > target) this.petals.length = target;
    }

    _initWorld() {
      this._buildFixedPoles();
      this._buildSeededSakura();
      this._refreshPetalPools();
      this._buildSeededPedestrians();
      // 开场即在右道中近景放 1 辆迎面徐徐驶来的车辆（与远端路肩行人错开构图视线），随后时不时 1–2 辆在两车道来回穿梭！
      this.cars = [this._spawnCar(0.72, 1)];
      this.carSpawnTimer = rand(3.2, 6.0);
      this.petals = [];
      this._syncPetals();
      this._invalidateAllCaches();
    }

    _windAt(x, y) {
      const ws = this.opts.windStrength;
      const k = 1280 / Math.max(900, this.width);
      const w1 = Math.sin(this.time * 0.60 - x * 0.0025 * k + y * 0.0012);
      const w2 = Math.sin(this.time * 1.24 - x * 0.0050 * k + 1.5) * 0.40;
      let wx = (0.42 + 0.42 * w1 + w2) * ws * 42;
      let wy = Math.cos(this.time * 0.76 - x * 0.0036 * k) * 8 * ws;
      if (this.opts.pointer && this.pointer.active) {
        const dx = x - this.pointer.x, dy = y - this.pointer.y, d = Math.hypot(dx, dy);
        if (d < 210) {
          const f = 1 - d / 210;
          wx += this.pointer.vx * 0.30 * f + dy * 0.20 * f;
          wy += this.pointer.vy * 0.30 * f - dx * 0.20 * f;
        }
      }
      return { wx, wy };
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height;

      // 1. 固定双车道车辆来回穿梭调度（自然间隔，场上保持 0–2 辆，绝不拥堵、绝不同道相撞！）
      for (let i = this.cars.length - 1; i >= 0; i--) {
        const car = this.cars[i];
        // 透视速度随深度微调：远处慢、近处略快更真实
        const perspSpd = car.speed * (0.45 + 0.85 * Math.pow(clamp(car.depth, 0, 1), 0.75));
        car.depth += car.dir * perspSpd * dt;
        if ((car.dir > 0 && car.depth > 1.20) || (car.dir < 0 && car.depth < 0.015)) {
          this.cars.splice(i, 1);
        }
      }
      this.carSpawnTimer -= dt;
      if (this.carSpawnTimer <= 0 && this.cars.length < 2) {
        // 优先挑选当前没车的那一条车道发车，实现左右两道自然交替来回穿梭！
        const hasRight = this.cars.some((c) => c.dir > 0);
        const hasLeft = this.cars.some((c) => c.dir < 0);
        let nextDir = Math.random() < 0.5 ? 1 : -1;
        if (hasRight && !hasLeft) nextDir = -1;
        else if (hasLeft && !hasRight) nextDir = 1;
        if ((nextDir > 0 && !hasRight) || (nextDir < 0 && !hasLeft)) {
          this.cars.push(this._spawnCar(null, nextDir));
        }
        this.carSpawnTimer = rand(4.2, 8.8);
      }

      // 2. 两侧樱花路肩散步行人动态推进与自然交替进出（1–4 人随机独行/双人同行，绝不踏入车行道！）
      for (let i = this.pedestrians.length - 1; i >= 0; i--) {
        const ped = this.pedestrians[i];
        const perspWalk = ped.speed * (0.42 + 0.82 * Math.pow(clamp(ped.depth, 0, 1), 0.72));
        ped.depth += ped.dir * perspWalk * dt;
        ped.stridePhase += dt * ped.strideFreq;
        if ((ped.dir > 0 && ped.depth > 1.09) || (ped.dir < 0 && ped.depth < 0.10)) {
          this.pedestrians.splice(i, 1);
        }
      }
      this.pedSpawnTimer -= dt;
      if (this.pedSpawnTimer <= 0 && this.pedestrians.length < 4) {
        const canPair = this.pedestrians.length <= 2;
        const gSize = (canPair && Math.random() < 0.48) ? 2 : 1;
        const leftN = this.pedestrians.filter((p) => p.side < 0).length;
        const rightN = this.pedestrians.length - leftN;
        const side = leftN < rightN ? -1 : (rightN < leftN ? 1 : (Math.random() < 0.5 ? -1 : 1));
        const dir = Math.random() < 0.52 ? -1 : 1;
        const entryD = dir > 0 ? 0.12 : 0.99;
        const blocked = this.pedestrians.some((p) => p.side === side && Math.abs(p.depth - entryD) < 0.16);
        if (!blocked) {
          const grp = this._makePedestrianGroup(gSize, side, dir, entryD);
          for (let m = 0; m < grp.length; m++) this.pedestrians.push(grp[m]);
        }
        this.pedSpawnTimer = this.pedestrians.length === 0 ? rand(1.6, 3.2) : rand(7.5, 13.5);
      }

      // 3. 三层树各自生发飘落的纯 ASCII 樱花瓣（远慢中匀近轻快，严格透视视差！）
      for (let i = 0; i < this.petals.length; i++) {
        const pt = this.petals[i];
        const w = this._windAt(pt.x, pt.y);
        const spMul = pt.depth === 0 ? 0.44 : (pt.depth === 1 ? 0.84 : 1.18);
        pt.phase += dt * pt.freq * 2.0;
        const tVx = (w.wx * 0.88 + Math.cos(pt.phase) * pt.swayAmp) * spMul;
        const tVy = (22 + Math.sin(pt.phase * 1.15) * 14 + w.wy * 0.65) * spMul;
        pt.vx += (tVx - pt.vx) * Math.min(1, dt * 2.0);
        pt.vy += (tVy - pt.vy) * Math.min(1, dt * 2.0);
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        const maxY = pt.depth === 0 ? H * 0.76 : (pt.depth === 1 ? H * 0.96 : H + 30);
        if (pt.y > maxY || pt.x > W + 70 || pt.x < -70) {
          Object.assign(pt, this._makePetal(false));
        }
      }
      this.pointer.vx *= Math.exp(-dt * 5.8); this.pointer.vy *= Math.exp(-dt * 5.8);
    }

    _pickAccentIdx(col, r, seedTag, tick, probScale) {
      if (probScale <= 0.001) return -1;
      const roll = hash3(col * 3 + 7, r * 5 + 11, seedTag * 31 + tick);
      const s = clamp(probScale, 0, 3.2);
      if (roll < 0.018 * s) return 0;
      if (roll < 0.050 * s) return 1;
      if (roll < 0.086 * s) return 2;
      if (roll < 0.116 * s) return 3;
      if (roll < 0.150 * s) return 4;
      return -1;
    }

    _pickAccentColor(col, r, seedTag, tick, probScale) {
      const idx = this._pickAccentIdx(col, r, seedTag, tick, probScale);
      return idx >= 0 ? this.theme.accents[idx] : null;
    }

    // 1. 绘制固定不变的宽近景双车道柏油路（丝滑多阶羽化过渡带融入干净虚空 + 透视中心虚线 + 路灯呼吸光池 & 车灯投影！）
    _drawFixedRoad(ctx, skipCars) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const t = this._isBakingBackdrop ? 0 : this.time;
      const sz = clamp(H / 720, 0.78, 1.65);
      const horY = H * ROAD_SPEC.horizonFrac;
      const voidRgb = th.voidRgb || [20, 16, 24];
      const farFogRgb = th.farFogRgb || voidRgb;
      const lampRoadRgb = th.lampRoadRgb || [255, 210, 142];
      const lampStates = this._lampStates || [];

      // (a) 丝滑多阶柔羽化底层路面带（向超深远消失点修长延伸，并平滑融进晨雾或暗夜黑雾！）
      const stripStep = 2;
      ctx.save();
      for (let py = Math.floor(horY); py < H + stripStep; py += stripStep) {
        const slice = this._roadAtY(py + stripStep * 0.5);
        if (!slice) continue;
        const { persp, leftX, rightX, roadW } = slice;
        const farFade = smoothstep(0.002, 0.085, persp);
        if (farFade <= 0.004) continue;
        const roadFog = clamp(1 - smoothstep(0.004, 0.24, persp), 0, 0.92);
        const midX = (leftX + rightX) * 0.5;
        const halfW = roadW * 0.5;
        const featherOut = lerp(18, 186, Math.pow(persp, 0.68)) * sz;
        const totalHalf = halfW + featherOut;
        const xMin = midX - totalHalf;
        const xMax = midX + totalHalf;
        const coreEdgeFrac = clamp((halfW * 0.66) / totalHalf, 0.10, 0.40);
        const midEdgeFrac = clamp((halfW * 0.94) / totalHalf, coreEdgeFrac + 0.04, 0.45);
        const outerEdgeFrac = clamp((halfW + featherOut * 0.46) / totalHalf, midEdgeFrac + 0.02, 0.485);

        const rawRoadRgb = mixRgb(th.roadFar, th.roadNear, persp);
        const baseRgb = mixRgb(rawRoadRgb, farFogRgb, roadFog * (th.farVoidDark ? 0.92 : 0.72));
        const midRgb = mixRgb(baseRgb, voidRgb, th.isBacklit ? 0.30 : 0.18);
        const edgeRgb = mixRgb(baseRgb, voidRgb, th.isBacklit ? 0.62 : 0.42);
        const rg = ctx.createLinearGradient(xMin, py, xMax, py);
        const pOut = clamp(0.5 - outerEdgeFrac, 0.02, 0.44);
        const pMid = clamp(0.5 - midEdgeFrac, pOut + 0.02, 0.46);
        const pCore = clamp(0.5 - coreEdgeFrac, pMid + 0.02, 0.485);
        rg.addColorStop(0.0, `rgba(${edgeRgb[0]},${edgeRgb[1]},${edgeRgb[2]},0)`);
        rg.addColorStop(pOut, `rgba(${edgeRgb[0]},${edgeRgb[1]},${edgeRgb[2]},${(0.08 * farFade).toFixed(3)})`);
        rg.addColorStop(pMid, `rgba(${midRgb[0]},${midRgb[1]},${midRgb[2]},${(0.36 * farFade).toFixed(3)})`);
        rg.addColorStop(pCore, `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},${(0.84 * farFade).toFixed(3)})`);
        rg.addColorStop(0.50, `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},${(0.92 * farFade).toFixed(3)})`);
        rg.addColorStop(1 - pCore, `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},${(0.84 * farFade).toFixed(3)})`);
        rg.addColorStop(1 - pMid, `rgba(${midRgb[0]},${midRgb[1]},${midRgb[2]},${(0.36 * farFade).toFixed(3)})`);
        rg.addColorStop(1 - pOut, `rgba(${edgeRgb[0]},${edgeRgb[1]},${edgeRgb[2]},${(0.08 * farFade).toFixed(3)})`);
        rg.addColorStop(1.0, `rgba(${edgeRgb[0]},${edgeRgb[1]},${edgeRgb[2]},0)`);
        ctx.fillStyle = rg;
        ctx.fillRect(Math.max(0, xMin), py, Math.min(W, xMax) - Math.max(0, xMin), stripStep + 1);
      }
      ctx.restore();

      // (a2) 超深远精细透视中线虚线微段（在粗 ASCII 网格难以分辨的极深远段，平滑绘出逐级变密变细的绵延车道标线！）
      ctx.save();
      for (let py = Math.floor(horY + 3); py < Math.floor(horY + (H - horY) * 0.26); py += 2) {
        const slice = this._roadAtY(py);
        if (!slice) continue;
        const { persp, centerX } = slice;
        const dashFade = smoothstep(0.008, 0.12, persp) * (1 - smoothstep(0.16, 0.26, persp));
        if (dashFade <= 0.02) continue;
        const zWorld = 1.0 / (persp + 0.036);
        const dashPhase = (zWorld * 1.15) % 1.0;
        if (dashPhase < 0.54) {
          const wDash = lerp(1.4, 4.4, clamp(persp / 0.24, 0, 1));
          ctx.globalAlpha = dashFade * (th.farVoidDark ? 0.62 : 0.72);
          ctx.fillStyle = th.centerLine;
          ctx.fillRect(centerX - wDash * 0.5, py, wDash, 2);
        }
      }
      ctx.restore();

      // (b) ASCII 活码柏油路面 + 宽柔多阶羽化边缘过渡带（@8XS% -> : ; -> . ' , 逐格融入干净虚空！）
      const rStart = Math.max(0, Math.floor(horY / ch));
      const HEAVY_FEATHER = "@8XS%";
      const MID_FEATHER = ":;~-";
      const SOFT_FEATHER = ".,'`";

      for (let r = rStart; r < this.rows; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const slice = this._roadAtY(cy0);
        if (!slice) continue;
        const { persp, leftX, rightX, centerX, roadW } = slice;
        const horFade = smoothstep(0.006, 0.14, persp);
        if (horFade <= 0.01) continue;
        const roadFog = clamp(1 - smoothstep(0.008, 0.24, persp), 0, 0.90);

        const midX = (leftX + rightX) * 0.5;
        const halfW = roadW * 0.5;
        const innerCoreHalf = halfW * 0.72;
        const featherSpan = Math.max(cw * 4.2, halfW * 0.30 + lerp(22, 152, Math.pow(persp, 0.72)) * sz);
        const lineHalfW = Math.max(1.5, lerp(1.6, 9.2, Math.pow(persp, 0.72)));
        // 真实超长透视双车道虚线周期（近段长宽、远段密细，拉出绵延数百米的公路纵深感！）
        const zWorld = 1.0 / (persp + 0.036);
        const dashPhase = (zWorld * 1.15) % 1.0;
        const isDashOn = dashPhase < 0.54;

        const maxDist = innerCoreHalf + featherSpan * 1.12;
        const cStart = Math.max(0, Math.floor((midX - maxDist) / cw));
        const cEnd = Math.min(this.cols - 1, Math.ceil((midX + maxDist) / cw));

        for (let col = cStart; col <= cEnd; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const sideSign = cx0 < midX ? -1 : 1;
          const absDx = Math.abs(cx0 - midX);
          const orgWave = (Math.sin(cy0 * 0.024 + sideSign * 1.9) * 0.14 + Math.cos(cy0 * 0.052 + t * 0.45 + sideSign) * 0.06) * featherSpan * 0.45;
          const uEdge = (absDx - innerCoreHalf + orgWave) / featherSpan;
          if (uEdge > 1.08) continue;

          const hv = hash3(col, r, 503);
          const tk = Math.floor(t * 1.15 + hv * 7);
          const hc = Math.floor(hash3(col, r, tk * 13 + 5) * 256);
          const orgF = hash3(col + 19, r + 37, 577) * 0.58 + hash3(col * 3 + 5, r * 7 + 11, tk * 7 + 3) * 0.42;

          let roadRgb = mixRgb(mixRgb(th.roadFar, th.roadNear, persp), farFogRgb, roadFog * (th.farVoidDark ? 0.90 : 0.65));
          let lampLit = 0;
          let bestLampIdx = -1, bestLampAdd = 0;
          for (let li = 0; li < lampStates.length; li++) {
            const ls = lampStates[li];
            const pl = ls.pole;
            const dxL = (cx0 - pl.roadSpotX) / pl.roadGlowRx;
            const dyL = (cy0 - pl.roadSpotY) / pl.roadGlowRy;
            const d2 = dxL * dxL + dyL * dyL;
            if (d2 < 1.0) {
              const fall = 1 - d2;
              const add = fall * fall * ls.power * ls.depthVis * (th.isBacklit ? 0.36 : 0.74);
              lampLit = Math.min(1.0, lampLit + add);
              if (add > bestLampAdd) { bestLampAdd = add; bestLampIdx = li; }
            }
          }
          if (lampLit > 0.01) {
            roadRgb = mixRgb(roadRgb, lampRoadRgb, clamp(lampLit, 0, 0.76));
          }

          if (!skipCars) {
            for (let ci = 0; ci < this.cars.length; ci++) {
              const car = this.cars[ci];
              const cs = this._roadSlice(car.depth);
              const laneX = car.dir > 0
                ? lerp(cs.centerX, cs.rightX, 0.54 + car.laneBias)
                : lerp(cs.leftX, cs.centerX, 0.46 + car.laneBias);
              const dyLight = cy0 - cs.y;
              if (dyLight > -10 && dyLight < 150 * cs.scale) {
                const spreadX = (car.dir > 0 ? 92 : 62) * cs.scale;
                const dxC = Math.abs(cx0 - laneX);
                if (dxC < spreadX) {
                  const fall = (1 - dxC / spreadX) * (1 - clamp(dyLight / (150 * cs.scale), 0, 1));
                  const litCol = car.dir > 0 ? th.headlightRGB : th.taillightRGB;
                  roadRgb = mixRgb(roadRgb, litCol, fall * fall * (th.isBacklit ? 0.34 : 0.66));
                }
              }
            }
          }

          // 暖橘色双车道中心透视虚线（精准居中对齐 centerX，近大远小纵深感拉满，零阶梯错位！）
          if (uEdge <= 0 && Math.abs(cx0 - centerX) <= lineHalfW && isDashOn) {
            ctx.globalAlpha = clamp((0.64 + 0.32 * persp) * horFade, 0.30, 0.96);
            ctx.fillStyle = th.centerLine;
            ctx.fillRect(centerX - lineHalfW * 0.72, y0 - 0.25, lineHalfW * 1.44, ch + 0.5);
            ctx.fillStyle = "#FFEAD8";
            ctx.globalAlpha = (0.68 + 0.16 * lampLit) * horFade;
            ctx.fillText(persp > 0.42 ? "/" : ":", centerX, cy0 + 1);
            continue;
          }

          // 阶梯 0：核心宽阔柏油路面
          if (uEdge <= 0) {
            const bgAlpha = (0.86 + 0.08 * persp) * horFade;
            const rgbStr = `rgb(${roadRgb[0]},${roadRgb[1]},${roadRgb[2]})`;
            ctx.globalAlpha = bgAlpha;
            ctx.fillStyle = rgbStr;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            if (lampLit > 0.16 && hv < 0.62) {
              ctx.fillStyle = th.lampCoreHex || "#FFF4D8";
              ctx.globalAlpha = clamp((0.20 + lampLit * 0.56) * horFade, 0.08, 0.72);
              ctx.fillText(lampLit > 0.42 ? (hc % 2 ? ":" : "*") : (hc % 2 ? "." : ":"), cx0, cy0 + 1);
              if (this._isBakingBackdrop && bestLampIdx >= 0 && hash3(col, r, 941) < 0.32) {
                this._roadShimmerCells.push({
                  x0, y0, cx0, cy0, col, r,
                  rgbStr, bgAlpha, lampLit, horFade,
                  lampIdx: bestLampIdx, phase: hv * 7,
                });
              }
            } else if (hv < 0.36) {
              ctx.fillStyle = th.roadGlyph;
              ctx.globalAlpha = (0.32 + 0.16 * persp) * horFade;
              ctx.fillText(hv < 0.16 ? "-" : ".", cx0, cy0 + 1);
            }
            continue;
          }

          // 阶梯 1（0 < uEdge <= 0.34）：柔肩暗影渐隐 + 活码重符（@8XS% 仅在内缘轻点，快速平滑羽化！）
          if (uEdge <= 0.34) {
            const f1 = uEdge / 0.34;
            const softRgb = mixRgb(roadRgb, voidRgb, f1 * (th.isBacklit ? 0.56 : 0.38));
            if (orgF > f1 * 0.68) {
              ctx.globalAlpha = clamp((1 - f1) * (1 - f1) * 0.48 * horFade, 0.04, 0.50);
              ctx.fillStyle = `rgb(${softRgb[0]},${softRgb[1]},${softRgb[2]})`;
              ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            }
            if (orgF > f1 * 0.28) {
              ctx.globalAlpha = clamp((0.68 - f1 * 0.24) * horFade, 0.18, 0.70);
              ctx.fillStyle = lampLit > 0.16 ? th.lampCoreHex : th.curbTop;
              const glyph = f1 < 0.40
                ? HEAVY_FEATHER[hc % HEAVY_FEATHER.length]
                : MID_FEATHER[hc % MID_FEATHER.length];
              ctx.fillText(glyph, cx0, cy0 + 1);
            }
            continue;
          }

          // 阶梯 2（0.34 < uEdge <= 0.72）：无框轻柔活码散落带（: ; ~ -，绝不画实心方块，丝滑过渡！）
          if (uEdge <= 0.72) {
            const f2 = (uEdge - 0.34) / 0.38;
            if (orgF > 0.14 + f2 * 0.56) {
              const gRgb = mixRgb(roadRgb, voidRgb, 0.26 + f2 * 0.40);
              ctx.globalAlpha = clamp((0.58 - f2 * 0.32) * horFade, 0.10, 0.58);
              ctx.fillStyle = lampLit > 0.14
                ? `rgba(${lampRoadRgb[0]},${lampRoadRgb[1]},${lampRoadRgb[2]},0.88)`
                : (th.isBacklit ? `rgb(${gRgb[0]},${gRgb[1]},${gRgb[2]})` : th.roadGlyph);
              ctx.fillText(MID_FEATHER[hc % MID_FEATHER.length], cx0, cy0 + 1);
            }
            continue;
          }

          // 阶梯 3（0.72 < uEdge <= 1.08）：微尘羽化渐隐带（. ' , ` 逐格轻盈呼吸消融进干净虚空！）
          const f3 = (uEdge - 0.72) / 0.36;
          if (orgF > 0.50 + f3 * 0.36) {
            ctx.globalAlpha = clamp((0.34 - f3 * 0.26) * horFade, 0.04, 0.34);
            ctx.fillStyle = lampLit > 0.12
              ? `rgba(${lampRoadRgb[0]},${lampRoadRgb[1]},${lampRoadRgb[2]},0.78)`
              : th.roadGlyph;
            ctx.fillText(SOFT_FEATHER[hc % SOFT_FEATHER.length], cx0, cy0 + 1);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // 1b. 路树接缝处柔白逆光炫光 + 树脚极柔化深暗幽影衔接（无硬锯齿绿块，保持路外虚空干净！）
    _drawRoadsideSeam(ctx) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const t = this._isBakingBackdrop ? 0 : this.time;
      const horY = H * ROAD_SPEC.horizonFrac;
      const sz = clamp(H / 720, 0.78, 1.65);

      // (a) 白日背光主题在消失点叠柔白晨雾逆光晕；夜色主题（farVoidDark）绝不画发白光球，保持尽头深沉暗夜黑雾！
      if (th.seamGlareA > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const horSl = this._roadSlice(0);
        const vpX = (horSl.leftX + horSl.rightX) * 0.5;
        const mainR = Math.min(W, H) * (th.farVoidDark ? 0.16 : 0.25);
        const gMain = ctx.createRadialGradient(vpX, horY, 6, vpX, horY, mainR);
        gMain.addColorStop(0, `rgba(${th.seamGlareRGB},${(th.seamGlareA * 1.10).toFixed(3)})`);
        gMain.addColorStop(0.45, `rgba(${th.seamGlareRGB},${(th.seamGlareA * 0.40).toFixed(3)})`);
        gMain.addColorStop(1, `rgba(${th.seamGlareRGB},0)`);
        ctx.fillStyle = gMain;
        ctx.beginPath(); ctx.arc(vpX, horY, mainR, 0, Math.PI * 2); ctx.fill();

        if (!th.farVoidDark) {
          for (let ti = 0; ti < this.trees.length; ti++) {
            const tr = this.trees[ti];
            if (tr.isDeep) continue;
            const rG = (60 + 58 * tr.depth) * sz;
            const aG = th.seamGlareA * (0.44 + 0.28 * (1 - tr.depth * 0.35));
            const gx = tr.baseX - tr.side * 6;
            const gy = tr.baseY - 12;
            const lg = ctx.createRadialGradient(gx, gy, 4, gx, gy, rG);
            lg.addColorStop(0, `rgba(${th.seamGlareRGB},${aG.toFixed(3)})`);
            lg.addColorStop(0.48, `rgba(${th.seamGlareRGB},${(aG * 0.32).toFixed(3)})`);
            lg.addColorStop(1, `rgba(${th.seamGlareRGB},0)`);
            ctx.fillStyle = lg;
            ctx.beginPath(); ctx.arc(gx, gy, rG, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }

      // (b) 所有有根树干落脚处柔暗接地幽影（每棵树干皆扎实扎根于路肩，杜绝悬空感！）
      ctx.save();
      for (let ti = 0; ti < this.trees.length; ti++) {
        const tr = this.trees[ti];
        const rx = (28 + 38 * tr.depth) * sz;
        const ry = (9 + 12 * tr.depth) * sz;
        const sg = ctx.createRadialGradient(tr.baseX, tr.baseY, 2, tr.baseX, tr.baseY, rx);
        sg.addColorStop(0, th.isBacklit ? "rgba(28,20,24,0.34)" : "rgba(6,4,10,0.52)");
        sg.addColorStop(0.55, th.isBacklit ? "rgba(28,20,24,0.12)" : "rgba(6,4,10,0.20)");
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save();
        ctx.translate(tr.baseX, tr.baseY);
        ctx.scale(1, ry / Math.max(1, rx));
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // (c) 仅紧贴树根的极柔和无硬块羽化微草丝（不再在路边划锯齿方块！）
      if (!this.grassTufts.length) return;
      ctx.save();
      const windX = this._windAt(W * 0.5, H * 0.82).wx * 0.12;
      const minRow = Math.max(0, Math.floor((horY - H * 0.06) / ch));
      for (let r = minRow; r < this.rows; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = 0; col < this.cols; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          let bestG = 1e9, bestScale = 0.5, isTip = false;
          for (let gi = 0; gi < this.grassTufts.length; gi++) {
            const gt = this.grassTufts[gi];
            const dxRaw = cx0 - gt.x;
            if (Math.abs(dxRaw) > gt.w * 1.35) continue;
            const dyRaw = gt.y - cy0;
            if (dyRaw < -gt.h * 0.30 || dyRaw > gt.h * 1.25) continue;
            const sway = Math.sin(t * 1.5 + gt.phase) * 3.0 + windX * clamp(dyRaw / Math.max(1, gt.h), 0, 1);
            const nx = (dxRaw - sway) / gt.w;
            const ny = dyRaw / gt.h;
            const taper = lerp(1.0, 0.35, clamp(ny, 0, 1));
            const d = Math.hypot(nx / taper, (ny - 0.36) / 0.68);
            if (d < bestG) { bestG = d; bestScale = gt.scale; isTip = ny > 0.54; }
          }
          if (bestG > 1.22) continue;
          const hv = hash3(col, r, 733);
          const tk = Math.floor(t * 1.4 + hv * 7);
          const hc = Math.floor(hash3(col, r, tk * 11 + 3) * 256);
          if (bestG <= 0.44) {
            // 仅最靠近树脚中心给极柔半透底影，绝不出现突兀黑绿砖块
            ctx.globalAlpha = clamp((0.36 + 0.16 * bestScale) * (1 - bestG / 0.52), 0.10, 0.46);
            ctx.fillStyle = th.grassCells[1];
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            ctx.fillStyle = th.grassGlyph;
            ctx.globalAlpha = 0.52;
            ctx.fillText(hc % 2 ? ";" : ":", cx0, cy0 + 1);
          } else {
            const u = (bestG - 0.44) / 0.78;
            if (hv > u * 0.72) {
              ctx.globalAlpha = clamp(0.48 - u * 0.36, 0.08, 0.46);
              ctx.fillStyle = isTip ? th.grassTip : th.grassGlyph;
              ctx.fillText(isTip ? (hc % 2 ? "'" : ",") : (hc % 2 ? ":" : "."), cx0, cy0 + 1);
            }
          }
        }
      }
      ctx.restore();
    }

    // 2a. 绘制固定路侧透视樱道街灯物理骨架（灯杆、弯曲悬臂与灯罩轮廓）
    _drawFixedPoleStructures(ctx) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      const sz = clamp(this.height / 720, 0.78, 1.65);
      const lampStates = this._lampStates || [];
      if (!lampStates.length) return;

      ctx.save();
      for (let i = 0; i < lampStates.length; i++) {
        const ls = lampStates[i];
        const pl = ls.pole;
        const sc = pl.scale;
        const poleVis = ls.depthVis;

        if (pl.depth < 0.28) {
          // 深远与超远街灯：精致纤细透视灯杆随雾/黑夜柔和淡隐，避免粗黑柱子挤满消失口！
          ctx.strokeStyle = th.poleShade;
          ctx.lineWidth = clamp(1.0 + sc * 12 * sz, 0.9, 2.5);
          ctx.globalAlpha = clamp(0.18 + poleVis * 0.72, 0.14, 0.78);
          ctx.beginPath();
          ctx.moveTo(pl.x, pl.baseY);
          ctx.lineTo(pl.x, pl.topY);
          ctx.stroke();
          if (pl.depth >= 0.14) {
            ctx.beginPath();
            ctx.moveTo(pl.x, pl.topY + 2 * sz);
            ctx.lineTo(pl.lampX, pl.lampY);
            ctx.stroke();
          }
          continue;
        }

        const c0 = Math.max(0, Math.floor((pl.x - pl.w - cw) / cw));
        const c1 = Math.min(this.cols - 1, Math.ceil((pl.x + pl.w + cw) / cw));
        const r0 = Math.max(0, Math.floor(pl.topY / ch));
        const r1 = Math.min(this.rows - 1, Math.ceil(pl.baseY / ch));
        for (let r = r0; r <= r1; r++) {
          const y0 = r * ch, cy0 = y0 + ch * 0.5;
          if (cy0 < pl.topY || cy0 > pl.baseY) continue;
          for (let col = c0; col <= c1; col++) {
            const x0 = col * cw, cx0 = x0 + cw * 0.5;
            if (Math.abs(cx0 - pl.x) <= Math.max(pl.w * 0.75, cw * 0.44)) {
              ctx.globalAlpha = (0.54 + 0.34 * pl.depth) * clamp(poleVis * 1.15, 0.25, 1.0);
              ctx.fillStyle = th.poleShade;
              ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
              const nearHead = clamp(1 - (cy0 - pl.topY) / Math.max(24, (pl.baseY - pl.topY) * 0.28), 0, 1);
              ctx.fillStyle = (nearHead > 0.35 && ls.power > 0.55) ? th.lampCoreHex : th.poleColor;
              ctx.globalAlpha = clamp((0.62 + 0.28 * pl.depth + nearHead * 0.16) * poleVis, 0.26, 0.94);
              ctx.fillText("|", cx0, cy0 + 1);
            }
          }
        }

        // 顶部向路面轻探的精致弯曲灯臂（平滑弧线 + ASCII 点缀）
        ctx.strokeStyle = th.poleShade;
        ctx.lineWidth = clamp(2.6 * sc * sz, 1.1, 3.6);
        ctx.globalAlpha = 0.72 + 0.22 * pl.depth;
        ctx.beginPath();
        ctx.moveTo(pl.x, pl.topY + 4 * sc * sz);
        ctx.quadraticCurveTo(
          pl.x + pl.armReach * 0.42,
          pl.topY - 6 * sc * sz,
          pl.lampX,
          pl.lampY - 2 * sc * sz
        );
        ctx.stroke();

        // 灯臂顶侧微细受光高光线
        ctx.strokeStyle = ls.power > 0.55 ? th.lampCoreHex : th.poleColor;
        ctx.lineWidth = clamp(1.1 * sc * sz, 0.7, 1.5);
        ctx.globalAlpha = clamp(0.32 + ls.power * 0.30, 0.22, 0.70);
        ctx.stroke();

        // 精致复古小灯罩帽（让浅色暮色背景下也能一眼辨识日系街灯造型！）
        const hoodW = (11.5 * sc + 3.8) * sz;
        const hoodH = (4.8 * sc + 1.8) * sz;
        ctx.fillStyle = th.poleShade;
        ctx.globalAlpha = 0.86;
        ctx.beginPath();
        ctx.ellipse(pl.lampX, pl.lampY - hoodH * 0.72, hoodW, hoodH, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 2b. 绘制固定路侧透视樱道街灯的呼吸光瀑、暖琥珀多层光晕与明亮 ASCII 十字星芒（柔光轻裹过往行人与车辆！）
    _drawFixedLampGlows(ctx) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      const sz = clamp(this.height / 720, 0.78, 1.65);
      const lampStates = this._lampStates || [];
      if (!lampStates.length) return;

      // (a) 无硬边柔雾下垂光瀑 + 暖琥珀多层呼吸光晕（使用预烘焙径向 Sprite 高速叠绘，像素级等价零梯度开销！）
      const spr = this._sprites;
      const sprPuff = spr && spr.lampPuff;
      const sprOuter = spr && spr.lampOuter;
      const sprInner = spr && spr.lampInner;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < lampStates.length; i++) {
        const ls = lampStates[i];
        const pl = ls.pole;
        const sc = pl.scale;
        const pwr = ls.power * ls.depthVis;
        if (pwr <= 0.04) continue;

        const breathSpan = 0.86 + 0.28 * ls.breath01;
        const dropH = pl.roadSpotY - pl.lampY;

        const puffSteps = pl.depth < 0.20 ? 2 : 5;
        for (let k = 0; k < puffSteps; k++) {
          const frac = (k + 0.45) / puffSteps;
          const px = lerp(pl.lampX, pl.roadSpotX, frac * 0.82);
          const py = pl.lampY + dropH * frac;
          const rx = lerp(16 * sc + 6, (108 * sc + 26), Math.pow(frac, 0.82)) * sz * breathSpan;
          const ry = lerp(22 * sc + 8, (64 * sc + 18), frac) * sz * breathSpan;
          const pa = clamp(pwr * (th.isBacklit ? 0.055 : 0.115) * (1.15 - frac * 0.65), 0.01, 0.18);
          if (sprPuff) {
            ctx.globalAlpha = pa;
            ctx.drawImage(sprPuff, px - rx, py - ry, rx * 2, ry * 2);
          }
        }

        const dScaleLamp = Math.pow(clamp(pl.depth, 0.05, 1), 0.85);
        const rOuter = (138 * sc + 16 * dScaleLamp) * sz * breathSpan;
        const aOuter = clamp(pwr * (th.isBacklit ? 0.16 : 0.28), 0.02, 0.36);
        if (sprOuter) {
          ctx.globalAlpha = Math.min(1, aOuter * 1.05);
          ctx.drawImage(sprOuter, pl.lampX - rOuter, pl.lampY - rOuter, rOuter * 2, rOuter * 2);
        }

        const rInner = (30 * sc + 5.5 * dScaleLamp) * sz * (0.88 + 0.22 * ls.breath01);
        const aInner = clamp(pwr * (th.isBacklit ? 0.38 : 0.64), 0.05, 0.78);
        if (sprInner) {
          ctx.globalAlpha = Math.min(0.92, aInner * 1.25);
          ctx.drawImage(sprInner, pl.lampX - rInner, pl.lampY - rInner, rInner * 2, rInner * 2);
        }

        const spotAlpha = clamp(pwr * (th.isBacklit ? 0.10 : 0.24), 0.02, 0.32);
        if (sprPuff) {
          ctx.globalAlpha = spotAlpha;
          ctx.drawImage(sprPuff, pl.roadSpotX - pl.roadGlowRx, pl.roadSpotY - pl.roadGlowRy, pl.roadGlowRx * 2, pl.roadGlowRy * 2);
        }
      }
      ctx.restore();

      // (c) 明亮温润 ASCII 灯头核心 + 清晰锐利的暖金呼吸十字星芒（@ / * / + / - / | / : / .）
      ctx.save();
      for (let i = 0; i < lampStates.length; i++) {
        const ls = lampStates[i];
        const pl = ls.pole;
        const pwr = ls.power * ls.depthVis;
        const colC = Math.round(pl.lampX / cw);
        const rowC = Math.round(pl.lampY / ch);
        if (colC < 0 || colC >= this.cols || rowC < 0 || rowC >= this.rows) continue;

        const cx = colC * cw + cw * 0.5;
        const cy = rowC * ch + ch * 0.5;

        // 暖琥珀灯芯：近中景用精致方块+炽白星芒；超远灯（depth < 0.20）收敛为柔和远方暖金灯点，自然淡入黑夜！
        if (pl.depth < 0.20) {
          ctx.globalAlpha = clamp(0.24 + pwr * 0.78, 0.16, 0.88);
          ctx.fillStyle = th.lampCoreHex || "#FFF4D2";
          ctx.fillText(pl.depth >= 0.13 ? "*" : ".", pl.lampX, pl.lampY);
          continue;
        }
        ctx.globalAlpha = clamp(0.76 + pwr * 0.24, 0.62, 1.0);
        ctx.fillStyle = `rgb(${th.lampCoreRgb[0]},${th.lampCoreRgb[1]},${th.lampCoreRgb[2]})`;
        ctx.fillRect(colC * cw - 0.25, rowC * ch - 0.25, cw + 0.5, ch + 0.5);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(pwr > 0.55 ? "@" : "*", cx, cy + 1);

        // 十字呼吸星芒（星芒长度与明亮度随本灯呼吸相位清晰晶莹张弛！）
        const armCols = Math.max(1, Math.round((2.2 + 4.4 * pl.scale * pwr) * (0.68 + 0.56 * ls.breath01)));
        const armRows = Math.max(1, Math.round((1.5 + 3.0 * pl.scale * pwr) * (0.68 + 0.56 * ls.breath01)));

        for (let dx = -armCols; dx <= armCols; dx++) {
          if (dx === 0) continue;
          const cc = colC + dx;
          if (cc < 0 || cc >= this.cols) continue;
          const dist = Math.abs(dx) / (armCols + 0.35);
          ctx.globalAlpha = clamp((1 - dist * 0.80) * (0.52 + pwr * 0.48), 0.14, 0.98);
          ctx.fillStyle = dist < 0.42 ? "#FFFDF2" : th.lampCoreHex;
          const chStar = Math.abs(dx) === 1 ? "+" : (dist < 0.68 ? "-" : ".");
          ctx.fillText(chStar, cc * cw + cw * 0.5, cy + 1);
        }
        for (let dy = -armRows; dy <= armRows; dy++) {
          if (dy === 0) continue;
          const rr = rowC + dy;
          if (rr < 0 || rr >= this.rows) continue;
          const dist = Math.abs(dy) / (armRows + 0.35);
          ctx.globalAlpha = clamp((1 - dist * 0.80) * (0.48 + pwr * 0.48), 0.12, 0.95);
          ctx.fillStyle = dist < 0.42 ? "#FFFDF2" : th.lampCoreHex;
          const chStar = Math.abs(dy) === 1 ? "+" : (dist < 0.68 ? "|" : ":");
          ctx.fillText(chStar, cx, rr * ch + ch * 0.5 + 1);
        }

        // 近中景灯在呼吸峰值时斜向点亮 4 颗暖金微星芒角点
        if (pl.scale > 0.24 && pwr > 0.48) {
          const diagA = clamp((pwr - 0.38) * (0.42 + 0.54 * ls.breath01), 0.14, 0.78);
          ctx.globalAlpha = diagA;
          ctx.fillStyle = th.lampCoreHex;
          const diags = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
          for (let di = 0; di < diags.length; di++) {
            const dc = colC + diags[di][0], dr = rowC + diags[di][1];
            if (dc >= 0 && dc < this.cols && dr >= 0 && dr < this.rows) {
              ctx.fillText("*", dc * cw + cw * 0.5, dr * ch + ch * 0.5 + 1);
            }
          }
        }
      }
      ctx.restore();
    }

    // 3a. 绘制单辆双车道穿梭 ASCII 车辆（迎面暖光大灯 / 驶离红光尾灯）
    _drawSingleCar(ctx, car) {
      const cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      const sz = clamp(this.height / 720, 0.78, 1.65);
      if (car.depth < 0.02 || car.depth > 1.16) return;
      const sl = this._roadSlice(clamp(car.depth, 0, 1));
      const extraY = car.depth > 1 ? (car.depth - 1) * this.height * 0.25 : 0;
      const sc = sl.scale * (car.depth > 1 ? (1 + (car.depth - 1) * 0.65) : 1);
      const laneX = car.dir > 0
        ? lerp(sl.centerX, sl.rightX, 0.54 + car.laneBias)
        : lerp(sl.leftX, sl.centerX, 0.46 + car.laneBias);
      const baseY = sl.y + extraY;

      const carW = (car.isBoxy ? 148 : 138) * sc * sz;
      const carH = (car.isBoxy ? 136 : 94) * sc * sz;
      if (carW < 3) return;

      const halfW = carW * 0.5;
      const topY = baseY - carH;
      const lampFade = smoothstep(0.02, 0.14, car.depth);
      const fadeEdge = smoothstep(0.07, 0.25, car.depth);

      // 车灯柔和光晕 + 湿润路面车灯前/后投影（使用预烘焙 Sprite 高速叠绘，暗夜远雾尽头先透两点微光！）
      const lampY = baseY - carH * (car.isBoxy ? 0.28 : 0.34);
      const lampOffX = halfW * 0.72;
      const glowR = Math.max(10 * sz, carW * (car.dir > 0 ? 0.64 : 0.44));
      const glowA = (car.dir > 0 ? (th.isBacklit ? 0.22 : 0.44) : (th.isBacklit ? 0.20 : 0.40)) * lampFade;
      const carSpr = this._sprites && (car.dir > 0 ? this._sprites.headlight : this._sprites.taillight);
      if (carSpr) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        if (fadeEdge > 0.05) {
          const reflRx = (car.dir > 0 ? 108 : 74) * sc * sz;
          const reflRy = (car.dir > 0 ? 54 : 38) * sc * sz;
          const reflCy = baseY + reflRy * 0.38;
          ctx.globalAlpha = clamp(glowA * (th.isBacklit ? 0.42 : 0.56) * fadeEdge, 0.04, 0.38);
          ctx.drawImage(carSpr, laneX - reflRx, reflCy - reflRy, reflRx * 2, reflRy * 2);
        }
        ctx.globalAlpha = glowA;
        ctx.drawImage(carSpr, laneX - lampOffX - glowR, lampY - glowR, glowR * 2, glowR * 2);
        ctx.drawImage(carSpr, laneX + lampOffX - glowR, lampY - glowR, glowR * 2, glowR * 2);
        ctx.restore();
      }
      if (carW < 7 || fadeEdge <= 0.03) return;

      const c0 = Math.max(0, Math.floor((laneX - halfW - cw) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((laneX + halfW + cw) / cw));
      const r0 = Math.max(0, Math.floor((topY - ch * 0.5) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((baseY + ch * 0.7) / ch));

      ctx.save();
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          const nx = (cx0 - laneX) / halfW;
          const ny = (cy0 - topY) / Math.max(1, carH);

          if (ny > 0.94 && ny <= 1.14 && Math.abs(nx) <= 1.04) {
            ctx.globalAlpha = 0.65 * fadeEdge;
            ctx.fillStyle = "#060406";
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            continue;
          }
          if (ny < 0 || ny > 1.0) continue;

          const roofNarrow = car.isBoxy
            ? (ny < 0.14 ? lerp(0.84, 0.98, ny / 0.14) : 1.0)
            : (ny < 0.44 ? lerp(0.72, 1.0, ny / 0.44) : 1.0);
          if (Math.abs(nx) > roofNarrow) continue;
          if (ny > 0.84 && Math.abs(nx) < 0.62) continue;

          const tk = Math.floor(t * 2.4 + hash3(col, r, car.seed) * 6);
          const hc = Math.floor(hash3(col, r, tk) * 256);

          const dLampL = Math.hypot((cx0 - (laneX - lampOffX)) / (carW * 0.14), (cy0 - lampY) / (carH * 0.09));
          const dLampR = Math.hypot((cx0 - (laneX + lampOffX)) / (carW * 0.14), (cy0 - lampY) / (carH * 0.09));
          if (Math.min(dLampL, dLampR) <= 1.15) {
            const lrgb = car.dir > 0 ? th.headlightRGB : th.taillightRGB;
            ctx.globalAlpha = 0.96 * fadeEdge;
            ctx.fillStyle = `rgb(${lrgb[0]},${lrgb[1]},${lrgb[2]})`;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(car.dir > 0 ? "@" : "#", cx0, cy0 + 1);
            continue;
          }

          const winTop = car.isBoxy ? 0.14 : 0.12;
          const winBot = car.isBoxy ? 0.50 : 0.46;
          if (ny >= winTop && ny <= winBot && Math.abs(nx) <= roofNarrow * 0.84) {
            ctx.globalAlpha = 0.94 * fadeEdge;
            ctx.fillStyle = th.carGlass;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            const glare = Math.abs(nx + (ny - 0.30) * 1.4) < 0.22;
            ctx.fillStyle = glare ? th.blossomMid : th.carBodyMid;
            ctx.globalAlpha = (glare ? 0.42 : 0.28) * fadeEdge;
            ctx.fillText(glare ? "/" : ":", cx0, cy0 + 1);
            continue;
          }

          if (ny > 0.80) {
            ctx.globalAlpha = 0.95 * fadeEdge;
            ctx.fillStyle = "#080608";
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            ctx.fillStyle = "#3E343A";
            ctx.fillText("#", cx0, cy0 + 1);
            continue;
          }

          const isGrille = ny > 0.58 && ny < 0.78 && Math.abs(nx) < 0.48;
          const topLit = ny < 0.16 || (ny > 0.50 && ny < 0.58);
          ctx.globalAlpha = 0.94 * fadeEdge;
          ctx.fillStyle = isGrille ? th.carBodyDark : (topLit ? th.carBodyHi : th.carBodyMid);
          ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
          ctx.fillStyle = topLit ? th.blossomHi : (isGrille ? "#6A5A60" : th.carBodyHi);
          ctx.globalAlpha = 0.72 * fadeEdge;
          ctx.fillText(isGrille ? "=" : (hc % 2 ? "#" : "S"), cx0, cy0 + 1);
        }
      }
      ctx.restore();
    }

    // 计算某位路肩漫步行人在当前画布上的透视坐标与安全步幅（严守左右路肩安全带，绝不踏入车行道！）
    _pedestrianScreenPos(ped) {
      const H = this.height;
      const sz = clamp(H / 720, 0.78, 1.65);
      const sl = this._roadSlice(clamp(ped.depth, 0, 1));
      const extraY = ped.depth > 1 ? (ped.depth - 1) * H * 0.24 : 0;
      const sc = sl.scale * (ped.depth > 1 ? (1 + (ped.depth - 1) * 0.58) : 1);
      const edgeX = ped.side < 0 ? sl.leftX : sl.rightX;
      const halfRoad = Math.abs(edgeX - sl.centerX);
      const pedH = ped.baseH * ped.heightMul * sc * sz;
      let walkX = lerp(sl.centerX, edgeX, ped.shoulderFrac);
      if (ped.groupSize === 2 && ped.partnerSlot !== 0) {
        // 双人同行时保持亲密自然肩距；若两人各撑小伞则自动柔和微展间距避免碰伞！
        const gapFactor = ped.bothUmbrella ? 0.265 : 0.205;
        const pairGap = clamp(pedH * gapFactor, halfRoad * 0.038, halfRoad * 0.108);
        walkX += ped.side * ped.partnerSlot * pairGap;
      }
      const baseY = sl.y + extraY;
      const fadeNear = ped.depth > 0.96 ? clamp(1 - (ped.depth - 0.96) / 0.13, 0, 1) : 1.0;
      const fadeFar = smoothstep(0.10, 0.24, ped.depth);
      return { walkX, baseY, sc, pedH, fadeEdge: fadeNear * fadeFar, sl };
    }

    // 3b. 绘制单个高审美 ASCII 樱道漫步行人（圆润头肩 + 风衣大衣自然摆动 + 步态交替 + 撑伞/小包/围巾 + 夜间路灯暖金勾边与拉长地影！）
    _drawSinglePedestrian(ctx, ped) {
      const cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      const pos = this._pedestrianScreenPos(ped);
      if (pos.fadeEdge <= 0.03 || pos.pedH < 12) return;

      const { walkX, baseY, sc, pedH, fadeEdge } = pos;
      const bobY = -Math.abs(Math.sin(ped.stridePhase)) * pedH * 0.024;
      const stride = Math.sin(ped.stridePhase);
      const headTopY = baseY - pedH + bobY;
      const windX = this._windAt(walkX, headTopY + pedH * 0.35).wx;
      const windNorm = clamp(windX / 42, -1.1, 1.1);

      const coats = th.pedCoats || [{ dark: "#120E14", mid: "#241B24", hi: "#3C2E3C" }];
      const coat = coats[ped.coatTone % coats.length];
      const umbPalette = th.pedUmbrella || ["#F6ECEF", "#EFD6DE", "#E8E2EE"];
      const umbHex = umbPalette[ped.umbrellaTone % umbPalette.length];

      // (a) 实时查询 7 盏呼吸路灯对该行人的光照强度、受光方向与暖金勾边权重！
      const lampStates = this._lampStates || [];
      let lampPedLit = 0;
      let lampDirSum = 0;
      let lampWeightSum = 0;
      for (let li = 0; li < lampStates.length; li++) {
        const ls = lampStates[li];
        const pl = ls.pole;
        const dx = (walkX - pl.roadSpotX) / (pl.roadGlowRx * 1.16);
        const dy = (baseY - pl.roadSpotY) / (pl.roadGlowRy * 1.38);
        const d2 = dx * dx + dy * dy;
        if (d2 < 1.0) {
          const f = 1 - d2;
          const contrib = f * f * ls.power * ls.depthVis * (th.isBacklit ? 0.50 : 1.08);
          lampPedLit = Math.min(1.0, lampPedLit + contrib);
          const dirFromLamp = clamp((walkX - pl.lampX) / Math.max(20, pl.roadGlowRx * 0.45), -1, 1);
          lampDirSum += dirFromLamp * contrib;
          lampWeightSum += contrib;
        }
      }
      // 阴影背离主光源拉长；受光侧面向主光源（-shadowDirX）！
      const shadowDirX = lampWeightSum > 0.02 ? clamp(lampDirSum / lampWeightSum, -1, 1) : (ped.side * 0.32);
      const litSideSign = -shadowDirX; // >0 表示右侧面向路灯，<0 表示左侧面向路灯

      // (b) 脚下透视拉长柔暗投影（使用预烘焙地影 Sprite 高速叠绘）
      const shLen = pedH * (0.28 + 0.34 * lampPedLit);
      const shRx = Math.max(pedH * 0.22, shLen * 0.72);
      const shRy = Math.max(3.2, pedH * (0.068 + 0.024 * sc));
      const shCx = walkX + shadowDirX * shLen * 0.46;
      const shCy = baseY + shRy * 0.12;
      const shAlpha = clamp((th.isBacklit ? 0.42 : 0.58) * (0.82 + 0.30 * lampPedLit) * fadeEdge, 0.14, 0.72);
      const pedShSpr = this._sprites && this._sprites.pedShadow;
      if (pedShSpr) {
        ctx.save();
        ctx.globalAlpha = shAlpha;
        ctx.drawImage(pedShSpr, shCx - shRx, shCy - shRy, shRx * 2, shRy * 2);
        ctx.restore();
      }

      // (c) 定义统一连续人形轮廓场（头肩圆润、大衣长摆自然微扬、交替迈步双腿、撑伞/小包/飘动围巾，零呆板火柴人！）
      const coatEnd = ped.coatStyle === 0 ? 0.75 : (ped.coatStyle === 1 ? 0.58 : 0.70);
      const headLean = -ped.side * 0.012 + stride * 0.008;
      const umbOffU = ped.umbrellaSide * 0.048;
      const umbRadU = 0.315;
      const umbTilt = ped.umbrellaSide * 0.12;
      const footLX = -0.056 + stride * 0.040 * ped.dir;
      const footLY = 1.00 - Math.max(0, stride) * 0.044;
      const footRX = 0.056 - stride * 0.040 * ped.dir;
      const footRY = 1.00 - Math.max(0, -stride) * 0.044;

      const evalPedPart = (px, py) => {
        const u = (px - walkX) / pedH;
        const v = (py - headTopY) / pedH;
        if (v < -0.22 || v > 1.04 || Math.abs(u) > 0.46) return null;

        // 1. 透光小伞伞盖（优先位于头顶上方，优雅微倾！）
        if (ped.hasUmbrella && v >= -0.17 && v <= 0.09) {
          const du = (u - umbOffU) / umbRadU;
          if (Math.abs(du) <= 1.0) {
            const topArc = -0.105 + 0.128 * du * du + du * umbTilt * 0.08;
            const botArc = 0.016 + 0.024 * du * du + du * umbTilt * 0.08;
            if (v >= topArc && v <= botArc) {
              const isTopRim = (v - topArc) < 0.042;
              return { part: "umbrella", u, v, isRim: isTopRim || Math.abs(du) > 0.84 };
            }
          }
        }

        // 2. 圆润头部 + 柔和颈部衔接
        const hd = Math.hypot((u - headLean) / 0.072, (v - 0.094) / 0.076);
        if (hd <= 1.0) {
          return { part: "head", u, v, isRim: hd > 0.66 || v < 0.068 };
        }
        if (v >= 0.155 && v <= 0.215 && Math.abs(u - headLean * 0.65) <= 0.036) {
          return { part: "body", u, v, isRim: false };
        }

        // 3. 优雅圆肩 + 柔和收腰与微摆风衣/大衣轮廓
        if (v >= 0.195 && v <= coatEnd) {
          const swayU = (v > 0.34 ? (windNorm * 0.016 + stride * 0.010) * ((v - 0.34) / Math.max(0.2, coatEnd - 0.34)) : 0);
          let halfW;
          if (v < 0.30) {
            const sf = (v - 0.195) / 0.105;
            halfW = 0.038 + Math.sin(sf * Math.PI * 0.5) * 0.096;
          } else {
            const cf = (v - 0.30) / Math.max(0.12, coatEnd - 0.30);
            const waistDip = Math.sin(cf * Math.PI) * -0.016;
            const flare = ped.coatStyle === 0 ? 0.034 : (ped.coatStyle === 2 ? 0.026 : -0.008);
            halfW = 0.134 + waistDip + cf * flare;
          }
          const duC = Math.abs(u - swayU);
          if (duC <= halfW) {
            const isShoulderTop = v < 0.275;
            const isLitEdge = (u - swayU) * litSideSign > halfW * 0.42;
            return { part: "coat", u, v, isRim: isShoulderTop || duC > halfW * 0.72 || isLitEdge };
          }
        }

        // 4. 随风微扬的围巾尾（coatStyle === 2）
        if (ped.coatStyle === 2 && v >= 0.20 && v <= 0.40) {
          const sf = (v - 0.20) / 0.20;
          const scU = (windNorm >= 0 ? 1 : -1) * (0.065 + sf * (0.095 + Math.abs(windNorm) * 0.045));
          if (Math.abs(u - scU) <= lerp(0.036, 0.022, sf)) {
            return { part: "scarf", u, v, isRim: true };
          }
        }

        // 5. 拎在身侧的小包/托特包
        if (ped.hasBag && v >= 0.48 && v <= 0.69) {
          const bagU = ped.bagSide * 0.156 + stride * 0.016;
          if (Math.abs(u - bagU) <= 0.048) {
            return { part: "bag", u, v, isRim: Math.abs(u - bagU) > 0.030 || v < 0.52 };
          }
        }

        // 6. 伞柄细轴（连接伞盖与肩手）
        if (ped.hasUmbrella && v > 0.01 && v < 0.34) {
          const shaftU = umbOffU + ped.umbrellaSide * 0.025;
          if (Math.abs(u - shaftU) <= 0.012) {
            return { part: "shaft", u, v, isRim: false };
          }
        }

        // 7. 交替迈步的自然双腿（圆润锥度裤管，绝不做细线火柴腿！）
        if (v >= coatEnd - 0.07 && v <= 1.01) {
          const legTopY = coatEnd - 0.06;
          const tL = clamp((v - legTopY) / Math.max(0.08, footLY - legTopY), 0, 1);
          const legLX = lerp(-0.048, footLX, tL);
          const legLW = lerp(0.038, 0.024, tL);
          if (v <= footLY && Math.abs(u - legLX) <= legLW) {
            return { part: "leg", u, v, isRim: (u - legLX) * litSideSign > legLW * 0.35 };
          }
          const tR = clamp((v - legTopY) / Math.max(0.08, footRY - legTopY), 0, 1);
          const legRX = lerp(0.048, footRX, tR);
          const legRW = lerp(0.038, 0.024, tR);
          if (v <= footRY && Math.abs(u - legRX) <= legRW) {
            return { part: "leg", u, v, isRim: (u - legRX) * litSideSign > legRW * 0.35 };
          }
        }
        return null;
      };

      // (d) 柔润亚像素雕塑剪影底形（保证无论近景大剪影还是远景小人影，头肩、风衣下摆、迈步双腿与圆伞均丝滑优雅不碎块！）
      ctx.save();
      ctx.globalAlpha = 0.84 * fadeEdge;
      const toX = (u) => walkX + u * pedH;
      const toY = (v) => headTopY + v * pedH;

      // 双腿
      ctx.strokeStyle = coat.dark;
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(2.2, pedH * 0.056);
      ctx.beginPath();
      ctx.moveTo(toX(-0.046), toY(coatEnd - 0.05));
      ctx.lineTo(toX(footLX), toY(footLY));
      ctx.moveTo(toX(0.046), toY(coatEnd - 0.05));
      ctx.lineTo(toX(footRX), toY(footRY));
      ctx.stroke();

      // 风衣/大衣柔和轮廓
      const hemSway = (windNorm * 0.016 + stride * 0.010);
      const hemW = ped.coatStyle === 0 ? 0.166 : (ped.coatStyle === 2 ? 0.158 : 0.126);
      ctx.fillStyle = coat.dark;
      ctx.beginPath();
      ctx.moveTo(toX(headLean * 0.6 - 0.034), toY(0.18));
      ctx.quadraticCurveTo(toX(-0.136), toY(0.215), toX(-0.132), toY(0.32));
      ctx.quadraticCurveTo(toX(-0.118 + hemSway * 0.4), toY((0.32 + coatEnd) * 0.5), toX(-hemW + hemSway), toY(coatEnd));
      ctx.quadraticCurveTo(toX(hemSway), toY(coatEnd + 0.025), toX(hemW + hemSway), toY(coatEnd));
      ctx.quadraticCurveTo(toX(0.118 + hemSway * 0.4), toY((0.32 + coatEnd) * 0.5), toX(0.132), toY(0.32));
      ctx.quadraticCurveTo(toX(0.136), toY(0.215), toX(headLean * 0.6 + 0.034), toY(0.18));
      ctx.closePath();
      ctx.fill();

      // 飘动围巾与手提小包
      if (ped.coatStyle === 2) {
        const sDir = windNorm >= 0 ? 1 : -1;
        ctx.strokeStyle = coat.hi;
        ctx.lineWidth = Math.max(2.0, pedH * 0.046);
        ctx.beginPath();
        ctx.moveTo(toX(sDir * 0.05), toY(0.21));
        ctx.quadraticCurveTo(toX(sDir * 0.12), toY(0.29), toX(sDir * (0.15 + Math.abs(windNorm) * 0.045)), toY(0.39));
        ctx.stroke();
      }
      if (ped.hasBag) {
        const bagCx = toX(ped.bagSide * 0.156 + stride * 0.016);
        const bagTop = toY(0.50);
        const bagW = pedH * 0.092, bagH = pedH * 0.165;
        ctx.fillStyle = coat.mid;
        ctx.fillRect(bagCx - bagW * 0.5, bagTop, bagW, bagH);
      }

      // 圆润头颅
      ctx.fillStyle = coat.dark;
      ctx.beginPath();
      ctx.ellipse(toX(headLean), toY(0.094), pedH * 0.068, pedH * 0.074, 0, 0, Math.PI * 2);
      ctx.fill();

      // 撑伞柔润半透伞盖 + 细伞杆
      if (ped.hasUmbrella) {
        ctx.strokeStyle = th.pedUmbrellaRim || coat.mid;
        ctx.lineWidth = Math.max(1.2, pedH * 0.016);
        ctx.beginPath();
        ctx.moveTo(toX(umbOffU + ped.umbrellaSide * 0.02), toY(-0.02));
        ctx.lineTo(toX(umbOffU + ped.umbrellaSide * 0.025), toY(0.34));
        ctx.stroke();

        const uCx = toX(umbOffU), uCy = toY(0.016);
        const uRx = pedH * umbRadU, uRy = pedH * 0.128;
        ctx.save();
        ctx.translate(uCx, uCy);
        ctx.rotate(umbTilt * 0.55);
        ctx.globalAlpha = (th.isBacklit ? 0.72 : 0.66) * fadeEdge;
        ctx.fillStyle = umbHex;
        ctx.beginPath();
        ctx.ellipse(0, 0, uRx, uRy, 0, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = lampPedLit > 0.16 ? (th.lampCoreHex || "#FFF4D2") : (th.pedUmbrellaRim || th.pedRim);
        ctx.lineWidth = Math.max(1.3, pedH * 0.022);
        ctx.globalAlpha = clamp((0.54 + lampPedLit * 0.44) * fadeEdge, 0.30, 0.96);
        ctx.beginPath();
        ctx.ellipse(0, 0, uRx, uRy, 0, Math.PI * 1.04, Math.PI * 1.96);
        ctx.stroke();
        ctx.restore();
      }

      // 夜间/暮色路灯暖金柔和受光缘（柔化半透过渡 + 轻晕肩头，无刺眼硬白细圈，清焦与柔焦模式均自然电影感！）
      const rimStrength = clamp(lampPedLit * (th.isBacklit ? 0.42 : 0.78) + (th.isBacklit ? 0.16 : 0.12), 0.10, 0.78);
      ctx.strokeStyle = lampPedLit > 0.14 ? (th.lampCoreHex || "#FFF4D2") : (th.pedRim || "#F2D2DC");
      ctx.lineWidth = Math.max(1.2, pedH * (0.018 + 0.010 * lampPedLit));
      ctx.globalAlpha = rimStrength * 0.68 * fadeEdge;
      ctx.beginPath();
      ctx.ellipse(toX(headLean), toY(0.094), pedH * 0.066, pedH * 0.072, 0, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      ctx.beginPath();
      if (litSideSign >= 0) {
        ctx.moveTo(toX(0.02), toY(0.190));
        ctx.quadraticCurveTo(toX(0.134), toY(0.218), toX(0.130), toY(0.38));
      } else {
        ctx.moveTo(toX(-0.02), toY(0.190));
        ctx.quadraticCurveTo(toX(-0.134), toY(0.218), toX(-0.130), toY(0.38));
      }
      ctx.stroke();
      if (lampPedLit > 0.18 && this._sprites && this._sprites.lampPuff) {
        ctx.globalCompositeOperation = "lighter";
        const rimGlowR = pedH * 0.34;
        const rgx = toX(litSideSign * 0.06), rgy = toY(0.20);
        ctx.globalAlpha = lampPedLit * (th.isBacklit ? 0.14 : 0.24) * fadeEdge;
        ctx.drawImage(this._sprites.lampPuff, rgx - rimGlowR, rgy - rimGlowR, rimGlowR * 2, rimGlowR * 2);
      }
      ctx.restore();

      // (e) ASCII 活码字符织理叠层（5 点亚采样将柔和人形融入纯正自然代码美学，受灯光照处字符暖金闪耀！）
      const boundPadU = ped.hasUmbrella ? 0.40 : 0.24;
      const c0 = Math.max(0, Math.floor((walkX - pedH * boundPadU - cw * 0.5) / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil((walkX + pedH * boundPadU + cw * 0.5) / cw));
      const r0 = Math.max(0, Math.floor((headTopY - (ped.hasUmbrella ? pedH * 0.18 : ch * 0.5)) / ch));
      const r1 = Math.min(this.rows - 1, Math.ceil((baseY + ch * 0.3) / ch));
      const pTick = Math.floor(t * 2.2 + ped.seed * 0.17);

      ctx.save();
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          let hits = 0, rimHits = 0, umbHits = 0, bodyHits = 0, headHits = 0;
          for (let si = 0; si < 5; si++) {
            const px = x0 + SUBSAMPLES[si * 2] * cw;
            const py = y0 + SUBSAMPLES[si * 2 + 1] * ch;
            const res = evalPedPart(px, py);
            if (res) {
              hits++;
              if (res.isRim) rimHits++;
              if (res.part === "umbrella") umbHits++;
              else if (res.part === "head") headHits++;
              else bodyHits++;
            }
          }
          if (!hits) continue;

          const cov = hits / 5;
          const hc = Math.floor(hash3(col, r, pTick * 13 + ped.seed) * 256);

          if (umbHits >= bodyHits && umbHits > 0) {
            // 透光伞盖 ASCII 柔弧质感
            ctx.globalAlpha = clamp((0.36 + 0.34 * cov + lampPedLit * 0.22) * fadeEdge, 0.18, 0.88);
            ctx.fillStyle = (lampPedLit > 0.16 && rimHits > 0) ? (th.lampCoreHex || "#FFF4D2") : umbHex;
            if (cov >= 0.60) {
              ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            }
            ctx.fillStyle = lampPedLit > 0.18 ? "#FFFFFF" : (th.pedUmbrellaRim || th.pedRim);
            ctx.globalAlpha = clamp((0.64 + lampPedLit * 0.28) * fadeEdge, 0.35, 0.94);
            ctx.fillText(rimHits > 0 ? "~" : (hc % 2 ? "=" : "-"), cx0, cy0 + 1);
            continue;
          }

          if (cov >= 0.45) {
            const isWarmLit = lampPedLit > 0.14 && (rimHits >= 1 || headHits >= 2);
            ctx.globalAlpha = clamp((0.72 + 0.20 * cov) * fadeEdge, 0.40, 0.94);
            ctx.fillStyle = cov >= 0.80 ? coat.dark : coat.mid;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);

            ctx.fillStyle = isWarmLit
              ? (th.lampCoreHex || "#FFF4D2")
              : (rimHits >= 2 ? (th.pedRim || "#E8C8D4") : (th.pedGlyph || "#725C68"));
            ctx.globalAlpha = clamp((isWarmLit ? (0.58 + lampPedLit * 0.40) : 0.64) * fadeEdge, 0.30, 0.96);
            const gGlyph = headHits >= 2
              ? (isWarmLit ? "@" : "o")
              : (rimHits >= 2 ? (hc % 2 ? "/" : ":") : (cov >= 0.80 ? (hc % 2 ? "#" : "S") : "%"));
            ctx.fillText(gGlyph, cx0, cy0 + 1);
          } else {
            // 柔和亚格边缘活码过渡
            const isWarmEdge = lampPedLit > 0.14 && rimHits > 0;
            ctx.globalAlpha = clamp((0.34 + 0.34 * cov + (isWarmEdge ? lampPedLit * 0.28 : 0)) * fadeEdge, 0.16, 0.86);
            ctx.fillStyle = isWarmEdge ? (th.lampCoreHex || "#FFF4D2") : (th.pedRim || th.pedGlyph);
            ctx.fillText(isWarmEdge ? ":" : (hc % 2 ? ";" : "."), cx0, cy0 + 1);
          }
        }
      }
      ctx.restore();
    }

    // 3c. 按透视景深统一排序绘制街面动态实体（车辆 + 樱道漫步行人：远者先绘，近者后绘，零前后穿帮！）
    _drawStreetEntities(ctx) {
      const items = [];
      for (let i = 0; i < this.cars.length; i++) {
        items.push({ kind: "car", depth: this.cars[i].depth, obj: this.cars[i] });
      }
      for (let i = 0; i < this.pedestrians.length; i++) {
        items.push({ kind: "ped", depth: this.pedestrians[i].depth, obj: this.pedestrians[i] });
      }
      if (!items.length) return;
      items.sort((a, b) => a.depth - b.depth);
      for (let i = 0; i < items.length; i++) {
        if (items[i].kind === "car") this._drawSingleCar(ctx, items[i].obj);
        else this._drawSinglePedestrian(ctx, items[i].obj);
      }
    }

    // 4a. 绘制单棵树的指定前后层花云批次（保留 100% 原汁原味逐格 Round 3 原生 fillText 活码，纯工程提速：外提循环不变量 + 预建色板 LUT + 可选行带裁剪！）
    _drawPuffBatch(ctx, rawPuffs, glowX, glowY, glowMaxD, windMag, windDir, bend, ar, isFrontLayer, treeDepth, rMinClip, rMaxClip) {
      if (!rawPuffs || !rawPuffs.length) return;
      const cw = this.cw, ch = this.ch, th = this.theme;
      const t = this._isBakingBackdrop ? 0 : this.time;
      const lStates = this._lampStates || [];
      const td = treeDepth != null ? treeDepth : 0.8;
      // 景深雾化因子：中远树（0.20..0.34）仍保持清晰可辨的暗樱与微光，进入最深处（<0.18）才彻底溶进黑雾/白雾！
      const fogMix = clamp(Math.pow(Math.max(0, 0.30 - td) / 0.23, 1.25), 0, 0.90);
      const farFogRgb = th.farFogRgb || (th.farVoidDark ? [4, 2, 8] : [255, 245, 248]);
      const effAr = ar * (1 - fogMix * 0.94);
      const fogAlphaMul = lerp(1.0, th.farVoidDark ? 0.56 : 0.48, fogMix);
      const useCssLut = fogMix <= 0.01 && this._blossomCss.length === 32;
      const invGlowMaxD = 1 / Math.max(1, glowMaxD);
      const dwFactor = 1 + Math.abs(windDir) * 0.16;
      const invDwFactor = 1 / dwFactor;
      const invPosY = 1 / 1.06;

      let gMinX = 1e9, gMaxX = -1e9, gMinY = 1e9, gMaxY = -1e9;
      const shifted = new Array(rawPuffs.length);
      const swAmp = isFrontLayer ? 12 : 9.5;
      const ws = this.opts.windStrength;
      const bendMul = bend * (isFrontLayer ? 0.30 : 0.24);
      for (let i = 0; i < rawPuffs.length; i++) {
        const pf = rawPuffs[i];
        const cx = pf.cx + Math.sin(t * 1.18 + pf.phase) * swAmp * ws + bendMul;
        const cy = pf.cy + Math.cos(t * 0.98 + pf.phase) * 5 * ws;
        const minX = cx - pf.rx * 2.02, maxX = cx + pf.rx * 2.06;
        const minY = cy - pf.ry * 1.94, maxY = cy + pf.ry * 2.02;
        if (minX < gMinX) gMinX = minX;
        if (maxX > gMaxX) gMaxX = maxX;
        if (minY < gMinY) gMinY = minY;
        if (maxY > gMaxY) gMaxY = maxY;
        shifted[i] = {
          cx, cy, rx: pf.rx, ry: pf.ry,
          invRx: 1 / pf.rx, invRy: 1 / pf.ry,
          seed: pf.seed, phase: pf.phase,
          wave: Math.sin(t * 0.90 + pf.phase) * 0.20,
          depth: pf.depth, tier: pf.tier != null ? pf.tier : 1,
          toneBias: pf.toneBias || 0,
          minX, maxX, minY, maxY,
        };
      }

      const c0 = Math.max(0, Math.floor(gMinX / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil(gMaxX / cw));
      let r0 = Math.max(0, Math.floor(gMinY / ch));
      let r1 = Math.min(this.rows - 1, Math.min(Math.ceil((this.height * 0.86) / ch), Math.ceil(gMaxY / ch)));
      if (rMinClip != null && r0 < rMinClip) r0 = rMinClip;
      if (rMaxClip != null && r1 > rMaxClip) r1 = rMaxClip;
      if (c0 > c1 || r0 > r1) return;

      // 预筛与本批次花云行带包围盒相交的亮灯，避免在每个格子内遍历无关远灯！
      const bandMinY = r0 * ch, bandMaxY = (r1 + 1) * ch;
      const nearLamps = [];
      const lampThemeMul = th.isBacklit ? 0.38 : 0.88;
      for (let li = 0; li < lStates.length; li++) {
        const ls = lStates[li];
        const pl = ls.pole;
        const maxR = pl.blossomGlowR;
        if (pl.lampX + maxR < gMinX || pl.lampX - maxR > gMaxX || pl.lampY + maxR < bandMinY || pl.lampY - maxR > bandMaxY) continue;
        const str = ls.power * ls.depthVis * lampThemeMul;
        if (str <= 0.02) continue;
        nearLamps.push({ lx: pl.lampX, ly: pl.lampY, maxR, maxR2: maxR * maxR, invR: 1 / maxR, str });
      }
      const nNearLamps = nearLamps.length;
      const nShifted = shifted.length;
      const tickRate = 2.0 + windMag * 0.9;
      const motionScale = (0.84 + windMag * 0.32) * effAr;
      const layerLift = isFrontLayer ? 0.05 : -0.04;
      const seedTagA = isFrontLayer ? 389 : 337;
      const seedTagB = isFrontLayer ? 439 : 419;
      const seedTagAcc = isFrontLayer ? 47 : 41;
      const coreAlpha = (isFrontLayer ? 0.95 : 0.93) * fogAlphaMul;
      const tOrg = t * 1.5;

      ctx.save();
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        const roadSliceHere = this._roadAtY(cy0);
        const roadLeftCut = roadSliceHere ? roadSliceHere.leftX + cw * 0.3 : 1e9;
        const roadRightCut = roadSliceHere ? roadSliceHere.rightX - cw * 0.3 : -1e9;
        const cyOff = cy0 - glowY;
        const cyOff2 = cyOff * cyOff;
        const windLitBaseY = t * 1.5 + cy0 * 0.0025;

        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          if (roadSliceHere && cx0 >= roadLeftCut && cx0 <= roadRightCut) continue;

          let bestDist = 1e9, bestSh = 0, bestScore = -1e9, bestDy = 0;
          for (let pi = 0; pi < nShifted; pi++) {
            const pf = shifted[pi];
            if (cx0 < pf.minX || cx0 > pf.maxX || cy0 < pf.minY || cy0 > pf.maxY) continue;
            const rawDx = (cx0 - pf.cx) * pf.invRx;
            const rawDy = (cy0 - pf.cy) * pf.invRy;
            const dx = (rawDx * windDir > 0) ? (rawDx * invDwFactor) : rawDx;
            const dy = rawDy > 0 ? (rawDy * invPosY) : rawDy;
            const d2 = dx * dx + dy * dy;
            if (d2 > 3.85) continue;
            const ang = Math.atan2(dy, dx);
            const lob = pf.tier >= 3
              ? (1.0 + 0.17 * Math.sin(ang * 4 + pf.seed + pf.wave) + 0.13 * Math.cos(ang * 7 - pf.seed * 0.6) + 0.07 * Math.sin(ang * 11 + pf.seed * 1.3))
              : (1.0 + 0.18 * Math.sin(ang * 5 + pf.seed + pf.wave) + 0.10 * Math.cos(ang * 8 - pf.seed * 0.7));
            const d = Math.sqrt(d2) / lob;
            if (d <= 1.72) {
              const inCore = d <= 0.96 ? 1.0 : 0.0;
              const score = inCore * 2.0 + (inCore ? pf.depth * 1.4 - d * 0.35 : -d);
              if (score > bestScore) {
                bestScore = score;
                bestDist = d;
                bestDy = dy;
                const dCl = d < 1.0 ? d : 1.0;
                const gDx = cx0 - glowX;
                const centerLit = clamp(1 - Math.sqrt(gDx * gDx + cyOff2) * invGlowMaxD, 0, 1);
                const windLit = Math.sin(windLitBaseY - cx0 * 0.004) * 0.08;
                const domeLit = (-dy * 0.42 - Math.abs(dx) * 0.12) * (0.62 + 0.38 * (1 - dCl * 0.5));
                const underRim = dy > 0.34 ? -((dy - 0.34) * (pf.tier >= 3 ? 0.52 : 0.46)) : 0;
                const subRelief = pf.tier >= 2
                  ? (Math.sin(rawDx * 3.4 + pf.seed * 0.7) * Math.cos(rawDy * 3.1 - pf.seed * 0.5) * (pf.tier === 3 ? 0.15 : 0.09)
                     + Math.cos((rawDx - rawDy) * 4.7 + pf.seed) * (pf.tier === 3 ? 0.065 : 0.03)) * (1 - dCl * 0.42)
                  : 0;
                const depthLift = (pf.depth - 0.5) * 0.15 + pf.toneBias + layerLift;
                bestSh = clamp(0.46 + centerLit * 0.34 + domeLit + underRim + subRelief + depthLift - 0.34 * dCl * dCl + windLit, 0.04, 0.99);
              }
            }
          }
          if (bestDist > 1.72) continue;

          const hv = hash3(col, r, seedTagA);
          const tick = Math.floor(t * tickRate * (bestDist > 0.78 ? 1.25 : 1.0) + hv * 8);
          const hChar = Math.floor(hash3(col, r, tick * 17 + 19) * 256);
          const orgF = hash3(col + 17, r + 31, seedTagB) * 0.56 + hash3(col * 5 + 3, r * 7 + 11, 211 + Math.floor(tOrg + hv * 5)) * 0.44;

          let lampBloomLit = 0;
          if (nNearLamps > 0) {
            const rimBoost = bestDy > 0.15 ? 1.38 : 0.92;
            for (let li = 0; li < nNearLamps; li++) {
              const nl = nearLamps[li];
              const dxL = cx0 - nl.lx, dyL = cy0 - nl.ly;
              const d2L = dxL * dxL + dyL * dyL;
              if (d2L < nl.maxR2) {
                const fL = 1 - Math.sqrt(d2L) * nl.invR;
                lampBloomLit += fL * fL * nl.str * rimBoost;
                if (lampBloomLit >= 1.0) { lampBloomLit = 1.0; break; }
              }
            }
          }
          const effSh = clamp(bestSh + lampBloomLit * 0.28, 0.04, 0.99);

          let cellBgCss = null;
          let fogGlyphCol = null;
          if (useCssLut) {
            if (lampBloomLit > 0.02) {
              cellBgCss = this._blossomWarmCss[Math.min(15, (effSh * 15.99) | 0)][Math.min(7, (lampBloomLit * 7.99) | 0)];
            } else {
              cellBgCss = this._blossomCss[Math.min(31, (effSh * 31.99) | 0)];
            }
          } else {
            let rgb = sampleRamp(th.blossomRgb, effSh);
            if (lampBloomLit > 0.02) {
              rgb = mixRgb(rgb, th.lampBlossomRgb || [255, 200, 160], clamp(lampBloomLit * (th.isBacklit ? 0.42 : 0.68), 0, 0.72));
            }
            if (fogMix > 0.01) {
              rgb = mixRgb(rgb, farFogRgb, fogMix * (th.farVoidDark ? 0.88 : 0.76));
            }
            cellBgCss = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
            if (fogMix > 0.22) {
              const fg = mixRgb(rgb, farFogRgb, 0.32);
              fogGlyphCol = `rgb(${fg[0]},${fg[1]},${fg[2]})`;
            }
          }
          const litHiHex = fogGlyphCol || (lampBloomLit > 0.26 ? (th.lampCoreHex || th.blossomHi) : th.blossomHi);

          if (bestDist <= 0.72) {
            ctx.globalAlpha = coreAlpha;
            ctx.fillStyle = cellBgCss;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            const chStr = fogMix > 0.48
              ? DIFF_SOFT[hChar % DIFF_SOFT.length]
              : SKIN_RAMP[clamp(Math.floor(effSh * SKIN_RAMP.length) + ((hChar % 3) - 1), 0, SKIN_RAMP.length - 1)];
            const accIdx = this._pickAccentIdx(col, r, seedTagAcc, tick, motionScale);
            ctx.fillStyle = accIdx >= 0 ? th.accents[accIdx] : (fogGlyphCol || (effSh > 0.58 || lampBloomLit > 0.30 ? litHiHex : th.blossomMid));
            ctx.fillText(chStr, cx0, cy0 + 1);
          } else if (bestDist <= 1.06) {
            const u = (bestDist - 0.72) / 0.34;
            if (orgF > u * 0.80) {
              ctx.globalAlpha = clamp(0.84 - u * 0.68, 0.14, 0.84) * fogAlphaMul;
              ctx.fillStyle = cellBgCss;
              ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            }
            if (orgF > u * 0.24) {
              ctx.globalAlpha = clamp(0.94 - u * 0.16, 0.70, 0.94) * fogAlphaMul;
              const accIdx = this._pickAccentIdx(col, r, 53, tick, 1.26 * motionScale);
              const chStr = fogMix > 0.45 ? DIFF_MIST[hChar % DIFF_MIST.length] : (u < 0.42 ? SKIN_RAMP[clamp(Math.floor(effSh * 5.5), 0, 6)] : DIFF_MID[hChar % DIFF_MID.length]);
              ctx.fillStyle = accIdx >= 0 ? th.accents[accIdx] : (fogGlyphCol || (effSh > 0.52 || lampBloomLit > 0.24 ? litHiHex : th.blossomMid));
              ctx.fillText(chStr, cx0, cy0 + 1);
            }
          } else if (bestDist <= 1.42) {
            const u = (bestDist - 1.06) / 0.36;
            if (orgF > 0.12 + u * 0.56) {
              ctx.globalAlpha = clamp(0.86 - u * 0.44, 0.34, 0.86) * fogAlphaMul;
              const accIdx = this._pickAccentIdx(col, r, 67, tick, 0.98 * motionScale);
              const chStr = u < 0.44 && fogMix < 0.4 ? DIFF_MID[hChar % DIFF_MID.length] : DIFF_SOFT[hChar % DIFF_SOFT.length];
              ctx.fillStyle = accIdx >= 0 ? th.accents[accIdx] : (fogGlyphCol || (lampBloomLit > 0.22 ? litHiHex : (u < 0.45 ? th.blossomMid : th.blossomLo)));
              ctx.fillText(chStr, cx0, cy0 + 1);
            }
          } else {
            const u = (bestDist - 1.42) / 0.30;
            if (orgF > 0.60 + u * 0.32) {
              ctx.globalAlpha = clamp(0.44 - u * 0.32, 0.10, 0.44) * fogAlphaMul;
              ctx.fillStyle = fogGlyphCol || (lampBloomLit > 0.20 ? litHiHex : (u < 0.35 ? th.blossomMid : th.blossomLo));
              ctx.fillText(DIFF_MIST[hChar % DIFF_MIST.length], cx0, cy0 + 1);
            }
          }
        }
      }
      ctx.restore();
    }

    // 4b. 绘制单棵有根樱树的完整落地弯曲树干与流畅拱枝（近中景浓墨 ASCII，深远景纤细透视枝干平滑融雾！支持行带裁剪）
    _drawTreeWood(ctx, tr, bend, rMinClip, rMaxClip) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      const t = this._isBakingBackdrop ? 0 : this.time;
      const lStates = this._lampStates || [];
      const sw = bend * (0.18 + 0.15 * tr.depth);
      const evalTr = (f) => {
        const mt = 1 - f;
        const m2 = mt * mt, f2 = f * f;
        const tx = tr.topX + sw * f;
        return {
          x: m2 * mt * tr.baseX + 3 * m2 * f * tr.c1x + 3 * mt * f2 * (tr.c2x + sw * 0.5 * f) + f2 * f * tx,
          y: m2 * mt * tr.baseY + 3 * m2 * f * tr.c1y + 3 * mt * f2 * tr.c2y + f2 * f * tr.topY,
        };
      };

      // 深远/超远景樱树（depth < 0.34）：统一纯正 ASCII 雾化微格树干与柔和枝影，杜绝生硬矢量拱门钢丝感！
      if (tr.isDeep) {
        const fogMix = clamp(Math.pow(Math.max(0, 0.32 - tr.depth) / 0.25, 1.20), 0, 0.92);
        const farFogRgb = th.farFogRgb || (th.farVoidDark ? [4, 2, 8] : [255, 245, 248]);
        const barkBase = th.barkBaseRgb || [20, 14, 22];
        // 中远树（进入黑雾前）略带幽紫灰/暗褐轮廓感以便在暗夜清晰可见，超远端则彻底溶进黑雾/晨雾
        const deepBark = mixRgb(barkBase, farFogRgb, fogMix * (th.farVoidDark ? 0.78 : 0.84));
        const rimCol = th.farVoidDark
          ? mixRgb([124, 86, 114], farFogRgb, fogMix * 0.82)
          : mixRgb([128, 94, 106], farFogRgb, fogMix * 0.82);
        const alphaBase = lerp(0.86, th.farVoidDark ? 0.28 : 0.20, fogMix);

        ctx.save();
        // 沿主干按真实 ASCII 细格节拍逐段绘制（宽度随透视自然收敛至 2–6px，完全融入 ASCII 像素美学！）
        const trunkSamples = tr.isAbyss ? 10 : 16;
        for (let s = 0; s <= trunkSamples; s++) {
          const f = s / trunkSamples;
          const p = evalTr(f);
          const colX = Math.floor(p.x / (cw * 0.5)) * (cw * 0.5);
          const rowY = Math.floor(p.y / (ch * 0.6)) * (ch * 0.6);
          const wCell = clamp(tr.trunkW * lerp(1.15, 0.52, f), 2.2, cw * 0.68);
          const hCell = Math.max(ch * 0.58, (tr.trunkH / trunkSamples) * 1.15);
          ctx.globalAlpha = alphaBase * lerp(1.0, 0.72, f);
          ctx.fillStyle = `rgb(${deepBark[0]},${deepBark[1]},${deepBark[2]})`;
          ctx.fillRect(colX - wCell * 0.5, rowY - hCell * 0.45, wCell, hCell);
          // 面向大道一侧轻点微弱雾化 ASCII 活码字符（暗夜中远树沾染淡淡灯影，晨雾中远树泛浅樱雾边）
          if (s % 2 === 0 && (tr.depth >= 0.12 || s % 4 === 0)) {
            ctx.globalAlpha = alphaBase * (th.farVoidDark ? 0.72 : 0.54);
            ctx.fillStyle = `rgb(${rimCol[0]},${rimCol[1]},${rimCol[2]})`;
            ctx.fillText(f < 0.5 ? "|" : (s % 4 === 0 ? ":" : ";"), colX, rowY + 1);
          }
        }
        // 深远内拱枝：同样以柔散 ASCII 点格轻描（绝不画硬钢丝矢量弧线！）
        for (let li = 0; li < tr.limbs.length; li++) {
          const lb = tr.limbs[li];
          const lSamples = tr.isAbyss ? 4 : 7;
          for (let s = 1; s < lSamples; s++) {
            const u = s / lSamples, mt = 1 - u;
            const lx = mt * mt * lb.sx + 2 * mt * u * lb.mx + u * u * lb.ex;
            const ly = mt * mt * lb.sy + 2 * mt * u * lb.my + u * u * lb.ey;
            const bw = clamp(lb.thick * lerp(0.95, 0.45, u), 1.8, cw * 0.46);
            ctx.globalAlpha = alphaBase * 0.62 * (1 - u * 0.35);
            ctx.fillStyle = `rgb(${deepBark[0]},${deepBark[1]},${deepBark[2]})`;
            ctx.fillRect(lx - bw * 0.5, ly - bw * 0.5, bw, bw * 1.15);
            if (s % 2 === 1) {
              ctx.fillStyle = `rgb(${rimCol[0]},${rimCol[1]},${rimCol[2]})`;
              ctx.fillText(tr.side < 0 ? "/" : "\\", lx, ly + 1);
            }
          }
        }
        ctx.restore();
        return;
      }

      const segs = [];
      let gMinX = 1e9, gMaxX = -1e9, gMinY = 1e9, gMaxY = -1e9;
      const pushSeg = (ax, ay, bx, by, r, isTrunk) => {
        segs.push({ ax, ay, bx, by, r, isTrunk });
        const pad = r + cw;
        gMinX = Math.min(gMinX, ax - pad, bx - pad);
        gMaxX = Math.max(gMaxX, ax + pad, bx + pad);
        gMinY = Math.min(gMinY, ay - pad, by - pad);
        gMaxY = Math.max(gMaxY, ay + pad, by + pad);
      };

      // 12 段丝滑三次贝塞尔曲干 + 极柔和自然根势（保持至少半格最小半径，确保远景细树干依然连贯落地不断裂！）
      const trunkSteps = 12;
      const minTrunkR = Math.max(cw * 0.46, 5.2);
      for (let s = 0; s < trunkSteps; s++) {
        const f0 = s / trunkSteps, f1 = (s + 1) / trunkSteps;
        const fm = (f0 + f1) * 0.5;
        const p0 = evalTr(f0), p1 = evalTr(f1);
        const rootFlare = fm < 0.14 ? (1 + 0.12 * Math.pow(1 - fm / 0.14, 2)) : 1.0;
        const rad = Math.max(minTrunkR, tr.trunkW * (1.02 - 0.50 * fm) * rootFlare);
        pushSeg(p0.x, p0.y, p1.x, p1.y, rad, true);
      }

      // 主拱枝、外侧托冠枝与次级弯曲枝桠
      const minTipR = Math.max(cw * 0.34, 3.4);
      for (let li = 0; li < tr.limbs.length; li++) {
        const lb = tr.limbs[li];
        const swL = bend * 0.22 * (0.5 + 0.5 * tr.depth);
        const swY = Math.sin(t * 0.95 + lb.phase) * 4.2 * this.opts.windStrength;
        const mx = lb.mx + swL * 0.5, my = lb.my + swY * 0.5;
        const ex = lb.ex + swL, ey = lb.ey + swY;
        const steps = lb.isSub ? 4 : 7;
        for (let s = 0; s < steps; s++) {
          const f0 = s / steps, f1 = (s + 1) / steps;
          const m0 = 1 - f0, m1 = 1 - f1;
          const ax = m0 * m0 * lb.sx + 2 * m0 * f0 * mx + f0 * f0 * ex;
          const ay = m0 * m0 * lb.sy + 2 * m0 * f0 * my + f0 * f0 * ey;
          const bx = m1 * m1 * lb.sx + 2 * m1 * f1 * mx + f1 * f1 * ex;
          const by = m1 * m1 * lb.sy + 2 * m1 * f1 * my + f1 * f1 * ey;
          const rad = Math.max(minTipR, lb.thick * lerp(1.0, 0.42, (f0 + f1) * 0.5));
          pushSeg(ax, ay, bx, by, rad, false);
        }
      }

      const c0 = Math.max(0, Math.floor(gMinX / cw));
      const c1 = Math.min(this.cols - 1, Math.ceil(gMaxX / cw));
      let r0 = Math.max(0, Math.floor(gMinY / ch));
      let r1 = Math.min(this.rows - 1, Math.ceil(gMaxY / ch));
      if (rMinClip != null && r0 < rMinClip) r0 = rMinClip;
      if (rMaxClip != null && r1 > rMaxClip) r1 = rMaxClip;
      if (c0 > c1 || r0 > r1) return;

      // 空气透视纵深感：远景树干温柔融雾退远，近景树干苍劲深墨！
      const depthAlpha = lerp(0.54, 0.96, smoothstep(0.18, 0.64, tr.depth));

      ctx.save();
      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          let barkHits = 0, barkShade = 0, barkRim = 0, centerBark = false, hitTrunk = false;
          for (let bi = 0; bi < segs.length; bi++) {
            const sg = segs[bi];
            const pad = sg.r + cw;
            if (cx0 < Math.min(sg.ax, sg.bx) - pad || cx0 > Math.max(sg.ax, sg.bx) + pad) continue;
            if (cy0 < Math.min(sg.ay, sg.by) - pad || cy0 > Math.max(sg.ay, sg.by) + pad) continue;
            for (let si = 0; si < 5; si++) {
              const px = x0 + SUBSAMPLES[si * 2] * cw, py = y0 + SUBSAMPLES[si * 2 + 1] * ch;
              const res = distSeg(px, py, sg.ax, sg.ay, sg.bx, sg.by);
              if (res.d <= sg.r) {
                barkHits++;
                if (sg.isTrunk) hitTrunk = true;
                const sx = sg.ax + res.t * (sg.bx - sg.ax), sy = sg.ay + res.t * (sg.by - sg.ay);
                const lit = -((px - sx) * 0.5 + (py - sy) * 0.7) / Math.max(1, sg.r);
                if (lit > 0.24) barkRim++;
                barkShade += clamp(0.28 - 0.18 * (res.d / sg.r) + lit * 0.22, 0.05, 0.74);
                if (si === 0) centerBark = true;
              }
            }
            if (barkHits >= 5) break;
          }
          if (!barkHits) continue;

          // 检查附近路灯在树干迎光侧勾出的微弱暖金反光
          let barkLamp = 0;
          for (let li = 0; li < lStates.length; li++) {
            const ls = lStates[li];
            const pl = ls.pole;
            const dL = Math.hypot(cx0 - pl.lampX, cy0 - pl.lampY);
            if (dL < pl.blossomGlowR * 0.85) {
              const f = 1 - dL / (pl.blossomGlowR * 0.85);
              barkLamp = Math.max(barkLamp, f * f * ls.power * ls.depthVis);
            }
          }

          const hv = hash3(col, r, 353 + tr.id * 17);
          const bCov = Math.min(1, barkHits / 5), bSh = barkShade / barkHits;
          const bTick = Math.floor(t * 0.6 + hv * 8);
          const bHc = Math.floor(hash3(col, r, bTick * 13 + 5) * 256);
          const rimCol = barkLamp > 0.22 ? (th.lampCoreHex || th.barkRim) : th.barkRim;
          const solidTrunk = hitTrunk ? (centerBark || bCov >= 0.40) : (centerBark && bCov >= 0.52);

          if (!solidTrunk) {
            ctx.globalAlpha = depthAlpha * 0.88;
            ctx.fillStyle = bCov >= 0.36 ? th.barkGlyph : rimCol;
            ctx.fillText(bCov >= 0.36 ? EDGE_HEAVY[bHc % 2] : EDGE_LIGHT[bHc % 3], cx0, cy0 + 1);
          } else {
            const bBucket = clamp(Math.floor(bSh * 5.2), 0, 5);
            ctx.globalAlpha = depthAlpha;
            ctx.fillStyle = th.barkCells[bBucket];
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            ctx.fillStyle = (barkRim >= 2 || barkLamp > 0.26) ? rimCol : th.barkGlyph;
            ctx.globalAlpha = depthAlpha * (barkLamp > 0.26 ? 0.84 : 0.72);
            ctx.fillText(barkRim >= 2 ? "/" : (bBucket > 2 ? "#" : ":"), cx0, cy0 + 1);
          }
        }
      }
      ctx.restore();
    }

    _setNeutralLampStatesForBake() {
      const th = this.theme;
      const baseInt = th.lampIntensity != null ? th.lampIntensity : 0.6;
      const bMin = th.lampBreathMin != null ? th.lampBreathMin : 0.76;
      const bMax = th.lampBreathMax != null ? th.lampBreathMax : 1.18;
      const breathMul = lerp(bMin, bMax, 0.5);
      const power = baseInt * breathMul;
      this._lampStates = this.poles.map((pl) => {
        const depthVis = pl.depth < 0.16
          ? lerp(0.06, 0.24, clamp((pl.depth - 0.07) / 0.09, 0, 1))
          : lerp(0.24, 1.0, Math.pow(clamp((pl.depth - 0.16) / 0.84, 0, 1), 0.72));
        return { pole: pl, breath01: 0.5, breathMul, power, depthVis };
      });
    }

    _drawBgPuffs(ctx, glowX, glowY, glowMaxD, bend) {
      const H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      const t = this._isBakingBackdrop ? 0 : this.time;
      const bgShifted = this.bgPuffs.map((pf) => {
        const cx = pf.cx + Math.sin(t * 0.9 + pf.phase) * 8 * this.opts.windStrength + bend * 0.16;
        const cy = pf.cy + Math.cos(t * 0.8 + pf.phase) * 4 * this.opts.windStrength;
        return {
          cx, cy, rx: pf.rx, ry: pf.ry, seed: pf.seed, phase: pf.phase,
          minX: cx - pf.rx * 1.65, maxX: cx + pf.rx * 1.65,
          minY: cy - pf.ry * 1.65, maxY: cy + pf.ry * 1.65,
        };
      });

      ctx.save();
      const maxBgRow = Math.min(this.rows - 1, Math.ceil((H * 0.50) / ch));
      for (let r = 0; r <= maxBgRow; r++) {
        const y0 = r * ch, cy0 = y0 + ch * 0.5;
        for (let col = 0; col < this.cols; col++) {
          const x0 = col * cw, cx0 = x0 + cw * 0.5;
          let bestD = 1e9;
          for (let i = 0; i < bgShifted.length; i++) {
            const pf = bgShifted[i];
            if (cx0 < pf.minX || cx0 > pf.maxX || cy0 < pf.minY || cy0 > pf.maxY) continue;
            const dx = (cx0 - pf.cx) / pf.rx;
            const dy = (cy0 - pf.cy) / pf.ry;
            if (dx * dx + dy * dy > 2.8) continue;
            const ang = Math.atan2(dy, dx);
            const lob = 1.0 + 0.16 * Math.sin(ang * 5 + pf.seed) + 0.10 * Math.cos(ang * 8 - pf.seed);
            const d = Math.hypot(dx, dy) / lob;
            if (d <= 1.48 && d < bestD) bestD = d;
          }
          if (bestD > 1.48) continue;

          const centerLit = clamp(1 - Math.hypot(cx0 - glowX, cy0 - glowY) / glowMaxD, 0, 1);
          const shade = clamp(0.28 + centerLit * 0.58 - Math.min(bestD, 1.0) * 0.24, 0.10, 0.94);
          const hv = hash3(col, r, 811);
          const tk = Math.floor(t * 1.45 + hv * 7);
          const hc = Math.floor(hash3(col, r, tk * 13 + 7) * 256);
          const orgF = hash3(col + 13, r + 29, 317) * 0.58 + hash3(col * 3, r * 5, tk * 7) * 0.42;

          if (bestD <= 0.80) {
            const rgb = sampleRamp(th.blossomRgb, shade);
            const topBoost = cy0 < H * 0.18 ? 0.14 : 0;
            ctx.globalAlpha = (th.isBacklit ? 0.34 : 0.28) + topBoost;
            ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            ctx.fillStyle = shade > 0.62 ? th.blossomHi : th.blossomMid;
            ctx.globalAlpha = (th.isBacklit ? 0.30 : 0.24) + topBoost * 0.8;
            ctx.fillText(SKIN_RAMP[clamp(Math.floor(shade * 6), 0, 6)], cx0, cy0 + 1);
          } else {
            const u = (bestD - 0.80) / 0.68;
            if (orgF > 0.22 + u * 0.66) {
              ctx.globalAlpha = clamp(0.34 - u * 0.24, 0.06, 0.34);
              ctx.fillStyle = shade > 0.58 ? th.blossomMid : th.blossomLo;
              ctx.fillText(u < 0.45 ? DIFF_SOFT[hc % DIFF_SOFT.length] : DIFF_MIST[hc % DIFF_MIST.length], cx0, cy0 + 1);
            }
          }
        }
      }
      ctx.restore();
    }

    // 仅缓存真正物理静止的底座（天幕 + 暗夜黑雾渊底 + 固定透视道路 + 远端高空底云 + 深远雾树 + 路树接缝 + 12 盏物理灯柱；绝不包含会动的中/近树冠与任何落瓣！）
    _bakeStaticBackdrop() {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme;
      if (!this._backdropCanvas || !this._backdropCtx || W < 16 || H < 16) return;
      const dpr = Math.min(2, this.opts.dpr || 1);
      const lw = (this.opts.copyBlur && this._bufCanvas) ? this._bufCanvas.width : Math.round(W * dpr);
      const lh = (this.opts.copyBlur && this._bufCanvas) ? this._bufCanvas.height : Math.round(H * dpr);
      const scaleX = lw / W, scaleY = lh / H;
      const fontStr = `600 ${Math.round(cw * 1.10)}px Consolas, "Cascadia Mono", monospace`;

      if (this._backdropCanvas.width !== lw || this._backdropCanvas.height !== lh) {
        this._backdropCanvas.width = lw;
        this._backdropCanvas.height = lh;
      }
      const ctxA = this._backdropCtx;
      ctxA.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      ctxA.clearRect(0, 0, W, H);
      ctxA.font = fontStr;
      ctxA.textAlign = "center";
      ctxA.textBaseline = "middle";

      this._isBakingBackdrop = true;
      this._roadShimmerCells = [];
      this._setNeutralLampStatesForBake();

      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const glowX = W * 0.52, glowY = H * 0.36;
      const glowMaxD = Math.hypot(W * 0.55, H * 0.48);
      const horY = H * ROAD_SPEC.horizonFrac;
      const vpX = W * ROAD_SPEC.vpXFrac;
      const sz = clamp(H / 720, 0.78, 1.65);
      const farFogRgb = th.farFogRgb || (th.farVoidDark ? [4, 2, 8] : [255, 245, 248]);

      const sky = ctxA.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, th.skyTop);
      sky.addColorStop(0.36, th.skyMid);
      sky.addColorStop(0.68, th.skyCenter);
      sky.addColorStop(1, th.skyLow);
      ctxA.fillStyle = sky;
      ctxA.fillRect(0, 0, W, H);

      ctxA.save();
      ctxA.globalCompositeOperation = "lighter";
      const glowCy = th.farVoidDark ? H * 0.22 : H * 0.40;
      const tg = ctxA.createRadialGradient(W * 0.512, glowCy, 24, W * 0.512, glowCy, Math.max(W, H) * (th.farVoidDark ? 0.42 : 0.54));
      tg.addColorStop(0, `rgba(${th.tunnelGlowRGB},${th.tunnelGlowA.toFixed(2)})`);
      tg.addColorStop(0.45, `rgba(${th.tunnelGlowRGB},${(th.tunnelGlowA * 0.40).toFixed(2)})`);
      tg.addColorStop(1, `rgba(${th.tunnelGlowRGB},0)`);
      ctxA.fillStyle = tg;
      ctxA.fillRect(0, 0, W, H);
      ctxA.restore();

      if (th.farVoidDark) {
        ctxA.save();
        const abyssR = Math.min(W, H) * 0.36;
        const ag = ctxA.createRadialGradient(vpX, horY - 12, 8, vpX, horY - 12, abyssR);
        ag.addColorStop(0.0, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},0.96)`);
        ag.addColorStop(0.48, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},0.62)`);
        ag.addColorStop(1.0, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},0)`);
        ctxA.fillStyle = ag;
        ctxA.beginPath(); ctxA.arc(vpX, horY - 12, abyssR, 0, Math.PI * 2); ctxA.fill();
        ctxA.restore();
      }

      this._drawFixedRoad(ctxA, true);
      this._drawBgPuffs(ctxA, glowX, glowY, glowMaxD, 0);

      const drawDepthVeil = (peakAlpha, rxFrac, ryFrac) => {
        ctxA.save();
        const rx = W * rxFrac, ry = H * ryFrac;
        const cx = vpX, cy = horY - 14 * sz;
        const vg = ctxA.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        vg.addColorStop(0.0, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},${peakAlpha.toFixed(3)})`);
        vg.addColorStop(0.42, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},${(peakAlpha * 0.56).toFixed(3)})`);
        vg.addColorStop(0.78, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},${(peakAlpha * 0.14).toFixed(3)})`);
        vg.addColorStop(1.0, `rgba(${farFogRgb[0]},${farFogRgb[1]},${farFogRgb[2]},0)`);
        ctxA.translate(cx, cy);
        ctxA.scale(1, ry / Math.max(1, rx));
        ctxA.fillStyle = vg;
        ctxA.beginPath(); ctxA.arc(0, 0, rx, 0, Math.PI * 2); ctxA.fill();
        ctxA.restore();
      };

      let drewVeil1 = false, drewVeil2 = false;
      for (let ti = 0; ti < this.trees.length; ti++) {
        const tr = this.trees[ti];
        if (!drewVeil1 && tr.depth >= 0.135) {
          drawDepthVeil(th.farVoidDark ? 0.76 : 0.56, 0.15, 0.15);
          drewVeil1 = true;
        }
        if (!drewVeil2 && tr.depth >= 0.24) {
          drawDepthVeil(th.farVoidDark ? 0.30 : 0.24, 0.22, 0.20);
          drewVeil2 = true;
        }
        if (tr.isDeep) {
          this._drawPuffBatch(ctxA, tr.backPuffs, glowX, glowY, glowMaxD, 0.55, 0.25, 0, ar, false, tr.depth, null);
          this._drawTreeWood(ctxA, tr, 0);
          this._drawPuffBatch(ctxA, tr.frontPuffs, glowX, glowY, glowMaxD, 0.55, 0.25, 0, ar, true, tr.depth, null);
        }
      }

      this._drawRoadsideSeam(ctxA);
      this._drawFixedPoleStructures(ctxA);

      if (this._roadShimmerCells.length > 44) {
        const outR = new Array(44);
        const stepR = this._roadShimmerCells.length / 44;
        for (let k = 0; k < 44; k++) outR[k] = this._roadShimmerCells[Math.floor(k * stepR)];
        this._roadShimmerCells = outR;
      }

      this._isBakingBackdrop = false;
      this._backdropDirty = false;
      this._midDirty = true;
      this._nearDirty = true;
      this._updateLampStates();
    }

    // 按真实景深层实时光栅化 Round 3 原汁原味逐格活码树冠与自然弯干（支持行带流式刷新：bandIdx === -1 为整层全刷，0..4 为均衡负载行带微步流式更新！）
    _renderLiveCanopyTier(canvas, lctx, tier, bandIdx) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch;
      if (!canvas || !lctx || W < 16 || H < 16) return;
      const dpr = Math.min(2, this.opts.dpr || 1);
      const lw = (this.opts.copyBlur && this._bufCanvas) ? this._bufCanvas.width : Math.round(W * dpr);
      const lh = (this.opts.copyBlur && this._bufCanvas) ? this._bufCanvas.height : Math.round(H * dpr);
      const scaleX = lw / W, scaleY = lh / H;
      let forceFull = (bandIdx == null || bandIdx < 0);
      if (canvas.width !== lw || canvas.height !== lh) {
        canvas.width = lw;
        canvas.height = lh;
        forceFull = true;
      }

      // 按花云密度均衡划分 5 条横向网格行带（上密下疏加权，覆盖至 0.98H 确保前景左下近树根完整落底不裁切！）
      const maxRow = Math.min(this.rows - 1, Math.ceil((H * 0.98) / ch));
      const fracs = [0.0, 0.14, 0.27, 0.41, 0.58, 1.0];
      let rMinClip = 0, rMaxClip = maxRow;
      if (!forceFull) {
        const bi = clamp(bandIdx, 0, 4);
        rMinClip = Math.round(fracs[bi] * (maxRow + 1));
        rMaxClip = Math.min(maxRow, Math.round(fracs[bi + 1] * (maxRow + 1)) - 1);
        if (bi === 4) rMaxClip = maxRow;
        if (rMinClip > rMaxClip) return;
      }

      lctx.save();
      lctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      if (forceFull) {
        lctx.clearRect(0, 0, W, H);
      } else {
        const y0 = rMinClip * ch;
        const yH = (rMaxClip - rMinClip + 1) * ch;
        lctx.clearRect(0, y0, W, yH);
        lctx.beginPath();
        lctx.rect(0, y0, W, yH);
        lctx.clip();
      }
      lctx.font = `600 ${Math.round(cw * 1.10)}px Consolas, "Cascadia Mono", monospace`;
      lctx.textAlign = "center";
      lctx.textBaseline = "middle";

      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const wCenter = this._windAt(W * 0.5, H * 0.28);
      const windMag = clamp(Math.abs(wCenter.wx) / 42, 0.25, 1.9);
      const windDir = clamp(wCenter.wx / 42, -1.2, 1.2);
      const bend = clamp(wCenter.wx * 0.52, -62, 68);
      const glowX = W * 0.52, glowY = H * 0.36;
      const glowMaxD = Math.hypot(W * 0.55, H * 0.48);

      for (let ti = 0; ti < this.trees.length; ti++) {
        const tr = this.trees[ti];
        if (tr.isDeep) continue;
        const isNear = tr.depth >= 0.70;
        if ((tier === "near" && !isNear) || (tier === "mid" && isNear)) continue;
        // 严格三层真遮挡：① 后层背景花云 -> ② 完整落地弯干与主枝 -> ③ 前层垂挂花云
        this._drawPuffBatch(lctx, tr.backPuffs, glowX, glowY, glowMaxD, windMag, windDir, bend, ar, false, tr.depth, rMinClip, rMaxClip);
        this._drawTreeWood(lctx, tr, bend, rMinClip, rMaxClip);
        this._drawPuffBatch(lctx, tr.frontPuffs, glowX, glowY, glowMaxD, windMag, windDir, bend, ar, true, tr.depth, rMinClip, rMaxClip);
      }
      lctx.restore();
    }

    _drawRoadShimmer(ctx, lStates) {
      const rCells = this._roadShimmerCells;
      if (!rCells.length) return;
      const cw = this.cw, ch = this.ch, th = this.theme, t = this.time;
      ctx.save();
      for (let i = 0; i < rCells.length; i++) {
        const rc = rCells[i];
        const ls = (rc.lampIdx >= 0 && rc.lampIdx < lStates.length) ? lStates[rc.lampIdx] : null;
        const bMul = ls ? (0.68 + 0.64 * ls.breath01) : 1.0;
        const tk = Math.floor(t * 1.6 + rc.phase);
        const hc = Math.floor(hash3(rc.col, rc.r, tk * 13 + 5) * 256);
        ctx.globalAlpha = rc.bgAlpha;
        ctx.fillStyle = rc.rgbStr;
        ctx.fillRect(rc.x0 - 0.25, rc.y0 - 0.25, cw + 0.5, ch + 0.5);
        ctx.fillStyle = th.lampCoreHex || "#FFF4D8";
        ctx.globalAlpha = clamp((0.18 + rc.lampLit * 0.58 * bMul) * rc.horFade, 0.08, 0.78);
        ctx.fillText(rc.lampLit * bMul > 0.42 ? (hc % 2 ? ":" : "*") : (hc % 2 ? "." : ":"), rc.cx0, rc.cy0 + 1);
      }
      ctx.restore();
    }

    // 分层绘制纯净细腻的 Round 3 原汁原味 ASCII 飘樱花瓣（targetDepth: 0=远树层 / 1=中树层 / 2=近树层，按景深穿插于各层树冠前后！）
    _drawPetalTier(ctx, targetDepth, activeLamps, ar) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      const pPal = [th.petalA, th.petalB, th.petalC];
      const pCharsFar = [".", "'", ","];
      const pCharsMid = ["*", "~", ";", "+"];
      const pCharsNear = ["*", "%", "#", "~"];
      const pTick = Math.floor(this.time * 2.5);
      const nActLamps = activeLamps.length;
      const fontMul = targetDepth === 0 ? 0.76 : (targetDepth === 1 ? 0.94 : 1.12);
      const glintHalfW = cw * (targetDepth === 2 ? 0.36 : 0.28);
      const glintHalfH = ch * (targetDepth === 2 ? 0.36 : 0.28);

      ctx.save();
      ctx.font = `600 ${Math.max(7, Math.round(cw * fontMul))}px Consolas, "Cascadia Mono", monospace`;
      for (let pi = 0; pi < this.petals.length; pi++) {
        const pt = this.petals[pi];
        if (pt.depth !== targetDepth) continue;
        const lRoll = hash3(pt.seed, pTick, 67);
        const shimmer = 0.65 + 0.35 * Math.sin(pt.phase);

        let petalLampGlow = 0;
        if (targetDepth >= 1) {
          for (let li = 0; li < nActLamps; li++) {
            const al = activeLamps[li];
            const dxP = pt.x - al.lx, dyP = pt.y - al.ly;
            const d2 = dxP * dxP + dyP * dyP;
            if (d2 < al.pr2) {
              const fp = 1 - Math.sqrt(d2) / al.pr;
              const gVal = fp * fp * al.str;
              if (gVal > petalLampGlow) petalLampGlow = gVal;
            }
          }
        }

        if (petalLampGlow > 0.14) {
          if (petalLampGlow > 0.26) {
            ctx.globalAlpha = clamp(petalLampGlow * 0.42, 0.12, 0.44);
            ctx.fillStyle = th.lampCoreHex || "#FFF4D8";
            ctx.fillRect(pt.x - glintHalfW, pt.y - glintHalfH, glintHalfW * 2, glintHalfH * 2);
          }
          ctx.globalAlpha = clamp(0.76 + petalLampGlow * 0.24, 0.74, 1.0);
          ctx.fillStyle = th.lampPetalHex || "#FFF2CC";
          ctx.fillText(petalLampGlow > 0.38 ? "*" : "+", pt.x, pt.y);
        } else if (targetDepth === 0) {
          // 远树层：细小轻盈，在深远雾气与远树枝梢间缓缓沉降
          ctx.globalAlpha = clamp(0.46 * shimmer, 0.22, 0.68);
          ctx.fillStyle = th.isBacklit ? th.blossomLo : th.blossomMid;
          ctx.fillText(pCharsFar[Math.floor(Math.abs(pt.phase)) % 3], pt.x, pt.y);
        } else if (targetDepth === 1) {
          // 中树层：穿行于中景樱树干、街灯与前景垂枝之间
          if (shimmer > 0.80) {
            ctx.globalAlpha = th.isBacklit ? 0.22 : 0.18;
            ctx.fillStyle = th.isBacklit ? th.blossomLo : th.petalB;
            ctx.fillRect(pt.x - glintHalfW * 0.85, pt.y - glintHalfH * 0.85, glintHalfW * 1.7, glintHalfH * 1.7);
          }
          ctx.globalAlpha = clamp(0.80 * shimmer, 0.44, 0.94);
          ctx.fillStyle = (ar > 0.001 && lRoll < 0.16 * ar) ? th.accents[pt.seed % 5] : (th.isBacklit ? th.blossomLo : pPal[pt.cIdx]);
          ctx.fillText(pCharsMid[Math.floor(Math.abs(pt.phase)) % 4], pt.x, pt.y);
        } else {
          // 近树层：自然比例飘落于前景，细腻 ASCII 活码韵味 + 柔微粉光，绝不贴脸糊大块！
          if (shimmer > 0.66) {
            ctx.globalAlpha = th.isBacklit ? 0.30 : 0.26;
            ctx.fillStyle = th.isBacklit ? th.blossomLo : th.petalB;
            ctx.fillRect(pt.x - glintHalfW, pt.y - glintHalfH, glintHalfW * 2, glintHalfH * 2);
          }
          ctx.globalAlpha = clamp(0.90 * shimmer, 0.58, 1.0);
          ctx.fillStyle = (ar > 0.001 && lRoll < 0.20 * ar) ? th.accents[pt.seed % 5] : pPal[pt.cIdx];
          ctx.fillText(pCharsNear[Math.floor(Math.abs(pt.phase)) % 4], pt.x, pt.y);
        }
      }
      ctx.restore();
    }

    _renderScene(ctx) {
      const W = this.width, H = this.height, cw = this.cw;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);

      // 1. 仅在种子/主题/尺寸等静态属性变化时烘焙真正静止的底座层
      if (this._backdropDirty) {
        this._bakeStaticBackdrop();
      }

      // 2. 刷新 12 盏固定路灯的实时呼吸相位与光晕参数
      this._updateLampStates();
      const lStates = this._lampStates || [];

      // 3. 均衡负载 10 槽流式实时刷新 Round 3 原汁原味逐格活码树冠（每帧仅刷 1/5 层，彻底消灭单帧卡顿尖峰，全冠每 10 帧完整刷新一次 ~6Hz，肉眼丝滑零撕裂！）
      const dtJump = Math.abs(this.time - this._lastCanopyStepTime);
      if (this._midDirty || this._nearDirty || dtJump >= 0.20) {
        this._renderLiveCanopyTier(this._midCanopyCanvas, this._midCanopyCtx, "mid", -1);
        this._renderLiveCanopyTier(this._nearCanopyCanvas, this._nearCanopyCtx, "near", -1);
        this._midDirty = false;
        this._nearDirty = false;
        this._bandCursor = 0;
      } else {
        const slot = this._bandCursor % 10;
        this._bandCursor++;
        const band = slot >> 1; // 0..4
        if ((slot & 1) === 0) {
          this._renderLiveCanopyTier(this._midCanopyCanvas, this._midCanopyCtx, "mid", band);
        } else {
          this._renderLiveCanopyTier(this._nearCanopyCanvas, this._nearCanopyCtx, "near", band);
        }
      }
      this._lastCanopyStepTime = this.time;

      ctx.font = `600 ${Math.round(cw * 1.10)}px Consolas, "Cascadia Mono", monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      const activeLamps = [];
      for (let li = 0; li < lStates.length; li++) {
        const ls = lStates[li];
        if (ls.pole.depth >= 0.19 && ls.power * ls.depthVis > 0.08) {
          const pr = ls.pole.petalGlowR;
          activeLamps.push({
            lx: ls.pole.lampX,
            ly: ls.pole.lampY + 26 * ls.pole.scale,
            pr, pr2: pr * pr,
            str: ls.power * ls.depthVis,
          });
        }
      }

      // ===== 严格 3D 景深穿插合成（让三层落樱真实从每一层樱树间飘落！） =====
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      // 层 1：静止底座（天幕 + 黑雾 + 固定公路 + 深远雾树 + 树脚幽影 + 12 盏灯柱）
      if (this._backdropCanvas) ctx.drawImage(this._backdropCanvas, 0, 0, W, H);
      // 层 2：远树层落樱（从深远樱树飘出，在中近景樱树之后轻盈沉降！）
      this._drawPetalTier(ctx, 0, activeLamps, ar);
      // 层 3：中景实时活码樱树层（每树三层遮挡 + 逐格跳动活码）
      if (this._midCanopyCanvas) ctx.drawImage(this._midCanopyCanvas, 0, 0, W, H);
      // 层 4：中树层落樱（穿行于中景树冠之后/前、前景主樱树之后，空间层次立现！）
      this._drawPetalTier(ctx, 1, activeLamps, ar);
      // 层 5：前景实时活码英雄樱树层（每树三层遮挡 + 逐格跳动活码）
      if (this._nearCanopyCanvas) ctx.drawImage(this._nearCanopyCanvas, 0, 0, W, H);
      // 层 6：路面灯池呼吸微码 + 景深排序穿梭车辆与路肩慢步行人 + 12 盏呼吸路灯柔雾光瀑与星芒
      this._drawRoadShimmer(ctx, lStates);
      this._drawStreetEntities(ctx);
      this._drawFixedLampGlows(ctx);
      // 层 7：近树层落樱（从前景英雄樱树自然飘出，过灯瞬间泛暖金星点！）
      this._drawPetalTier(ctx, 2, activeLamps, ar);
    }

    // 离线一次性烘焙轻量化复古色阶/色散胶片感 Patina（从已消网 _blurCanvas 采样，彻底消除 8.6x 直缩摩尔纹且稳态 0 次 getImageData！）
    _buildPatinaFrame(k, isBacklit) {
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
      const copy = this._patinaCopy;
      copy.set(d);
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
          const b = copy[i + 2] * (1 - driftMix) + copy[iR] * driftMix;
          const qR = Math.round(r * invStep) * step;
          const qG = Math.round(g * invStep) * step;
          const qB = Math.round(b * invStep) * step;
          const luma = r * 0.299 + g * 0.587 + b * 0.114;
          const biasG = (!isBacklit && luma < 78) ? 3.2 : 0;
          const biasR = (!isBacklit && luma > 135) ? 2.8 : 0;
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
      const k = this._mapBlurLevel(this.opts.blurLevel != null ? this.opts.blurLevel : 1.0);
      const kExtra = k > 1.25 ? clamp((k - 1.25) / (1.65 - 1.25), 0, 1) : 0;
      const isBacklit = Boolean(th.isBacklit);
      const bw = this._bufCanvas.width, bh = this._bufCanvas.height;
      this._renderScene(this._bufCtx);

      // 1. 三级渐进柔焦金字塔在小画布 _blurCanvas 上代数等价合并（与 Round 3 逐层叠加 100% 数学等价！）
      const a1 = clamp((k - 0.05) * 0.92, 0.10, 0.92);
      const mix2 = clamp((k - 0.24) * 0.96, 0, 0.86);
      const mix3 = clamp((k - 0.60) * 0.90, 0, 0.80) + kExtra * 0.14;

      let hasPatina = this._hasPatinaFrame;
      if (this._blurCtx) {
        const b1w = this._blurCanvas.width, b1h = this._blurCanvas.height;
        const hx = Math.max(0.5, this.cw * 0.5 * (b1w / W));
        const hy = Math.max(0.5, this.ch * 0.5 * (b1h / H));
        this._blurCtx.globalCompositeOperation = "source-over";
        this._blurCtx.globalAlpha = 1;
        this._blurCtx.imageSmoothingEnabled = true;
        this._blurCtx.drawImage(this._bufCanvas, 0, 0, b1w, b1h);
        // 零自绘拷贝 ping-pong 可分离 2D 半周期反相低通滤波 (0.5 X -> 0.5 Y = 精确 1/4 四象限等权)，彻底消除摩尔纹粗网格且极速无停顿！
        if (this._blurTmpCtx && this._blurTmpCanvas) {
          const tctx = this._blurTmpCtx;
          tctx.globalCompositeOperation = "source-over";
          tctx.imageSmoothingEnabled = true;
          tctx.globalAlpha = 1;
          tctx.drawImage(this._blurCanvas, 0, 0);
          tctx.globalAlpha = 0.5;
          tctx.drawImage(this._blurCanvas, hx, 0);
          tctx.globalAlpha = 1;
          this._blurCtx.globalAlpha = 1;
          this._blurCtx.drawImage(this._blurTmpCanvas, 0, 0);
          this._blurCtx.globalAlpha = 0.5;
          this._blurCtx.drawImage(this._blurTmpCanvas, 0, hy);
          this._blurCtx.globalAlpha = 1;
        }

        if (this._patinaDirty) {
          hasPatina = this._buildPatinaFrame(k, isBacklit);
          this._hasPatinaFrame = hasPatina;
          this._patinaDirty = false;
        }

        if (this._blur2Ctx && (mix2 > 0.01 || mix3 > 0.01)) {
          this._blur2Ctx.imageSmoothingEnabled = true;
          this._blur2Ctx.drawImage(this._blurCanvas, 0, 0, this._blur2Canvas.width, this._blur2Canvas.height);
          if (this._blur3Ctx && mix3 > 0.01) {
            this._blur3Ctx.imageSmoothingEnabled = true;
            this._blur3Ctx.drawImage(this._blur2Canvas, 0, 0, this._blur3Canvas.width, this._blur3Canvas.height);
          }
          const a12 = 1 - (1 - a1) * (1 - mix2);
          if (mix2 > 0.01 && a12 > 0.001) {
            this._blurCtx.globalAlpha = clamp(mix2 / a12, 0, 1);
            this._blurCtx.drawImage(this._blur2Canvas, 0, 0, b1w, b1h);
          }
          const a123 = 1 - (1 - a12) * (1 - Math.min(mix3, 0.96));
          if (mix3 > 0.01 && a123 > 0.001) {
            this._blurCtx.globalAlpha = clamp(mix3 / a123, 0, 1);
            this._blurCtx.drawImage(this._blur3Canvas, 0, 0, b1w, b1h);
            if (k > 0.90) {
              const offX = ((Math.min(k, 1.35) - 0.85) * 10) * (b1w / W);
              const offY = offX * 0.5;
              const pad1 = Math.ceil(Math.max(Math.abs(offX), Math.abs(offY)) + 2);
              this._blurCtx.globalAlpha = clamp((mix3 * 0.42) / a123, 0, 0.7);
              this._blurCtx.drawImage(this._blur3Canvas, offX - pad1, offY - pad1, b1w + pad1 * 2, b1h + pad1 * 2);
              this._blurCtx.drawImage(this._blur3Canvas, -offX - pad1, -offY - pad1, b1w + pad1 * 2, b1h + pad1 * 2);
            }
            if (kExtra > 0.001) {
              const off2 = (3.5 + kExtra * 5.5) * (b1w / W);
              const pad2 = Math.ceil(Math.abs(off2) + 2);
              this._blurCtx.globalAlpha = kExtra * 0.28;
              this._blurCtx.drawImage(this._blur3Canvas, off2 - pad2, -pad2, b1w + pad2 * 2, b1h + pad2 * 2);
              this._blurCtx.drawImage(this._blur3Canvas, -off2 - pad2, -pad2, b1w + pad2 * 2, b1h + pad2 * 2);
              this._blurCtx.drawImage(this._blur3Canvas, -pad2, off2 * 0.65 - pad2, b1w + pad2 * 2, b1h + pad2 * 2);
              this._blurCtx.drawImage(this._blur3Canvas, -pad2, -off2 * 0.65 - pad2, b1w + pad2 * 2, b1h + pad2 * 2);
            }
          }
          this._blurCtx.globalAlpha = 1;
        }
      }

      const vigKey = `${this.opts.theme}|${k.toFixed(3)}|${isBacklit ? 1 : 0}`;
      if (this._vigDirty || this._vigCacheKey !== vigKey) {
        this._rebuildVigCanvas(k, isBacklit);
        this._vigCacheKey = vigKey;
      }

      // 2. 在 _bufCanvas 上原地完成柔焦、Patina、夜辉与暗角合成（零清晰度损，大幅降低 1080p 像素混合带宽！）
      const bctx = this._bufCtx;
      bctx.save();
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.globalCompositeOperation = "source-over";
      bctx.imageSmoothingEnabled = true;

      const sharpA = clamp(1.0 - Math.max(0, k - 0.68) * 0.96, 0.10, 1.0) * (1 - kExtra * 0.75);
      if (sharpA < 0.999) {
        bctx.globalAlpha = 1 - sharpA;
        bctx.fillStyle = th.skyTop;
        bctx.fillRect(0, 0, bw, bh);
      }

      const aCombined = 1 - (1 - a1) * (1 - mix2) * (1 - Math.min(mix3, 0.96));
      if (this._blurCanvas && aCombined > 0.01) {
        bctx.globalAlpha = clamp(aCombined, 0.08, 0.98) + kExtra * 0.02;
        bctx.drawImage(this._blurCanvas, 0, 0, bw, bh);
      }
      if (hasPatina) {
        bctx.imageSmoothingEnabled = true;
        const patA = clamp(0.10 + k * 0.10, 0.08, 0.24) * (isBacklit ? 0.78 : 1.0) * (1 - mix2 * 0.65) * (1 - kExtra * 0.85);
        bctx.globalAlpha = patA;
        bctx.drawImage(this._patinaCanvas, 0, 0, bw, bh);
      }

      if (!isBacklit && this._blurCanvas) {
        const kGlow = Math.min(k, 1.30);
        const glowA = 0.16 + 0.14 * kGlow;
        bctx.globalCompositeOperation = "lighter";
        bctx.globalAlpha = clamp(glowA + 0.18, 0.24, 0.56);
        bctx.drawImage(this._blurCanvas, 0, 0, bw, bh);
      }

      if (this._vigCanvas) {
        bctx.globalCompositeOperation = "multiply";
        bctx.globalAlpha = 1;
        bctx.drawImage(this._vigCanvas, 0, 0, bw, bh);
      }
      bctx.restore();

      // 3. 主 1080p 画布仅执行 2 次操作（整帧不透明输出 + 颗粒/扫描线合一 Pattern，替代原 12 遍全屏混合与 360 行扫描线！）
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this._bufCanvas, 0, 0, W, H);
      const ovPat = isBacklit ? this._overlayPatternLight : this._overlayPatternDark;
      if (ovPat) {
        ctx.fillStyle = ovPat;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }

    _renderIfPaused() { if (this.paused && !this.disposed && this.trees.length) this.render(); }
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
        if (typeof console !== "undefined" && console.error) console.error("[AsciiSakuraTunnel]", err);
      }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop); else this.rafId = 0;
    };

    step(dt) { const s = clamp(dt || (1 / 60), 0.001, 0.05); this.time += s; this._stepWorld(s); }
    start() { if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") { this.lastTs = 0; this.lastRenderTs = 0; this.rafId = requestAnimationFrame(this._loop); } }
    setPaused(f) { const n = Boolean(f); if (this.paused === n) return this.paused; this.paused = n; if (n) { if (this.rafId && typeof cancelAnimationFrame !== "undefined") { cancelAnimationFrame(this.rafId); this.rafId = 0; } } else { this.lastTs = 0; this.lastRenderTs = 0; this.start(); } return this.paused; }
    setTheme(n) {
      this.opts.theme = n;
      this.theme = this._resolveTheme(n);
      this._buildThemeSprites();
      this._invalidateAllCaches();
      this._vigDirty = true;
      this._renderIfPaused();
    }
    // 切换随机种子：重排两侧接地樱树、三层花云与随机散步行人，固定双车道公路与 12 盏路灯绝不动摇！
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 1), 1, 99);
      if (this.opts.seed === next && this.trees.length) return;
      this.opts.seed = next;
      this._buildSeededSakura();
      this._refreshPetalPools();
      this._buildSeededPedestrians();
      this._invalidateAllCaches();
      this._renderIfPaused();
    }
    setSpeedScale(v) { const n = Number(v); this.opts.speedScale = clamp(Number.isFinite(n) ? n : 1.0, 0.2, 2.5); }
    setPetalCount(v) { this.opts.petalCount = clamp(Math.round(Number(v) || 240), 40, 480); this._syncPetals(); this._renderIfPaused(); }
    setRainDensity(v) { this.setPetalCount(v); }
    setTreeDensity(v) { this.opts.treeDensity = clamp(Math.round(Number(v) || 5), 2, 8); this._buildSeededSakura(); this._refreshPetalPools(); this._invalidateAllCaches(); this._renderIfPaused(); }
    setWindStrength(v) { this.opts.windStrength = clamp(Number(v) || 0.72, 0.1, 1.8); }
    setAccentRate(v) { const n = Number(v); this.opts.accentRate = clamp(Number.isFinite(n) ? n : 1.0, 0, 2.5); this._invalidateAllCaches(); this._renderIfPaused(); }
    setPointerEnabled(f) { this.opts.pointer = Boolean(f); if (!f) this.pointer.active = false; }
    setCopyBlur(f) { const _n = Boolean(f), _chg = this.opts.copyBlur !== _n; this.opts.copyBlur = _n; if (_chg && this.width && this.height) { const _d = _n ? 1 : Math.min(2, this.opts.dpr || 1); const _tw = Math.round(this.width * _d), _th = Math.round(this.height * _d); if (this.canvas.width !== _tw || this.canvas.height !== _th) { this.canvas.width = _tw; this.canvas.height = _th; this.ctx.setTransform(_d, 0, 0, _d, 0, 0); } } this._invalidateAllCaches(); this._renderIfPaused(); }
    setBlurLevel(v) { const n = Number(v); this.opts.blurLevel = clamp(Number.isFinite(n) ? n : 1.0, 0.10, 1.60); this._patinaDirty = true; this._vigDirty = true; this._renderIfPaused(); }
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
      this._onClick = (e) => {
        if (!this.opts.pointer) return;
        const r = this.canvas.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top;
        if (nx < 0 || ny < 0 || nx > r.width || ny > r.height) return;
        const burstN = Math.min(26, this.petals.length);
        for (let i = 0; i < burstN; i++) {
          const idx = Math.floor(Math.random() * this.petals.length);
          Object.assign(this.petals[idx], this._makePetal(false, { x: nx, y: Math.min(ny, this.height * 0.45) }));
        }
      };
      this._onLeave = () => { this.pointer.active = false; };
      this._onResize = () => this.resize();
      window.addEventListener("pointermove", this._onMove);
      window.addEventListener("mousemove", this._onMove);
      window.addEventListener("pointerdown", this._onClick);
      window.addEventListener("pointerleave", this._onLeave);
      window.addEventListener("resize", this._onResize);
    }

    destroy() {
      this.disposed = true;
      if (this.rafId && typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(this.rafId);
      if (typeof window !== "undefined" && this._onMove) {
        window.removeEventListener("pointermove", this._onMove);
        window.removeEventListener("mousemove", this._onMove);
        window.removeEventListener("pointerdown", this._onClick);
        window.removeEventListener("pointerleave", this._onLeave);
        window.removeEventListener("resize", this._onResize);
      }
    }
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiCherryRainEngine, THEMES, ROAD_SPEC };
  globalScope.AsciiCherryRainEngine = AsciiCherryRainEngine;
})(typeof window !== "undefined" ? window : globalThis);
