/* HALAMAN FOTO — kamera, timer, upload */
(function () {
  const $ = WD.$, S = WD.state, video = $("#video"), live = $("#live"), view = $("#view"), spot = $("#spot");
  const demo = WD.demoPhoto(0); let stream = null, facing = "user", busy = false, stop = false, raf = 0;
  const on = () => !!stream && video.videoWidth > 0, src = () => on() ? video : demo;
  const srcSize = () => on() ? [video.videoWidth, video.videoHeight] : [demo.width, demo.height];
  const note = t => $("#camNote").textContent = t, wait = ms => new Promise(r => setTimeout(r, ms));
  const mirror = () => on() && $("#mirror").checked;

  const KEY = "whimsdy-camera", resume = { set() { try { sessionStorage.setItem(KEY, Date.now()); } catch (_) {} }, clear() { try { sessionStorage.removeItem(KEY); } catch (_) {} }, wanted() { try { return Date.now() - sessionStorage.getItem(KEY) < 120000; } catch (_) { return false; } } };

  /* bingkai kamera: irisan batu agate */
  const rim = document.createElement("canvas"), frameBox = $("#mirrorFrame"); rim.className = "rim"; frameBox.prepend(rim); let rimSize = "";
  function paintRim() { const w = frameBox.clientWidth, h = frameBox.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w || rimSize === w + "x" + h) return; rimSize = w + "x" + h; rim.width = w * k; rim.height = h * k; rim.getContext("2d").drawImage(WD.texture("agate", w, h, { colors: ["#f98aaa", "#8e1f4f", "#58b9ac"], scale: .5, seed: 8, edge: [.1, .5] }), 0, 0, rim.width, rim.height); }

  function ui() {
    const need = WD.shotsNeeded(), have = WD.photos().length, left = need - S.shots.slice(0, need).filter(Boolean).length;
    $("#shutter").textContent = busy ? "Stop" : !stream ? "Turn on camera" : left === 0 ? "Retake all" : left === need ? `Take ${need} photo${need > 1 ? "s" : ""}` : `Take ${left} more`;
    $("#toDecorate").disabled = !have || busy; $("#flip").hidden = !stream || !matchMedia("(pointer: coarse)").matches;
    const tray = $("#tray"); tray.innerHTML = "";
    for (let i = 0; i < need; i++) {
      const b = document.createElement("button"), s = S.shots[i]; b.type = "button";
      if (s) { b.className = "full"; const c = WD.canvas(148, 116), k = Math.max(148 / s.lit.width, 116 / s.lit.height); c.getContext("2d").drawImage(s.lit, 74 - s.lit.width * k / 2, 58 - s.lit.height * k / 2, s.lit.width * k, s.lit.height * k); b.append(c); b.setAttribute("aria-label", `Retake photo ${i + 1}`); b.onclick = () => { if (!busy) { S.shots[i] = null; ui(); } }; }
      else { b.textContent = i + 1; b.disabled = true; }
      tray.append(b);
    }
  }
  function frame() { // pratinjau langsung
    cancelAnimationFrame(raf); if (document.body.dataset.screen !== "shoot") return;
    const [w, h] = srcSize(), k = Math.min(1, 960 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k);
    if (live.width !== W || live.height !== H) { live.width = W; live.height = H; place(); }
    WD.paintLight(live, src(), WD.lightOptions(S.spot, { mirror: mirror(), t: performance.now() / 1000 }));
    if (on() || S.magic !== "none") raf = requestAnimationFrame(frame);
  }
  /* titik lampu: ubah posisi layar <-> posisi di foto (foto dipotong "cover") */
  function box() { const W = live.clientWidth, H = live.clientHeight, k = Math.max(W / live.width, H / live.height); return { W, H, w: live.width * k, h: live.height * k }; }
  function place() { const b = box(); spot.style.left = (S.spot.x * b.w - (b.w - b.W) / 2) + "px"; spot.style.top = (S.spot.y * b.h - (b.h - b.H) / 2) + "px"; }
  const move = e => { const r = live.getBoundingClientRect(), b = box(), c = q => Math.min(1, Math.max(0, q)); S.spot = { x: c((e.clientX - r.left + (b.w - b.W) / 2) / b.w), y: c((e.clientY - r.top + (b.h - b.H) / 2) / b.h) }; place(); if (!on()) frame(); };
  view.addEventListener("pointerdown", e => { view.setPointerCapture(e.pointerId); move(e); });
  view.addEventListener("pointermove", e => { if (view.hasPointerCapture(e.pointerId)) move(e); });
  function aspect() { const s = S.layout.slots[0], q = WD.shapePath(S.layout.shape || "rect", s.w, s.h); view.style.setProperty("--ar", q.w / q.h); place(); }

  WD.startCamera = async function () {
    if (!navigator.mediaDevices?.getUserMedia) { note("This browser can't open a camera here. Open the site over https, or upload photos instead."); return ui(); }
    note("Allow the camera when your browser asks."); resume.set(); // di Claude, halaman dimuat ulang setelah kamera diizinkan
    try {
      stream?.getTracks().forEach(t => t.stop());
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      stream.getVideoTracks()[0].onended = () => { stream = null; note("The camera stopped. Turn it on again to keep going."); ui(); frame(); };
      video.srcObject = stream; await video.play(); resume.clear(); note("Drag the gold ring onto your face to move the light.");
    } catch (e) {
      stream = null; note(e.name === "NotAllowedError" ? "The camera is blocked or not available here. Allow it in your browser, or upload photos instead." : e.name === "NotFoundError" ? "No camera found. Plug one in, or upload photos instead." : "The camera didn't start. Close other apps using it and try again, or upload photos.");
    }
    ui(); frame();
  };
  function addShot(source, w, h, i, opt = {}) {
    const k = Math.min(1, 1800 / Math.max(w, h)), raw = WD.canvas(Math.round(w * k), Math.round(h * k)), x = raw.getContext("2d");
    if (opt.mirror) { x.translate(raw.width, 0); x.scale(-1, 1); } x.drawImage(source, 0, 0, raw.width, raw.height);
    const s = { raw, spot: { ...(opt.spot || S.spot) }, pan: { x: 0, y: 0 }, zoom: 1, t: performance.now() / 1000 + i * 7 }; WD.relight(s); S.shots[i] = s;
  }
  async function session() {
    const need = WD.shotsNeeded(); if (S.shots.slice(0, need).filter(Boolean).length === need) S.shots = [];
    busy = true; stop = false; ui();
    for (let i = 0; i < need && !stop; i++) {
      if (S.shots[i]) continue;
      for (let t = +$("#timer").value; t > 0 && !stop; t--) { $("#count").textContent = t; await wait(1000); }
      $("#count").textContent = ""; if (stop || !on()) break;
      addShot(video, video.videoWidth, video.videoHeight, i, { mirror: mirror() });
      const f = $("#flash"); f.classList.remove("go"); f.offsetWidth; f.classList.add("go"); { const r = view.getBoundingClientRect(); WD.burst(r.left + r.width / 2, r.top + r.height / 2, 46, r.width * .6); } ui(); await wait(700);
    }
    busy = false; $("#count").textContent = ""; ui();
    if (!stop && S.shots.slice(0, need).filter(Boolean).length === need) note("All done. Tap a photo to retake it, or go decorate.");
  }
  $("#shutter").onclick = () => busy ? (stop = true) : stream ? session() : WD.startCamera();
  $("#flip").onclick = () => { facing = facing === "user" ? "environment" : "user"; $("#mirror").checked = facing === "user"; WD.startCamera(); };
  $("#upload").onchange = async e => {
    const files = [...e.target.files]; e.target.value = ""; const need = WD.shotsNeeded(); let bad = 0, at = 0;
    if (S.shots.slice(0, need).filter(Boolean).length === need) S.shots = [];
    for (const f of files) {
      while (S.shots[at] && at < need) at++; if (at >= need) break;
      const url = URL.createObjectURL(f), im = new Image(); im.src = url;
      try { await im.decode(); addShot(im, im.naturalWidth, im.naturalHeight, at, { spot: { x: .5, y: .42 } }); } catch (_) { bad++; } URL.revokeObjectURL(url);
    }
    note(bad ? `${bad} file couldn't be opened. Use JPG or PNG photos.` : "Photos added. Go decorate them."); ui();
  };
  $("#toDecorate").onclick = () => WD.go("decorate");
  WD.on("light", () => { if (document.body.dataset.screen !== "shoot") return; if (!on()) frame(); clearTimeout(ui.t); ui.t = setTimeout(() => { WD.photos().forEach(WD.relight); ui(); }, 120); });
  WD.on("layout", () => { aspect(); if (document.body.dataset.screen === "shoot") ui(); });
  WD.on("screen", () => { const here = document.body.dataset.screen === "shoot"; if (here) { aspect(); ui(); frame(); if (!stream && WD.photos().length) WD.startCamera(); } else { stop = true; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } } });
  if (resume.wanted()) { resume.clear(); WD.go("shoot"); note("Camera allowed? Press Turn on camera."); }
  addEventListener("resize", place); if (window.ResizeObserver) new ResizeObserver(() => { place(); paintRim(); }).observe(view);
})();
