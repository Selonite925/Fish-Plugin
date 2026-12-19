import { fishTypes } from '../fishdata/fishpool.js';
import { getTodayKey } from './time.js';

export const SEASON_CATALOG = {
  duanwu_2026: {
    id: 'duanwu_2026',
    name: '端午江潮',
    startDate: '2026-06-18',
    endDateExclusive: '2026-07-03',
    description: '端午期间才会出现的节令鱼影。'
  },
  summer_tide_2026: {
    id: 'summer_tide_2026',
    name: '夏潮赛季',
    startDate: '2026-07-20',
    endDateExclusive: '2026-08-10',
    description: '世界杯决赛落幕后的盛夏潮汛，晒网与海风带来一批短暂鱼影。'
  },
  world_cup_2026: {
    id: 'world_cup_2026',
    name: '世界杯决赛潮',
    startDate: '2026-07-03',
    endDateExclusive: '2026-07-20',
    description: '北美世界杯进入淘汰赛与决赛阶段，绿茵的喧响顺着海风传到钓点。'
  },
  qixi_2026: {
    id: 'qixi_2026',
    name: '七夕星河',
    startDate: '2026-08-10',
    endDateExclusive: '2026-09-01',
    description: '七夕前后，鹊桥倒影落入水面，星河鱼影只在夜潮里出现。'
  },
  mid_autumn_2026: {
    id: 'mid_autumn_2026',
    name: '中秋月潮',
    startDate: '2026-09-01',
    endDateExclusive: '2026-10-01',
    description: '中秋月圆，桂香和月色一起沉进水底，照亮一批团圆鱼影。'
  },
  golden_october_2026: {
    id: 'golden_october_2026',
    name: '金秋竞技潮',
    startDate: '2026-10-01',
    endDateExclusive: '2026-11-01',
    description: '国庆假期与亚运会收官的热潮交汇，水面也开始争夺金色鳞片。',
    completionReward: { lotteryFreeDraws: 1 }
  },
  double_eleven_2026: {
    id: 'double_eleven_2026',
    name: '双十一抢鳞季',
    startDate: '2026-11-01',
    endDateExclusive: '2026-12-01',
    description: '购物车满载而归，水下也开始上演一场限时抢购。',
    completionReward: { lotteryFreeDraws: 1 }
  },
  winter_festival_2026: {
    id: 'winter_festival_2026',
    name: '冬至圣诞夜',
    startDate: '2026-12-01',
    endDateExclusive: '2027-01-01',
    description: '冬至最长夜和圣诞灯火相遇，极光沿着冰冷的水线落钩。',
    completionReward: { lotteryFreeDraws: 1 }
  },
  first_light_2027: {
    id: 'first_light_2027', name: '冰河初晓',
    startDate: '2027-01-01', endDateExclusive: '2027-02-01',
    description: '新年的第一束光穿过冰层，封冻的河心传来钟响。',
    completionReward: { lotteryFreeDraws: 1 }
  },
  lantern_2027: {
    id: 'lantern_2027', name: '灯市夜游',
    startDate: '2027-02-01', endDateExclusive: '2027-03-01',
    description: '花灯顺流而下，水里的灯市比岸上晚开一刻。',
    completionReward: { lotteryFreeDraws: 1 }
  }
};

export const SEASON_FLOATS = {
  duanwu_2026: { name: '五色舟', scene: '五色线绕着漂尖打了个结，远处响起一阵龙舟鼓。' },
  world_cup_2026: { name: '终场哨', scene: '漂尖划过一道白线，水下传来满场的欢呼。' },
  summer_tide_2026: { name: '汽水夏日', scene: '一串汽水泡托起浮漂，海风里有青柠的味道。' },
  qixi_2026: { name: '鹊桥一渡', scene: '漂尖牵出一缕银丝，在两颗星的倒影间搭起一座桥。' },
  mid_autumn_2026: { name: '桂月轮', scene: '一轮小月亮在漂底转动，桂花落满了水面。' },
  golden_october_2026: { name: '金桂奖杯', scene: '漂尖闪过一道金光，水波排成了三层领奖台。' },
  double_eleven_2026: { name: '午夜订单', scene: '一只迷你纸箱弹开盖子，浮漂从里面探出头来。' },
  winter_festival_2026: { name: '极光雪灯', scene: '雪花在玻璃漂里倒飞，一道极光沿鱼线滑进水底。' },
  first_light_2027: { name: '初晓钟', scene: '小铜钟轻轻一响，浮漂把水面分成了夜色和晨光。' },
  lantern_2027: { name: '千灯盏', scene: '一盏纸灯落水，身后跟着整条街的灯影。' }
};

const RERUN_COST = { common: 3, uncommon: 4, rare: 6, epic: 9, legendary: 15, '？': 18 };

