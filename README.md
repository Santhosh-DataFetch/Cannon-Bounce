<div align="center">

# Cannon Bounce

### Aim. Launch. Bounce. Hit every target.

A colorful, two-stage physics arcade game built with HTML5 Canvas and vanilla JavaScript.

**[▶ PLAY CANNON BOUNCE](https://cannon-bounce.vercel.app/)**

[Source repository](https://github.com/Santhosh-DataFetch/Cannon-Bounce)

</div>

---

## Overview

Cannon Bounce is a physics-based arcade game. Set the cannon's angle and launch power, fire the character across the stage, and use platforms and spring pads to reach every star target before time runs out.

There are two playable stages: a relaxed training level for learning the controls, followed by a more demanding moving-platform challenge with a shorter countdown.

## Gameplay

### Stage 1 — Training Grounds

A beginner-friendly arena with three targets, fixed platforms, and a spring pad. Learn to aim, tune launch power, and use bounces to reach targets.

### Stage 2 — Moving Mayhem

A faster challenge with four targets, moving platforms, spring pads, and a shorter time limit. Plan each launch and adjust your aim as the stage geometry shifts.

## Controls

| Input | Action |
|---|---|
| Move the mouse over the game | Aim the cannon |
| Left-click | Launch the character |
| `←` / `→` or `A` / `D` | Adjust the cannon angle |
| `W` / `S` or `↑` / `↓` | Increase or decrease launch power |
| `Space` | Launch the character |
| `R` | Restart the current stage |
| `Esc` | Pause or resume |

## Features

- **Cannon aiming:** Aim with the mouse or keyboard and preview the projected trajectory.
- **Adjustable launch power:** Tune each shot to reach targets at different heights and distances.
- **Arcade physics:** Gravity, velocity, collisions, platform landings, and spring-assisted bounces.
- **Target scoring:** Hit targets to earn points and clear the stage.
- **Two playable stages:** A guided training area and a moving-platform challenge.
- **Game flow:** Title screen, instructions, HUD, pause menu, restart, victory, and defeat states.
- **Audio feedback:** Procedurally generated sound effects with an in-game sound toggle.
- **Responsive layout:** Interface adapts to desktop and smaller screens.

## Run locally

Cannon Bounce is a static browser game. It does not require a package installation or build process.

```bash
git clone https://github.com/Santhosh-DataFetch/Cannon-Bounce.git
cd Cannon-Bounce
python3 -m http.server 8080
```

Open **http://localhost:8080** in your browser.

> Use a local HTTP server rather than opening `index.html` directly with `file://`.

## Project structure

```text
Cannon-Bounce/
├── index.html   # Game page and interface
├── style.css    # Layout, styling, and responsive design
├── game.js      # Canvas rendering, physics, controls, and game states
├── assets/      # Game art and supporting assets (if present)
└── README.md    # Project documentation
```

## Built with

- **HTML5** — page structure and Canvas element
- **CSS3** — visual design and responsive layout
- **JavaScript (ES modules)** — game loop, input, physics, collisions, UI, and audio
- **Canvas 2D API** — real-time rendering
- **Web Audio API** — lightweight procedural sound effects

No game engine or external runtime dependencies are required.

## Live version

The production web version is deployed on Vercel:

**[https://cannon-bounce.vercel.app/](https://cannon-bounce.vercel.app/)**

The Vercel project is linked to this GitHub repository. New commits to the production branch can trigger automatic deployments.

---

<div align="center">

Made for the joy of a perfectly timed bounce. ✦

</div>
