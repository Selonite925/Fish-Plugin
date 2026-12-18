import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL } from 'node:url';

import { mergeChangedRecords, readJson, writeJson } from '../lib/storage.js';

const sharedSnapshot = {
  playerA: { today: { fish: [] }, fishTank: [], achievements: {} },
  playerB: { today: { fish: [] }, fishTank: [], stats: { consecutiveEmpty: 0 } }
};
const playerACatch = structuredClone(sharedSnapshot);
playerACatch.playerA.today.fish.push({ fishId: 'bluegill-1', name: '蓝鳃太阳鱼' });
playerACatch.playerA.fishTank.push({ fishId: 'bluegill-1', name: '蓝鳃太阳鱼' });
playerACatch.playerA.achievements.common_master = { unlocked: true };
const afterPlayerACatch = mergeChangedRecords(sharedSnapshot, playerACatch, sharedSnapshot);

const playerBEmptyCast = structuredClone(sharedSnapshot);
playerBEmptyCast.playerB.stats.consecutiveEmpty = 1;
const afterInterleavedSave = mergeChangedRecords(sharedSnapshot, playerBEmptyCast, afterPlayerACatch);
assert.deepEqual(afterInterleavedSave.playerA, playerACatch.playerA);
assert.deepEqual(afterInterleavedSave.playerB, playerBEmptyCast.playerB);

const withConcurrentNewPlayer = structuredClone(afterInterleavedSave);
withConcurrentNewPlayer.playerC = { coins: 100 };
const playerBFollowUp = structuredClone(playerBEmptyCast);
playerBFollowUp.playerB.stats.consecutiveEmpty = 2;
assert.deepEqual(
  mergeChangedRecords(playerBEmptyCast, playerBFollowUp, withConcurrentNewPlayer).playerC,
  { coins: 100 }
);

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fish-storage-recovery-'));

