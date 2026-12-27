/**
 * ASCII Chinese Shanshui Misty Lake & Five Cranes Engine v6 — 12 · 烟雨孤鹤与水墨山水长卷
 * ---------------------------------------------------------------------------
 * 100% Original widescreen oriental ink-wash scroll wallpaper:
 * - High-contrast figure-ground separation across ALL 4 themes (including deep cool/plum
 *   mountains vs luminous warm-ivory / pearl / moon-silver cranes with soft feather-rim
 *   halos, vivid cinnabar crowns & golden legs on the 3 dark themes, plus xuan_paper!)
 * - Soft flat-topped / gently domed Chinese Shanshui peaks (super-Gaussian p = 2.6..3.2
 *   + smax smooth union, zero spiky cones, wet-ink underwash & wide misty outer halos,
 *   seamlessly melting into the winding shoreline mist with zero hard horizon lines)
 * - Deterministic 99-seed Shanshui composition library (Mulberry32 PRNG, setSeed(1..99)):
 *   varies mountain layout archetypes (left/right dominant, central massif, twin peaks),
 *   cloud/shoreline curves, reed clusters, 3 lakeside cranes & 2 sky cranes with 100%
 *   reproducibility per seed
 * - Landscape-first all-aspect responsive layout anchored to min(W/44, sqrt(H)*0.44)
 */

