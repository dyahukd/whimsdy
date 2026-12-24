/* LIGHTING — tambah lampu baru = tambah satu baris di sini.
   key  : warna cahaya di muka [r,g,b], 1 = normal, >1 = lebih terang
   amb  : warna cahaya di sekitar muka, makin kecil makin gelap
   r    : besar area terang (0.3 kecil - 1.2 seluruh foto)
   sat  : 0 hitam putih, 1 normal     con : kontras
   left / right / top : warna lampu tambahan dari samping / atas
   lift : warna bayangan (efek pudar)  glow : lembut bercahaya
   grain, vig, scan, shift : bintik film, pinggir gelap, garis TV, warna geser */
window.WD = window.WD || {};
WD.LIGHT_GROUPS = ["Whimsical", "Retro", "Basic", "Your own"];
WD.LIGHTS = [
  // --- Whimsical ---
  { id: "fairy",     name: "Fairy dust",   g: "Whimsical", key: [.92,.8,.94],    amb: [.4,.34,.46],  r: .8,  sat: .55, left: [1,.12,.5], right: [0,.72,.66], glow: .45 },
  { id: "alien",     name: "Alien blue",   g: "Whimsical", key: [.62,1.12,1.95], amb: [.02,.05,.2],  r: .42, sat: .35, con: 1.1, glow: .35 },
  { id: "midnight",  name: "Midnight",     g: "Whimsical", key: [.45,.62,1.5],   amb: [.1,.16,.55],  r: .7,  sat: .3,  con: 1.1, lift: [.01,.02,.12] },
  { id: "moon",      name: "Moonlight",    g: "Whimsical", key: [1.1,1.22,1.5],  amb: [.16,.2,.42],  r: .5,  sat: .4,  glow: .45 },
  { id: "golden",    name: "Golden",       g: "Whimsical", key: [1.65,1.22,.42], amb: [.42,.22,.04], r: .6,  sat: .6,  glow: .25 },
  { id: "lemon",     name: "Lemon",        g: "Whimsical", key: [1.45,1.35,.35], amb: [1.0,.86,.15], r: .8,  sat: .45 },
  { id: "sunset",    name: "Sunset",       g: "Whimsical", key: [1.3,.85,.6],    amb: [.65,.25,.35], r: .6,  sat: .7,  left: [.5,.2,0], right: [.35,0,.4] },
  { id: "pinkdream", name: "Pink dream",   g: "Whimsical", key: [1.4,.95,1.2],   amb: [1.05,.5,.8],  r: .7,  sat: .65, glow: .6, lift: [.1,.02,.07] },
  { id: "berry",     name: "Strawberry",   g: "Whimsical", key: [1.7,.6,.75],    amb: [.5,.04,.14],  r: .5,  sat: .4 },
  { id: "redroom",   name: "Red room",     g: "Whimsical", key: [1.75,.16,.12],  amb: [.35,0,0],     r: .55, sat: .15, con: 1.15 },
  { id: "lilac",     name: "Lilac",        g: "Whimsical", key: [1.2,1,1.5],     amb: [.65,.45,1],   r: .7,  sat: .5,  glow: .4 },
  { id: "uv",        name: "Ultraviolet",  g: "Whimsical", key: [.95,.4,1.85],   amb: [.14,0,.45],   r: .5,  sat: .4,  con: 1.15 },
  { id: "mint",      name: "Mint",         g: "Whimsical", key: [.88,1.35,1.12], amb: [.35,.82,.65], r: .7,  sat: .55, glow: .3 },
  { id: "firefly",   name: "Firefly",      g: "Whimsical", key: [1.15,1.55,.3],  amb: [.03,.16,.07], r: .4,  sat: .35, glow: .4 },
  { id: "emerald",   name: "Emerald",      g: "Whimsical", key: [.4,1.5,.75],    amb: [.02,.3,.16],  r: .5,  sat: .3 },
  { id: "candy",     name: "Cotton candy", g: "Whimsical", key: [.72,.65,.8],    amb: [.4,.35,.5],   r: .8,  sat: .45, left: [1,.2,.6], right: [.1,.6,1.1], glow: .35 },
  { id: "arcade",    name: "Arcade",       g: "Whimsical", key: [.35,.2,.45],    amb: [.1,.02,.2],   r: .6,  sat: .2,  left: [1.7,0,.6], right: [0,.5,1.8], con: 1.15 },
  { id: "aurora",    name: "Aurora",       g: "Whimsical", key: [.55,.9,.9],     amb: [.08,.15,.3],  r: .5,  sat: .35, left: [0,.8,.4], right: [.5,.1,.9], top: [0,.4,.35] },
  { id: "mermaid",   name: "Mermaid",      g: "Whimsical", key: [.7,1.35,1.4],   amb: [.05,.4,.5],   r: .55, sat: .45, right: [.35,0,.5], glow: .35 },
  { id: "peach",     name: "Peach fizz",   g: "Whimsical", key: [1.4,1.1,.92],   amb: [1.1,.68,.5],  r: .7,  sat: .7,  glow: .45 },
  { id: "candle",    name: "Candle",       g: "Whimsical", key: [1.7,.95,.4],    amb: [.13,.04,.01], r: .38, sat: .55 },
  // --- Retro ---
  { id: "digicam",   name: "Digicam flash",g: "Retro", key: [1.45,1.45,1.5],  amb: [.42,.43,.52], r: .6,  sat: 1.1, con: 1.12, grain: .05 },
  { id: "seventies", name: "Seventies",    g: "Retro", key: [1.25,1.02,.7],   amb: [.85,.6,.36],  r: .9,  sat: .75, lift: [.14,.07,.03], grain: .08 },
  { id: "instant",   name: "Instant film", g: "Retro", key: [1.14,1.08,.96],  amb: [.82,.88,.85], r: .9,  sat: .8,  con: .9, lift: [.08,.09,.13], grain: .04 },
  { id: "greenfilm", name: "Green film",   g: "Retro", key: [1.05,1.2,.92],   amb: [.6,.8,.58],   r: .9,  sat: .7,  lift: [.02,.08,.05], grain: .08 },
  { id: "vhs",       name: "VHS",          g: "Retro", key: [1.1,1,1.2],      amb: [.75,.68,.98], r: .9,  sat: 1.2, scan: .22, shift: .006, grain: .1 },
  { id: "sepia",     name: "Sepia",        g: "Retro", key: [1.28,1.04,.74],  amb: [.72,.52,.33], r: .8,  sat: 0,   lift: [.08,.04,.02], grain: .08 },
  { id: "disco",     name: "Disco",        g: "Retro", key: [1,.62,.3],       amb: [.3,.12,.05],  r: .5,  sat: .5,  left: [.8,.35,0], right: [0,.4,.45], grain: .06 },
  { id: "faded",     name: "Faded pink",   g: "Retro", key: [1.12,.98,.98],   amb: [.95,.76,.78], r: .9,  sat: .55, con: .82, lift: [.18,.1,.12], grain: .06 },
  // --- Basic ---
  { id: "none",      name: "Natural",      g: "Basic", key: [1,1,1],        amb: [1,1,1],       r: 1 },
  { id: "soft",      name: "Soft",         g: "Basic", key: [1.12,1.1,1.1], amb: [1,1,1],       r: .8, glow: .4, con: .95 },
  { id: "bright",    name: "Bright",       g: "Basic", key: [1.32,1.32,1.32],amb: [1.15,1.15,1.15], r: .9 },
  { id: "warm",      name: "Warm",         g: "Basic", key: [1.15,1.04,.9], amb: [1.05,.94,.8], r: .9 },
  { id: "cool",      name: "Cool",         g: "Basic", key: [.98,1.06,1.18],amb: [.86,.95,1.08],r: .9 },
  { id: "bw",        name: "Black & white",g: "Basic", key: [1.15,1.15,1.15],amb: [.9,.9,.9],   r: .9, sat: 0, con: 1.15 },
  // --- Warna bebas: warnanya diisi dari color picker ---
  { id: "custom",    name: "Your own",     g: "Your own", key: [1,1,1], amb: [.2,.2,.2], r: .5, sat: .35, glow: .25 },
];
