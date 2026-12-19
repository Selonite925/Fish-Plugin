import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// The storage paths are relative to constants.js. Only copy source code, never live data.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'fish-command-test-'));
const root = path.join(temp, 'plugins', 'Fish-plugin');
const originalRandom = Math.random;
const OriginalDate = Date;
try {
  const stub = path.join(temp, 'lib', 'plugins');
  fs.mkdirSync(stub, { recursive: true });
  fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
  fs.writeFileSync(path.join(stub, 'plugin.js'), 'export default class Plugin {}');
  for (const file of ['Fish.js', 'fishdata/fishpool.js', ...fs.readdirSync(new URL('../lib/', import.meta.url))
    .filter(file => file.endsWith('.js')).map(file => 'lib/' + file)]) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(new URL('../' + file, import.meta.url), target);
  }
  let time = Date.parse('2026-12-19T11:00:00Z');
  globalThis.Date = class extends OriginalDate {
    constructor(...args) { super(...(args.length ? args : [time])); }
    static now() { return time; }
  };
  const load = file => import(pathToFileURL(path.join(root, file)).href);
  const { fishing } = await load('Fish.js');
  const { saveFishData, loadFishData } = await load('lib/storage.js');
  const { createDefaultUserData } = await load('lib/user.js');
  const { fishTypes } = await load('fishdata/fishpool.js');
  const { FISH_COMMAND_RULES } = await load('lib/command-rules.js');
  const messages = [];
  const game = Object.assign(Object.create(fishing.prototype), {
    config: { dailyLimit: 5 }, fishTypes,
    reply: async message => { messages.push(message); return { message_id: String(messages.length) }; }
  });
  async function send(msg, messageId) {
    const rule = FISH_COMMAND_RULES.find(item => new RegExp(item.reg).test(msg));
    const index = messages.length;
    await game[rule.fnc]({ user_id: 'test', msg, message_id: messageId });
    return messages.slice(index).join('\n');
  }
  const player = createDefaultUserData();
  player.tideStamps = 10;
  player.seasonalCollections.double_eleven_2026 = ['清空袋鱼', '秒杀鳗'];
  saveFishData({ test: player });
  assert.match(await send('#赛季复刻'), /尾款巨鲳\(6\)/);
  assert.match(await send('#赛季复刻 尾款巨鲳'), /永久解锁「午夜订单」/);
  assert.match(await send('#换漂 1'), /已装备「午夜订单」/);
  assert.match(await send('#浮漂'), /使用中/);
  assert.match(await send('#赛季鱼'), /极光雪灯/);
  assert.match(await send('#鱼汛'), /持有 4 潮印/);
  Math.random = () => 0.001;
  const manual = await send('#钓鱼');
  assert.match(manual, /迷你纸箱/);
  assert.match(manual, /#钓鱼事件 3/);
  assert.match(await send('#钓鱼事件'), /#钓鱼事件 3/);
  assert.match(await send('#钓鱼事件 1'), /顺水/);
  assert.match(await send('#鱼汛'), /剩 3 竿/);
  const fast = await send('#钓鱼极速版');
  assert.doesNotMatch(fast, /#钓鱼事件|迷你纸箱/);
  assert.match(fast, /顺水生效 3 竿/);
  assert.equal(loadFishData().test.mapState.pendingEvent, null);
  const before = loadFishData();
  assert.ok(before.test.tideStamps > 4);
  before.test.today.castEffect = { id: 'silt', remaining: 1 };
  saveFishData(before);
  time += 86400000;
  const refreshed = await send('#鱼汛');
  assert.doesNotMatch(refreshed, /浑水/);
  assert.match(refreshed, /已钓 0\//);
  assert.equal(loadFishData().test.tideStamps, before.test.tideStamps);
  assert.match(await send('#浮漂'), /使用中/);
  assert.match(await send('#换漂 卸下'), /已卸下/);
  assert.match(await send('#换漂 午夜订单'), /已装备/);

  const switcher = createDefaultUserData();
  switcher.rodsOwned.push('quick');
  switcher.equippedRod = 'starter';
  saveFishData({ ...loadFishData(), switcher });
  let swapDuringCast = true;
  game.reply = async message => {
    messages.push(message);
    if (swapDuringCast && String(message).includes('已抛竿')) {
      swapDuringCast = false;
      const latest = loadFishData();
      latest.switcher.equippedRod = 'quick';
      saveFishData(latest);
    }
    return { message_id: String(messages.length) };
  };
  const index = messages.length;
  await game.startFishing({ user_id: 'switcher', msg: '#钓鱼' });
  const cancelled = messages.slice(index).join('\n');
  const switched = loadFishData().switcher;
  assert.match(cancelled, /换了鱼竿/);
  assert.equal(switched.today.count, 0);
  assert.equal(switched.total, 0);
  assert.equal(switched.equippedRod, 'quick');
  const test = loadFishData().test;
  test.coins = 1500;
  test.total = 30;
  test.achievements.common_master = { unlocked: true, rewardClaimed: false };
  saveFishData({ ...loadFishData(), test });
  assert.match(await send('#钓鱼图鉴'), /补发「常见鱼学家」/);
  const paid = loadFishData().test.coins;
  assert.doesNotMatch(await send('#钓鱼图鉴'), /补发/);
  assert.match(await send('#钓鱼成就'), /常见鱼学家.*此前已领 160鱼蛋/);
  assert.equal(loadFishData().test.coins, paid);
  const legacy = createDefaultUserData();
  legacy.achievements.uncommon_master = { unlocked: true, rewardClaimed: false };
  saveFishData({ ...loadFishData(), legacy });
  await game.showAchievements({ user_id: 'legacy', msg: '#钓鱼成就' });
  assert.match(messages.at(-1), /水色辨识家.*本次补发 260鱼蛋/);
  await game.showAchievements({ user_id: 'legacy', msg: '#钓鱼成就' });
  assert.match(messages.at(-1), /水色辨识家.*此前已领 260鱼蛋/);
  assert.equal(loadFishData().legacy.coins, 260);
  assert.match(await send('#深海远征 开始'), /请先发 #地图/);
  await send('#地图 深海裂谷');
  assert.match(await send('#远征 开始'), /第 1\/10 层/);
  assert.match(await send('#远征'), /①.*②/);
  assert.match(await send('#钓鱼极速版'), /正在远征/);
  assert.match(await send('#钓鱼'), /正在远征/);
  assert.match(await send('#返回鱼塘'), /远征途中/);
  assert.match(await send('#远征 1', 'exp-choice-1'), /第 2\/10 层/);
  assert.match(await send('#远征 1', 'exp-choice-1'), /第 2\/10 层/);
  const voyage = loadFishData().test;
  assert.equal(voyage.coins, paid - 1000);
  assert.equal(voyage.today.count, test.today.count);
  time += 86400000;
  assert.match(await send('#远征 记录'), /日切自动返航/);
  await send('#远征 返航');
  assert.equal(loadFishData().test.coins, voyage.coins + voyage.expedition.run.coins);
  assert.equal(loadFishData().test.expedition.run, null);
  console.log('Isolated manual, fast, rerun, float and daily reset commands ok');
} finally {
  Math.random = originalRandom;
  globalThis.Date = OriginalDate;
  fs.rmSync(temp, { recursive: true, force: true });
}
