import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { pathToFileURL } from 'url';
import {
  BACKGROUND_DIR,
  PANEL_PADDING,
  PANEL_SECTION_LINE_HEIGHT,
  PANEL_WIDTH,
  TEMPLATE_DIR
} from './constants.js';
import { ensureGeneratedDir, getBackgroundFiles } from './storage.js';

let puppeteerRendererPromise = null;
let fetchClientPromise = null;
const QQBOT_MARKDOWN_IMAGE_CACHE_TTL_MS = 10 * 60 * 1000;
const qqBotMarkdownImageCache = new Map();

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizePanelSections(sections = []) {
  return sections.map((section, index) => {
    if (section && typeof section === 'object' && !Array.isArray(section)) {
      const type = String(section.type || 'item');
      return {
        index,
        type,
        text: section.text == null ? '' : String(section.text),
        html: section.html == null ? '' : String(section.html),
        title: section.title == null ? '' : String(section.title),
        titleStyle: section.titleStyle == null ? '' : String(section.titleStyle),
        groupStyle: section.groupStyle == null ? '' : String(section.groupStyle)
      };
    }
    const text = String(section);
    const trimmed = text.trim();
    let type = 'item';
    if (!trimmed) type = 'spacer';
    else if (!/[：:|#]/.test(trimmed) && trimmed.length <= 18) type = 'heading';
    else if (/^[•\[]/.test(trimmed)) type = 'fish';
    return { index, text, type, html: '', title: '', titleStyle: '', groupStyle: '' };
  });
}

function pickBackgroundFile() {
  const files = getBackgroundFiles();
  if (!files.length) return null;
  return files[Math.floor(Math.random() * files.length)];
}

function ensureTemplateFile() {
  ensureGeneratedDir();
  const file = path.join(TEMPLATE_DIR, 'panel.html');

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{title}}</title>
  <style>
    * { box-sizing: border-box; }
    html {
      width: ${PANEL_WIDTH}px;
      min-height: 100%;
      margin: 0;
      background:
        radial-gradient(circle at top left, rgba(34, 197, 94, 0.14), transparent 34%),
        radial-gradient(circle at top right, rgba(14, 165, 233, 0.16), transparent 30%),
        linear-gradient(180deg, #ecfeff 0%, #f8fafc 48%, #eff6ff 100%);
      overflow: hidden;
    }
    body {
      margin: 0;
      width: ${PANEL_WIDTH}px;
      min-height: 720px;
      font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
      color: #111827;
      background: transparent;
      overflow: hidden;
    }
    body.has-bg {
      color: #f6fbff;
      background-color: #0a1325;
      background-image:
        linear-gradient(rgba(8, 14, 24, 0.34), rgba(8, 14, 24, 0.50)),
        var(--panel-bg);
      background-size: 100% 100%, 100% auto;
      background-position: center, top center;
      background-repeat: no-repeat, repeat-y;
    }
    .page {
      width: 100%;
      min-height: 720px;
      padding: 28px;
    }
    .shell {
      min-height: 672px;
      border-radius: 26px;
      border: 1px solid rgba(148, 163, 184, 0.18);
      background:
        linear-gradient(180deg, rgba(255,255,255,0.97), rgba(255,255,255,0.94)),
        rgba(255,255,255,0.92);
      box-shadow:
        0 24px 64px rgba(15, 23, 42, 0.12),
        inset 0 1px 0 rgba(255,255,255,0.8);
      padding: 42px 42px 30px;
    }
    body.has-bg .shell {
      border: 1px solid rgba(255,255,255,0.18);
      background:
        linear-gradient(180deg, rgba(6, 12, 22, 0.42), rgba(9, 17, 29, 0.30)),
        rgba(7, 12, 20, 0.24);
      box-shadow:
        0 18px 44px rgba(0,0,0,0.18),
        inset 0 1px 0 rgba(255,255,255,0.12);
      backdrop-filter: blur(4px);
    }
    .title {
      margin: 0;
      font-size: 48px;
      line-height: 1.1;
      font-weight: 800;
      letter-spacing: 0.01em;
    }
    .subtitle {
      margin-top: 12px;
      color: #475569;
      font-size: 21px;
      line-height: 1.5;
    }
    body.has-bg .subtitle {
      color: #b6c9e8;
    }
    .card {
      margin-top: 24px;
      border-radius: 24px;
      border: 1px solid rgba(148, 163, 184, 0.14);
      background:
        linear-gradient(180deg, rgba(255,255,255,0.88), rgba(248,250,252,0.96));
      padding: ${PANEL_PADDING - 12}px ${PANEL_PADDING - 10}px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.86);
    }
    body.has-bg .card {
      border: 1px solid rgba(255,255,255,0.12);
      background: linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.08));
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.10);
    }
    .line {
      min-height: ${PANEL_SECTION_LINE_HEIGHT}px;
      font-size: 24px;
      line-height: 1.45;
      color: #111827;
      word-break: break-word;
      white-space: pre-wrap;
      padding: 6px 12px;
      border-radius: 8px;
    }
    body.has-bg .line {
      color: #eaf2ff;
    }
    .line + .line {
      margin-top: 6px;
    }
    .line.item,
    .line.fish {
      background: rgba(255,255,255,0.62);
      border: 1px solid rgba(15, 23, 42, 0.06);
    }
    body.has-bg .line.item,
    body.has-bg .line.fish {
      background: rgba(255,255,255,0.10);
      border-color: rgba(255,255,255,0.12);
    }
    .line.heading {
      min-height: 30px;
      margin-top: 14px;
      padding: 0 4px 4px;
      color: #0f766e;
      font-size: 22px;
      font-weight: 700;
      border-bottom: 1px solid rgba(15, 118, 110, 0.24);
    }
    .line.heading:first-child {
      margin-top: 0;
    }
    body.has-bg .line.heading {
      color: #7dd3fc;
      border-bottom-color: rgba(125, 211, 252, 0.28);
    }
    .line.spacer {
      min-height: 10px;
      padding: 0;
      margin-top: 0;
    }
    .line.collection {
      padding: 0;
      background: transparent;
      border: none;
      min-height: auto;
    }
    .line.help-grid {
      padding: 0;
      background: transparent;
      border: none;
      min-height: auto;
    }
    .line.html-block {
      padding: 0;
      background: transparent;
      border: none;
      min-height: auto;
    }
    .card.panel-grid-surface {
      border: none;
      background: transparent;
      box-shadow: none;
      padding: 18px 0 6px;
    }
    body.has-bg .card.panel-grid-surface {
      border: none;
      background: transparent;
      box-shadow: none;
    }
    .rod-trait-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 4px;
    }
    .rod-trait-line {
      min-height: 38px;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 22px;
      line-height: 1.45;
      font-weight: 700;
      background: rgba(255,255,255,0.72);
      border: 1px solid rgba(148, 163, 184, 0.16);
      word-break: break-word;
      white-space: pre-wrap;
    }
    body.has-bg .rod-trait-line {
      background: rgba(255,255,255,0.10);
      border-color: rgba(255,255,255,0.12);
    }
    .rod-trait-positive {
      color: #15803d;
    }
    .rod-trait-negative {
      color: #dc2626;
    }
    .rod-trait-neutral {
      color: #6b7280;
    }
    body.has-bg .rod-trait-positive {
      color: #86efac;
    }
    body.has-bg .rod-trait-negative {
      color: #fca5a5;
    }
    body.has-bg .rod-trait-neutral {
      color: #cbd5e1;
    }
    .rod-trait-mixed {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 16px;
      color: inherit;
    }
    .rod-trait-segment {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .rod-trait-label {
      font-weight: 800;
    }
    .rod-trait-arrow {
      font-weight: 800;
    }
    .rod-trait-up {
      color: #15803d;
    }
    .rod-trait-down {
      color: #dc2626;
    }
    .rod-trait-flat {
      color: #6b7280;
    }
    body.has-bg .rod-trait-up {
      color: #86efac;
    }
    body.has-bg .rod-trait-down {
      color: #fca5a5;
    }
    body.has-bg .rod-trait-flat {
      color: #cbd5e1;
    }
    .collection-title {
      margin: 14px 0 10px;
      padding: 0 4px 4px;
      font-size: 24px;
      font-weight: 700;
      color: var(--collection-text, #0f172a);
      border-bottom: 1px solid var(--collection-accent-soft, rgba(15, 23, 42, 0.12));
    }
    .collection-title:first-child {
      margin-top: 0;
    }
    .collection-group {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 2px 0 2px;
    }
    .collection-chip {
      display: inline-flex;
      align-items: center;
      min-height: 32px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px dashed rgba(148, 163, 184, 0.46);
      background: rgba(226, 232, 240, 0.52);
      color: #94a3b8;
      font-size: 20px;
      line-height: 1.2;
    }
    .collection-chip.owned {
      border-style: solid;
      background: var(--chip-bg, rgba(255,255,255,0.9));
      border-color: var(--chip-border, rgba(15, 23, 42, 0.12));
      color: var(--chip-color, #111827);
      box-shadow: inset 0 0 0 1px var(--chip-shadow, rgba(255,255,255,0)), 0 1px 2px rgba(15, 23, 42, 0.08);
      font-weight: 800;
      letter-spacing: 0;
      text-shadow: none;
    }
    body.has-bg .collection-chip {
      border-color: rgba(148, 163, 184, 0.38);
      background: rgba(15, 23, 42, 0.34);
      color: #8fa2bf;
    }
    body.has-bg .collection-chip.owned {
      color: var(--chip-color, #f8fafc);
      box-shadow: inset 0 0 0 1px var(--chip-shadow, rgba(255,255,255,0.08)), 0 1px 2px rgba(0,0,0,0.18);
      text-shadow: none;
    }
    .help-grid-group {
      margin-top: 18px;
      border-radius: 22px;
      border: 1px solid rgba(148, 163, 184, 0.12);
      background:
        linear-gradient(180deg, rgba(255,255,255,0.78), rgba(248,250,252,0.92));
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
      overflow: visible;
      padding: 16px 16px 18px;
      position: relative;
    }
    .help-grid-group:first-child {
      margin-top: 0;
    }
    body.has-bg .help-grid-group {
      border-color: rgba(255,255,255,0.08);
      background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.04));
      box-shadow: 0 10px 24px rgba(0,0,0,0.16);
    }
    .help-grid-title {
      padding: 0 4px 12px;
      font-size: 26px;
      line-height: 1.3;
      font-weight: 800;
      color: var(--group-title, #334155);
      background: transparent;
      border-bottom: 1px solid var(--group-accent-soft, rgba(148, 163, 184, 0.18));
      letter-spacing: 0.02em;
    }
    body.has-bg .help-grid-title {
      color: #f8fafc;
    }
    .help-grid {
      display: flex;
      flex-direction: column;
      padding: 0;
      gap: 10px;
    }
    .help-grid-row {
      display: flex;
      align-items: stretch;
      gap: 10px;
    }
    .help-grid-item {
      flex: 1 1 50%;
      min-height: 118px;
      border-radius: 18px;
      border: 1px solid rgba(148, 163, 184, 0.14);
      background: rgba(255,255,255,0.92);
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.06);
      padding: 16px 18px 14px 100px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 6px;
      position: relative;
    }
    body.has-bg .help-grid-item {
      border-color: rgba(255,255,255,0.10);
      background: rgba(255,255,255,0.08);
      box-shadow: 0 6px 20px rgba(0,0,0,0.14);
    }
    .help-grid-item-badge {
      position: absolute;
      left: 16px;
      top: 16px;
      min-width: 64px;
      max-width: 76px;
      height: 34px;
      padding: 0 10px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 800;
      line-height: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #fffaf2;
      background: linear-gradient(180deg, var(--group-accent, #2563eb), color-mix(in srgb, var(--group-accent, #2563eb) 72%, #111827));
      box-shadow: 0 4px 10px color-mix(in srgb, var(--group-accent, #2563eb) 24%, transparent);
    }
    .help-grid-item-badge-stack {
      position: absolute;
      left: 16px;
      top: 16px;
      width: 76px;
      height: 34px;
      pointer-events: none;
      z-index: 2;
    }
    .help-grid-item-badge-stack .help-grid-item-badge {
      left: 0;
      top: 0;
      max-width: 76px;
      width: 100%;
      z-index: 1;
    }
    .help-grid-item-badge-overlay {
      position: absolute;
      inset: 0;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 8px;
      font-size: 12px;
      font-weight: 900;
      line-height: 1;
      letter-spacing: 0.06em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #f8fafc;
      background: linear-gradient(180deg, rgba(239, 68, 68, 0.92), rgba(153, 27, 27, 0.84));
      box-shadow: 0 4px 12px rgba(127, 29, 29, 0.18);
      backdrop-filter: blur(1px);
      z-index: 2;
    }
    body.has-bg .help-grid-item-badge {
      color: #fff9f0;
      background: linear-gradient(180deg, var(--group-accent, #60a5fa), color-mix(in srgb, var(--group-accent, #60a5fa) 68%, #0f172a));
      box-shadow: 0 6px 14px rgba(0,0,0,0.22);
    }
    body.has-bg .help-grid-item-badge-overlay {
      color: #fff5f5;
      background: linear-gradient(180deg, rgba(248, 113, 113, 0.88), rgba(153, 27, 27, 0.76));
      box-shadow: 0 6px 14px rgba(0,0,0,0.26);
    }
    .help-grid-item-title {
      color: #0f172a;
      font-size: 20px;
      line-height: 1.3;
      font-weight: 800;
      word-break: break-word;
      white-space: pre-wrap;
    }
    body.has-bg .help-grid-item-title {
      color: #f8fafc;
    }
    .help-grid-item-desc {
      color: #475569;
      font-size: 16px;
      line-height: 1.46;
      word-break: break-word;
      white-space: pre-wrap;
    }
    body.has-bg .help-grid-item-desc {
      color: #dbe7f4;
    }
    .notice-board .help-grid-group {
      white-space: normal;
    }
    .notice-board .help-grid-title {
      margin-bottom: 14px;
    }
    .notice-board .help-grid-item-badge {
      font-size: 16px;
    }
    .notice-board .help-grid-item-title {
      font-size: 25px;
    }
    .notice-board .help-grid-item-desc {
      font-size: 21px;
      line-height: 1.55;
    }
    body.has-bg .notice-board .help-grid-item-note {
      background: rgba(8, 28, 48, 0.45);
    }
    .help-grid-item-meta {
      margin-top: auto;
      color: #64748b;
      font-size: 14px;
      line-height: 1.4;
      word-break: break-word;
      white-space: pre-wrap;
    }
    .achievement-progress {
      margin-top: 12px;
    }
    .achievement-progress-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 7px;
      color: #475569;
      font-size: 14px;
      line-height: 1.35;
      font-weight: 700;
    }
    .achievement-progress-label span:last-child {
      text-align: right;
    }
    .achievement-progress-track {
      width: 100%;
      height: 10px;
      overflow: hidden;
      border: 1px solid rgba(100, 116, 139, 0.18);
      border-radius: 5px;
      background: rgba(148, 163, 184, 0.24);
    }
    .achievement-progress-fill {
      display: block;
      height: 100%;
      border-radius: 4px;
      background: #0f766e;
    }
    .achievement-progress.complete .achievement-progress-fill {
      background: #16a34a;
    }
    body.has-bg .help-grid-item-meta {
      color: #adc0d8;
    }
    body.has-bg .achievement-progress-label {
      color: #dbe7f4;
    }
    body.has-bg .achievement-progress-track {
      border-color: rgba(203, 213, 225, 0.24);
      background: rgba(15, 23, 42, 0.44);
    }
    .help-grid-item-note {
      flex-basis: 100%;
      min-height: auto;
      border-color: rgba(148, 163, 184, 0.16);
      background: rgba(248,250,252,0.92);
    }
    .help-grid-item-positive {
      border-color: rgba(34, 197, 94, 0.22);
      background: rgba(240,253,244,0.9);
    }
    .help-grid-item-positive .help-grid-item-title {
      color: #166534;
    }
    .help-grid-item-positive .help-grid-item-desc,
    .help-grid-item-positive .help-grid-item-meta {
      color: #3f5f40;
    }
    .help-grid-item-warning {
      border-color: rgba(245, 158, 11, 0.22);
      background: rgba(255,251,235,0.9);
    }
    .help-grid-item-warning .help-grid-item-title {
      color: #9a3412;
    }
    .help-grid-item-warning .help-grid-item-badge {
      background: linear-gradient(180deg, #f59e0b, #b45309);
      box-shadow: 0 4px 10px rgba(180, 83, 9, 0.22);
    }
    .help-grid-item-warning .help-grid-item-desc,
    .help-grid-item-warning .help-grid-item-meta {
      color: #7c5b34;
    }
    .help-grid-item-achievement-done {
      border-color: rgba(34, 197, 94, 0.26);
      background: linear-gradient(180deg, rgba(240,253,244,0.96), rgba(220,252,231,0.88));
      box-shadow: 0 8px 22px rgba(34, 197, 94, 0.10);
    }
    .help-grid-item-achievement-done .help-grid-item-title {
      color: #166534;
    }
    .help-grid-item-achievement-done .help-grid-item-badge {
      background: linear-gradient(180deg, #22c55e, #15803d);
      box-shadow: 0 4px 10px rgba(21, 128, 61, 0.24);
      color: #f0fdf4;
    }
    .help-grid-item-achievement-done .help-grid-item-desc,
    .help-grid-item-achievement-done .help-grid-item-meta {
      color: #3f5f40;
    }
    .help-grid-item-achievement-pending {
      border-color: rgba(100, 116, 139, 0.18);
      background: linear-gradient(180deg, rgba(248,250,252,0.96), rgba(226,232,240,0.92));
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
    }
    .help-grid-item-achievement-pending .help-grid-item-title {
      color: #334155;
    }
    .help-grid-item-achievement-pending .help-grid-item-badge {
      background: linear-gradient(180deg, #94a3b8, #475569);
      box-shadow: 0 4px 10px rgba(71, 85, 105, 0.20);
      color: #f8fafc;
    }
    .help-grid-item-achievement-pending .help-grid-item-desc,
    .help-grid-item-achievement-pending .help-grid-item-meta {
      color: #64748b;
    }
    .help-grid-item-active {
      border-color: rgba(59, 130, 246, 0.22);
      background: rgba(239,246,255,0.9);
    }
    .help-grid-item-active .help-grid-item-title {
      color: #1d4ed8;
    }
    .help-grid-item-active .help-grid-item-badge {
      background: linear-gradient(180deg, #3b82f6, #1d4ed8);
      box-shadow: 0 4px 10px rgba(29, 78, 216, 0.22);
    }
    .help-grid-item-active .help-grid-item-desc,
    .help-grid-item-active .help-grid-item-meta {
      color: #4a6482;
    }
    .help-grid-item-plum {
      border-color: rgba(147, 51, 234, 0.2);
      background: rgba(245,243,255,0.92);
    }
    .help-grid-item-plum .help-grid-item-title {
      color: #6d28d9;
    }
    .help-grid-item-plum .help-grid-item-desc,
    .help-grid-item-plum .help-grid-item-meta {
      color: #6b5a9a;
    }
    .help-grid-item-sky {
      border-color: rgba(14, 165, 233, 0.22);
      background: rgba(240,249,255,0.92);
    }
    .help-grid-item-sky .help-grid-item-title {
      color: #0369a1;
    }
    .help-grid-item-sky .help-grid-item-desc,
    .help-grid-item-sky .help-grid-item-meta {
      color: #4c6d80;
    }
    .help-grid-item-amber {
      border-color: rgba(245, 158, 11, 0.24);
      background: rgba(255,251,235,0.94);
    }
    .help-grid-item-amber .help-grid-item-title {
      color: #b45309;
    }
    .help-grid-item-amber .help-grid-item-desc,
    .help-grid-item-amber .help-grid-item-meta {
      color: #7c5b34;
    }
    .help-grid-item-gold {
      border-color: rgba(202, 138, 4, 0.28);
      background: linear-gradient(180deg, rgba(254, 249, 195, 0.96), rgba(254, 240, 138, 0.82));
      box-shadow: 0 8px 22px rgba(202, 138, 4, 0.12);
    }
    .help-grid-item-gold .help-grid-item-title {
      color: #854d0e;
    }
    .help-grid-item-gold .help-grid-item-badge {
      background: linear-gradient(180deg, #facc15, #ca8a04);
      box-shadow: 0 4px 10px rgba(161, 98, 7, 0.24);
      color: #422006;
    }
    .help-grid-item-gold .help-grid-item-desc,
    .help-grid-item-gold .help-grid-item-meta {
      color: #785f2a;
    }
    .help-grid-item-coral {
      border-color: rgba(244, 63, 94, 0.22);
      background: rgba(255,241,242,0.94);
    }
    .help-grid-item-coral .help-grid-item-title {
      color: #be123c;
    }
    .help-grid-item-coral .help-grid-item-desc,
    .help-grid-item-coral .help-grid-item-meta {
      color: #8b4b5d;
    }
    body.has-bg .help-grid-item-achievement-done {
      border-color: rgba(134, 239, 172, 0.26);
      background: linear-gradient(180deg, rgba(34,197,94,0.22), rgba(21,128,61,0.14));
      box-shadow: 0 8px 22px rgba(0,0,0,0.16);
    }
    body.has-bg .help-grid-item-achievement-done .help-grid-item-title {
      color: #dcfce7;
    }
    body.has-bg .help-grid-item-achievement-done .help-grid-item-badge {
      background: linear-gradient(180deg, #4ade80, #15803d);
      box-shadow: 0 6px 14px rgba(0,0,0,0.24);
      color: #f0fdf4;
    }
    body.has-bg .help-grid-item-achievement-done .help-grid-item-desc,
    body.has-bg .help-grid-item-achievement-done .help-grid-item-meta {
      color: #bbf7d0;
    }
    body.has-bg .help-grid-item-achievement-pending {
      border-color: rgba(148, 163, 184, 0.18);
      background: linear-gradient(180deg, rgba(71,85,105,0.22), rgba(30,41,59,0.18));
      box-shadow: 0 8px 22px rgba(0,0,0,0.16);
    }
    body.has-bg .help-grid-item-achievement-pending .help-grid-item-title {
      color: #e2e8f0;
    }
    body.has-bg .help-grid-item-achievement-pending .help-grid-item-badge {
      background: linear-gradient(180deg, #94a3b8, #475569);
      box-shadow: 0 6px 14px rgba(0,0,0,0.24);
      color: #f8fafc;
    }
    body.has-bg .help-grid-item-achievement-pending .help-grid-item-desc,
    body.has-bg .help-grid-item-achievement-pending .help-grid-item-meta {
      color: #cbd5e1;
    }
    body.has-bg .help-grid-item-gold {
      border-color: rgba(250, 204, 21, 0.26);
      background: linear-gradient(180deg, rgba(202, 138, 4, 0.24), rgba(113, 63, 18, 0.18));
    }
    body.has-bg .help-grid-item-gold .help-grid-item-title {
      color: #fef3c7;
    }
    body.has-bg .help-grid-item-gold .help-grid-item-badge {
      background: linear-gradient(180deg, #fde047, #ca8a04);
      color: #422006;
    }
    body.has-bg .help-grid-item-gold .help-grid-item-desc,
    body.has-bg .help-grid-item-gold .help-grid-item-meta {
      color: #fde68a;
    }
    .help-grid-item-common {
      border-color: rgba(34, 197, 94, 0.22);
      background: rgba(240,253,244,0.92);
    }
    .help-grid-item-common .help-grid-item-title,
    .help-grid-item-common .help-grid-item-desc,
    .help-grid-item-common .help-grid-item-meta {
      color: #166534;
    }
    .help-grid-item-uncommon {
      border-color: rgba(6, 182, 212, 0.2);
      background: rgba(236,254,255,0.92);
    }
    .help-grid-item-uncommon .help-grid-item-title,
    .help-grid-item-uncommon .help-grid-item-desc,
    .help-grid-item-uncommon .help-grid-item-meta {
      color: #0f766e;
    }
    .help-grid-item-rare {
      border-color: rgba(245, 158, 11, 0.22);
      background: rgba(255,247,237,0.94);
    }
    .help-grid-item-rare .help-grid-item-title,
    .help-grid-item-rare .help-grid-item-desc,
    .help-grid-item-rare .help-grid-item-meta {
      color: #b45309;
    }
    .help-grid-item-epic {
      border-color: rgba(168, 85, 247, 0.22);
      background: rgba(250,245,255,0.94);
    }
    .help-grid-item-epic .help-grid-item-title,
    .help-grid-item-epic .help-grid-item-desc,
    .help-grid-item-epic .help-grid-item-meta {
      color: #7e22ce;
    }
    .help-grid-item-legendary {
      border-color: rgba(239, 68, 68, 0.24);
      background: rgba(254,242,242,0.94);
    }
    .help-grid-item-legendary .help-grid-item-title,
    .help-grid-item-legendary .help-grid-item-desc,
    .help-grid-item-legendary .help-grid-item-meta {
      color: #b91c1c;
    }
    .help-grid-item-mystery {
      border-color: rgba(219, 39, 119, 0.24);
      background: rgba(253,242,248,0.95);
    }
    .help-grid-item-mystery .help-grid-item-title,
    .help-grid-item-mystery .help-grid-item-desc,
    .help-grid-item-mystery .help-grid-item-meta {
      color: #be185d;
    }
    .help-grid-item-locked {
      border-color: rgba(148, 163, 184, 0.28);
      background: linear-gradient(180deg, rgba(241,245,249,0.96), rgba(226,232,240,0.92));
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
    }
    .help-grid-item-locked .help-grid-item-title {
      color: #334155;
    }
    .help-grid-item-locked .help-grid-item-desc,
    .help-grid-item-locked .help-grid-item-meta {
      color: #475569;
    }
    body.has-bg .help-grid-item-locked {
      border-color: rgba(148, 163, 184, 0.24);
      background: linear-gradient(180deg, rgba(71,85,105,0.26), rgba(30,41,59,0.20));
      box-shadow: 0 8px 22px rgba(0,0,0,0.18);
    }
    body.has-bg .help-grid-item-locked .help-grid-item-title {
      color: #e2e8f0;
    }
    body.has-bg .help-grid-item-locked .help-grid-item-desc,
    body.has-bg .help-grid-item-locked .help-grid-item-meta {
      color: #cbd5e1;
    }
    .help-grid-item-empty {
      flex: 1 1 50%;
      min-height: 122px;
      background: transparent;
      border: none;
      visibility: hidden;
    }
    .footer {
      margin-top: 22px;
      color: #64748b;
      font-size: 19px;
      line-height: 1.5;
    }
    body.has-bg .footer {
      color: #90a8c9;
    }
    .watermark {
      margin-top: 14px;
      text-align: center;
      color: rgba(100, 116, 139, 0.72);
      font-size: 15px;
      line-height: 1.4;
    }
    body.has-bg .watermark {
      color: rgba(203, 213, 225, 0.68);
    }
  </style>
</head>
  <body class="{{bodyClass}}" style="{{bodyStyle}}">
  <div class="page">
    <div class="shell">
      <h1 class="title">{{title}}</h1>
      <div class="subtitle">{{subtitle}}</div>
      <div class="card {{cardClass}}">
        {{each sections section}}
        {{if section.type === 'collection'}}
        <div class="line collection">
          <div class="collection-title" style="{{section.titleStyle}}">{{section.title}}</div>
          {{@ section.html}}
        </div>
        {{else if section.type === 'help-grid'}}
        <div class="line help-grid">
          <div class="help-grid-group" style="{{section.groupStyle}}">
            <div class="help-grid-title" style="{{section.titleStyle}}">{{section.title}}</div>
            {{@ section.html}}
          </div>
        </div>
        {{else if section.type === 'html-block'}}
        <div class="line html-block">{{@ section.html}}</div>
        {{else}}
        <div class="line {{section.type}}">{{section.text}}</div>
        {{/if}}
        {{/each}}
      </div>
      <div class="footer">{{footer}}</div>
      <div class="watermark">Fish-Plugin@Yunzai Bot</div>
    </div>
  </div>
</body>
</html>`;

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, html, 'utf8');
  }
  return file;
}

function getTemplateFile() {
  const file = ensureTemplateFile();
  const relative = path.relative(process.cwd(), file).replace(/\\/g, '/');
  return relative.startsWith('.') ? relative : `./${relative}`;
}

function normalizeSaveId(text = 'panel') {
  const value = String(text).trim() || 'panel';
  return value.replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-');
}

async function getRenderer() {
  if (!puppeteerRendererPromise) {
    puppeteerRendererPromise = import('../../../lib/puppeteer/puppeteer.js')
      .then(mod => mod.default || mod)
      .catch(() => null);
  }
  return puppeteerRendererPromise;
}

function createRenderPayload(panel) {
  const backgroundFile = pickBackgroundFile();
  const sections = normalizePanelSections(panel.sections);
  const cardClass = panel.cardClass || (
    sections.length > 0 && sections.every(section => section.type === 'help-grid')
      ? 'panel-grid-surface'
      : ''
  );
  return {
    title: panel.title,
    subtitle: panel.subtitle || '',
    footer: panel.footer || '',
    sections,
    cardClass,
    tplFile: getTemplateFile(),
    saveId: normalizeSaveId(panel.key || panel.title || 'panel'),
    background: backgroundFile ? pathToFileURL(backgroundFile).href : '',
    bodyClass: backgroundFile ? 'has-bg' : '',
    bodyStyle: backgroundFile ? `--panel-bg: url(${pathToFileURL(backgroundFile).href});` : '',
    pageGotoParams: { waitUntil: 'networkidle0' },
    viewport: {
      width: PANEL_WIDTH,
      height: Math.max(720, 260 + (panel.sections?.length || 0) * PANEL_SECTION_LINE_HEIGHT)
    }
  };
}

async function tryRendererScreenshot(renderer, panel) {
  const payload = createRenderPayload(panel);
  const candidates = [['Fish-plugin/panel', payload]];

  for (const [name, data] of candidates) {
    try {
      const img = await renderer.screenshot(name, data);
      if (img) return img;
    } catch {}
  }

  return null;
}

function isReplyFailure(result) {
  if (result == null || result === false) return true;
  if (Array.isArray(result?.error)) return result.error.length > 0;
  return Boolean(result?.error);
}

function isLikelyDeliveredTimeout(result) {
  const errors = Array.isArray(result?.error) ? result.error : result?.error ? [result.error] : [];
  return errors.some(error => {
    const message = String(
      error?.message ||
      error?.wording ||
      error?.error?.message ||
      error?.error?.wording ||
      error ||
      ''
    );
    return /Timeout: NTEvent serviceAndMethod:NodeIKernelMsgService\/sendMsg/i.test(message);
  });
}

async function getFetchClient() {
  if (typeof globalThis.fetch === 'function') return globalThis.fetch.bind(globalThis);

  if (!fetchClientPromise) {
    fetchClientPromise = import('node-fetch')
      .then(mod => mod.default || mod.fetch)
      .catch(() => null);
  }

  const fetchClient = await fetchClientPromise;
  if (typeof fetchClient !== 'function') {
    throw new Error('current runtime does not provide fetch, and optional dependency node-fetch is not installed');
  }
  return fetchClient;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const fetchClient = await getFetchClient();

  if (typeof AbortController !== 'function') {
    return fetchClient(url, options);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  timer.unref?.();

  try {
    return await fetchClient(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isQQBotEvent(ctx) {
  const adapterName = ctx?.e?.adapter_name || ctx?.e?.bot?.adapter?.name;
  const adapterId = ctx?.e?.adapter_id || ctx?.e?.bot?.adapter?.id;
  return adapterName === 'QQBot' || adapterId === 'QQBot';
}

function isUrlUnavailableForQQBot(url = '') {
  let hostname = '';
  try {
    hostname = new URL(String(url)).hostname.toLowerCase().replace(/^\[|\]$/g, '');
  } catch {
    return true;
  }

  if (!hostname) return true;
  if (hostname === 'localhost' || hostname === '0.0.0.0' || hostname === '::' || hostname === '::1') return true;
  if (hostname === 'host.docker.internal' || hostname === 'host.containers.internal') return true;
  if (hostname === 'docker.for.mac.localhost' || hostname === 'docker.for.win.localhost') return true;
  if (hostname.startsWith('127.') || hostname.startsWith('10.') || hostname.startsWith('192.168.')) return true;
  if (hostname.startsWith('169.254.') || hostname.endsWith('.local')) return true;

  const private172 = /^172\.(\d+)\./.exec(hostname);
  if (private172) {
    const block = Number(private172[1]);
    if (block >= 16 && block <= 31) return true;
  }

  if (hostname.includes(':')) {
    if (/^(?:fc|fd|fe80)/i.test(hostname)) return true;
  }

  return false;
}

function detectImageType(buffer) {
  if (buffer?.length >= 12 && buffer[0] === 0x89 && buffer[1] === 0x50) return { ext: 'png', mime: 'image/png' };
  if (buffer?.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buffer?.length >= 6 && buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) return { ext: 'gif', mime: 'image/gif' };
  if (buffer?.length >= 12 && buffer.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  if (buffer?.length >= 2 && buffer[0] === 0x42 && buffer[1] === 0x4d) return { ext: 'bmp', mime: 'image/bmp' };
  return { ext: 'png', mime: 'image/png' };
}

function readImageSize(buffer) {
  try {
    if (!Buffer.isBuffer(buffer)) return { width: 0, height: 0 };

    if (buffer.length >= 24 && buffer[0] === 0x89 && buffer[1] === 0x50) {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }

    if (buffer.length >= 10 && buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
      return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
    }

    if (buffer.length >= 26 && buffer[0] === 0x42 && buffer[1] === 0x4d) {
      return { width: Math.abs(buffer.readInt32LE(18)), height: Math.abs(buffer.readInt32LE(22)) };
    }

    if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }

        while (buffer[offset] === 0xff) offset += 1;
        const marker = buffer[offset];
        offset += 1;
        if (marker === 0xd9 || marker === 0xda) break;
        if (offset + 2 > buffer.length) break;

        const length = buffer.readUInt16BE(offset);
        if (length < 2 || offset + length > buffer.length) break;
        if (
          marker === 0xc0 || marker === 0xc1 || marker === 0xc2 || marker === 0xc3 ||
          marker === 0xc5 || marker === 0xc6 || marker === 0xc7 ||
          marker === 0xc9 || marker === 0xca || marker === 0xcb ||
          marker === 0xcd || marker === 0xce || marker === 0xcf
        ) {
          return { width: buffer.readUInt16BE(offset + 6), height: buffer.readUInt16BE(offset + 4) };
        }
        offset += length;
      }
    }
  } catch {}

  return { width: 0, height: 0 };
}

function getQQBotMarkdownImageCacheKey(buffer) {
  if (!Buffer.isBuffer(buffer)) return '';
  return crypto.createHash('sha1').update(buffer).digest('hex');
}

function getCachedQQBotMarkdownImage(cacheKey) {
  const cached = qqBotMarkdownImageCache.get(cacheKey);
  if (!cached) return null;
  if (Number(cached.expiresAt || 0) <= Date.now()) {
    qqBotMarkdownImageCache.delete(cacheKey);
    return null;
  }
  return {
    url: cached.url,
    width: cached.width,
    height: cached.height
  };
}

function setCachedQQBotMarkdownImage(cacheKey, image) {
  if (!cacheKey || !image?.url) return;
  qqBotMarkdownImageCache.set(cacheKey, {
    url: image.url,
    width: Math.floor(Number(image.width || 0)),
    height: Math.floor(Number(image.height || 0)),
    expiresAt: Date.now() + QQBOT_MARKDOWN_IMAGE_CACHE_TTL_MS
  });

  if (qqBotMarkdownImageCache.size > 200) {
    const now = Date.now();
    for (const [key, item] of qqBotMarkdownImageCache) {
      if (Number(item.expiresAt || 0) <= now) qqBotMarkdownImageCache.delete(key);
    }
  }
}

async function uploadImageToTencentCos(buffer, selfId = '') {
  const { ext, mime } = detectImageType(buffer);
  const userAgent = 'Mozilla/5.0 (Linux; Android 13; 22041216C Build/TP1A.220624.014) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.7204.179 Mobile Safari/537.36';
  const headers = {
    'User-Agent': userAgent,
    'sec-ch-ua-platform': '"Android"',
    origin: 'https://cloud.tencent.com',
    'x-requested-with': 'mark.via',
    'sec-fetch-site': 'same-site',
    'sec-fetch-mode': 'cors',
    'sec-fetch-dest': 'empty',
    referer: 'https://cloud.tencent.com/act/pro/ciExhibition?from=15775&tab=contentReview&sub=pictureReview'
  };
  const params = new URLSearchParams({
    ext,
    ciProcess: 'sensitive-content-recognition'
  });
  const keyRes = await fetchWithTimeout(`https://ci-exhibition.cloud.tencent.com/samples/createUploadKey?${params}`, {
    headers
  }, 15000);
  if (!keyRes.ok) throw new Error(`createUploadKey returned ${keyRes.status}`);

  const uploadData = await keyRes.json();
  const key = uploadData?.data?.key;
  const auth = uploadData?.data?.uploadAuthorization;
  if (!key || !auth) throw new Error('createUploadKey response missing upload credentials');

  const url = `https://ci-h5-demo-1258125638.cos.ap-chengdu.myqcloud.com/${key}`;
  const putRes = await fetchWithTimeout(url, {
    method: 'PUT',
    headers: {
      ...headers,
      Authorization: auth,
      'Content-Length': String(buffer.length),
      'Content-Type': mime
    },
    body: buffer
  }, 30000);
  if (!putRes.ok) throw new Error(`Tencent COS upload returned ${putRes.status}`);

  globalThis.Bot?.makeLog?.('warn', ['Fish-plugin QQBot panel image used Tencent COS fallback', url], selfId);
  return url;
}

async function getQQBotMarkdownImage(ctx, img) {
  if (!Buffer.isBuffer(img?.file)) return null;

  const selfId = ctx?.e?.self_id || '';
  const localSize = readImageSize(img.file);
  const cacheKey = getQQBotMarkdownImageCacheKey(img.file);
  const cachedImage = getCachedQQBotMarkdownImage(cacheKey);
  if (cachedImage?.url) {
    globalThis.Bot?.makeLog?.('debug', ['Fish-plugin QQBot panel image cache hit', cachedImage.url], selfId);
    return cachedImage;
  }
  let uploaded = null;
  let url = '';

  try {
    uploaded = await ctx?.e?.bot?.uploadImage?.(img.file, { skipHandler: true, summary: 'Fish Panel' });
    url = String(uploaded?.url || '');
  } catch (error) {
    globalThis.Bot?.makeLog?.('debug', ['Fish-plugin QQBot uploadImage failed', error.message], selfId);
  }

  if (!url) {
    try {
      url = String(await globalThis.Bot?.fileToUrl?.(img.file, { name: img.name || `fish-panel-${Date.now()}.jpg` }));
    } catch (error) {
      globalThis.Bot?.makeLog?.('debug', ['Fish-plugin panel fileToUrl failed', error.message], selfId);
    }
  }

  if (isUrlUnavailableForQQBot(url)) {
    try {
      url = await uploadImageToTencentCos(img.file, selfId);
    } catch (error) {
      globalThis.Bot?.makeLog?.('error', ['Fish-plugin QQBot panel image external upload failed', error.message], selfId);
      return null;
    }
  }

  const image = {
    url,
    width: Math.floor(Number(uploaded?.width || localSize.width || 0)),
    height: Math.floor(Number(uploaded?.height || localSize.height || 0))
  };
  setCachedQQBotMarkdownImage(cacheKey, image);
  return image;
}

async function sendPanelMessage(ctx, msg) {
  if (typeof ctx?.reply === 'function') {
    try {
      return await ctx.reply(msg);
    } catch (error) {
      return { error: [error] };
    }
  }

  const directSend = ctx?.e?.group?.sendMsg?.bind(ctx.e.group) || ctx?.e?.friend?.sendMsg?.bind(ctx.e.friend);
  if (typeof directSend === 'function') {
    try {
      return await directSend(msg);
    } catch (error) {
      return { error: [error] };
    }
  }
  try {
    return await ctx?.e?.reply?.(msg);
  } catch (error) {
    return { error: [error] };
  }
}

async function buildPanelImageMessage(ctx, img) {
  // Keep the normal image segment for all adapters, including QQBot.
  // QQBot-Plugin can send this through the same direct image path used by
  // e.runtime.render-based plugins such as earth-k-plugin. Do not convert the
  // panel to a markdown image URL here, otherwise local render output has to be
  // uploaded to an external image bed/COS before sending.
  return img;
}

export async function replyWithPanel(ctx, panel, fallbackText) {
  try {
    const renderer = await getRenderer();
    if (renderer?.screenshot) {
      const img = await tryRendererScreenshot(renderer, panel);
      if (img) {
        const imageMsg = await buildPanelImageMessage(ctx, img);
        const imageReply = await sendPanelMessage(ctx, imageMsg);
        if (!isReplyFailure(imageReply)) {
          return { ok: true, mode: 'image', response: imageReply };
        }
        if (isLikelyDeliveredTimeout(imageReply)) {
          return { ok: true, mode: 'image-timeout', response: imageReply };
        }
      }
    }
  } catch {}

  try {
    const textReply = await sendPanelMessage(ctx, fallbackText);
    if (!isReplyFailure(textReply)) {
      return { ok: true, mode: 'text', response: textReply };
    }
    return { ok: false, mode: 'text', response: textReply };
  } catch (error) {
    return { ok: false, mode: 'text', error };
  }
}

export function ensureResourceDirs() {
  ensureGeneratedDir();
  if (!fs.existsSync(BACKGROUND_DIR)) {
    fs.mkdirSync(BACKGROUND_DIR, { recursive: true });
  }
  ensureTemplateFile();
}
