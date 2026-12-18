import assert from 'node:assert/strict';
import { fishing } from '../Fish.js';
import { fishTypes } from '../fishdata/fishpool.js';
import { FISH_COMMAND_RULES } from '../lib/command-rules.js';
import { createDefaultUserData, normalizeUserData } from '../lib/user.js';
import { getCastEffect, rollEventAftermath } from '../lib/cast-effects.js';
import { getFishingOutcomeFishEggValue, getExpectedFishingOutcomeFishEggValue } from '../lib/value-formula.js';
import { FISHING_STORY_EVENTS } from '../lib/fishing-interactions.js';
import {
  applyMapEvent, consumeMapEventBonus, DEEP_SEA_EVENTS, getMapProfile,
  queueMapEventInteraction, resolveMapEventInteraction
} from '../lib/maps.js';
import {
  ensureDailySignal, beginFishingCast, getSignalProgress, recordSignalHit, selectSignalFish
} from '../lib/signals.js';
import {
  getActiveSeason, getEquippedFloat, getRerunChoices, getSeasonalFishList, recordSeasonalFishCatch,
  SEASON_CATALOG, SEASON_FLOATS, selectMissingSeasonFish, unlockSeasonFloats
} from '../lib/seasonal-fish.js';
import { isSeasonalFishActive } from '../lib/duanwu.js';

const day = '2026-12-19';
const game = Object.assign(Object.create(fishing.prototype), { config: {}, fishTypes });
for (const [cmd, handler] of [
  ['#赛季复刻 清空袋鱼', 'handleSeasonRerun'], ['#赛季复刻', 'handleSeasonRerun'],
  ['#换漂 卸下', 'handleSeasonFloat'], ['#浮漂', 'handleSeasonFloat'],
  ['#鱼汛', 'showDailySignal'], ['#限时鱼讯', 'showDailySignal']
]) {
  assert.equal(FISH_COMMAND_RULES.find(rule => new RegExp(rule.reg).test(cmd))?.fnc, handler);
  assert.equal(typeof game[handler], 'function');
}

// Keep the story, action and primary ending identical. Only reroll the aftermath.
assert.equal(getFishingOutcomeFishEggValue({ type: 'ticket', amount: 1 }), 58);
for (const story of FISHING_STORY_EVENTS) {
  for (const action of story.actions) {
    const value = getExpectedFishingOutcomeFishEggValue(action.outcomes);
    assert.ok(value > 30 && value < 80);
    for (const [roll, id] of [[0, 'bite'], [0.35, 'wary'], [0.99, undefined]]) {
      const user = createDefaultUserData();
      user.mapState.pendingEvent = {
        kind: 'story', storyId: story.id, mapId: 'pond', createdAt: 1, expiresAt: 10000, dayKey: day
      };
      const rolls = [0, roll, 0];
      const result = resolveMapEventInteraction(user, action.id, { now: 5, dayKey: day, random: () => rolls.shift() });
      assert.equal(result.outcome, action.outcomes[0]);
      assert.equal(user.today.castEffect?.id, id);
      assert.equal(Boolean(result.aftermath), !!id);
      if (result.outcome.effect.type === 'ticket') assert.equal(user.tickets, 1);
      assert.equal(resolveMapEventInteraction(user, action.id).ok, false);
    }
  }
}
for (const event of DEEP_SEA_EVENTS) {
  for (const choice of ['follow', 'rest']) {
    for (const negative of [true, false]) {
      const user = createDefaultUserData();
      queueMapEventInteraction(user, event, { mapId: 'abyss', dayKey: day, now: 10 });
      const rolls = choice === 'follow' ? [0.99, negative ? 0.5 : 0, 0.4] : [negative ? 0.25 : 0, 0.4];
      const result = resolveMapEventInteraction(user, choice, { now: 20, dayKey: day, random: () => rolls.shift() });
      assert.ok(result.aftermath);
      normalizeUserData(user);
      assert.equal(user.today.castEffect.id, negative ? 'silt' : 'shoal');
      assert.equal(consumeMapEventBonus(user, 30), choice === 'follow' ? 0.08 : 0);
      assert.equal(consumeMapEventBonus(user, 31), 0);
      applyMapEvent(user, event, 50);
      assert.equal(consumeMapEventBonus(user, 51), 0.003);
    }
  }
}
const player = createDefaultUserData();
for (const [roll, weight] of [[0.1, 1.15], [0.35, 0.88]]) {
  const rolls = [roll, 0.9];
  rollEventAftermath(player, 'gain', () => rolls.shift());
  assert.equal(beginFishingCast(player, 'pond').effect.weightMultiplier, weight);
}
assert.equal(getCastEffect(player).remaining, 1);
assert.equal(beginFishingCast(player, 'pond').effect.remaining, 1);
assert.equal(getCastEffect(player), null);
const world = { todaySignal: { date: day, targets: [{ name: '清空袋鱼', rarity: 'common' }] } };
const signal = ensureDailySignal(world, fishTypes, day);
assert.equal(ensureDailySignal(world, fishTypes, day), signal);
for (const current of [signal, ensureDailySignal({}, getMapProfile('abyss').fishTypes, day)]) {
  assert.ok(current.targets.length >= 5 && current.targets.length <= 8);
  assert.deepEqual(current.targets.slice(0, 3).map(item => item.rarity), ['common', 'uncommon', 'rare']);
  assert.equal(new Set(current.targets.map(f => f.name)).size, current.targets.length);
  assert.ok(!current.targets.some(f => ['清空袋鱼', '端午𩽾𩾌', '元旦曙光鲸'].includes(f.name)));
}
const [a, b, c] = signal.targets;
assert.equal(selectSignalFish([a], signal, 0.24, () => 0.4), null);
assert.equal(selectSignalFish([a], signal, 0.52, () => 0.4), a);
assert.equal(recordSignalHit(player, 'pond', signal, a, 36).stamps, 2);
assert.equal(beginFishingCast(player, 'pond').focus, 0.44);
assert.equal(recordSignalHit(player, 'pond', signal, a, 0).stamps, 1);
assert.equal(recordSignalHit(player, 'pond', signal, b, 36).started, true);
assert.equal(player.coins, 72);
assert.equal(player.tideStamps, 5);
assert.equal(beginFishingCast(player, 'abyss').running, false);
rollEventAftermath(player, 'gain', () => 0);
normalizeUserData(player);
for (let i = 0; i < 4; i++) {
  const cast = beginFishingCast(player, 'pond');
  assert.equal(cast.focus, 0.52);
  assert.equal(cast.catchRateBonus, i < 3 ? 0.08 : 0.04);
}
assert.equal(recordSignalHit(player, 'pond', signal, c, 36).started, false);
assert.equal(beginFishingCast(player, 'pond').focus, 0.24);
player.today = { count: 0, catches: 0, fish: [] };
normalizeUserData(player);
assert.equal(getSignalProgress(player, 'pond').names.length, 0);
assert.equal(player.tideStamps, 7);

