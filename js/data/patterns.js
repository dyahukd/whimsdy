/* MOTIF KERTAS — tiap fungsi menggambar di kertas w x h.
   c = [warna kertas, warna motif, warna aksen], s = ukuran motif (1 = normal) */
window.WD = window.WD || {};
(function () {
  const TAU = Math.PI * 2;
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot = (x, X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  // ulangi sesuatu dalam susunan selang-seling
  const tile = (w, h, st, f, sy = st) => { let r = 0; for (let y = 0; y < h + st; y += sy, r++) for (let X = (r % 2) * st / 2, i = 0; X < w + st; X += st, i++) f(X, y, i, r); };
  const icon = (x, id, X, Y, size, rot = 0) => { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(size / 100, size / 100); x.fill(WD.ICONS[id].p); x.restore(); };
  WD.fillIcon = icon;
  const icons = (list, step, size) => (x, w, h, c, s) => tile(w, h, step * s, (X, Y, i, r) => {
    const k = (i + r * 2) % list.length; x.fillStyle = c[1 + (i + r) % 2]; icon(x, list[k], X, Y, size * s, ((i * 7 + r * 5) % 5 - 2) * .14);
  }, step * s * .8);

  // motif dari gambar di art.js
  const arts = (list, step, size) => (x, w, h, c, s) => tile(w, h, step * s, (X, Y, i, r) => { const odd = (i + r) % 2; WD.drawArt(x, list[(i + r * 2) % list.length], X, Y, size * s, ((i * 7 + r * 5) % 5 - 2) * 8, c[1 + odd], c[2 - odd]); }, step * s * .72);
  // bercak tak beraturan
  const blob = (x, r, R, k = .2, n = 9) => { const p = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = r * (1 - k + R() * k * 2); return [Math.cos(a) * q, Math.sin(a) * q]; }); x.beginPath(); p.forEach((q, i) => { const m = p[(i + 1) % n], e = [(q[0] + m[0]) / 2, (q[1] + m[1]) / 2]; if (!i) { const l = p[n - 1]; x.moveTo((l[0] + q[0]) / 2, (l[1] + q[1]) / 2); } x.quadraticCurveTo(q[0], q[1], ...e); }); x.fill(); };
  const at = (x, X, Y, rot, f) => { x.save(); x.translate(X, Y); x.rotate(rot); f(); x.restore(); };

  const tex = (kind, k = 1, o) => (x, w, h, c, s) => x.drawImage(WD.texture(kind, w, h, { colors: c, scale: s * k, ...o }), 0, 0, w, h);
  WD.PATTERNS = {
    /* batu, kaca, emas: dilukis oleh core/texture.js */
    agate: { name: "Agate", f: tex("agate", .72, { seed: 8, edge: [.02, .26] }) },
    arcs: { name: "Gold arcs", f(x, w, h, c, s) { const r = Math.min(w, h); x.drawImage(WD.texture("arcs", w, h, { colors: c, scale: s * .8, edge: [1, 1], plane: Math.hypot(w, h) * .96 / h }), 0, 0, w, h); } },
    tiles: { name: "Glass tiles", f: tex("tiles", .86) },
    opal: { name: "Opal", f: tex("opal", .8) },
    foil: { name: "Gold leaf", f: tex("foil", 1.2) },
    goldpolka: { name: "Gold polkadot", f(x, w, h, c, s) { x.fillStyle = WD.metal(x); tile(w, h, 112 * s, (X, Y) => dot(x, X, Y, 22 * s), 56 * s); } },
    golddust: { name: "Gold dust", f(x, w, h, c, s) { const R = rng(31), n = w * h / (2300 * s * s), m = WD.metal(x, "glitter"); for (let i = 0; i < n; i++) { const r = R(); x.fillStyle = i % 4 ? m : c[1 + i % 2]; dot(x, R() * w, R() * h, (1.5 + r * r * 15) * s); } } },
    goldstars: { name: "Gold stars", f(x, w, h, c, s) { x.fillStyle = WD.metal(x); tile(w, h, 150 * s, (X, Y, i, r) => (i + r) % 3 ? dot(x, X, Y, 7 * s) : icon(x, "sparkle", X, Y, 74 * s), 75 * s); } },
    goldleo: { name: "Gold leopard", f: (x, w, h, c, s) => WD.PATTERNS.leopard.f(x, w, h, c, s, true) },
    /* macan: c = [warna bulu, warna totol, warna tengah totol] */
    leopard: { name: "Leopard", f(x, w, h, c, s, gold) { const ink = gold ? WD.metal(x) : c[1], R = rng(1234), st = 122 * s; x.lineCap = "round"; x.lineJoin = "round"; tile(w + st, h + st, st, (X, Y) => {
      const r = st * (.25 + R() * .09); at(x, X + (R() - .5) * st * .3, Y + (R() - .5) * st * .25, R() * TAU, () => {
        x.scale(1, .72 + R() * .26); x.fillStyle = c[2]; blob(x, r * .98, R, .1); x.strokeStyle = ink; const n = 2 + (R() * 2.6 | 0), a0 = R() * TAU;
        for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, len = TAU / n * (.5 + R() * .2); x.lineWidth = r * (.34 + R() * .22); x.beginPath(); for (let t = 0; t <= 6; t++) { const b = a + len * t / 6, q = r * (.92 + R() * .16); x.lineTo(Math.cos(b) * q, Math.sin(b) * q); } x.stroke(); }
      }); x.fillStyle = ink; at(x, X + st / 2, Y + st * .3 + (R() - .5) * st * .1, R() * 3, () => { x.scale(1, .6); blob(x, st * (.05 + R() * .05), R, .25, 6); }); }, st * .84); } },
    heartleo: { name: "Heart leopard", f(x, w, h, c, s) { const R = rng(99), st = 142 * s; tile(w + st, h + st, st, (X, Y) => { at(x, X + (R() - .5) * st * .2, Y + (R() - .5) * st * .2, (R() - .5) * .9, () => { const k = st * (.0058 + R() * .0016); x.scale(k, k); x.fillStyle = c[2]; x.fill(WD.ICONS.heart.p); x.strokeStyle = c[1]; x.lineWidth = 17; x.lineCap = x.lineJoin = "round"; x.setLineDash([46 + R() * 34, 34]); x.lineDashOffset = R() * 100; x.stroke(WD.ICONS.heart.p); }); x.fillStyle = c[1]; dot(x, X + st / 2, Y + st * .3, st * (.035 + R() * .035)); }, st * .82); } },
    cheetah: { name: "Cheetah", f(x, w, h, c, s) { const R = rng(7), st = 74 * s; tile(w, h, st, (X, Y, i, r) => { x.fillStyle = c[(i * 3 + r) % 5 ? 1 : 2]; at(x, X + (R() - .5) * st * .4, Y + (R() - .5) * st * .3, R() * 3, () => { x.scale(1, .68); blob(x, st * (.17 + R() * .13), R, .22, 7); }); }, st * .72); } },
    zebra: { name: "Zebra", f(x, w, h, c, s) { let k = 0; for (let Y = -60 * s; Y < h + 60 * s; Y += 66 * s, k++) { x.fillStyle = c[1]; x.beginPath(); const u = X => Y + Math.sin(X / (95 * s) + k * .9) * 24 * s, t = X => Math.max(0, (13 + 17 * Math.sin(X / (120 * s) + k * 2.1)) * s); for (let X = -10; X <= w + 10; X += 10) x.lineTo(X, u(X) - t(X)); for (let X = w + 10; X >= -10; X -= 10) x.lineTo(X, u(X) + t(X) * .8); x.fill(); } } },
    cow: { name: "Cow", f(x, w, h, c, s) { const R = rng(42), st = 270 * s; tile(w + st, h + st, st, (X, Y, i, r) => { x.fillStyle = c[1 + ((i + r) % 4 === 3 ? 1 : 0)]; at(x, X + (R() - .5) * 60 * s, Y + (R() - .5) * 50 * s, R() * TAU, () => { x.scale(1, .7); blob(x, st * (.2 + R() * .14), R, .3, 8); }); }, st * .6); } },
    /* negeri dongeng */
    dream: { name: "Daydream", f: arts(["cloud", "star", "moon", "heart"], 235, 150) },
    garden: { name: "Fairy garden", f: arts(["mushroom", "daisy", "butterfly", "tulip", "snail"], 225, 146) },
    tea: { name: "Tea party", f: arts(["teacup", "strawberry", "cupcake", "heart"], 230, 150) },
    ribbons: { name: "Ribbon rain", f: arts(["bow"], 190, 128) },
    sea: { name: "Mermaid bay", f: arts(["shell", "jelly", "star"], 220, 140) },
    cubs: { name: "Leopard cubs", f: arts(["cub", "bow", "cub", "heart"], 215, 140) },
    spell: { name: "Spell book", f: arts(["potion", "wand", "moon", "crown"], 225, 148) },
    lolly: { name: "Lollipop swirls", f(x, w, h, c, s) { const st = 220 * s; tile(w, h, st, (X, Y, i, r) => { const q = (i + r) % 2; x.fillStyle = c[1 + q]; dot(x, X, Y, 82 * s); x.strokeStyle = c[2 - q]; x.lineWidth = 15 * s; x.lineCap = "round"; x.beginPath(); for (let a = 0; a < 15; a += .2) x.lineTo(X + Math.cos(a + i) * a * 4.7 * s, Y + Math.sin(a + i) * a * 4.7 * s); x.stroke(); }, st * .5); } },
    scales: { name: "Mermaid scales", f(x, w, h, c, s) { const q = 120 * s, dy = q * .42; for (let r = Math.ceil(h / dy) + 1; r >= -1; r--) for (let X = (r & 1) * q / 2 - q; X < w + q; X += q) { const Y = r * dy; x.fillStyle = c[1]; dot(x, X, Y, q * .52); x.fillStyle = c[0]; dot(x, X, Y, q * .43); x.fillStyle = c[2]; dot(x, X, Y, q * .3); x.fillStyle = c[0]; dot(x, X, Y, q * .15); } } },
    plain: { name: "Plain", f() {} },
    polka: { name: "Polkadot", f(x, w, h, c, s) { x.fillStyle = c[1]; tile(w, h, 110 * s, (X, Y) => dot(x, X, Y, 24 * s), 55 * s); } },
    bigpolka: { name: "Big polkadot", f(x, w, h, c, s) { x.fillStyle = c[1]; tile(w, h, 230 * s, (X, Y) => dot(x, X, Y, 72 * s), 115 * s); } },
    pindot: { name: "Pin dot", f(x, w, h, c, s) { x.fillStyle = c[1]; tile(w, h, 52 * s, (X, Y) => dot(x, X, Y, 8 * s), 26 * s); } },
    duopolka: { name: "Two-colour dots", f(x, w, h, c, s) { tile(w, h, 130 * s, (X, Y, i, r) => { x.fillStyle = c[1 + r % 2]; dot(x, X, Y, (r % 2 ? 16 : 34) * s); }, 65 * s); } },
    ombredot: { name: "Ombre dots", f(x, w, h, c, s) { x.fillStyle = c[1]; tile(w, h, 80 * s, (X, Y) => dot(x, X, Y, Math.max(2, 38 * s * Math.min(1, Y / h + .06))), 40 * s); } },
    donut: { name: "Ring dots", f(x, w, h, c, s) { tile(w, h, 170 * s, (X, Y, i, r) => { x.fillStyle = c[1]; dot(x, X, Y, 50 * s); x.fillStyle = c[2]; dot(x, X, Y, 22 * s); }, 85 * s); } },
    confetti: { name: "Confetti", f(x, w, h, c, s) { const R = rng(77), n = w * h / (3600 * s * s); for (let i = 0; i < n; i++) { x.fillStyle = c[1 + i % 2]; dot(x, R() * w, R() * h, (5 + R() * 15) * s); } } },
    gingham: { name: "Gingham", f(x, w, h, c, s) { const q = 64 * s; x.fillStyle = c[1]; x.globalAlpha = .5; for (let X = 0; X < w; X += q * 2) x.fillRect(X, 0, q, h); for (let Y = 0; Y < h; Y += q * 2) x.fillRect(0, Y, w, q); x.globalAlpha = 1; } },
    checker: { name: "Checkerboard", f(x, w, h, c, s) { const q = 90 * s; x.fillStyle = c[1]; for (let r = 0; r * q < h; r++) for (let i = r % 2; i * q < w; i += 2) x.fillRect(i * q, r * q, q, q); } },
    stripes: { name: "Candy stripes", f(x, w, h, c, s) { const q = 60 * s; x.fillStyle = c[1]; for (let X = 0; X < w; X += q * 2) x.fillRect(X, 0, q, h); } },
    diagonal: { name: "Diagonal", f(x, w, h, c, s) { const q = 60 * s; x.lineWidth = q; for (let X = -h, i = 0; X < w + h; X += q * 2.83, i++) { x.strokeStyle = c[1 + i % 2]; x.beginPath(); x.moveTo(X, h + q); x.lineTo(X + h + q, 0); x.stroke(); } } },
    sunburst: { name: "Sunburst", f(x, w, h, c) { const R = w + h; for (let i = 0; i < 32; i++) { if (i % 2) continue; x.fillStyle = c[1 + (i / 2) % 2]; x.beginPath(); x.moveTo(w / 2, h * .5); x.arc(w / 2, h * .5, R, i * TAU / 32, (i + 1) * TAU / 32); x.fill(); } } },
    waves: { name: "Groovy waves", f(x, w, h, c, s) { const q = 54 * s; x.lineWidth = q; for (let k = -4, i = 0; k * q < w + 4 * q; k += 1.5, i++) { if (i % 3 === 0) continue; x.strokeStyle = c[i % 3]; x.beginPath(); for (let Y = -10; Y <= h + 10; Y += 10) x.lineTo(k * q + Math.sin(Y / (150 * s)) * q * 1.3, Y); x.stroke(); } } },
    seventies: { name: "Retro arches", f(x, w, h, c, s) { const q = 190 * s; tile(w + q, h + q, q, (X, Y) => { [[.5, 1], [.38, 0], [.26, 2], [.13, 0]].forEach(([r, k]) => { x.fillStyle = c[k]; dot(x, X, Y, q * r); }); }, q * .5); } },
    argyle: { name: "Argyle", f(x, w, h, c, s) { const a = 150 * s; tile(w, h, a, (X, Y, i, r) => { x.fillStyle = c[1 + r % 2]; x.beginPath(); x.moveTo(X, Y - a * .7); x.lineTo(X + a / 2, Y); x.lineTo(X, Y + a * .7); x.lineTo(X - a / 2, Y); x.fill(); }, a * 1.4); } },
    grid: { name: "Notebook", f(x, w, h, c, s) { const q = 56 * s; x.strokeStyle = c[1]; x.lineWidth = 3; x.beginPath(); for (let X = q / 2; X < w; X += q) { x.moveTo(X, 0); x.lineTo(X, h); } for (let Y = q / 2; Y < h; Y += q) { x.moveTo(0, Y); x.lineTo(w, Y); } x.stroke(); } },
    hearts: { name: "Hearts", f: icons(["heart"], 130, 66) },
    stars: { name: "Stars", f: icons(["star", "sparkle"], 140, 70) },
    flowers: { name: "Flowers", f(x, w, h, c, s) { tile(w, h, 170 * s, (X, Y, i, r) => { x.fillStyle = c[1]; icon(x, "flower", X, Y, 100 * s, i); x.fillStyle = c[2]; dot(x, X, Y, 12 * s); }, 85 * s); } },
    bows: { name: "Bows", f: icons(["bow"], 170, 88) },
    fruit: { name: "Fruit salad", f: icons(["cherry", "strawberry"], 170, 90) },
    pond: { name: "Lily pond", f(x, w, h, c, s) { const R = rng(5); tile(w, h, 230 * s, (X, Y, i, r) => { const a = R() * 6; x.fillStyle = c[1]; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, (55 + R() * 32) * s, a, a + 5.7); x.fill(); if ((i + r) % 2) { x.fillStyle = c[2]; icon(x, "lily", X, Y - 8 * s, 80 * s); } }, 125 * s); } },
    night: { name: "Night sky", f(x, w, h, c, s) { const R = rng(21), n = w * h / 9000; x.fillStyle = c[1]; for (let i = 0; i < n; i++) dot(x, R() * w, R() * h, 1.5 + R() * 4); for (let i = 0; i < n / 9; i++) { x.fillStyle = c[1 + i % 2]; icon(x, i % 5 ? "sparkle" : "moon", R() * w, R() * h, (28 + R() * 50) * s); } } },
    clouds: { name: "Clouds", f: icons(["cloud"], 220, 140) },
    friends: { name: "Little friends", f: icons(["bunny", "cat", "bear"], 170, 88) },
    forest: { name: "Forest floor", f: icons(["mushroom", "clover", "flower"], 165, 86) },
    space: { name: "Space trip", f: icons(["planet", "alien", "star", "moon"], 180, 92) },
    dotheart: { name: "Dotted hearts", f(x, w, h, c, s) { const st = 270 * s; tile(w, h, st, (X, Y, i, r) => { x.fillStyle = c[1 + r % 2]; const d = WD.dotCells({ icon: "heart", grid: 13 }); d.cells.forEach(q => { if (q.v > .5) dot(x, X + (q.x - 6) * 13 * s, Y + (q.y - 6) * 13 * s, 5.2 * s); }); }, st * .5); } },
  };

  /* HIASAN PINGGIR — berjejer keliling kertas */
  const around = (w, h, step, inset, f) => {
    const a = w - 2 * inset, b = h - 2 * inset, nx = Math.round(a / step), ny = Math.round(b / step); let k = 0;
    for (let i = 0; i < nx; i++) f(inset + a * i / nx, inset, k++, 0);
    for (let i = 0; i < ny; i++) f(w - inset, inset + b * i / ny, k++, 1);
    for (let i = 0; i < nx; i++) f(w - inset - a * i / nx, h - inset, k++, 0);
    for (let i = 0; i < ny; i++) f(inset, h - inset - b * i / ny, k++, 1);
  };
  const trimIcon = (id, step, size) => (x, w, h, c) => around(w, h, step, 40, (X, Y, k) => { x.fillStyle = c[1 + k % 2]; icon(x, id, X, Y, size); });
  const spiral = (x, X, Y, r, dir, rot, lw) => { x.lineWidth = lw; x.lineCap = "round"; x.beginPath(); for (let a = 0; a < 11; a += .2) x.lineTo(X + Math.cos(a * dir + rot) * a * r / 11, Y + Math.sin(a * dir + rot) * a * r / 11); x.stroke(); };
  WD.TRIMS = { // f = di bawah foto, over = di atas foto
    none: { name: "None", f() {} },
    gilded: { name: "Torn gold edge", f(x, w, h) { const R = rng(17), p = new Path2D(); p.rect(0, 0, w, h); const side = (n, f) => { let d = 26; for (let i = 0; i <= n; i++) { d = Math.max(12, Math.min(52, d + (R() - .5) * 20)); p.lineTo(...f(i / n, d + (R() - .5) * 7)); } }; p.moveTo(26, 26); side(w / 16 | 0, (t, d) => [26 + t * (w - 52), d]); side(h / 16 | 0, (t, d) => [w - d, 26 + t * (h - 52)]); side(w / 16 | 0, (t, d) => [w - 26 - t * (w - 52), h - d]); side(h / 16 | 0, (t, d) => [d, h - 26 - t * (h - 52)]); p.closePath(); x.fillStyle = WD.metal(x); x.fill(p, "evenodd"); for (let i = 0; i < (w + h) / 26; i++) { const t = R(), v = R() < .5, e = 40 + R() * R() * 46; v ? dot(x, t * w, R() < .5 ? e : h - e, 1.5 + R() * 4) : dot(x, R() < .5 ? e : w - e, t * h, 1.5 + R() * 4); } } },
    goldline: { name: "Fine gold line", f(x, w, h) { x.strokeStyle = WD.metal(x); x.lineWidth = 6; x.strokeRect(30, 30, w - 60, h - 60); x.lineWidth = 2.5; x.strokeRect(42, 42, w - 84, h - 84); } },
    drip: { name: "Icing drip", f(x, w, h, c) { const p = new Path2D(), R = rng(3), n = Math.round(w / 95), q = w / n; p.moveTo(0, 0); p.lineTo(0, 30); for (let i = 0; i < n; i++) { const X = i * q, d = 48 + R() * 30; p.lineTo(X, d); p.arc(X + q * .27, d, q * .27, Math.PI, 0, true); p.lineTo(X + q * .54, 34); p.arc(X + q * .77, 34, q * .23, Math.PI, 0); } p.lineTo(w, 0); x.fillStyle = "rgba(60,15,63,.16)"; x.save(); x.translate(0, 8); x.fill(p); x.restore(); x.fillStyle = c[2]; x.fill(p); for (let i = 0; i < w / 26; i++) { x.fillStyle = [c[1], "#ffffff"][i % 2]; x.save(); x.translate(R() * w, 8 + R() * 26); x.rotate(R() * 3); x.beginPath(); x.roundRect(-9, -3.4, 18, 7, 4); x.fill(); x.restore(); } } },
    lace: { name: "Lace edge", f(x, w, h, c) { around(w, h, 62, 0, (X, Y) => { x.fillStyle = c[2]; dot(x, X, Y, 46); }); around(w, h, 62, 0, (X, Y) => { x.fillStyle = c[0]; dot(x, X, Y, 15); }); around(w, h, 31, 34, (X, Y) => { x.fillStyle = c[0]; dot(x, X, Y, 4); }); } },
    cornerbows: { name: "Corner bows", f() {}, over(x, w, h, c) { const s = Math.min(w, h) * .24; [[0, 0, -32], [1, 0, 32], [0, 1, -20], [1, 1, 20]].forEach(([i, j, r]) => WD.drawArt(x, "bow", i ? w - s * .42 : s * .42, j ? h - s * .42 : s * .42, s, r, c[2], c[1], 4)); } },
    swirls: { name: "Fairytale swirls", f() {}, over(x, w, h, c) { const s = Math.min(w, h) * .13; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => { x.save(); x.translate(i * w, j * h); x.scale(i ? -1 : 1, j ? -1 : 1); [["#ffffff", 24], [c[2], 13]].forEach(([col, lw]) => { x.strokeStyle = col; spiral(x, s * .78, s * .78, s * .5, 1, 1.2, lw); spiral(x, s * 1.75, s * .42, s * .3, -1, 2.4, lw); spiral(x, s * .42, s * 1.75, s * .3, 1, -.8, lw); }); x.restore(); WD.drawArt(x, "heart", i ? w - s * 1.32 : s * 1.32, j ? h - s * 1.32 : s * 1.32, s * .8, 0, c[1], c[2], 4); }); } },
    garland: { name: "Star garland", f() {}, over(x, w, h, c) { const n = Math.max(3, Math.round(w / 260)), q = w / n; x.strokeStyle = "#ffffff"; x.lineWidth = 7; x.beginPath(); for (let i = 0; i < n; i++) { x.moveTo(i * q, 6); x.quadraticCurveTo((i + .5) * q, 110, (i + 1) * q, 6); } x.stroke(); for (let i = 0; i < n; i++) { WD.drawArt(x, i % 2 ? "heart" : "star", (i + .5) * q, 72, 104, i % 2 ? 6 : -8, c[1 + i % 2], c[2 - i % 2], 4); if (i) WD.drawArt(x, "bow", i * q, 22, 78, 0, c[2], c[1], 4); } } },
    bulbs: { name: "Light bulbs", f(x, w, h, c) { around(w, h, 78, 40, (X, Y, k) => { x.fillStyle = c[2]; x.globalAlpha = .35; dot(x, X, Y, 25); x.globalAlpha = 1; dot(x, X, Y, 15); x.fillStyle = "#fff"; dot(x, X - 4, Y - 4, 5); }); } },
    film: { name: "Film holes", f(x, w, h, c) { x.fillStyle = c[2]; const v = h >= w, L = v ? h : w; for (let t = 24; t < L - 20; t += 62) [24, (v ? w : h) - 52].forEach(o => { x.beginPath(); v ? x.roundRect(o, t, 28, 36, 7) : x.roundRect(t, o, 36, 28, 7); x.fill(); }); } },
    stitch: { name: "Stitches", f(x, w, h, c) { x.strokeStyle = c[2]; x.lineWidth = 8; x.lineCap = "round"; x.setLineDash([26, 22]); x.strokeRect(36, 36, w - 72, h - 72); x.setLineDash([]); } },
    dots: { name: "Dotted line", f(x, w, h, c) { x.fillStyle = c[2]; around(w, h, 40, 38, (X, Y) => dot(x, X, Y, 10)); } },
    hearts: { name: "Heart chain", f: trimIcon("heart", 84, 50) },
    stars: { name: "Star chain", f: trimIcon("star", 88, 56) },
    flowers: { name: "Daisy chain", f: trimIcon("flower", 84, 62) },
    bows: { name: "Ribbon bows", f: trimIcon("bow", 120, 74) },
  };
  WD.drawPaper = function (x, w, h, st) {
    x.fillStyle = st.colors[0]; x.fillRect(0, 0, w, h);
    (WD.PATTERNS[st.pattern] || WD.PATTERNS.plain).f(x, w, h, st.colors, st.scale);
    (WD.TRIMS[st.trim] || WD.TRIMS.none).f(x, w, h, st.colors);
    if (st.overNow) WD.TRIMS[st.trim].over?.(x, w, h, st.colors);
  };
})();
