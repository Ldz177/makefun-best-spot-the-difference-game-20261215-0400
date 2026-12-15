// Eight procedural scene families ("worlds"). Each builder lays out 70-110 vector
// entities with a seeded RNG: skyline rows, mid-ground actors and a foreground strip,
// plus reserved "extra" entities the difference engine can add to the right panel.
// Panel space is 616x368. Backgrounds (gradient sky, silhouettes, ground, sparkle)
// are painted from the same seed data on both panels, so only chosen entities differ.

import { makeRng } from './rng.js';

export const PANEL_W = 616;
export const PANEL_H = 368;

export const WORLDS = [
  { id: 'harbour', name: 'Harbour at Dusk', icon: '⚓', sky: ['#2b3a67', '#7a4a7e', '#e88ca0', '#ffc98a'], far: '#4a3a63', ground: '#2e5f7a', ground2: '#1f4763' },
  { id: 'market', name: 'Night Market', icon: '★', sky: ['#141b3d', '#33265e', '#6b3a6e', '#a34a6b'], far: '#241a45', ground: '#3a2b52', ground2: '#2a1f40' },
  { id: 'observatory', name: 'Observatory Hill', icon: '☾', sky: ['#0b1030', '#1c2a5e', '#37508c', '#5e7fb8'], far: '#16224a', ground: '#24355e', ground2: '#182747' },
  { id: 'garden', name: 'Botanical Garden', icon: '❀', sky: ['#a8dcf0', '#cdeec9', '#f4f6c8', '#fff3c4'], far: '#7fb069', ground: '#5da65d', ground2: '#478a4c' },
  { id: 'alpine', name: 'Alpine Station', icon: '▲', sky: ['#8ec9e8', '#c4e4f4', '#fdeeda', '#ffe3b3'], far: '#7a9cc4', ground: '#eef4fa', ground2: '#d7e6f2' },
  { id: 'bakery', name: 'Bakery Street', icon: '●', sky: ['#ffd9a0', '#ffc4a3', '#ffab91', '#f48fb1'], far: '#b06a7a', ground: '#8a5a63', ground2: '#6e4650' },
  { id: 'aquarium', name: 'Coral Aquarium', icon: '🐠', sky: ['#0a4d68', '#088f8f', '#05bfdb', '#7fe7dc'], far: '#07425e', ground: '#e8d8a8', ground2: '#d9c48c' },
  { id: 'lantern', name: 'Lantern Festival', icon: '✦', sky: ['#1a1440', '#3d2466', '#7a3560', '#c25e5e'], far: '#2a1c4e', ground: '#33254f', ground2: '#251a3d' },
];

const BRIGHT = ['#e8483f', '#ffb703', '#2a9d8f', '#4361ee', '#ff8fab', '#7fd069', '#9b5de5', '#f15bb5', '#00bbf9', '#fee440'];
const PASTEL = ['#ffd6a5', '#caffbf', '#9bf6ff', '#ffc6ff', '#fdffb6', '#a0c4ff', '#ffadad', '#bdb2ff'];
const WORDS = ['OPEN', 'CAFE', 'FISH', 'PIER 9', 'HOT', 'SALE', 'TEA', 'BOOKS', 'PIES', 'No.7', 'No.12', '24H', 'FRESH', 'TICKETS', 'BAKERY', 'SOUP'];
const GLYPHS = ['福', '春', '喜', '乐', '安', '月', '星', '灯'];

function builder(rng) {
  const entities = [];
  let id = 0;
  const add = (kind, x, y, s, c, c2, opts = {}) => {
    const e = { id: id++, kind, x, y, s, c, c2, flip: opts.flip ?? 1, rot: opts.rot ?? 0,
      variant: opts.variant ?? 0, lit: opts.lit ?? true, text: opts.text, count: opts.count,
      layer: opts.layer ?? 2, bob: opts.bob ?? false, small: opts.small ?? false };
    entities.push(e);
    return e;
  };
  return { entities, add, rng };
}

