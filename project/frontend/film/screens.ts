import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';
import layouts from './keys.json';

type Pen = CanvasRenderingContext2D;
type Img = CanvasImageSource & { width: number; height: number };
const img = (t: Texture) => t.image as Img;
const SANS = '"Instrument Sans Variable", "Helvetica Neue", Arial, sans-serif';

function canvas(w: number, h: number): [HTMLCanvasElement, Pen] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}
const finish = (c: HTMLCanvasElement, flipY = false) => {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 16;
  t.flipY = flipY;
  return t;
};

/** Fills a box with a picture, cropping from the top left. */
function cover(
  x: Pen,
  i: Img,
  a: number,
  b: number,
  w: number,
  h: number,
  at = 0.5,
) {
  const s = Math.max(w / i.width, h / i.height);
  const sw = w / s;
  x.drawImage(i, (i.width - sw) * at, 0, sw, h / s, a, b, w, h);
}

function wallpaper(x: Pen, w: number, h: number, dark: boolean) {
  const g = x.createLinearGradient(0, 0, w, h);
  (dark
    ? ['#0a0910', '#1d1730', '#5a3565', '#d3718a']
    : ['#f4e6ea', '#d5c9ee', '#b4bdf0', '#fbf3ee']
  ).forEach((c, i) => g.addColorStop(i / 3, c));
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  // broad folded ribbons of light
  for (let k = 0; k < 9; k++) {
    const y = h * (0.22 + k * 0.085);
    const f = x.createLinearGradient(0, y - h * 0.25, w, y + h * 0.35);
    const a = dark ? 0.16 : 0.3;
    f.addColorStop(0, `rgba(${dark ? '150,110,200' : '255,255,255'},0)`);
    f.addColorStop(0.45, `rgba(${dark ? '235,150,170' : '255,255,255'},${a})`);
    f.addColorStop(
      1,
      `rgba(${dark ? '255,205,190' : '255,240,235'},${a * 0.8})`,
    );
    x.fillStyle = f;
    x.beginPath();
    x.moveTo(0, y + h * 0.3);
    x.bezierCurveTo(
      w * 0.28,
      y - h * 0.34 + k * 14,
      w * 0.6,
      y + h * 0.5,
      w,
      y - h * 0.2,
    );
    x.lineTo(w, y - h * 0.08);
    x.bezierCurveTo(
      w * 0.62,
      y + h * 0.68,
      w * 0.3,
      y - h * 0.1,
      0,
      y + h * 0.46,
    );
    x.fill();
  }
}

function windowOf(x: Pen, i: Img, a: number, b: number, w: number, h: number) {
  x.save();
  x.shadowColor = 'rgba(0,8,24,.55)';
  x.shadowBlur = 70;
  x.shadowOffsetY = 30;
  x.fillStyle = '#121a27';
  x.beginPath();
  x.roundRect(a, b, w, h, 20);
  x.fill();
  x.restore();
  x.save();
  x.beginPath();
  x.roundRect(a, b, w, h, 20);
  x.clip();
  cover(x, i, a, b + 38, w, h - 38, 0);
  x.fillStyle = '#1a2331';
  x.fillRect(a, b, w, 38);
  ['#8391a5', '#8391a5', '#8391a5'].forEach((c, k) => {
    x.fillStyle = c;
    x.beginPath();
    x.arc(a + 26 + k * 22, b + 19, 6.5, 0, 7);
    x.fill();
  });
  x.restore();
  x.strokeStyle = 'rgba(200,225,255,.22)';
  x.lineWidth = 1.5;
  x.beginPath();
  x.roundRect(a, b, w, h, 20);
  x.stroke();
}

function menuBar(x: Pen, w: number, items: string[], s: number) {
  x.fillStyle = 'rgba(4,14,32,.38)';
  x.fillRect(0, 0, w, 34 * s);
  x.fillStyle = '#fff';
  let at = 24 * s;
  items.forEach((t, i) => {
    x.font = `${i ? 480 : 660} ${17 * s}px ${SANS}`;
    x.fillText(t, at, 23 * s);
    at += x.measureText(t).width + 24 * s;
  });
  x.textAlign = 'right';
  x.font = `520 ${17 * s}px ${SANS}`;
  x.fillText('Mon 9:41', w - 24 * s, 23 * s);
  x.textAlign = 'left';
}

/** Where each window sits on the 2560 x 1440 desktop. */
export const WINDOWS = [
  { x: 660, y: 520, w: 1560, h: 760 },
  { x: 110, y: 120, w: 1330, h: 680 },
  { x: 1560, y: 104, w: 880, h: 590 },
] as const;

