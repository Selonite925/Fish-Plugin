import { EASTER_EGG_RARITY, RARITY_ORDER } from './constants.js';
import { getTodayKey } from './time.js';
import { isSeasonalFishActive } from './duanwu.js';
import { consumeCastEffect } from './cast-effects.js';

export const SIGNAL_RUN_CASTS = 4;
export const SIGNAL_RUN_RATE = 0.04;
export const SIGNAL_FOCUS = 0.24;
export const SIGNAL_TRAIL_FOCUS = 0.44;
export const SIGNAL_RUN_FOCUS = 0.52;

function pickRandom(list, count) {
  const pool = [...list];
  const result = [];
  while (pool.length > 0 && result.length < count) {
    const index = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(index, 1)[0]);
  }
  return result;
}

export function ensureDailySignal(worldState, fishTypes, date = new Date()) {
  const today = typeof date === 'string' ? date : getTodayKey(date);
  const signalPool = [];
  for (const rarity of RARITY_ORDER) {
    if (rarity === EASTER_EGG_RARITY) continue;
    for (const fish of fishTypes[rarity] || []) {
      if (!isSeasonalFishActive(fish, today) || fish.requiredBaitId || fish.requiredBaitIds?.length) continue;
      signalPool.push({ name: fish.name, rarity });
    }
  }

  const previous = worldState.todaySignal;
  const commonBands = ['common', 'uncommon', 'rare'].filter(rarity => signalPool.some(fish => fish.rarity === rarity));
  if (previous?.date === today && Array.isArray(previous.targets) &&
      previous.bonusCoins === 36 && previous.targets.length >= Math.min(5, signalPool.length) &&
      previous.targets.length <= 8 && new Set(previous.targets.map(item => item?.name)).size === previous.targets.length &&
      previous.targets.every(item => signalPool.some(fish => fish.name === item?.name && fish.rarity === item.rarity)) &&
      commonBands.every(rarity => previous.targets.some(item => item.rarity === rarity))) return previous;

  const targets = commonBands.map(rarity => pickRandom(signalPool.filter(item => item.rarity === rarity), 1)[0]);
  const targetCount = Math.floor(Math.random() * 4) + 5;
  targets.push(...pickRandom(signalPool.filter(item => !targets.includes(item)), targetCount - targets.length));
  const signal = {
    date: today,
    targets,
    bonusCoins: 36
  };

  worldState.todaySignal = signal;
  return signal;
}

export function getSignalProgress(userData, mapId) {
  const progress = userData.today?.signals?.[mapId];
  return {
    names: [...new Set(Array.isArray(progress?.names) ? progress.names : [])],
    remaining: Math.max(0, Math.min(SIGNAL_RUN_CASTS, Math.floor(Number(progress?.remaining) || 0)))
  };
}

export function beginFishingCast(userData, mapId) {
  const progress = getSignalProgress(userData, mapId);
  const running = progress.remaining > 0;
  const tracking = progress.names.length === 1;
  if (running) userData.today.signals[mapId].remaining = progress.remaining - 1;
  const effect = consumeCastEffect(userData);
  return {
    effect,
    running,
    catchRateBonus: (effect?.catchRateBonus || 0) + (running ? SIGNAL_RUN_RATE : 0),
    focus: running ? SIGNAL_RUN_FOCUS : tracking ? SIGNAL_TRAIL_FOCUS : SIGNAL_FOCUS,
    message: [
      effect ? `[${effect.name}] ${effect.detail}，含本竿剩 ${effect.remaining} 竿` : '',
      running ? `[鱼群涌动] 含本竿剩 ${progress.remaining} 竿` : '',
      tracking ? '[追汛] 鱼群就在附近，再钓到一种新目标即可引来涌动。' : ''
    ].filter(Boolean).join('\n')
  };
}

// Focus only on candidates that passed the bait, season and rod filters for this rarity.
export function selectSignalFish(pool, signal, focus, random = Math.random) {
  if (!signal || !pool.length || random() >= focus) return null;
  const active = pool.filter(fish => signal.targets.some(item => item.name === fish.name));
  return active.length ? active[Math.floor(random() * active.length)] : null;
}

export function recordSignalHit(userData, mapId, signal, fish, bonusCoins) {
  if (!signal.targets.some(item => item.name === fish.name && item.rarity === fish.rarity)) return null;
  const progress = getSignalProgress(userData, mapId);
  const first = !progress.names.includes(fish.name);
  if (first) progress.names.push(fish.name);
  const started = first && progress.names.length === 2;
  if (started) progress.remaining = SIGNAL_RUN_CASTS;
  if (!userData.today.signals || typeof userData.today.signals !== 'object' || Array.isArray(userData.today.signals)) {
    userData.today.signals = {};
  }
  userData.today.signals[mapId] = progress;
  userData.coins += bonusCoins;
  userData.stats.signalFishCaught += 1;
  const stamps = first ? 2 : 1;
  userData.tideStamps += stamps;
  return { stamps, started, progress, bonusCoins };
}
