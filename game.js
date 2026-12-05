import { levels } from './levels.js';
import { beep, isSoundEnabled, playFanfare, playTargetChime, setSoundEnabled } from './audio.js';
import { computeStars, loadProgress, saveStageResult } from './storage.js';

const $ = (id) => document.getElementById(id);
const canvas = $('board');
const ctx = canvas.getContext('2d');
const W = 960;
const H = 540;

let level = 1;
let score = 0;
let time = 0;
let remaining = 0;
let targets = [];
let platforms = [];
let bumpers = [];
let winds = [];
let blocks = [];
let player = null;
let cannon = { x: 110, y: 410, angle: -0.55, power: 650 };
let state = 'menu';
let paused = false;
let last = 0;
let particles = [];
let shots = 0;
let toastTimer = 0;

function showToast(t) {
  $('toast').textContent = t;
  $('toast').classList.remove('hidden');
  toastTimer = 1.4;
}

function init(n) {
  level = n;
  const l = levels[n - 1];
  time = l.time;
  remaining = l.targets.length;
  targets = l.targets.map(([x, y]) => ({
    x,
    y,
    r: 19,
    hit: false,
    phase: Math.random() * 6,
  }));
  platforms = l.platforms.map(([x, y, w, h, type], i) => ({
    x,
    y,
    w,
    h,
    type,
    baseX: x,
    baseY: y,
    phase: i * 1.7,
  }));
  bumpers = (l.bumpers || []).map((b) => ({
    x: b.x,
    y: b.y,
    r: b.r || 24,
    bounce: b.bounce || 1.06,
    flash: 0,
  }));
  winds = (l.winds || []).map((w) => ({
    x: w.x,
    y: w.y,
    w: w.w,
    h: w.h,
    force: w.force ?? -1250,
  }));
  blocks = (l.blocks || []).map((b) => ({
    x: b.x,
    y: b.y,
    w: b.w,
    h: b.h,
  }));
  cannon = { x: l.cannon[0], y: l.cannon[1], angle: -0.55, power: 650 };
  player = null;
  particles = [];
  shots = 0;
  score = n === 1 ? 0 : score;
  state = 'playing';
  paused = false;
  $('menu').classList.add('hidden');
  $('result').classList.add('hidden');
  $('pause').classList.add('hidden');
  $('appMain').inert = false;
  $('game').classList.remove('hidden');
  $('levelLabel').textContent = String(n).padStart(2, '0') + ' / ' + l.name;
  $('hint').textContent = l.hint;
  updateHud();
  beep(520, 0.12);
}

function updateHud() {
  $('score').textContent = String(score).padStart(5, '0');
  $('timer').textContent = Math.ceil(time) + 's';
  $('targets').textContent = targets.filter((t) => t.hit).length + ' / ' + targets.length;
}

function result(win) {
  const l = levels[level - 1];
  const isLast = level >= levels.length;
  const stars = win ? computeStars(shots, l.parShots || 3) : 0;
  if (win) {
    saveStageResult(level, levels.length, score, stars);
  }
  state = 'result';
  $('result').classList.remove('hidden');
  $('appMain').inert = true;
  $('resultIcon').textContent = win ? (isLast ? '👑' : '🏆') : '💥';
  $('resultEyebrow').textContent = win ? (isLast ? 'CAMPAIGN COMPLETE' : 'STAGE CLEARED') : 'TIME / FLIGHT OVER';
  $('resultTitle').textContent = win ? l.winTitle : 'NICE TRY!';
  $('resultText').textContent = win ? l.winMessage : 'The arena is ready when you are. Take another shot!';
  $('resultStars').textContent = win ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
  $('resultStars').setAttribute('aria-label', `${stars} of 3 stars`);
  $('finalScore').textContent = score;
  $('resultShots').textContent = `SHOTS ${shots} · PAR ${l.parShots || 3}`;
  $('nextBtn').classList.toggle('hidden', isLast || !win);
  $('againBtn').textContent = win && isLast ? 'PLAY AGAIN' : 'RETRY STAGE';
  const focusTarget = isLast || !win ? $('againBtn') : $('nextBtn');
  focusTarget.focus();
  if (win) playFanfare();
  else beep(150, 0.35, 'sawtooth');
}

function launch() {
  if (state !== 'playing' || paused || player) return;
  const v = cannon.power;
  player = {
    x: cannon.x + Math.cos(cannon.angle) * 48,
    y: cannon.y + Math.sin(cannon.angle) * 48,
    vx: Math.cos(cannon.angle) * v,
    vy: Math.sin(cannon.angle) * v,
    r: 15,
    rot: 0,
    alive: true,
    trail: [],
    combo: 0,
  };
  shots++;
  burst(player.x, player.y, 18, '#ffd166');
  beep(180, 0.2, 'sawtooth', 0.07);
  $('hint').textContent = 'FLY TRUE! BOUNCE OFF THE SPRING PADS';
}

