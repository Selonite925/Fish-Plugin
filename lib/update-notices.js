import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getTodayKey } from './time.js';

const updatesDir = fileURLToPath(new URL('../updates/', import.meta.url));
const pageSize = 5;

function plainText(text, limit) {
  const chars = Array.from(text.replace(/^\s*(?:>|[-+*])\s*/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\x60|\*\*/g, '').replace(/\s+/g, ' ').trim());
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : chars.join('');
}

// 只展示标题和导语，避免把正文里的旧概率表、开发记录一起发到群里。
async function readNotice(file) {
  const source = await readFile(join(updatesDir, file), 'utf8');
  const [heading, lead] = source.trim().split(/\r?\n\s*\r?\n/, 2);
  if (!heading.startsWith('# ') || !lead || lead.startsWith('#')) return null;
  const date = file.slice(0, 10);
  const title = plainText(heading.slice(2).replace(/^\d{4}-\d\d-\d\d\s+/, ''), 32);
  const desc = plainText(lead, 150);
  return title && desc ? { date, title, desc } : null;
}

export async function getNoticePage(input, today = getTodayKey()) {
  const page = input ? Number(input) : 1;
  if (input && (!/^\d+$/.test(input) || !Number.isSafeInteger(page) || page < 1)) {
    return { error: '发 #钓鱼公告 看最新改动，发 #钓鱼公告 2 翻到第 2 页。' };
  }
  const files = await readdir(updatesDir, { withFileTypes: true }).catch(() => []);
  const published = files.filter(file => file.isFile() && /^\d{4}-\d\d-\d\d-.+\.md$/.test(file.name)
    && file.name.slice(0, 10) <= today).map(file => file.name).sort().reverse();
  const notices = (await Promise.all(published.map(file => readNotice(file).catch(() => null)))).filter(Boolean);
  const total = Math.ceil(notices.length / pageSize);
  if (!total) return { error: '暂时没有可查看的钓鱼公告。' };
  if (page > total) return { error: `公告共 ${total} 页，发 #钓鱼公告 ${total} 查看最早的更新。` };
  return { page, total, items: notices.slice((page - 1) * pageSize, page * pageSize) };
}
