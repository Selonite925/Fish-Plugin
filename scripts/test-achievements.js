import assert from 'node:assert/strict';

import { formatAchievementList, getAchievementProgress, scanAchievements } from '../lib/achievements.js';
import { ACHIEVEMENT_DEFS } from '../lib/constants.js';
import { createDefaultUserData, addFishHistory, normalizeUserData } from '../lib/user.js';
import { getSeasonalFishList, settleActiveSeasonRewards } from '../lib/seasonal-fish.js';
import { fishTypes } from '../fishdata/fishpool.js';

function markOtherAchievementsClaimed(userData, achievementId) {
  for (const def of ACHIEVEMENT_DEFS) {
    if (def.id === achievementId) continue;
    userData.achievements[def.id] = {
      unlocked: true,
      unlockedAt: 1,
      rewardClaimed: true,
      rewardClaimedAt: 1
    };
  }
}

function toHistory(rarity, fishList) {
  return fishList.map(fish => ({ rarity, name: fish.name }));
}

const permanentCommon = fishTypes.common.filter(fish => !fish.seasonal);
const seasonalCommon = fishTypes.common.filter(fish => fish.seasonal);
assert.ok(permanentCommon.length > 0);
assert.ok(seasonalCommon.length > 0);

const progressUser = createDefaultUserData();
progressUser.allTimeFish = Array.from({ length: 432 }, () => ({ rarity: 'common', name: permanentCommon[0].name }));
assert.deepEqual(getAchievementProgress(progressUser, 'thousand_catches'), {
  current: 432,
  target: 1000,
  percent: 43.2,
  completed: false,
  label: '432/1000 条 · 43.2%'
});
assert.equal(getAchievementProgress(progressUser, 'hundred_catches'), null);
assert.deepEqual(
  formatAchievementList(progressUser).find(item => item.id === 'thousand_catches')?.progress,
  getAchievementProgress(progressUser, 'thousand_catches')
);

progressUser.allTimeFish.push(...Array.from({ length: 600 }, () => ({ rarity: 'common', name: permanentCommon[0].name })));
assert.deepEqual(getAchievementProgress(progressUser, 'thousand_catches'), {
  current: 1032,
  target: 1000,
  percent: 100,
  completed: true,
  label: '1000/1000 条 · 已达成（累计 1032 条）'
});

const collector = createDefaultUserData();
markOtherAchievementsClaimed(collector, 'common_master');
collector.coins = 10;
collector.allTimeFish = toHistory('common', permanentCommon);

const firstScan = scanAchievements(collector, fishTypes);
const commonUnlock = firstScan.find(item => item.id === 'common_master');
assert.equal(commonUnlock?.newlyUnlocked, true);
assert.equal(commonUnlock?.rewardDelivered, true);
assert.equal(collector.coins, 170);
assert.equal(collector.tickets, 1);
assert.equal(collector.achievements.common_master.rewardClaimed, true);

const balancesAfterReward = {
  coins: collector.coins,
  tickets: collector.tickets,
  baitInventory: JSON.stringify(collector.baitInventory)
};
assert.deepEqual(scanAchievements(collector, fishTypes), []);
assert.equal(collector.coins, balancesAfterReward.coins);
assert.equal(collector.tickets, balancesAfterReward.tickets);
assert.equal(JSON.stringify(collector.baitInventory), balancesAfterReward.baitInventory);

const incompleteCollector = createDefaultUserData();
markOtherAchievementsClaimed(incompleteCollector, 'common_master');
incompleteCollector.allTimeFish = toHistory('common', permanentCommon.slice(1));
assert.equal(scanAchievements(incompleteCollector, fishTypes).some(item => item.id === 'common_master'), false);
assert.equal(incompleteCollector.achievements.common_master?.unlocked, false);

const unclaimedLegacy = createDefaultUserData();
markOtherAchievementsClaimed(unclaimedLegacy, 'common_master');
unclaimedLegacy.achievements.common_master = {
  unlocked: true,
  unlockedAt: 1,
  rewardClaimed: false,
  rewardClaimedAt: null
};
const legacyScan = scanAchievements(unclaimedLegacy, fishTypes);
assert.equal(legacyScan.find(item => item.id === 'common_master')?.rewardDelivered, true);
assert.equal(unclaimedLegacy.coins, 160);
assert.equal(unclaimedLegacy.tickets, 1);
assert.deepEqual(scanAchievements(unclaimedLegacy, fishTypes), []);