/** One of those windows as its own picture, for when it leaves the screen. */
export function windowPicture(shot: Texture, w: number, h: number, scale = 1) {
  const [c, x] = canvas(w * scale, h * scale);
  x.scale(scale, scale);
  windowOf(x, img(shot), 0, 0, w, h);
  return finish(c, true);
}

/** The big display: his real product screens, open on one desktop. */
export function displayScreen(shots: Texture[], dark: boolean) {
  const [c, x] = canvas(2560, 1440);
  wallpaper(x, 2560, 1440, dark);
  // the one in front is drawn last
  [1, 2, 0].forEach((k) => {
    const o = WINDOWS[k]!;
    if (shots[k]) windowOf(x, img(shots[k]), o.x, o.y, o.w, o.h);
  });
  menuBar(x, 2560, ['Projects', 'File', 'Edit', 'View', 'Window'], 1.15);
  // dock of plain glass tiles
  const n = 9;
  const s = 74;
  const w = n * (s + 14) + 22;
  x.fillStyle = 'rgba(225,240,255,.24)';
  x.beginPath();
  x.roundRect(1280 - w / 2, 1318, w, 102, 28);
  x.fill();
  [
    '#2f6df0',
    '#34b47c',
    '#1b1b22',
    '#f6f6f8',
    '#f0772f',
    '#7658f5',
    '#ff6f9c',
    '#e9c46a',
    '#149e90',
  ].forEach((f, i) => {
    const a = 1280 - w / 2 + 18 + i * (s + 14);
    const g = x.createLinearGradient(0, 1332, 0, 1332 + s);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.02, f);
    g.addColorStop(1, f);
    x.fillStyle = g;
    x.beginPath();
    x.roundRect(a, 1332, s, s, 18);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.55)';
    x.beginPath();
    if (i % 3 === 0) x.arc(a + s / 2, 1332 + s / 2, 15, 0, 7);
    else if (i % 3 === 1) x.roundRect(a + 22, 1332 + 22, 30, 30, 8);
    else x.roundRect(a + 18, 1332 + 32, 38, 11, 6);
    x.fill();
  });
  return finish(c);
}

const CODE = [
  ['k', '// The model picks the place. Code finds the way.'],
  ['', ''],
  ['p', 'export function route(from, to, blocked) {'],
  ['', '  const cost = new Map(onScreen(from))'],
  ['', '  const seen = new Set()'],
  ['', ''],
  ['p', '  while (true) {'],
  ['', '    const here = cheapest(cost, seen)'],
  ['p', '    if (!here || here === to) break'],
  ['', '    seen.add(here)'],
  ['', ''],
  ['p', '    for (const next of doors(here)) {'],
  ['g', '      if (blocked.has(next)) continue'],
  ['', '      relax(cost, here, next)'],
  ['', '    }'],
  ['', '  }'],
  ['p', '  return path(cost, to)'],
  ['', '}'],
];

/** The laptop: a small editor with a simplified piece of EigenDots. */
export function codeScreen(dark: boolean) {
  const [c, x] = canvas(1848, 1200);
  wallpaper(x, 1848, 1200, dark);
  menuBar(x, 1848, ['Editor', 'File', 'Edit', 'Run'], 1.2);
  x.save();
  x.beginPath();
  x.roundRect(70, 92, 1708, 1060, 22);
  x.clip();
  x.fillStyle = '#101116';
  x.fillRect(70, 92, 1708, 1060);
  x.fillStyle = '#16171e';
  x.fillRect(70, 92, 270, 1060);
  x.fillStyle = '#1d1e27';
  x.fillRect(70, 92, 1708, 52);
  [0, 1, 2].forEach((k) => {
    x.fillStyle = '#8391a5';
    x.beginPath();
    x.arc(100 + k * 24, 118, 7, 0, 7);
    x.fill();
  });
  x.font = `500 24px ${SANS}`;
  [
    'route.ts',
    'map.ts',
    'pilot.tsx',
    'agents.ts',
    'inbox.ts',
    'doors.ts',
  ].forEach((f, i) => {
    x.fillStyle = i ? '#9a9baa' : '#ffffff';
    x.fillText(f, 104, 200 + i * 48);
  });
  x.font = '500 28px ui-monospace, Menlo, Consolas, monospace';
  const color: Record<string, string> = {
    k: '#7d7e8c',
    p: '#c3b2ff',
    g: '#ff8fb2',
    '': '#e8e8ee',
  };
  CODE.forEach(([kind, text], i) => {
    x.fillStyle = '#4c4d59';
    x.fillText(String(i + 1).padStart(2, ' '), 368, 204 + i * 51);
    x.fillStyle = color[kind!]!;
    x.fillText(text!, 436, 204 + i * 51);
  });
  x.restore();
  return finish(c);
}

