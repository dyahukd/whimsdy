/* LAYOUT — ukuran kertas (w x h, pixel hasil JPG) dan posisi tiap foto.
   slot: x, y, w, h, rot (miring, derajat), i (foto ke berapa, opsional)
   cap : posisi tengah tulisan bawah   shape : bentuk foto bawaan (opsional) */
window.WD = window.WD || {};
(function () {
  const col = (n, x, y, w, h, gap) => Array.from({ length: n }, (_, i) => ({ x, y: y + i * (h + gap), w, h }));
  const row = (n, x, y, w, h, gap) => Array.from({ length: n }, (_, i) => ({ x: x + i * (w + gap), y, w, h }));
  const petals = [{ x: 620, y: 620, w: 560, h: 560 }].concat(
    Array.from({ length: 5 }, (_, i) => {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      return { x: 620 + Math.cos(a) * 590, y: 620 + Math.sin(a) * 590, w: 560, h: 560 };
    }));

  WD.LAYOUTS = [
    { id: "strip4", name: "Classic strip", w: 900, h: 2700, slots: col(4, 80, 80, 740, 556, 40), cap: [450, 2560] },
    { id: "strip3", name: "Strip of 3", w: 900, h: 2280, slots: col(3, 80, 80, 740, 620, 44), cap: [450, 2150] },
    { id: "strip2", name: "Strip of 2", w: 900, h: 1660, slots: col(2, 80, 80, 740, 640, 44), cap: [450, 1530] },
    { id: "twin", name: "Twin strips", w: 1800, h: 2700, slots: col(4, 80, 80, 740, 556, 40).concat(col(4, 980, 80, 740, 556, 40)).map((s, i) => ({ ...s, i: i % 4 })), cap: [900, 2560] },
    { id: "zigzag", name: "Zigzag", w: 1140, h: 2520, slots: [0, 1, 2, 3].map(i => ({ x: i % 2 ? 360 : 80, y: 80 + i * 565, w: 700, h: 525, rot: i % 2 ? 3 : -3 })), cap: [570, 2415] },
    { id: "tumble", name: "Tumble", w: 1400, h: 2260, slots: [{ x: 90, y: 130, w: 800, h: 600, rot: -7 }, { x: 510, y: 780, w: 800, h: 600, rot: 6 }, { x: 100, y: 1420, w: 800, h: 600, rot: -5 }], cap: [700, 2150] },
    { id: "bloom", name: "Bloom", w: 1800, h: 1920, slots: petals, cap: [900, 1810], shape: "circle" },
    { id: "locket", name: "Locket", w: 1800, h: 1240, slots: row(2, 90, 90, 780, 860, 60), cap: [900, 1110], shape: "heart" },
    { id: "grid4", name: "Four square", w: 1600, h: 1880, slots: row(2, 80, 80, 690, 750, 60).concat(row(2, 80, 890, 690, 750, 60)), cap: [800, 1765] },
    { id: "grid6", name: "Six pack", w: 1500, h: 2180, slots: [0, 1, 2].flatMap(r => row(2, 80, 80 + r * 645, 645, 595, 50)), cap: [750, 2075] },
    { id: "story", name: "Big and three", w: 1840, h: 1700, slots: [{ x: 80, y: 80, w: 1120, h: 1420 }].concat(col(3, 1250, 80, 510, 446, 41)), cap: [920, 1600] },
    { id: "film", name: "Wide film", w: 2700, h: 1010, slots: row(3, 80, 80, 810, 700, 55), cap: [1350, 893] },
    { id: "polaroid", name: "Polaroid", w: 1400, h: 1720, slots: [{ x: 100, y: 100, w: 1200, h: 1250 }], cap: [700, 1535] },
    { id: "postcard", name: "Postcard", w: 1900, h: 1320, slots: [{ x: 90, y: 90, w: 1720, h: 1000 }], cap: [950, 1205] },
  ];
})();