try {
  const worldFile = path.join(tempDir, 'worldState.json');
  const backupFile = path.join(tempDir, 'worldState.backup.json');
  const olderBackupFile = path.join(tempDir, 'worldState.backup-1.json');

  writeJson(worldFile, { version: 1, harbors: { group: { constructionPoints: 100 } } }, { backupIntervalMs: 0 });
  writeJson(worldFile, { version: 2, harbors: { group: { constructionPoints: 200 } } }, { backupIntervalMs: 0 });
  writeJson(worldFile, { version: 3, harbors: { group: { constructionPoints: 300 } } }, { backupIntervalMs: 0 });

  assert.equal(JSON.parse(fs.readFileSync(worldFile, 'utf8')).version, 3);
  assert.equal(JSON.parse(fs.readFileSync(backupFile, 'utf8')).version, 2);
  assert.equal(JSON.parse(fs.readFileSync(olderBackupFile, 'utf8')).version, 1);

  fs.writeFileSync(worldFile, Buffer.alloc(256));
  const recoveredFromBackup = readJson(worldFile, {});
  assert.equal(recoveredFromBackup.version, 2);
  assert.equal(JSON.parse(fs.readFileSync(worldFile, 'utf8')).version, 2);
  assert.ok(fs.readdirSync(tempDir).some(name => name.startsWith('worldState.corrupt-')));

  fs.writeFileSync(worldFile, Buffer.alloc(128));
  const completedTempFile = path.join(tempDir, 'worldState.tmp-manual.json');
  fs.writeFileSync(completedTempFile, JSON.stringify({ version: 4, harbors: {} }, null, 2), 'utf8');
  const futureTime = new Date(Date.now() + 2000);
  fs.utimesSync(completedTempFile, futureTime, futureTime);
  const recoveredFromTemp = readJson(worldFile, {});
  assert.equal(recoveredFromTemp.version, 4);
  assert.equal(JSON.parse(fs.readFileSync(worldFile, 'utf8')).version, 4);
  assert.equal(fs.existsSync(completedTempFile), false);

  const unchangedMtime = fs.statSync(worldFile).mtimeMs;
  assert.equal(writeJson(worldFile, recoveredFromTemp, { backupIntervalMs: 0 }), false);
  assert.equal(fs.statSync(worldFile).mtimeMs, unchangedMtime);

  const unrecoverableFile = path.join(tempDir, 'unrecoverable.json');
  fs.writeFileSync(unrecoverableFile, '\0\0\0', 'utf8');
  assert.deepEqual(readJson(unrecoverableFile, { clean: true }), { clean: true });
  assert.deepEqual(JSON.parse(fs.readFileSync(unrecoverableFile, 'utf8')), { clean: true });
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

const commitRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fish-fast-commit-'));
try {
  const libDir = path.join(commitRoot, 'lib');
  fs.mkdirSync(libDir, { recursive: true });
  fs.writeFileSync(path.join(commitRoot, 'package.json'), '{"type":"module"}');
  for (const name of ['constants.js', 'storage.js']) {
    fs.copyFileSync(new URL('../lib/' + name, import.meta.url), path.join(libDir, name));
  }
  const storage = await import(pathToFileURL(path.join(libDir, 'storage.js')).href);
  const constants = await import(pathToFileURL(path.join(libDir, 'constants.js')).href);
  const initialFish = {
    player: { coins: 10, today: { count: 0 } },
    bystander: { coins: 20 }
  };
  storage.saveFishData(initialFish);
  storage.saveBaitData({ player: { remainingCasts: 2 } });
  storage.saveLostItems({ group: [{ itemName: '旧盒子' }] });

  const local = storage.loadFishData();
  const bait = storage.loadBaitData();
  const lost = storage.loadLostItems();
  const initialBait = structuredClone(bait.player);
  const initialLost = structuredClone(lost.group);
  local.player.coins += 30;
  local.player.today.count = 2;
  bait.player.remainingCasts = 0;
  lost.group = [];
  assert.equal(storage.commitFastFishing({
    data: local, userId: 'player', baitData: bait, lostItems: lost, groupId: 'group', initialBait, initialLost
  }), true);
  assert.deepEqual(storage.loadFishData(), {
    player: { coins: 40, today: { count: 2 } },
    bystander: { coins: 20 }
  });
  assert.equal(storage.loadBaitData().player.remainingCasts, 0);
  assert.deepEqual(storage.loadLostItems().group, []);

  const stale = storage.loadFishData();
  const current = storage.loadFishData();
  current.player.coins = 999;
  storage.saveFishData(current);
  stale.player.coins = 70;
  assert.equal(storage.commitFastFishing({
    data: stale, userId: 'player', baitData: storage.loadBaitData(), lostItems: storage.loadLostItems(),
    groupId: 'group', initialBait: storage.loadBaitData().player, initialLost: storage.loadLostItems().group
  }), false);
  assert.equal(storage.loadFishData().player.coins, 999);

  const baitStale = storage.loadFishData();
  const baitBefore = storage.loadBaitData();
  const lostBefore = storage.loadLostItems();
  const baitChangedElsewhere = storage.loadBaitData();
  baitChangedElsewhere.player.remainingCasts = 1;
  storage.saveBaitData(baitChangedElsewhere);
  baitStale.player.coins = 80;
  assert.equal(storage.commitFastFishing({
    data: baitStale, userId: 'player', baitData: baitBefore, lostItems: lostBefore, groupId: 'group',
    initialBait: baitBefore.player, initialLost: lostBefore.group
  }), false);
  assert.equal(storage.loadFishData().player.coins, 999);
  assert.equal(storage.loadBaitData().player.remainingCasts, 1);
  assert.ok(fs.existsSync(constants.FISH_DATA_FILE));
} finally {
  fs.rmSync(commitRoot, { recursive: true, force: true });
}

console.log('atomic JSON write, recovery, and concurrent player merge ok');