const winter = getActiveSeason(day);
for (const season of Object.values(SEASON_CATALOG)) {
  assert.ok(SEASON_FLOATS[season.id]?.scene);
  if (season.startDate < winter.startDate) continue;
  const list = getSeasonalFishList(fishTypes, season.id);
  assert.ok(list.length >= 8 && list.length <= 14);
  assert.equal(new Set(list.map(f => f.name)).size, list.length);
  for (const fish of list) {
    assert.ok(isSeasonalFishActive(fish, season.startDate));
    assert.ok(!isSeasonalFishActive(fish, season.endDateExclusive));
    assert.ok(!getRerunChoices(player, season.startDate).some(item => item.fish.name === fish.name));
  }
  const user = createDefaultUserData();
  const catches = list.map(fish => game.addCaughtFishToUser(user, fish, { dateKey: season.startDate }).seasonalResult);
  assert.ok(catches.every(result => result.newlyCollected));
  assert.equal(catches.filter(result => result.newFloat).length, 1);
  assert.equal(catches.at(-1).newFloat.name, SEASON_FLOATS[season.id].name);
  assert.equal(recordSeasonalFishCatch(user, list[0], { dateKey: season.startDate }).newFloat, null);
  assert.equal(user.lotteryFreeDraws, 1);
  user.equippedFloat = season.id;
  normalizeUserData(user);
  unlockSeasonFloats(user, season.endDateExclusive);
  assert.equal(getEquippedFloat(user), SEASON_FLOATS[season.id]);
  assert.ok(game.buildSeasonalFishPanel(user, season.startDate).fallback.includes(getEquippedFloat(user).name));
}
const old = createDefaultUserData();
old.seasonalCollections[winter.id] = ['雪灯鱼', '冬至团圆鲤', '圣诞极光鱼'];
old.seasonalRewardsClaimed = [winter.id];
old.easterEggCollection = ['端午𩽾𩾌'];
normalizeUserData(old);
unlockSeasonFloats(old, day);
assert.deepEqual(old.seasonFloats, ['duanwu_2026']);
const winterFish = getSeasonalFishList(fishTypes, winter.id);
assert.equal(winterFish.length, 10);
const legend = winterFish.find(f => f.rarity === 'legendary');
assert.equal(selectMissingSeasonFish(old, [legend], day, 'legendary', 1, () => 0), null);
assert.equal(selectMissingSeasonFish(player, [legend], day, 'legendary', 1, () => 0.5), legend);
for (const fish of winterFish) recordSeasonalFishCatch(old, fish, { dateKey: day });
assert.ok(old.seasonFloats.includes(winter.id));
assert.equal(old.lotteryFreeDraws, 0);

const rerun = createDefaultUserData();
const redeem = name => game.redeemSeasonFish(rerun, name, day);
assert.match(redeem('清空袋鱼'), /需要/);
rerun.tideStamps = 40;
rerun.fishTank = Array(rerun.tankCapacity).fill({ name: '满缸' });
assert.match(redeem('清空袋鱼'), /空位/);
assert.equal(rerun.tideStamps, 40);
assert.match(redeem('端午𩽾𩾌'), /五色舟/);
assert.ok(rerun.easterEggCollection.includes('端午𩽾𩾌'));
rerun.fishTank = [];
for (const name of ['端午𩽾𩾌', '圣诞极光鱼', '元旦曙光鲸', '不存在']) assert.match(redeem(name), /只能/);
assert.equal(rerun.tideStamps, 22);
redeem('清空袋鱼');
redeem('秒杀鳗');
assert.match(redeem('尾款巨鲳'), /午夜订单/);
assert.match(redeem('尾款巨鲳'), /只能/);
assert.equal(rerun.tideStamps, 9);
assert.equal(rerun.fishTank.length, 3);
assert.equal(rerun.today.catches, 0);
assert.equal(rerun.allTimeFish.length, 0);
assert.equal(rerun.lotteryFreeDraws, 0);
assert.ok(game.buildHistoricalSeasonalFishPanel(rerun, day).fallback.includes('午夜订单'));
console.log('Event aftermath, signals, seasonal rewards and reruns ok');
