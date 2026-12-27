# ASCII Live Wallpapers · Vol. 1

[![Live Demo](https://img.shields.io/badge/Live_Demo-Play_in_Browser-1f6feb?style=for-the-badge)](https://pandaranger37.github.io/ascii-live-wallpapers/)
[![Based on stackedlol/ascii-sharks](https://img.shields.io/badge/Based_on-stackedlol%2Fascii--sharks-0969da?style=for-the-badge&logo=github)](https://github.com/stackedlol/ascii-sharks)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ea043?style=for-the-badge)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Pure_Canvas_2D-Zero_Dependencies-8957e5?style=for-the-badge)](#quick-start)
[![Wallpaper Engine](https://img.shields.io/badge/Wallpaper_Engine-Web_Ready-f0883e?style=for-the-badge)](#use-in-wallpaper-engine)

**An expanding collection of procedural 2D ASCII live wallpapers built with pure HTML5 Canvas — zero dependencies, truly non-repeating real-time motion, optical soft-blur patina, and native Wallpaper Engine support.**

一个持续扩充、不限题材的纯 Canvas 2D 实时 ASCII 动态壁纸库——零依赖、无需构建、真正永不循环的实时随机演进、独有光学柔焦包浆质感，原生支持浏览器直开与 Wallpaper Engine 实时调参。

> **Credit & Origin / 灵感与开源致谢**  
> Built upon and inspired by **[`stackedlol/ascii-sharks`](https://github.com/stackedlol/ascii-sharks)** by **stackedlol / drewdi** (MIT License).  
> **#1 ASCII Deep Ocean** is a direct Wallpaper Engine adaptation & extension of `stackedlol/ascii-sharks` (NOT an original creation — full credit to the original author). Starting from that spark, this repository keeps expanding into new visual worlds across diverse themes and styles. All works are released under the **MIT License**.
>
> 本项目基于 GitHub 开源项目 **[`stackedlol/ascii-sharks`](https://github.com/stackedlol/ascii-sharks)**（原作者 `stackedlol / drewdi`，MIT 协议）延伸创作。其中第 1 套《代码深海》直接改编自原作并完整保留 MIT 许可（明确声明非原创）；其余作品由此灵感出发，持续向更多元的视觉题材与世界观拓展。

---

## Why This Pack? / 与常见 ASCII 项目的区别

- **Living Bokeh Aesthetic**：Unlike raw sharp terminal ASCII, every scene pairs living asynchronous glyphs with an optional optical soft-blur & subtle vintage patina filter — toggle freely between dreamy light-and-shadow and razor-sharp characters.
- **Zero Build, ~100–200 KB Each**：No `npm install`, no WebGL shader setup, no heavy looping MP4 videos. Open `index.html` in any browser or load `project.json` in Wallpaper Engine directly.
- **Truly Non-Repeating Motion + 99 Procedural Seeds**：Real-time randomized physics, weather, and wildlife trajectories never loop; 99 layout seeds (`#1–#99`) plus multiple color palettes give every scene huge visual range.
- **Wallpaper Engine Ready**：10–22 real-time EN / 简体中文 / 繁體中文 panel controls per wallpaper, plus native `setPaused(true)` zero-CPU/GPU sleep during fullscreen games.

---

## Vol. 1 · 8 Live Wallpapers / 第一批 8 套实录动图

### 1. 代码深海 · ASCII Deep Ocean (`00-deep-ocean-sharks`, Direct Remix of `stackedlol/ascii-sharks`)

![代码深海 preview](./previews/00-deep-ocean-sharks.gif)

- Direct adaptation & homage to [`stackedlol/ascii-sharks`](https://github.com/stackedlol/ascii-sharks) (MIT License, Copyright (c) 2026 drewdi).
- 8 marine species (abyssal blue whale, humpback whale, green turtle, hammerhead/thresher/tiger sharks, manta ray, small fish), 2 fish-school systems (including giant ribbon stream), open-ocean cruising, cursor scattering, and **22 real-time controls**.
- Themes: `深海青金 Deep Teal` · `原版纯黑 Pure Black` | Folder: [`wallpapers/00-deep-ocean-sharks/`](./wallpapers/00-deep-ocean-sharks/)

---

### 2. 云海群峰 · ASCII Cloud Peaks (`18-cloud-eagles`)

![云海群峰 preview](./previews/18-cloud-eagles.gif)

- 4-tier layered peaks with 6 distinct rock silhouettes, drifting wind-modulated cloud valleys, continuous color bleed, roaming high-altitude birds, and mouse breeze dispersal.
- Themes: `素宣水墨 Xuan Paper` · `玄夜水墨 Dark Ink` · `青绿烟岚 Celadon Mist` | Folder: [`wallpapers/18-cloud-eagles/`](./wallpapers/18-cloud-eagles/)

---

### 3. 樱花大道 · ASCII Sakura Boulevard (`13-cherry-rain`)

![樱花大道 preview](./previews/13-cherry-rain.gif)

- Deep-perspective blossom boulevard with layered live-ASCII canopies, 3-depth drifting petals, passing vehicles with headlights, slow strolling silhouettes, and breathing streetlamps.
- Themes: `樱花隧道 Sakura Tunnel` · `暗夜樱道 Night Sakura` · `暮紫花廊 Moonlit Plum` | Folder: [`wallpapers/13-cherry-rain/`](./wallpapers/13-cherry-rain/)

---

### 4. 昼夜麦浪 · ASCII Golden Wheat Waves (`16-wheat-sunset`)

![昼夜麦浪 preview](./previews/16-wheat-sunset.gif)

- 11-layer perspective field with 3-tier mixed glyph blocks, irregular oblique wind waves, soft feathered horizon, 180s day/night sun-moon-stars cycle, plus a random-seed **Scarecrow & Perched Crows** Easter egg (~32% of seeds, e.g. `#9 / #37 / #64 / #87`).
- Themes: `鎏金昼夜 Golden Harvest` · `绯霞秋麦 Rose Dusk` · `玄墨黑白 Ink Mono` | Folder: [`wallpapers/16-wheat-sunset/`](./wallpapers/16-wheat-sunset/)

---

### 5. 珊瑚海 · ASCII Coral Sea (`17-coral-reef`)

![珊瑚海 preview](./previews/17-coral-reef.gif)

- 5-layer 3D rocky reef with 13 rock-hugging coral species, roaming fish schools, shy clownfish & sea turtle, **reverse monochrome accent slider** (injects B&W glyphs into vivid corals), localized UV glow, plus a **10% distant deep-sea submarine** Easter egg (e.g. `#7 / #28 / #42`).
- Themes: `蔚蓝礁谷 Sunlit Canyon` · `紫外荧光 UV Actinic` · `幽夜微光 Twilight Bio` | Folder: [`wallpapers/17-coral-reef/`](./wallpapers/17-coral-reef/)

---

### 6. 深海蓝鲸 · ASCII Abyssal Blue Whale (`11-whale-deep`)

![深海蓝鲸 preview](./previews/11-whale-deep.gif)

- Fine dark-velvet ASCII grain, 14-segment flexible-spine blue whales cruising past 3 baitfish schools, 10 dynamic undulating light shafts, and a colossal half-screen abyssal silhouette gliding deep below.
- Themes: `深渊湛蓝 Abyss Blue` · `翡翠海沟 Emerald Trench` · `暮靛深海 Twilight Indigo` | Folder: [`wallpapers/11-whale-deep/`](./wallpapers/11-whale-deep/)

---

### 7. 云烟野鹤 · ASCII Misty Wild Cranes (`12-crane-mist-lake`)

![云烟野鹤 preview](./previews/12-crane-mist-lake.gif)

- 3-tier misty lake vista with fine-grained cranes cycling non-repeatingly between wading, water-runoff takeoffs, and smooth gliding landings, with subtle reed and water ripples on hover.
- Themes: `烟雨素墨 Ink Mist` · `青碧晓雾 Jade Dawn` · `残阳秋苇 Amber Dusk` · `素宣烟雨 Xuan Paper` | Folder: [`wallpapers/12-crane-mist-lake/`](./wallpapers/12-crane-mist-lake/)

---

### 8. 烟雨荷塘 · ASCII Misty Lotus Pond (`21-lotus-rain`)

![烟雨荷塘 preview](./previews/21-lotus-rain.gif)

- Layered lotus clusters, soft-petal blooms, horizontal water-sliced reflections, distant perspective pads, and interactive rain ripples on hover or click.
- Themes: `青黛烟雨 Misty Jade` · `玄墨白莲 Obsidian Lily` · `雾岚粉荷 Fog Blossom` | Folder: [`wallpapers/21-lotus-rain/`](./wallpapers/21-lotus-rain/)

---

## Roadmap / 后续持续更新

- **Vol. 2 (Ready Next)**: 7 additional worlds already built (`03 雪林不冻湖` / `04 风吹树林` / `05 荷塘锦鲤` / `06 英雄竹海` / `10 秋溪红叶` / `22 残荷墨影` / `23 踏雪寻踪`).
- **Vol. 3 & Beyond**: Expanding freely into new themes, styles, and interactive worlds — open to ideas via Issues.

---

## Quick Start / 使用方式

### Live Demo / 在线直接体验
Open **[https://pandaranger37.github.io/ascii-live-wallpapers/](https://pandaranger37.github.io/ascii-live-wallpapers/)** directly in your browser (or download/clone this repo and double-click any `wallpapers/<name>/index.html`).

### Use in Wallpaper Engine / 导入 Wallpaper Engine
1. Download or clone this repository locally.
2. Open **Wallpaper Engine** → **Wallpaper Editor** (壁纸编辑器) → **Open Wallpaper** → select any `wallpapers/<name>/project.json`.
3. Tweak themes, seeds (`#1–#99`), speed, soft-blur patina, block size, and accent spark live in the right panel.

> **Tip**: Set Wallpaper Engine FPS to `30` or `60` and keep *"Other application fullscreen = Pause"* enabled for `0%` CPU/GPU impact during games.

---

## Credits & License

- **Original Work & Inspiration**: [`stackedlol/ascii-sharks`](https://github.com/stackedlol/ascii-sharks) by **stackedlol (drewdi)** (`Copyright (c) 2026 drewdi`, MIT License).
- **License**: [MIT License](./LICENSE).
