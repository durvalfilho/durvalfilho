// Desenha cada card (claro e escuro) em profile/cards/ e grava o README.md.
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { loadFont } from './font.mjs';

const here = new URL('./', import.meta.url), root = new URL('../', here), out = new URL('cards/', here);
const json = async (p) => JSON.parse(await readFile(new URL(p, here), 'utf8'));
const cfg = await json('config.json'), icons = await json('assets/icons.json'), brand = await json('assets/icon-colors.json');
const fonts = { 400: loadFont(new URL('assets/JetBrainsMono-Regular.ttf', here)), 700: loadFont(new URL('assets/JetBrainsMono-Bold.ttf', here)) };

const THEMES = {
  light: {
    card: '#FBF3EC', border: '#EAD3CC', text: '#1E0B0C', sub: '#7A5E5A', accent: '#E1141A', sweep: '#FFFFFF',
    sq: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
    face: ['#F9D5CF', '#F7C6BF', '#F08A80', '#EA4C4A', '#E1141A', '#9A0B10', '#5E070B'],
    lang: ['#E1141A', '#9A0B10', '#F08A80', '#7A5E5A', '#F7B3AA', '#4A0609', '#C9A49D'],
  },
  dark: {
    card: '#140A0B', border: '#2E1A1C', text: '#FBF3EC', sub: '#A98F8B', accent: '#FF5A5E', sweep: '#FFFFFF',
    sq: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
    face: ['#5A1014', '#74131A', '#9A1218', '#E1141A', '#F5383D', '#FF5A5E', '#FF9A98'],
    lang: ['#FF5A5E', '#B3141A', '#FFB0AC', '#A98F8B', '#6E1015', '#E1141A', '#FBF3EC'],
  },
};

// ---------- utilidades ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const r2 = (n) => Math.round(n * 100) / 100;
const CW = 0.6; // largura de um caractere na JetBrains Mono
const fit = (s, size, max) => Math.min(size, r2(max / (String(s).length * CW)));
const nf = new Intl.NumberFormat('pt-BR');
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Card {
  constructor(theme, w, h, label, loop = 12) {
    Object.assign(this, { t: THEMES[theme], w, h, label, loop, body: [], css: '', used: { 400: '', 700: '' } });
  }
  add(...s) { this.body.push(...s); return this; }
  text(x, y, s, { size = 22, fill = this.t.text, bold = false, anchor, attr = '' } = {}) {
    const weight = bold ? 700 : 400;
    this.used[weight] += s;
    return `<text x="${r2(x)}" y="${r2(y)}" font-size="${size}" fill="${fill}"${bold ? ' font-weight="700"' : ''}${anchor ? ` text-anchor="${anchor}"` : ''} ${attr}>${esc(s)}</text>`;
  }
  sq(x, y, s, fill, attr = '') {
    return `<rect x="${r2(x)}" y="${r2(y)}" width="${s}" height="${s}" rx="${r2(s * 0.2)}" fill="${fill}" ${attr}/>`;
  }
  icon(key, x, y, size, color) {
    const k = r2(size / 24 * 1000) / 1000;
    const line = LINE_ICONS[key];
    const inner = icons[key] ? `<path fill="${color}" d="${icons[key]}"/>`
      : `<g fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${line ?? LINE_ICONS.default}</g>`;
    return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${k})">${inner}</g>`;
  }
  title(name, cmd = '') {
    return this.add(this.sq(36, 35, 14, this.t.accent), this.text(62, 50, name, { size: 24, bold: true }), this.text(62 + name.length * 14.4 + 18, 50, cmd, { size: 19, fill: this.t.sub }));
  }
  sample() {
    if (!SAMPLE) return this;
    const s = 'Dados de exemplo';
    return this.add(this.text(this.w - 30, 40, s, { size: 16, fill: this.t.sub, anchor: 'end' }));
  }
  toString() {
    let face = '';
    for (const w of [400, 700]) {
      if (!this.used[w]) continue;
      const chars = [...new Set(this.used[w])].sort().join('');
      face += `@font-face{font-family:JBM;font-weight:${w};src:url(data:font/woff;base64,${fonts[w](chars)}) format("woff")}`;
    }
    // O estado sem animação é sempre o card pronto; os keyframes só escondem no começo e no fim do ciclo.
    const L = `${this.loop}s infinite backwards`;
    const css = `${face}text{font-family:JBM,monospace;white-space:pre}` +
      `.p,.f,.x,.d,.s{transform-box:fill-box;transform-origin:center}` +
      `.p{animation:p ${L}}.f{animation:f ${L}}.x{animation:x ${L}}.d{animation:d ${L}}` +
      `@keyframes p{0%,97%,to{opacity:0;transform:scale(0)}2.5%{opacity:1;transform:scale(1.18)}4%,93%{opacity:1;transform:scale(1)}}` +
      `@keyframes f{0%,97%,to{opacity:0}4%,93%{opacity:1}}` +
      `@keyframes x{0%,97%,to{opacity:0;transform:scaleX(0)}4%,93%{opacity:1;transform:scaleX(1)}}` +
      `@keyframes d{0%{opacity:0;transform:translateY(-60px)}3%{opacity:1;transform:translateY(0)}4%{transform:translateY(-4px)}5%,93%{opacity:1;transform:translateY(0)}97%,to{opacity:0;transform:translateY(0)}}` +
      this.css + `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" role="img" aria-label="${esc(this.label)}">` +
      `<title>${esc(this.label)}</title><style>${css}</style>` +
      `<rect x="1" y="1" width="${this.w - 2}" height="${this.h - 2}" rx="16" fill="${this.t.card}" stroke="${this.t.border}" stroke-width="2"/>` +
      this.body.join('') + '</svg>\n';
  }
}
const lumin = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
// Cor oficial da marca; se ela some no fundo do tile, usa a cor do texto do tema.
function brandColor(item, t) {
  const hex = item.color ?? brand[item.icon];
  if (!hex) return t.accent;
  const [a, b] = [lumin(hex), lumin(t.sq[0])].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05) < (lumin(t.card) < 0.2 ? 2.2 : 1.4) ? t.text : hex;
}
const dl = (s) => `style="animation-delay:${r2(s)}s"`;