(function (globalScope) {
  "use strict";

  const SKIN_RAMP = ":;t%SX8#@";
  const EDGE_HEAVY = ":;";
  const EDGE_LIGHT = ".',";
  const CLOUD_RAMP = ":;~t%S";
  const SUBSAMPLES = [0.5, 0.5, 0.24, 0.28, 0.76, 0.28, 0.24, 0.72, 0.76, 0.72];

  const THEMES = {
    ink_mist: {
      // 烟雨素墨：深沉冷调墨青黛山影 + 皎洁月白丹顶鹤（保持经典白鹤主色与清透羽晕）
      isLight: false,
      skyTop: "#05080F", skyMid: "#0B1320", skyHor: "#162436", crushBase: [-1, 0, 2],
      grid: "rgba(184, 212, 236, 0.015)", moonRGB: "210,232,248",
      fogVeilRGB: "152,188,218", fogVeilAlpha: 0.17,
      washRGB: ["26,46,74", "26,48,76", "48,84,130"],
      peakCells: [
        // 远山(0)：清冷远青黛（轮廓完整清晰，色相向冷青退远）
        ["#152840", "#1C3452", "#234166", "#2C507C", "#366092", "#4272AA"],
        // 中山(1)：清朗墨青（稳居中间阶梯，与近山拉开清晰间隔）
        ["#18304E", "#203F64", "#294F7B", "#336094", "#3E72AE", "#4B86C8"],
        // 近山(2)：最明显立体（抵消画面边缘暗角，前景饱满明朗！）
        ["#2E5684", "#3B6CA2", "#4982C0", "#5998DC", "#6BAEF2", "#80C4FF"],
      ],
      edgeHi: "#B6DAF2", edgeLo: "#5E84A4",
      skinHi: "#CEE8FA", skinLo: "#7298B8",
      // 烟雨素墨 5 档对比跳异色：[丹顶朱砂, 泥金琥珀, 石青冷碧, 淡紫烟岚, 月白亮闪]
      accents: ["#FF5E42", "#FFD65A", "#46F5E4", "#BC92FF", "#FFFBF0"],
      cloudCells: ["#111D2C", "#192A3E", "#243B54", "#324F6E", "#44678A", "#5B82A8"],
      cloudHi: "#CFE4F6", cloudMid: "#89ACC6", cloudLo: "#48657E",
      waterCells: ["#050910", "#09101A", "#0D1826", "#132234"], waterGlyph: "#6D8FA8",
      // 皎洁白鹤身 + 清透雪白羽晕 + 朱砂红顶 + 鎏金长腿
      craneCells: ["#B4C2CE", "#C9D5DF", "#DCE5ED", "#ECF1F6", "#F6F9FB", "#FFFFFF"],
      craneSkinHi: "#FFFFFF", craneSkinLo: "#DCE6F0", craneHaloRGB: "230,242,255",
      crownRed: "#FF4A34", beakCol: "#FFE078", legCol: "#FFD658",
      wingDark: "#0F161E", wingEdge: "#C4D0DC",
      reedCol: "#4D7274", reedPlume: "#C6D8D4", wakeRGB: [182, 224, 220],
    },
    jade_dawn: {
      // 青碧晓雾：深沉冷调松青碧黛山影 vs 晨曦暖珍珠白鹤（冷碧深山 vs 暖白光鹤）
      isLight: false,
      skyTop: "#030B0B", skyMid: "#081C1C", skyHor: "#123230", crushBase: [-3, 3, 2],
      grid: "rgba(128, 224, 206, 0.015)", moonRGB: "194,244,232",
      fogVeilRGB: "132,214,200", fogVeilAlpha: 0.17,
      washRGB: ["16,52,52", "18,58,56", "34,100,96"],
      peakCells: [
        // 远山(0)：清雅远松碧
        ["#0D2A2A", "#133837", "#1A4846", "#215956", "#2A6C68", "#34807B"],
        // 中山(1)：润泽青碧
        ["#113231", "#184241", "#205452", "#296865", "#347D79", "#40938E"],
        // 近山(2)：明朗立体近松碧（抵消边缘暗角，单调递进）
        ["#225C5A", "#2E7470", "#3B8E89", "#4AA8A2", "#5BC2BB", "#6FDAD2"],
      ],
      edgeHi: "#A6ECE0", edgeLo: "#4E948A",
      skinHi: "#C2F5EC", skinLo: "#60ACA2",
      // 青碧晓雾 5 档对比跳异色：[朝霞暖橘, 晨光流金, 碧玉清青, 烟岚浅紫, 露白银光]
      accents: ["#FF6B44", "#FFE066", "#4EFFC4", "#C894FF", "#FFF8F0"],
      cloudCells: ["#0B2020", "#123030", "#1B4442", "#265C58", "#357772", "#49968F"],
      cloudHi: "#CAF4EC", cloudMid: "#7CBFB6", cloudLo: "#3E746E",
      waterCells: ["#040F10", "#07191A", "#0B2526", "#113334"], waterGlyph: "#64B4A6",
      // 晨曦暖珍珠白鹤身 + 暖桃金羽晕 + 朱砂红顶 + 暖金长腿
      craneCells: ["#AA968C", "#C6B2A6", "#E0CDC2", "#F2E4DA", "#FBF3EC", "#FFFBF6"],
      craneSkinHi: "#FFF9F2", craneSkinLo: "#F0DDD0", craneHaloRGB: "255,236,216",
      crownRed: "#FF4A32", beakCol: "#FFE07A", legCol: "#FFD85C",
      wingDark: "#0E1618", wingEdge: "#CFBDB2",
      reedCol: "#3E8470", reedPlume: "#C6E8DC", wakeRGB: [174, 240, 224],
    },
    amber_dusk: {
      // 残阳秋苇：深沉暮色褐紫/赭紫山影 vs 通透皎洁月银冰白鹤（暖深暮山 vs 冷银皎鹤）
      isLight: false,
      skyTop: "#0B0609", skyMid: "#1B1016", skyHor: "#321C22", crushBase: [5, 1, 2],
      grid: "rgba(232, 182, 152, 0.015)", moonRGB: "252,196,154",
      fogVeilRGB: "212,158,136", fogVeilAlpha: 0.16,
      washRGB: ["52,28,42", "56,30,44", "98,56,76"],
      peakCells: [
        // 远山(0)：幽远暮紫
        ["#24141D", "#301B28", "#3E2334", "#4E2D42", "#5F3851", "#724462"],
        // 中山(1)：沉润秋褐紫
        ["#2D1825", "#3C2132", "#4D2B40", "#603650", "#744361", "#8A5174"],
        // 近山(2)：朗润近赭紫（抵消边缘暗角，单调递进）
        ["#522E43", "#683C56", "#804B6B", "#9A5C81", "#B46E98", "#CE82B0"],
      ],
      edgeHi: "#F0BEB4", edgeLo: "#94666C",
      skinHi: "#F8D4CC", skinLo: "#AE7C82",
      // 残阳秋苇 5 档对比跳异色：[晚霞绯红, 远潭冷青, 鎏金残阳, 暮天星蓝, 暖白苇花]
      accents: ["#FF4A38", "#48F0D8", "#FFE668", "#74C4FF", "#F4FAFF"],
      cloudCells: ["#24141C", "#341D28", "#472836", "#5E3647", "#78485C", "#965E74"],
      cloudHi: "#F2D4CA", cloudMid: "#C49590", cloudLo: "#754E54",
      waterCells: ["#0C070A", "#140C10", "#1E1218", "#291A22"], waterGlyph: "#B48A84",
      // 月银冰白鹤身 + 清透霜银羽晕 + 朱砂红顶 + 鎏金长腿
      craneCells: ["#92A4B6", "#B2C4D4", "#CFE0EC", "#E4F0F8", "#F3F9FD", "#FFFFFF"],
      craneSkinHi: "#FFFFFF", craneSkinLo: "#D8E8F5", craneHaloRGB: "224,244,255",
      crownRed: "#FF4430", beakCol: "#FFE480", legCol: "#FFE066",
      wingDark: "#14101A", wingEdge: "#BCCEDB",
      reedCol: "#826856", reedPlume: "#E8D2BE", wakeRGB: [228, 212, 206],
    },
    xuan_paper: {
      // 素宣烟雨白底国画配色：保留主人满意的宣纸水墨质感！
      isLight: true,
      skyTop: "#EFEFE9", skyMid: "#F4F4EE", skyHor: "#E7EAE4", crushBase: [0, 0, 0],
      grid: "rgba(40, 48, 56, 0.020)", moonRGB: "255,254,248",
      fogVeilRGB: "248,249,244", fogVeilAlpha: 0.62,
      washRGB: ["92,106,118", "44,54,64", "28,36,44"],
      peakCells: [
        // 远山(0)：清晰远黛青墨（相对宣纸天幕 ΔL ≈ -45..-56，绝不白茫茫！）
        ["#9BA8B4", "#8A98A6", "#788896", "#667686", "#556575", "#445464"],
        // 中山(1)：清朗中墨（相对宣纸天幕 ΔL ≈ -80..-96，均匀递进！）
        ["#687480", "#525E6A", "#3F4A56", "#2E3842", "#202830", "#141A20"],
        // 近山(2)：浓焦近墨（相对宣纸天幕 ΔL ≈ -135..-150，扎实立体！）
        ["#5E6872", "#424B54", "#2C343C", "#1B2128", "#10141A", "#07090C"],
      ],
      edgeHi: "#3E4A56", edgeLo: "#748290",
      skinHi: "#10161D", skinLo: "#44505C",
      // 素宣烟雨 5 档矿彩跳异色：[朱砂印红, 赭石泥金, 石青苍绿, 花青群青, 浓焦玄墨]
      accents: ["#C83824", "#A87424", "#1C7C78", "#2B5CA8", "#11151B"],
      // 素宣烟雨云雾采用极浅银灰字符块：轻盈通透不发黑，同时保留细腻可见的流云活码质感！
      cloudCells: ["#EFF1EF", "#F4F5F3", "#F8F9F7", "#FBFCFA", "#FDFDFC", "#FFFFFF"],
      cloudHi: "#A8B0B8", cloudMid: "#BEC5CC", cloudLo: "#D2D7DC",
      waterCells: ["#DCE2E4", "#E2E7E8", "#E8ECEC", "#EDF0EF"], waterGlyph: "#72828C",
      // 素宣烟雨白底仙鹤：以经典黑白水墨灰白为主，仅在羽身带极轻一点点淡青绿微韵，保留朱砂红顶与金黄长腿！
      craneCells: ["#B4BEB9", "#C3CCC8", "#D1DAD6", "#DFE6E3", "#ECEFED", "#F5F7F6"],
      craneSkinHi: "#232B29", craneSkinLo: "#5E6966", craneHaloRGB: "248,252,250",
      crownRed: "#D4321E", beakCol: "#B88422", legCol: "#C88E24",
      wingDark: "#212625", wingEdge: "#4A5250",
      reedCol: "#4A5C56", reedPlume: "#76827E", wakeRGB: [92, 108, 118],
    },
  };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  // 平滑并集（避免多座平顶山相加产生尖角猫耳，自然连成端庄起伏的中国画微平顶山脉！）
  function smax(a, b, k) {
    const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1);
    return b * h + a * (1 - h) + k * h * (1 - h);
  }
  function hash3(a, b, c) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  // Mulberry32 确定性 PRNG：保证 1–99 号种子 100% 确定复现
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
    return Math.hypot(px - (ax + t * sx), py - (ay + t * sy));
  }
  function distSeg2(px, py, ax, ay, bx, by) {
    const sx = bx - ax, sy = by - ay, len2 = sx * sx + sy * sy + 1e-6;
    let t = ((px - ax) * sx + (py - ay) * sy) / len2;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    const dx = px - (ax + t * sx), dy = py - (ay + t * sy);
    return dx * dx + dy * dy;
  }
  function bakeQuadBezier(ax, ay, cx, cy, bx, by, steps, r0, r1) {
    const pts = new Float32Array((steps + 1) * 2);
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    const maxR = Math.max(r0, r1);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, mt = 1 - t;
      const x = mt * mt * ax + 2 * mt * t * cx + t * t * bx;
      const y = mt * mt * ay + 2 * mt * t * cy + t * t * by;
      pts[i * 2] = x; pts[i * 2 + 1] = y;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    return { pts, steps, r0, r1, minX: minX - maxR, maxX: maxX + maxR, minY: minY - maxR, maxY: maxY + maxR };
  }
  function queryPoly(px, py, poly) {
    if (px < poly.minX || px > poly.maxX || py < poly.minY || py > poly.maxY) return null;
    const pts = poly.pts, N = poly.steps;
    let bestD2 = 1e9, bestT = 0;
    for (let i = 0; i < N; i++) {
      const d2 = distSeg2(px, py, pts[i * 2], pts[i * 2 + 1], pts[i * 2 + 2], pts[i * 2 + 3]);
      if (d2 < bestD2) { bestD2 = d2; bestT = (i + 0.5) / N; }
    }
    const rad = poly.r0 + (poly.r1 - poly.r0) * bestT;
    if (bestD2 > rad * rad) return null;
    return { d: Math.sqrt(bestD2), t: bestT, rad };
  }
  // 计算点到二次贝塞尔曲线的最短距离及曲线参数 t（用于雕琢仙鹤优美 S 颈与弧形羽翼！）
  function distQuadBezier(px, py, ax, ay, cx, cy, bx, by, steps) {
    let bestD = 1e9, bestT = 0;
    let prevX = ax, prevY = ay;
    const N = steps || 6;
    for (let i = 1; i <= N; i++) {
      const t = i / N, mt = 1 - t;
      const nx = mt * mt * ax + 2 * mt * t * cx + t * t * bx;
      const ny = mt * mt * ay + 2 * mt * t * cy + t * t * by;
      const d = distSeg(px, py, prevX, prevY, nx, ny);
      if (d < bestD) { bestD = d; bestT = (i - 0.5) / N; }
      prevX = nx; prevY = ny;
    }
    return { d: bestD, t: bestT };
  }

  class AsciiCraneMistEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.opts = Object.assign({
        theme: "xuan_paper", seed: 54, speedScale: 0.52, showReeds: true, accentRate: 1.05,
        pointer: true, copyBlur: true, blurLevel: 1.0, blockScale: 1.0,
        brightness: 1.0, targetFps: 60, autoStart: true,
        dpr: (typeof window !== "undefined" ? window.devicePixelRatio : 1) || 1,
        width: null, height: null,
      }, options || {});

      this.opts.seed = clamp(Math.round(Number(this.opts.seed) || 54), 1, 99);
      this.theme = THEMES[this.opts.theme] || THEMES.xuan_paper;
      this.time = 0; this.paused = false; this.disposed = false;
      this.rafId = 0; this.lastTs = 0; this.lastRenderTs = 0;
      this.width = 0; this.height = 0;
      this.cw = 13; this.ch = 17; this.cols = 0; this.rows = 0;
      this.craneCw = 9; this.craneCh = 12;
      this.energy = new Float32Array(0); this.energyTmp = new Float32Array(0);
      this.pointer = { x: 0, y: 0, active: false };
      this.birds = []; this.cranes = []; this.flyers = []; this.reeds = [];
      this.ecoStats = { takeoffs: 0, landings: 0 };
      this._ecoCooldown = 5.0;
      this._nextBirdId = 1;
      this.peakLayers = []; this.cloudBands = []; this.shoreCfg = null;
      this._simRng = () => Math.random();
      this._bufCanvas = null; this._bufCtx = null; this._compCanvas = null; this._compCtx = null;
      this._blurCanvas = null; this._blurCtx = null;
      this._blurTmpCanvas = null; this._blurTmpCtx = null;
      this._blur2Canvas = null; this._blur2Ctx = null; this._blur3Canvas = null; this._blur3Ctx = null;
      this._patinaCanvas = null; this._patinaCtx = null; this._grainCanvas = null; this._grainPattern = null;
      this._grainScanCanvas = null; this._grainScanPattern = null;
      this._skyBgCanvas = null; this._skyBgCtx = null;
      this._waterBaseCanvas = null; this._waterBaseCtx = null;
      this._fogSpriteCanvas = null; this._craneHaloSpriteCanvas = null;
      this._crushCanvas = null; this._scanlineCanvas = null; this._scanlinePattern = null;
      this._peakCaches = [null, null, null];
      this._cloudCaches = [null, null, null, null];
      this._wakeLUT = [];
      this._frameIdx = 0;
      this._patinaDirty = true;
      this._cachesDirty = true;
      this._spritesDirty = true;
      this._crushDirty = true;

      this._initBuffers();
      this._buildLayout();
      this.resize(this.opts.width, this.opts.height);
      this._initWorld();
      this._bindEvents();
      this.setBrightness(this.opts.brightness);
      this.render();
      if (this.opts.autoStart !== false) this.start();
    }

    _simRand(lo, hi) { return lo + this._simRng() * (hi - lo); }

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
          img.data[i] = 2; img.data[i + 1] = 2; img.data[i + 2] = 2;
          img.data[i + 3] = Math.floor(hash3(p & 127, p >> 7, 439) * 16);
        }
        gctx.putImageData(img, 0, 0);
        this._grainCanvas = grain;
        this._grainScanCanvas = null;
      }
      this._bufCanvas = this._makeOffscreen(320, 240); this._bufCtx = this._bufCanvas ? this._bufCanvas.getContext("2d") : null;
      this._compCanvas = this._makeOffscreen(320, 240); this._compCtx = this._compCanvas ? this._compCanvas.getContext("2d") : null;
      this._blurCanvas = this._makeOffscreen(160, 120); this._blurCtx = this._blurCanvas ? this._blurCanvas.getContext("2d") : null;
      this._blurTmpCanvas = this._makeOffscreen(160, 120); this._blurTmpCtx = this._blurTmpCanvas ? this._blurTmpCanvas.getContext("2d") : null;
      this._blur2Canvas = this._makeOffscreen(80, 60); this._blur2Ctx = this._blur2Canvas ? this._blur2Canvas.getContext("2d") : null;
      this._blur3Canvas = this._makeOffscreen(48, 32); this._blur3Ctx = this._blur3Canvas ? this._blur3Canvas.getContext("2d") : null;
      this._patinaCanvas = this._makeOffscreen(144, 82); this._patinaCtx = this._patinaCanvas ? this._patinaCanvas.getContext("2d", { willReadFrequently: true }) : null;
      this._skyBgCanvas = this._makeOffscreen(320, 240); this._skyBgCtx = this._skyBgCanvas ? this._skyBgCanvas.getContext("2d") : null;
      this._waterBaseCanvas = this._makeOffscreen(320, 240); this._waterBaseCtx = this._waterBaseCanvas ? this._waterBaseCanvas.getContext("2d") : null;
      this._fogSpriteCanvas = this._makeOffscreen(128, 128);
      this._craneHaloSpriteCanvas = this._makeOffscreen(128, 128);
      this._crushCanvas = this._makeOffscreen(320, 240);
      this._scanlineCanvas = null;
      for (let i = 0; i < 3; i++) {
        const c = this._makeOffscreen(320, 240);
        this._peakCaches[i] = c ? { canvas: c, ctx: c.getContext("2d"), dirty: true } : null;
      }
      for (let i = 0; i < 4; i++) {
        const c = this._makeOffscreen(320, 240);
        this._cloudCaches[i] = c ? { canvas: c, ctx: c.getContext("2d"), dirty: true } : null;
      }
    }

    _invalidateAllCaches(resetPatina) {
      this._cachesDirty = true;
      for (let i = 0; i < 3; i++) {
        if (this._peakCaches[i]) { this._peakCaches[i].dirty = true; this._peakCaches[i].washGrad = null; }
      }
      for (let i = 0; i < 4; i++) if (this._cloudCaches[i]) this._cloudCaches[i].dirty = true;
      if (resetPatina !== false) this._patinaDirty = true;
    }

    _rebuildThemeSprites() {
      const th = this.theme;
      this._spritesDirty = false;
      // 1. 预建 32 档涟漪颜色 LUT（零每帧字符串拼接）
      const wr = th.wakeRGB;
      this._wakeLUT = new Array(32);
      for (let i = 0; i < 32; i++) {
        const a = Math.min(0.62, (i / 31) * 0.62);
        this._wakeLUT[i] = `rgba(${wr[0]},${wr[1]},${wr[2]},${a.toFixed(2)})`;
      }
      // 2. 预烘焙径向雾晕精灵图（稳态 0 createRadialGradient）
      if (this._fogSpriteCanvas) {
        const fctx = this._fogSpriteCanvas.getContext("2d");
        fctx.clearRect(0, 0, 128, 128);
        const g = fctx.createRadialGradient(64, 64, 3.8, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.fogVeilRGB},1)`);
        g.addColorStop(0.52, `rgba(${th.fogVeilRGB},0.48)`);
        g.addColorStop(1, `rgba(${th.fogVeilRGB},0)`);
        fctx.fillStyle = g;
        fctx.fillRect(0, 0, 128, 128);
      }
      // 3. 预烘焙鹤羽柔光晕精灵图（稳态 0 createRadialGradient）
      if (this._craneHaloSpriteCanvas && th.craneHaloRGB) {
        const hctx = this._craneHaloSpriteCanvas.getContext("2d");
        hctx.clearRect(0, 0, 128, 128);
        const g = hctx.createRadialGradient(64, 64, 5.1, 64, 64, 64);
        g.addColorStop(0, `rgba(${th.craneHaloRGB},1)`);
        g.addColorStop(0.52, `rgba(${th.craneHaloRGB},0.42)`);
        g.addColorStop(1, `rgba(${th.craneHaloRGB},0)`);
        hctx.fillStyle = g;
        hctx.fillRect(0, 0, 128, 128);
      }
    }

    _mapBlurLevel(raw) {
      const u = clamp(Number.isFinite(raw) ? raw : 1.0, 0.10, 1.60);
      const sOld = 1.22;
      const kMax = 1.684; // Math.max(1.65, Number((sOld * 1.38).toFixed(3)))
      if (u <= 1.0) return 0.10 + ((u - 0.10) / 0.90) * (sOld - 0.10);
      return sOld + ((u - 1.0) / 0.60) * (kMax - sOld);
    }

    _rebuildCrushCache() {
      this._crushDirty = false;
      if (!this._crushCanvas || !this.theme || this.theme.isLight) return;
      const cw = this._crushCanvas.width, ch = this._crushCanvas.height;
      const cctx = this._crushCanvas.getContext("2d");
      const k = this._mapBlurLevel(this.opts.blurLevel != null ? this.opts.blurLevel : 1.0);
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

    _rebuildStaticSceneCaches() {
      this._cachesDirty = false;
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme, lakeY = this.lakeY;
      // 1. 预烘焙天空渐变 + 月光晕 + 细网格
      if (this._skyBgCanvas && this._skyBgCtx) {
        const sctx = this._skyBgCtx;
        sctx.save();
        sctx.setTransform(this._skyBgCanvas.width / W, 0, 0, this._skyBgCanvas.height / H, 0, 0);
        const sky = sctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, th.skyTop);
        sky.addColorStop(0.42, th.skyMid);
        sky.addColorStop(0.68, th.skyHor);
        sky.addColorStop(1, th.waterCells[0]);
        sctx.fillStyle = sky; sctx.fillRect(0, 0, W, H);
        if (!th.isLight) {
          sctx.save(); sctx.globalCompositeOperation = "lighter";
          const mgG = sctx.createRadialGradient(W * 0.50, H * 0.22, 8, W * 0.50, H * 0.22, Math.min(W, H) * 0.38);
          mgG.addColorStop(0, `rgba(${th.moonRGB},0.17)`); mgG.addColorStop(0.45, `rgba(${th.moonRGB},0.05)`); mgG.addColorStop(1, `rgba(${th.moonRGB},0)`);
          sctx.fillStyle = mgG; sctx.fillRect(0, 0, W, H);
          sctx.restore();
        }
        sctx.restore();
      }
      // 2. 预烘焙静湖底色块（动态波纹 ~ / . 仍在 _renderScene 实时 60Hz 绘制）
      if (this._waterBaseCanvas && this._waterBaseCtx) {
        const wctx = this._waterBaseCtx;
        wctx.save();
        wctx.setTransform(1, 0, 0, 1, 0, 0);
        wctx.clearRect(0, 0, this._waterBaseCanvas.width, this._waterBaseCanvas.height);
        wctx.setTransform(this._waterBaseCanvas.width / W, 0, 0, this._waterBaseCanvas.height / H, 0, 0);
        const waterStartRow = Math.max(0, Math.floor((lakeY - H * 0.08) / ch));
        for (let r = waterStartRow; r < this.rows; r++) {
          const y0 = r * ch, py = y0 + ch * 0.5;
          for (let col = 0; col < this.cols; col++) {
            const x0 = col * cw, px = x0 + cw * 0.5;
            const localS = this._shoreY(px);
            const distFromShore = py - localS;
            const waterFade = smoothstep(-H * 0.03, H * 0.14, distFromShore);
            if (waterFade <= 0.20) continue;
            const depth = clamp(distFromShore / (H - lakeY + 1), 0, 1);
            wctx.fillStyle = th.waterCells[clamp(Math.floor((1 - depth) * 3.6), 0, 3)];
            wctx.globalAlpha = clamp((waterFade - 0.20) * 0.95, 0, 0.84);
            wctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
          }
        }
        wctx.restore();
      }
    }

    // 99 号确定性中国山水随机种子库 v2.8：
    // - 6 种鲜明国画山峰体型（slender_spire / crag_mesa / stepped_terrace / skewed_bluff / broad_ridge / twin_saddle），彻底去馒头化；
    // - 远山 1/2/3/4 峰多变气象 + 同层严格「相邻反撞脸」硬约束（绝不相邻同型，高低/宽窄/陡坡朝向差异显著）+ 跨层防克隆；
    _buildLayout() {
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 151 + 37);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);
      const SHAPES = ["slender_spire", "crag_mesa", "stepped_terrace", "skewed_bluff", "broad_ridge", "twin_saddle"];

      const makeTypedPeak = (shapeKind, c, h, steepSide, opts) => {
        const o = opts || {};
        const side = steepSide === 1 || steepSide === -1 ? steepSide : (rng() < 0.5 ? -1 : 1);
        let wl, wr, plat = 0.24, tilt = 0, terraceH = 0.54, terraceW = 0.58, saddleRatio = 0.68;
        if (shapeKind === "slender_spire") {
          // 修长秀峰 / 瘦峭钝石顶：窄而高挺，斜削石顶 + 硬朗陡壁
          const wBase = o.w != null ? o.w : sRand(0.054, 0.088);
          const asym = sRand(1.15, 1.55);
          wl = side < 0 ? wBase : wBase * asym;
          wr = side < 0 ? wBase * asym : wBase;
          plat = sRand(0.14, 0.22);
          tilt = side * sRand(0.06, 0.12);
        } else if (shapeKind === "crag_mesa") {
          // 硬朗方肩崖峰：微斜阔平石顶 + 一侧陡崖一侧缓坡拖尾
          const wSteep = o.w != null ? o.w * 0.72 : sRand(0.072, 0.105);
          const wGentle = wSteep * sRand(1.75, 2.45);
          wl = side < 0 ? wSteep : wGentle;
          wr = side < 0 ? wGentle : wSteep;
          plat = sRand(0.32, 0.44);
          tilt = side * sRand(0.04, 0.09);
        } else if (shapeKind === "stepped_terrace") {
          // 折肩错台峰：主峰硬朗挺拔，半山腰折出一级清晰石台/副肩
          const wSteep = o.w != null ? o.w * 0.78 : sRand(0.080, 0.115);
          const wStep = wSteep * sRand(1.85, 2.40);
          wl = side < 0 ? wSteep : wStep;
          wr = side < 0 ? wStep : wSteep;
          plat = sRand(0.18, 0.26);
          terraceH = sRand(0.48, 0.64);
          terraceW = sRand(0.46, 0.62);
          tilt = side * sRand(0.03, 0.07);
        } else if (shapeKind === "skewed_bluff") {
          // 强非对称峭壁长坡：左右坡宽比 2.2x–3.6x，一面斧劈峭壁一面舒展斜脊
          const wSteep = o.w != null ? o.w * 0.56 : sRand(0.052, 0.082);
          const ratio = sRand(2.25, 3.55);
          wl = side < 0 ? wSteep : wSteep * ratio;
          wr = side < 0 ? wSteep * ratio : wSteep;
          plat = sRand(0.12, 0.20);
          tilt = side * sRand(0.05, 0.10);
        } else if (shapeKind === "broad_ridge") {
          // 矮胖绵延卧岭：宽阔低缓，带 2–3 处硬朗微折起伏
          const wBase = o.w != null ? Math.max(0.17, o.w) : sRand(0.175, 0.275);
          wl = wBase * sRand(0.88, 1.15);
          wr = wBase * sRand(0.88, 1.15);
          plat = sRand(0.36, 0.50);
          tilt = side * sRand(0.02, 0.06);
        } else {
          // twin_saddle：高低不对称双脊马鞍峰（一高一矮、一陡一缓）
          const wBase = o.w != null ? o.w : sRand(0.115, 0.165);
          wl = wBase * (side < 0 ? 0.85 : 1.25);
          wr = wBase * (side < 0 ? 1.25 : 0.85);
          plat = sRand(0.14, 0.22);
          saddleRatio = sRand(0.62, 0.76);
          tilt = side * sRand(0.04, 0.08);
        }
        return {
          shapeKind,
          c: clamp(c, -0.04, 1.04),
          wl: clamp(wl, 0.048, 0.30),
          wr: clamp(wr, 0.048, 0.30),
          h: clamp(h, 0.14, 0.45),
          steepSide: side,
          plat, tilt, terraceH, terraceW, saddleRatio,
          phase: sRand(0, 6.28),
        };
      };

      // 同层严苛「相邻反撞脸」校验器：排序后强制相邻不同型 + 高/宽差异达标 + 陡坡朝向交错
      const enforceAntiClone = (peaks, hLo, hHi, ensureLayerRange) => {
        peaks.sort((a, b) => a.c - b.c);
        for (let i = 1; i < peaks.length; i++) {
          const prev = peaks[i - 1];
          let cur = peaks[i];
          if (cur.shapeKind === prev.shapeKind) {
            const alts = SHAPES.filter((s) => s !== prev.shapeKind && (i + 1 >= peaks.length || s !== peaks[i + 1].shapeKind));
            const nextKind = alts[Math.floor(rng() * alts.length)];
            cur = makeTypedPeak(nextKind, cur.c, cur.h, -prev.steepSide);
            peaks[i] = cur;
          }
          if (cur.steepSide === prev.steepSide && (cur.shapeKind === "skewed_bluff" || cur.shapeKind === "crag_mesa" || cur.shapeKind === "stepped_terrace")) {
            const tmp = cur.wl; cur.wl = cur.wr; cur.wr = tmp; cur.steepSide = -cur.steepSide; cur.tilt = -cur.tilt;
          }
          const prevW = prev.wl + prev.wr, curW = cur.wl + cur.wr;
          const hDiff = Math.abs(cur.h - prev.h) / Math.max(cur.h, prev.h, 0.01);
          const wDiff = Math.abs(curW - prevW) / Math.max(curW, prevW, 0.01);
          if (hDiff < 0.24 && wDiff < 0.32) {
            // 优先拉大高度差（一高一矮显著区分）
            const goUp = prev.h < (hLo + hHi) * 0.52;
            cur.h = goUp
              ? clamp(Math.max(prev.h * 1.34, hLo + 0.06), hLo, hHi)
              : clamp(Math.min(prev.h * 0.72, hHi - 0.06), hLo, hHi);
          }
        }
        // 远山同层额外保证：最高/最矮高度比 >= 1.48x 或最宽/最窄宽度比 >= 1.60x
        if (ensureLayerRange && peaks.length >= 2) {
          let minH = 9, maxH = 0, minIdx = 0, maxIdx = 0, minW = 9, maxW = 0;
          for (let i = 0; i < peaks.length; i++) {
            const w = peaks[i].wl + peaks[i].wr;
            if (peaks[i].h < minH) { minH = peaks[i].h; minIdx = i; }
            if (peaks[i].h > maxH) { maxH = peaks[i].h; maxIdx = i; }
            if (w < minW) minW = w;
            if (w > maxW) maxW = w;
          }
          if ((maxH / Math.max(0.05, minH)) < 1.48 && (maxW / Math.max(0.05, minW)) < 1.60) {
            peaks[maxIdx].h = clamp(Math.max(peaks[maxIdx].h, hHi - 0.02), hLo, hHi);
            peaks[minIdx].h = clamp(Math.min(peaks[minIdx].h, peaks[maxIdx].h / 1.54), hLo, hHi);
          }
        }
        return peaks;
      };

      if (sd === 1) {
        this.shoreCfg = { a1: 0.042, f1: Math.PI * 2.2, p1: 0.6, a2: 0.020, f2: Math.PI * 4.6, p2: -0.8, a3: 0.016, f3: Math.PI * 1.1, p3: 0.0 };
        this.peakLayers = [
          // 第 0 层（远山）：左瘦峭高秀峰 + 中右低缓绵延卧岭 + 右方肩硬朗崖峰（胖瘦高低硬朗有别，零馒头！）
          { baseOffset: -0.072, smaxK: 0.020, f1: 11, f2: 23, p1: 0.4, p2: -0.6, amp: 0.008, peaks: [
            makeTypedPeak("slender_spire", 0.27, 0.41, -1, { w: 0.076 }),
            makeTypedPeak("broad_ridge", 0.56, 0.25, 1, { w: 0.21 }),
            makeTypedPeak("crag_mesa", 0.82, 0.39, 1, { w: 0.115 }),
          ] },
          // 第 1 层（中山）：左斧劈强非对称长坡 + 中左低矮双脊侧峰 + 右折肩错台主峰（中留湖谷托远山）
          { baseOffset: -0.024, smaxK: 0.022, f1: 13, f2: 27, p1: 1.9, p2: -2.1, amp: 0.009, peaks: [
            makeTypedPeak("skewed_bluff", 0.16, 0.31, -1, { w: 0.105 }),
            makeTypedPeak("twin_saddle", 0.40, 0.18, 1, { w: 0.11 }),
            makeTypedPeak("stepped_terrace", 0.77, 0.32, 1, { w: 0.115 }),
          ] },
          // 第 2 层（近山）：左硬朗方肩崖岬 + 右高峭斧劈山岬（一高一低、一宽一峭框出镜湖与仙鹤）
          { baseOffset: 0.016, smaxK: 0.018, f1: 15, f2: 31, p1: 3.6, p2: -4.0, amp: 0.007, peaks: [
            makeTypedPeak("crag_mesa", 0.07, 0.23, 1, { w: 0.11 }),
            makeTypedPeak("skewed_bluff", 0.92, 0.29, 1, { w: 0.105 }),
          ] },
        ];
        this.cloudBands = [
          { baseY: 0.20, slope: -0.03, waveAmp: 0.042, waveFreq: 3.4, phase: 0.9, halfH: 0.115 },
          { baseY: 0.38, slope: 0.00, waveAmp: 0.044, waveFreq: 4.0, phase: 0.0, halfH: 0.125 },
          { baseY: 0.53, slope: -0.05, waveAmp: 0.015, waveFreq: 2.6, phase: 1.2, halfH: 0.135 },
          { baseY: 0.68, slope: 0.00, waveAmp: 0.012, waveFreq: 2.4, phase: 0.4, halfH: 0.135, followShore: true },
        ];
        this.reedCfg = { leftWeight: 0.50, leftSpan: 0.19, rightSpan: 0.19, densityMul: 1.0 };
        return;
      }

      const arch = (sd - 2) % 4; // 0=右主左辅, 1=中峰独尊, 2=双峰夹谷, 3=左主右辅
      const pickShape = (excludeList) => {
        const pool = SHAPES.filter((s) => !excludeList || excludeList.indexOf(s) === -1);
        return pool[Math.floor(rng() * pool.length)];
      };

      this.shoreCfg = {
        a1: sRand(0.032, 0.050), f1: Math.PI * sRand(1.8, 2.8), p1: sRand(0, 6.28),
        a2: sRand(0.014, 0.026), f2: Math.PI * sRand(3.8, 5.4), p2: sRand(0, 6.28),
        a3: sRand(0.010, 0.022), f3: Math.PI * sRand(0.9, 1.5), p3: sRand(0, 6.28),
      };

      // 1) 第 1 层（中山）：四大章法 + 多元体型（避免雷同）
      const l1 = [];
      let valleyC = 0.50, midMainC = 0.50, midMainShape = "";
      if (arch === 0) {
        const rMain = sRand(0.71, 0.85), lSub = sRand(0.11, 0.25);
        const sMain = pickShape(["broad_ridge"]);
        const sSub = pickShape([sMain]);
        l1.push(makeTypedPeak(sSub, lSub, sRand(0.20, 0.27), -1));
        l1.push(makeTypedPeak(sMain, rMain, sRand(0.30, 0.36), 1));
        if (rng() < 0.60) l1.push(makeTypedPeak(pickShape([sMain, sSub]), rMain - sRand(0.18, 0.24), sRand(0.16, 0.21), -1));
        valleyC = (lSub + rMain) * 0.5 - sRand(0.02, 0.08);
        midMainC = rMain; midMainShape = sMain;
      } else if (arch === 1) {
        const midC = sRand(0.40, 0.60);
        const sMain = pickShape(["broad_ridge"]);
        l1.push(makeTypedPeak(pickShape([sMain]), sRand(0.07, 0.18), sRand(0.18, 0.24), -1));
        l1.push(makeTypedPeak(sMain, midC, sRand(0.30, 0.36), rng() < 0.5 ? -1 : 1));
        l1.push(makeTypedPeak(pickShape([sMain]), sRand(0.82, 0.93), sRand(0.17, 0.24), 1));
        valleyC = midC > 0.5 ? sRand(0.22, 0.33) : sRand(0.67, 0.78);
        midMainC = midC; midMainShape = sMain;
      } else if (arch === 2) {
        const lC = sRand(0.15, 0.27), rC = sRand(0.73, 0.86);
        const sL = pickShape(["broad_ridge"]);
        const sR = pickShape([sL, "broad_ridge"]);
        l1.push(makeTypedPeak(sL, lC, sRand(0.27, 0.34), -1));
        l1.push(makeTypedPeak(sR, rC, sRand(0.22, 0.34), 1));
        if (rng() < 0.55) l1.push(makeTypedPeak(pickShape([sL, sR]), sRand(0.42, 0.58), sRand(0.15, 0.20), rng() < 0.5 ? -1 : 1));
        valleyC = (lC + rC) * 0.5;
        midMainC = lC; midMainShape = sL;
      } else {
        const lMain = sRand(0.15, 0.29), rSub = sRand(0.72, 0.87);
        const sMain = pickShape(["broad_ridge"]);
        const sSub = pickShape([sMain]);
        l1.push(makeTypedPeak(sMain, lMain, sRand(0.30, 0.36), -1));
        if (rng() < 0.60) l1.push(makeTypedPeak(pickShape([sMain, sSub]), lMain + sRand(0.18, 0.24), sRand(0.16, 0.21), 1));
        l1.push(makeTypedPeak(sSub, rSub, sRand(0.20, 0.27), 1));
        valleyC = (lMain + rSub) * 0.5 + sRand(-0.04, 0.06);
        midMainC = lMain; midMainShape = sMain;
      }
      enforceAntiClone(l1, 0.15, 0.36, false);

      // 2) 第 0 层（远山）：峰数在 1 / 2 / 3 / 4 座自然分布，体型丰富胖瘦高低迥异，严防撞脸并稳保高耸露头！
      const countRoll = (sd * 13 + Math.floor(rng() * 100)) % 100;
      const farCount = countRoll < 12 ? 1 : (countRoll < 42 ? 2 : (countRoll < 78 ? 3 : 4));
      const l0 = [];
      const farBoost = rng() < 0.45 ? sRand(0.03, 0.06) : 0;

      if (farCount === 1) {
        // 远天一脉宏阔长岭或巍峨双脊远岳（居中偏谷位高耸露头）
        const s0 = rng() < 0.55 ? "twin_saddle" : "broad_ridge";
        const c0 = clamp(valleyC + sRand(-0.08, 0.08), 0.28, 0.72);
        l0.push(makeTypedPeak(s0, c0, sRand(0.38, 0.44), rng() < 0.5 ? -1 : 1, { w: s0 === "broad_ridge" ? sRand(0.24, 0.29) : sRand(0.16, 0.21) }));
      } else if (farCount === 2) {
        // 高低胖瘦反差极强的双远峰（主远峰高耸探出谷后 + 副远岭低缓拉宽）
        const cHigh = clamp(valleyC + sRand(-0.08, 0.08), 0.20, 0.80);
        const cLow = cHigh < 0.50 ? sRand(0.70, 0.88) : sRand(0.12, 0.30);
        const sHigh = pickShape(["broad_ridge", midMainShape]);
        const sLow = rng() < 0.55 ? "broad_ridge" : pickShape([sHigh]);
        l0.push(makeTypedPeak(sHigh, cHigh, sRand(0.37, 0.43) + farBoost * 0.4, cHigh < 0.5 ? -1 : 1));
        l0.push(makeTypedPeak(sLow, cLow, sRand(0.21, 0.27), cLow < 0.5 ? 1 : -1));
      } else if (farCount === 3) {
        // 错落三远峰：左 / 谷中 / 右，必含至少一座瘦峭或硬朗高峰 + 一座矮胖/低岭形成强烈反差
        const slots = [sRand(0.10, 0.26), clamp(valleyC + sRand(-0.07, 0.07), 0.34, 0.66), sRand(0.74, 0.90)];
        const highIdx = Math.floor(rng() * 3);
        const lowIdx = (highIdx + 1 + Math.floor(rng() * 2)) % 3;
        const used = [];
        for (let i = 0; i < 3; i++) {
          let sk, hh;
          if (i === highIdx) {
            sk = pickShape(["broad_ridge", midMainShape, ...used]);
            hh = sRand(0.37, 0.43) + farBoost * 0.4;
          } else if (i === lowIdx) {
            sk = used.indexOf("broad_ridge") === -1 && rng() < 0.60 ? "broad_ridge" : pickShape(used);
            hh = sRand(0.20, 0.26);
          } else {
            sk = pickShape(used);
            hh = sRand(0.29, 0.36);
          }
          used.push(sk);
          l0.push(makeTypedPeak(sk, slots[i], hh, i === 0 ? -1 : (i === 2 ? 1 : (rng() < 0.5 ? -1 : 1))));
        }
      } else {
        // 4 峰连绵远岳：四槽交错胖瘦高低，绝不连续同型
        const slots = [sRand(0.08, 0.19), sRand(0.31, 0.43), sRand(0.56, 0.69), sRand(0.80, 0.92)];
        const heights = [sRand(0.22, 0.27), sRand(0.38, 0.44), sRand(0.24, 0.30), sRand(0.33, 0.40)];
        if (rng() < 0.5) heights.reverse();
        let prevS = midMainShape;
        for (let i = 0; i < 4; i++) {
          const isLow = heights[i] < 0.29;
          const excl = isLow ? [prevS] : [prevS, "broad_ridge"];
          const sk = pickShape(excl);
          prevS = sk;
          l0.push(makeTypedPeak(sk, slots[i], heights[i], i % 2 === 0 ? -1 : 1));
        }
      }
      enforceAntiClone(l0, 0.19, 0.44, true);

      // 3) 第 2 层（近山）：硬朗浓实山岬，左右不同型、不同高，稳框镜湖与仙鹤主舞台
      const l2 = [];
      const nearShapesL = ["crag_mesa", "stepped_terrace", "skewed_bluff", "broad_ridge"];
      const sL2 = nearShapesL[Math.floor(rng() * nearShapesL.length)];
      const sR2 = nearShapesL.filter((s) => s !== sL2)[Math.floor(rng() * (nearShapesL.length - 1))];
      const leftHigher = (arch === 2 || arch === 3) ? (rng() < 0.65) : (rng() < 0.35);
      l2.push(makeTypedPeak(sL2, sRand(0.04, 0.14), leftHigher ? sRand(0.25, 0.31) : sRand(0.18, 0.23), -1));
      l2.push(makeTypedPeak(sR2, sRand(0.86, 0.96), leftHigher ? sRand(0.18, 0.23) : sRand(0.25, 0.31), 1));
      if (rng() < 0.32) {
        const sMid2 = pickShape([sL2, sR2, "broad_ridge"]);
        const cMid2 = rng() < 0.5 ? sRand(0.19, 0.27) : sRand(0.73, 0.81);
        l2.push(makeTypedPeak(sMid2, cMid2, sRand(0.16, 0.20), cMid2 < 0.5 ? 1 : -1));
      }
      enforceAntiClone(l2, 0.16, 0.31, false);

      this.peakLayers = [
        { baseOffset: sRand(-0.092, -0.056), smaxK: 0.020, f1: sRand(10, 14), f2: sRand(21, 27), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.007, 0.011), peaks: l0 },
        { baseOffset: sRand(-0.032, -0.010), smaxK: 0.022, f1: sRand(11, 15), f2: sRand(23, 29), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.008, 0.012), peaks: l1 },
        { baseOffset: sRand(0.012, 0.028), smaxK: 0.018, f1: sRand(13, 17), f2: sRand(26, 32), p1: sRand(0, 6.28), p2: sRand(0, 6.28), amp: sRand(0.006, 0.010), peaks: l2 },
      ];

      this.cloudBands = [
        { baseY: sRand(0.17, 0.24), slope: sRand(-0.04, 0.04), waveAmp: sRand(0.030, 0.052), waveFreq: sRand(2.8, 4.4), phase: sRand(0, 6.28), halfH: sRand(0.105, 0.130) },
        { baseY: sRand(0.35, 0.42), slope: sRand(-0.06, 0.06), waveAmp: sRand(0.028, 0.052), waveFreq: sRand(3.0, 4.8), phase: sRand(0, 6.28), halfH: sRand(0.115, 0.140) },
        { baseY: sRand(0.50, 0.57), slope: sRand(-0.07, 0.07), waveAmp: sRand(0.012, 0.030), waveFreq: sRand(2.2, 3.6), phase: sRand(0, 6.28), halfH: sRand(0.125, 0.150) },
        { baseY: 0.68, slope: 0.0, waveAmp: sRand(0.008, 0.022), waveFreq: sRand(2.0, 3.4), phase: sRand(0, 6.28), halfH: sRand(0.125, 0.150), followShore: true },
      ];

      this.reedCfg = {
        leftWeight: sRand(0.32, 0.68),
        leftSpan: sRand(0.13, 0.23),
        rightSpan: sRand(0.13, 0.23),
        densityMul: sRand(0.84, 1.16),
      };
    }

    _buildReeds() {
      const W = this.width, H = this.height;
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 223 + 61);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);
      const cfg = this.reedCfg || { leftWeight: 0.50, leftSpan: 0.19, rightSpan: 0.19, densityMul: 1.0 };
      const totalCnt = clamp(Math.round(this.cols * 0.46 * cfg.densityMul), 28, 76);
      const leftCnt = clamp(Math.round(totalCnt * cfg.leftWeight), 8, totalCnt - 8);
      this.reeds = [];
      for (let i = 0; i < totalCnt; i++) {
        const left = i < leftCnt;
        this.reeds.push({
          x: left ? W * sRand(0.008, cfg.leftSpan) : W * sRand(1 - cfg.rightSpan, 0.992),
          baseY: H * sRand(0.80, 0.995),
          h: H * sRand(0.13, 0.30),
          phase: sRand(0, 6.28),
        });
      }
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
      const bh = Math.max(112, Math.round(H * 0.50));
      if (this._bufCanvas && this._bufCtx) {
        this._bufCanvas.width = bw;
        this._bufCanvas.height = bh;
        this._bufCtx.setTransform(bw / W, 0, 0, bh / H, 0, 0);
      }
      if (this._compCanvas) { this._compCanvas.width = bw; this._compCanvas.height = bh; }
      if (this._skyBgCanvas) { this._skyBgCanvas.width = bw; this._skyBgCanvas.height = bh; }
      if (this._waterBaseCanvas) { this._waterBaseCanvas.width = bw; this._waterBaseCanvas.height = bh; }
      if (this._crushCanvas) { this._crushCanvas.width = Math.max(160, Math.round(W * 0.35)); this._crushCanvas.height = Math.max(90, Math.round(H * 0.35)); }
      for (let i = 0; i < 3; i++) {
        const pc = this._peakCaches[i];
        if (pc) { pc.canvas.width = bw; pc.canvas.height = bh; pc.dirty = true; }
      }
      for (let i = 0; i < 4; i++) {
        const cc = this._cloudCaches[i];
        if (cc) { cc.canvas.width = bw; cc.canvas.height = bh; cc.dirty = true; }
      }
      if (this._blurCanvas) {
        this._blurCanvas.width = Math.max(92, Math.round(W * 0.25));
        this._blurCanvas.height = Math.max(58, Math.round(H * 0.25));
      }
      if (this._blurTmpCanvas && this._blurCanvas) {
        this._blurTmpCanvas.width = this._blurCanvas.width;
        this._blurTmpCanvas.height = this._blurCanvas.height;
      }
      if (this._blur2Canvas) {
        this._blur2Canvas.width = Math.max(46, Math.round(W * 0.11));
        this._blur2Canvas.height = Math.max(28, Math.round(H * 0.11));
      }
      if (this._blur3Canvas) { this._blur3Canvas.width = Math.max(24, Math.round(W * 0.046)); this._blur3Canvas.height = Math.max(16, Math.round(H * 0.046)); }
      if (this._patinaCanvas) { const mBlk = clamp(Math.round(Math.min(W, H) / 96), 7, 12); this._patinaCanvas.width = Math.max(64, Math.round(W / mBlk)); this._patinaCanvas.height = Math.max(40, Math.round(H / mBlk)); }
      if (this._grainCanvas && this.ctx.createPattern) this._grainPattern = this.ctx.createPattern(this._grainCanvas, "repeat");
      if (this._grainScanCanvas && this.ctx.createPattern) this._grainScanPattern = this.ctx.createPattern(this._grainScanCanvas, "repeat");
      this._invalidateAllCaches(true);
      this._spritesDirty = true;
      this._crushDirty = true;

      // 代码块大小居中重标定：user 100% (1.00) 精准对齐旧版 79% (bOld=0.79 -> 1080p cw=11, ch=15)，放宽至 [0.50, 1.50]
      const bs = clamp(this.opts.blockScale || 1.0, 0.50, 1.50);
      const effBs = bs * 0.79;
      const baseCw = Math.min(W / 44, Math.sqrt(H) * 0.44);
      this.cw = clamp(Math.round(baseCw * effBs), 6, 22);
      this.ch = Math.round(this.cw * 1.36);
      this.craneCw = Math.max(4.5, Math.round(this.cw * 0.68 * 10) / 10);
      this.craneCh = Math.max(6, Math.round(this.ch * 0.68 * 10) / 10);
      this.cols = Math.ceil(W / this.cw);
      this.rows = Math.ceil(H / this.ch);
      this.energy = new Float32Array(this.cols * this.rows);
      this.energyTmp = new Float32Array(this.cols * this.rows);
      this.lakeY = H * 0.68;
      this._buildReeds();

      if (prevW > 0 && prevH > 0 && (prevW !== W || prevH !== H)) {
        const sx = W / prevW, sy = H / prevH, ms = Math.min(W, H);
        for (const b of this.birds) {
          b.x = b.x * sx;
          b.y = b.y * sy;
          if (b.mode === "ground") {
            b.x = clamp(b.x, W * 0.14, W * 0.86);
            b.y = this._groundYForDepth(b.depth);
          } else if (b.mode === "air") {
            b.baseY = clamp(b.baseY * sy, H * 0.12, H * 0.42);
            b.y = clamp(b.y, H * 0.10, H * 0.46);
          }
          if (b.path) {
            b.path.sx *= sx; b.path.sy *= sy;
            b.path.cx *= sx; b.path.cy *= sy;
            b.path.ex *= sx; b.path.ey *= sy;
          }
          b.scale = ms * b.scaleRatio;
        }
      }
      this._renderIfPaused();
    }

    // 6 种中国山水硬朗山峰体型轮廓求值（去馒头化：方肩、斧劈峭壁、折肩错台、瘦峭秀峰、绵延卧岭、双脊马鞍）
    _evalPeakShape(pk, u) {
      const d = u - pk.c;
      const w = d < 0 ? pk.wl : pk.wr;
      const t = Math.abs(d) / Math.max(0.02, w);
      if (t >= 1.55) return 0;

      const sk = pk.shapeKind || "crag_mesa";
      const sideSign = d < 0 ? -1 : 1;
      const isSteep = (sideSign === pk.steepSide);
      let prof = 0;

      if (sk === "slender_spire") {
        // 修长秀峰：窄削钝石顶 + 略硬朗陡立山壁 + 山腰微折肩
        const plat = pk.plat || 0.18;
        if (t <= plat) {
          prof = 1.0 - (t / plat) * 0.04 + pk.tilt * (d / w);
        } else {
          const s = clamp((t - plat) / (1.28 - plat), 0, 1);
          const wall = Math.pow(1 - s, isSteep ? 1.38 : 1.72);
          const notch = Math.exp(-Math.pow((s - 0.56) / 0.16, 2)) * 0.09 * (isSteep ? 0.5 : 1.0);
          prof = wall * (1.0 + pk.tilt * sideSign * 0.35) + notch;
        }
      } else if (sk === "crag_mesa") {
        // 硬朗方肩崖峰：微斜方平石顶 + 陡崖硬折 + 另一侧缓坡拖尾
        const plat = pk.plat || 0.38;
        if (t <= plat) {
          const roofWave = Math.sin(u * 42 + pk.phase) * 0.025;
          prof = 1.0 + pk.tilt * (d / w) * 0.75 + roofWave;
        } else {
          const s = clamp((t - plat) / (1.22 - plat), 0, 1);
          prof = Math.pow(1 - s, isSteep ? 1.08 : 1.65);
        }
      } else if (sk === "stepped_terrace") {
        // 折肩错台峰：硬朗主峰 + 半山腰清晰石台/副肩折角
        const plat = pk.plat || 0.22;
        if (t <= plat) {
          prof = 1.0 + pk.tilt * (d / w) * 0.6;
        } else if (!isSteep) {
          // 缓坡侧构造清晰二级石台
          const s = clamp((t - plat) / (1.32 - plat), 0, 1);
          const mainSlope = Math.pow(1 - clamp(s / 0.58, 0, 1), 1.30);
          const tH = pk.terraceH || 0.56;
          const tW = pk.terraceW || 0.54;
          const terrace = s < tW
            ? tH * (1 - 0.05 * (s / tW))
            : tH * Math.pow(1 - clamp((s - tW) / (1.0 - tW), 0, 1), 1.35);
          prof = Math.max(mainSlope, terrace);
        } else {
          const s = clamp((t - plat) / (1.18 - plat), 0, 1);
          prof = Math.pow(1 - s, 1.18);
        }
      } else if (sk === "skewed_bluff") {
        // 强非对称峭壁长坡：一面斧劈直峭、一面舒展长脊带硬朗微折面
        const plat = pk.plat || 0.16;
        if (t <= plat) {
          prof = 1.0 + pk.tilt * (d / w) * 0.65;
        } else {
          const s = clamp((t - plat) / (1.28 - plat), 0, 1);
          if (isSteep) {
            prof = Math.pow(1 - s, 1.05);
          } else {
            const ridge = Math.pow(1 - s, 1.48);
            const facet = Math.sin(s * Math.PI * 3.0 + pk.phase) * 0.048 * (1 - s);
            prof = Math.max(0, ridge + facet);
          }
        }
      } else if (sk === "broad_ridge") {
        // 矮胖绵延卧岭：宽阔舒展 + 2–3 处微折起伏的连绵长岭
        const plat = pk.plat || 0.44;
        if (t <= plat) {
          const und = 0.075 * Math.cos((d / (w * plat)) * Math.PI * 2.2 + pk.phase)
                    + 0.040 * Math.sin((d / (w * plat)) * Math.PI * 3.8);
          prof = clamp(0.94 + und + pk.tilt * (d / w) * 0.5, 0.72, 1.04);
        } else {
          const s = clamp((t - plat) / (1.30 - plat), 0, 1);
          prof = 0.92 * Math.pow(1 - s, 1.55);
        }
      } else {
        // twin_saddle：高低不对称双脊马鞍峰（一高一矮、一陡一缓连体双峰）
        const wSpan = (pk.wl + pk.wr) * 0.5;
        const mainC = pk.c + pk.steepSide * wSpan * 0.34;
        const subC = pk.c - pk.steepSide * wSpan * 0.42;
        const d1 = Math.abs(u - mainC) / (wSpan * 0.68);
        const d2 = Math.abs(u - subC) / (wSpan * 0.80);
        const p1 = d1 < 1.25 ? Math.pow(clamp(1 - Math.max(0, d1 - 0.14) / 1.11, 0, 1), 1.32) : 0;
        const p2 = d2 < 1.25 ? (pk.saddleRatio || 0.68) * Math.pow(clamp(1 - Math.max(0, d2 - 0.18) / 1.07, 0, 1), 1.52) : 0;
        prof = smax(p1, p2, 0.08);
      }

      return pk.h * clamp(prof, 0, 1.06);
    }

    // 3 层中国画「多元硬朗山骨」轮廓（6 种体型 + 利落 smax 并集 + 克制岩骨微折面，彻底告别圆馒头！）
    _peakY(layer, x) {
      const W = this.width, H = this.height, u = x / W;
      const cfg = this.peakLayers[layer];
      let h = 0;
      for (let i = 0; i < cfg.peaks.length; i++) {
        const val = this._evalPeakShape(cfg.peaks[i], u);
        h = i === 0 ? val : smax(h, val, cfg.smaxK);
      }
      // 仅在有山体处叠加克制微硬朗山骨折纹（三角折波感），无山处保持平整空白
      const mask = clamp(h * 4.5, 0, 1);
      const tri1 = Math.abs(((u * cfg.f1 + cfg.p1) % 2 + 2) % 2 - 1) * 2 - 1;
      const tri2 = Math.abs(((u * cfg.f2 + cfg.p2) % 2 + 2) % 2 - 1) * 2 - 1;
      const facet = cfg.amp * mask * (0.62 * tri1 + 0.38 * tri2);
      return this.lakeY + H * cfg.baseOffset - H * (h + facet);
    }

    // 蜿蜒柔缓的无边水岸曲线（随种子变化相位与微幅起伏，彻底告别死板水平直线！）
    _shoreY(x) {
      const W = this.width, H = this.height, u = x / Math.max(1, W);
      const sc = this.shoreCfg;
      return this.lakeY + Math.sin(u * sc.f1 + sc.p1) * H * sc.a1
                        + Math.cos(u * sc.f2 + sc.p2) * H * sc.a2
                        + Math.sin(u * sc.f3 + sc.p3) * H * sc.a3;
    }

    // 4 道域扭曲「烟雾缭绕」流云密度场（随种子微调云带高度、斜率与波频！）
    _sampleCloud(band, px, py) {
      const W = this.width, H = this.height, t = this.time * this.opts.speedScale;
      const sScale = Math.min(W, H) / 720;
      const drift = t * (9 + band * 7.5) * sScale;

      const warpX = Math.sin(py * 0.012 - t * 0.30 + band * 1.8) * 62 * sScale
                  + Math.cos(py * 0.023 + t * 0.21 - band) * 26 * sScale;
      const warpY = Math.sin((px - drift) * 0.0068 + t * 0.25 + band * 2.1) * 34 * sScale
                  + Math.cos((px - drift * 0.65) * 0.014 - t * 0.18) * 14 * sScale;
      const wx = px - drift + warpX;
      const wy = py + warpY;

      const u = px / W;
      const cb = this.cloudBands[band];
      const baseY = cb.followShore
        ? (this._shoreY(px) - H * 0.015)
        : H * (cb.baseY + cb.slope * (u - 0.5) + cb.waveAmp * Math.sin(u * cb.waveFreq + cb.phase));
      const halfH = H * cb.halfH;

      const distV = Math.abs(wy - baseY) / (halfH * 1.48);
      if (distV >= 1.0) return 0;
      const vEnv = Math.pow(Math.cos(distV * Math.PI * 0.5), 1.15);

      const n1 = Math.sin(wx * 0.0072 + wy * 0.0105 + band * 1.9) * 0.5 + 0.5;
      const n2 = Math.cos(wx * 0.0150 - wy * 0.0140 + t * 0.24 + band * 0.7) * 0.5 + 0.5;
      const n3 = Math.sin((wx + wy * 0.65) * 0.025 - t * 0.36) * 0.5 + 0.5;
      const gain = band === 0 ? 1.12 : (band === 1 ? 1.24 : (band === 2 ? 1.44 : 1.48));
      let dens = vEnv * (0.46 * n1 + 0.34 * n2 + 0.20 * n3) * gain;

      if (this.opts.pointer && this.pointer.active) {
        const dp = Math.hypot(px - this.pointer.x, py - this.pointer.y);
        if (dp < 190) dens *= clamp(0.16 + 0.84 * (dp / 190), 0.16, 1.0);
      }
      return clamp(dens, 0, 1);
    }

    _drawFogVeil(ctx, band) {
      const W = this.width, H = this.height, th = this.theme, t = this.time * this.opts.speedScale;
      const cb = this.cloudBands[band];
      const baseY = H * cb.baseY;
      const count = Math.max(5, Math.round(W / 230));
      const a = th.fogVeilAlpha * (band === 0 ? 0.42 : (band === 1 ? 0.54 : (band === 2 ? 0.78 : 0.98)));
      const sprite = this._fogSpriteCanvas;
      if (!sprite) return;
      ctx.save();
      if (!th.isLight) ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(a, 0, 1);
      const wMul = W / 1280 * 0.4 + 0.6;
      const hMul = H / 720;
      const span = W + 460;
      for (let i = 0; i < count; i++) {
        const speed = (13 + band * 9) * (0.85 + 0.3 * (i % 3));
        const cx = (((i / count) * span + t * speed + cb.phase * 60) % span) - 230;
        const cy = (cb.followShore ? this._shoreY(cx) : baseY) + Math.sin(cx * 0.0052 + band * 1.9 + cb.phase + t * 0.20) * H * 0.048;
        const rx = (210 + (i % 3) * 78) * wMul;
        const ry = (46 + band * 13 + (i % 2) * 16) * hMul;
        ctx.drawImage(sprite, cx - rx, cy - ry, rx * 2, ry * 2);
      }
      ctx.restore();
    }

    // 柔和湿墨底晕（参考 18 号 _drawPeakWash，复用缓存渐变，底部顺着蜿蜒水岸线淡出至透明，水山自然交融无硬线！）
    _drawPeakWash(ctx, layer, pc) {
      const W = this.width, H = this.height, th = this.theme;
      const rgb = th.washRGB[layer];
      const maxA = th.isLight
        ? (layer === 0 ? 0.42 : (layer === 1 ? 0.56 : 0.62))
        : (layer === 0 ? 0.46 : (layer === 1 ? 0.52 : 0.64));
      const footBaseY = this.lakeY + H * (layer === 0 ? -0.02 : (layer === 1 ? 0.02 : 0.06));

      ctx.save();
      let grad = pc && pc.washGrad;
      if (!grad) {
        grad = ctx.createLinearGradient(0, H * (0.16 + layer * 0.09), 0, footBaseY);
        grad.addColorStop(0, `rgba(${rgb},0)`);
        grad.addColorStop(0.32, `rgba(${rgb},${(maxA * 0.80).toFixed(3)})`);
        grad.addColorStop(0.66, `rgba(${rgb},${maxA.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb},0)`);
        if (pc) pc.washGrad = grad;
      }
      ctx.fillStyle = grad;

      const step = Math.max(12, Math.round(W / 96));
      ctx.beginPath();
      ctx.moveTo(0, this._shoreY(0) + H * (layer === 2 ? 0.04 : 0.0));
      for (let x = 0; x <= W + step; x += step) {
        const cx = Math.min(W, x);
        ctx.lineTo(cx, this._peakY(layer, cx) + H * 0.020);
      }
      for (let x = W; x >= 0; x -= step) {
        const cx = Math.max(0, x);
        ctx.lineTo(cx, this._shoreY(cx) + H * (layer === 0 ? -0.05 : (layer === 1 ? 0.0 : 0.05)));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _pickAccentColor(col, r, seedTag, tick, probScale) {
      if (probScale <= 0.001) return null;
      const acc = this.theme.accents;
      const roll = hash3(col * 3 + 7, r * 5 + 11, seedTag * 31 + tick);
      const s = clamp(probScale, 0, 3.2);
      if (roll < 0.016 * s) return acc[0];
      if (roll < 0.048 * s) return acc[1];
      if (roll < 0.084 * s) return acc[2];
      if (roll < 0.112 * s) return acc[3];
      if (roll < 0.145 * s) return acc[4];
      return null;
    }

    _groundYForDepth(depth) {
      const H = this.height;
      // depth=0 远滩(约 0.80H)，depth=0.5 中滩(约 0.88H)，depth=1 近滩(约 0.965H)，拉开纵深层次！
      return lerp(this.lakeY + H * 0.115, H * 0.965, clamp(depth, 0, 1));
    }

    _groundScaleForDepth(depth) {
      // 约 0.76x 至 1.16x（相对基准 0.318）：远小近大，前后层次分明
      return lerp(0.242, 0.370, clamp(depth, 0, 1));
    }

    _airYForDepth(depth) {
      const H = this.height;
      // depth=0 高远小鹤(约 0.14H)，depth=1 中空近鹤(约 0.34H)
      return lerp(H * 0.145, H * 0.335, clamp(depth, 0, 1));
    }

    _airScaleForDepth(depth) {
      return lerp(0.158, 0.264, clamp(depth, 0, 1));
    }

    _airCruiseSpeed(depth) {
      // 从容优雅的空中巡航速度：1280 宽约 74..110 px/s，1920 宽约 92..136 px/s（远慢近快）
      const wScale = clamp(this.width / 1280, 0.80, 1.26);
      return lerp(74, 110, clamp(depth, 0, 1)) * wScale;
    }

    _syncBirdLists() {
      this.cranes = [];
      this.flyers = [];
      for (const b of this.birds) {
        if (b.mode === "air") this.flyers.push(b);
        else this.cranes.push(b);
      }
    }

    _makeBird(opts) {
      const ms = Math.min(this.width, this.height);
      const isAir = opts.mode === "air";
      const depth = clamp(opts.depth != null ? opts.depth : 0.5, 0, 1);
      const scRatio = isAir ? this._airScaleForDepth(depth) : this._groundScaleForDepth(depth);
      const dir = opts.dir >= 0 ? 1 : -1;
      const st = opts.state || (isAir ? "fly" : "stroll");
      return {
        id: this._nextBirdId++,
        mode: isAir ? "air" : "ground", // "ground" | "takeoff" | "air" | "landing"
        state: st,                      // "stroll" | "drink" | "preen" | "poise" | "dance" | "takeoff" | "fly" | "landing"
        x: opts.x,
        y: opts.y,
        baseY: isAir ? opts.y : this._airYForDepth(depth),
        depth,
        targetDepth: depth,
        dir,
        facing: dir,
        scaleRatio: scRatio,
        scale: ms * scRatio,
        vx: isAir ? dir * (opts.speed || this._airCruiseSpeed(depth)) : (st === "stroll" ? dir * (opts.speed || 12) : 0),
        vy: 0,
        cruiseSpeed: opts.speed || (isAir ? this._airCruiseSpeed(depth) : 14),
        arcAmp: this.height * (opts.arcAmpRatio != null ? opts.arcAmpRatio : 0.11),
        arcFreq: opts.arcFreq != null ? opts.arcFreq : 0.50,
        climbSlope: opts.climbSlope != null ? opts.climbSlope : 0,
        timer: opts.timer != null ? opts.timer : 5.0,
        walkPhase: opts.walkPhase || 0,
        stride: (!isAir && st === "stroll") ? 0.65 : 0,
        dip: (!isAir && st === "drink") ? 0.85 : 0,
        preen: (!isAir && st === "preen") ? 0.85 : 0,
        tuck: (!isAir && st === "poise") ? 0.85 : 0,
        crouch: 0,
        wingSpread: isAir ? 1.0 : (st === "dance" ? 0.86 : 0),
        wingPhase: opts.wingPhase || 0,
        wingLift: isAir ? (opts.wingLift != null ? opts.wingLift : 0.40) : 0,
        wingInner: isAir ? (opts.wingLift != null ? opts.wingLift : 0.40) : 0,
        wingOuter: isAir ? (opts.wingLift != null ? opts.wingLift * 0.85 : 0.34) : 0,
        curvePhase: opts.curvePhase || 0,
        pitch: isAir ? 0.02 : (st === "drink" ? -0.18 : 0.06),
        neckCurve: isAir ? 1.0 : 0.0,
        legTrail: isAir ? 1.0 : 0.0,
        airborne: isAir ? 1.0 : 0.0,
        flyAge: isAir ? (opts.flyAge || 0) : 0,
        groundAge: isAir ? 0 : (opts.groundAge || 0),
        path: null,
        rippleCd: 0,
      };
    }

    _initWorld() {
      const W = this.width, H = this.height;
      const sd = clamp(Math.round(this.opts.seed || 1), 1, 99);
      const rng = makeRng(sd * 193 + 53);
      const sRand = (lo, hi) => lo + rng() * (hi - lo);
      this._simRng = () => Math.random();
      this._nextBirdId = 1;
      this.birds = [];
      this.ecoStats = { takeoffs: 0, landings: 0 };
      this._ecoCooldown = sRand(4.0, 7.0);

      // 打破固定 2+3 配比：地面涉水鹤 1–4 只，空中飞鹤 0–2 只，总鹤数 3–5 只
      // 99 号种子按自然生态分布覆盖全部合法组合
      const RATIO_POOL = [
        [0, 3], [0, 4], [1, 2], [1, 3], [1, 3],
        [1, 4], [2, 1], [2, 2], [2, 2], [2, 3],
      ];
      let airCount, groundCount;
      if (sd === 1) {
        // 种子 #1：1 飞 + 3 涉（远中近层次分明，且空地均未满载，可自然触发起飞与降落）
        airCount = 1; groundCount = 3;
      } else {
        const pick = RATIO_POOL[(sd * 7 + Math.floor(rng() * RATIO_POOL.length)) % RATIO_POOL.length];
        airCount = pick[0];
        groundCount = pick[1];
      }

      // 为地面涉水鹤分配清晰的前后景深分层（避免挤在同一平面）
      const depthBands = [];
      if (groundCount === 1) {
        depthBands.push(sRand(0.45, 0.78));
      } else {
        for (let i = 0; i < groundCount; i++) {
          const t0 = i / (groundCount - 1); // 0 .. 1 均匀铺开远中近
          const bandVal = clamp(lerp(0.08, 0.96, t0) + sRand(-0.07, 0.07), 0.04, 0.98);
          depthBands.push(bandVal);
        }
        // 洗牌景深分配给不同横坐标槽位，使左右景深错落有致
        for (let i = depthBands.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          const tmp = depthBands[i]; depthBands[i] = depthBands[j]; depthBands[j] = tmp;
        }
      }

      // 均匀分散的横坐标槽位（避免水平重叠拥挤）
      const posePool = ["stroll", "poise", "drink", "preen", "dance"];
      const usedPoses = [];
      const xMin = 0.16, xMax = 0.84;
      const span = (xMax - xMin) / Math.max(1, groundCount);
      for (let i = 0; i < groundCount; i++) {
        let st;
        if (sd === 1) {
          st = ["stroll", "poise", "drink"][i % 3];
        } else {
          st = posePool[Math.floor(rng() * posePool.length)];
          if (usedPoses.indexOf(st) !== -1) st = posePool[(posePool.indexOf(st) + i + 1) % posePool.length];
          usedPoses.push(st);
        }
        const depth = sd === 1 ? [0.18, 0.58, 0.92][i] : depthBands[i];
        const slotC = xMin + span * (i + 0.5);
        const xFrac = clamp(slotC + sRand(-span * 0.24, span * 0.24), 0.15, 0.85);
        const dir = sd === 1 ? [1, -1, -1][i] : (rng() < 0.5 ? 1 : -1);
        this.birds.push(this._makeBird({
          mode: "ground",
          state: st,
          x: W * xFrac,
          y: this._groundYForDepth(depth),
          depth,
          dir,
          speed: sRand(11, 16) * lerp(0.76, 1.14, depth),
          timer: sRand(3.2, 6.8),
          walkPhase: sRand(0, 6.28),
          groundAge: sRand(2.0, 8.0),
        }));
      }

      // 空中飞鹤（0–2 只）：若 2 只则一高远一小、一中空一近，层次分明
      for (let i = 0; i < airCount; i++) {
        const depth = airCount === 1
          ? sRand(0.42, 0.82)
          : (i === 0 ? sRand(0.62, 0.90) : sRand(0.12, 0.36));
        const dir = i === 0 ? (rng() < 0.5 ? 1 : -1) : (rng() < 0.7 ? -this.birds[this.birds.length - 1].dir : 1);
        const xFrac = airCount === 1 ? sRand(0.24, 0.76) : (i === 0 ? sRand(0.20, 0.48) : sRand(0.54, 0.82));
        this.birds.push(this._makeBird({
          mode: "air",
          state: "fly",
          x: W * xFrac,
          y: this._airYForDepth(depth),
          depth,
          dir,
          speed: this._airCruiseSpeed(depth) * sRand(0.92, 1.08),
          arcAmpRatio: sRand(0.095, 0.132),
          arcFreq: sRand(0.42, 0.62),
          climbSlope: sRand(-10, 10),
          wingPhase: sRand(0, 6.28),
          curvePhase: sRand(0, 6.28),
          wingLift: sRand(0.25, 0.60),
          flyAge: sRand(2.5, 7.5),
        }));
      }

      this._syncBirdLists();
    }

    _injectEnergy(x, y, val) {
      const col = Math.floor(x / this.cw), row = Math.floor(y / this.ch);
      if (col >= 0 && col < this.cols && row >= 0 && row < this.rows) {
        const i = row * this.cols + col;
        this.energy[i] = Math.min(1, this.energy[i] + val);
      }
    }

    // 为待降落飞鹤挑选空阔浅滩落点（与现有地面鹤拉开水平与景深距离）
    _pickLandingSpot(flyer) {
      const W = this.width;
      const groundBirds = this.birds.filter((b) => b.mode === "ground" || b.mode === "landing");
      let bestX = clamp(flyer.x + flyer.dir * W * 0.24, W * 0.18, W * 0.82);
      let bestDepth = this._simRand(0.14, 0.90);
      let bestScore = -1e9;
      for (let k = 0; k < 10; k++) {
        const candX = W * this._simRand(0.18, 0.82);
        const candD = this._simRand(0.12, 0.92);
        let minSep = 1e9;
        for (const gb of groundBirds) {
          const dx = Math.abs(candX - gb.x) / W;
          const dd = Math.abs(candD - gb.depth);
          minSep = Math.min(minSep, Math.hypot(dx * 1.4, dd * 0.8));
        }
        // 优先选择在飞鹤前方一定距离的空位，滑翔弧线更舒展自然
        const forward = (candX - flyer.x) * flyer.dir / W;
        const fwdBonus = (forward > 0.08 && forward < 0.45) ? 0.18 : 0;
        const score = minSep + fwdBonus;
        if (score > bestScore) { bestScore = score; bestX = candX; bestDepth = candD; }
      }
      return { x: bestX, y: this._groundYForDepth(bestDepth), depth: bestDepth };
    }

    _startTakeoff(b) {
      const W = this.width, H = this.height;
      // 靠左岸必向右起飞、靠右岸必向左起飞，中间区域顺开阔侧，确保全 99 种子永不贴边卡顿
      const takeoffDir = b.x < W * 0.36 ? 1 : (b.x > W * 0.64 ? -1 : (b.x < W * 0.50 ? 1 : -1));
      b.dir = takeoffDir;
      b.mode = "takeoff";
      b.state = "takeoff";
      b.timer = 0;
      const targetDepth = this._simRand(0.28, 0.86);
      const targetAirY = this._airYForDepth(targetDepth);
      const cruise = this._airCruiseSpeed(targetDepth) * this._simRand(0.94, 1.08);
      const dur = this._simRand(2.35, 2.95);
      // 计算需要爬升的总高度与末段保留的轻盈斜升余速（C1 连续衔接巡航，绝不半空刹停！）
      const climbDist = Math.max(H * 0.32, b.y - targetAirY);
      const vyEnd = -this._simRand(24, 42);
      b.cruiseSpeed = cruise;
      // 起飞初速立即向前起步（消除原地僵停）
      if (b.vx * takeoffDir < cruise * 0.24) b.vx = takeoffDir * cruise * 0.24;
      b.path = {
        dur,
        sx: b.x, sy: b.y,
        cx: b.x + takeoffDir * cruise * dur * 0.45, cy: lerp(b.y, targetAirY, 0.35),
        ex: b.x + takeoffDir * cruise * dur * 0.82, ey: targetAirY,
        climbDist,
        vyEnd,
        startDepth: b.depth, targetDepth,
        startScale: b.scaleRatio, targetScale: this._airScaleForDepth(targetDepth),
      };
      b.arcAmp = H * this._simRand(0.095, 0.132);
      b.arcFreq = this._simRand(0.42, 0.62);
      b.climbSlope = this._simRand(-12, 8);
      this.ecoStats.takeoffs++;
      this._syncBirdLists();
    }

    _startLanding(b) {
      const spot = this._pickLandingSpot(b);
      const landDir = (spot.x - b.x) >= 0 ? 1 : -1;
      b.dir = landDir;
      b.mode = "landing";
      b.state = "landing";
      b.timer = 0;
      b.path = {
        dur: this._simRand(4.2, 5.0),
        sx: b.x, sy: b.y,
        cx: lerp(b.x, spot.x, 0.56), cy: lerp(b.y, spot.y, 0.70),
        ex: spot.x, ey: spot.y,
        startDepth: b.depth, targetDepth: spot.depth,
        startScale: b.scaleRatio, targetScale: this._groundScaleForDepth(spot.depth),
      };
      this.ecoStats.landings++;
      this._syncBirdLists();
    }

    _stepWorld(dt) {
      const W = this.width, H = this.height, ms = Math.min(W, H), sc = this.opts.speedScale;
      const MAX_GROUND = 4, MAX_AIR = 2;

      // 生态调度器：自然触发「涉水起飞」与「飞鹤降落」，且同一时刻最多 1 只正在起降
      this._ecoCooldown -= dt * sc;
      const busyTrans = this.birds.some((b) => b.mode === "takeoff" || b.mode === "landing");
      if (this._ecoCooldown <= 0 && !busyTrans) {
        const groundList = this.birds.filter((b) => b.mode === "ground");
        const airList = this.birds.filter((b) => b.mode === "air");
        const canTakeoff = groundList.length >= 2 && airList.length < MAX_AIR;
        const canLand = airList.length >= 1 && groundList.length < MAX_GROUND;

        // 筛选适合降落（已在画内且盘旋了一段时间）的飞鹤与适合起飞（站立/缓步且不太贴边）的涉水鹤
        const landCand = canLand
          ? airList.filter((b) => b.flyAge > 4.2 && b.x > W * 0.14 && b.x < W * 0.86)
          : [];
        const takeCand = canTakeoff
          ? groundList.filter((b) => b.groundAge > 3.5 && (b.state === "stroll" || b.state === "poise" || b.state === "dance"))
          : [];

        let didAction = false;
        // 平衡起飞与降落：若未触发过降落且可降落则优先展示降落；若未触发过起飞且可起飞则优先起飞
        const preferLand = landCand.length > 0 && (
          takeCand.length === 0
          || (this.ecoStats.landings < this.ecoStats.takeoffs)
          || (airList.length >= MAX_AIR)
          || (this._simRng() < 0.50)
        );

        if (preferLand && landCand.length > 0) {
          const pick = landCand[Math.floor(this._simRng() * landCand.length)];
          this._startLanding(pick);
          didAction = true;
        } else if (takeCand.length > 0) {
          const pick = takeCand[Math.floor(this._simRng() * takeCand.length)];
          this._startTakeoff(pick);
          didAction = true;
        }
        this._ecoCooldown = didAction ? this._simRand(5.5, 9.5) : 1.2;
      }

      // 逐只更新所有丹顶鹤（所有动作参数连续缓动，绝无瞬移与生硬翻转）
      for (let idx = 0; idx < this.birds.length; idx++) {
        const b = this.birds[idx];
        b.rippleCd = Math.max(0, b.rippleCd - dt);

        // 平滑朝向过渡（避免瞬间镜像跳变）
        const turnRate = (b.mode === "air") ? 4.2 : 3.2;
        b.facing = lerp(b.facing, b.dir, Math.min(1, dt * turnRate));
        if (Math.abs(b.facing - b.dir) < 0.01) b.facing = b.dir;

        if (b.mode === "ground") {
          b.groundAge += dt * sc;
          b.timer -= dt * sc;
          let tSpeed = 0, tDip = 0, tPreen = 0, tTuck = 0, tSpread = 0, tPitch = 0.08;

          if (b.state === "stroll") {
            const depthSpd = lerp(10, 17, b.depth);
            tSpeed = depthSpd;
            // 靠近湖岸边界或同层同伴时，优雅转向远离
            if (b.x < W * 0.16) b.dir = 1;
            else if (b.x > W * 0.84) b.dir = -1;
            else {
              for (let j = 0; j < this.birds.length; j++) {
                if (j === idx || this.birds[j].mode !== "ground") continue;
                const ob = this.birds[j];
                const dX = b.x - ob.x;
                const dDepth = Math.abs(b.depth - ob.depth);
                if (Math.abs(dX) < W * 0.12 && dDepth < 0.25) {
                  b.dir = dX >= 0 ? 1 : -1;
                }
              }
            }
            if (b.timer <= 0) {
              const r = this._simRng();
              b.state = r < 0.34 ? "drink" : (r < 0.58 ? "preen" : (r < 0.82 ? "poise" : "dance"));
              b.timer = this._simRand(4.0, 7.6);
            }
          } else if (b.state === "drink") {
            tDip = 1.0; tPitch = -0.18;
            if (b.dip > 0.72 && b.rippleCd <= 0) {
              this._injectEnergy(b.x + b.facing * b.scale * 0.52, b.y + 2, 0.54);
              b.rippleCd = 0.45;
            }
            if (b.timer <= 0) {
              b.state = this._simRng() < 0.56 ? "stroll" : "preen";
              b.timer = this._simRand(3.8, 6.8);
            }
          } else if (b.state === "preen") {
            tPreen = 1.0; tPitch = 0.04;
            if (b.timer <= 0) {
              b.state = this._simRng() < 0.55 ? "stroll" : "poise";
              b.timer = this._simRand(4.0, 7.2);
            }
          } else if (b.state === "dance") {
            tSpread = 0.90; tPitch = 0.16;
            b.wingPhase += dt * 3.6 * sc;
            if (b.rippleCd <= 0) {
              this._injectEnergy(b.x, b.y, 0.34);
              b.rippleCd = 0.48;
            }
            if (b.timer <= 0) {
              b.state = "stroll";
              b.timer = this._simRand(4.6, 8.0);
            }
          } else {
            // poise（静立 / 金鸡独立）
            tTuck = 0.92; tPitch = 0.10;
            if (b.timer <= 0) {
              b.state = this._simRng() < 0.62 ? "stroll" : "drink";
              b.timer = this._simRand(4.2, 7.8);
              if (this._simRng() < 0.38) b.dir *= -1;
            }
          }

          // 转身过程中自动放慢脚步，保持姿态优雅
          const turnBrake = smoothstep(0.35, 0.92, Math.abs(b.facing));
          const targetVx = b.dir * tSpeed * turnBrake;
          b.vx = lerp(b.vx, targetVx, Math.min(1, dt * 2.6));
          b.vy = lerp(b.vy, 0, Math.min(1, dt * 3.2));
          b.x = clamp(b.x + b.vx * sc * dt, W * 0.12, W * 0.88);
          b.y = lerp(b.y, this._groundYForDepth(b.depth), Math.min(1, dt * 3.0));

          const spdAbs = Math.abs(b.vx);
          b.stride = lerp(b.stride, clamp(spdAbs / 14, 0, 1), Math.min(1, dt * 3.2));
          if (b.stride > 0.03) {
            b.walkPhase += spdAbs * sc * dt * 0.088;
            if (b.rippleCd <= 0) {
              this._injectEnergy(b.x, b.y, 0.24);
              b.rippleCd = 0.32;
            }
          }
          b.dip = lerp(b.dip, tDip, Math.min(1, dt * 2.0));
          b.preen = lerp(b.preen, tPreen, Math.min(1, dt * 2.1));
          b.tuck = lerp(b.tuck, tTuck, Math.min(1, dt * 2.0));
          b.crouch = lerp(b.crouch, 0, Math.min(1, dt * 3.0));
          b.wingSpread = lerp(b.wingSpread, tSpread, Math.min(1, dt * 2.2));
          const gFlap = tSpread > 0.2 ? Math.sin(b.wingPhase) * 0.42 : 0;
          b.wingLift = lerp(b.wingLift, gFlap, Math.min(1, dt * 3.5));
          b.wingInner = lerp(b.wingInner, gFlap, Math.min(1, dt * 3.5));
          b.wingOuter = lerp(b.wingOuter, tSpread > 0.2 ? Math.sin(b.wingPhase - 0.50) * 0.46 : 0, Math.min(1, dt * 3.5));
          b.pitch = lerp(b.pitch, tPitch, Math.min(1, dt * 2.4));
          b.neckCurve = lerp(b.neckCurve, 0, Math.min(1, dt * 2.5));
          b.legTrail = lerp(b.legTrail, 0, Math.min(1, dt * 2.8));
          b.airborne = lerp(b.airborne, 0, Math.min(1, dt * 3.0));
          b.scaleRatio = lerp(b.scaleRatio, this._groundScaleForDepth(b.depth), Math.min(1, dt * 3.0));
          b.scale = ms * b.scaleRatio;

        } else if (b.mode === "takeoff" && b.path) {
          // 丝滑零卡顿仿生起飞（C1 速度连续，绝不在原地卡死、绝不在半空刹停！）
          // 0..0.18s 前倾展翅立刻起步加速 → 0.18..0.75s 踏水助跑激涟漪离面 → 0.75..dur 持续加速斜升，带上升惯性汇入高空大弧线！
          b.timer += dt * sc;
          const p = b.path;
          const u = clamp(b.timer / p.dur, 0, 1);

          // 迅速柔和收起地面姿态 & 优雅展开双翼
          b.dip = lerp(b.dip, 0, Math.min(1, dt * 6.0));
          b.preen = lerp(b.preen, 0, Math.min(1, dt * 6.0));
          b.tuck = lerp(b.tuck, 0, Math.min(1, dt * 6.0));
          const crouchTarget = u < 0.14 ? Math.sin((u / 0.14) * Math.PI) * 0.65 : 0;
          b.crouch = lerp(b.crouch, crouchTarget, Math.min(1, dt * 8.0));
          b.wingSpread = lerp(b.wingSpread, smoothstep(0.0, 0.22, u), Math.min(1, dt * 7.0));

          // 仿生有力振翅（内臂驱动 + 外飞羽 0.56 rad 气动柔性滞后）
          b.wingPhase += dt * (u < 0.12 ? 4.8 : 6.4) * sc;
          const innerT = 0.16 + 0.84 * Math.sin(b.wingPhase);
          const outerT = 0.08 + 0.90 * Math.sin(b.wingPhase - 0.56);
          b.wingInner = lerp(b.wingInner, innerT, Math.min(1, dt * 7.5));
          b.wingOuter = lerp(b.wingOuter, outerT, Math.min(1, dt * 7.5));
          b.wingLift = b.wingInner;

          // 水平速度：从 u=0 立刻连续加速至 100% 巡航速（绝无停顿与末段刹停！）
          const targetVx = b.dir * b.cruiseSpeed * lerp(0.38, 1.04, smoothstep(0.0, 0.72, u));
          b.vx = lerp(b.vx, targetVx, Math.min(1, dt * 4.8));

          // 垂直速度：短促踏水后持续斜升，末段保持轻盈上升余速 vyEnd 自然切入空中弧线！
          const remY = p.ey - b.y; // 负值（目标在上方）
          const remT = Math.max(0.28, (1 - u) * p.dur);
          let targetVy;
          if (u < 0.18) {
            targetVy = lerp(0, -28, u / 0.18);
          } else {
            const climbBlend = smoothstep(0.18, 0.42, u);
            const tailBlend = smoothstep(0.76, 1.0, u);
            const guideVy = clamp(remY / remT * 1.18, -H * 0.36, -24);
            const flapBoost = -Math.cos(b.wingPhase) * 26 * climbBlend;
            targetVy = lerp(guideVy, p.vyEnd, tailBlend) + flapBoost;
          }
          b.vy = lerp(b.vy, targetVy, Math.min(1, dt * 4.2));

          b.x += b.vx * sc * dt;
          b.y = Math.max(H * 0.11, b.y + b.vy * sc * dt);

          const airT = smoothstep(0.16, 0.80, u);
          b.airborne = airT;
          b.neckCurve = smoothstep(0.20, 0.84, u);
          b.legTrail = smoothstep(0.26, 0.88, u);

          // 躯干仰俯紧跟实际速度切线（爬升自然微昂首）
          const tangentPitch = clamp(Math.atan2(-b.vy, Math.max(24, Math.abs(b.vx))) * 0.78, -0.18, 0.34);
          b.pitch = lerp(b.pitch, tangentPitch, Math.min(1, dt * 5.2));

          // 踏水助跑阶段（u: 0.04..0.34）：双腿快步轻点湖面激起 3–4 串连贯水花涟漪
          const runEnv = smoothstep(0.02, 0.12, u) * (1 - smoothstep(0.24, 0.40, u));
          b.stride = lerp(b.stride, runEnv, Math.min(1, dt * 7.5));
          if (runEnv > 0.08) {
            b.walkPhase += dt * 13.5 * sc;
            if (b.rippleCd <= 0) {
              this._injectEnergy(b.x - b.dir * 8, p.sy, 0.56);
              this._injectEnergy(b.x + b.dir * 10, p.sy, 0.38);
              b.rippleCd = 0.14;
            }
          }

          b.depth = lerp(p.startDepth, p.targetDepth, airT);
          b.scaleRatio = lerp(p.startScale, p.targetScale, airT);
          b.scale = ms * b.scaleRatio;

          if (u >= 1.0) {
            // C1 速度无缝交接至空中巡航：保持当前 vx/vy，并顺着上升惯性自然汇入宽幅高空大弧线！
            b.mode = "air";
            b.state = "fly";
            b.baseY = clamp(b.y - b.arcAmp * 0.38, H * 0.15, H * 0.36);
            b.curvePhase = 0.38;
            b.flyAge = 0;
            b.path = null;
            this._syncBirdLists();
          }

        } else if (b.mode === "air") {
          // 空中舒展巡航：仿生「3–4 拍柔性振翅 + 悠然微弓滑翔」+ 大弧度起伏航线（绝不走笔直横线！）
          b.flyAge += dt * sc;
          b.wingPhase += dt * 4.4 * sc;
          b.curvePhase += dt * (b.arcFreq || 0.50) * sc;

          // 扑翼 3–4 拍（6.4π）→ 悠然滑翔（3.6π ≈ 2.2s）
          const cycleMod = (b.wingPhase % (Math.PI * 10));
          const isGlide = cycleMod > Math.PI * 6.4;
          const innerT = isGlide ? 0.34 : (0.10 + 0.84 * Math.sin(b.wingPhase));
          const outerT = isGlide ? 0.24 : (0.04 + 0.90 * Math.sin(b.wingPhase - 0.58));
          b.wingInner = lerp(b.wingInner, innerT, Math.min(1, dt * 5.8));
          b.wingOuter = lerp(b.wingOuter, outerT, Math.min(1, dt * 5.8));
          b.wingLift = b.wingInner;

          b.wingSpread = lerp(b.wingSpread, 1.0, Math.min(1, dt * 4.5));
          b.airborne = lerp(b.airborne, 1.0, Math.min(1, dt * 4.5));
          b.neckCurve = lerp(b.neckCurve, 1.0, Math.min(1, dt * 4.5));
          b.legTrail = lerp(b.legTrail, 1.0, Math.min(1, dt * 4.5));
          b.crouch = lerp(b.crouch, 0, Math.min(1, dt * 4.5));
          b.stride = lerp(b.stride, 0, Math.min(1, dt * 4.5));

          // 优雅巡航水平速度（滑翔微加速，振翅稳速）
          const targetVx = b.dir * b.cruiseSpeed * (isGlide ? 1.08 : 0.97);
          b.vx = lerp(b.vx, targetVx, Math.min(1, dt * 2.6));

          // 大弧度起伏爬升/滑翔航线 + 振翅下扑真实浮力耦合
          b.baseY += (b.climbSlope || 0) * sc * dt * 0.42;
          if (b.baseY < H * 0.14) { b.baseY = H * 0.14; b.climbSlope = Math.abs(b.climbSlope || 8); }
          else if (b.baseY > H * 0.36) { b.baseY = H * 0.36; b.climbSlope = -Math.abs(b.climbSlope || 8); }
          const arcAmp = b.arcAmp || (H * 0.11);
          const arcY = b.baseY + Math.sin(b.curvePhase) * arcAmp;
          const flapLift = isGlide ? 14 : (-Math.cos(b.wingPhase) * 26);
          const targetVy = clamp((arcY - b.y) * 1.45 + flapLift, -120, 95);
          b.vy = lerp(b.vy, targetVy, Math.min(1, dt * 2.5));

          b.x += b.vx * sc * dt;
          b.y = clamp(b.y + b.vy * sc * dt, H * 0.08, H * 0.50);

          // 躯干仰俯角紧跟实际速度切线柔和阻尼过渡
          const tangentPitch = clamp(Math.atan2(-b.vy, Math.max(24, Math.abs(b.vx))) * 0.80, -0.22, 0.30);
          b.pitch = lerp(b.pitch, tangentPitch, Math.min(1, dt * 3.8));

          // 轻盈飞出画外后，从远处盘旋归来并切换高度、景深与新弧线
          if (b.dir > 0 && b.x > W + 240) {
            b.x = -210;
            b.depth = this._simRand(0.16, 0.88);
            b.baseY = this._airYForDepth(b.depth);
            b.y = b.baseY;
            b.scaleRatio = this._airScaleForDepth(b.depth);
            b.cruiseSpeed = this._airCruiseSpeed(b.depth) * this._simRand(0.92, 1.08);
            b.arcAmp = H * this._simRand(0.095, 0.132);
            b.arcFreq = this._simRand(0.42, 0.62);
            b.climbSlope = this._simRand(-10, 10);
          } else if (b.dir < 0 && b.x < -240) {
            b.x = W + 210;
            b.depth = this._simRand(0.16, 0.88);
            b.baseY = this._airYForDepth(b.depth);
            b.y = b.baseY;
            b.scaleRatio = this._airScaleForDepth(b.depth);
            b.cruiseSpeed = this._airCruiseSpeed(b.depth) * this._simRand(0.92, 1.08);
            b.arcAmp = H * this._simRand(0.095, 0.132);
            b.arcFreq = this._simRand(0.42, 0.62);
            b.climbSlope = this._simRand(-10, 10);
          }
          b.scale = ms * b.scaleRatio;
          this._injectEnergy(b.x - b.dir * b.scale * 0.40, b.y, 0.12 * dt * 6);

        } else if (b.mode === "landing" && b.path) {
          // 丝滑三段式降落：滑翔逼近(0..0.52) → 展翼减速刹车&伸腿探水(0.52..0.82) → 轻触水面激起涟漪&丝滑收翅(0.82..1.0)
          b.timer += dt * sc;
          const u = clamp(b.timer / b.path.dur, 0, 1);
          const p = b.path;

          const moveT = smoothstep(0.0, 0.88, u);
          const mt = 1 - moveT;
          const nx = mt * mt * p.sx + 2 * mt * moveT * p.cx + moveT * moveT * p.ex;
          const ny = mt * mt * p.sy + 2 * mt * moveT * p.cy + moveT * moveT * p.ey;
          b.vx = (nx - b.x) / Math.max(0.008, dt * sc);
          b.vy = (ny - b.y) / Math.max(0.008, dt * sc);
          b.x = nx;
          b.y = ny;

          const landProgress = smoothstep(0.32, 0.88, u);
          b.airborne = 1 - landProgress;
          b.legTrail = 1 - smoothstep(0.46, 0.82, u);
          b.neckCurve = 1 - smoothstep(0.50, 0.86, u);

          // 刹车时双翼柔韧缓冲拍动，触水后平滑收翅归 0
          const spreadTarget = 1 - smoothstep(0.76, 0.98, u);
          b.wingSpread = lerp(b.wingSpread, spreadTarget, Math.min(1, dt * 5.5));
          b.wingPhase += dt * (u > 0.48 && u < 0.84 ? 6.2 : 3.2) * sc;
          const brakeInner = u < 0.48 ? 0.34 : (0.18 + 0.68 * Math.sin(b.wingPhase)) * spreadTarget;
          const brakeOuter = u < 0.48 ? 0.24 : (0.10 + 0.74 * Math.sin(b.wingPhase - 0.56)) * spreadTarget;
          b.wingInner = lerp(b.wingInner, brakeInner, Math.min(1, dt * 6.0));
          b.wingOuter = lerp(b.wingOuter, brakeOuter, Math.min(1, dt * 6.0));
          b.wingLift = b.wingInner;

          // 逼近微俯 → 刹车优雅抬胸 → 触水回正
          const pitchTarget = u < 0.45
            ? lerp(0.0, -0.14, u / 0.45)
            : (u < 0.82 ? lerp(-0.14, 0.24, (u - 0.45) / 0.37) : lerp(0.24, 0.08, (u - 0.82) / 0.18));
          b.pitch = lerp(b.pitch, pitchTarget, Math.min(1, dt * 4.5));

          // 触水瞬间激起一圈涟漪
          if (u > 0.78 && u < 0.94 && b.rippleCd <= 0) {
            this._injectEnergy(b.x, p.ey, 0.62);
            this._injectEnergy(b.x + b.dir * 14, p.ey, 0.38);
            this._injectEnergy(b.x - b.dir * 14, p.ey, 0.38);
            b.rippleCd = 0.24;
          }

          b.depth = lerp(p.startDepth, p.targetDepth, landProgress);
          b.scaleRatio = lerp(p.startScale, p.targetScale, landProgress);
          b.scale = ms * b.scaleRatio;

          if (u >= 1.0) {
            b.mode = "ground";
            b.state = "stroll";
            b.y = p.ey;
            b.airborne = 0;
            b.wingSpread = 0;
            b.legTrail = 0;
            b.neckCurve = 0;
            b.groundAge = 0;
            b.timer = this._simRand(4.0, 7.2);
            b.path = null;
            this._syncBirdLists();
          }
        }
      }

      if (this.opts.pointer && this.pointer.active && this.pointer.y > this.lakeY) {
        this._injectEnergy(this.pointer.x, this.pointer.y, 0.46 * dt * 8);
      }

      const cols = this.cols, rows = this.rows, decay = Math.exp(-dt * 0.78);
      for (let r = 0; r < rows; r++) {
        const up = r > 0 ? r - 1 : r, dn = r < rows - 1 ? r + 1 : r;
        for (let col = 0; col < cols; col++) {
          const lf = col > 0 ? col - 1 : col, rt = col < cols - 1 ? col + 1 : col;
          const i = r * cols + col;
          const lap = (this.energy[up * cols + col] + this.energy[dn * cols + col] + this.energy[r * cols + lf] + this.energy[r * cols + rt]) * 0.25;
          this.energyTmp[i] = (this.energy[i] * 0.78 + lap * 0.22) * decay;
        }
      }
      const sw = this.energy; this.energy = this.energyTmp; this.energyTmp = sw;
    }

    // 每只鹤每帧仅执行一次的骨架与 AABB 预计算（彻底消除热循环内数万次重复三角函数与贝塞尔离散！）
    _prepareBirdGeom(b) {
      const R = b.scale;
      const air = clamp(b.airborne || 0, 0, 1);
      const facingSign = b.facing >= 0 ? 1 : -1;
      const turnScale = Math.max(0.62, Math.abs(b.facing));
      const invRx = facingSign / (R * turnScale);
      const invRy = 1 / R;

      const bob = Math.sin(this.time * 1.9 + b.id) * 0.012 * (1 - air);
      const crouchDrop = (b.crouch || 0) * 0.085 * (1 - air);
      const spread = clamp(b.wingSpread || 0, 0, 1);
      const danceLift = spread * 0.036 * (1 - air);
      const bodyCy = lerp(0.64 + bob - crouchDrop + danceLift, 0.02, air);
      const wingIn = b.wingInner != null ? b.wingInner : (b.wingLift || 0);
      const wingOut = b.wingOuter != null ? b.wingOuter : wingIn;
      const neckAir = clamp(b.neckCurve || 0, 0, 1);
      const legAir = clamp(b.legTrail || 0, 0, 1);

      let inner1 = null, outer1 = null, inner2 = null, outer2 = null;
      if (spread > 0.06) {
        const wMul = 0.68 + 0.32 * spread;
        const fold1 = clamp(1 - wingIn * 0.24, 0.76, 1.08);
        const s1X = lerp(-0.02, -0.04, air), s1Y = bodyCy + 0.05;
        const w1X = lerp(-0.24 * spread, -0.34 * fold1, air);
        const w1Y = bodyCy + lerp(0.30 * spread + wingIn * 0.16, 0.24 + 0.28 * wingIn, air);
        const t1X = lerp(-(0.22 + 0.50 * spread), -0.78 * fold1, air);
        const t1Y = bodyCy + lerp(0.16 * spread + wingOut * 0.26, 0.12 + 0.44 * wingOut - (wingIn - wingOut) * 0.14, air);
        inner1 = bakeQuadBezier(s1X, s1Y, lerp(s1X, w1X, 0.52), lerp(s1Y, w1Y, 0.62) + 0.03, w1X, w1Y, 4, 0.098 * wMul, 0.072 * wMul);
        outer1 = bakeQuadBezier(w1X, w1Y, lerp(w1X, t1X, 0.50), lerp(w1Y, t1Y, 0.44) + 0.05 * air, t1X, t1Y, 5, 0.072 * wMul, 0.026 * wMul);

        const fold2 = clamp(1 - wingIn * 0.20, 0.78, 1.06);
        const s2X = lerp(0.07, 0.03, air), s2Y = bodyCy + 0.055;
        const w2X = lerp(0.22 * spread, -0.05 * fold2, air);
        const w2Y = bodyCy + lerp(0.34 * spread - wingIn * 0.08, 0.22 + 0.24 * wingIn, air);
        const t2X = lerp(0.18 + 0.36 * spread, 0.18 * fold2, air);
        const t2Y = bodyCy + lerp(0.22 * spread - wingOut * 0.14, 0.08 + 0.38 * wingOut - (wingIn - wingOut) * 0.12, air);
        inner2 = bakeQuadBezier(s2X, s2Y, lerp(s2X, w2X, 0.52), lerp(s2Y, w2Y, 0.60) + 0.02, w2X, w2Y, 4, 0.082 * wMul, 0.058 * wMul);
        outer2 = bakeQuadBezier(w2X, w2Y, lerp(w2X, t2X, 0.50), lerp(w2Y, t2Y, 0.44) + 0.04 * air, t2X, t2Y, 5, 0.058 * wMul, 0.024 * wMul);
      }

      const tailEndX = lerp(-0.40, -0.34, air), tailEndY = lerp(bodyCy - 0.13, bodyCy - 0.02, air);
      const bustle = bakeQuadBezier(-0.19, bodyCy + 0.02, -0.31, bodyCy - 0.01, tailEndX, tailEndY, 4, lerp(0.082, 0.050, air), lerp(0.036, 0.024, air));

      const tilt = clamp(b.pitch || 0, -0.35, 0.35);
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
      const bodyOffX = lerp(0.03, 0.0, air);
      const rxBody = lerp(0.285, 0.265, air), ryBody = lerp(0.132, 0.082, air);

      const neckBaseX = lerp(0.17, 0.19, neckAir), neckBaseY = bodyCy + lerp(0.03, 0.015, neckAir);
      let gHx, gHy, gCtrlX, gCtrlY, gBeakAng;
      if (b.preen > 0.03) {
        const p = b.preen;
        const pWiggle = Math.sin(this.time * 4.5 + b.id) * 0.028 * p;
        gHx = lerp(0.27, 0.02 + pWiggle, p);
        gHy = lerp(bodyCy + 0.42, bodyCy + 0.14, p);
        gCtrlX = lerp(0.38, 0.33, p);
        gCtrlY = lerp(bodyCy + 0.20, bodyCy + 0.37, p);
        gBeakAng = lerp(-0.14, -2.35, p);
      } else {
        const d = b.dip || 0;
        const s = spread * (1 - air);
        gHx = lerp(0.26, 0.52, d) - s * 0.03;
        gHy = lerp(bodyCy + 0.42 + s * 0.07, 0.11, d);
        gCtrlX = lerp(0.37, 0.42, d);
        gCtrlY = lerp(bodyCy + 0.16, bodyCy + 0.14, d);
        gBeakAng = lerp(-0.12 + s * 0.32, -1.10, d);
      }
      const hx = lerp(gHx, 0.62, neckAir), hy = lerp(gHy, bodyCy + 0.045, neckAir);
      const ctrlX = lerp(gCtrlX, 0.41, neckAir), ctrlY = lerp(gCtrlY, bodyCy + 0.068, neckAir);
      const beakAng = lerp(gBeakAng, -0.05, neckAir);
      const neck = bakeQuadBezier(neckBaseX, neckBaseY, ctrlX, ctrlY, hx, hy, 6, lerp(0.056, 0.034, neckAir), lerp(0.034, 0.026, neckAir));

      const headRx = lerp(0.068, 0.056, neckAir), headRy = lerp(0.052, 0.042, neckAir);
      const bLen = lerp(0.175, 0.165, neckAir);
      const cosB = Math.cos(beakAng), sinB = Math.sin(beakAng);
      const b0x = hx + cosB * 0.04, b0y = hy + sinB * 0.04;
      const b1x = hx + cosB * bLen, b1y = hy + sinB * bLen;

      const walkAmp = clamp(b.stride || 0, 0, 1) * (1 - legAir);
      const st1 = Math.sin(b.walkPhase) * 0.18 * walkAmp;
      const lift1 = Math.max(0, Math.cos(b.walkPhase)) * 0.08 * walkAmp;
      const st2 = -st1, lift2 = Math.max(0, -Math.cos(b.walkPhase)) * 0.08 * walkAmp;
      const legRad = lerp(0.022, 0.018, legAir);
      const hip1X = lerp(0.03, -0.15, legAir), hip1Y = bodyCy - lerp(0.10, 0.01, legAir);
      const knee1X = lerp(hip1X - 0.045 + st1 * 0.45, -0.40, legAir), knee1Y = lerp(0.30 + lift1 * 0.6 - crouchDrop * 0.5, bodyCy - 0.035, legAir);
      const foot1X = lerp(hip1X + st1, -0.68, legAir), foot1Y = lerp(0.0 + lift1, bodyCy - 0.065, legAir);
      const hip2X = lerp(-0.06, -0.17, legAir), hip2Y = bodyCy - lerp(0.10, 0.02, legAir);
      const gKnee2X = lerp(hip2X - 0.045 + st2 * 0.45, hip2X - 0.10, b.tuck || 0);
      const gKnee2Y = lerp(0.30 + lift2 * 0.6 - crouchDrop * 0.5, 0.39, b.tuck || 0);
      const gFoot2X = lerp(hip2X + st2, hip2X + 0.07, b.tuck || 0);
      const gFoot2Y = lerp(0.0 + lift2, 0.28, b.tuck || 0);
      const knee2X = lerp(gKnee2X, -0.42, legAir), knee2Y = lerp(gKnee2Y, bodyCy - 0.055, legAir);
      const foot2X = lerp(gFoot2X, -0.70, legAir), foot2Y = lerp(gFoot2Y, bodyCy - 0.088, legAir);

      const legMinX = Math.min(hip1X, knee1X, foot1X, hip2X, knee2X, foot2X) - legRad;
      const legMaxX = Math.max(hip1X, knee1X, foot1X, hip2X, knee2X, foot2X) + legRad;
      const legMinY = Math.min(hip1Y, knee1Y, foot1Y, hip2Y, knee2Y, foot2Y) - legRad;
      const legMaxY = Math.max(hip1Y, knee1Y, foot1Y, hip2Y, knee2Y, foot2Y) + legRad;

      return {
        bx0: b.x, by0: b.y, invRx, invRy,
        inner1, outer1, inner2, outer2, bustle,
        bodyCy, bodyOffX, cosT, sinT, rxBody, ryBody,
        neck, hx, hy, headRx, headRy, b0x, b0y, b1x, b1y,
        legRad2: legRad * legRad, legRad2b: (legRad * 0.92) * (legRad * 0.92),
        hip1X, hip1Y, knee1X, knee1Y, foot1X, foot1Y,
        hip2X, hip2Y, knee2X, knee2Y, foot2X, foot2Y,
        legMinX, legMaxX, legMinY, legMaxY,
      };
    }

    // 高速 AABB 剪枝 + 零 Math.hypot 丹顶鹤解剖采样（几何与画质 100% 保持原貌，耗时降 90%！）
    _sampleBirdGeom(px, py, g) {
      const lx = (px - g.bx0) * g.invRx;
      const ly = (g.by0 - py) * g.invRy;

      // 1) 二段关节柔性双翼
      if (g.inner1) {
        let hit = queryPoly(lx, ly, g.inner1);
        if (hit) {
          const edge = 1 - hit.d / hit.rad;
          return { ins: true, flag: 1, shade: clamp(0.93 - (1 - edge) * 0.25, 0.48, 0.99), edge: edge * 0.92 };
        }
        hit = queryPoly(lx, ly, g.outer1);
        if (hit) {
          const edge = 1 - hit.d / hit.rad;
          const isBlackTip = hit.t > 0.28;
          return { ins: true, flag: isBlackTip ? 7 : 1, shade: isBlackTip ? 0.44 : clamp(0.90 - (1 - edge) * 0.26, 0.46, 0.98), edge: edge * (1 - hit.t * 0.38) };
        }
        hit = queryPoly(lx, ly, g.inner2);
        if (hit) {
          const edge = 1 - hit.d / hit.rad;
          return { ins: true, flag: 1, shade: clamp(0.89 - (1 - edge) * 0.24, 0.44, 0.96), edge: edge * 0.88 };
        }
        hit = queryPoly(lx, ly, g.outer2);
        if (hit) {
          const edge = 1 - hit.d / hit.rad;
          const isBlackTip = hit.t > 0.32;
          return { ins: true, flag: isBlackTip ? 7 : 1, shade: isBlackTip ? 0.42 : clamp(0.86 - (1 - edge) * 0.25, 0.42, 0.95), edge: edge * (1 - hit.t * 0.38) };
        }
      }

      // 2) 墨黑尾羽
      const bHit = queryPoly(lx, ly, g.bustle);
      if (bHit) {
        const edge = 1 - bHit.d / bHit.rad;
        return { ins: true, flag: 7, shade: clamp(0.54 - bHit.t * 0.20, 0.22, 0.64), edge: edge * (1 - bHit.t * 0.35) };
      }

      // 3) 羽化灵动鹤身
      const ox = lx + g.bodyOffX, oy = ly - g.bodyCy;
      if (ox * ox + oy * oy <= g.rxBody * g.rxBody + 0.01) {
        const bx = ox * g.cosT + oy * g.sinT;
        const by = -ox * g.sinT + oy * g.cosT;
        const nx = bx / g.rxBody, ny = by / g.ryBody;
        const bd2 = nx * nx + ny * ny;
        if (bd2 <= 1.0) {
          const bd = Math.sqrt(bd2);
          return { ins: true, flag: 1, shade: clamp(0.94 - 0.30 * bd2 + ny * 0.12, 0.36, 0.99), edge: 1 - bd };
        }
      }

      // 4) 修长贝塞尔长颈
      const nHit = queryPoly(lx, ly, g.neck);
      if (nHit) {
        const edge = 1 - nHit.d / nHit.rad;
        return { ins: true, flag: 1, shade: 0.93 - (1 - edge) * 0.18, edge: edge * 0.88 };
      }

      // 5) 纤巧鹤首 + 朱砂红顶 + 细长金喙
      const hdx = lx - g.hx, hdy = ly - g.hy;
      if (Math.abs(hdx) <= g.headRx && Math.abs(hdy) <= g.headRy) {
        const hnx = hdx / g.headRx, hny = hdy / g.headRy;
        const hd2 = hnx * hnx + hny * hny;
        if (hd2 <= 1.0) {
          const isCrown = hdy > g.headRy * 0.14 && Math.abs(hdx) < g.headRx * 0.72;
          return { ins: true, flag: isCrown ? 5 : 1, shade: 0.97, edge: clamp(1 - Math.sqrt(hd2) * 0.58, 0.40, 1) };
        }
      }
      if (distSeg2(lx, ly, g.b0x, g.b0y, g.b1x, g.b1y) <= 0.0004) {
        return { ins: true, flag: 6, shade: 0.88, edge: 0.85 };
      }

      // 6) 修长金腿（AABB 快速剪枝）
      if (lx >= g.legMinX && lx <= g.legMaxX && ly >= g.legMinY && ly <= g.legMaxY) {
        if (distSeg2(lx, ly, g.hip1X, g.hip1Y, g.knee1X, g.knee1Y) <= g.legRad2
          || distSeg2(lx, ly, g.knee1X, g.knee1Y, g.foot1X, g.foot1Y) <= g.legRad2b) {
          return { ins: true, flag: 8, shade: 0.88, edge: 0.85 };
        }
        if (distSeg2(lx, ly, g.hip2X, g.hip2Y, g.knee2X, g.knee2Y) <= g.legRad2
          || distSeg2(lx, ly, g.knee2X, g.knee2Y, g.foot2X, g.foot2Y) <= g.legRad2b) {
          return { ins: true, flag: 8, shade: 0.82, edge: 0.85 };
        }
      }

      return null;
    }

    // 精细网格丹顶鹤渲染（独立使用 craneCw/craneCh = 0.68x 精致格宽，骨架预计算 + 精灵晕边）
    _drawBird(ctx, b) {
      const cw = this.craneCw, ch = this.craneCh;
      const cCols = Math.ceil(this.width / cw), cRows = Math.ceil(this.height / ch);
      const th = this.theme, R = b.scale;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const softMist = Boolean(th.craneSoftMist);
      const air = clamp(b.airborne || 0, 0, 1);
      const depthAlpha = lerp(0.68, 1.0, clamp(b.depth != null ? b.depth : 0.6, 0, 1));
      const isMoving = (Math.abs(b.vx) > 2 || b.wingSpread > 0.12 || b.dip > 0.12 || b.preen > 0.12 || air > 0.05);
      const geom = this._prepareBirdGeom(b);

      ctx.save();
      ctx.font = `600 ${Math.max(7, Math.round(cw * 1.15))}px Consolas, "Cascadia Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // 0) 暗底配色下的柔和羽缘光晕（使用预烘焙精灵图，稳态 0 createRadialGradient！）
      if (!th.isLight && th.craneHaloRGB && this._craneHaloSpriteCanvas) {
        const hx = b.x + b.facing * R * (0.06 * (1 - air));
        const hy = b.y - R * lerp(0.64, 0.04, air);
        const rad = R * (lerp(0.56, 0.80, air) + b.wingSpread * 0.18);
        const hA = (softMist ? 0.105 : 0.19) * depthAlpha;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(hA, 0, 1);
        ctx.drawImage(this._craneHaloSpriteCanvas, hx - rad, hy - rad, rad * 2, rad * 2);
        ctx.restore();
      }

      // 1) 轻盈晃动的丹顶鹤水影（仅在涉水或贴近水面起降时显现，起飞离水时平滑淡出！）
      const refStrength = (1 - smoothstep(0.05, 0.55, air)) * depthAlpha;
      if (refStrength > 0.04) {
        const refTopR = clamp(Math.floor(b.y / ch), 0, cRows - 1);
        const refBotR = clamp(Math.ceil((b.y + R * 0.42) / ch), 0, cRows - 1);
        const refC0 = Math.max(0, Math.floor((b.x - R * 0.65) / cw));
        const refC1 = Math.min(cCols - 1, Math.ceil((b.x + R * 0.68) / cw));
        for (let r = refTopR; r <= refBotR; r++) {
          const y0 = r * ch, py = y0 + ch * 0.5;
          const depthF = clamp((py - b.y) / (R * 0.42), 0, 1);
          const rippleX = Math.sin(py * 0.18 + this.time * 2.4 + b.id) * cw * 0.65;
          const sampleY = b.y - (py - b.y) * 1.55;
          for (let col = refC0; col <= refC1; col++) {
            const px = col * cw + cw * 0.5;
            const h = this._sampleBirdGeom(px + rippleX, sampleY, geom);
            if (!h) continue;
            ctx.fillStyle = h.flag === 5 ? th.crownRed : (h.flag === 8 ? th.legCol : (h.flag === 7 ? th.wingEdge : th.craneSkinLo));
            const baseRefA = softMist ? 0.22 : (h.flag === 8 ? 0.36 : (th.isLight ? 0.22 : 0.28));
            ctx.globalAlpha = (1 - depthF) * baseRefA * refStrength;
            ctx.fillText(depthF < 0.45 ? "~" : ".", px, py + 1);
          }
        }
        ctx.globalAlpha = 1;
      }

      // 2) 绘制精致细网格丹顶鹤本体
      const padX = R * lerp(0.92, 1.08, air);
      const padTop = R * lerp(1.28, 0.96, air);
      const padBot = R * lerp(0.12, 0.72, air);
      const c0 = Math.max(0, Math.floor((b.x - padX) / cw));
      const c1 = Math.min(cCols - 1, Math.ceil((b.x + padX) / cw));
      const r0 = Math.max(0, Math.floor((b.y - padTop) / ch));
      const r1 = Math.min(cRows - 1, Math.ceil((b.y + padBot) / ch));

      for (let r = r0; r <= r1; r++) {
        const y0 = r * ch;
        for (let col = c0; col <= c1; col++) {
          const x0 = col * cw;
          // 快速中心采样：深内核格（edge > 0.45 且非红顶）单点直出，跳过 4 次冗余子采样
          const hc = this._sampleBirdGeom(x0 + 0.5 * cw, y0 + 0.5 * ch, geom);
          let hits = 0, shadeSum = 0, edgeSum = 0, centerHit = false, cFlag = 0, anyFlag = 0;
          if (hc && hc.edge > 0.45 && hc.flag !== 5) {
            hits = 5; shadeSum = hc.shade * 5; edgeSum = hc.edge * 5;
            centerHit = true; cFlag = hc.flag; anyFlag = hc.flag;
          } else {
            if (hc) {
              hits = 1; shadeSum = hc.shade; edgeSum = hc.edge;
              centerHit = true; cFlag = hc.flag; anyFlag = hc.flag;
            }
            for (let si = 1; si < 5; si++) {
              const h = this._sampleBirdGeom(x0 + SUBSAMPLES[si * 2] * cw, y0 + SUBSAMPLES[si * 2 + 1] * ch, geom);
              if (h) {
                hits++; shadeSum += h.shade; edgeSum += h.edge;
                if (h.flag === 5 || !anyFlag) anyFlag = h.flag;
              }
            }
          }
          if (!hits) continue;
          const cov = hits / 5, avgSh = shadeSum / hits, avgEdge = edgeSum / hits;
          const flg = (anyFlag === 5) ? 5 : (centerHit ? cFlag : anyFlag);
          const hv = hash3(col, r, b.id * 17);
          const tick = Math.floor(this.time * (isMoving ? 2.2 : 1.35) + hv * 7);
          const hChar = Math.floor(hash3(col, r, tick * 13 + b.id) * 256);

          // flag 8（修长金腿）
          if (flg === 8) {
            ctx.fillStyle = th.legCol;
            ctx.globalAlpha = (softMist ? 0.72 : (th.isLight ? 0.90 : 0.96)) * depthAlpha;
            const legGlyph = air > 0.55 ? "-" : (cov >= 0.40 ? "|" : ":");
            ctx.fillText(legGlyph, x0 + cw * 0.5, y0 + ch * 0.5 + 1);
            continue;
          }
          // flag 6（细长金喙）
          if (flg === 6) {
            ctx.fillStyle = th.beakCol;
            ctx.globalAlpha = (softMist ? 0.76 : (th.isLight ? 0.90 : 0.96)) * depthAlpha;
            ctx.fillText(b.dip > 0.5 ? "\\" : "-", x0 + cw * 0.5, y0 + ch * 0.5 + 1);
            continue;
          }
          // flag 5（丹顶朱砂点睛）
          if (flg === 5) {
            ctx.fillStyle = th.crownRed;
            ctx.globalAlpha = (softMist ? 0.86 : 0.98) * depthAlpha;
            ctx.fillText(cov >= 0.48 ? "@" : "*", x0 + cw * 0.5, y0 + ch * 0.5 + 1);
            continue;
          }

          // 羽化外缘柔符（ink_mist 呈现轻柔淡青绿朦胧轮廓）
          const rimJitter = hash3(col * 3 + 5, r * 7 + 2, tick * 5 + b.id) * 0.15;
          if (!centerHit || cov < 0.68 || avgEdge + rimJitter < 0.32) {
            const innerRim = cov >= 0.40 && avgEdge > 0.14;
            const eAcc = (!softMist && flg === 1 && innerRim)
              ? this._pickAccentColor(col, r, b.id + 40, tick, 0.48 * ar)
              : null;
            ctx.fillStyle = flg === 7 ? th.wingEdge : (eAcc || (innerRim ? th.craneSkinHi : th.craneSkinLo));
            const rimA = softMist
              ? clamp(0.24 + avgEdge * 0.52 + (cov - 0.2) * 0.22, 0.20, 0.62)
              : (th.isLight
                ? clamp(0.24 + avgEdge * 0.88 + (cov - 0.2) * 0.32, 0.22, 0.78)
                : clamp(0.40 + avgEdge * 0.84 + (cov - 0.2) * 0.32, 0.36, 0.92));
            ctx.globalAlpha = rimA * depthAlpha;
            ctx.fillText(innerRim ? EDGE_HEAVY[hChar % 2] : EDGE_LIGHT[hChar % 3], x0 + cw * 0.5, y0 + ch * 0.5 + 1);
            continue;
          }

          // 鹤身内核：ink_mist 为柔和克制的淡青绿色块，其他主题保持各自典雅质感
          const coreAlpha = softMist
            ? clamp(smoothstep(0.16, 0.76, avgEdge) * (flg === 7 ? 0.50 : 0.58), 0.28, 0.60)
            : (th.isLight
              ? clamp(smoothstep(0.26, 0.82, avgEdge) * (flg === 7 ? 0.58 : 0.68), 0.24, 0.72)
              : clamp(smoothstep(0.18, 0.76, avgEdge) * (flg === 7 ? 0.72 : 0.88), 0.50, 0.90));
          ctx.fillStyle = flg === 7 ? th.wingDark : th.craneCells[clamp(Math.floor(avgSh * 5.99), 0, 5)];
          ctx.globalAlpha = coreAlpha * depthAlpha;
          ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);

          let gCol;
          if (flg === 7) gCol = th.wingEdge;
          else {
            const acc = softMist
              ? null
              : this._pickAccentColor(col, r, b.id + 50, tick, (isMoving ? 0.62 : 0.30) * ar);
            gCol = acc || (avgSh > 0.48 ? th.craneSkinHi : th.craneSkinLo);
          }
          const glyphAlpha = softMist
            ? clamp(0.52 + avgEdge * 0.32, 0.48, 0.82)
            : (th.isLight ? clamp(0.55 + avgEdge * 0.45, 0.52, 0.95) : clamp(0.74 + avgEdge * 0.24, 0.72, 0.98));
          ctx.fillStyle = gCol;
          ctx.globalAlpha = glyphAlpha * depthAlpha;
          const rIdx = clamp(Math.floor(avgSh * SKIN_RAMP.length) + ((hChar % 3) - 1), 0, SKIN_RAMP.length - 1);
          ctx.fillText(SKIN_RAMP[rIdx], x0 + cw * 0.5, y0 + ch * 0.5 + 1);
        }
      }
      ctx.restore();
    }

    // 微平顶中国画山层渲染：先铺湿墨底晕 + 宽幅柔雾外廓 + 2D 垂直向心柔化 + 水岸无边融雾
    _drawPeakLayer(ctx, layer, pc) {
      const H = this.height, cw = this.cw, ch = this.ch, th = this.theme, lakeY = this.lakeY;
      const cells = th.peakCells[layer];
      const baseAlpha = layer === 0 ? 0.88 : (layer === 1 ? 0.94 : 1.0);
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const t = this.time * this.opts.speedScale;

      // 湿墨底晕：让微平顶山体更朦胧温润（复用 pc.washGrad，稳态 0 gradient）
      this._drawPeakWash(ctx, layer, pc);

      ctx.save();
      const maxRow = Math.min(this.rows, Math.ceil((lakeY + H * 0.10) / ch));
      for (let r = 0; r < maxRow; r++) {
        const y0 = r * ch, pyC = y0 + ch * 0.5;
        for (let col = 0; col < this.cols; col++) {
          const x0 = col * cw, pxC = x0 + cw * 0.5;
          const pYC = this._peakY(layer, pxC);
          // 宽幅山巅柔雾外廓（近山利落扎实，远山清雅柔晕）
          const outerHalo = ch * (layer === 0 ? 3.8 : (layer === 1 ? 3.4 : 2.8));
          if (pyC < pYC - outerHalo) continue;

          const ridgeBreath = Math.sin(pxC * 0.0085 - t * (0.24 + layer * 0.08) + layer * 2.0) * 0.5 + 0.5;
          const depthPx = pyC - pYC;

          if (depthPx < 0) {
            const haloF = 1 + depthPx / outerHalo;
            if (haloF <= 0.04) continue;
            if (hash3(col * 7 + 3, r * 5 + 1, layer * 53) > haloF * (0.56 + 0.34 * ridgeBreath)) continue;
            const hv = hash3(col, r, (layer + 1) * 29);
            const tk = Math.floor(t * 1.45 + hv * 7);
            const hc = Math.floor(hash3(col, r, tk * 13 + layer) * 256);
            ctx.fillStyle = haloF > 0.58 ? th.edgeHi : th.edgeLo;
            ctx.globalAlpha = baseAlpha * clamp(haloF * haloF * 0.54 * (0.70 + 0.30 * ridgeBreath), 0.04, 0.40);
            ctx.fillText(haloF > 0.72 ? EDGE_HEAVY[hc % 2] : EDGE_LIGHT[hc % 3], pxC, pyC + 1);
            continue;
          }

          // 所有 3 层山脚顺着蜿蜒 _shoreY 柔化消融进无边烟波，绝无死硬水平截断线！
          const shoreLocal = this._shoreY(pxC) - H * (layer === 0 ? 0.09 : (layer === 1 ? 0.04 : -0.01));
          const mistWave = Math.sin(pxC * 0.0072 - t * (0.26 + layer * 0.10) + layer * 2.0) * H * 0.042
                         + Math.cos(pxC * 0.015 + t * 0.16) * H * 0.018;
          const meltStart = shoreLocal - H * (layer === 2 ? 0.12 : 0.16) + mistWave;
          const melt = clamp((pyC - meltStart) / (H * (layer === 2 ? 0.16 : 0.18)), 0, 1);
          if (melt > 0.94) continue;

          // 真实 2D 垂直于山廓的向心距离 perpDepth（平顶与左右缓坡同样柔和！）
          const slopeMag = Math.abs((this._peakY(layer, pxC + 14) - this._peakY(layer, pxC - 14)) / 28);
          const perpDepth = depthPx / Math.hypot(1, slopeMag);

          let hits = 0, shadeSum = 0, centerHit = false;
          for (let si = 0; si < 5; si++) {
            const px = x0 + SUBSAMPLES[si * 2] * cw, py = y0 + SUBSAMPLES[si * 2 + 1] * ch;
            const pY = this._peakY(layer, px);
            if (py < pY) continue;
            if (melt > 0.12 && hash3(col * 5 + si, r * 3, layer * 41) < melt * 0.90) continue;
            hits++;
            const slope = this._peakY(layer, px + 10) - this._peakY(layer, px - 10);
            const lit = slope < 0 ? 0.20 : -0.16;
            const depthIn = clamp(perpDepth / (H * 0.20), 0, 1);
            const brush = Math.sin(px * 0.036 + py * 0.030 + layer * 2.4) * 0.14;
            shadeSum += clamp((0.82 - depthIn * 0.44 + lit + brush) * (1 - melt * 0.65), 0.10, 0.96);
            if (si === 0) centerHit = true;
          }
          if (!hits) continue;

          const cov = hits / 5, avgSh = shadeSum / hits;
          const hv = hash3(col, r, (layer + 1) * 23);
          const featherW = ch * (layer === 0 ? 2.6 : (layer === 1 ? 2.4 : 1.8));
          const coreMask = smoothstep(0, featherW, perpDepth) * (1 - smoothstep(0.24, 0.90, melt));
          const tick = Math.floor(t * (coreMask < 0.65 ? 1.45 : 0.65) + hv * 7);
          const hChar = Math.floor(hash3(col, r, tick * 13 + layer) * 256);

          if (layer === 0) {
            // 远山：轮廓完整、实底连贯、柔边略柔和于近中两层，彻底告别零散淡烟！
            if (!centerHit || coreMask < 0.28 || cov < 0.45) {
              ctx.fillStyle = coreMask > 0.16 ? th.edgeHi : th.edgeLo;
              ctx.globalAlpha = baseAlpha * clamp(0.32 + coreMask * 0.64, 0.22, 0.74);
              ctx.fillText(coreMask > 0.20 ? EDGE_HEAVY[hChar % 2] : EDGE_LIGHT[hChar % 3], pxC, pyC + 1);
              continue;
            }
            const farBoxA = baseAlpha * clamp(smoothstep(0.18, 0.78, coreMask), 0.48, th.isLight ? 0.78 : 0.72);
            ctx.fillStyle = cells[clamp(Math.floor(avgSh * 5.8), 0, 5)];
            ctx.globalAlpha = farBoxA;
            ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);
            ctx.fillStyle = avgSh > 0.48 ? th.edgeHi : th.skinLo;
            ctx.globalAlpha = baseAlpha * clamp(0.66 + coreMask * 0.26, 0.60, 0.88);
            ctx.fillText(SKIN_RAMP[clamp(Math.floor(avgSh * 7.5), 0, SKIN_RAMP.length - 1)], pxC, pyC + 1);
            continue;
          }

          const rimJitter = hash3(col * 3 + 1, r * 7 + 5, layer * 17) * (layer === 2 ? 0.18 : 0.22);
          if (!centerHit || cov < 0.50 || coreMask + rimJitter < (layer === 2 ? 0.28 : 0.34)) {
            const denseRim = (coreMask > 0.16 && cov >= 0.34);
            ctx.fillStyle = denseRim ? th.edgeHi : th.edgeLo;
            ctx.globalAlpha = baseAlpha * clamp(0.28 + coreMask * 0.76, 0.22, 0.84);
            ctx.fillText(denseRim ? EDGE_HEAVY[hChar % 2] : EDGE_LIGHT[hChar % 3], pxC, pyC + 1);
            continue;
          }

          const boxAlpha = baseAlpha * clamp(smoothstep(0.16, 0.78, coreMask), layer === 2 ? 0.46 : 0.34, layer === 2 ? 0.99 : 0.92);
          ctx.fillStyle = cells[clamp(Math.floor(avgSh * 5.99), 0, 5)];
          ctx.globalAlpha = boxAlpha;
          ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);

          const rIdx = clamp(Math.floor(avgSh * SKIN_RAMP.length) + ((hChar % 3) - 1), 0, SKIN_RAMP.length - 1);
          const rockAcc = this._pickAccentColor(col, r, layer + 1, tick, 0.22 * ar);
          ctx.fillStyle = rockAcc || (avgSh > 0.48 ? th.skinHi : th.skinLo);
          ctx.globalAlpha = clamp(boxAlpha * (th.isLight ? 0.96 : (layer === 2 ? 0.96 : 0.86)), 0.36, 0.98);
          ctx.fillText(SKIN_RAMP[rIdx], pxC, pyC + 1);
        }
      }
      ctx.restore();
    }

    // 4 道域扭曲「烟雾缭绕」3 阶活码云气层
    _drawCloudBand(ctx, band) {
      const cw = this.cw, ch = this.ch, th = this.theme;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      const t = this.time * this.opts.speedScale;
      const startRow = Math.max(0, Math.floor((this.height * (band === 0 ? 0.04 : 0.18)) / ch));
      const endRow = Math.min(this.rows, Math.ceil((band === 0 ? this.height * 0.42 : (this.lakeY + this.height * 0.14)) / ch));

      ctx.save();
      for (let r = startRow; r < endRow; r++) {
        const y0 = r * ch, py = y0 + ch * 0.5;
        for (let col = 0; col < this.cols; col++) {
          const x0 = col * cw, px = x0 + cw * 0.5;
          const d = this._sampleCloud(band, px, py);
          if (d < 0.10) continue;

          const hv = hash3(col, r, band * 37 + 11);
          const tick = Math.floor(t * (band === 0 ? 1.6 : (2.2 + d * 1.1)) + hv * 8);
          const hChar = Math.floor(hash3(col, r, tick * 17 + band) * 256);

          if (band === 0 && d < 0.66) {
            if (d < 0.24 && hash3(col, r, 131 + (tick >> 1)) > (d - 0.08) * 4.2) continue;
            ctx.fillStyle = d > 0.42 ? th.cloudMid : th.cloudLo;
            ctx.globalAlpha = th.isLight
              ? clamp((d - 0.10) * 1.05, 0.14, 0.38)
              : clamp((d - 0.10) * 1.30, 0.14, 0.50);
            ctx.fillText(d > 0.44 ? (hChar % 3 === 0 ? "~" : EDGE_HEAVY[hChar % 2]) : EDGE_LIGHT[hChar % 3], px, py + 1);
            continue;
          }

          if (d < 0.30) {
            if (hash3(col, r, band * 19 + (tick >> 1)) > (d - 0.08) * 4.4) continue;
            ctx.fillStyle = th.cloudLo;
            ctx.globalAlpha = th.isLight
              ? clamp((d - 0.10) * 1.85, 0.16, 0.42)
              : clamp((d - 0.10) * 2.6, 0.16, 0.58);
            ctx.fillText(hChar % 4 === 0 ? "~" : EDGE_LIGHT[hChar % 3], px, py + 1);
            continue;
          }
          if (d < 0.56) {
            const edgeAcc = this._pickAccentColor(col, r, 20 + band, tick, (th.isLight ? 0.22 : 0.50) * ar);
            ctx.fillStyle = edgeAcc || th.cloudMid;
            ctx.globalAlpha = th.isLight
              ? clamp((d - 0.20) * 1.15, 0.24, 0.52)
              : clamp((d - 0.20) * 1.55, 0.28, 0.74);
            ctx.fillText(hChar % 3 === 0 ? "~" : EDGE_HEAVY[hChar % 2], px, py + 1);
            continue;
          }
          const cBucket = clamp(Math.floor(((d - 0.56) / 0.44) * 5.99), 0, 5);
          ctx.fillStyle = th.cloudCells[cBucket];
          ctx.globalAlpha = th.isLight
            ? clamp((band === 0 ? 0.24 : 0.36) + (d - 0.56) * 0.78, 0.24, 0.68)
            : clamp((band === 0 ? 0.16 : 0.22) + (d - 0.56) * 0.80, 0.16, 0.54);
          ctx.fillRect(x0 - 0.25, y0 - 0.25, cw + 0.5, ch + 0.5);

          const cAcc = this._pickAccentColor(col, r, 40 + band, tick, (th.isLight ? (band === 0 ? 0.18 : 0.28) : (band === 0 ? 0.50 : 0.85)) * ar);
          ctx.fillStyle = cAcc || th.cloudHi;
          ctx.globalAlpha = th.isLight
            ? clamp(0.36 + (d - 0.56) * 0.62, 0.34, 0.62)
            : clamp(0.44 + (d - 0.56) * 0.96, 0.40, 0.84);
          const gIdx = clamp(Math.floor(d * CLOUD_RAMP.length) + (hChar % 2) - 1, 0, CLOUD_RAMP.length - 1);
          ctx.fillText(CLOUD_RAMP[gIdx], px, py + 1);
        }
      }
      ctx.restore();
    }

    // 离屏分层山体缓存（在 resize/seed/theme/accentRate 变更时完整烘焙，稳态 0 尖峰且保持流云雾气实时穿插！）
    _drawCachedPeakLayer(ctx, layer) {
      const pc = this._peakCaches[layer];
      if (!pc) { this._drawPeakLayer(ctx, layer, null); return; }
      const W = this.width, H = this.height;
      if (pc.dirty) {
        const pctx = pc.ctx;
        pctx.save();
        pctx.setTransform(1, 0, 0, 1, 0, 0);
        pctx.clearRect(0, 0, pc.canvas.width, pc.canvas.height);
        pctx.setTransform(pc.canvas.width / W, 0, 0, pc.canvas.height / H, 0, 0);
        pctx.font = `600 ${Math.round(this.cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        pctx.textAlign = "center";
        pctx.textBaseline = "middle";
        this._drawPeakLayer(pctx, layer, pc);
        pctx.restore();
        pc.dirty = false;
      }
      ctx.drawImage(pc.canvas, 0, 0, W, H);
    }

    // 离屏 4 层流云缓存（首帧立绘，稳态每 2 帧轮流刷新 1 层 = 每层 7.5Hz 柔和漂移，云层 fillText 再降一半）
    _drawCachedCloudBand(ctx, band) {
      const cc = this._cloudCaches[band];
      if (!cc) { this._drawCloudBand(ctx, band); return; }
      const W = this.width, H = this.height;
      const needRedraw = cc.dirty || ((this._frameIdx & 7) === (band * 2));
      if (needRedraw) {
        const cctx = cc.ctx;
        cctx.save();
        cctx.setTransform(1, 0, 0, 1, 0, 0);
        cctx.clearRect(0, 0, cc.canvas.width, cc.canvas.height);
        cctx.setTransform(cc.canvas.width / W, 0, 0, cc.canvas.height / H, 0, 0);
        cctx.font = `600 ${Math.round(this.cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
        cctx.textAlign = "center";
        cctx.textBaseline = "middle";
        this._drawCloudBand(cctx, band);
        cctx.restore();
        cc.dirty = false;
      }
      ctx.drawImage(cc.canvas, 0, 0, W, H);
    }

    _renderScene(ctx) {
      const W = this.width, H = this.height, cw = this.cw, ch = this.ch, th = this.theme, lakeY = this.lakeY;
      const ar = clamp(this.opts.accentRate != null ? this.opts.accentRate : 1.0, 0, 2.5);
      if (this._spritesDirty) this._rebuildThemeSprites();
      if (this._cachesDirty) this._rebuildStaticSceneCaches();
      this._frameIdx++;

      // 贯通全画幅的天空—烟岚—水色预烘焙底幕（稳态 0 gradient、0 网格遍历）
      if (this._skyBgCanvas) {
        ctx.drawImage(this._skyBgCanvas, 0, 0, W, H);
      } else {
        ctx.fillStyle = th.skyTop; ctx.fillRect(0, 0, W, H);
      }

      ctx.font = `600 ${Math.round(cw * 1.12)}px Consolas, "Cascadia Mono", monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";

      // 0. 远空缥缈流云
      this._drawFogVeil(ctx, 0);
      this._drawCachedCloudBand(ctx, 0);

      // 1. 远近微平顶水墨群峰与缭绕烟雾流云交替穿插
      this._drawCachedPeakLayer(ctx, 0);
      this._drawFogVeil(ctx, 1);
      this._drawCachedCloudBand(ctx, 1);

      // 远景高空小飞鹤穿行于高空远云与远峰之间（depth < 0.45）
      const farAir = this.birds.filter((b) => b.mode === "air" && b.depth < 0.45).sort((a, b) => a.depth - b.depth);
      for (const fl of farAir) this._drawBird(ctx, fl);

      this._drawCachedPeakLayer(ctx, 1);
      this._drawFogVeil(ctx, 2);
      this._drawCachedCloudBand(ctx, 2);

      this._drawCachedPeakLayer(ctx, 2);

      // 2. 无边无沿的烟波镜湖：预烘焙静湖水底 + 100% 实时 60Hz 动态水波
      if (this._waterBaseCanvas) ctx.drawImage(this._waterBaseCanvas, 0, 0, W, H);
      const wTick = Math.floor(this.time * 2.0);
      const waterStartRow = Math.max(0, Math.floor((lakeY - H * 0.08) / ch));
      const baseRipA = th.isLight ? 0.44 : 0.36;
      for (let r = waterStartRow; r < this.rows; r++) {
        const y0 = r * ch, py = y0 + ch * 0.5;
        const pyPhase = this.time * 1.05 + py * 0.075;
        for (let col = 0; col < this.cols; col++) {
          const px = col * cw + cw * 0.5;
          const rip = Math.sin(px * 0.024 + pyPhase);
          if (rip <= 0.52) continue;
          const localS = this._shoreY(px) + Math.sin(px * 0.011 - this.time * 0.35) * ch * 0.9;
          const waterFade = smoothstep(-H * 0.03, H * 0.14, py - localS);
          if (waterFade <= 0.06) continue;
          const wAcc = this._pickAccentColor(col, r, 88, wTick, 0.36 * ar);
          ctx.fillStyle = wAcc || th.waterGlyph;
          ctx.globalAlpha = waterFade * baseRipA;
          ctx.fillText(waterFade < 0.45 ? "." : "~", px, py + 1);
        }
      }
      ctx.globalAlpha = 1;

      // 3. 宽阔无边水山交融烟岚带
      this._drawFogVeil(ctx, 3);
      this._drawCachedCloudBand(ctx, 3);

      // 近景领飞仙鹤掠过云海（depth >= 0.45，放在所有山体与云雾之上，确保穿山飞过也清晰可见！）
      const nearAir = this.birds.filter((b) => b.mode === "air" && b.depth >= 0.45).sort((a, b) => a.depth - b.depth);
      for (const fl of nearAir) this._drawBird(ctx, fl);

      // 浅滩涟漪能量场（使用预建 32 档 LUT，零每帧 rgba 字符串拼接！）
      const lut = this._wakeLUT;
      for (let r = 0; r < this.rows; r++) {
        const rowOff = r * this.cols;
        const py = r * ch + ch * 0.5 + 1;
        for (let col = 0; col < this.cols; col++) {
          const e = this.energy[rowOff + col];
          if (e < 0.11) continue;
          const li = clamp(Math.round(((e - 0.11) * 0.85 / 0.62) * 31), 1, 31);
          ctx.fillStyle = lut[li];
          ctx.fillText(e > 0.45 ? "~" : ".", col * cw + cw * 0.5, py);
        }
      }

      // 浅滩涉水与起降中的丹顶鹤（按 y 远近排序，近鹤自然遮挡远鹤、近大远小、带湖面柔影！）
      const sortedGround = this.birds.filter((b) => b.mode !== "air").sort((a, b) => a.y - b.y);
      for (const c of sortedGround) this._drawBird(ctx, c);

      // 岸边随风轻拂的芦苇荡
      if (this.opts.showReeds) {
        const seen = new Set();
        const rTick = Math.floor(this.time * 2.2);
        for (const rd of this.reeds) {
          let sw = Math.sin(this.time * 1.15 + rd.phase) * 24;
          if (this.opts.pointer && this.pointer.active) {
            const d = Math.hypot(rd.x - this.pointer.x, rd.baseY - rd.h * 0.5 - this.pointer.y);
            if (d < 170) sw += (rd.x > this.pointer.x ? 1 : -1) * (1 - d / 170) * 44;
          }
          const steps = Math.max(4, Math.ceil(rd.h / (ch * 0.72)));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const sc = clamp(Math.floor((rd.x + sw * t * t) / cw), 0, this.cols - 1);
            const sr = clamp(Math.floor((rd.baseY - rd.h * t) / ch), 0, this.rows - 1);
            const k = (sr << 10) | sc;
            if (seen.has(k)) continue;
            seen.add(k);
            const isPlume = t > 0.84;
            const rAcc = isPlume ? this._pickAccentColor(sc, sr, 95, rTick, 0.65 * ar) : null;
            ctx.fillStyle = rAcc || (isPlume ? th.reedPlume : th.reedCol);
            ctx.globalAlpha = isPlume ? 0.72 : (0.48 + 0.24 * t);
            ctx.fillText(isPlume ? (sw > 6 ? "%" : ";") : (sw * t > 10 ? "/" : (sw * t < -10 ? "\\" : "|")), sc * cw + cw * 0.5, sr * ch + ch * 0.5 + 1);
            ctx.globalAlpha = 1;
          }
        }
      }
    }

    // 模拟图片转发重压缩后的「电子包浆」微失真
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
      const d = img.data, copy = new Uint8ClampedArray(d);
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
      const k = this._mapBlurLevel(this.opts.blurLevel != null ? this.opts.blurLevel : 1.0);
      const kExtra = k > 1.25 ? clamp((k - 1.25) / (1.684 - 1.25), 0, 1) : 0;
      const isLight = Boolean(th && th.isLight);
      this._renderScene(this._bufCtx);
      if (this._blurCtx) {
        const b1w = this._blurCanvas.width, b1h = this._blurCanvas.height;
        const hx = Math.max(0.5, this.cw * 0.5 * (b1w / W));
        const hy = Math.max(0.5, this.ch * 0.5 * (b1h / H));
        this._blurCtx.globalCompositeOperation = "source-over";
        this._blurCtx.imageSmoothingEnabled = true;
        this._blurCtx.globalAlpha = 1;
        this._blurCtx.drawImage(this._bufCanvas, 0, 0, b1w, b1h);
        // 零自绘拷贝 ping-pong 可分离 2D 半周期反相低通滤波 (0.5 X -> 0.5 Y = 精确 1/4 四象限等权)，彻底消除摩尔纹大黑网且极速无停顿！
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
      let hasPatina = Boolean(this._patinaCanvas);
      if (this._patinaDirty) {
        hasPatina = this._buildPatinaFrame(k, isLight);
        if (hasPatina) this._patinaDirty = false;
      }

      // 先在低分 _blurCanvas (0.25x) 上合并 blur + patina + blur2 + blur3，像素量仅全屏的 6%，零画质损！
      if (this._blurCtx && this._blurCanvas) {
        const bctx = this._blurCtx;
        const blW = this._blurCanvas.width, blH = this._blurCanvas.height;
        bctx.save();
        if (hasPatina) {
          bctx.imageSmoothingEnabled = true;
          bctx.globalAlpha = clamp(0.14 + k * 0.12, 0.10, 0.30) * (isLight ? 0.72 : 1.0) * (1 - kExtra * 0.85);
          bctx.drawImage(this._patinaCanvas, 0, 0, blW, blH);
        }
        const mix2 = clamp((k - 0.24) * 0.96, 0, 0.86);
        if (this._blur2Canvas && mix2 > 0.01) {
          bctx.globalAlpha = mix2;
          bctx.drawImage(this._blur2Canvas, 0, 0, blW, blH);
        }
        const mix3 = clamp((k - 0.60) * 0.90, 0, 0.80) + kExtra * 0.14;
        if (this._blur3Canvas && mix3 > 0.01) {
          bctx.globalAlpha = clamp(mix3, 0, 0.96);
          bctx.drawImage(this._blur3Canvas, 0, 0, blW, blH);
          if (k > 0.90) {
            const off = (Math.min(k, 1.35) - 0.85) * 10 * (blW / W);
            const pad1 = Math.ceil(Math.abs(off) + 2);
            bctx.globalAlpha = clamp(mix3 * 0.42, 0, 0.55);
            bctx.drawImage(this._blur3Canvas, off - pad1, off * 0.5 - pad1, blW + pad1 * 2, blH + pad1 * 2);
            bctx.drawImage(this._blur3Canvas, -off - pad1, -off * 0.5 - pad1, blW + pad1 * 2, blH + pad1 * 2);
          }
          if (kExtra > 0.001) {
            const off2 = (3.5 + kExtra * 5.5) * (blW / W);
            const pad2 = Math.ceil(Math.abs(off2) + 2);
            bctx.globalAlpha = kExtra * 0.30;
            bctx.drawImage(this._blur3Canvas, off2 - pad2, -pad2, blW + pad2 * 2, blH + pad2 * 2);
            bctx.drawImage(this._blur3Canvas, -off2 - pad2, -pad2, blW + pad2 * 2, blH + pad2 * 2);
            bctx.drawImage(this._blur3Canvas, -pad2, off2 * 0.65 - pad2, blW + pad2 * 2, blH + pad2 * 2);
            bctx.drawImage(this._blur3Canvas, -pad2, -off2 * 0.65 - pad2, blW + pad2 * 2, blH + pad2 * 2);
          }
        }
        bctx.restore();
      }

      const comp = this._compCtx && this._compCanvas ? this._compCtx : ctx;
      const cwOut = comp === ctx ? W : this._compCanvas.width;
      const chOut = comp === ctx ? H : this._compCanvas.height;

      comp.save();
      comp.imageSmoothingEnabled = true;
      comp.globalCompositeOperation = "source-over";
      const sharpA = clamp(1.0 - Math.max(0, k - 0.68) * 0.96, 0.10, 1.0) * (1 - kExtra * 0.75);
      if (sharpA < 0.99) {
        comp.globalAlpha = 1;
        comp.fillStyle = th.skyTop;
        comp.fillRect(0, 0, cwOut, chOut);
      }
      comp.globalAlpha = sharpA;
      comp.drawImage(this._bufCanvas, 0, 0, cwOut, chOut);

      if (this._blurCanvas) {
        comp.globalAlpha = clamp((k - 0.02) * 0.95, 0.12, 0.94) + kExtra * 0.06;
        comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut);
      }
      if (!isLight) {
        const kGlow = Math.min(k, 1.30);
        const glowA = 0.24 + 0.16 * kGlow;
        comp.globalCompositeOperation = "lighter";
        if (this._blurCanvas) { comp.globalAlpha = glowA; comp.drawImage(this._blurCanvas, 0, 0, cwOut, chOut); }
        if (this._crushDirty) this._rebuildCrushCache();
        if (this._crushCanvas) {
          comp.globalCompositeOperation = "multiply"; comp.globalAlpha = 1;
          comp.drawImage(this._crushCanvas, 0, 0, cwOut, chOut);
        }
      }
      comp.globalCompositeOperation = "source-over";
      comp.globalAlpha = 1;
      const ovPat = this._grainPattern;
      if (ovPat) { comp.fillStyle = ovPat; comp.fillRect(0, 0, cwOut, chOut); }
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

    _renderIfPaused() { if (this.paused && !this.disposed && this.birds.length) this.render(); }
    _loop = (ts) => {
      if (this.disposed || this.paused) { this.rafId = 0; return; }
      const fps = this.opts.targetFps || 60;
      if (fps > 0 && fps < 144 && this.lastRenderTs && (ts - this.lastRenderTs) < (1000 / fps - 1.5)) { this.rafId = requestAnimationFrame(this._loop); return; }
      this.lastRenderTs = ts;
      const rawDt = this.lastTs ? (ts - this.lastTs) / 1000 : (1 / 60); this.lastTs = ts;
      const dt = clamp(rawDt > 0 ? rawDt : (1 / 60), 0.001, 0.05);
      try { this.time += dt; this._stepWorld(dt); this.render(); }
      catch (err) { if (typeof console !== "undefined" && console.error) console.error("[AsciiCraneMist]", err); }
      if (!this.disposed && !this.paused) this.rafId = requestAnimationFrame(this._loop); else this.rafId = 0;
    };
    step(dt) { const s = clamp(dt || (1 / 60), 0.001, 0.05); this.time += s; this._stepWorld(s); }
    start() { if (!this.paused && !this.disposed && !this.rafId && typeof requestAnimationFrame !== "undefined") { this.lastTs = 0; this.lastRenderTs = 0; this.rafId = requestAnimationFrame(this._loop); } }
    setPaused(f) { const n = Boolean(f); if (this.paused === n) return this.paused; this.paused = n; if (n) { if (this.rafId && typeof cancelAnimationFrame !== "undefined") { cancelAnimationFrame(this.rafId); this.rafId = 0; } } else { this.lastTs = 0; this.lastRenderTs = 0; this.start(); } return this.paused; }
    setTheme(n) {
      if (THEMES[n]) {
        this.opts.theme = n; this.theme = THEMES[n];
        this._spritesDirty = true; this._crushDirty = true;
        this._invalidateAllCaches(true);
        this._renderIfPaused();
      }
    }
    setSeed(v) {
      const next = clamp(Math.round(Number(v) || 1), 1, 99);
      this.opts.seed = next;
      this.time = 0;
      this.energy.fill(0);
      this.energyTmp.fill(0);
      this._buildLayout();
      this._buildReeds();
      this._initWorld();
      this._invalidateAllCaches(true);
      this._renderIfPaused();
    }
    setSpeedScale(v) { this.opts.speedScale = clamp(Number(v) || 1, 0.3, 2.0); }
    setShowReeds(f) { this.opts.showReeds = Boolean(f); this._renderIfPaused(); }
    setAccentRate(v) { const n = Number(v); this.opts.accentRate = clamp(Number.isFinite(n) ? n : 1.0, 0, 2.5); this._invalidateAllCaches(false); this._renderIfPaused(); }
    setPointerEnabled(f) { this.opts.pointer = Boolean(f); if (!f) this.pointer.active = false; }
    setCopyBlur(f) { const _n = Boolean(f), _chg = this.opts.copyBlur !== _n; this.opts.copyBlur = _n; if (_chg && this.width && this.height) { const _d = _n ? 1 : Math.min(2, this.opts.dpr || 1); const _tw = Math.round(this.width * _d), _th = Math.round(this.height * _d); if (this.canvas.width !== _tw || this.canvas.height !== _th) { this.canvas.width = _tw; this.canvas.height = _th; this.ctx.setTransform(_d, 0, 0, _d, 0, 0); } } this._renderIfPaused(); }
    setBlurLevel(v) { const n = Number(v); this.opts.blurLevel = clamp(Number.isFinite(n) ? n : 1.0, 0.10, 1.60); this._crushDirty = true; this._patinaDirty = true; this._renderIfPaused(); }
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

  if (typeof module !== "undefined" && module.exports) module.exports = { AsciiCraneMistEngine, THEMES };
  globalScope.AsciiCraneMistEngine = AsciiCraneMistEngine;
})(typeof window !== "undefined" ? window : globalThis);
