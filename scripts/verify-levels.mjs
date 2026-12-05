import { levels } from '../levels.js';

const W = 960;
const H = 540;
const DT = 1 / 60;

function simulateShot(levelData, angle, power, phaseOffset = 0) {
  const cannonX = levelData.cannon[0];
  const cannonY = levelData.cannon[1];
  const platforms = levelData.platforms.map(([x, y, w, h, type], i) => ({
    x,
    y,
    w,
    h,
    type,
    baseX: x,
    baseY: y,
    phase: i * 1.7 + phaseOffset,
  }));
  const bumpers = (levelData.bumpers || []).map((b) => ({
    x: b.x,
    y: b.y,
    r: b.r || 24,
    bounce: b.bounce || 1.06,
  }));
  const winds = (levelData.winds || []).map((w) => ({
    x: w.x,
    y: w.y,
    w: w.w,
    h: w.h,
    force: w.force ?? -1250,
  }));
  const blocks = (levelData.blocks || []).map((b) => ({
    x: b.x,
    y: b.y,
    w: b.w,
    h: b.h,
  }));

  const p = {
    x: cannonX + Math.cos(angle) * 48,
    y: cannonY + Math.sin(angle) * 48,
    vx: Math.cos(angle) * power,
    vy: Math.sin(angle) * power,
    r: 15,
    floorBounces: 0,
  };

  const hitTargets = new Set();

  for (let step = 0; step < 360; step++) {
    const t = step * DT;
    for (const pl of platforms) {
      if (pl.type === 'moving') {
        pl.x = pl.baseX + Math.sin(t * 1.15 + pl.phase) * 62;
        pl.y = pl.baseY + Math.sin(t * 1.8 + pl.phase) * 12;
      } else if (pl.type === 'v-moving') {
        pl.y = pl.baseY + Math.sin(t * 1.45 + pl.phase) * 58;
      }
    }

    const prevY = p.y;
    p.vy += 900 * DT;
    for (const w of winds) {
      if (p.x + p.r > w.x && p.x - p.r < w.x + w.w && p.y + p.r > w.y && p.y - p.r < w.y + w.h) {
        p.vy += w.force * DT;
      }
    }
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    p.vx *= Math.pow(0.995, DT * 60);

    if (prevY + p.r <= 480 && p.y + p.r >= 480 && p.vy > 0) {
      p.y = 480 - p.r;
      p.floorBounces += 1;
      const impact = Math.abs(p.vy);
      if (p.floorBounces >= 2 || impact < 300) break;
      p.vy = -impact * 0.48;
      p.vx *= 0.72;
    }

    for (const s of platforms) {
      const within = p.x + p.r > s.x && p.x - p.r < s.x + s.w;
      const crossing = prevY + p.r <= s.y && p.y + p.r >= s.y && p.vy > 0;
      if (within && crossing) {
        p.y = s.y - p.r;
        const k = s.type === 'spring' ? 1.12 : 0.76;
        p.vy = -Math.max(300, Math.abs(p.vy) * k);
        p.vx += s.type === 'moving' ? Math.cos(t * 1.15 + s.phase) * 90 : 0;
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
        }
        const dot = p.vx * nx + p.vy * ny;
        if (dot < 0) {
          p.vx -= 1.78 * dot * nx;
          p.vy -= 1.78 * dot * ny;
        }
      }
    }

    levelData.targets.forEach(([tx, ty], idx) => {
      const dx = p.x - tx;
      const dy = p.y - ty;
      if (dx * dx + dy * dy < (p.r + 19) ** 2) {
        hitTargets.add(idx);
      }
    });

    if (p.x > W + 60 || p.x < -60 || p.y > H + 90 || p.y < -100) break;
  }

  return hitTargets;
}

let allPass = true;
for (const lvl of levels) {
  const reachable = new Set();
  for (let angle = -1.35; angle <= 0.18; angle += 0.03) {
    for (let power = 420; power <= 900; power += 24) {
      for (const phase of [0, 1.5, 3.1]) {
        const hits = simulateShot(lvl, angle, power, phase);
        for (const h of hits) reachable.add(h);
      }
    }
  }
  const missing = lvl.targets
    .map((coords, i) => (reachable.has(i) ? null : { index: i, coords }))
    .filter(Boolean);
  if (missing.length > 0) {
    allPass = false;
    console.error(`FAIL Stage ${lvl.id} (${lvl.name}): unreachable targets`, missing);
  } else {
    console.log(`PASS Stage ${lvl.id} (${lvl.name}): all ${lvl.targets.length} targets verified reachable`);
  }
}

if (!allPass) process.exit(1);