const LINE_ICONS = {
  vscode: '<path d="M8 6 2 12l6 6M16 6l6 6-6 6M14 4l-4 16"/>',
  linkedin: '<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10.5V17M7 7v.01M11.5 17v-6.500M11.500 13.500c0-4 5.500-4 5.500 0V17"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c6 6 6 14 0 20M12 2c-6 6-6 14 0 20"/>',
  email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
  trailhead: '<path d="M3 20 10 7l4 7 2-3 5 9Z"/><path d="M10 7V3l3 1-3 1"/>',
  default: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 9 3 3-3 3M13 15h4"/>',
};

// ---------- dados ----------
function sampleData() {
  const rand = rng(7), days = [], start = Date.UTC(2025, 0, 5);
  for (let i = 0; i < 365; i++) {
    const level = rand() < 0.4 ? 0 : 1 + Math.floor(rand() * 4);
    days.push({ date: new Date(start + i * 864e5).toISOString().slice(0, 10), count: level * 2, level });
  }
  return { commits: 420, pullRequests: 36, issues: 12, stars: 58, repos: 24, totalContributions: days.reduce((a, d) => a + d.count, 0),
    languages: { JavaScript: 46, TypeScript: 27, CSS: 15, HTML: 12 }, days };
}
const dataFile = new URL('data/github.json', here);
const SAMPLE = !existsSync(dataFile);
const data = SAMPLE ? sampleData() : await json('data/github.json');
const badges = existsSync(new URL('badges.json', here)) ? await json('badges.json') : {};
const BADGE_SOURCES = [['leetcode', 'LeetCode'], ['trailhead', 'Salesforce Trailhead']];
const hasBadges = BADGE_SOURCES.some(([k]) => badges[k]?.items?.length);

function streaks(days) {
  let best = { n: 0 }, run = null;
  days.forEach((d, i) => {
    if (d.count > 0) { run = run ? { from: run.from, to: i } : { from: i, to: i }; const n = run.to - run.from + 1; if (n > best.n) best = { ...run, n }; } else run = null;
  });
  // O dia de hoje ainda pode estar zerado sem quebrar a sequência.
  let end = days.length - 1;
  if (end >= 0 && days[end].count === 0) end--;
  let from = end;
  while (from >= 0 && days[from].count > 0) from--;
  return { best, now: { n: end - from, from: from + 1, to: end } };
}
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const day = (iso) => `${+iso.slice(8)} ${MONTHS[+iso.slice(5, 7) - 1]}`;

