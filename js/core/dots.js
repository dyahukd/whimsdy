/* PEMBUAT STIKER — mengubah gambar atau tulisan jadi kumpulan titik */
window.WD = window.WD || {};
(function () {
  const cache = new Map();
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  WD.canvas = canvas;

  function iconMask(id, size) {
    const c = canvas(size, size), x = c.getContext("2d"), I = WD.ICONS[id];
    x.translate(size / 2, size / 2); x.scale(size / 106, size / 106); x.fill(I.p);
    if (I.h) { x.globalCompositeOperation = "destination-out"; x.fill(I.h); }
    return c;
  }
  function textMask(text, rows, k, font) {
    const px = rows * k, f = `800 ${px * .82}px ${font || "DynaPuff"}, sans-serif`;
    let c = canvas(1, 1), x = c.getContext("2d"); x.font = f;
    const w = Math.ceil((x.measureText(text).width + k * 2) / k) * k;
    c = canvas(w, px * 1.12 - (px * 1.12) % k); x = c.getContext("2d"); x.font = f; x.textBaseline = "middle"; x.fillText(text, k, c.height * .5); return c;
  }
  /* -> {cols, rows, cells:[{x,y,v}]}, v = seberapa penuh kotak itu (0..1) */
  WD.dotCells = function ({ icon, text, grid = 30, font }) {
    const key = [icon, text, grid, font].join("|"); if (cache.has(key)) return cache.get(key);
    const k = 6, m = icon ? iconMask(icon, grid * k) : textMask(text, grid, k, font);
    const d = m.getContext("2d").getImageData(0, 0, m.width, m.height).data, cols = Math.floor(m.width / k), rows = Math.floor(m.height / k), cells = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += d[((y * k + j) * m.width + x * k + i) * 4 + 3];
      cells.push({ x, y, v: s / (k * k * 255) });
    }
    const out = { cols, rows, cells }; if (!text) cache.set(key, out); return out;
  };

  function dots(src, style, color) {
    const g = WD.dotCells(src), u = 14, on = (x, y) => x >= 0 && y >= 0 && x < g.cols && y < g.rows && g.cells[y * g.cols + x].v > .5;
    const br = style === "braille", gx = br ? 5 : 0, gy = br ? 5 : 0; // celah antar huruf braille: 2 titik x 4 titik
    const c = canvas(g.cols * u + (g.cols / 2) * gx, g.rows * u + (g.rows / 4) * gy), x = c.getContext("2d"); x.fillStyle = color;
    let seed = 9; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const q of g.cells) {
      const r0 = R(), r1 = R(); if (q.v <= .5) continue;
      const edge = !on(q.x - 1, q.y) || !on(q.x + 1, q.y) || !on(q.x, q.y - 1) || !on(q.x, q.y + 1);
      let r = u * .42; x.globalAlpha = 1;
      if (style === "outline" && !edge) continue;
      if (style === "fade") r = u * (.12 + .4 * (1 - q.y / g.rows));
      if (style === "duo" && !edge) { r = u * .3; x.globalAlpha = .5; }
      if (style === "scatter") { if (r0 < .38 && !edge) continue; if (r0 < .15) continue; r = u * (.14 + r1 * .4); }
      x.beginPath(); x.arc((q.x + .5) * u + Math.floor(q.x / 2) * gx, (q.y + .5) * u + Math.floor(q.y / 4) * gy, r, 0, 7); x.fill();
    }
    return c;
  }
  const TEXT_FONT = '"Jost","Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2","Noto Sans Symbols","Hiragino Sans","Noto Sans JP",sans-serif';
  function plainText(t, color) {
    t = t.replace(/[♥❤♡☆★✿❀☾♪♫✦✶]/g, "$&\uFE0E"); // cegah berubah jadi emoji
    let c = canvas(1, 1), x = c.getContext("2d"); const f = `600 120px ${TEXT_FONT}`; x.font = f;
    c = canvas(x.measureText(t).width + 40, 190); x = c.getContext("2d"); x.font = f; x.fillStyle = color; x.textBaseline = "middle"; x.fillText(t, 20, 98); return c;
  }
  function cutout(id, color) {
    const S = 420, c = canvas(S, S), x = c.getContext("2d"), I = WD.ICONS[id];
    x.translate(S / 2, S / 2); x.scale(S / 126, S / 126); x.lineJoin = "round";
    x.shadowColor = "rgba(30,20,80,.35)"; x.shadowBlur = 8; x.shadowOffsetY = 4; x.strokeStyle = x.fillStyle = "#fff"; x.lineWidth = 14; x.stroke(I.p); x.shadowColor = "transparent"; x.fill(I.p);
    const m = iconMask(id, 400); const t = m.getContext("2d"); t.globalCompositeOperation = "source-in"; t.setTransform(1, 0, 0, 1, 0, 0); t.fillStyle = color; t.fillRect(0, 0, 400, 400);
    x.drawImage(m, -53, -53, 106, 106); return c;
  }
  // stiker dongeng: warna kedua dipilih otomatis, pink ketemu teal
  const isMat = c => c === "gold" || c === "glitter" || c === "opal";
  function dye(c, mat) { const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.shadowColor = "transparent"; x.globalCompositeOperation = "source-in"; x.fillStyle = WD.metal(x, mat === "gold" ? "foil" : mat); x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = "source-over"; return c; }
  function foil(id, mat) { return dye(iconMask(id, 420), isMat(mat) ? mat : "gold"); }
  function story(id, color) { if (isMat(color)) color = "#e6bd6a"; const c = canvas(420, 420), [r, g] = WD.hexToRgb(color); WD.drawArt(c.getContext("2d"), id, 210, 210, 350, 0, color, r >= g ? "#3cc4b8" : "#ff8cc6", 5); return c; }
  const bmp = new Map();
  /* s: {kind:'foil'|'art'|'dot'|'dotword'|'text'|'cutout', value, style, color} */
  WD.stickerBitmap = function (s) {
    const key = [s.kind, s.value, s.style, s.color].join("|"); if (bmp.has(key)) return bmp.get(key);
    const m = isMat(s.color), ink = m ? "#000000" : s.color; let c = s.kind === "foil" ? foil(s.value, s.color) : s.kind === "dot" ? dots({ icon: s.value, grid: WD.DOT_GRID }, s.style, ink)
      : s.kind === "dotword" ? dots({ text: s.value, grid: 15 }, s.style, ink)
      : s.kind === "art" ? story(s.value, s.color)
      : s.kind === "cutout" ? cutout(s.value, m ? "#d9a441" : s.color) : plainText(s.value, ink);
    if (m && /^(dot|dotword|text)$/.test(s.kind)) c = dye(c, s.color);
    if (bmp.size > 300) bmp.clear(); bmp.set(key, c); return c;
  };
})();