export function getRerunChoices(userData, dateKey, fishTypesMap = fishTypes) {
  return getHistoricalSeasons(dateKey).filter(season => season.endDateExclusive <= dateKey).flatMap(season =>
    getSeasonalFishList(fishTypesMap, season.id, dateKey)
      .filter(fish => !userData.seasonalCollections?.[season.id]?.includes(fish.name) &&
        !userData.easterEggCollection?.includes(fish.name) && RERUN_COST[fish.rarity])
      .map(fish => ({ fish, season, cost: RERUN_COST[fish.rarity] }))
  );
}

// Stay within the rolled rarity and leave priority to special rods.
export function selectMissingSeasonFish(userData, pool, dateKey, rarity, multiplier = 1, random = Math.random) {
  const season = getActiveSeason(dateKey);
  if (!season) return null;
  const missing = pool.filter(fish => fish.seasonal?.eventId === season.id &&
    !userData?.seasonalCollections?.[season.id]?.includes(fish.name));
  const chance = rarity === 'legendary' ? 0.55 : rarity === 'epic' ? 0.35 : 0.22;
  if (!missing.length || random() >= chance * multiplier) return null;
  return missing[Math.floor(random() * missing.length)];
}

export function getEquippedFloat(userData) {
  const id = userData?.equippedFloat;
  return userData?.seasonFloats?.includes(id) ? SEASON_FLOATS[id] : null;
}

export function unlockSeasonFloats(userData, dateKey = getTodayKey(), fishTypesMap = fishTypes) {
  const owned = new Set(Array.isArray(userData.seasonFloats) ? userData.seasonFloats.filter(id => Object.hasOwn(SEASON_FLOATS, id)) : []);
  for (const season of Object.values(SEASON_CATALOG)) {
    if (season.startDate > dateKey || owned.has(season.id) || !SEASON_FLOATS[season.id]) continue;
    if (!userData.seasonalCollections?.[season.id]?.length) continue;
    const progress = getSeasonProgress(userData, fishTypesMap, season.id, dateKey);
    if (progress.totalCount && progress.totalCount === progress.ownedCount) owned.add(season.id);
  }
  userData.seasonFloats = [...owned];
}

function isDateInRange(dateKey, startDate, endDateExclusive) {
  const key = String(dateKey || '').trim();
  return Boolean(key && key >= startDate && key < endDateExclusive);
}

export function getSeasonById(seasonId) {
  return SEASON_CATALOG[String(seasonId || '').trim()] || null;
}

export function getActiveSeason(dateKey = getTodayKey()) {
  return getActiveSeasons(dateKey)[0] || null;
}

export function getActiveSeasons(dateKey = getTodayKey()) {
  return Object.values(SEASON_CATALOG)
    .filter(season => !season.archived && isDateInRange(dateKey, season.startDate, season.endDateExclusive))
    .sort((left, right) => left.startDate.localeCompare(right.startDate));
}

export function getHistoricalSeasons(dateKey = getTodayKey()) {
  return Object.values(SEASON_CATALOG)
    .filter(season => season.archived || (season.endDateExclusive && dateKey >= season.endDateExclusive))
    .sort((left, right) => right.startDate.localeCompare(left.startDate));
}

// Normalization revisits up to 5,000 catches per player on every command.
const seasonByFishName = new Map(Object.values(fishTypes).flat()
  .filter(fish => fish.seasonal?.eventId)
  .map(fish => [fish.name, getSeasonById(fish.seasonal.eventId)]));

export function getSeasonByFish(fish, fishTypesMap = fishTypes) {
  const directId = String(fish?.seasonal?.eventId || '').trim();
  if (directId && getSeasonById(directId)) return getSeasonById(directId);

  const name = String(fish?.name || '').trim();
  if (!name) return null;
  if (fishTypesMap === fishTypes) return seasonByFishName.get(name) || null;
  for (const pool of Object.values(fishTypesMap || {})) {
    const template = (pool || []).find(item => item.name === name);
    const eventId = String(template?.seasonal?.eventId || '').trim();
    if (eventId && getSeasonById(eventId)) return getSeasonById(eventId);
  }
  return null;
}

export function getSeasonalFishList(fishTypesMap = fishTypes, seasonId = '', dateKey = getTodayKey()) {
  const season = getSeasonById(seasonId) || getActiveSeason(dateKey);
  if (!season) return [];
  return Object.entries(fishTypesMap || {}).flatMap(([rarity, pool]) =>
    (pool || [])
      .filter(fish => fish?.seasonal?.eventId === season.id)
      .map(fish => ({ ...fish, rarity }))
  );
}