function skyDecor(b, rng, n, kinds, yMax = 120) {
  for (let i = 0; i < n; i++) {
    const kind = rng.pick(kinds);
    b.add(kind, rng.range(24, PANEL_W - 24), rng.range(26, yMax), rng.range(0.55, 1.05),
      kind === 'cloud' ? 'rgba(255,255,255,0.92)' : rng.pick(BRIGHT), rng.pick(BRIGHT),
      { layer: 1, small: kind === 'star', count: rng.int(3, 7), flip: rng.sign(), lit: true });
  }
}
function groundRow(b, rng, kinds, n, yLo, yHi, sLo = 0.8, sHi = 1.25) {
  for (let i = 0; i < n; i++) {
    const x = 36 + (i / Math.max(1, n - 1)) * (PANEL_W - 72) + rng.range(-16, 16);
    const kind = kinds[i % kinds.length];
    b.add(kind, x, rng.range(yLo, yHi), rng.range(sLo, sHi), rng.pick(BRIGHT), rng.pick(PASTEL),
      { layer: 3, flip: rng.sign(), variant: rng.int(0, 1), text: rng.pick(WORDS), count: rng.int(2, 4), lit: rng.chance(0.8) });
  }
}
function scatter(b, rng, kind, n, yLo, yHi, cols = BRIGHT) {
  for (let i = 0; i < n; i++) {
    b.add(kind, rng.range(20, PANEL_W - 20), rng.range(yLo, yHi), rng.range(0.45, 0.8),
      rng.pick(cols), rng.pick(PASTEL), { layer: 4, small: true, flip: rng.sign(), variant: rng.int(0, 1) });
  }
}

