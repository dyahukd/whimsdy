/* APP — data bersama, pindah halaman, dan pilihan yang dipakai di dua halaman (light & layout) */
window.WD = window.WD || {};
(function () {
  const $ = s => document.querySelector(s); WD.$ = $;
  const f0 = WD.FRAMES[0];
  /* emas untuk garis, slider, dan cincin pilihan */
  document.documentElement.style.setProperty("--foil", `url(${WD.texture("foil", 420, 420, { scale: 1.2 }).toDataURL("image/jpeg", .85)})`);
  document.documentElement.style.setProperty("--opal", `url(${WD.texture("opal", 300, 300, { scale: .5, colors: ["#f5a3c4", "#8f6fd0", "#8fd6ca"] }).toDataURL("image/jpeg", .85)})`);
  /* serpihan emas beterbangan */
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  WD.burst = function (X, Y, n = 30, far = 160) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement("i"), a = Math.random() * 6.28, d = far * (.3 + Math.random() * .8), s = 3 + Math.random() ** 2 * 13; e.className = "flake"; e.style.cssText = `left:${X}px;top:${Y}px;width:${s}px;height:${s * (.6 + Math.random() * .5)}px;background-position:${i * 37}px ${i * 53}px`; document.body.append(e);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d * .8, r = Math.random() * 700 - 350;
      e.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate3d(1,1,0,${r}deg)`, opacity: 1, offset: .4 }, { transform: `translate(${dx * 1.2}px,${dy + 120}px) rotate3d(1,1,0,${r * 2}deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 900, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => e.remove();
    }
  };
  const S = WD.state = {
    layout: WD.LAYOUTS[0], shots: [], stickers: [],
    light: WD.LIGHTS.find(l => l.id === "peach"), strength: 1, size: 1, dark: .5, magic: "none", face: "#ffd9a0", around: "#0c4a4e", spot: { x: .5, y: .45 },
    frame: { ...f0, colors: [...f0.colors], charms: [...f0.charms], cc: [...f0.cc], border: 16, caption: "whimsdy", date: "", font: "Elsie", captionColor: WD.inkOn(f0.borderColor), outside: "#ffffff" },
  };
  WD.today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  S.frame.date = WD.today();
  WD.photos = () => S.shots.filter(Boolean);
  WD.lightOptions = (spot, extra) => ({ light: S.light.id === "custom" ? WD.customLight(S.face, S.around) : S.light, strength: S.strength, size: S.size, dark: S.dark, magic: S.magic, spot, ...extra });
  WD.relight = shot => { shot.lit = shot.lit || WD.canvas(shot.raw.width, shot.raw.height); WD.paintLight(shot.lit, shot.raw, WD.lightOptions(shot.spot, { t: shot.t })); };

  /* daftar "kabari kalau berubah" */
  const subs = {}; WD.on = (k, f) => (subs[k] = subs[k] || []).push(f); WD.emit = k => (subs[k] || []).forEach(f => f());

  /* tombol pilihan bergambar */
  WD.option = function (name, w, h, paint, click) {
    const b = document.createElement("button"), c = WD.canvas(w, h); b.type = "button"; b.className = "opt"; b.title = name;
    b.append(c); b.onclick = click; b.repaint = () => { const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); paint(x, c); }; b.repaint(); return b;
  };
  WD.labelled = (b, name) => { b.append(name); return b; };
  WD.chips = function (box, list, get, set) {
    box.innerHTML = ""; const mark = () => [...box.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.v === String(get())));
    list.forEach(([v, name]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.v = v; b.textContent = name; b.onclick = () => { set(v); mark(); }; box.append(b); }); mark(); return mark;
  };

  /* pindah halaman */
  WD.go = function (name) {
    const from = document.body.dataset.screen; if (from === name) return;
    document.querySelectorAll(".screen").forEach(s => s.hidden = s.id !== name); document.body.dataset.screen = name; scrollTo(0, 0);
    if (from === "home") { const c = $("#curtain"); c.className = "curtain closed"; c.offsetWidth; c.className = "curtain opening"; setTimeout(() => c.className = "curtain", 1250); }
    WD.emit("screen");
  };
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => WD.go(b.dataset.go)));

  /* ---- panel LIGHT (dipasang di dua halaman) ---- */
  const demo = WD.demoPhoto(0); let thumbSrc = demo;
  const panels = [];
  document.querySelectorAll('[data-ui="light"]').forEach(root => {
    root.innerHTML = `<div class="chips"></div><div class="colors" hidden><label><input type="color">Face light</label><label><input type="color">Around you</label></div><div class="grid"></div>
      <h2>Magic dust</h2><div class="chips"></div>
      <label class="slide">Strength <input type="range" min="0" max="1" step=".02"></label><label class="slide">Light size <input type="range" min=".4" max="2.2" step=".05"></label><label class="slide">Dark around <input type="range" min="0" max="1" step=".02"></label>`;
    const [chips, own, grid, , dust] = root.children, [cf, ca] = own.querySelectorAll("input"), sl = root.querySelectorAll("input[type=range]"), keys = ["strength", "size", "dark"];
    let group = "Whimsical", btns = [];
    const paintThumb = l => x => { const o = WD.lightOptions({ x: .5, y: .52 }); o.light = l.id === "custom" ? WD.customLight(S.face, S.around) : l; o.strength = 1; o.size = 1; o.dark = .5; o.magic = "none"; const t = WD.canvas(160, 120); WD.paintLight(t, thumbSrc, o); x.drawImage(t, 20, 0, 120, 120, 0, 0, 120, 120); };
    const markDust = WD.chips(dust, Object.entries(WD.MAGIC).map(([k, v]) => [k, v.name]), () => S.magic, v => { S.magic = v; WD.emit("light"); });
    const mark = () => { markDust(); btns.forEach(([b, l]) => b.setAttribute("aria-pressed", l === S.light)); sl.forEach((s, i) => s.value = S[keys[i]]); cf.value = S.face; ca.value = S.around; };
    const draw = () => {
      own.hidden = group !== "Your own"; grid.innerHTML = "";
      btns = WD.LIGHTS.filter(l => l.g === group).map(l => { const b = WD.labelled(WD.option(l.name, 120, 120, paintThumb(l), () => { S.light = l; WD.emit("light"); }), l.name); grid.append(b); return [b, l]; }); mark();
    };
    const mk = WD.chips(chips, WD.LIGHT_GROUPS.map(g => [g, g]), () => group, g => { group = g; if (g === "Your own") { S.light = WD.LIGHTS.find(l => l.id === "custom"); WD.emit("light"); } draw(); });
    [cf, ca].forEach((c, i) => c.oninput = () => { S[i ? "around" : "face"] = c.value; btns.forEach(([b]) => b.repaint()); WD.emit("light"); });
    sl.forEach((s, i) => s.oninput = () => { S[keys[i]] = +s.value; WD.emit("light"); });
    draw(); panels.push({ mark, show() { group = S.light.g; mk(); draw(); } });
  });
  WD.on("light", () => panels.forEach(p => p.mark()));
  WD.on("screen", () => { const p = WD.photos()[0]; if (p && document.body.dataset.screen === "decorate") { thumbSrc = WD.canvas(320, 240); const k = Math.max(320 / p.raw.width, 240 / p.raw.height); thumbSrc.getContext("2d").drawImage(p.raw, 160 - p.raw.width * k / 2, 120 - p.raw.height * k / 2, p.raw.width * k, p.raw.height * k); } else thumbSrc = demo; panels.forEach(q => q.show()); });

  /* ---- panel LAYOUT ---- */
  document.querySelectorAll('[data-ui="layout"]').forEach(root => {
    root.className = "grid"; const btns = WD.LAYOUTS.map(L => {
      const b = WD.labelled(WD.option(L.name, 120, 130, x => {
        const k = Math.min(104 / L.w, 114 / L.h); x.fillStyle = "#eef5f3"; x.fillRect(0, 0, 120, 130); x.translate(60 - L.w * k / 2, 65 - L.h * k / 2); x.scale(k, k); x.fillStyle = "#1f7f80"; x.fillRect(0, 0, L.w, L.h); x.fillStyle = "#ffffff";
        L.slots.forEach(s => { x.save(); x.translate(s.x + s.w / 2, s.y + s.h / 2); x.rotate((s.rot || 0) * Math.PI / 180); x.fill(WD.shapePath(L.shape || "rect", s.w, s.h).path); x.restore(); });
      }, () => { S.layout = L; if (L.shape) S.frame.shape = L.shape; WD.emit("layout"); }), L.name); root.append(b); return [b, L];
    });
    const mark = () => btns.forEach(([b, L]) => b.setAttribute("aria-pressed", L === S.layout)); mark(); WD.on("layout", mark);
  });
  WD.shotsNeeded = () => new Set(S.layout.slots.map((s, i) => s.i ?? i)).size;
})();