// ---------- foto ----------
const FACE = 40;
async function readFace() {
  const file = fileURLToPath(new URL(cfg.photo, root));
  if (!existsSync(file)) return null;
  const { data: px } = await sharp(file).resize(FACE, FACE, { fit: 'cover' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (i) => [px[i * 4], px[i * 4 + 1], px[i * 4 + 2], px[i * 4 + 3]];
  const cutout = [...Array(FACE * FACE).keys()].some((i) => px[i * 4 + 3] < 128);
  const corners = [at(0), at(FACE - 1)], bg = [0, 1, 2].map((c) => (corners[0][c] + corners[1][c]) / 2);
  const lum = [...Array(FACE * FACE).keys()].map((i) => {
    const [r, g, b, a] = at(i);
    const empty = cutout ? a < 128 : Math.hypot(r - bg[0], g - bg[1], b - bg[2]) < 42;
    return empty ? null : 0.299 * r + 0.587 * g + 0.114 * b;
  });
  // Equaliza os tons para o rosto usar as 7 cores, mesmo em foto escura.
  const sorted = lum.filter((v) => v !== null).sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.02)], hi = sorted[Math.floor(sorted.length * 0.98)];
  return lum.map((v) => {
    if (v === null) return null;
    const rank = sorted.findIndex((s) => s >= v) / sorted.length, lin = Math.min(1, Math.max(0, (v - lo) / (hi - lo || 1)));
    return Math.min(6, Math.floor((0.55 * rank + 0.45 * lin) * 7));
  });
}
const face = await readFace();

// ---------- fonte de pixels 5x7 ----------
const PX = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111',
  D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '11111 00100 00100 00100 00100 00100 11111',
  J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111', ' ': '00000 00000 00000 00000 00000 00000 00000',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111',
  3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '01110 10000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 01110',
};

// Vários quadrados da mesma cor viram um único <path>: arquivo menor.
const squares = (cells, size, fill, attr = '') => {
  const r = size * 0.2, s = r2(size - 2 * r);
  return `<path d="${cells.map(([x, y]) => `M${r2(x + r)} ${r2(y + r)}h${s}v${s}h-${s}z`).join('')}" fill="${fill}" stroke="${fill}" stroke-width="${r2(2 * r)}" stroke-linejoin="round" ${attr}/>`;
};