const BUILDERS = {
  harbour(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 5, ['cloud', 'flock', 'starcluster'], 105);
    b.add('planet', rng.range(480, 560), 58, 0.9, '#f4a261', '#e76f51', { layer: 1 });
    for (let i = 0; i < 6; i++) // far shore houses
      b.add('house', 52 + i * 102 + rng.range(-10, 10), 196, rng.range(0.85, 1.1),
        rng.pick(PASTEL), rng.pick(BRIGHT), { layer: 2, count: rng.int(2, 3), variant: rng.int(0, 1), lit: rng.chance(0.85) });
    for (let i = 0; i < 4; i++)
      b.add('lamp', 84 + i * 150 + rng.range(-14, 14), 238, 0.95, '#e8483f', '#ffd968', { layer: 3, lit: rng.chance(0.85) });
    b.add('sign', rng.range(60, 120), 246, 1.0, '#2a9d8f', '#fff', { layer: 3, text: rng.pick(['PIER 9', 'FISH', 'FERRY']) });
    for (let i = 0; i < 5; i++) // boats on the water
      b.add('boat', 70 + i * 122 + rng.range(-18, 18), rng.range(282, 326), rng.range(0.95, 1.3),
        rng.pick(BRIGHT), rng.pick(BRIGHT), { layer: 3, flip: rng.sign(), variant: rng.int(0, 1), bob: true });
    groundRow(b, rng, ['person', 'bird', 'cat', 'bench', 'gift'], 5, 248, 258, 0.8, 1.0);
    scatter(b, rng, 'shell', 7, 330, 356);
    scatter(b, rng, 'star', 5, 268, 300, ['#ffe9a8']);
    return b;
  },
  market(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 4, ['starcluster', 'star', 'flock'], 80);
    for (let i = 0; i < 5; i++) // hanging lantern strings
      b.add('lantern', 62 + i * 124 + rng.range(-16, 16), rng.range(66, 96), rng.range(0.85, 1.15),
        rng.pick(['#e8483f', '#ffb703', '#ff8fab', '#f15bb5']), '#ffe9a8',
        { layer: 2, text: rng.pick(GLYPHS), lit: rng.chance(0.9) });
    for (let i = 0; i < 4; i++)
      b.add('stall', 82 + i * 152 + rng.range(-10, 10), 218, rng.range(1.25, 1.45),
        rng.pick(BRIGHT), rng.pick(BRIGHT), { layer: 2, variant: rng.int(0, 2) });
    for (let i = 0; i < 6; i++) // bunting + small lanterns fill the mid-ground
      b.add('flag', 52 + i * 104 + rng.range(-10, 10), rng.range(158, 178), rng.range(0.85, 1.05),
        rng.pick(BRIGHT), rng.pick(BRIGHT), { layer: 2, variant: rng.int(0, 1), flip: rng.sign() });
    for (let i = 0; i < 5; i++)
      b.add('lantern', 96 + i * 112 + rng.range(-14, 14), rng.range(196, 214), rng.range(0.62, 0.8),
        rng.pick(['#ffb703', '#ff8fab', '#2a9d8f']), '#ffe9a8', { layer: 2, text: rng.pick(GLYPHS), lit: rng.chance(0.9) });
    b.add('sign', 308, 148, 1.15, '#e8483f', '#fff', { layer: 3, text: rng.pick(['HOT', 'SOUP', 'TEA', '24H']) });
    b.add('sign', rng.range(70, 130), 152, 0.95, '#2a9d8f', '#fff', { layer: 3, text: rng.pick(WORDS) });
    b.add('sign', rng.range(490, 550), 152, 0.95, '#4361ee', '#fff', { layer: 3, text: rng.pick(WORDS) });
    groundRow(b, rng, ['person', 'cat', 'person', 'balloon', 'person', 'gift'], 6, 300, 332, 0.95, 1.2);
    groundRow(b, rng, ['lamp', 'cake', 'cup', 'lamp'], 4, 282, 292, 0.85, 1.0);
    scatter(b, rng, 'star', 6, 320, 354, ['#ffd968', '#ff8fab']);
    return b;
  },
  observatory(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 7, ['starcluster', 'star', 'planet'], 130);
    b.add('planet', rng.range(70, 140), 62, 1.25, '#9b5de5', '#f15bb5', { layer: 1, lit: true });
    b.add('flock', rng.range(430, 530), 74, 1.0, '#dfe7f2', '#fff', { layer: 1, count: rng.int(3, 6) });
    b.add('dome', 150, 216, 1.7, '#e8eef7', '#4361ee', { layer: 2, lit: true });
    b.add('dome', 486, 228, 1.25, '#dfe7f2', '#2a9d8f', { layer: 2, lit: rng.chance(0.8) });
    b.add('house', 322, 240, 1.1, '#ffd6a5', '#e8483f', { layer: 2, count: 3, lit: true });
    groundRow(b, rng, ['telescope', 'pine', 'person', 'lamp', 'telescope', 'pine'], 6, 298, 330, 0.95, 1.25);
    groundRow(b, rng, ['pine', 'pine', 'pine'], 3, 262, 272, 0.8, 1.0);
    b.add('sign', rng.range(520, 570), 300, 0.9, '#33415e', '#fff', { layer: 3, text: rng.pick(['No.7', 'STARS', 'OPEN']) });
    scatter(b, rng, 'star', 8, 300, 356, ['#ffe9a8', '#bfe6ff']);
    scatter(b, rng, 'flower', 6, 322, 354, ['#ff8fab', '#9b5de5', '#6ec6e8']);
    return b;
  },
  garden(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 5, ['cloud', 'flock', 'butterfly'], 100);
    b.add('balloon', rng.range(480, 550), 84, 1.05, rng.pick(BRIGHT), '#ffd968', { layer: 1, variant: rng.int(0, 1) });
    for (let i = 0; i < 5; i++)
      b.add('tree', 60 + i * 124 + rng.range(-14, 14), rng.range(196, 222), rng.range(1.25, 1.6),
        rng.pick(['#3e9c4f', '#57b25e', '#2f8f5b', '#7fb069']), rng.pick(['#e8483f', '#ffb703', '#ff8fab']),
        { layer: 2 });
    b.add('house', 308, 232, 1.05, '#fff3d6', '#e07a2f', { layer: 2, count: 2, lit: false, variant: rng.int(0, 1) });
    groundRow(b, rng, ['flower', 'mushroom', 'bench', 'cat', 'flower', 'person'], 6, 296, 330, 0.95, 1.25);
    groundRow(b, rng, ['lamp', 'sign', 'lamp'], 3, 272, 282, 0.85, 1.0);
    scatter(b, rng, 'flower', 12, 300, 358);
    scatter(b, rng, 'butterfly', 5, 150, 250);
    scatter(b, rng, 'mushroom', 4, 322, 352);
    return b;
  },
  alpine(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 5, ['cloud', 'flock', 'kite'], 105);
    for (let i = 0; i < 4; i++)
      b.add('house', 66 + i * 158 + rng.range(-12, 12), 196, rng.range(1.0, 1.25),
        rng.pick(PASTEL), rng.pick(['#b5542d', '#8a4a63', '#4361ee']), { layer: 2, count: rng.int(2, 3), lit: rng.chance(0.85) });
    b.add('train', 308, 272, 1.55, rng.pick(['#e8483f', '#2a9d8f', '#4361ee']), '#33415e',
      { layer: 3, flip: rng.sign(), lit: true });
    b.add('sign', 84, 262, 1.05, '#33415e', '#fff', { layer: 3, text: rng.pick(['No.12', 'TICKETS', 'ALPINE']) });
    groundRow(b, rng, ['pine', 'snowman', 'person', 'lamp', 'pine'], 5, 312, 340, 0.95, 1.25);
    groundRow(b, rng, ['pine', 'pine', 'pine', 'pine'], 4, 226, 238, 0.75, 0.95);
    scatter(b, rng, 'star', 7, 320, 358, ['#ffffff', '#bfe6ff']);
    scatter(b, rng, 'gift', 4, 326, 350);
    return b;
  },
  bakery(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 4, ['cloud', 'flock', 'balloon'], 95);
    for (let i = 0; i < 4; i++) {
      b.add('house', 80 + i * 154 + rng.range(-8, 8), 204, rng.range(1.3, 1.5),
        rng.pick(PASTEL), rng.pick(BRIGHT), { layer: 2, count: rng.int(2, 3), variant: rng.int(0, 1), lit: rng.chance(0.8) });
      b.add('stall', 80 + i * 154 + rng.range(-8, 8), 268, 1.0, rng.pick(BRIGHT), rng.pick(BRIGHT),
        { layer: 3, variant: rng.int(0, 2) });
    }
    b.add('sign', 308, 118, 1.2, '#e07a2f', '#fff', { layer: 3, text: rng.pick(['BAKERY', 'PIES', 'FRESH']) });
    b.add('sign', rng.range(60, 110), 128, 0.9, '#2a9d8f', '#fff', { layer: 3, text: rng.pick(['CAFE', 'TEA']) });
    groundRow(b, rng, ['person', 'cake', 'cat', 'cup', 'person', 'bench'], 6, 318, 342, 0.9, 1.15);
    groundRow(b, rng, ['lamp', 'umbrella', 'lamp'], 3, 292, 300, 0.85, 1.0);
    scatter(b, rng, 'flower', 7, 330, 358);
    return b;
  },
  aquarium(rng) {
    const b = builder(rng);
    for (let i = 0; i < 6; i++)
      b.add('fish', 60 + i * 100 + rng.range(-20, 20), rng.range(70, 150), rng.range(0.95, 1.35),
        rng.pick(BRIGHT), rng.pick(BRIGHT), { layer: 2, flip: rng.sign(), variant: rng.int(0, 1), bob: true });
    for (let i = 0; i < 4; i++)
      b.add('jellyfish', 84 + i * 150 + rng.range(-24, 24), rng.range(180, 225), rng.range(0.9, 1.2),
        rng.pick(['#ff8fab', '#c77dff', '#6ec6e8', '#ffd6a5']), rng.pick(PASTEL), { layer: 2, lit: rng.chance(0.85), bob: true });
    b.add('turtle', rng.range(430, 520), 128, 1.3, '#2a9d8f', '#1d6f63', { layer: 2, flip: -1, bob: true });
    b.add('turtle', rng.range(70, 140), 238, 1.0, '#57b25e', '#2f7d44', { layer: 3, flip: 1, bob: true });
    groundRow(b, rng, ['coral', 'shell', 'coral', 'star', 'coral', 'shell'], 6, 312, 340, 1.0, 1.35);
    groundRow(b, rng, ['coral', 'mushroom', 'coral'], 3, 288, 300, 0.8, 1.0);
    scatter(b, rng, 'shell', 8, 330, 358, PASTEL);
    scatter(b, rng, 'star', 6, 90, 280, ['#bfe6ff', '#ffffff']);
    return b;
  },
  lantern(rng) {
    const b = builder(rng);
    skyDecor(b, rng, 5, ['starcluster', 'star', 'flock'], 78);
    for (let i = 0; i < 6; i++) // two swaying rows of festival lanterns
      b.add('lantern', 56 + i * 102 + rng.range(-12, 12), rng.range(84, 112), rng.range(0.95, 1.25),
        rng.pick(['#e8483f', '#ffb703', '#ff8fab', '#f15bb5', '#ff7b54']), '#ffe9a8',
        { layer: 2, text: rng.pick(GLYPHS), lit: rng.chance(0.9) });
    for (let i = 0; i < 5; i++)
      b.add('lantern', 96 + i * 108 + rng.range(-12, 12), rng.range(168, 196), rng.range(0.8, 1.05),
        rng.pick(['#ffb703', '#e8483f', '#9b5de5', '#2a9d8f']), '#ffe9a8',
        { layer: 2, text: rng.pick(GLYPHS), lit: rng.chance(0.9) });
    for (let i = 0; i < 4; i++)
      b.add('house', 76 + i * 156 + rng.range(-8, 8), 258, rng.range(0.95, 1.15),
        rng.pick(['#5e4a7a', '#6b4a63', '#4a5a8a']), rng.pick(BRIGHT), { layer: 2, count: 3, lit: true });
    groundRow(b, rng, ['person', 'cat', 'person', 'gift', 'person', 'balloon'], 6, 322, 344, 0.9, 1.15);
    b.add('sign', 308, 300, 0.95, '#e8483f', '#fff', { layer: 3, text: rng.pick(['FEST', 'No.7', 'OPEN']) });
    scatter(b, rng, 'star', 7, 316, 356, ['#ffd968', '#ff8fab']);
    return b;
  },
};