export function ensureSeasonalCollections(userData) {
  if (!userData || typeof userData !== 'object') return false;
  let changed = false;
  if (!userData.seasonalCollections || typeof userData.seasonalCollections !== 'object') {
    userData.seasonalCollections = {};
    changed = true;
  }
  if (!Array.isArray(userData.seasonalRewardsClaimed)) {
    userData.seasonalRewardsClaimed = [];
    changed = true;
  }
  const normalizedClaims = [...new Set(userData.seasonalRewardsClaimed.map(id => String(id || '').trim()).filter(Boolean))];
  if (JSON.stringify(userData.seasonalRewardsClaimed) !== JSON.stringify(normalizedClaims)) changed = true;
  userData.seasonalRewardsClaimed = normalizedClaims;
  for (const seasonId of Object.keys(userData.seasonalCollections)) {
    const current = userData.seasonalCollections[seasonId];
    const normalized = Array.isArray(current)
      ? [...new Set(current.map(name => String(name || '').trim()).filter(Boolean))]
      : [];
    if (JSON.stringify(current) !== JSON.stringify(normalized)) changed = true;
    userData.seasonalCollections[seasonId] = normalized;
  }
  const legacyEggs = (userData.easterEggCollection || []).map(name => ({ name }));
  for (const fish of [...(userData.allTimeFish || []), ...legacyEggs]) {
    const season = getSeasonByFish(fish);
    if (!season) continue;
    if (!Array.isArray(userData.seasonalCollections[season.id])) {
      userData.seasonalCollections[season.id] = [];
      changed = true;
    }
    if (!userData.seasonalCollections[season.id].includes(fish.name)) {
      userData.seasonalCollections[season.id].push(fish.name);
      changed = true;
    }
  }
  return changed;
}

export function recordSeasonalFishCatch(userData, fish, options = {}) {
  const season = getSeasonByFish(fish);
  if (!season) return { season: null, newlyCollected: false };
  ensureSeasonalCollections(userData);
  if (!Array.isArray(userData.seasonalCollections[season.id])) {
    userData.seasonalCollections[season.id] = [];
  }
  const collection = userData.seasonalCollections[season.id];
  const newlyCollected = !collection.includes(fish.name);
  if (newlyCollected) collection.push(fish.name);
  const dateKey = String(options.dateKey || getTodayKey()).trim();
  const progress = getSeasonProgress(userData, options.fishTypesMap || fishTypes, season.id, dateKey);
  const alreadyOwned = userData.seasonFloats?.includes(season.id);
  unlockSeasonFloats(userData, dateKey, options.fishTypesMap || fishTypes);
  const newFloat = !alreadyOwned && userData.seasonFloats.includes(season.id) ? SEASON_FLOATS[season.id] : null;
  const rewardGranted = settleSeasonReward(userData, progress, dateKey);
  return {
    season,
    newlyCollected,
    newFloat,
    rewardGranted,
    progress
  };
}

function settleSeasonReward(user, progress, dateKey) {
  const { season, completionReward, totalCount, ownedCount } = progress;
  if (!completionReward || !totalCount || ownedCount !== totalCount || season.archived ||
      !isDateInRange(dateKey, season.startDate, season.endDateExclusive) ||
      user.seasonalRewardsClaimed.includes(season.id)) return null;
  const lotteryFreeDraws = Math.max(1, Math.floor(Number(completionReward.lotteryFreeDraws || 1)));
  user.lotteryFreeDraws = Math.max(0, Math.floor(Number(user.lotteryFreeDraws || 0))) + lotteryFreeDraws;
  user.seasonalRewardsClaimed.push(season.id);
  progress.rewardClaimed = true;
  return { lotteryFreeDraws };
}

export function settleActiveSeasonRewards(user, dateKey, pool = fishTypes) {
  ensureSeasonalCollections(user);
  unlockSeasonFloats(user, dateKey, pool);
  return getActiveSeasons(dateKey).reduce((draws, season) => {
    const progress = getSeasonProgress(user, pool, season.id, dateKey);
    return draws + (settleSeasonReward(user, progress, dateKey)?.lotteryFreeDraws || 0);
  }, 0);
}

export function getSeasonProgress(userData, fishTypesMap = fishTypes, seasonId = '', dateKey = getTodayKey()) {
  const season = getSeasonById(seasonId) || getActiveSeason(dateKey);
  if (!season) return null;
  const fishList = getSeasonalFishList(fishTypesMap, season.id, dateKey);
  const owned = new Set(userData?.seasonalCollections?.[season.id] || []);
  const ownedCount = fishList.filter(fish => owned.has(fish.name)).length;
  return {
    season,
    fishList,
    owned,
    ownedCount,
    totalCount: fishList.length,
    progress: fishList.length ? (ownedCount / fishList.length) * 100 : 0,
    rewardClaimed: Array.isArray(userData?.seasonalRewardsClaimed) && userData.seasonalRewardsClaimed.includes(season.id),
    completionReward: season.completionReward || null
  };
}