function burst(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 50 + Math.random() * 260;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.4 + Math.random() * 0.65,
      max: 0.9,
      size: 2 + Math.random() * 5,
      color,
    });
  }
}

function update(dt) {
  if (state !== 'playing' || paused) return;
  time -= dt;
  if (time <= 0) {
    time = 0;
    updateHud();
    result(false);
    return;
  }
  const t = performance.now() / 1000;
  platforms.forEach((p) => {
    if (p.type === 'moving') {
      p.x = p.baseX + Math.sin(t * 1.15 + p.phase) * 62;
      p.y = p.baseY + Math.sin(t * 1.8 + p.phase) * 12;
    } else if (p.type === 'v-moving') {
      p.y = p.baseY + Math.sin(t * 1.45 + p.phase) * 58;
    }
  });
  targets.forEach((q) => {
    q.phase += dt * 2;
  });
  bumpers.forEach((b) => {
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 4);
  });

  if (player) {
    const p = player;
    const prevY = p.y;
    p.vy += 900 * dt;
    for (const w of winds) {
      if (p.x + p.r > w.x && p.x - p.r < w.x + w.w && p.y + p.r > w.y && p.y - p.r < w.y + w.h) {
        p.vy += w.force * dt;
      }
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vx * dt * 0.006;
    p.vx *= Math.pow(0.995, dt * 60);
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 14) p.trail.shift();

    // Ground contact is edge-triggered: never emit particles every frame while resting.
    if (prevY + p.r <= 480 && p.y + p.r >= 480 && p.vy > 0) {
      p.y = 480 - p.r;
      p.floorBounces = (p.floorBounces || 0) + 1;
      const impact = Math.abs(p.vy);
      if (p.floorBounces >= 2 || impact < 300) {
        burst(p.x, 480, 12, '#ffffff');
        player = null;
        showToast('LANDED — LINE UP YOUR NEXT SHOT');
        beep(180, 0.12, 'triangle');
      } else {
        p.vy = -impact * 0.48;
        p.vx *= 0.72;
        burst(p.x, 480, 10, '#ffffff');
        beep(220, 0.07);
      }
    }

    for (const s of platforms) {
      const within = p.x + p.r > s.x && p.x - p.r < s.x + s.w;
      const crossing = prevY + p.r <= s.y && p.y + p.r >= s.y && p.vy > 0;
      if (within && crossing) {
        p.y = s.y - p.r;
        const k = s.type === 'spring' ? 1.12 : 0.76;
        p.vy = -Math.max(300, Math.abs(p.vy) * k);
        p.vx += s.type === 'moving' ? Math.cos(t * 1.15 + s.phase) * 90 : 0;
        burst(p.x, s.y, 9, s.type === 'spring' ? '#ffd166' : '#b8e9ff');
        beep(s.type === 'spring' ? 620 : 340, 0.09, 'triangle');
      }
    }

    for (const b of bumpers) {
      const dx = p.x - b.x;
      const dy = p.y - b.y;
      const distSq = dx * dx + dy * dy;
      const minDist = p.r + b.r;
      if (distSq < minDist * minDist && distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;
        p.x = b.x + nx * (minDist + 1);
        p.y = b.y + ny * (minDist + 1);
        const dot = p.vx * nx + p.vy * ny;
        if (dot < 0) {
          p.vx = (p.vx - 2 * dot * nx) * b.bounce;
          p.vy = (p.vy - 2 * dot * ny) * b.bounce;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 420) {
            const scale = 420 / Math.max(1, speed);
            p.vx *= scale;
            p.vy *= scale;
          }
          b.flash = 1;
          burst(b.x + nx * b.r, b.y + ny * b.r, 14, '#ff77b7');
          beep(740, 0.11, 'sine', 0.06);
        }
      }
    }

    for (const b of blocks) {
      const cx = Math.max(b.x, Math.min(p.x, b.x + b.w));
      const cy = Math.max(b.y, Math.min(p.y, b.y + b.h));
      const dx = p.x - cx;
      const dy = p.y - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq < p.r * p.r) {
        let nx = 0;
        let ny = 0;
        if (distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          nx = dx / dist;
          ny = dy / dist;
          p.x = cx + nx * p.r;
          p.y = cy + ny * p.r;
        } else {
          const left = p.x - b.x;
          const right = b.x + b.w - p.x;
          const top = p.y - b.y;
          const bottom = b.y + b.h - p.y;
          const m = Math.min(left, right, top, bottom);
          if (m === left) { nx = -1; p.x = b.x - p.r; }
          else if (m === right) { nx = 1; p.x = b.x + b.w + p.r; }
          else if (m === top) { ny = -1; p.y = b.y - p.r; }
          else { ny = 1; p.y = b.y + b.h + p.r; }
        }
        const dot = p.vx * nx + p.vy * ny;
        if (dot < 0) {
          p.vx -= 1.78 * dot * nx;
          p.vy -= 1.78 * dot * ny;
          burst(cx, cy, 8, '#cbd5e1');
          beep(210, 0.08, 'square', 0.03);
        }
      }
    }

    for (const q of targets) {
      if (q.hit) continue;
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      if (dx * dx + dy * dy < (p.r + q.r) ** 2) {
        q.hit = true;
        p.combo += 1;
        const comboBonus = p.combo > 1 ? (p.combo - 1) * 50 : 0;
        const pts = 100 + Math.max(0, Math.floor(time)) + comboBonus;
        score += pts;
        burst(q.x, q.y, 26, '#ffdf77');
        playTargetChime(p.combo);
        showToast(p.combo > 1 ? `COMBO x${p.combo}! +${pts} PTS` : `+${pts} POINTS!`);
      }
    }

    if (targets.every((q) => q.hit)) {
      score += Math.ceil(time) * 10;
      updateHud();
      result(true);
    }

    if (p.x > W + 60 || p.x < -60 || p.y > H + 90 || p.y < -100) {
      player = null;
      showToast('SHOT MISSED — LINE UP AGAIN');
    }
  }

  particles = particles.filter((a) => a.life > 0);
  particles.forEach((a) => {
    a.life -= dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.vy += 240 * dt;
    a.vx *= 0.99;
  });

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) $('toast').classList.add('hidden');
  }
  updateHud();
}