// ---------- cards ----------
const CARDS = {
  header(th) {
    const c = new Card(th, 1280, 420, `${cfg.fullName}, ${cfg.role}, ${cfg.location}`, 14), { t } = c;
    const X = 30, Y = 30, P = 9, S = 7.6;
    if (face) {
      const empty = [], groups = new Map();
      face.forEach((v, i) => {
        const col = i % FACE, row = Math.floor(i / FACE), p = [X + col * P, Y + row * P];
        if (v === null) return empty.push(p);
        const shade = t.face[th === 'dark' ? v : 6 - v], key = Math.floor((col + row) / 2);
        if (!groups.has(key)) groups.set(key, {});
        (groups.get(key)[shade] ??= []).push(p);
      });
      c.add(squares(empty, S, t.sq[0]));
      for (const [k, shades] of [...groups].sort((a, b) => a[0] - b[0]))
        c.add(`<g class="f" ${dl(k * 0.04)}>${Object.entries(shades).map(([f, cells]) => squares(cells, S, f)).join('')}</g>`);
    }
    const name = cfg.headerName.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').slice(0, 8);
    const gx = 440, gy = 40, left = 2, COLS = name.length * 6 + 3, ROWS = 9, gp = r2(Math.min(26, 806 / COLS)), gs = r2(gp * 0.84);
    const lit = new Set();
    [...name].forEach((ch, n) => (PX[ch] ?? PX[' ']).split(' ').forEach((row, y) => [...row].forEach((b, x) => b === '1' && lit.add(`${left + n * 6 + x},${y + 1}`))));
    const rand = rng(42), base = [], noise = [[], [], [], []], cells = [];
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
      const p = [gx + x * gp, gy + y * gp];
      base.push(p);
      const v = rand(); if (v > 0.45) noise[Math.min(3, Math.floor((v - 0.45) / 0.15))].push(p);
      if (lit.has(`${x},${y}`)) cells.push([x, ...p]);
    }
    c.css += `.n{opacity:0;animation:n 14s infinite}@keyframes n{0%{opacity:0}2%,9%{opacity:1}20%,97%{opacity:0}to{opacity:0}}` +
      `.w{opacity:0;animation:w 14s infinite}@keyframes w{0%,26%{opacity:0;transform:translateX(0)}27%{opacity:.75}40%{opacity:.75;transform:translateX(1000px)}41%,60%{opacity:0;transform:translateX(0)}61%{opacity:.75}74%{opacity:.75;transform:translateX(1000px)}75%,to{opacity:0;transform:translateX(1000px)}}`;
    c.add(squares(base, gs, t.sq[0]));
    noise.forEach((n, i) => c.add(squares(n, gs, t.sq[i + 1], `class="n" ${dl(i * 0.1)}`)));
    const nameFill = th === 'dark' ? t.sq[4] : t.sq[3];
    for (const [x, px, py] of cells) c.add(c.sq(px, py, gs, nameFill, `class="p" ${dl(1.1 + (x - left) * 0.035)}`));
    c.add(`<defs><linearGradient id="g"><stop offset="0" stop-color="${t.sweep}" stop-opacity="0"/><stop offset=".5" stop-color="${t.sweep}"/><stop offset="1" stop-color="${t.sweep}" stop-opacity="0"/></linearGradient>` +
      `<clipPath id="k"><path d="${cells.map(([, x, y]) => `M${x} ${y}h${gs}v${gs}h-${gs}z`).join('')}"/></clipPath></defs>` +
      `<g clip-path="url(#k)"><rect class="w" x="${gx - 170}" y="${gy}" width="150" height="${ROWS * gp}" fill="url(#g)"/></g>`);
    const W = 1246 - gx, base2 = gy + ROWS * gp;
    c.add(c.text(gx, base2 + 64, cfg.role, { size: fit(cfg.role, 34, W), bold: true }));
    c.add(c.sq(gx, base2 + 94, 14, t.accent), c.text(gx + 26, base2 + 109, cfg.location, { size: 24, fill: t.sub }));
    return c;
  },

  about(th) {
    const n = cfg.about.length, RP = 54, c = new Card(th, 1280, 92 + n * RP + 8, `Sobre: ${cfg.about.map((a) => `${a.message} (${a.date})`).join('; ')}`), { t } = c;
    c.title('sobre', 'git log --graph');
    const y0 = 112;
    // Linha do tempo: um trecho entre cada commit, desenhado de cima para baixo.
    c.css += `.l{transform-box:fill-box;transform-origin:top;animation:l ${c.loop}s infinite backwards}@keyframes l{0%{opacity:0;transform:scaleY(0)}1%{opacity:1}5%,93%{opacity:1;transform:scaleY(1)}97%,to{opacity:0;transform:scaleY(1)}}`;
    cfg.about.forEach((a, i) => {
      const y = y0 + i * RP, at = 0.2 + i * 0.4, head = i === 0;
      if (i < n - 1) c.add(`<rect class="l" ${dl(at + 0.1)} x="45" y="${y + 9}" width="3" height="${RP - 18}" fill="${t.accent}"/>`);
      c.add(head ? `<rect class="p" ${dl(at)} x="39.500" y="${y - 7}" width="14" height="14" rx="3" fill="${t.card}" stroke="${t.accent}" stroke-width="3"/>` : c.sq(38, y - 8.5, 17, t.accent, `class="p" ${dl(at)}`));
      const hash = createHash('sha1').update(a.message + a.date).digest('hex').slice(0, 7), S = 22, w = S * CW;
      let x = 80, g = c.text(x, y + 8, hash, { size: S, fill: t.sub }); x += 8 * w;
      if (head) { g += c.text(x, y + 8, '(HEAD → main)', { size: S, fill: t.accent, bold: true }); x += 14 * w; }
      g += c.text(x, y + 8, a.message, { size: fit(a.message, S, 1244 - a.date.length * w - 24 - x), bold: true });
      g += c.text(1244, y + 8, a.date, { size: 20, fill: t.sub, anchor: 'end' });
      c.add(`<g class="f" ${dl(at + 0.1)}>${g}</g>`);
    });
    return c;
  },

  stack(th) {
    const list = cfg.stack.slice(0, 16), rows = Math.ceil(list.length / 8), S = 142, G = 12;
    const c = new Card(th, 1280, 80 + rows * (S + G) + 18, `Stack: ${list.map((s) => s.name).join(', ')}`), { t } = c;
    c.title('stack', `ls ~/stack | wc -l  ${list.length}`);
    list.forEach((s, i) => {
      const x = 30 + (i % 8) * (S + G), y = 80 + Math.floor(i / 8) * (S + G);
      c.add(`<g class="x" ${dl(0.2 + i * 0.12)}><rect x="${x}" y="${y}" width="${S}" height="${S}" rx="14" fill="${t.sq[0]}"/>${c.icon(s.icon, x + S / 2 - 29, y + 24, 58, brandColor(s, t))}` +
        c.text(x + S / 2, y + 118, s.name, { size: fit(s.name, 21, S - 12), anchor: 'middle' }) + '</g>');
    });
    return c;
  },

  badges(th) {
    const S = 113, G = 10, PER = 10, ROWS = 50, src = BADGE_SOURCES.filter(([k]) => badges[k]?.items?.length);
    const total = src.reduce((a, [k]) => a + badges[k].total, 0);
    const height = src.reduce((h, [k]) => h + 34 + Math.min(ROWS, Math.ceil(Math.min(badges[k].items.length, PER * ROWS) / PER)) * (S + G) + 10, 80) + 8;
    const c = new Card(th, 1280, height, `Emblemas: ${src.map(([k, name]) => `${name} ${badges[k].total}`).join(', ')}`), { t } = c;
    c.title('emblemas', `ls ~/emblemas | wc -l ${total}`);
    let y = 80, n = 0;
    for (const [k, name] of src) {
      const s = badges[k], extra = s.total - Math.min(s.items.length, PER * ROWS) + (s.items.length > PER * ROWS ? 1 : 0);
      const info = `${s.total} ${s.total === 1 ? 'emblema' : 'emblemas'}${s.rank ? ` · ${s.rank}` : ''}`;
      c.add(c.sq(30, y + 6, 12, t.accent), c.text(52, y + 18, name, { size: 21, bold: true }), c.text(52 + name.length * 12.6 + 16, y + 18, info, { size: 18, fill: t.sub }));
      y += 34;
      const shown = s.items.slice(0, extra > 0 ? PER * ROWS - 1 : PER * ROWS);
      shown.forEach((b, i) => {
        const x = 30 + (i % PER) * (S + G), yy = y + Math.floor(i / PER) * (S + G);
        c.add(`<g class="p" ${dl(0.2 + n++ * 0.06)}><rect x="${x}" y="${yy}" width="${S}" height="${S}" rx="14" fill="${t.sq[0]}"/>` +
          `<image href="${b.img}" x="${x + 10}" y="${yy + 10}" width="${S - 20}" height="${S - 20}"><title>${esc(b.name)}</title></image></g>`);
      });
      if (extra > 0) {
        const i = shown.length, x = 30 + (i % PER) * (S + G), yy = y + Math.floor(i / PER) * (S + G);
        c.add(`<g class="p" ${dl(0.2 + n++ * 0.06)}><rect x="${x}" y="${yy}" width="${S}" height="${S}" rx="14" fill="${t.sq[0]}"/>` +
          c.text(x + S / 2, yy + S / 2 + 9, `+${extra}`, { size: 26, bold: true, fill: t.accent, anchor: 'middle' }) + '</g>');
      }
      y += Math.ceil((shown.length + (extra > 0 ? 1 : 0)) / PER) * (S + G) + 10;
    }
    return c;
  },

  stats(th) {
    const items = [['commits', data.commits], ['PRs', data.pullRequests], ['issues', data.issues], ['estrelas', data.stars], ['repos', data.repos]];
    const c = new Card(th, 630, 420, `Estatísticas: ${items.map(([k, v]) => `${v} ${k}`).join(', ')}${SAMPLE ? ' (dados de exemplo)' : ''}`), { t } = c;
    c.add(c.text(30, 44, 'estatísticas', { size: 24, bold: true })).sample();
    const floor = 352, W = 76, H = 20, P = 24, step = 118;
    items.forEach(([k, v], i) => {
      const x = 41 + i * step, n = v ? Math.min(10, 1 + Math.round(Math.log10(v) * 2.6)) : 0;
      if (!n) c.add(`<rect x="${x + 1}" y="${floor - H + 1}" width="${W - 2}" height="${H - 2}" rx="5" fill="none" stroke="${t.border}" stroke-width="2"/>`);
      for (let b = 0; b < n; b++) c.add(`<rect class="d" ${dl(0.2 + i * 0.22 + b * 0.12)} x="${x}" y="${floor - H - b * P}" width="${W}" height="${H}" rx="5" fill="${t.sq[Math.min(4, 2 + Math.floor((b / n) * 3))]}"/>`);
      c.add(`<g class="f" ${dl(0.4 + i * 0.22 + n * 0.12)}>${c.text(x + W / 2, floor - Math.max(1, n) * P - 10, nf.format(v), { size: fit(nf.format(v), 30, 110), bold: true, anchor: 'middle' })}</g>`);
      c.add(c.text(x + W / 2, 388, k, { size: 20, fill: t.sub, anchor: 'middle' }));
    });
    return c;
  },

  languages(th) {
    let list = Object.entries(data.languages).sort((a, b) => b[1] - a[1]);
    if (list.length > 7) list = [...list.slice(0, 6), ['Outras', list.slice(6).reduce((a, l) => a + l[1], 0)]];
    const sum = list.reduce((a, l) => a + l[1], 0) || 1;
    const rows = list.map(([name, v]) => ({ name, n: Math.floor((v / sum) * 100), rest: ((v / sum) * 100) % 1 }));
    let missing = rows.length ? 100 - rows.reduce((a, r) => a + r.n, 0) : 0;
    for (const r of [...rows].sort((a, b) => b.rest - a.rest)) if (missing-- > 0) r.n++;
    const c = new Card(th, 630, 420, `Linguagens: ${rows.map((r) => `${r.name} ${r.n}%`).join(', ') || 'sem dados'}${SAMPLE ? ' (dados de exemplo)' : ''}`), { t } = c;
    c.add(c.text(30, 44, 'linguagens', { size: 24, bold: true })).sample();
    const fills = rows.flatMap((r, i) => Array(r.n).fill(t.lang[i]));
    for (let i = 0; i < 100; i++) {
      const x = 30 + (i % 10) * 32, y = 76 + Math.floor(i / 10) * 32;
      c.add(c.sq(x, y, 27, t.sq[0]));
      if (fills[i]) c.add(c.sq(x, y, 27, fills[i], `class="p" ${dl(0.2 + i * 0.022)}`));
    }
    rows.forEach((r, i) => {
      const y = 96 + i * 44;
      c.add(`<g class="f" ${dl(0.3 + i * 0.25)}>${c.sq(376, y - 15, 18, t.lang[i])}${c.text(406, y, r.name, { size: fit(r.name, 21, 130) })}${c.text(600, y, r.n ? `${r.n}%` : '<1%', { size: 21, fill: t.sub, anchor: 'end' })}</g>`);
    });
    return c;
  },

  streak(th) {
    const { best, now } = streaks(data.days), D = data.days, dias = (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`;
    const span = (s) => (s.n ? (s.n === 1 ? day(D[s.from].date) : `${day(D[s.from].date)} a ${day(D[s.to].date)}`) : 'nenhum dia em sequência');
    const c = new Card(th, 1280, 330, `${data.totalContributions} contribuições no último ano, sequência atual de ${dias(now.n)}, maior sequência de ${dias(best.n)}${SAMPLE ? ' (dados de exemplo)' : ''}`, 13), { t } = c;
    c.add(c.text(36, 52, 'um ano de contribuições', { size: 24, bold: true })).sample();
    const P = 16.4, S = 13.4, X = 36, Y = 118, off = new Date(`${D[0].date}T00:00:00Z`).getUTCDay();
    const pos = (i) => [X + Math.floor((i + off) / 7) * P, Y + ((i + off) % 7) * P];
    const cols = new Map();
    let month = '', lastX = -99;
    D.forEach((d, i) => {
      const col = Math.floor((i + off) / 7);
      if (!cols.has(col)) cols.set(col, {});
      (cols.get(col)[d.level] ??= []).push(pos(i));
      const m = d.date.slice(5, 7);
      if (m !== month) { month = m; const x = pos(i)[0]; if (+d.date.slice(8) <= 7 && x - lastX > 44 && x < X + 51 * P) { c.add(c.text(x, Y - 14, MONTHS[+m - 1], { size: 18, fill: t.sub })); lastX = x; } }
    });
    for (const [col, lv] of cols) {
      c.add(squares(Object.values(lv).flat(), S, t.sq[0]));
      const on = Object.entries(lv).filter(([l]) => l !== '0');
      if (on.length) c.add(`<g class="f" ${dl(0.1 + col * 0.03)}>${on.map(([l, p]) => squares(p, S, t.sq[l])).join('')}</g>`);
    }
    if (best.n) {
      const gap = Math.min(0.35, 2.5 / best.n);
      for (let i = best.from, k = 0; i <= best.to; i++, k++) {
        const [x, y] = pos(i);
        c.add(`<rect class="p" ${dl(2 + k * gap)} x="${r2(x - 1.5)}" y="${r2(y - 1.5)}" width="${S + 3}" height="${S + 3}" rx="4" fill="${t.accent}" stroke="${t.text}" stroke-width="2"/>`);
      }
    }
    const ly = Y + 7 * P + 34;
    c.add(c.text(X, ly, 'menos', { size: 18, fill: t.sub }));
    t.sq.forEach((f, i) => c.add(c.sq(X + 66 + i * 19, ly - 13, 15, f)));
    c.add(c.text(X + 168, ly, 'mais', { size: 18, fill: t.sub }));
    c.add(`<rect x="${X + 262}" y="${ly - 13}" width="15" height="15" rx="4" fill="${t.accent}" stroke="${t.text}" stroke-width="2"/>`, c.text(X + 286, ly, 'maior sequência', { size: 18, fill: t.sub }));
    const last = D[D.length - 1].date, range = `${day(D[0].date)} ${D[0].date.slice(0, 4)} a ${day(last)} ${last.slice(0, 4)}`;
    [[nf.format(data.totalContributions), 'contribuições', range], [dias(now.n), 'sequência atual', span(now)], [dias(best.n), 'maior sequência', span(best)]].forEach(([v, k, d], i) => {
      const y = 88 + i * 86;
      c.add(c.sq(944, y - 26, 10, t.sq[4 - i]), c.sq(944, y - 12, 10, t.sq[4 - i]), c.sq(944, y + 2, 10, t.sq[4 - i]), c.sq(944, y + 16, 10, t.sq[4 - i]));
      c.add(`<g class="f" ${dl(0.4 + i * 0.5)}>${c.text(972, y, v, { size: 32, bold: true })}${c.text(972 + v.length * 19.2 + 14, y, k, { size: fit(k, 20, 1256 - 986 - v.length * 19.2), fill: t.text })}${c.text(972, y + 27, d, { size: fit(d, 19, 280), fill: t.sub })}</g>`);
    });
    return c;
  },

  projects(th) {
    return new Card(th, 1280, 84, 'Projetos').title('projetos', `ls ~/projetos | wc -l  ${cfg.projects.length}`);
  },

  footer(th) {
    const c = new Card(th, 1280, 170, 'git push origin main: Everything up-to-date'), { t } = c, N = 60;
    c.add(c.text(36, 50, '$', { size: 24, fill: t.accent, bold: true }), c.text(64, 50, 'git push origin main', { size: 24, bold: true }));
    for (let i = 0; i < N; i++) {
      c.add(c.sq(36 + i * 20.2, 74, 16, t.sq[0]));
      c.add(c.sq(36 + i * 20.2, 74, 16, t.sq[Math.min(4, 1 + Math.floor((i / N) * 4))], `class="p" ${dl(0.3 + i * 0.035)}`));
    }
    c.add(`<g class="f" ${dl(2.6)}>${c.text(36, 134, 'Everything up-to-date', { size: 24, fill: t.sub })}</g>`);
    return c;
  },
};

cfg.projects.forEach((p, i) => {
  CARDS[`project-${i + 1}`] = (th) => {
    const c = new Card(th, p.wide ? 1280 : 630, 190, `${p.name}: ${p.description}`), { t } = c, d = i * 0.2;
    c.add(c.sq(30, 34, 18, t.accent, `class="p" ${dl(0.2 + d)}`), c.text(62, 52, p.name, { size: 28, bold: true }));
    c.add(`<g class="f" ${dl(0.4 + d)}>${c.text(30, 98, p.description, { size: fit(p.description, 22, p.wide ? 1000 : 570), fill: t.sub })}</g>`);
    let x = 30;
    c.add(c.sq(x, 139, 15, t.sq[3], `class="p" ${dl(0.6 + d)}`), c.text(x + 25, 153, p.language, { size: 20 })); x += 25 + p.language.length * 12 + 22;
    p.tags.forEach((tag, k) => {
      const w = tag.length * 12 + 24;
      c.add(`<g class="x" ${dl(0.7 + d + k * 0.15)}><rect x="${x}" y="130" width="${w}" height="34" rx="7" fill="${t.sq[0]}"/>${c.text(x + w / 2, 153, tag, { size: 20, anchor: 'middle' })}</g>`);
      x += w + 10;
    });
    // Projeto em destaque: barras em quadrados, só decorativas.
    if (p.wide) [2, 3, 2, 4, 3, 5].forEach((h, k) => {
      for (let j = 0; j < 5; j++) c.add(c.sq(1094 + k * 26, 136 - j * 26, 20, t.sq[0]));
      for (let j = 0; j < h; j++) c.add(c.sq(1094 + k * 26, 136 - j * 26, 20, t.sq[Math.min(4, j + 1)], `class="p" ${dl(0.4 + k * 0.12 + j * 0.08)}`));
    });
    return c;
  };
});
cfg.links.slice(0, 5).forEach((l, i) => {
  CARDS[`link-${i + 1}`] = (th) => {
    const c = new Card(th, 300, 84, l.name), { t } = c, size = fit(l.name, 26, 190), w = 34 + 14 + l.name.length * size * CW, x = (300 - w) / 2;
    c.add(`<g class="p" ${dl(0.2 + i * 0.25)}>${c.icon(l.icon, x, 25, 34, t.accent)}</g>`, c.text(x + 48, 51, l.name, { size, bold: true }));
    return c;
  };
});

// ---------- grava ----------
await mkdir(out, { recursive: true });
for (const f of await readdir(out)) if (f.endsWith('.svg')) await rm(new URL(f, out));
const labels = {};
// Cards da página. Também existem: stats, languages, streak e footer.
const SHOW = ['header', 'about', 'stack', 'projects'];
const active = Object.entries(CARDS).filter(([name]) => SHOW.includes(name) || /^(link|project)-/.test(name) || (name === 'badges' && hasBadges));
for (const [name, draw] of active) for (const th of ['light', 'dark']) {
  const card = draw(th);
  labels[name] = card.label;
  await writeFile(new URL(`${name}-${th}.svg`, out), card.toString());
}

const pic = (name, width, href) => {
  const p = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" width="${width}" alt="${esc(labels[name])}"></picture>`;
  return href ? `<a href="${esc(href)}">${p}</a>` : p;
};
const block = (...items) => `<p align="center">\n${items.map((s) => `  ${s}`).join('\n')}\n</p>\n`;
const proj = cfg.projects.map((p, i) => [p.wide, pic(`project-${i + 1}`, p.wide ? '100%' : '49%', p.url)]);
const rows = [];
for (const [wide, html] of proj) {
  const last = rows.at(-1);
  if (!wide && last && !last.wide && last.items.length < 2) last.items.push(html);
  else rows.push({ wide, items: [html] });
}
await writeFile(new URL('README.md', root), [
  '<!-- Gerado por profile/render.mjs. Edite só profile/config.json. -->\n',
  ...SHOW.map((n) => block(pic(n, '100%'))),
  ...rows.map((r) => block(...r.items)),
  block(...cfg.links.slice(0, 5).map((l, i) => pic(`link-${i + 1}`, `${Math.floor(94 / Math.min(cfg.links.length, 5))}%`, l.url))),
  // Emblemas no fim da página, abaixo dos links.
  ...(hasBadges ? [block(pic('badges', '100%'))] : []),
].join('\n'));
console.log(`${active.length * 2} cards gravados${SAMPLE ? ' com dados de exemplo' : ''}.`);
