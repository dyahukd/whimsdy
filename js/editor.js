/* HALAMAN HIAS — frame, bentuk, stiker, tulisan, simpan JPG */
(function () {
  const $ = WD.$, S = WD.state, F = S.frame, cv = $("#result"), x = cv.getContext("2d"), print = $("#print"), sel = $("#sel");
  const base = WD.canvas(1, 1); let active = null, dirty = true, queued = false, dotStyle = "braille", color = "gold";
  const here = () => document.body.dataset.screen === "decorate";

  /* ---- menggambar ---- */
  function render() {
    queued = false; const L = S.layout;
    if (dirty) { if (base.width !== L.w || base.height !== L.h) { base.width = cv.width = L.w; base.height = cv.height = L.h; fit(); } WD.compose(base.getContext("2d"), L, F, WD.photos()); dirty = false; }
    x.drawImage(base, 0, 0);
    S.stickers.forEach(s => { const b = WD.stickerBitmap(s), h = s.size * b.height / b.width; x.save(); x.translate(s.x, s.y); x.rotate(s.rot); x.drawImage(b, -s.size / 2, -h / 2, s.size, h); x.restore(); });
    box();
  }
  const redraw = full => { if (full) dirty = true; if (!queued && here()) { queued = true; requestAnimationFrame(render); } };
  function fit() { const p = print.parentElement, c = getComputedStyle(p), W = p.clientWidth - parseFloat(c.paddingLeft) * 2, H = p.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom), k = Math.min(W / S.layout.w, H / S.layout.h); print.style.width = S.layout.w * k + "px"; print.style.height = S.layout.h * k + "px"; }
  function box() {
    sel.hidden = !active; if (!active) return; const k = print.clientWidth / S.layout.w, b = WD.stickerBitmap(active), w = active.size * k, h = w * b.height / b.width;
    Object.assign(sel.style, { width: w + "px", height: h + "px", left: active.x * k - w / 2 + "px", top: active.y * k - h / 2 + "px", transform: `rotate(${active.rot}rad)` });
  }
  addEventListener("resize", () => { if (here()) { fit(); box(); } });

  /* ---- stiker ---- */
  function add(kind, value, style) {
    const { w, h } = S.layout, big = Math.min(w, h), s = { kind, value, style, color, x: w * (.3 + Math.random() * .4), y: h * (.25 + Math.random() * .4), rot: (Math.random() - .5) * .3, size: big * .34 };
    const b = WD.stickerBitmap(s); if (b.width > b.height * 1.6) s.size = Math.min(big * .75, big * .19 * b.width / b.height); S.stickers.push(s); active = s; redraw();
  }
  const remove = () => { S.stickers = S.stickers.filter(s => s !== active); active = null; redraw(); };
  $("#selDel").onclick = remove;
  const pos = e => { const r = print.getBoundingClientRect(), k = S.layout.w / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const hit = ([X, Y]) => [...S.stickers].reverse().find(s => { const b = WD.stickerBitmap(s), dx = X - s.x, dy = Y - s.y, c = Math.cos(-s.rot), n = Math.sin(-s.rot), pad = S.layout.w * .015; return Math.abs(dx * c - dy * n) < s.size / 2 + pad && Math.abs(dx * n + dy * c) < s.size * b.height / b.width / 2 + pad; });
  const slotAt = ([X, Y]) => { const i = S.layout.slots.findIndex(s => X > s.x && X < s.x + s.w && Y > s.y && Y < s.y + s.h), p = WD.photos(); return i < 0 || !p.length ? null : { shot: p[(S.layout.slots[i].i ?? i) % p.length], slot: S.layout.slots[i] }; };
  const ptr = new Map(); let drag = null;
  const pair = () => { const [a, b] = [...ptr.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  print.addEventListener("pointerdown", e => {
    if (e.target.id === "selDel") return; print.setPointerCapture(e.pointerId); const p = pos(e); ptr.set(e.pointerId, p);
    if (ptr.size === 2 && active) { drag = { type: "pinch", ...pair(), size: active.size, rot: active.rot }; return; }
    if (e.target.id === "selGrip") { drag = { type: "grip", d: Math.hypot(p[0] - active.x, p[1] - active.y), a: Math.atan2(p[1] - active.y, p[0] - active.x), size: active.size, rot: active.rot }; return; }
    active = hit(p) || null;
    if (active) { S.stickers = S.stickers.filter(s => s !== active).concat(active); drag = { type: "move", dx: active.x - p[0], dy: active.y - p[1] }; }
    else { const q = slotAt(p); drag = q && { type: "pan", ...q, p, from: { ...q.shot.pan } }; } redraw();
  });
  const limit = v => Math.max(S.layout.w * .04, Math.min(Math.max(S.layout.w, S.layout.h), v));
  print.addEventListener("pointermove", e => {
    if (!ptr.has(e.pointerId) || !drag) return; const p = pos(e); ptr.set(e.pointerId, p);
    if (drag.type === "move" && active) { active.x = p[0] + drag.dx; active.y = p[1] + drag.dy; redraw(); }
    else if (drag.type === "grip" && active) { active.size = limit(drag.size * Math.hypot(p[0] - active.x, p[1] - active.y) / drag.d); active.rot = drag.rot + Math.atan2(p[1] - active.y, p[0] - active.x) - drag.a; redraw(); }
    else if (drag.type === "pinch" && active && ptr.size === 2) { const q = pair(); active.size = limit(drag.size * q.d / drag.d); active.rot = drag.rot + q.a - drag.a; redraw(); }
    else if (drag.type === "pan") {
      const { shot: s, slot } = drag, q = WD.shapePath(F.shape, slot.w, slot.h), k = Math.max(q.w / s.lit.width, q.h / s.lit.height) * s.zoom, c = v => Math.max(-1, Math.min(1, v)), mx = (s.lit.width * k - q.w) / 2, my = (s.lit.height * k - q.h) / 2;
      s.pan = { x: mx > 1 ? c(drag.from.x + (p[0] - drag.p[0]) / mx) : 0, y: my > 1 ? c(drag.from.y + (p[1] - drag.p[1]) / my) : 0 }; redraw(true);
    }
  });
  ["pointerup", "pointercancel"].forEach(n => print.addEventListener(n, e => { ptr.delete(e.pointerId); drag = null; }));
  print.addEventListener("keydown", e => {
    if (!active) return; const d = S.layout.w * .015, m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
    if (m) { active.x += m[0]; active.y += m[1]; e.preventDefault(); redraw(); } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(); } else if (e.key === "Escape") { active = null; redraw(); }
  });
  $("#sprinkle").onclick = () => { // taburan acak di sekitar pinggir foto
    const L = S.layout, R = Math.random, ids = ["star", "sparkle", "heart", "moon", "butterfly", "flower", "lily", "bow"], cols = ["gold", "gold", "opal", color], big = Math.min(L.w, L.h);
    L.slots.forEach(s => [0, 1].forEach(k => { const foil = R() < .6; S.stickers.push({ kind: foil ? "foil" : "dot", value: ids[R() * ids.length | 0], style: WD.DOT_STYLES[R() * 6 | 0][0], color: cols[R() * cols.length | 0], x: s.x + (k ? s.w * .93 : s.w * .07), y: s.y + s.h * (R() < .5 ? .1 : .92), rot: (R() - .5) * .8, size: big * (.08 + R() * .14) }); })); active = null; redraw();
  };
  $("#clear").onclick = () => { S.stickers = []; active = null; redraw(); };

  /* ---- panel ---- */
  const tab = t => { document.querySelectorAll("[data-pane]").forEach(p => p.hidden = p.dataset.pane !== t); document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === t)); };
  document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => { tab(b.dataset.tab); b.closest(".panel").scrollTop = 0; }); tab("frame");

  const MINI = { w: 480, h: 600, slots: [{ x: 80, y: 90, w: 320, h: 420 }] };
  const thumb = st => c => { c.scale(.375, .375); WD.compose(c, MINI, { border: 12, scale: 1, edge: "straight", trim: "none", outside: "#ffffff", ...st }, []); };
  let group = "Agate", marks = [];
  const pick = (root, list, key, paint) => { const bs = list.map(([id, name]) => { const b = WD.labelled(WD.option(name, 120, 120, paint(id), () => { F[key] = id; sync(); }), name); $(root).append(b); return b; }); marks.push(full => bs.forEach((b, i) => { b.setAttribute("aria-pressed", F[key] === list[i][0]); if (full) b.repaint(); })); };
  function frames() {
    const g = $("#frames"); g.innerHTML = "";
    WD.FRAMES.filter(f => f.g === group).forEach(f => { const b = WD.labelled(WD.option(f.name, 180, 225, thumb(f), () => { Object.assign(F, f, { colors: [...f.colors], charms: [...f.charms], cc: [...f.cc], captionColor: WD.inkOn(f.borderColor) }); sync(true); }), f.name); b.dataset.id = f.id; g.append(b); }); markFrames();
  }
  const markFrames = () => [...$("#frames").children].forEach(b => b.setAttribute("aria-pressed", +b.dataset.id === F.id));
  WD.chips($("#frameGroups"), WD.FRAME_GROUPS.map(g => [g, g]), () => group, g => { group = g; frames(); });
  const paper = o => c => { c.scale(.3, .3); WD.drawPaper(c, 400, 400, { ...F, scale: 1, trim: "none", overNow: true, ...o }); };
  pick("#patterns", Object.entries(WD.PATTERNS).map(([k, v]) => [k, v.name]), "pattern", id => paper({ get colors() { return F.colors; }, pattern: id }));
  pick("#trims", Object.entries(WD.TRIMS).map(([k, v]) => [k, v.name]), "trim", id => paper({ get colors() { return F.colors; }, pattern: "plain", trim: id }));
  const TINY = { w: 480, h: 480, slots: [{ x: 95, y: 125, w: 290, h: 255 }] };
  const charmBtns = Object.entries(WD.CHARMS).map(([id, v]) => { const b = WD.labelled(WD.option(v.name, 180, 180, c => { c.scale(.375, .375); WD.compose(c, TINY, { ...F, pattern: "plain", colors: ["#8fc9c0", "#ffffff", "#f98aaa"], edge: "straight", trim: "none", shape: "rounded", border: 12, goldBorder: false, borderColor: "#ffffff", caption: "", date: "", charms: [id] }, []); }, () => { F.charms = F.charms.includes(id) ? F.charms.filter(q => q !== id) : [...F.charms, id]; sync(); }), v.name); $(v.fine ? "#fine" : "#charms").append(b); return [b, id]; });
  marks.push(full => charmBtns.forEach(([b, id]) => { b.setAttribute("aria-pressed", F.charms.includes(id)); if (full) b.repaint(); }));
  ["k0", "k1"].forEach((id, i) => $("#" + id).oninput = e => { F.cc[i] = e.target.value; redraw(true); clearTimeout(frames.c); frames.c = setTimeout(() => sync(true), 250); });
  pick("#shapes", WD.SHAPES.map(s => [s.id, s.name]), "shape", id => c => { c.translate(60, 60); c.fillStyle = WD.metal(c, "opal"); c.fill(WD.shapePath(id, 92, 80).path); });
  pick("#edges", WD.EDGES, "edge", id => c => { c.fillStyle = WD.metal(c, "opal"); c.translate(16, 10); c.fill(WD.edgePath(0, 0, 88, 100, id, 14)); });
  WD.PALETTES.forEach(p => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Palette " + p.join(" ")); b.style.background = `linear-gradient(90deg,${p[0]} 0 34%,${p[1]} 34% 67%,${p[2]} 67%)`; b.onclick = () => { F.colors = [...p]; sync(true); }; $("#palettes").append(b); });
  ["c0", "c1", "c2"].forEach((id, i) => $("#" + id).oninput = e => { F.colors[i] = e.target.value; redraw(true); clearTimeout(frames.t); frames.t = setTimeout(() => sync(true), 200); });
  $("#cb").oninput = e => { F.borderColor = e.target.value; F.goldBorder = $("#goldBorder").checked = false; F.captionColor = WD.inkOn(F.borderColor); $("#capColor").value = F.captionColor; redraw(true); };
  $("#pscale").oninput = e => { F.scale = +e.target.value; redraw(true); };
  $("#border").oninput = e => { F.border = +e.target.value; redraw(true); };
  $("#zoom").oninput = e => { WD.photos().forEach(s => s.zoom = +e.target.value); redraw(true); };
  $("#caption").oninput = e => { F.caption = e.target.value; redraw(true); };
  $("#date").onchange = e => { F.date = e.target.checked ? WD.today() : ""; redraw(true); };
  const markLabel = WD.chips($("#labels"), [["plaque", "Plaque"], ["ribbon", "Ribbon"], ["", "Nothing"]], () => F.label, v => { F.label = v; redraw(true); });
  $("#goldBorder").onchange = e => { F.goldBorder = e.target.checked; redraw(true); };
  $("#capColor").oninput = e => { F.captionColor = e.target.value; redraw(true); };
  WD.chips($("#fonts"), WD.FONTS, () => F.font, f => { F.font = f; redraw(true); }); [...$("#fonts").children].forEach(b => b.style.fontFamily = `"${b.dataset.v}"`);
  function sync(full) { // samakan panel dengan frame yang dipilih
    ["c0", "c1", "c2"].forEach((id, i) => $("#" + id).value = F.colors[i]); $("#cb").value = F.borderColor; $("#goldBorder").checked = F.goldBorder; markLabel(); $("#k0").value = F.cc[0]; $("#k1").value = F.cc[1]; $("#capColor").value = F.captionColor; $("#pscale").value = F.scale; $("#border").value = F.border; $("#caption").value = F.caption;
    marks.forEach(m => m(full)); markFrames(); redraw(true);
  }

  /* panel stiker */
  const stColors = $("#stColors"), custom = document.createElement("input"); custom.type = "color"; custom.value = "#f98aaa"; custom.setAttribute("aria-label", "Any colour");
  const setColor = c => { color = c; if (active) { active.color = c; redraw(); } [...stColors.querySelectorAll("button")].forEach(b => b.setAttribute("aria-pressed", b.dataset.c === c)); clearTimeout(setColor.t); setColor.t = setTimeout(repaintStickers, 60); };
  WD.STICKER_COLORS.forEach(c => { const b = document.createElement("button"); b.type = "button"; b.dataset.c = c; b.style.background = c[0] === "#" ? c : `url(${WD.texture(c === "gold" ? "foil" : c, 90, 90, { scale: .5, colors: ["#f5a3c4", "#8f6fd0", "#8fd6ca"] }).toDataURL()}) center/cover`; b.setAttribute("aria-label", "Colour " + c); b.onclick = () => setColor(c); stColors.append(b); }); custom.oninput = () => setColor(custom.value); stColors.append(custom);
  const center = (c, b) => { const k = Math.min(100 / b.width, 100 / b.height); c.drawImage(b, 50 - b.width * k / 2, 50 - b.height * k / 2, b.width * k, b.height * k); };
  const stOpts = []; const tiles = (root, kind, from = WD.ICONS) => Object.keys(from).forEach(id => { const b = WD.option(id, 100, 100, c => center(c, WD.stickerBitmap({ kind, value: id, style: dotStyle, color })), () => add(kind, id, dotStyle)); b.setAttribute("aria-label", `Add ${id} sticker`); $(root).append(b); stOpts.push(b); });
  tiles("#foilStickers", "foil"); tiles("#artStickers", "art", WD.ART); tiles("#dotStickers", "dot"); tiles("#cutStickers", "cutout");
  const repaintStickers = () => stOpts.forEach(b => b.repaint());
  WD.chips($("#dotStyles"), WD.DOT_STYLES, () => dotStyle, v => { dotStyle = v; if (active && active.kind.startsWith("dot")) { active.style = v; redraw(); } repaintStickers(); });
  WD.TEXT_STICKERS.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => add("text", t); $("#textStickers").append(b); });
  $("#wordForm").onsubmit = e => { e.preventDefault(); const t = $("#word").value.trim(); if (t) add("dotword", t, dotStyle); };
  setColor(color);

  /* ---- simpan ---- */
  const blob = () => new Promise(r => { const a = active; active = null; render(); active = a; box(); cv.toBlob(r, "image/jpeg", .94); });
  const fileName = () => `whimsdy-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-")}.jpg`;
  const done = () => { const r = $("#save").getBoundingClientRect(); WD.burst(r.left + r.width / 2, r.bottom, 40, 200); $("#save").textContent = "Saved"; setTimeout(() => $("#save").textContent = "Save JPG", 1800); };
  // Di dalam Claude, unduhan lewat fitur Claude. Di web biasa (GitHub Pages) langsung terunduh.
  const inClaude = !!window.claude?.use; let claudeSave = null;
  if (inClaude) window.claude.use("downloads").then(d => claudeSave = d).catch(() => {});
  function showCopy(b) { const im = $("#copyImg"); URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(b); $("#copy").showModal(); }
  $("#copyClose").onclick = () => $("#copy").close();
  $("#save").onclick = async () => {
    const b = await blob();
    if (inClaude) {
      if (!claudeSave) return showCopy(b);
      try { await claudeSave.save({ filename: fileName(), data: b }); done(); } catch (e) { if (e.code !== "declined" && e.code !== "rate_limited") showCopy(b); }
      return;
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = fileName(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); done();
  };
  try { $("#share").hidden = inClaude || !(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] })); } catch (_) {}
  $("#share").onclick = async () => { try { await navigator.share({ files: [new File([await blob()], fileName(), { type: "image/jpeg" })] }); } catch (_) {} };

  WD.on("light", () => { if (here()) { WD.photos().forEach(WD.relight); redraw(true); } });
  WD.on("layout", () => { if (!here()) return; // stiker ikut pindah secara proporsional
    const a = base.width, b = base.height; S.stickers.forEach(s => { s.x *= S.layout.w / a; s.y *= S.layout.h / b; }); sync(); });
  WD.on("screen", () => { if (here()) { WD.photos().forEach(WD.relight); active = null; frames(); sync(); fit(); } });
  document.fonts.ready.then(() => redraw(true));
})();
