/* PENYUSUN HASIL — kertas + foto + tulisan jadi satu gambar */
window.WD = window.WD || {};
(function () {
  const inkOn = hex => { const [r, g, b] = WD.hexToRgb(hex); return r * .3 + g * .59 + b * .11 > .55 ? "#073b40" : "#ffffff"; };
  WD.inkOn = inkOn;
  function photo(x, shot, w, h) {
    const im = shot.lit || shot, z = shot.zoom || 1, s = Math.max(w / im.width, h / im.height) * z, iw = im.width * s, ih = im.height * s, p = shot.pan || { x: 0, y: 0 };
    x.drawImage(im, -iw / 2 + p.x * (iw - w) / 2, -ih / 2 + p.y * (ih - h) / 2, iw, ih);
  }
  /* st = pilihan frame, L = layout, shots = foto. x harus sudah diskalakan ke ukuran layout */
  WD.compose = function (x, L, st, shots) {
    x.save(); x.fillStyle = st.outside || "#ffffff"; x.fillRect(0, 0, L.w, L.h);
    x.clip(WD.edgePath(0, 0, L.w, L.h, st.edge, 58)); WD.drawPaper(x, L.w, L.h, st); x.restore();
    const charms = (st.charms || []).map(id => WD.CHARMS[id]).filter(Boolean), [ca, cb] = st.cc || ["#ff7fbd", "#3cc4b8"];
    const layer = (which, s, q) => charms.forEach(c => { if (c[which]) { x.save(); x.translate(s.x + s.w / 2, s.y + s.h / 2); x.rotate((s.rot || 0) * Math.PI / 180); c[which](x, { w: q.w, h: q.h, u: Math.min(q.w, q.h), a: ca, b: cb, path: q.path, border: st.border }); x.restore(); } });
    L.slots.forEach((s, i) => {
      const q = WD.shapePath(st.shape, s.w, s.h), shot = shots.length ? shots[(s.i ?? i) % shots.length] : null;
      layer("back", s, q);
      x.save(); x.translate(s.x + s.w / 2, s.y + s.h / 2); x.rotate((s.rot || 0) * Math.PI / 180);
      if (st.border > 0) { x.strokeStyle = st.goldBorder ? WD.metal(x) : st.borderColor; x.lineWidth = st.border * 2; x.lineJoin = "round"; x.stroke(q.path); }
      x.fillStyle = "#e4f8f5"; x.fill(q.path); x.clip(q.path);
      if (shot) photo(x, shot, q.w, q.h); x.restore();
    });
    L.slots.forEach(s => layer("front", s, WD.shapePath(st.shape, s.w, s.h)));
    x.save(); x.clip(WD.edgePath(0, 0, L.w, L.h, st.edge, 58)); (WD.TRIMS[st.trim] || {}).over?.(x, L.w, L.h, st.colors); x.restore();

    /* tulisan di atas pita */
    const caption = (st.caption || "").replace(/st/g, "s\u200Ct"), lines = [caption, st.date].filter(Boolean); if (!lines.length || !L.cap) return;
    const size = lines.length > 1 ? 76 : 100, font = `400 ${size}px "${st.font}", sans-serif`, small = `500 34px "Jost", sans-serif`;
    x.save(); x.textAlign = "center"; x.textBaseline = "middle";
    x.font = font; let w = caption ? x.measureText(caption).width : 0; x.font = small; if (st.date) w = Math.max(w, x.measureText(st.date).width);
    const W = w + 110, k = Math.min(1, (L.w - 110) / (W + 150)); x.translate(...L.cap); x.scale(k, k);
    if (st.label === "ribbon") {
      [-1, 1].forEach(d => { x.save(); x.scale(d, 1); x.fillStyle = WD.mix(ca, "#7a1c6a", .1); x.beginPath(); x.moveTo(W / 2 - 46, -48); x.lineTo(W / 2 + 78, -48); x.lineTo(W / 2 + 44, 18); x.lineTo(W / 2 + 78, 86); x.lineTo(W / 2 - 46, 86); x.fill(); x.restore(); });
      x.fillStyle = st.borderColor; x.beginPath(); x.moveTo(-W / 2, -62); x.quadraticCurveTo(0, -84, W / 2, -62); x.lineTo(W / 2, 68); x.quadraticCurveTo(0, 46, -W / 2, 68); x.closePath(); x.fill();
    } else if (st.label === "plaque") {
      x.fillStyle = st.borderColor; x.beginPath(); x.roundRect(-W / 2, -74, W, 148, 18); x.fill();
      x.strokeStyle = WD.metal(x); x.lineWidth = 4; x.beginPath(); x.roundRect(-W / 2 + 10, -64, W - 20, 128, 11); x.stroke();
    }
    x.fillStyle = st.captionColor;
    if (caption) { x.font = font; x.fillText(caption, 0, lines.length > 1 ? -22 : 0); }
    if (st.date) { x.font = small; x.fillText(st.date, 0, lines.length > 1 ? 43 : 2); }
    x.restore();
  };
  /* Foto contoh sebelum kamera menyala: potret bergaya ilustrasi mode */
  WD.demoPhoto = function (pose = 0) {
    pose %= 4; const c = WD.canvas(800, 600), x = c.getContext("2d"), e = (X, Y, a, b = a, r = 0) => { x.beginPath(); x.ellipse(X, Y, a, b, r, 0, 7); x.fill(); }, ln = (d, w) => { x.lineWidth = w; x.stroke(new Path2D(d)); }, fl = d => x.fill(new Path2D(d));
    const HAIR = ["#3b2430", "#5c3426", "#2b2836", "#7a4634"][pose], SKIN = ["#e9bfa6", "#d49f80", "#f0cbb6", "#b97f60"][pose], TOP = ["#f3e9e4", "#c65a78", "#2f8f8a", "#e9c46f"][pose], dark = WD.mix(SKIN, "#5a2430", .32);
    let g = x.createLinearGradient(0, 0, 800, 600); g.addColorStop(0, "#d9d6d8"); g.addColorStop(1, "#b8b4ba"); x.fillStyle = g; x.fillRect(0, 0, 800, 600);
    x.lineCap = x.lineJoin = "round"; x.translate(400, 300); x.rotate([0, -.05, .06, -.03][pose]);
    x.fillStyle = HAIR; if (pose === 0) { e(0, -205, 62, 56); e(0, -70, 128, 140); } if (pose === 1) fl("M-140 90C-168-70-110-220 0-220C110-220 168-70 140 90C110 112 70 104 60 60L-60 60C-70 104-110 112-140 90Z"); if (pose === 2) fl("M-150 330C-190 120-150-216 0-216C150-216 190 120 150 330Z"); if (pose === 3) { e(-92, -170, 56); e(92, -170, 56); e(0, -76, 124, 136); }
    x.fillStyle = TOP; fl("M-250 330C-236 214-120 196-56 176L56 176C120 196 236 214 250 330Z");
    g = x.createLinearGradient(0, 60, 0, 200); g.addColorStop(0, dark); g.addColorStop(1, SKIN); x.fillStyle = g; fl("M-44 60L-48 178C-26 214 26 214 48 178L44 60Z");
    g = x.createRadialGradient(-26, -70, 10, 0, -30, 170); g.addColorStop(0, WD.mix(SKIN, "#ffffff", .38)); g.addColorStop(.6, SKIN); g.addColorStop(1, dark); x.fillStyle = g; fl("M-94-60C-96-160 96-160 94-60C94 20 54 98 0 98C-54 98-94 20-94-60Z");
    x.fillStyle = HAIR; fl(pose === 1 ? "M-104-20C-116-176-40-204 0-204C40-204 116-176 104-20C98-70 84-100 70-106L-70-106C-84-100-98-70-104-20Z" : pose === 2 ? "M-108 10C-120-170-40-206 4-206C70-206 120-150 108 10C96-60 60-112 14-150C-20-112-90-70-108 10Z" : "M-104-24C-112-160-50-194 0-194C50-194 112-160 104-24C90-90 40-128-20-140C-52-126-92-90-104-24Z");
    x.fillStyle = "rgba(222,96,110,.3)"; e(-56, 10, 26, 17); e(56, 10, 26, 17); x.strokeStyle = HAIR;
    ln("M-64-62Q-42-76-20-64M20-64Q42-76 64-62", 5);
    if (pose === 1) { x.fillStyle = "#1c1a22"; e(-42, -32, 35, 29); e(42, -32, 35, 29); ln("M-8-38Q0-44 8-38M-77-38L-92-44M77-38L92-44", 6); x.fillStyle = "rgba(255,255,255,.35)"; e(-52, -44, 11, 6, -.5); e(32, -44, 11, 6, -.5); }
    else { ln(pose === 3 ? "M-60-30Q-42-44-24-30M24-32Q42-18 60-32" : "M-60-34Q-42-20-24-34M24-34Q42-20 60-34", 5.5); if (pose !== 3) ln("M-62-34L-70-28M-54-26L-59-18M62-34L70-28M54-26L59-18", 3.5); }
    x.strokeStyle = dark; ln("M4-24Q12 12-4 18", 3.5); x.fillStyle = "#b8344e"; fl("M-24 46C-14 36-6 38 0 42C6 38 14 36 24 46C14 62-14 62-24 46Z"); x.strokeStyle = "#8a1f38"; ln("M-24 46Q0 52 24 46", 2.5);
    x.fillStyle = "#e2b65c"; if (pose !== 1) { e(-98, 22, 8); e(98, 22, 8); e(-98, 44, 5, 12); e(98, 44, 5, 12); } return c;
  };
})();