const advancedUser = createDefaultUserData();
advancedUser.allTimeFish = Object.entries(fishTypes).flatMap(([rarity, fishList]) =>
  toHistory(rarity, fishList.filter(fish => !fish.seasonal))
);
advancedUser.allTimeFish.push(...Array.from({ length: 1000 - advancedUser.allTimeFish.length }, () => ({
  rarity: 'common',
  name: permanentCommon[0].name
})));
advancedUser.marketTrades = 50;
advancedUser.tankLevel = 10;
advancedUser.tankCapacity = 999;
advancedUser.rodsOwned = ['rod-1', 'rod-2', 'rod-3', 'rod-4', 'rod-5', 'rod-6'];
advancedUser.craftedLegendaryRods = { a: {}, b: {}, c: {} };
advancedUser.stats.signalFishCaught = 20;
advancedUser.everCaughtEasterEgg = true;
advancedUser.easterEggCollection = ['彩蛋一', '彩蛋二', '彩蛋三'];
advancedUser.lotteryGrandPrizes = ['大奖一', '大奖二'];

const advancedIds = new Set(scanAchievements(advancedUser, fishTypes).map(item => item.id));
for (const id of [
  'uncommon_master',
  'rare_master',
  'legendary_scholar',
  'encyclopedia_veteran',
  'encyclopedia_complete',
  'hundred_catches',
  'three_hundred_catches',
  'thousand_catches',
  'market_veteran',
  'rod_arsenal',
  'tank_level_five',
  'tank_level_ten',
  'master_rod_smith',
  'signal_expert',
  'first_easter_egg',
  'easter_egg_collector',
  'lottery_grand_prize',
  'lottery_grand_collector'
]) {
  assert.equal(advancedIds.has(id), true, `expected ${id} to unlock`);
}

const advancedBalances = JSON.stringify({
  coins: advancedUser.coins,
  tickets: advancedUser.tickets,
  baitInventory: advancedUser.baitInventory
});
assert.deepEqual(scanAchievements(advancedUser, fishTypes), []);
assert.equal(JSON.stringify({
  coins: advancedUser.coins,
  tickets: advancedUser.tickets,
  baitInventory: advancedUser.baitInventory
}), advancedBalances);

// Receipts are authoritative even when history no longer meets the condition.
for (const prior of [true, { rewardClaimed: true }, { unlocked: true, rewardClaimedAt: 12 },
  { completed: true, rewardClaimed: 1 }]) {
  const old = createDefaultUserData();
  old.achievements.common_master = prior;
  normalizeUserData(old);
  assert.deepEqual(scanAchievements(old, fishTypes), []);
  assert.equal(old.achievements.common_master.unlocked, true);
  assert.equal(old.coins + old.tickets, 0);
}
const legacy = createDefaultUserData();
legacy.achievements.common_master = { completed: true, rewardClaimed: false };
legacy.achievements.encyclopedia_apprentice = { unlocked: true, rewardClaimed: true };
normalizeUserData(legacy);
assert.equal(legacy.achievementCatchRateBonus, 0.01);
assert.equal(scanAchievements(legacy, fishTypes)[0].newlyUnlocked, false);
assert.equal(legacy.coins, 160);
assert.equal(legacy.tickets, 1);
assert.deepEqual(scanAchievements(structuredClone(legacy), fishTypes), []);

const oldBook = createDefaultUserData();
markOtherAchievementsClaimed(oldBook, 'encyclopedia_complete');
oldBook.mapState.discoveries.pond = Object.values(fishTypes).flat()
  .filter(fish => !fish.seasonal).map(fish => fish.name);
oldBook.easterEggCollection = [oldBook.mapState.discoveries.pond.pop()];
assert.equal(scanAchievements(oldBook, fishTypes)[0].id, 'encyclopedia_complete');
assert.equal(oldBook.coins, 1200);
assert.equal(oldBook.tickets, 5);
assert.equal(oldBook.baitInventory.dragon_bait, 3);
assert.deepEqual(scanAchievements(oldBook, fishTypes), []);

const capped = createDefaultUserData();
markOtherAchievementsClaimed(capped, 'common_master');
capped.allTimeFish = toHistory('common', permanentCommon);
while (capped.allTimeFish.length < 5000) capped.allTimeFish.push(capped.allTimeFish[1]);
addFishHistory(capped, { name: permanentCommon[1].name, rarity: 'common' });
assert.equal(capped.allTimeFish.length, 5000);
assert.equal(scanAchievements(capped, fishTypes)[0].id, 'common_master');

const season = 'winter_festival_2026';
const winter = createDefaultUserData();
winter.seasonalCollections[season] = getSeasonalFishList(fishTypes, season).map(fish => fish.name);
const expired = structuredClone(winter);
assert.equal(settleActiveSeasonRewards(winter, '2026-12-19'), 1);
assert.equal(settleActiveSeasonRewards(winter, '2026-12-19'), 0);
assert.equal(winter.lotteryFreeDraws, 1);
assert.equal(settleActiveSeasonRewards(expired, '2027-01-01'), 0);
assert.ok(expired.seasonFloats.includes(season));
console.log('achievement unlocks and one-time rewards ok');
