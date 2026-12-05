import assert from 'node:assert/strict';
import fs from 'node:fs';
import { levels } from '../levels.js';
import { beep, isSoundEnabled, playFanfare, playTargetChime, setSoundEnabled } from '../audio.js';

// Mock minimal window/localStorage for storage.js tests
const store = new Map();
globalThis.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  },
};

const { computeStars, loadProgress, saveStageResult } = await import('../storage.js');

// 1. Validate 5-stage campaign schema
assert.equal(levels.length, 5, 'Expected 5 stages in campaign');
levels.forEach((lvl, idx) => {
  assert.equal(lvl.id, idx + 1, `Stage ${idx + 1} id mismatch`);
  assert.ok(lvl.name && typeof lvl.name === 'string');
  assert.ok(lvl.time > 0);
  assert.ok(lvl.parShots > 0);
  assert.ok(Array.isArray(lvl.targets) && lvl.targets.length >= 3);
  assert.ok(Array.isArray(lvl.platforms) && lvl.platforms.length >= 3);
  assert.ok(Array.isArray(lvl.cannon) && lvl.cannon.length === 2);
  assert.ok(lvl.theme && lvl.theme.skyTop && lvl.theme.skyBottom);
});

// 2. Validate storage & star rating logic
assert.equal(computeStars(2, 3), 3);
assert.equal(computeStars(3, 3), 3);
assert.equal(computeStars(5, 3), 2);
assert.equal(computeStars(6, 3), 1);

const initial = loadProgress();
assert.equal(initial.unlockedStage, 1);
assert.equal(initial.bestScore, 0);

const afterWin = saveStageResult(3, levels.length, 1450, 3);
assert.equal(afterWin.unlockedStage, 4);
assert.equal(afterWin.bestScore, 1450);
assert.equal(afterWin.stageStars[3], 3);

// Lower star count should not overwrite higher previous rating
const afterRetry = saveStageResult(3, levels.length, 900, 1);
assert.equal(afterRetry.bestScore, 1450);
assert.equal(afterRetry.stageStars[3], 3);

// 3. Validate audio module safety
assert.equal(isSoundEnabled(), true);
assert.equal(setSoundEnabled(false), false);
assert.equal(isSoundEnabled(), false);
assert.equal(setSoundEnabled(true), true);
assert.doesNotThrow(() => {
  beep();
  playTargetChime(2);
  playFanfare();
});

// 4. Validate DOM IDs referenced by game.js exist in index.html
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const gameSrc = fs.readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const idMatches = [...gameSrc.matchAll(/\$\('([a-zA-Z0-9_-]+)'\)/g)].map((m) => m[1]);
const uniqueIds = [...new Set(idMatches)];
for (const id of uniqueIds) {
  assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in index.html`);
}

console.log(`PASS: All ${levels.length} stages, storage, audio, and ${uniqueIds.length} DOM bindings verified.`);