/** Build one scene: entities + reserved extras + sparkle decor, all from the seed. */
export function buildScene(worldIndex, seed) {
  const world = WORLDS[worldIndex % WORLDS.length];
  const rng = makeRng(`${world.id}:${seed}`);
  const b = BUILDERS[world.id](rng);
  // Reserved extras: plausible objects in open spots, only drawn if a difference adds one.
  const extras = [];
  const extraKinds = {
    harbour: ['boat', 'bird', 'lamp', 'cat'], market: ['balloon', 'cat', 'gift', 'lantern'],
    observatory: ['telescope', 'planet', 'cat', 'star'], garden: ['butterfly', 'mushroom', 'cat', 'balloon'],
    alpine: ['snowman', 'gift', 'pine', 'cat'], bakery: ['cake', 'cup', 'cat', 'balloon'],
    aquarium: ['fish', 'jellyfish', 'shell', 'turtle'], lantern: ['lantern', 'balloon', 'gift', 'cat'],
  }[world.id];
  for (let i = 0; i < 6; i++) {
    extras.push({ id: 9000 + i, kind: extraKinds[i % extraKinds.length],
      x: 52 + i * 104 + rng.range(-20, 20), y: rng.range(120, 320), s: rng.range(0.9, 1.2),
      c: rng.pick(BRIGHT), c2: rng.pick(BRIGHT), flip: rng.sign(), rot: 0, variant: rng.int(0, 1),
      lit: true, text: rng.pick(GLYPHS), count: 3, layer: 3, bob: world.id === 'aquarium' || world.id === 'harbour' });
  }
  // Themed filler so every board is dense (75-115 entities): sky actors, mid-ground
  // life and a foreground strip, all seeded and identical on both panels.
  const FILLER = {
    harbour: [['bird', 40, 130], ['star', 30, 110], ['shell', 326, 358], ['flower', 330, 356], ['cat', 238, 256], ['gift', 330, 352]],
    market: [['star', 26, 90], ['balloon', 90, 150], ['flower', 330, 356], ['cup', 316, 344], ['gift', 322, 350], ['cat', 306, 336]],
    observatory: [['star', 24, 150], ['starcluster', 30, 120], ['flower', 326, 356], ['mushroom', 330, 354], ['cat', 306, 338], ['pine', 240, 272]],
    garden: [['butterfly', 90, 240], ['flower', 306, 358], ['mushroom', 322, 354], ['bird', 40, 120], ['star', 330, 356], ['gift', 326, 350]],
    alpine: [['star', 322, 358], ['pine', 228, 262], ['gift', 324, 352], ['flower', 332, 356], ['bird', 40, 120], ['snowman', 306, 340]],
    bakery: [['flower', 326, 358], ['cup', 318, 346], ['cake', 320, 344], ['bird', 40, 110], ['star', 330, 356], ['gift', 324, 350]],
    aquarium: [['fish', 60, 260], ['shell', 328, 358], ['star', 60, 300], ['coral', 300, 344], ['jellyfish', 70, 200], ['flower', 332, 356]],
    lantern: [['star', 24, 110], ['flower', 330, 356], ['gift', 322, 350], ['balloon', 120, 210], ['cat', 314, 340], ['lantern', 60, 130]],
  }[world.id];
  for (let i = 0; i < 34; i++) {
    const [kind, yLo, yHi] = FILLER[i % FILLER.length];
    const medium = i % 3 === 0;
    b.entities.push({ id: 5000 + i, kind, x: rng.range(24, PANEL_W - 24), y: rng.range(yLo, yHi),
      s: medium ? rng.range(0.72, 0.98) : rng.range(0.42, 0.66),
      c: rng.pick(BRIGHT), c2: rng.pick(PASTEL), flip: rng.sign(), rot: 0,
      variant: rng.int(0, 1), lit: rng.chance(0.85), text: rng.pick(GLYPHS), count: rng.int(2, 5),
      layer: yHi > 300 ? 4 : 1, bob: world.id === 'aquarium' && kind === 'fish', small: !medium });
  }
  const sparkle = Array.from({ length: 90 }, () => ({
    x: rng.range(0, PANEL_W), y: rng.range(0, PANEL_H), r: rng.range(0.6, 1.9), a: rng.range(0.05, 0.3),
  }));
  const entities = b.entities.slice().sort((p, q) => p.layer - q.layer || p.y - q.y);
  return { world, worldIndex: worldIndex % WORLDS.length, seed, entities, extras, sparkle,
    moonX: rng.range(440, 560), hillSeed: rng.range(0, 100) };
}