/** One picture filling a phone or a tablet. */
export function appScreen(t: Texture, w: number, h: number, bar?: boolean) {
  const [c, x] = canvas(w, h);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, w, h);
  cover(x, img(t), 0, 0, w, h, 0.5);
  if (bar) {
    x.fillStyle = 'rgba(10,20,35,.75)';
    x.beginPath();
    x.roundRect(w * 0.33, h - 20, w * 0.34, 7, 4);
    x.fill();
  }
  return finish(c);
}

/** The phone at 3 am: only the time. */
export function lockScreen(w: number, h: number) {
  const [c, x] = canvas(w, h);
  const g = x.createLinearGradient(0, 0, w * 0.4, h);
  g.addColorStop(0, '#0a0910');
  g.addColorStop(0.6, '#352544');
  g.addColorStop(1, '#b4607c');
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffffff';
  x.textAlign = 'center';
  x.font = `500 ${w * 0.068}px ${SANS}`;
  x.fillText('Tuesday', w / 2, h * 0.17);
  x.font = `560 ${w * 0.35}px ${SANS}`;
  x.fillText('3:00', w / 2, h * 0.31);
  x.globalAlpha = 0.7;
  x.font = `500 ${w * 0.06}px ${SANS}`;
  x.fillText('No new alerts', w / 2, h * 0.86);
  x.globalAlpha = 1;
  x.fillRect(w * 0.33, h - 22, w * 0.34, 8);
  return finish(c);
}

/** Lines of text broken to fit a width. */
function wrap(x: Pen, text: string, w: number) {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (x.measureText(next).width > w && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  return [...out, line];
}

export const CHAT = [
  { who: 'Customer', text: 'Can you move my booking to Friday?' },
  { who: 'AI', text: 'Yes, Friday at 4 is free. I moved it for you.' },
  { who: 'Customer', text: 'And a special price for twelve people?' },
  { who: 'To a person', text: 'Sara from sales has the whole chat now.' },
] as const;

/** The same conversation on the phone. */
export function chatScreen(w: number, h: number) {
  const [c, x] = canvas(w, h);
  x.fillStyle = '#f0f0f3';
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, w, h * 0.13);
  x.fillStyle = '#15151b';
  x.textAlign = 'center';
  x.font = `640 ${w * 0.066}px ${SANS}`;
  x.fillText('Assistant', w / 2, h * 0.092);
  x.textAlign = 'left';
  let y = h * 0.17;
  CHAT.forEach((m) => {
    const mine = m.who === 'Customer';
    x.font = `480 ${w * 0.058}px ${SANS}`;
    const lines = wrap(x, m.text, w * 0.6);
    const bh = lines.length * w * 0.08 + w * 0.09;
    const bx = mine ? w * 0.06 : w * 0.24;
    x.fillStyle = mine ? '#ffffff' : m.who === 'AI' ? '#2358e8' : '#ff5f92';
    x.beginPath();
    x.roundRect(bx, y, w * 0.7, bh, w * 0.055);
    x.fill();
    x.fillStyle = mine ? '#15151b' : '#ffffff';
    lines.forEach((l, i) =>
      x.fillText(l, bx + w * 0.05, y + w * 0.1 + i * w * 0.08),
    );
    y += bh + w * 0.05;
  });
  x.fillStyle = '#ffffff';
  x.beginPath();
  x.roundRect(w * 0.05, h * 0.9, w * 0.9, h * 0.055, h * 0.03);
  x.fill();
  return finish(c);
}

/** One message as a card that can leave the phone. */
export function messageCard(who: string, text: string) {
  const [c, x] = canvas(1000, 360);
  const ai = who === 'AI';
  const rose = who === 'To a person';
  x.fillStyle = ai ? '#2358e8' : rose ? '#f2467e' : '#ffffff';
  x.fillRect(0, 0, 1000, 360);
  x.fillStyle = ai || rose ? '#ffffff' : '#15151b';
  x.globalAlpha = 0.8;
  x.font = `600 42px ${SANS}`;
  x.fillText(who, 60, 92);
  x.globalAlpha = 1;
  x.font = `560 62px ${SANS}`;
  wrap(x, text, 880).forEach((l, i) => x.fillText(l, 60, 186 + i * 78));
  return finish(c, true);
}

