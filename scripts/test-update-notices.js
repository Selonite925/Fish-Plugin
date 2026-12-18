import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getNoticePage } from '../lib/update-notices.js';

// Check the archive as it appeared on release day, even after later additions.
const archive = [];
for (let page = 1; ; page++) {
  const { items, total } = await getNoticePage(String(page), '2026-12-19');
  assert.ok(items.length && items.length <= 5);
  archive.push(...items);
  if (page === total) break;
}
assert.ok(archive.length >= 18);
assert.ok(archive.every((item, i) => !i || item.date <= archive[i - 1].date));
assert.ok(archive.some(item => item.desc.includes('潮印')));
assert.ok(archive.some(item => item.date === '2026-05-09'));
assert.ok(archive.every(item => !item.desc.includes('…')));

// Load the plugin without the running bot or any real player files.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'fish-notices-'));
const root = path.join(temp, 'plugins', 'Fish-plugin');
try {
  fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
  for (const dir of ['plugins', 'puppeteer']) fs.mkdirSync(path.join(temp, 'lib', dir), { recursive: true });
  fs.writeFileSync(path.join(temp, 'lib/plugins/plugin.js'), 'export default class Plugin {}');
  fs.writeFileSync(path.join(temp, 'lib/puppeteer/puppeteer.js'),
    'export default { screenshot: (name, data) => ({ type: "image", data }) };');
  for (const file of ['Fish.js', 'fishdata/fishpool.js', ...fs.readdirSync(new URL('../lib/', import.meta.url))
    .filter(file => file.endsWith('.js')).map(file => 'lib/' + file)]) {
    const target = path.join(root, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(new URL('../' + file, import.meta.url), target);
  }
  const { fishing } = await import(pathToFileURL(path.join(root, 'Fish.js')).href);
  const game = Object.create(fishing.prototype);
  const messages = [];
  let rejectImage = false;
  game.reply = async msg => {
    messages.push(msg);
    return !(rejectImage && msg.type === 'image');
  };
  async function query(msg) {
    messages.length = 0;
    await game.showFishingNotices({ msg });
    return messages.at(-1);
  }
  assert.match(await query('#钓鱼公告'), /暂时没有/);
  const dir = path.join(root, 'updates');
  fs.mkdirSync(dir);
  for (let i = 1; i <= 6; i++) {
    fs.writeFileSync(path.join(dir, '2025-01-01-公告' + i + '.md'),
      '# 标题' + i + '\r\n\r\n> **试钓** <鱼>\r\n\r\n第三段不展示');
  }
  fs.writeFileSync(path.join(dir, '2099-12-01-future.md'), '# 未发布\n\n未来的鱼');
  fs.writeFileSync(path.join(dir, '2025-02-01-empty.md'), '');
  const { data } = await query('#钓鱼公告');
  assert.equal(messages.length, 1);
  assert.match(data.sections[0].html, /标题6.*试钓 &lt;鱼&gt;.*标题2/);
  assert.doesNotMatch(data.sections[0].html, /第三段|未发布|标题1/);
  assert.match(data.footer, /#钓鱼公告 2/);
  rejectImage = true;
  const text = await query('#钓鱼更新日志 2');
  assert.equal(messages.length, 2);
  assert.match(text, /2025-01-01  标题1\n试钓 <鱼>/);
  assert.match(text, /#钓鱼公告 1/);
  assert.doesNotMatch(text, /标题2|#钓鱼公告 3/);
  assert.match(await query('#钓鱼公告3'), /共 2 页/);
  for (const arg of ['0', '-1', '1.5', '../']) assert.match(await query('#钓鱼公告 ' + arg), /看最新改动/);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