/** Paint sky, celestial body, far silhouette, ground band and sparkle for a scene. */
export function paintBackground(ctx, scene) {
  const { world } = scene;
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  world.sky.forEach((col, i) => sky.addColorStop(i / (world.sky.length - 1), col));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // sun / moon with halo
  const mx = scene.moonX, my = 56;
  const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 62);
  halo.addColorStop(0, 'rgba(255,240,200,0.85)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(mx, my, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(230,200,150,0.55)';
  for (const [dx, dy, r] of [[-7, -4, 4], [6, 6, 3], [8, -8, 2.4]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  // far silhouette ridge / skyline
  ctx.fillStyle = world.far;
  ctx.beginPath(); ctx.moveTo(0, 252);
  for (let x = 0; x <= PANEL_W; x += 44) {
    const h = 196 + Math.sin((x + scene.hillSeed * 7) * 0.021) * 26 + Math.sin(x * 0.047 + scene.hillSeed) * 12;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(PANEL_W, 252); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath(); ctx.moveTo(0, 252);
  for (let x = 0; x <= PANEL_W; x += 44) {
    const h = 214 + Math.sin((x + scene.hillSeed * 3) * 0.03 + 2) * 16;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(PANEL_W, 252); ctx.closePath(); ctx.fill();
  // ground / water band with a lit horizon edge
  const gnd = ctx.createLinearGradient(0, 248, 0, PANEL_H);
  gnd.addColorStop(0, world.ground); gnd.addColorStop(1, world.ground2);
  ctx.fillStyle = gnd; ctx.fillRect(0, 248, PANEL_W, PANEL_H - 248);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(0, 248, PANEL_W, 2.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 266 + i * 15;
    ctx.beginPath();
    for (let x = 0; x <= PANEL_W; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.05 + i * 2.1 + scene.hillSeed) * 2.4);
    ctx.stroke();
  }
  // sparkle texture (identical on both panels)
  for (const s of scene.sparkle) {
    ctx.fillStyle = `rgba(255,255,255,${s.a})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // vignette
  const vg = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_W * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,8,28,0.30)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
