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
