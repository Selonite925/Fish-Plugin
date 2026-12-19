import assert from 'node:assert/strict';
import { actExpedition, describeExpedition, finishExpedition } from '../lib/expedition.js';
import { createDefaultUserData, normalizeUserData } from '../lib/user.js';
import { queueMapEventInteraction } from '../lib/maps.js';

const day = '2026-12-19';
function sailor(hp = 440) {
  const player = createDefaultUserData();
  player.mapState.current = 'abyss';
  player.health = player.healthMax = hp;
  player.coins = 100;
  return player;
}
const act = (p, action, options = {}) => actExpedition(p, action, { day, rng: () => 0.6, ...options });
const blocked = sailor();
queueMapEventInteraction(blocked, { effect: 'echo' }, { dayKey: day });
assert.match(act(blocked, '开始'), /钓鱼事件/);
blocked.mapState.pendingEvent = null;
blocked.health = 0;
assert.match(act(blocked, '开始'), /生命耗尽/);
assert.ok(!blocked.expedition);

for (const boss of ['1', '2', '3']) {
  let p = sailor();
  act(p, '开始');
  assert.equal(new Set(p.expedition.run.route.map(step => step.name)).size, 9);
  assert.match(act(p, '补给'), /留着/);
  assert.equal(p.expedition.run.supplies, 2);
  assert.match(act(p, '3'), /没有第三条路/);
  for (let i = 0; i < 9; i++) {
    const view = describeExpedition(p);
    p = JSON.parse(JSON.stringify(p));
    normalizeUserData(p);
    assert.equal(describeExpedition(p), view);
    assert.ok(view.includes('①') && view.includes('②'));
    act(p, boss === '3' ? '2' : '1');
    assert.equal(p.expedition.run.depth, i + 1);
    assert.equal(p.coins, 100);
    assert.equal(p.tideStamps, 0);
  }
  assert.equal(new Set(p.expedition.run.relics).size, 3);
  assert.equal(describeExpedition(p).includes('③'), boss === '3');
  if (boss !== '3') assert.match(act(p, '3'), /没有第三条路/);
  const outcome = act(p, boss);
  assert.match(outcome, /通过 10 层/);
  assert.ok(p.expedition.endings.includes(['陪星星入睡', '断线之前', '归船有灯'][Number(boss) - 1]));
  assert.equal(Boolean(p.expedition.bestWeight), boss !== '3');
  assert.equal(p.expedition.run, null);
  assert.ok(p.coins > 100 && p.tideStamps > 0);
  assert.equal(p.allTimeFish.length + p.today.count + p.fishTank.length, 0);
  const saved = structuredClone(p);
  assert.match(act(p, '开始'), /今天已经/);
  act(p, '返航');
  assert.deepEqual(p, saved);
  act(p, '开始', { day: '2026-12-20' });
  assert.deepEqual(p.expedition.run.relics, []);
  assert.deepEqual(p.expedition.endings, saved.expedition.endings);
}

const p = sailor();
act(p, '开始');
const armored = structuredClone(p);
act(p, '2');
act(armored, '2', { rod: { deepSeaEventDamageReduction: 0.4 }, egg: { deepSeaDamageReduction: 0.1 } });
assert.ok(armored.health > p.health);
act(p, '补给');
assert.equal(p.expedition.run.supplies, 1);
const safe = structuredClone(p);
const cargo = safe.expedition.run.coins;
assert.match(act(safe, '返航'), /主动返航/);
assert.equal(safe.coins, 100 + cargo);
p.health = 1;
p.tideStamps = 8;
p.expedition.run.stamps = 3;
assert.match(act(p, '2'), /一半/);
assert.equal(p.health, 0);
assert.equal(p.coins, 100 + Math.floor(cargo / 2));
assert.equal(p.tideStamps, 9);
assert.equal(finishExpedition(p, '日切'), '');
assert.equal(p.tideStamps, 9);
