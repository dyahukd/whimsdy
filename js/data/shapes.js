/* BENTUK
   WD.ICONS  : gambar kecil di kotak -50..50, dipakai motif frame DAN stiker
   WD.SHAPES : bentuk lubang foto       WD.EDGES : bentuk pinggir kertas */
window.WD = window.WD || {};
(function () {
  const P = d => new Path2D(d);
  const ell = (p, x, y, rx, ry = rx, rot = 0) => { p.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); p.ellipse(x, y, rx, ry, rot, 0, 7); return p; };
  const make = f => { const p = new Path2D(); f(p); return p; };
  const poly = (p, pts, r = 0) => {
    // samakan arah putaran supaya bentuk yang bertumpuk tidak bolong
    if (pts.reduce((t, q, i) => { const k = pts[(i + 1) % pts.length]; return t + q[0] * k[1] - k[0] * q[1]; }, 0) < 0) pts = [...pts].reverse();
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = mid(pts[n - 1], pts[0]);
    p.moveTo(...s);
    for (let i = 0; i < n; i++) { p.arcTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]), r); p.lineTo(...mid(pts[i], pts[(i + 1) % n])); }
    p.closePath(); return p;
  };
  const starPts = (n, R, r, rot = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => {
    const a = rot + i * Math.PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q];
  });
  const HEART = "M0 44C-64 2-48-42-23-42C-9-42 0-31 0-23C0-31 9-42 23-42C48-42 64 2 0 44Z";
  const SPARK = "M0-50C5-14 14-5 50 0C14 5 5 14 0 50C-5 14-14 5-50 0C-14-5-5-14 0-50Z";

  // p = badan, h = bagian yang dilubangi (mata, biji, dll)
  WD.ICONS = {
    star: { p: make(p => poly(p, starPts(5, 52, 25), 6)) },
    sparkle: { p: P(SPARK) },
    heart: { p: P(HEART) },
    moon: { p: P("M10-46A47 47 0 1 0 46 14A38 38 0 0 1 10-46Z") },
    flower: { p: make(p => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4; ell(p, Math.cos(a) * 27, Math.sin(a) * 27, 20); } ell(p, 0, 0, 20); }), h: make(p => ell(p, 0, 0, 10)) },
    bow: { p: make(p => { poly(p, [[0, -4], [-48, -36], [-48, 24]], 10); poly(p, [[0, -4], [48, -36], [48, 24]], 10); poly(p, [[-2, 0], [-28, 42], [-10, 40]], 3); poly(p, [[2, 0], [28, 42], [10, 40]], 3); ell(p, 0, -5, 11, 12); }), h: make(p => { ell(p, -28, -6, 8, 3.5, .1); ell(p, 28, -6, 8, 3.5, -.1); }) },
    butterfly: { p: make(p => { ell(p, -25, -16, 27, 19, .65); ell(p, 25, -16, 27, 19, -.65); ell(p, -19, 21, 19, 14, -.7); ell(p, 19, 21, 19, 14, .7); ell(p, 0, 2, 4, 27); }), h: make(p => { ell(p, -29, -19, 8); ell(p, 29, -19, 8); ell(p, -20, 22, 5); ell(p, 20, 22, 5); }) },
    cherry: { p: make(p => { ell(p, -21, 26, 20); ell(p, 23, 22, 20); poly(p, [[-23, 10], [6, -44], [12, -40], [-17, 10]]); poly(p, [[20, 6], [5, -42], [11, -44], [26, 6]]); ell(p, 28, -36, 21, 9, .2); }), h: make(p => { ell(p, -28, 19, 4.5); ell(p, 16, 15, 4.5); }) },
    bunny: { p: make(p => { ell(p, -16, -24, 10, 25, -.14); ell(p, 16, -24, 10, 25, .14); ell(p, 0, 20, 34, 27); }), h: make(p => { ell(p, -13, 16, 4); ell(p, 13, 16, 4); ell(p, 0, 25, 3.5, 2.5); }) },
    cat: { p: make(p => { poly(p, [[-40, -44], [-38, 6], [-4, -20]], 5); poly(p, [[40, -44], [38, 6], [4, -20]], 5); ell(p, 0, 10, 42, 33); }), h: make(p => { ell(p, -16, 6, 4.5, 6); ell(p, 16, 6, 4.5, 6); ell(p, 0, 18, 4, 3); }) },
    bear: { p: make(p => { ell(p, -29, -27, 16); ell(p, 29, -27, 16); ell(p, 0, 5, 42, 38); }), h: make(p => { ell(p, -15, -3, 4.5); ell(p, 15, -3, 4.5); ell(p, 0, 13, 7, 5); }) },
    alien: { p: P("M0 48C-20 40-44 10-42-14C-40-38-20-48 0-48C20-48 40-38 42-14C44 10 20 40 0 48Z"), h: make(p => { ell(p, -18, 0, 14, 8.5, .7); ell(p, 18, 0, 14, 8.5, -.7); }) },
    ghost: { p: P("M-34 46V-10C-34-34-18-48 0-48C18-48 34-34 34-10V46L20 34L8 46L-6 34L-20 46Z"), h: make(p => { ell(p, -12, -12, 5, 7); ell(p, 12, -12, 5, 7); ell(p, 0, 6, 5); }) },
    smile: { p: make(p => ell(p, 0, 0, 46)), h: make(p => { ell(p, -15, -12, 5, 8); ell(p, 15, -12, 5, 8); p.addPath(P("M-26 10C-18 34 18 34 26 10C16 23-16 23-26 10Z")); }) },
    cloud: { p: make(p => { ell(p, -24, 8, 22); ell(p, 4, -8, 28); ell(p, 30, 11, 18); p.rect(-26, 8, 56, 21); }) },
    bolt: { p: make(p => poly(p, [[12, -50], [-28, 8], [-3, 8], [-12, 50], [28, -12], [3, -12]], 3)) },
    crown: { p: make(p => { poly(p, [[-44, -26], [-34, 34], [34, 34], [44, -26], [20, 0], [0, -38], [-20, 0]], 3); ell(p, -44, -28, 6); ell(p, 44, -28, 6); ell(p, 0, -40, 6); }), h: make(p => { ell(p, 0, 18, 5); ell(p, -19, 18, 4); ell(p, 19, 18, 4); }) },
    planet: { p: make(p => { ell(p, 0, 0, 29); ell(p, 0, 0, 50, 14, -.4); }), h: make(p => { ell(p, -34, 14, 9, 3, -.4); ell(p, 34, -14, 9, 3, -.4); ell(p, -8, -12, 5); }) },
    clover: { p: make(p => { [[-15, -15], [15, -15], [-15, 15], [15, 15]].forEach(([x, y]) => { ell(p, x * 1.45, y * .95, 14); ell(p, x * .95, y * 1.45, 14); }); ell(p, 0, 0, 14); poly(p, [[-2, 0], [10, 50], [16, 48], [4, 0]]); }) },
    mushroom: { p: P("M-48 6C-48-28-24-46 0-46C24-46 48-28 48 6C48 12 40 14 18 14C16 26 18 32 22 40C22 48-22 48-22 40C-18 32-16 26-18 14C-40 14-48 12-48 6Z"), h: make(p => { ell(p, -22, -12, 8); ell(p, 8, -26, 8); ell(p, 27, -5, 6); }) },
    strawberry: { p: make(p => { p.addPath(P("M0 48C-26 36-42 8-38-10C-34-26-14-24 0-20C14-24 34-26 38-10C42 8 26 36 0 48Z")); poly(p, [[0, -48], [6, -30], [28, -36], [18, -20], [0, -14], [-18, -20], [-28, -36], [-6, -30]], 2); }), h: make(p => [[-20, 0], [0, 4], [20, 0], [-11, 18], [11, 18], [0, 32]].forEach(([x, y]) => ell(p, x, y, 3, 4))) },
    lily: { p: make(p => { [-1.2, -.6, 0, .6, 1.2].forEach(a => ell(p, Math.sin(a) * 25, 14 - Math.cos(a) * 30, 9.5, 30, a)); ell(p, 0, 34, 40, 8); }) },
    fish: { p: make(p => { ell(p, -8, 0, 36, 22); poly(p, [[18, 0], [50, -24], [42, 0], [50, 24]], 4); }), h: make(p => { ell(p, -26, -5, 4.5); ell(p, 0, 0, 2.5, 11); }) },
    candy: { p: make(p => { ell(p, 0, 0, 24); poly(p, [[14, 0], [50, -24], [42, 0], [50, 24]], 3); poly(p, [[-14, 0], [-50, -24], [-42, 0], [-50, 24]], 3); }), h: make(p => { ell(p, -7, 0, 3, 15, .4); ell(p, 7, 0, 3, 15, .4); }) },
    music: { p: make(p => { ell(p, -22, 32, 15, 11, -.3); ell(p, 26, 24, 15, 11, -.3); p.rect(-14, -40, 7, 74); p.rect(34, -48, 7, 74); poly(p, [[-14, -40], [41, -48], [41, -30], [-14, -22]]); }) },
    gem: { p: make(p => poly(p, [[-28, -34], [28, -34], [48, -10], [0, 44], [-48, -10]], 3)), h: P("M-46-11H46V-8H-46ZM-18-8L0 38L-14-8ZM18-8L0 38L14-8Z") },
    tulip: { p: make(p => { p.addPath(P("M0 8C-30 8-30-20-26-46L-12-30L0-50L12-30L26-46C30-20 30 8 0 8Z")); p.rect(-3, 0, 6, 50); ell(p, -16, 34, 17, 7, .6); ell(p, 16, 34, 17, 7, -.6); }) },
  };
  WD.STAR_POINTS = starPts; WD.roundPoly = poly;

  /* Pinggir berulang: scallop (gelombang keluar), stamp (gigitan perangko), wave, zigzag */
  WD.edgePath = function (x, y, w, h, kind, size) {
    const p = new Path2D();
    if (kind === "straight") { p.rect(x, y, w, h); return p; }
    if (kind === "round") { p.roundRect(x, y, w, h, size * 1.6); return p; }
    const d = kind === "stamp" ? 0 : size / 2;
    x += d; y += d; w -= 2 * d; h -= 2 * d;
    const sides = [[x, y, w, 0], [x + w, y, h, Math.PI / 2], [x + w, y + h, w, Math.PI], [x, y + h, h, -Math.PI / 2]];
    p.moveTo(x, y);
    for (const [sx, sy, len, a] of sides) {
      const n = Math.max(2, Math.round(len / size)), st = len / n, c = Math.cos(a), s = Math.sin(a);
      const at = (t, out) => [sx + c * t + s * out, sy + s * t - c * out];
      for (let i = 0; i < n; i++) {
        const m = (i + .5) * st;
        if (kind === "scallop") p.arc(...at(m, 0), st / 2, a + Math.PI, a, false);
        else if (kind === "stamp") p.arc(...at(m, 0), st * .3, a + Math.PI, a, true);
        else if (kind === "zigzag") { p.lineTo(...at(m, d)); p.lineTo(...at(m + st / 2, 0)); }
        else if (kind === "wave") { p.quadraticCurveTo(...at(i * st + st * .25, d), ...at(m, 0)); p.quadraticCurveTo(...at(i * st + st * .75, -d), ...at((i + 1) * st, 0)); }
      }
    }
    p.closePath(); return p;
  };
  WD.EDGES = [["straight", "Straight"], ["round", "Rounded"], ["scallop", "Scallop"], ["stamp", "Stamp"], ["wave", "Wavy"], ["zigzag", "Zigzag"]];

  /* Lubang foto. f(w,h) -> Path2D berpusat di 0,0. max = rasio sisi paling lonjong */
  const scaled = (path, w, h, k = 1) => { const q = new Path2D(); q.addPath(path, new DOMMatrix().scale(w / 100 * k, h / 100 * k)); return q; };
  const polar = (w, h, r) => make(p => { for (let i = 0; i <= 240; i++) { const a = i / 240 * Math.PI * 2, q = r(a); p[i ? "lineTo" : "moveTo"](Math.cos(a) * q * w / 2, Math.sin(a) * q * h / 2); } p.closePath(); });
  const edge = (k, s) => (w, h) => WD.edgePath(-w / 2, -h / 2, w, h, k, Math.min(w, h) * s);
  WD.SHAPES = [
    { id: "rounded", name: "Soft square", f: (w, h) => make(p => p.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * .09)) },
    { id: "rect", name: "Square", f: (w, h) => make(p => p.rect(-w / 2, -h / 2, w, h)) },
    { id: "heart", name: "Heart", max: 1.2, f: (w, h) => scaled(P(HEART), w, h, 1.08) },
    { id: "star", name: "Star", max: 1.12, f: (w, h) => scaled(make(p => poly(p, starPts(5, 56, 33), 9)), w, h) },
    { id: "flower", name: "Flower", max: 1.25, f: (w, h) => polar(w, h, a => .86 + .14 * Math.cos(6 * a)) },
    { id: "daisy", name: "Daisy", max: 1.25, f: (w, h) => polar(w, h, a => .8 + .2 * Math.pow(Math.abs(Math.cos(5 * a)), .6)) },
    { id: "cloud", name: "Cloud", max: 1.6, f: (w, h) => make(p => { const e = (x, y, a, b) => ell(p, x * w, y * h, a * w, b * h); e(-.28, .1, .22, .34); e(-.1, -.14, .24, .36); e(.16, -.1, .22, .36); e(.3, .12, .2, .32); e(0, .2, .3, .3); }) },
    { id: "arch", name: "Arch", f: (w, h) => make(p => { const r = Math.min(w / 2, h * .6); p.moveTo(-w / 2, h / 2); p.lineTo(-w / 2, -h / 2 + r); p.ellipse(0, -h / 2 + r, w / 2, r, 0, Math.PI, 0); p.lineTo(w / 2, h / 2); p.closePath(); }) },
    { id: "circle", name: "Circle", max: 1, f: (w, h) => make(p => ell(p, 0, 0, w / 2, h / 2)) },
    { id: "oval", name: "Oval", f: (w, h) => make(p => ell(p, 0, 0, w / 2, h / 2)) },
    { id: "scallop", name: "Biscuit", f: edge("scallop", .13) },
    { id: "stamp", name: "Stamp", f: edge("stamp", .085) },
    { id: "wave", name: "Wobble", f: edge("wave", .2) },
    { id: "tv", name: "Old TV", f: (w, h) => polar(w, h, a => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 4.5) + Math.pow(Math.abs(Math.sin(a)), 4.5), 1 / 4.5)) },
    { id: "ticket", name: "Ticket", f: (w, h) => make(p => { const r = Math.min(w, h) * .13, a = w / 2, b = h / 2; p.moveTo(-a + r, -b); p.lineTo(a - r, -b); p.arc(a, -b, r, Math.PI, Math.PI / 2, true); p.lineTo(a, b - r); p.arc(a, b, r, -Math.PI / 2, Math.PI, true); p.lineTo(-a + r, b); p.arc(-a, b, r, 0, -Math.PI / 2, true); p.lineTo(-a, -b + r); p.arc(-a, -b, r, Math.PI / 2, 0, true); p.closePath(); }) },
    { id: "plaque", name: "Fairytale", f: (w, h) => make(p => { const a = w / 2, b = h / 2, r = Math.min(w, h) * .16; p.rect(-a + r, -b, w - 2 * r, h); p.rect(-a, -b + r, w, h - 2 * r); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => ell(p, x * (a - r), y * (b - r), r * .8)); }) },
    { id: "bear", name: "Bear", max: 1.15, f: (w, h) => scaled(make(p => { ell(p, -31, -31, 18); ell(p, 31, -31, 18); ell(p, 0, 5, 49, 44); }), w, h) },
    { id: "cat", name: "Cat", max: 1.2, f: (w, h) => scaled(make(p => { poly(p, [[-47, -52], [-46, 8], [-2, -26]], 7); poly(p, [[47, -52], [46, 8], [2, -26]], 7); ell(p, 0, 8, 49, 41); }), w, h) },
    { id: "bunny", name: "Bunny", max: 1, f: (w, h) => scaled(make(p => { ell(p, -20, -28, 12, 23, -.12); ell(p, 20, -28, 12, 23, .12); ell(p, 0, 14, 46, 36); }), w, h) },
    { id: "butterfly", name: "Butterfly", max: 1.3, f: (w, h) => scaled(make(p => { ell(p, -24, -15, 28, 27, .6); ell(p, 24, -15, 28, 27, -.6); ell(p, -19, 22, 24, 22, -.6); ell(p, 19, 22, 24, 22, .6); ell(p, 0, 2, 18, 34); }), w, h) },
    { id: "burst", name: "Burst", max: 1.3, f: (w, h) => scaled(make(p => poly(p, starPts(14, 50, 41), 3)), w, h) },
    { id: "hexagon", name: "Honeycomb", max: 1.2, f: (w, h) => scaled(make(p => poly(p, [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 50, Math.sin(i * Math.PI / 3) * 50]), 7)), w, h) },
  ];
  WD.shapePath = function (id, w, h) {
    const s = WD.SHAPES.find(q => q.id === id) || WD.SHAPES[0];
    if (s.max) { w = Math.min(w, h * s.max); h = Math.min(h, w * s.max); }
    return { path: s.f(w, h), w, h };
  };
})();