/** Printed keycaps. The same layout file places the keys in Blender. */
export function keycaps(
  kind: 'laptop' | 'keyboard',
  face: string,
  ink: string,
) {
  const W = 2048;
  const H = Math.round(W * (kind === 'laptop' ? 1.11 / 2.7 : 1.07 / 2.71));
  const [c, x] = canvas(W, H);
  x.fillStyle = face;
  x.fillRect(0, 0, W, H);
  x.fillStyle = ink;
  x.textBaseline = 'middle';
  for (const [label, u, v, w, h] of layouts[kind] as [
    string,
    number,
    number,
    number,
    number,
  ][]) {
    if (!label) continue;
    const word = label.length > 1;
    const cx = u * W;
    const cy = v * H;
    if (/^F\d/.test(label)) {
      x.textAlign = 'center';
      x.font = `500 24px ${SANS}`;
      x.fillText(label, cx, cy + 8);
    } else if (word) {
      const left = u < 0.5;
      x.font = `500 24px ${SANS}`;
      x.textAlign = left ? 'left' : 'right';
      x.fillText(
        label,
        cx + (left ? -1 : 1) * ((w * W) / 2 - 14),
        cy + h * H * 0.24,
      );
    } else {
      x.textAlign = 'center';
      x.font = `500 ${'◀▲▼▶'.includes(label) ? 20 : 44}px ${SANS}`;
      x.fillText(label, cx, cy + 2);
    }
  }
  return finish(c);
}

/** Rows of tiny holes, for the speakers beside the keys. */
export function grille() {
  const [c, x] = canvas(128, 1024);
  x.clearRect(0, 0, 128, 1024);
  x.fillStyle = '#07080a';
  for (let r = 0; r < 100; r++)
    for (let k = 0; k < 11; k++) {
      x.beginPath();
      x.arc(9 + k * 11 + (r % 2) * 5.5, 8 + r * 10.2, 3.1, 0, 7);
      x.fill();
    }
  return finish(c);
}

/** Oiled wood: long wandering grain with fine pores. */
export function wood() {
  const [c, x] = canvas(2048, 1024);
  let seed = 11;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#a07a5a';
  x.fillRect(0, 0, 2048, 1024);
  // planks, each a slightly different piece of the tree
  const planks = 6;
  for (let p = 0; p < planks; p++) {
    const y0 = (p * 1024) / planks;
    const ph = 1024 / planks;
    x.save();
    x.beginPath();
    x.rect(0, y0, 2048, ph);
    x.clip();
    const l = 46 + next() * 9;
    x.fillStyle = `hsl(${24 + next() * 6} ${28 + next() * 8}% ${l}%)`;
    x.fillRect(0, y0, 2048, ph);
    const cx = next() * 2048;
    const cy = y0 + ph * (0.2 + next() * 0.6);
    for (let i = 0; i < 110; i++) {
      const off = (i - 55) * 2.6 + next() * 2;
      x.strokeStyle = `hsla(${20 + next() * 8} 34% ${20 + next() * 24}% / ${0.08 + next() * 0.24})`;
      x.lineWidth = 0.6 + next() * 2.4;
      x.beginPath();
      for (let a = 0; a <= 2048; a += 32) {
        const swell = 26 * Math.exp(-(((a - cx) / 420) ** 2)) * Math.sign(off);
        const y =
          cy +
          off +
          swell +
          Math.sin(a * 0.004 + p * 2) * 7 +
          Math.sin(a * 0.013 + p) * 2;
        if (a) x.lineTo(a, y);
        else x.moveTo(a, y);
      }
      x.stroke();
    }
    for (let i = 0; i < 900; i++) {
      x.fillStyle = `rgba(30,16,8,${0.1 + next() * 0.22})`;
      x.fillRect(next() * 2048, y0 + next() * ph, 6 + next() * 26, 1);
    }
    x.restore();
    x.fillStyle = 'rgba(20,10,5,.5)';
    x.fillRect(0, y0, 2048, 1.4);
  }
  return finish(c);
}

/** Lines of type in white, to be tinted by the scene. */
export function letters(
  lines: string[],
  o: {
    px?: number;
    font?: string;
    align?: 'left' | 'center';
    gap?: number;
  } = {},
) {
  const { px = 200, align = 'left', gap = 1.02 } = o;
  const font = o.font ?? `400 ${px}px Gloock, "Times New Roman", serif`;
  const [c, x] = canvas(8, 8);
  x.font = font;
  const w = Math.max(...lines.map((l) => x.measureText(l).width)) + px * 0.3;
  const h = px * (gap * lines.length + 0.35);
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  x.font = font;
  x.fillStyle = '#000';
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff';
  x.textAlign = align;
  lines.forEach((l, i) =>
    x.fillText(l, align === 'left' ? px * 0.15 : w / 2, px * (0.92 + i * gap)),
  );
  return { map: finish(c, true), aspect: w / h };
}
