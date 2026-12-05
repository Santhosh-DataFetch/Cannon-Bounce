const STORAGE_KEY = 'cannon_bounce_progress_v2';

const defaultProgress = () => ({
  unlockedStage: 1,
  bestScore: 0,
  stageStars: {},
});

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    return {
      unlockedStage: Math.max(1, Number(parsed.unlockedStage) || 1),
      bestScore: Math.max(0, Number(parsed.bestScore) || 0),
      stageStars: typeof parsed.stageStars === 'object' && parsed.stageStars ? parsed.stageStars : {},
    };
  } catch {
    return defaultProgress();
  }
}

export function saveStageResult(stageId, totalStages, currentScore, stars) {
  const progress = loadProgress();
  progress.unlockedStage = Math.min(totalStages, Math.max(progress.unlockedStage, stageId + 1));
  progress.bestScore = Math.max(progress.bestScore, currentScore);
  const prevStars = Number(progress.stageStars[stageId]) || 0;
  progress.stageStars[stageId] = Math.max(prevStars, stars);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {}
  return progress;
}

export function computeStars(shots, parShots) {
  if (shots <= parShots) return 3;
  if (shots <= parShots + 2) return 2;
  return 1;
}