function rounded(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function draw() {
  const l = levels[level - 1];
  const theme = l.theme;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, theme.skyTop);
  g.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (theme.stars) {
    const nowSec = performance.now() / 1000;
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 197 + 41) % (W - 20)) + 10;
      const sy = ((i * 113 + 23) % 280) + 18;
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(nowSec * 1.4 + i));
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = i % 5 === 0 ? '#ffd166' : '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 2 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = '#ffffff22';
  for (let i = 0; i < 8; i++) {
    const x = ((i * 173 + performance.now() * 0.012) % 1100) - 70;
    ctx.beginPath();
    ctx.ellipse(x, 90 + (i % 3) * 42, 65, 15, 0, 0, 7);
    ctx.fill();
  }

  ctx.fillStyle = theme.hill;
  ctx.beginPath();
  ctx.moveTo(0, 465);
  ctx.quadraticCurveTo(240, 440, 440, 470);
  ctx.quadraticCurveTo(700, 495, 960, 455);
  ctx.lineTo(960, 540);
  ctx.lineTo(0, 540);
  ctx.fill();

  // wind updraft tunnels
  winds.forEach((w) => {
    const wg = ctx.createLinearGradient(0, w.y + w.h, 0, w.y);
    wg.addColorStop(0, '#79e0c140');
    wg.addColorStop(1, '#79e0c108');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.roundRect(w.x, w.y, w.w, w.h, 16);
    ctx.fill();

    const nowSec = performance.now() / 1000;
    ctx.strokeStyle = '#c8fff088';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const sx = w.x + 14 + ((i * 19) % Math.max(20, w.w - 28));
      const progress = (nowSec * 0.9 + i * 0.19) % 1;
      const sy = w.y + w.h - progress * w.h;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, Math.max(w.y + 8, sy - 24));
      ctx.stroke();
    }
  });

  platforms.forEach((p) => {
    rounded(p.x, p.y, p.w, p.h + 8, 8, '#31466b');
    const capColor =
      p.type === 'spring'
        ? '#ffd166'
        : p.type === 'moving'
          ? '#ff8278'
          : p.type === 'v-moving'
            ? '#79e0c1'
            : '#d7f1e7';
    rounded(p.x, p.y, p.w, 7, 5, capColor);
    if (p.type === 'spring') {
      ctx.strokeStyle = '#fff4c1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const x = p.x + 12 + i * 17;
        ctx.moveTo(x, p.y + 8);
        ctx.lineTo(x + 8, p.y + 15);
        ctx.lineTo(x + 16, p.y + 8);
      }
      ctx.stroke();
    } else if (p.type === 'v-moving') {
      ctx.fillStyle = '#c8fff0';
      ctx.font = 'bold 11px Outfit';
      ctx.textAlign = 'center';
      ctx.fillText('▲ ▼', p.x + p.w / 2, p.y + 19);
    }
  });

  // bumper orbs
  bumpers.forEach((b) => {
    const scale = 1 + b.flash * 0.18;
    const r = b.r * scale;
    ctx.save();
    ctx.shadowColor = b.flash > 0 ? '#ffffff' : '#ff66b2';
    ctx.shadowBlur = 16 + b.flash * 14;
    ctx.fillStyle = b.flash > 0.2 ? '#fff4fa' : '#ff5ea8';
    ctx.beginPath();
    ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffd1e8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(b.x, b.y, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // stone deflector blocks
  blocks.forEach((b) => {
    rounded(b.x, b.y, b.w, b.h, 8, '#283655');
    rounded(b.x + 3, b.y + 3, b.w - 6, b.h - 6, 6, '#50648a');
    rounded(b.x + 4, b.y + 4, b.w - 8, 6, 3, '#9bb1d6');
    ctx.fillStyle = '#283655';
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2, b.y + 18, 2.5, 0, Math.PI * 2);
    ctx.arc(b.x + b.w / 2, b.y + b.h - 14, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // decorative islands
  for (let i = 0; i < 5; i++) {
    const x = i * 220 + 30;
    ctx.fillStyle = theme.islandBase;
    ctx.beginPath();
    ctx.ellipse(x, 477, 85, 20, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.islandTop;
    ctx.beginPath();
    ctx.ellipse(x, 468, 86, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // trajectory guide
  if (!player && state === 'playing') {
    ctx.setLineDash([5, 9]);
    ctx.strokeStyle = '#fff9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let px = cannon.x + Math.cos(cannon.angle) * 48;
    let py = cannon.y + Math.sin(cannon.angle) * 48;
    let vx = Math.cos(cannon.angle) * cannon.power;
    let vy = Math.sin(cannon.angle) * cannon.power;
    const stepDt = 0.032;
    ctx.moveTo(px, py);
    for (let i = 0; i < 42; i++) {
      vy += 900 * stepDt;
      for (const w of winds) {
        if (px + 15 > w.x && px - 15 < w.x + w.w && py + 15 > w.y && py - 15 < w.y + w.h) {
          vy += w.force * stepDt;
        }
      }
      px += vx * stepDt;
      py += vy * stepDt;
      vx *= Math.pow(0.995, stepDt * 60);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // cannon
  ctx.save();
  ctx.translate(cannon.x, cannon.y);
  ctx.rotate(cannon.angle);
  rounded(-22, -19, 78, 38, 15, '#34415f');
  rounded(4, -14, 54, 28, 11, '#ff766b');
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-5, 0, 25, 0, 7);
  ctx.fill();
  ctx.restore();

  // targets
  targets.forEach((q) => {
    if (q.hit) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    const pulse = Math.sin(q.phase) * 3;
    ctx.shadowColor = '#ffe36d';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#fff0a3';
    ctx.beginPath();
    ctx.arc(q.x, q.y, q.r + pulse, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff9d43';
    ctx.beginPath();
    ctx.arc(q.x, q.y, q.r - 5 + pulse, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px Outfit';
    ctx.textAlign = 'center';
    ctx.fillText('★', q.x, q.y + 8);
  });

  // player mascot & flight trail
  if (player) {
    player.trail.forEach((pt, idx) => {
      const ratio = (idx + 1) / player.trail.length;
      ctx.globalAlpha = ratio * 0.35;
      ctx.fillStyle = '#fff3d6';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, player.r * ratio * 0.65, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.rot);
    ctx.fillStyle = '#ffcb83';
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, player.r, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#43364b';
    ctx.beginPath();
    ctx.arc(-5, -3, 2.5, 0, 7);
    ctx.arc(5, -3, 2.5, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#b75e55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
  }

  particles.forEach((a) => {
    ctx.globalAlpha = Math.max(0, a.life / a.max);
    ctx.fillStyle = a.color;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.size, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // power & angle meter
  const powerPct = Math.round(((cannon.power - 420) / 480) * 100);
  const angleDeg = Math.round((-cannon.angle * 180) / Math.PI);
  const barColor = powerPct > 75 ? '#ff766b' : powerPct > 40 ? '#ffd166' : '#79e0c1';
  rounded(22, 24, 210, 52, 12, '#17213bcc');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Outfit';
  ctx.textAlign = 'left';
  ctx.fillText(`POWER ${powerPct}%  ·  ANGLE ${angleDeg}°`, 36, 42);
  rounded(36, 53, 180, 8, 4, '#ffffff33');
  rounded(36, 53, Math.max(8, (180 * powerPct) / 100), 8, 4, barColor);
  ctx.fillStyle = theme.labelColor;
  ctx.font = 'bold 13px Outfit';
  ctx.textAlign = 'right';
  ctx.fillText(l.name, W - 26, 40);
  ctx.textAlign = 'left';
}

function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0);
  last = now;
  update(dt);
  if (state === 'playing' || state === 'result') draw();
  requestAnimationFrame(frame);
}

function aimFromPointer(e) {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W;
  const y = ((e.clientY - r.top) / r.height) * H;
  cannon.angle = Math.max(-1.35, Math.min(0.18, Math.atan2(y - cannon.y, x - cannon.x)));
}

canvas.addEventListener('pointermove', (e) => {
  if (state === 'playing' && !player) aimFromPointer(e);
});
canvas.addEventListener('pointerdown', (e) => {
  if (state === 'playing' && !player) {
    aimFromPointer(e);
    launch();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (state === 'playing') togglePause();
    return;
  }
  if (e.code === 'KeyM') {
    const next = setSoundEnabled(!isSoundEnabled());
    $('soundBtn').textContent = next ? '♫ ON' : '♫ OFF';
    return;
  }
  if (/^Digit[1-5]$/.test(e.code) && (state === 'menu' || state === 'playing')) {
    const targetStage = Number(e.code.replace('Digit', ''));
    if (targetStage <= levels.length) {
      init(targetStage);
      return;
    }
  }
  if (state !== 'playing' || paused) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  const angleStep = e.shiftKey ? 0.014 : 0.045;
  const powerStep = e.shiftKey ? 8 : 22;
  if (!player) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') cannon.angle = Math.max(-1.35, cannon.angle - angleStep);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') cannon.angle = Math.min(0.18, cannon.angle + angleStep);
    if (e.code === 'ArrowUp' || e.code === 'KeyW') cannon.power = Math.min(900, cannon.power + powerStep);
    if (e.code === 'ArrowDown' || e.code === 'KeyS') cannon.power = Math.max(420, cannon.power - powerStep);
    if (e.code === 'Space') launch();
  }
  if (e.code === 'KeyR') init(level);
});

function togglePause() {
  if (state !== 'playing') return;
  paused = !paused;
  $('pause').classList.toggle('hidden', !paused);
  $('appMain').inert = paused;
  if (paused) $('resumeBtn').focus();
  else $('pauseBtn').focus();
  beep(300, 0.06);
}

$('playBtn').onclick = () => init(1);
$('howBtn').onclick = () => {
  const hidden = $('howText').classList.toggle('hidden');
  $('howBtn').setAttribute('aria-expanded', String(!hidden));
};
$('restartBtn').onclick = () => init(level);
$('pauseBtn').onclick = togglePause;
$('resumeBtn').onclick = togglePause;
$('pauseRestart').onclick = () => init(level);
$('pauseHome').onclick = home;
$('homeBtn').onclick = home;
$('againBtn').onclick = () => init(level >= levels.length && targets.every((t) => t.hit) ? 1 : level);
$('nextBtn').onclick = () => init(Math.min(levels.length, level + 1));
$('soundBtn').onclick = () => {
  const next = setSoundEnabled(!isSoundEnabled());
  $('soundBtn').textContent = next ? '♫ ON' : '♫ OFF';
};

function renderMenuProgress() {
  const progress = loadProgress();
  const bestEl = $('bestScorePill');
  if (bestEl) {
    bestEl.textContent = 'BEST · ' + String(progress.bestScore).padStart(5, '0');
  }
  const grid = $('stageGrid');
  if (!grid) return;
  grid.innerHTML = '';
  levels.forEach((lvl) => {
    const stars = Number(progress.stageStars[lvl.id]) || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stageCard' + (stars > 0 ? ' cleared' : '');
    btn.innerHTML =
      `<span class="stageNum">${String(lvl.id).padStart(2, '0')}</span>` +
      `<span class="stageName">${lvl.name}</span>` +
      `<span class="stageStars" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
    btn.onclick = () => init(lvl.id);
    grid.appendChild(btn);
  });
}

function home() {
  state = 'menu';
  paused = false;
  $('appMain').inert = false;
  $('game').classList.add('hidden');
  $('result').classList.add('hidden');
  $('pause').classList.add('hidden');
  $('menu').classList.remove('hidden');
  renderMenuProgress();
  $('playBtn').focus();
}

renderMenuProgress();
requestAnimationFrame(frame);