<div align="center">

# ✦ Cannon Bounce

### Aim. Launch. Bounce. Conquer all five sky arenas.

A vibrant, physics-driven 5-stage arcade cannon game crafted with **HTML5 Canvas 2D**, **Web Audio API**, and zero-dependency **vanilla ES modules**.

[![Live Demo](https://img.shields.io/badge/Play_Live-Vercel-ffd166?style=for-the-badge&logo=vercel&logoColor=11162d)](https://cannon-bounce.vercel.app/)
[![Stages](https://img.shields.io/badge/Campaign-5_Stages-79e0c1?style=for-the-badge)](https://github.com/Santhosh-DataFetch/Cannon-Bounce)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-76a8ff?style=for-the-badge)](https://github.com/Santhosh-DataFetch/Cannon-Bounce)
[![Canvas 2D](https://img.shields.io/badge/Engine-Canvas_2D_%2B_Web_Audio-ff665c?style=for-the-badge)](https://github.com/Santhosh-DataFetch/Cannon-Bounce)

<br />

**[▶ PLAY CANNON BOUNCE LIVE](https://cannon-bounce.vercel.app/)** · **[Explore Stages](#-5-stage-campaign)** · **[Controls](#-controls--shortcuts)** · **[Run Verification](#-local-development--verification)**

<br />

<img src="assets/gameplay-training-grounds.png" alt="Cannon Bounce gameplay showing launch power gauge, spring pad, and glowing star targets" width="820" />

</div>

---

## Table of Contents

- [Overview](#-overview)
- [5-Stage Campaign](#-5-stage-campaign)
- [Arena Mechanics & Physics](#-arena-mechanics--physics)
- [Scoring & Star Rating System](#-scoring--star-rating-system)
- [Controls & Shortcuts](#-controls--shortcuts)
- [Architecture & Project Structure](#-architecture--project-structure)
- [Accessibility & Modern Web Standards](#-accessibility--modern-web-standards)
- [Local Development & Verification](#-local-development--verification)
- [Deployment](#-deployment)

---

## 🎯 Overview

**Cannon Bounce** is a precision-arc physics arcade game where every shot counts. Dial in your launch angle and cannon power with a live step-simulated trajectory preview, fire the fearless mascot across floating sky arenas, chain bounces off spring pads and bumper orbs, ride vertical wind updrafts, and bank past stone deflectors to shatter every glowing star target before the countdown expires.

### Key Highlights

- **5 Hand-Crafted Stages** — Progress from beginner training islands to moving platforms, canyon bumper trick shots, a wind-swept sky fortress, and a twilight starfield finale.
- **Step-Simulated Trajectory Guide** — Dotted launch preview integrates exact gravity (`900 px/s²`), horizontal air drag, and wind updraft lift in real time.
- **Combo & Par Star System** — Hit multiple star targets in a single flight for escalating combo multipliers and earn up to `3★` per stage based on par efficiency.
- **Persistent Progress** — Tracks your personal best score and per-stage star ratings locally via `localStorage`, with direct stage selection from the home screen.
- **Procedural Web Audio** — Synthesized cannon blasts, spring boings, bumper chimes, ascending combo notes, and a multi-note victory fanfare with zero external audio files.
- **Zero Build Step** — Pure standards-based HTML5, CSS3, and ES Modules that run immediately in any modern browser.

---

## 🗺️ 5-Stage Campaign

| Stage | Name | Targets | Time Limit | Par Shots | Signature Mechanics | Visual Theme |
|:---:|---|:---:|:---:|:---:|---|---|
| **01** | **Training Grounds** | 3 | `90s` | 3 | Static platforms, Spring pad | Clear sky & mint islands |
| **02** | **Moving Mayhem** | 4 | `55s` | 3 | Horizontal moving platform, Dual springs | Warm dusk & slate hills |
| **03** | **Spring Canyon** | 5 | `60s` | 3 | Multi-tier springs, Moving pad, Bumper orb | Sunset canyon gradient |
| **04** | **Sky Fortress** | 5 | `65s` | 4 | Vertical elevator, Stone deflector, Wind updraft, Bumper | Alpine twilight fortress |
| **05** | **Starlight Finale** | 6 | `75s` | 4 | Dual bumpers, Wind updraft, Stone wall, Elevators, Springs | Nebula cosmos & starfield |

<details>
<summary><strong>Stage-by-Stage Tactical Breakdown</strong></summary>

1. **Stage 01 — Training Grounds:** Master cannon angle and launch power across two solid ledges and a central spring pad.
2. **Stage 02 — Moving Mayhem:** Time your launches against an oscillating horizontal platform while chaining high-arc spring bounces.
3. **Stage 03 — Spring Canyon:** Chain ascending spring pads across the canyon and use the overhead bumper orb to ricochet into upper targets.
4. **Stage 04 — Sky Fortress:** Ride the emerald wind updraft over the stone fortress wall, bounce off the vertical elevator platform, and angle shots into the rear guard targets.
5. **Stage 05 — Starlight Finale:** Combine every mechanic under a twinkling starfield — thread the wind tunnel, rebound between dual neon bumper orbs, clear the stone barrier, and sweep all 6 starlight targets.

</details>

---

## ⚙️ Arena Mechanics & Physics

| Element | Visual Cue | Physics Behavior |
|---|---|---|
| **Normal Platform** | Crisp mint top cap | Standard bounce (`0.76×` vertical velocity, min `300 px/s` rebound) |
| **Spring Pad** | Golden cap with zigzag coil | High-energy launch (`1.12×` vertical velocity) for upper tiers |
| **Moving Platform** | Coral cap (horizontal patrol) | Oscillates horizontally & transfers lateral momentum on bounce |
| **Elevator Platform** | Mint cap with `▲ ▼` arrows | Oscillates vertically (`±58 px`) to bridge high and low elevations |
| **Bumper Orb** | Glowing magenta-gold ring | Full 2D normal reflection (`1.05×–1.08×` bounce, min `420 px/s` exit speed) |
| **Wind Updraft** | Translucent teal air column | Applies continuous upward lift (`-1250` to `-1300 px/s²`) |
| **Stone Deflector** | Beveled slate block with rivets | Solid AABB-circle reflection (`0.78` restitution) blocking direct lines |

---

## 🏆 Scoring & Star Rating System

- **Target Hit:** `100 + floor(remainingTime)` points per star target.
- **Multi-Target Shot Combo:** Hitting multiple targets during a single flight adds `+(combo - 1) × 50` bonus points per consecutive hit and plays an ascending chime.
- **Stage Clear Time Bonus:** Clearing all targets awards `ceil(remainingTime) × 10` bonus points.
- **Par Star Rating:**
  - `★★★` — Clear in **≤ Par Shots**
  - `★★☆` — Clear in **≤ Par Shots + 2**
  - `★☆☆` — Clear in **> Par Shots + 2**

---

## 🎮 Controls & Shortcuts

| Input | Action |
|---|---|
| **Mouse / Touch Move** | Aim cannon angle toward pointer |
| **Click / Tap** | Aim & launch mascot projectile |
| `←` / `→` or `A` / `D` | Adjust cannon angle (hold `Shift` for precision fine aim) |
| `W` / `S` or `↑` / `↓` | Adjust launch power (`420–900 px/s`, hold `Shift` for fine steps) |
| `Space` | Launch mascot projectile |
| `1` – `5` | Jump directly to Stage `01` – `05` |
| `R` | Restart current stage |
| `M` | Toggle procedural audio on/off |
| `Esc` | Pause or resume active stage |

---

## 🧱 Architecture & Project Structure

Cannon Bounce is organized into focused, zero-dependency ES modules with clear separation between stage data, physics/rendering loop, audio synthesis, and progress persistence:

```mermaid
flowchart LR
  HTML["index.html (UI & Dialogs)"] --> Game["game.js (Loop, Physics & Canvas 2D)"]
  CSS["style.css (Theme, Layout & Motion)"] --> HTML
  Levels["levels.js (5 Stages & Palettes)"] --> Game
  Audio["audio.js (Web Audio Synth)"] --> Game
  Storage["storage.js (localStorage & Stars)"] --> Game
  Tests["scripts/verify-levels.mjs & test-game.mjs"] -. verifies .-> Levels
  Tests -. verifies .-> Storage
  Tests -. verifies .-> HTML
```

```text
Cannon-Bounce/
├── index.html                    # Semantic app shell, HUD, stage select, and modal dialogs
├── style.css                     # Responsive layout, focus rings, reduced-motion, and theme tokens
├── game.js                       # 60fps loop, physics collisions, trajectory preview, and Canvas renderer
├── levels.js                     # 5-stage campaign definitions, themes, bumpers, blocks, and winds
├── audio.js                      # Procedural Web Audio synthesizer (chimes, impacts, fanfare)
├── storage.js                    # Persistent high scores, stage stars, and par efficiency logic
├── assets/
│   └── gameplay-training-grounds.png
└── scripts/
    ├── verify-levels.mjs         # Physics simulation proving every target in Stages 1–5 is reachable
    └── test-game.mjs             # Unit tests for level schema, star rating, audio, and DOM IDs
```

---

## ♿ Accessibility & Modern Web Standards

- **Semantic Landmarks & Dialogs:** Separated `<header>`, `<main>`, and `<footer>` landmarks with `role="dialog"` / `aria-modal="true"` overlays and background `inert` locking + focus restoration.
- **Screen Reader Announcements:** In-game score/combo toasts announce via a polite `aria-live="polite"` region, and expandable controls expose `aria-expanded` / `aria-controls`.
- **Keyboard & Focus UX:** Full keyboard playability (`← →`, `W / S`, `Shift` fine aim, `Space`, `1–5`, `R`, `M`, `Esc`) paired with high-contrast `:focus-visible` focus rings.
- **Motion & Touch Ergonomics:** Decorative idle animations respect `@media (prefers-reduced-motion: no-preference)`, interactive buttons enforce `44×44px` minimum target size, and the `<canvas>` uses `touch-action: none` for uninterrupted touch aiming.

---

## 🛠️ Local Development & Verification

Cannon Bounce requires **no npm install or bundler**. Serve the repository over any local HTTP server:

```bash
git clone https://github.com/Santhosh-DataFetch/Cannon-Bounce.git
cd Cannon-Bounce
python3 -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

> Use a local HTTP server rather than `file://` so ES module imports (`levels.js`, `audio.js`, `storage.js`) resolve cleanly under CORS rules.

### Automated Verification Suite

Run the included Node.js test suites (requires Node.js 18+) to validate level schema integrity, star-rating persistence, DOM element bindings, and physics reachability of every target across all 5 stages:

```bash
node scripts/test-game.mjs
node scripts/verify-levels.mjs
```

---

## 🚀 Deployment

The production build is deployed on **Vercel** from the `main` branch:

- **Live URL:** [https://cannon-bounce.vercel.app/](https://cannon-bounce.vercel.app/)
- Because the app consists solely of static HTML, CSS, and ES modules, pushing to `main` deploys directly with zero build configuration.

---

<div align="center">

Built with precision physics & zero dependencies. ✦ **Cannon Bounce — 5-Stage Edition**

</div>
