import { actExpedition } from '../lib/expedition.js';
import { healthPointsToFishEggs } from '../lib/value-formula.js';

const runs = 10000;
const clues = ['沉没的邮船', '失声的合唱团', '没有岸的灯塔'];
for (const hp of [200, 300, 440]) {
  for (const strategy of ['稳妥', '线索', '随机', '冒险']) {
    let seed = 42;
    const rng = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32;
    let wins = 0, coins = 0, stamps = 0, spent = 0;
    for (let i = 0; i < runs; i++) {
      const player = { mapState: { current: 'abyss' }, health: hp, healthMax: hp, coins: 0, tideStamps: 0 };
      const act = action => actExpedition(player, action, { day: '2026-12-19', rng });
      act('开始');
      while (player.expedition.run) {
        const run = player.expedition.run;
        const step = run.route[run.depth];
        if (run.supplies && hp - player.health >= 30) act('补给');
        const risk = strategy === '冒险' || (strategy === '线索' && clues.includes(step?.name)) ||
          (strategy === '随机' && rng() < 0.5);
        act(!step && strategy === '线索' && run.clues.length === 3 ? '3' : risk !== Boolean(step?.reverse) ? '2' : '1');
      }
      if (player.health) wins++;
      spent += hp - player.health;
      coins += player.coins;
      stamps += player.tideStamps;
    }
    console.log(hp, strategy, '通关率', (100 * wins / runs).toFixed(1) + '%',
      '平均鱼蛋', Math.round(coins / runs), '潮印', (stamps / runs).toFixed(2),
      '净耗血等价鱼蛋', healthPointsToFishEggs(spent / runs));
  }
}
