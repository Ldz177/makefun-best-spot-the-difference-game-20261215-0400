// Vector-art entity painters: 34 kinds of hand-drawn canvas objects (houses, boats,
// lanterns, fish, telescopes...). A scene is a list of entities; both panels paint the
// same list, and a difference is one entity painted differently on the right panel.
// Each entity: {id, kind, x, y, s (scale), c, c2 (colours), flip, rot, variant, lit,
// text, count, layer}. Painters draw around the entity origin at unit size ~34px.

export const ENTITY_KINDS = [
  'house', 'boat', 'lamp', 'tree', 'pine', 'stall', 'sign', 'star', 'starcluster',
  'flock', 'bird', 'person', 'cat', 'fish', 'turtle', 'jellyfish', 'coral', 'shell',
  'lantern', 'dome', 'telescope', 'train', 'umbrella', 'balloon', 'flower', 'mushroom',
  'cake', 'cup', 'flag', 'cloud', 'planet', 'kite', 'butterfly', 'snowman', 'gift', 'bench',
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function tri(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
}
function line(ctx, x1, y1, x2, y2, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function shadow(ctx, w) {
  ctx.fillStyle = 'rgba(10,10,30,0.20)';
  ctx.beginPath(); ctx.ellipse(0, 17, w, 4.5, 0, 0, Math.PI * 2); ctx.fill();
}
function glow(ctx, x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g; circ(ctx, x, y, r); ctx.fill();
}

const PAINTERS = {
  house(ctx, e) {
    shadow(ctx, 24);
    ctx.fillStyle = e.c; rr(ctx, -19, -8, 38, 26, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, -19, -8, 12, 26, 2); ctx.fill();
    ctx.fillStyle = e.c2; tri(ctx, -23, -8, 23, -8, 0, -26); ctx.fill();
    if (e.variant === 1) { // striped roof pattern
      ctx.save(); tri(ctx, -23, -8, 23, -8, 0, -26); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let x = -24; x < 24; x += 8) ctx.fillRect(x, -27, 4, 20);
      ctx.restore();
    }
    ctx.fillStyle = '#5a4030'; rr(ctx, 11, -24, 6, 10, 1); ctx.fill(); // chimney
    const n = e.count ?? 2;
    for (let i = 0; i < n; i++) {
      const wx = n === 1 ? -11 : -13 + i * (26 / Math.max(1, n - 1 || 1)) * (n > 2 ? 0.62 : 1);
      ctx.fillStyle = e.lit ? '#ffd968' : '#33415e';
      rr(ctx, wx - 4, -3, 8, 9, 1.5); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
      line(ctx, wx, -3, wx, 6, 1, 'rgba(0,0,0,0.3)');
    }
    ctx.fillStyle = '#4a3226'; rr(ctx, -4.5, 5, 9, 13, 4); ctx.fill();
    ctx.fillStyle = '#ffd968'; circ(ctx, 2.5, 12, 1.4); ctx.fill();
  },
  boat(ctx, e) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 15, 26, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.moveTo(-24, 4); ctx.lineTo(24, 4); ctx.lineTo(16, 14); ctx.lineTo(-15, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = e.c2; ctx.fillRect(-24, 1, 48, 4);
    line(ctx, 0, 2, 0, -30, 2.4, '#5a4030');
    ctx.fillStyle = '#fff7e8'; tri(ctx, 2, -29, 2, -2, 19, -2); ctx.fill();
    ctx.fillStyle = e.variant === 1 ? e.c2 : '#ffe3b3'; tri(ctx, -2, -25, -2, -2, -15, -2); ctx.fill();
    ctx.fillStyle = '#e8483f'; tri(ctx, 0, -30, 0, -24, 9, -27); ctx.fill();
    for (const px of [-12, 0, 12]) { ctx.fillStyle = '#ffe9a8'; circ(ctx, px, 9, 2.4); ctx.fill(); }
  },
  lamp(ctx, e) {
    shadow(ctx, 9);
    line(ctx, 0, 17, 0, -16, 3, '#2c3448');
    ctx.fillStyle = '#2c3448'; rr(ctx, -6, 14, 12, 4, 2); ctx.fill();
    if (e.lit) glow(ctx, 0, -20, 26, 'rgba(255,214,110,0.55)');
    ctx.fillStyle = e.lit ? '#ffe08a' : '#8fa3bf';
    rr(ctx, -6, -27, 12, 14, 4); ctx.fill();
    ctx.strokeStyle = '#2c3448'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = e.c; tri(ctx, -8, -27, 8, -27, 0, -34); ctx.fill();
  },
  tree(ctx, e) {
    shadow(ctx, 16);
    ctx.fillStyle = '#5a4030'; rr(ctx, -3, 2, 6, 15, 2); ctx.fill();
    const blobs = [[0, -16, 16], [-12, -6, 11], [12, -6, 11], [0, -4, 13]];
    for (const [x, y, r] of blobs) { ctx.fillStyle = e.c; circ(ctx, x, y, r); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; circ(ctx, -6, -18, 9); ctx.fill();
    ctx.fillStyle = e.c2;
    for (const [x, y] of [[-9, -12], [7, -20], [11, -3], [-3, -6], [2, -13]]) { circ(ctx, x, y, 2.6); ctx.fill(); }
  },
  pine(ctx, e) {
    shadow(ctx, 14);
    ctx.fillStyle = '#4a3226'; rr(ctx, -2.5, 8, 5, 9, 1.5); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? e.c2 : e.c;
      const w = 20 - i * 5, y = 10 - i * 11;
      tri(ctx, -w, y, w, y, 0, y - 18); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    tri(ctx, -5, -20, 5, -20, 0, -29); ctx.fill();
    ctx.fillStyle = '#ffd968'; circ(ctx, 0, -29, 2.2); ctx.fill();
  },
  stall(ctx, e) {
    shadow(ctx, 25);
    ctx.fillStyle = '#7a5238'; rr(ctx, -21, -2, 42, 19, 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-21, 8, 42, 3);
    const goods = [e.c2, '#ffd968', '#7fd069', '#ff8fab', '#6ec6e8'];
    for (let i = 0; i < 5; i++) { ctx.fillStyle = goods[i]; circ(ctx, -15 + i * 7.5, -5, 3.6); ctx.fill(); }
    line(ctx, -20, -2, -20, -20, 2.6, '#5a4030'); line(ctx, 20, -2, 20, -20, 2.6, '#5a4030');
    // awning: variant 0 stripes, variant 1 dots, variant 2 plain scalloped
    ctx.save(); rr(ctx, -25, -30, 50, 12, 5); ctx.clip();
    ctx.fillStyle = e.c; ctx.fillRect(-25, -30, 50, 12);
    if (e.variant === 0) {
      ctx.fillStyle = '#fff7e8';
      for (let x = -25; x < 25; x += 10) ctx.fillRect(x, -30, 5, 12);
    } else if (e.variant === 1) {
      ctx.fillStyle = '#fff7e8';
      for (let x = -20; x <= 20; x += 10) { circ(ctx, x, -24, 2.6); ctx.fill(); }
    }
    ctx.restore();
    ctx.fillStyle = e.c;
    for (let x = -20; x <= 20; x += 10) { circ(ctx, x, -18, 5); ctx.fill(); }
  },
  sign(ctx, e) {
    shadow(ctx, 12);
    line(ctx, 0, 17, 0, -4, 3.4, '#5a4030');
    ctx.fillStyle = e.c; rr(ctx, -21, -24, 42, 21, 4); ctx.fill();
    ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 2; rr(ctx, -18.5, -21.5, 37, 16, 3); ctx.stroke();
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.text ?? 'OPEN', 0, -13.5);
    ctx.fillStyle = '#ffd968'; circ(ctx, -16, -20, 1.8); ctx.fill(); circ(ctx, 16, -20, 1.8); ctx.fill();
  },
  star(ctx, e) {
    if (e.lit !== false) glow(ctx, 0, 0, 15, 'rgba(255,230,150,0.5)');
    ctx.fillStyle = e.c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 4.5 : 11, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  },
  starcluster(ctx, e) {
    const n = e.count ?? 5;
    const pts = [[0, 0], [-15, 6], [15, 5], [-8, -11], [9, -12], [0, 13], [-19, -6], [19, -7]];
    for (let i = 0; i < Math.min(n, pts.length); i++) {
      ctx.save(); ctx.translate(pts[i][0], pts[i][1]); ctx.scale(0.62, 0.62);
      PAINTERS.star(ctx, { ...e, lit: true }); ctx.restore();
    }
  },
  flock(ctx, e) {
    const n = e.count ?? 4;
    const pts = [[0, 0], [-17, 7], [17, 6], [-9, -10], [10, -11], [0, 13], [-24, -4], [24, -5]];
    ctx.strokeStyle = e.c; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < Math.min(n, pts.length); i++) {
      const [x, y] = pts[i];
      ctx.beginPath();
      ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 2, y - 5, x, y);
      ctx.quadraticCurveTo(x + 2, y - 5, x + 7, y);
      ctx.stroke();
    }
  },
  bird(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 2, 13, 9, -0.25, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 11, -6, 6.5); ctx.fill();
    ctx.fillStyle = '#ffb703'; tri(ctx, 16, -7, 24, -4.5, 16, -2.5); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, 12.5, -7.5, 2.4); ctx.fill();
    ctx.fillStyle = '#1c2438'; circ(ctx, 13.2, -7.5, 1.2); ctx.fill();
    ctx.fillStyle = e.c2;
    ctx.beginPath(); ctx.ellipse(-2, 1, 8.5, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    tri(ctx, -11, 0, -21, -5, -19, 5); ctx.fill();
    line(ctx, -1, 10, -1, 16, 1.8, '#e07a2f'); line(ctx, 4, 10, 4, 16, 1.8, '#e07a2f');
  },
  person(ctx, e) {
    shadow(ctx, 10);
    ctx.fillStyle = e.c2; rr(ctx, -5.5, 4, 4.6, 13, 2); ctx.fill(); rr(ctx, 1, 4, 4.6, 13, 2); ctx.fill();
    ctx.fillStyle = e.c; rr(ctx, -7.5, -10, 15, 16, 5); ctx.fill();
    line(ctx, -7, -6, -13, 4, 4.4, e.c); line(ctx, 7, -6, 13, -1, 4.4, e.c);
    ctx.fillStyle = '#f2c49b'; circ(ctx, 0, -16, 6.4); ctx.fill();
    ctx.fillStyle = e.c2; ctx.beginPath(); ctx.arc(0, -17.5, 6.6, Math.PI, 0); ctx.fill();
    ctx.fillRect(-8.5, -18.5, 17, 2.6);
    if (e.variant === 1) { ctx.fillStyle = '#ffd968'; rr(ctx, 9, -4, 8, 10, 2); ctx.fill(); }
  },
  cat(ctx, e) {
    shadow(ctx, 13);
    ctx.strokeStyle = e.c; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-11, 8); ctx.quadraticCurveTo(-20, 2, -17, -9); ctx.stroke();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 6, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 11, -3, 7.6); ctx.fill();
    tri(ctx, 5, -8, 7, -15, 10, -9); ctx.fill();
    tri(ctx, 12, -9.5, 16, -15, 17.5, -7.5); ctx.fill();
    ctx.fillStyle = '#ffb3c1'; tri(ctx, 6.4, -9, 7.4, -13, 9.4, -9.4); ctx.fill();
    ctx.fillStyle = '#1c2438'; circ(ctx, 9.5, -3.5, 1.3); ctx.fill(); circ(ctx, 14.5, -3.5, 1.3); ctx.fill();
    ctx.fillStyle = '#ff8fab'; tri(ctx, 11, -0.5, 13, -0.5, 12, 1); ctx.fill();
    if (e.variant === 1) { ctx.fillStyle = e.c2; for (const x of [-7, -1, 5]) ctx.fillRect(x, -1, 2.6, 10); }
  },
  fish(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c2; tri(ctx, -14, 0, -25, -9, -25, 9); ctx.fill();
    tri(ctx, -2, -8, 5, -15, 8, -7); ctx.fill();
    if (e.variant === 1) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 17, 9.5, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const x of [-8, 0, 8]) ctx.fillRect(x, -10, 4, 20);
      ctx.restore();
    }
    ctx.fillStyle = '#fff'; circ(ctx, 10, -2.5, 3); ctx.fill();
    ctx.fillStyle = '#123'; circ(ctx, 11, -2.5, 1.5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(5, 0, 6, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    circ(ctx, 20, -11, 2.6); ctx.fill(); circ(ctx, 25, -17, 1.8); ctx.fill();
  },
  turtle(ctx, e) {
    ctx.fillStyle = '#7fb069';
    circ(ctx, 17, 0, 6); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-13, 8, 7, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, 9, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 13, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(-19, -1, 38, 5);
    ctx.strokeStyle = e.c2; ctx.lineWidth = 2;
    for (const x of [-11, 0, 11]) { ctx.beginPath(); ctx.arc(x, -1, 6.5, Math.PI, 0); ctx.stroke(); }
    ctx.fillStyle = '#123'; circ(ctx, 19, -1.5, 1.4); ctx.fill();
  },
  jellyfish(ctx, e) {
    if (e.lit) glow(ctx, 0, -4, 26, 'rgba(255,170,220,0.4)');
    ctx.strokeStyle = e.c2; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = -12 + i * 6;
      ctx.beginPath(); ctx.moveTo(x, 4);
      ctx.bezierCurveTo(x - 4, 10, x + 4, 14, x - 2, 21); ctx.stroke();
    }
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 13, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-5, -5, 7, 4.5, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    for (const [x, y] of [[-8, -2], [6, -6], [10, 1]]) { circ(ctx, x, y, 2); ctx.fill(); }
  },
  coral(ctx, e) {
    ctx.strokeStyle = e.c; ctx.lineCap = 'round';
    const branch = (x, y, len, ang, w, depth) => {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      line(ctx, x, y, x2, y2, w, e.c);
      ctx.fillStyle = e.c2; circ(ctx, x2, y2, w * 0.62); ctx.fill();
      if (depth > 0) {
        branch(x2, y2, len * 0.72, ang - 0.5, w * 0.72, depth - 1);
        branch(x2, y2, len * 0.72, ang + 0.45, w * 0.72, depth - 1);
      }
    };
    branch(0, 16, 15, -Math.PI / 2, 6, 3);
    branch(-9, 16, 11, -Math.PI / 2 - 0.35, 4.6, 2);
    branch(9, 16, 11, -Math.PI / 2 + 0.35, 4.6, 2);
  },
  shell(ctx, e) {
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.moveTo(0, 12);
    ctx.arc(0, 12, 17, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = e.c2; ctx.lineWidth = 2.2;
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      line(ctx, 0, 12, Math.cos(a) * 16, 12 + Math.sin(a) * 16, 2.2, e.c2);
    }
    ctx.fillStyle = '#fff3d6'; circ(ctx, 0, 9, 4.6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; circ(ctx, -1.5, 7.5, 1.6); ctx.fill();
  },
  lantern(ctx, e) {
    line(ctx, 0, -30, 0, -17, 1.6, 'rgba(20,20,40,0.6)');
    if (e.lit) glow(ctx, 0, 0, 30, 'rgba(255,190,90,0.55)');
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,30,20,0.45)'; ctx.lineWidth = 1.6;
    for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(15 * Math.cos(k * 1.4)) || 2, 17, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b'; rr(ctx, -7, -20, 14, 4.5, 2); ctx.fill(); rr(ctx, -7, 15.5, 14, 4.5, 2); ctx.fill();
    ctx.fillStyle = e.c2;
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.text ?? '福', 0, 0.5);
    line(ctx, 0, 20, 0, 27, 2, '#e8b13c');
    ctx.fillStyle = '#e8483f'; tri(ctx, -3.5, 27, 3.5, 27, 0, 35); ctx.fill();
  },
  dome(ctx, e) {
    shadow(ctx, 26);
    ctx.fillStyle = e.c; rr(ctx, -24, -2, 48, 19, 3); ctx.fill();
    ctx.fillStyle = e.c2;
    ctx.beginPath(); ctx.ellipse(0, -2, 22, 20, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(-8, -12, 8, 12, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(9, -16); ctx.rotate(-0.62);
    ctx.fillStyle = '#dfe7f2'; rr(ctx, -4, -17, 8, 20, 3); ctx.fill();
    ctx.fillStyle = '#33415e'; rr(ctx, -4.6, -19, 9.2, 5, 2); ctx.fill();
    ctx.restore();
    for (const x of [-15, -5, 5, 15]) {
      ctx.fillStyle = e.lit ? '#ffd968' : '#33415e'; rr(ctx, x - 3, 4, 6, 8, 2); ctx.fill();
    }
    ctx.fillStyle = '#4a3226'; rr(ctx, -4, 7, 8, 10, 3); ctx.fill();
  },
  telescope(ctx, e) {
    shadow(ctx, 16);
    line(ctx, 0, 2, -12, 17, 3, '#5a4030'); line(ctx, 0, 2, 12, 17, 3, '#5a4030'); line(ctx, 0, 2, 0, 17, 3, '#5a4030');
    ctx.save(); ctx.translate(0, -4); ctx.rotate(-0.55);
    ctx.fillStyle = e.c; rr(ctx, -22, -6, 38, 12, 5); ctx.fill();
    ctx.fillStyle = e.c2; rr(ctx, 12, -7.5, 9, 15, 3); ctx.fill();
    ctx.fillStyle = '#bfe6ff'; circ(ctx, 21, 0, 4.6); ctx.fill();
    ctx.fillStyle = '#33415e'; rr(ctx, -27, -3.5, 6, 7, 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffd968'; circ(ctx, 0, -4, 3.4); ctx.fill();
  },
  train(ctx, e) {
    shadow(ctx, 30);
    ctx.fillStyle = e.c; rr(ctx, -30, -14, 46, 24, 5); ctx.fill();
    ctx.fillStyle = e.c2; rr(ctx, 8, -24, 18, 34, 4); ctx.fill();
    ctx.fillStyle = '#22304d'; rr(ctx, 12, -20, 11, 10, 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = e.lit ? '#ffd968' : '#bfe6ff';
      rr(ctx, -25 + i * 13, -9, 9, 9, 2); ctx.fill();
    }
    ctx.fillStyle = '#33415e'; rr(ctx, -26, -24, 8, 11, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    circ(ctx, -22, -29, 4.5); ctx.fill(); circ(ctx, -27, -35, 6); ctx.fill();
    ctx.fillStyle = '#1c2438';
    for (const x of [-19, -2, 16]) { circ(ctx, x, 13, 6); ctx.fill(); }
    ctx.fillStyle = '#dfe7f2';
    for (const x of [-19, -2, 16]) { circ(ctx, x, 13, 2.4); ctx.fill(); }
    ctx.fillStyle = '#ffd968'; circ(ctx, 27, 2, 3.4); ctx.fill();
  },
  umbrella(ctx, e) {
    shadow(ctx, 20);
    line(ctx, 0, -4, 0, 16, 3, '#5a4030');
    ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(3.5, 16, 3.5, 0, Math.PI); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
      ctx.fillStyle = e.variant === 1 ? e.c : (i % 2 ? '#fff7e8' : e.c);
      ctx.beginPath(); ctx.moveTo(0, -6);
      ctx.arc(0, -6, 25, a1, a2); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = e.c2; circ(ctx, 0, -31, 3); ctx.fill();
  },
  balloon(ctx, e) {
    ctx.strokeStyle = 'rgba(30,30,50,0.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-5, 24, 5, 28, 0, 36); ctx.stroke();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, -4, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
    if (e.variant === 1) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, -4, 15, 18, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#fff7e8';
      for (const x of [-10, 0, 10]) ctx.fillRect(x - 2.5, -23, 5, 38);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-6, -12, 4.5, 7, 0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c2; tri(ctx, -3.5, 14, 3.5, 14, 0, 19); ctx.fill();
  },
  flower(ctx, e) {
    line(ctx, 0, 17, 0, -2, 3, '#3e7d44');
    ctx.fillStyle = '#4c9a52';
    ctx.beginPath(); ctx.ellipse(-7, 9, 7, 3.4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, 5, 7, 3.4, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 8.5, -10 + Math.sin(a) * 8.5, 6.4, 4.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = e.c2; circ(ctx, 0, -10, 5.4); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    for (const [x, y] of [[-2, -12], [2, -9], [0, -8]]) { circ(ctx, x, y, 1); ctx.fill(); }
  },
  mushroom(ctx, e) {
    shadow(ctx, 14);
    ctx.fillStyle = '#fff1dc'; rr(ctx, -6, -2, 12, 18, 5); ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.ellipse(0, -2, 19, 14, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff7e8';
    for (const [x, y, r] of [[-9, -9, 3.4], [3, -13, 4.2], [11, -6, 2.8], [-2, -6, 2.4]]) {
      circ(ctx, x, y, r); ctx.fill();
    }
    ctx.fillStyle = '#1c2438'; circ(ctx, -3, 6, 1.4); ctx.fill(); circ(ctx, 3, 6, 1.4); ctx.fill();
    ctx.strokeStyle = '#1c2438'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 8, 3, 0.2, Math.PI - 0.2); ctx.stroke();
  },
  cake(ctx, e) {
    shadow(ctx, 20);
    ctx.fillStyle = '#dfe7f2'; ctx.beginPath(); ctx.ellipse(0, 15, 23, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.c; rr(ctx, -18, -2, 36, 16, 3); ctx.fill();
    ctx.fillStyle = e.c2; rr(ctx, -13, -15, 26, 14, 3); ctx.fill();
    ctx.fillStyle = '#fff7e8';
    for (let x = -16; x <= 16; x += 8) { circ(ctx, x, -2, 4); ctx.fill(); }
    for (const x of [-8, 0, 8]) {
      line(ctx, x, -15, x, -22, 2.6, '#6ec6e8');
      ctx.fillStyle = '#ffb703';
      ctx.beginPath(); ctx.ellipse(x, -25, 2.4, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e8483f';
    for (const x of [-13, 13]) { circ(ctx, x, -17, 3.4); ctx.fill(); }
  },
  cup(ctx, e) {
    shadow(ctx, 15);
    ctx.strokeStyle = e.c; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(15, 0, 7.5, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = e.c; rr(ctx, -14, -12, 28, 24, 4); ctx.fill();
    ctx.fillStyle = '#6f4a2f'; ctx.beginPath(); ctx.ellipse(0, -12, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath(); ctx.ellipse(-3, -12.5, 5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    if (e.variant === 1) { ctx.fillStyle = '#fff7e8'; circ(ctx, 0, 1, 5); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (const x of [-6, 4]) {
      ctx.beginPath(); ctx.moveTo(x, -19);
      ctx.bezierCurveTo(x - 3, -24, x + 3, -27, x, -32); ctx.stroke();
    }
  },
  flag(ctx, e) {
    line(ctx, -12, 17, -12, -26, 3, '#5a4030');
    ctx.fillStyle = '#ffd968'; circ(ctx, -12, -27, 3); ctx.fill();
    ctx.fillStyle = e.c;
    ctx.beginPath(); ctx.moveTo(-12, -25);
    ctx.quadraticCurveTo(2, -29, 17, -23);
    ctx.quadraticCurveTo(2, -18, -12, -14); ctx.closePath(); ctx.fill();
    if (e.variant === 1) {
      ctx.fillStyle = '#fff7e8';
      ctx.beginPath(); ctx.moveTo(-12, -20);
      ctx.quadraticCurveTo(2, -24, 17, -20.5);
      ctx.quadraticCurveTo(2, -17.5, -12, -15.5); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = e.c2; circ(ctx, 0, -20, 3.6); ctx.fill();
    }
  },
  cloud(ctx, e) {
    ctx.fillStyle = e.c;
    for (const [x, y, r] of [[-14, 4, 10], [0, -3, 14], [14, 4, 10], [0, 6, 12]]) {
      circ(ctx, x, y, r); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-4, -6, 10, 5, -0.2, 0, Math.PI * 2); ctx.fill();
    if (e.variant === 1) { // rain cloud
      ctx.strokeStyle = '#6ec6e8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      for (const x of [-13, -4, 5, 14]) line(ctx, x, 14, x - 3, 22, 2.4, '#6ec6e8');
    }
  },
  planet(ctx, e) {
    if (e.lit) glow(ctx, 0, 0, 30, 'rgba(150,180,255,0.35)');
    ctx.fillStyle = e.c; circ(ctx, 0, 0, 15); ctx.fill();
    ctx.save(); circ(ctx, 0, 0, 15); ctx.clip();
    ctx.fillStyle = e.c2;
    ctx.beginPath(); ctx.ellipse(-6, -5, 9, 5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, 7, 8, 4.5, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(-6, -8, 7, 4, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = e.c2; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 2, 25, 7.5, -0.28, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 2, 25, 7.5, -0.28, Math.PI + 0.15, Math.PI * 2 - 0.15); ctx.stroke();
  },
  kite(ctx, e) {
    ctx.strokeStyle = 'rgba(30,30,50,0.5)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-8, 28, 6, 32, -2, 42); ctx.stroke();
    const cols = [e.c, e.c2, '#ffd968', '#7fd069'];
    const pts = [[0, -22], [15, -2], [0, 18], [-15, -2]];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = cols[i];
      tri(ctx, 0, -2, pts[i][0], pts[i][1], pts[(i + 1) % 4][0], pts[(i + 1) % 4][1]); ctx.fill();
    }
    ctx.fillStyle = '#fff'; circ(ctx, 0, -2, 2.6); ctx.fill();
  },
  butterfly(ctx, e) {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = e.c;
      ctx.beginPath(); ctx.ellipse(dir * 10, -7, 10, 7, dir * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = e.c2;
      ctx.beginPath(); ctx.ellipse(dir * 9, 5, 8, 5.6, dir * -0.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff7e8'; circ(ctx, dir * 12, -8, 2.6); ctx.fill();
    }
    ctx.fillStyle = '#2c3448';
    ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 11, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 0, -12, 3.6); ctx.fill();
    ctx.strokeStyle = '#2c3448'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(-7, -20, -10, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(7, -20, 10, -18); ctx.stroke();
  },
  snowman(ctx, e) {
    shadow(ctx, 16);
    ctx.fillStyle = '#ffffff';
    circ(ctx, 0, 8, 13); ctx.fill(); circ(ctx, 0, -9, 9.5); ctx.fill();
    ctx.fillStyle = 'rgba(160,190,230,0.5)';
    ctx.beginPath(); ctx.ellipse(4, 10, 7, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2438'; circ(ctx, -3.4, -11, 1.5); ctx.fill(); circ(ctx, 3.4, -11, 1.5); ctx.fill();
    ctx.fillStyle = '#e07a2f'; tri(ctx, 0, -8.5, 11, -6.5, 0, -5.5); ctx.fill();
    ctx.fillStyle = e.c; rr(ctx, -9, -2.5, 18, 5, 2.5); ctx.fill();
    rr(ctx, 3, 1, 6, 11, 2.5); ctx.fill();
    ctx.fillStyle = '#2c3448'; rr(ctx, -7, -24, 14, 7, 2); ctx.fill(); rr(ctx, -10.5, -18, 21, 3, 1.5); ctx.fill();
    line(ctx, -11, 4, -21, -4, 2.6, '#5a4030'); line(ctx, 11, 4, 20, -6, 2.6, '#5a4030');
    ctx.fillStyle = '#1c2438';
    for (const y of [6, 11]) { circ(ctx, 0, y, 1.6); ctx.fill(); }
  },
  gift(ctx, e) {
    shadow(ctx, 16);
    ctx.fillStyle = e.c; rr(ctx, -15, -6, 30, 22, 3); ctx.fill();
    ctx.fillStyle = e.c2; rr(ctx, -17, -13, 34, 9, 3); ctx.fill();
    ctx.fillStyle = '#ffd968'; ctx.fillRect(-3, -13, 6, 29);
    ctx.strokeStyle = '#ffd968'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(-6.5, -17, 6, 4, -0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(6.5, -17, 6, 4, 0.5, 0, Math.PI * 2); ctx.stroke();
  },
  bench(ctx, e) {
    shadow(ctx, 24);
    ctx.fillStyle = e.c;
    rr(ctx, -23, -14, 46, 5.5, 2.5); ctx.fill();
    rr(ctx, -23, -6, 46, 5.5, 2.5); ctx.fill();
    rr(ctx, -24, 3, 48, 6, 2.5); ctx.fill();
    ctx.fillStyle = '#2c3448';
    rr(ctx, -20, 8, 5, 9, 2); ctx.fill(); rr(ctx, 15, 8, 5, 9, 2); ctx.fill();
    rr(ctx, -20, -14, 4, 18, 2); ctx.fill(); rr(ctx, 16, -14, 4, 18, 2); ctx.fill();
    if (e.variant === 1) { ctx.fillStyle = e.c2; rr(ctx, -8, -4, 16, 8, 2); ctx.fill(); }
  },
};

/** Paint one entity. `t` is seconds for gentle idle motion (bobbing boats, twinkles). */
export function paintEntity(ctx, e, t = 0) {
  const painter = PAINTERS[e.kind];
  if (!painter) return;
  ctx.save();
  const bob = e.bob ? Math.sin(t * 1.6 + e.x * 0.05) * 2.2 : 0;
  ctx.translate(e.x, e.y + bob);
  if (e.rot) ctx.rotate(e.rot);
  ctx.scale((e.flip ?? 1) * e.s, e.s);
  painter(ctx, e);
  ctx.restore();
}

/** Approximate on-panel radius of an entity, for hit circles and marker rings. */
export function entityRadius(e) {
  const base = { house: 30, boat: 30, stall: 32, dome: 32, train: 36, sign: 26, lantern: 24, tree: 26, pine: 26 };
  return (base[e.kind] ?? 22) * e.s;
}
