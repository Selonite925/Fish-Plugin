// Run from the plugin directory. Each trial is one player spending the entire season at the pond.
import { fishing } from '../Fish.js';
import { fishTypes, fishTemplateByName } from '../fishdata/fishpool.js';
import { HIDDEN_PITY_CATCH_BONUS } from '../lib/constants.js';
import { createDefaultUserData } from '../lib/user.js';
import { beginFishingCast, ensureDailySignal, recordSignalHit } from '../lib/signals.js';
import { getSeasonById, getSeasonalFishList } from '../lib/seasonal-fish.js';

const season = getSeasonById(process.argv[2] || 'first_light_2027');
if (!season) throw new Error('Unknown season');
const trials = 500;
const game = Object.assign(Object.create(fishing.prototype), { config: {}, fishTypes });
const total = getSeasonalFishList(fishTypes, season.id).length;
const dates = [];
for (let ms = Date.parse(season.startDate); ms < Date.parse(season.endDateExclusive); ms += 86400000) {
  dates.push(new Date(ms).toISOString().slice(0, 10));
}

function simulate(casts, rate) {
  let runs = 0, stamps = 0, complete = 0, collected = 0;
  for (let i = 0; i < trials; i++) {
    const user = createDefaultUserData();
    const context = game.getUserMapContext(user);
    const album = [];
    user.seasonalCollections[season.id] = album;
    let misses = 0;
    for (const date of dates) {
      user.today = {};
      const signal = ensureDailySignal({}, fishTypes, date);
      for (let j = 0; j < casts; j++) {
        const cast = beginFishingCast(user, context.id);
        const pity = misses >= 9 ? HIDDEN_PITY_CATCH_BONUS : 0;
        if (Math.random() >= Math.min(0.95, rate + cast.catchRateBonus + pity)) {
          misses++;
          continue;
        }
        misses = 0;
        const fish = game.catchFish(user, {}, {}, context, null, signal, cast.focus);
        if (fishTemplateByName[fish.name]?.seasonal?.eventId === season.id && !album.includes(fish.name)) {
          album.push(fish.name);
        }
        if (recordSignalHit(user, context.id, signal, fish, signal.bonusCoins)?.started) runs++;
      }
    }
    stamps += user.tideStamps;
    collected += album.length;
    if (album.length === total) complete++;
  }
  return { casts, rate, meanRuns: runs / trials, meanStamps: stamps / trials,
    meanSpecies: collected / trials, completionRate: complete / trials };
}

const random = Math.random;
try {
  let seed = 401;
  Math.random = () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  console.log(season.name, total, 'species,', trials, 'trials per profile');
  console.table([simulate(10, 0.20), simulate(20, 0.35), simulate(30, 0.50)]);
} finally {
  Math.random = random;
}
