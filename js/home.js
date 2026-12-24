/* HALAMAN DEPAN — satu lukisan agate penuh layar. Emasnya berkilau mengikuti kursor. */
(function () {
  const $ = WD.$, art = $("#art"), home = $("#home"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLORS = ["#f98aaa", "#8e1f4f", "#58b9ac"]; // ganti warna lukisan di sini
  let light = [.7, .3], gleam = 0, fast = false, queued = false;

  function paint() {
    queued = false; const w = home.clientWidth, h = home.clientHeight; if (!w) return; const tall = w < h * .95, k = Math.min(devicePixelRatio || 1, 1.5);
    const src = WD.paintTexture("agate", w, h, { colors: COLORS, scale: tall ? .74 : .92, seed: tall ? 5 : 3, plane: 1, edge: tall ? [.64, .55] : [.8, .12], light, gleam, max: Math.min(1700, Math.max(w, h) * k) });
    if (!src) { art.style.background = `linear-gradient(160deg,${COLORS[0]} 45%,#c9973f 46% 50%,${COLORS[2]} 51%)`; return; }
    if (art.width !== src.width || art.height !== src.height) { art.width = src.width; art.height = src.height; } art.getContext("2d").drawImage(src, 0, 0);
  }
  const ask = () => { if (!queued && !home.hidden) { queued = true; requestAnimationFrame(paint); } };
  function start() { // ukur dulu: perangkat lambat cukup dapat lukisan diam
    paint(); if (calm) return; const t = performance.now(); gleam = .01; paint(); art.getContext("2d").getImageData(0, 0, 1, 1); fast = performance.now() - t < 24; if (!fast) return;
    const t0 = performance.now(); (function sweep() { const q = (performance.now() - t0) / 2600; if (q > 1 || home.hidden || sweep.stop) return; light = [q * 1.3 - .15, .75 - q * .6]; gleam = Math.sin(q * Math.PI); ask(); requestAnimationFrame(sweep); })();
  }
  home.addEventListener("pointermove", e => { if (!fast) return; light = [e.clientX / home.clientWidth, e.clientY / home.clientHeight]; gleam = 1; ask(); });
  addEventListener("resize", ask); WD.on("screen", ask);

  /* dua contoh hasil: [frame, layout, lampu tiap foto, debu ajaib, stiker emas [gambar, x, y, ukuran, putar]] */
  const SAMPLES = [
    ["Opal bath", "strip3", ["none", "moon", "peach"], "none", [["sparkle", 790, 720, 170, 0], ["sparkle", 700, 790, 70, 0]]],
    ["Gilded teal", "strip4", ["golden", "alien", "pinkdream", "sepia"], "gold", []],
  ];
  function strips() {
    $("#strips").innerHTML = "";
    SAMPLES.forEach(([fr, lay, lights, magic, st], n) => {
      const F = WD.FRAMES.filter(f => f.name === fr).pop(), L = WD.LAYOUTS.find(l => l.id === lay), k = .62, c = WD.canvas(L.w * k, L.h * k), y = c.getContext("2d"); y.scale(k, k);
      const shots = lights.map((id, i) => { const lit = WD.canvas(800, 600); WD.paintLight(lit, WD.demoPhoto(i + n), { light: WD.LIGHTS.find(l => l.id === id), spot: { x: .5, y: .42 }, magic: i === 1 ? magic : "none", t: 3 + i }); return { lit }; });
      WD.compose(y, L, { ...F, border: 14, caption: "whimsdy", font: "Elsie", captionColor: WD.inkOn(F.borderColor), outside: "#ffffff" }, shots);
      st.forEach(([id, X, Y, s, r]) => { y.fillStyle = WD.metal(y); WD.fillIcon(y, id, X, Y, s, r); }); $("#strips").append(c);
    });
  }
  start(); strips(); // langsung tampil, contoh foto digambar ulang setelah font siap
  Promise.all([...WD.FONTS.map(([f]) => f), "Jost"].map(f => document.fonts.load(`400 40px "${f}"`))).then(strips).catch(() => {});

  /* pintu batu: lukisan terbelah dua */
  $("#enter").onclick = () => {
    document.querySelectorAll("#curtain i").forEach((half, i) => { const c = WD.canvas(art.width, art.height); c.getContext("2d").drawImage(art, 0, 0); half.replaceChildren(c); });
    WD.go("shoot"); WD.startCamera();
  };
})();
