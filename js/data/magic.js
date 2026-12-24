/* DEBU AJAIB — melayang di depan muka, ikut tercetak di foto. draw(x, w, h, t) dengan t = detik */
window.WD = window.WD || {};
(function () {
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const COLORS = ["#ffb8dc", "#ffffff", "#9ff2ea", "#ff8fc8", "#d9fffb"];
  // n butir yang naik/turun pelan. f(x, X, Y, ukuran, warna, i)
  const drift = (n, dir, f) => (x, w, h, t) => { const u = Math.min(w, h); for (let i = 0; i < n; i++) { const sp = .02 + rnd(i + 50) * .05, Y = ((rnd(i) + dir * t * sp) % 1.2 + 1.2) % 1.2 - .1, X = rnd(i + 9) + Math.sin(t * .6 + i) * .02, edge = .35 + 1.3 * Math.min(1, Math.abs(X - .5) * 2); f(x, X * w, Y * h, u * (.02 + rnd(i + 20) * .045) * edge, COLORS[i % 5], i, t); } };
  const glow = (x, X, Y, r, c, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(255,255,255,0)"); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const shape = (x, p, X, Y, s, c, a, rot = 0) => { x.save(); x.globalAlpha = a; x.translate(X, Y); x.rotate(rot); x.scale(s / 50, s / 50); x.fillStyle = c; x.fill(p); x.restore(); };
  WD.MAGIC = {
    none: { name: "None" },
    gold: { name: "Gold dust", draw: drift(90, 1, (x, X, Y, s, c, i, t) => { const k = Math.abs(Math.sin(t * 1.6 + i * 1.7)), r = s * (.1 + rnd(i + 80) ** 2 * .5); if (i % 6 === 0) glow(x, X, Y, s * 1.6, "#ffe3a1", .35 * k); x.save(); x.globalAlpha = .95; x.translate(X, Y); x.rotate(t * .6 + i); x.scale(1, .35 + .65 * k); x.fillStyle = ["#b9812c", "#e2b65c", "#fbe6ae"][Math.min(2, k * 3 | 0)]; x.beginPath(); for (let q = 0; q < 6; q++) x.lineTo(Math.cos(q * 1.05) * r * (.7 + rnd(i * 3 + q) * .6), Math.sin(q * 1.05) * r * (.7 + rnd(i * 5 + q) * .6)); x.fill(); x.restore(); }) },
    twinkle: { name: "Twinkle", draw: drift(46, -1, (x, X, Y, s, c, i, t) => { const k = .45 + .55 * Math.abs(Math.sin(t * 1.4 + i * 2)); glow(x, X, Y, s * 2, c, .45 * k); shape(x, WD.ICONS.sparkle.p, X, Y, s * 1.3 * k, "#ffffff", .95); }) },
    bokeh: { name: "Fairy lights", draw: drift(34, -1, (x, X, Y, s, c, i, t) => { const r = s * 1.9; x.globalAlpha = .42 + .18 * Math.sin(t + i); x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.globalAlpha = .8; x.lineWidth = r * .07; x.strokeStyle = c; x.stroke(); }) },
    hearts: { name: "Floating hearts", draw: drift(30, -1, (x, X, Y, s, c, i, t) => { glow(x, X, Y, s * 2.1, c, .4); shape(x, WD.ICONS.heart.p, X, Y, s * 1.35, c, .85, Math.sin(t + i) * .3); }) },
    bubbles: { name: "Bubbles", draw: drift(26, -1, (x, X, Y, s, c) => { const r = s * 1.7; x.globalAlpha = .16; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.globalAlpha = .85; x.lineWidth = r * .08; x.strokeStyle = c; x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(X - r * .42, Y - r * .42, r * .2, r * .11, -.8, 0, 7); x.fill(); }) },
    petals: { name: "Petals", draw: drift(34, 1, (x, X, Y, s, c, i, t) => { x.save(); x.globalAlpha = .9; x.translate(X, Y); x.rotate(t * .7 + i); x.scale(1, .55 + .4 * Math.sin(t + i * 3)); x.fillStyle = i % 3 ? "#ffa6d1" : "#ffe1ef"; x.beginPath(); x.moveTo(0, s); x.bezierCurveTo(-s * 1.2, 0, -s * .5, -s, 0, -s * .6); x.bezierCurveTo(s * .5, -s, s * 1.2, 0, 0, s); x.fill(); x.restore(); }) },
    butterflies: { name: "Butterflies", draw: drift(13, -1, (x, X, Y, s, c, i, t) => { x.save(); x.globalAlpha = 1; x.translate(X, Y); x.rotate(Math.sin(t + i) * .4 + (rnd(i) - .5)); x.scale(.55 + .45 * Math.abs(Math.sin(t * 5 + i)), 1); WD.drawArt(x, "butterfly", 0, 0, s * 3.4, 0, i % 2 ? "#ff7fbd" : "#3cc4b8", i % 2 ? "#3cc4b8" : "#ff9ccc"); x.restore(); }) },
    snow: { name: "Snow", draw: drift(70, 1, (x, X, Y, s, c) => { x.globalAlpha = .85; x.fillStyle = "#fff"; x.beginPath(); x.arc(X, Y, s * .38, 0, 7); x.fill(); }) },
  };
  WD.paintMagic = (x, w, h, id, t) => { const m = WD.MAGIC[id]; if (m && m.draw) { x.save(); m.draw(x, w, h, t || 0); x.restore(); } };
})();
