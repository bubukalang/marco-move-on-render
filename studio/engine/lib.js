// Cartoon in 3D library: engine setup, textures, characters, all sets and props.
// Episodes only add a shots file (episodes/epN/build/shots.js). See CLAUDE.md.
"use strict";
const QS = new URLSearchParams(location.search);
const RES = +(QS.get("res") || 720), W = RES, H = Math.round(RES * 16 / 9), FPS = 30, SS = +(QS.get("ss") || 1.3);
const glc = document.getElementById("gl"); glc.width = W; glc.height = H;
const out = document.getElementById("out"); out.width = W; out.height = H;
const og = out.getContext("2d");
initGL(glc, W, H, SS);
const TIMING = window.TIMING;

// ---------------- helpers ----------------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeIO = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const hx = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const lin = (h, k = 1) => hx(h).map((v) => Math.pow(v, 2.2) * k);
let _s = 1; const rnd = () => ((_s = (_s * 16807) % 2147483647) / 2147483647);
const seed = (s) => { _s = s; };
const mkCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const speckle = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,240,220,${a * rnd()})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); } };
const ctex = (w, h, draw, repeat = true) => { const c = mkCanvas(w, h), g = c.getContext("2d"); draw(g, w, h); return canvasTex(c, repeat); };
const FONT = (px, w = 900) => `${w} ${px}px Montserrat`;
const SERIF = (px, w = 700) => `${w} ${px}px Georgia`;
const ID = M4.ident();

// ---------------- textures ----------------
const TX = {};
function woodTex(base, dark, planks = 6, vertical = false) {
  return ctex(512, 512, (g) => {
    if (vertical) { g.translate(512, 0); g.rotate(Math.PI / 2); }
    const h = 512 / planks;
    for (let i = 0; i < planks; i++) {
      g.fillStyle = base; g.fillRect(0, i * h, 512, h);
      g.globalAlpha = 0.12; for (let k = 0; k < 18; k++) { g.strokeStyle = rnd() < 0.5 ? dark : "#fff2dc"; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const y = i * h + rnd() * h; g.moveTo(0, y); g.bezierCurveTo(170, y + (rnd() - 0.5) * 8, 340, y + (rnd() - 0.5) * 8, 512, y + (rnd() - 0.5) * 6); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = dark; g.fillRect(0, i * h, 512, 3);
      g.fillRect(((i * 197) % 512), i * h, 3, h);
    }
    speckle(g, 512, 512, 2500, 0.12);
  });
}
function wallpaperTex(base, stripe, motif) {
  return ctex(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    g.fillStyle = stripe; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 18, 512);
    if (motif) { g.fillStyle = motif; for (let y = 32; y < 512; y += 64) for (let x = 40; x < 512; x += 64) { g.beginPath(); g.arc(x + 9, y + ((x / 64) % 2) * 32, 7, 0, 7); g.fill(); } }
    speckle(g, 512, 512, 3000, 0.1);
  });
}
function plainTex(base, n = 3000, a = 0.12) { return ctex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, n, a); }); }
function snowTex() {
  return ctex(1024, 1024, (g) => {
    g.fillStyle = "#e9eef8"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 60; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); g.fillStyle = `rgba(${rnd() < 0.5 ? "180,190,225" : "255,255,255"},${0.08 + rnd() * 0.12})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 40 + rnd() * 140, 20 + rnd() * 60, rnd() * 3, 0, 7); g.fill(); }
    speckle(g, 1024, 1024, 9000, 0.08);
  });
}
function roadSnowTex() {
  return ctex(512, 1024, (g) => {
    g.fillStyle = "#dfe5f2"; g.fillRect(0, 0, 512, 1024);
    for (const x of [130, 190, 320, 380]) { g.fillStyle = "rgba(120,120,160,0.35)"; g.fillRect(x, 0, 34, 1024); g.fillStyle = "rgba(90,80,110,0.25)"; for (let y = 0; y < 1024; y += 22) g.fillRect(x + 4, y, 26, 6); }
    speckle(g, 512, 1024, 7000, 0.1);
  });
}
function clapTex(base, trim, win) { // clapboard facade 8m x 8m, with windows and door
  return ctex(1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 22) { g.fillStyle = "rgba(40,30,50,0.22)"; g.fillRect(0, y, 1024, 3); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, y + 3, 1024, 4); }
    const PX = 128;
    const wnd = (cx, by, w, h) => { const x = cx - w / 2, y = 1024 - by - h; g.fillStyle = trim; g.fillRect(x - 12, y - 14, w + 24, h + 26); const gg = g.createLinearGradient(0, y, 0, y + h); gg.addColorStop(0, win ? "#ffd690" : "#6a7aa8"); gg.addColorStop(1, win ? "#e09a50" : "#2c3458"); g.fillStyle = gg; g.fillRect(x, y, w, h); g.strokeStyle = trim; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y + h); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke(); };
    wnd(2 * PX, 4.3 * PX, 1.0 * PX, 1.5 * PX); wnd(6 * PX, 4.3 * PX, 1.0 * PX, 1.5 * PX);
    wnd(1.6 * PX, 0.8 * PX, 1.8 * PX, 1.8 * PX); wnd(6.4 * PX, 0.8 * PX, 1.8 * PX, 1.8 * PX);
    g.fillStyle = trim; g.fillRect(3.4 * PX, 1024 - 2.6 * PX, 1.2 * PX, 2.6 * PX); g.fillStyle = "#5a3a2a"; g.fillRect(3.5 * PX, 1024 - 2.5 * PX, 1.0 * PX, 2.5 * PX);
    g.fillStyle = "#e8c060"; g.beginPath(); g.arc(4.3 * PX, 1024 - 1.25 * PX, 7, 0, 7); g.fill();
  }, false);
}
function brickTex() {
  return ctex(512, 512, (g) => {
    g.fillStyle = "#5a3a36"; g.fillRect(0, 0, 512, 512);
    const rows = 16, bh = 512 / rows, bw = 64;
    for (let r = 0; r < rows; r++) for (let c = -1; c < 9; c++) { const v = rnd(); g.fillStyle = `rgb(${150 + v * 40},${70 + v * 25},${58 + v * 20})`; g.fillRect(c * bw + (r % 2) * 32 + 3, r * bh + 3, bw - 6, bh - 6); }
    speckle(g, 512, 512, 4000, 0.15);
  });
}
function signTex(lines, bg, fg, w = 1024, h = 256, font = FONT, border = true) {
  return ctex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = fg; g.lineWidth = h * 0.05; g.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((l, i) => { const sz = l[1] || h * 0.4; g.font = font(sz); g.fillText(l[0], w / 2, h * (l[2] ?? (i + 1) / (lines.length + 1))); });
  }, false);
}
function paperTex(draw, w = 768, h = 1024, bg = "#f4ecd8") {
  return ctex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); speckle(g, w, h, 3500, 0.06); g.strokeStyle = "rgba(120,90,60,0.25)"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = "#2a1e18"; draw(g, w, h); }, false);
}
function checkDraw(g, w, h, amount = "$22.54", no = "00-000-001") {
  g.fillStyle = "#d8ead8"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) { g.fillStyle = "rgba(90,140,110,0.12)"; g.fillRect(0, y, w, 3); }
  g.strokeStyle = "#3a6a52"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = "#1e3a2c"; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.font = SERIF(34); g.fillText("TOWN TREASURER", 44, 78);
  g.font = FONT(30); g.textAlign = "right"; g.fillText("No. " + no, w - 44, 78);
  g.textAlign = "left"; g.font = SERIF(26, 400); g.fillText("JANUARY 31, 1940", 44, 128);
  g.font = SERIF(28, 400); g.fillText("PAY TO THE ORDER OF", 44, 196);
  g.font = SERIF(44, 700); g.fillText("MAY GREEN", 70, 252);
  g.fillStyle = "#fff"; g.fillRect(w - 300, 168, 250, 86); g.strokeStyle = "#1e3a2c"; g.lineWidth = 4; g.strokeRect(w - 300, 168, 250, 86);
  g.fillStyle = "#1e3a2c"; g.font = FONT(56); g.textAlign = "center"; g.fillText(amount, w - 175, 234);
  g.textAlign = "left"; g.font = SERIF(24, 400); g.fillText("TOWN PENSION · OLD-AGE INSURANCE BENEFIT", 44, h - 54);
}
const checkTex = () => ctex(1024, 448, (g, w, h) => checkDraw(g, w, h), false);
const genericCheckTex = () => ctex(512, 224, (g, w, h) => { g.scale(0.5, 0.5); checkDraw(g, 1024, 448, "$$$", "00-0" + String(100 + ((rnd() * 900) | 0)) + "-" + String((rnd() * 999) | 0).padStart(3, "0")); }, false);
function receiptTex() {
  return paperTex((g, w, h) => {
    g.textAlign = "center"; g.font = FONT(38); g.fillText("TOWN PENSION", w / 2, 90); g.font = FONT(26); g.fillText("TAXES PAID · MAY GREEN", w / 2, 136);
    g.fillRect(60, 166, w - 120, 4);
    g.textAlign = "left"; g.font = SERIF(46, 400);
    [["1937", "$9.00"], ["1938", "$9.00"], ["1939", "$6.75"]].forEach(([y, v], i) => { g.fillText(y, 80, 270 + i * 90); g.textAlign = "right"; g.fillText(v, w - 80, 270 + i * 90); g.textAlign = "left"; });
    g.fillRect(60, 500, w - 120, 4);
    g.font = FONT(50); g.fillText("TOTAL", 80, 600); g.textAlign = "right"; g.fillStyle = "#b8322c"; g.font = FONT(84); g.fillText("$24.75", w - 70, 610);
    g.fillStyle = "rgba(184,50,44,0.75)"; g.textAlign = "center"; g.save(); g.translate(w / 2, 820); g.rotate(-0.18); g.strokeStyle = "rgba(184,50,44,0.75)"; g.lineWidth = 10; g.strokeRect(-210, -60, 420, 120); g.font = FONT(64); g.fillText("PAID", 0, 22); g.restore();
  });
}

// ---------------- characters ----------------
const CAST = {
  gran: { hat: "none", hair: "#d6d2dc", glasses: true, coat: "#8a4a6a", vest: "#efe4d0", height: 0.9 },
  granOut: { hat: "boater", hatColor: "#4a2a3a", band: "#c8a040", hair: "#d6d2dc", glasses: true, coat: "#5a3a52", scarf: "#c86a4a", height: 0.9 },
  clerk: { hat: "none", hair: "#3a2a1e", coat: "#4e5e70", vest: "#ece6da", moustache: true },
  postman: { hat: "cap", hatColor: "#2a3a5a", band: "#c8a040", coat: "#2a3a5a", buttons: "#c8a040", hair: "#4a3020" },
  w1: { hat: "flatcap", hatColor: "#5a4a3a", coat: "#3a6a8a", hair: "#2a1e16" },
  w2: { hat: "helmet", hatColor: "#d8a830", coat: "#c86a3a", hair: "#6a4428" },
  w3: { hat: "beanie", hatColor: "#b83a3a", coat: "#4a7a4a", hair: "#2a1e16" },
  w4: { hat: "cap", hatColor: "#2a4a7a", coat: "#7a5a9a", hair: "#a06a3a" },
  w5: { hat: "messy", coat: "#3a3a4a", vest: "#e8903a", hair: "#1e1612" },
  w6: { hat: "none", coat: "#2f7f78", vest: "#f2e6c8", hair: "#e0b050", height: 0.95 },
  r1: { hat: "bowler", hatColor: "#3a3a3a", coat: "#6a5a4a", hair: "#d8d8d8", moustache: true, glasses: true },
  r2: { hat: "none", coat: "#7a6aa0", hair: "#e0e0e8", glasses: true, height: 0.9 },
};
const toonPool = []; // reuse billboard canvases/textures
function toonSlot(i) {
  if (toonPool[i]) return toonPool[i];
  const cv = mkCanvas(768, 1024), g = cv.getContext("2d");
  const tex = canvasTex(cv, false, true);
  const hM = 1.8, wM = (768 / 940) * hM, hh = (1024 / 940) * hM, foot = ((1024 - 1000) / 940) * hM;
  const geo = new Geo(); geo.quad([wM / 2, -foot, 0], [-wM / 2, -foot, 0], [-wM / 2, hh - foot, 0], [wM / 2, hh - foot, 0], [[0, 1], [1, 1], [1, 0], [0, 0]]);
  return (toonPool[i] = { cv, g, tex, mesh: mesh(geo), mat: { tex, color: [1, 1, 1], mode: 2, alphaTest: 0.45, toonLight: 0.3, shadowK: 0.55 } });
}

// ---------------- sets ----------------
const SETS = {};
const addTo = (list, geo, mat) => { list.push({ mesh: mesh(geo), model: ID, mat }); };
const flatQuad = (cx, y, cz, w, d, rot = 0) => { // horizontal quad facing up, rotated around y
  const c = Math.cos(rot), s = Math.sin(rot), P = (x, z) => [cx + x * c + z * s, y, cz - x * s + z * c];
  const g = new Geo(); g.quad(P(w / 2, d / 2), P(-w / 2, d / 2), P(-w / 2, -d / 2), P(w / 2, -d / 2), [[0, 0], [1, 0], [1, 1], [0, 1]]); return g;
};
const wallQuad = (x0, y0, x1, y1, z, flip = false) => { const g = new Geo(); if (!flip) g.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], [[0, 1], [1, 1], [1, 0], [0, 0]]); else g.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [[0, 1], [1, 1], [1, 0], [0, 0]]); return g; };
// vertical picture on a wall at z facing -z (towards a camera at lower z): left/right in screen = +x/-x
const picQuad = (cx, cy, z, w, h) => { const g = new Geo(); g.quad([cx + w / 2, cy - h / 2, z], [cx - w / 2, cy - h / 2, z], [cx - w / 2, cy + h / 2, z], [cx + w / 2, cy + h / 2, z], [[0, 1], [1, 1], [1, 0], [0, 0]]); return g; };
const picQuadX = (x, cy, cz, w, h, facePlus = true) => { const g = new Geo(); if (facePlus) g.quad([x, cy - h / 2, cz + w / 2], [x, cy - h / 2, cz - w / 2], [x, cy + h / 2, cz - w / 2], [x, cy + h / 2, cz + w / 2], [[0, 1], [1, 1], [1, 0], [0, 0]]); else g.quad([x, cy - h / 2, cz - w / 2], [x, cy - h / 2, cz + w / 2], [x, cy + h / 2, cz + w / 2], [x, cy + h / 2, cz - w / 2], [[0, 1], [1, 1], [1, 0], [0, 0]]); return g; };

// dynamic canvases
const DYN = {};
function dynTex(name, w, h) { const cv = mkCanvas(w, h); DYN[name] = { cv, g: cv.getContext("2d"), tex: canvasTex(cv, false) }; return DYN[name]; }
function upd(name) { updateTex(DYN[name].tex, DYN[name].cv, true); }

function buildStage() { // money desk in a bank back-office
  const it = []; seed(21);
  TX.desk = woodTex("#6a3a24", "#2a140c", 5); TX.panel = woodTex("#7a4a2c", "#2a160c", 8, true); TX.wallG = wallpaperTex("#2f5a48", "#2a5040", "#c8a860");
  addTo(it, new Geo().box(-3, 3, 0.86, 0.96, -1.6, 1.6, 1.2), { tex: TX.desk, color: [1, 1, 1], spec: 0.5, rough: 0.3 });
  addTo(it, new Geo().box(-3, 3, 0, 0.86, 1.2, 1.6, 1.2), { tex: TX.desk, color: [0.8, 0.8, 0.8] });
  addTo(it, new Geo().box(-8, 8, -0.01, 0, -8, 8, 2), { tex: TX.panel, color: [0.75, 0.7, 0.7] });
  addTo(it, wallQuad(-8, 0, 8, 6, 3.2), { tex: TX.wallG, color: [1, 1, 1] }); // back wall (z=3.2)
  addTo(it, new Geo().box(-8, 8, 0, 1.3, 3.1, 3.2, 1.2), { tex: TX.panel, color: [1, 1, 1] });
  // tally board on the wall
  DYN.tally || dynTex("tally", 1024, 300);
  addTo(it, new Geo().box(-1.9, 1.9, 2.0, 3.3, 3.0, 3.12), { color: hx("#3a2418"), outline: 0.02, spec: 0.3 });
  addTo(it, picQuad(0, 2.65, 2.995, 3.6, 1.06), { tex: DYN.tally.tex, color: [1, 1, 1], mode: 2, toonLight: 0.15, em: lin("#ffd9a0", 0.12), late: true });
  // banker's lamp
  const lamp = new Geo(); lamp.cyl([-2.2, 0.98, 0.9], 0.18, 0.04, "y", 20); lamp.cyl([-2.2, 1.2, 0.9], 0.025, 0.44, "y", 8);
  addTo(it, lamp, { color: hx("#c8a040"), spec: 1.2, rough: 0.2, outline: 0.01 });
  const shade = new Geo(); shade.ellip([-2.2, 1.45, 0.9], [0.42, 0.1, 0.16], 14, 0); addTo(it, shade, { color: hx("#2f7a52"), spec: 1.0, rough: 0.15, outline: 0.012 });
  const bulb = new Geo(); bulb.box(-2.5, -1.9, 1.36, 1.38, 0.84, 0.96); addTo(it, bulb, { color: [1, 0.9, 0.7], em: lin("#ffd9a0", 6), noShadow: true });
  // ink pot + pen, stamp, coins
  const pot = new Geo(); pot.cyl([2.2, 1.04, 0.6], 0.12, 0.16, "y", 18); addTo(it, pot, { color: hx("#1e2440"), spec: 1.4, rough: 0.1, outline: 0.01 });
  const coins = new Geo(); for (let i = 0; i < 9; i++) coins.cyl([1.7 + (i % 3) * 0.05, 0.97 + i * 0.012, -0.9], 0.11, 0.011, "y", 18); addTo(it, coins, { color: hx("#e0b040"), spec: 1.6, rough: 0.2, outline: 0.006 });
  // receipt (flat on desk)
  TX.receipt = receiptTex();
  addTo(it, flatQuad(-0.55, 0.962, -0.2, 0.62, 0.83, 0.12), { tex: TX.receipt, color: [1, 1, 1] });
  SETS.stage = { items: it, env: envInterior("#ffd2a0", [-0.45, 0.85, -0.5], "#3a3048", 1.0), tally: true };
  // check stack geometry (unit check)
  const ck = new Geo(); ck.box(-0.36, 0.36, 0, 0.006, -0.16, 0.16); SETS.stage.ckMesh = mesh(ck);
  TX.ckTop = ctex(512, 224, (g, w, h) => { g.scale(0.5, 0.5); checkDraw(g, 1024, 448, "$22.54"); }, false);
  const ckTop = flatQuad(0, 0.0062, 0, 0.72, 0.32); SETS.stage.ckTopMesh = mesh(ckTop);
  TX.firstCheck = checkTex();
  const fc = flatQuad(0, 0, 0, 0.92, 0.4); SETS.stage.firstMesh = mesh(fc);
  // piggy bank halves
  const pig = (side) => { const g = new Geo(); g.ellip([0, 0, 0], [0.62, 0.5, 0.5], 22, side); return g; };
  SETS.stage.pigL = mesh(pig(-1)); SETS.stage.pigR = mesh(pig(1));
  const snout = new Geo(); snout.cyl([0, 0, 0], 0.17, 0.14, "x", 20); SETS.stage.snout = mesh(snout);
  const leg = new Geo(); leg.cyl([0, 0, 0], 0.09, 0.24, "y", 14); SETS.stage.leg = mesh(leg);
  const ear = new Geo(); ear.cone([0, 0, 0], 0.11, 0.0, 0.16, 12); SETS.stage.ear = mesh(ear);
  TX.pigTag = signTex([["MAY GREEN", 70, 0.38], ["SAVINGS", 52, 0.72]], "#f4ecd8", "#2a1e18", 512, 256);
  const tag = new Geo(); tag.quad([0.3, -0.15, 0], [-0.3, -0.15, 0], [-0.3, 0.15, 0], [0.3, 0.15, 0], [[0, 1], [1, 1], [1, 0], [0, 0]]); SETS.stage.tag = mesh(tag);
}
function envInterior(key, dir, ground, k = 1) {
  return { sunDir: V.norm(dir), sunCol: lin(key, 1.7 * k), sunSky: [0, 0, 0], hemiSky: lin("#b4aed8", 0.62 * k), hemiGround: lin(ground, 0.55 * k),
    fog: lin("#3a2a30", 1), fogD: 0.004, fogH: 20, skyTop: lin("#2a2030"), skyMid: lin("#3a2a38"), skyHor: lin("#4a3440"), shadowCenter: [0, 0.8, 0.5], shadowExtent: 6 };
}

function buildBelt() { // conveyor in a warm workshop
  const it = []; seed(33);
  TX.floorB = woodTex("#8a5a34", "#3a2010", 8);
  addTo(it, new Geo().box(-12, 12, -0.01, 0, -8, 8, 1.6), { tex: TX.floorB, color: [1, 1, 1], spec: 0.25, rough: 0.4 });
  TX.brickB = brickTex();
  addTo(it, wallQuad(-12, 0, 12, 7, 3.4), { tex: TX.brickB, color: [1, 1, 1] });
  addTo(it, new Geo().box(-5, 5, 0.75, 0.85, -0.4, 0.4), { color: hx("#3a3a44"), spec: 0.4, outline: 0.015 });
  const legs = new Geo(); for (let x = -4.6; x <= 4.6; x += 1.15) for (const z of [-0.33, 0.33]) legs.box(x - 0.05, x + 0.05, 0, 0.75, z - 0.05, z + 0.05);
  addTo(it, legs, { color: hx("#6a6a78"), spec: 0.6, outline: 0.01 });
  TX.belt = ctex(256, 256, (g) => { g.fillStyle = "#2a2a30"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#3e3e48"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); speckle(g, 256, 256, 1500, 0.2); });
  const bt = new Geo(); bt.quad([5, 0.852, -0.36], [-5, 0.852, -0.36], [-5, 0.852, 0.36], [5, 0.852, 0.36], [[10, 0], [0, 0], [0, 1], [10, 1]]);
  SETS.beltScroll = { mesh: mesh(bt), mat: { tex: TX.belt, color: [1, 1, 1], spec: 0.3, scroll: [0, 0] } };
  // signs above
  TX.sW = signTex([["WORKERS TODAY", 120]], "#2f5a48", "#f4ead0", 1024, 256); TX.sR = signTex([["RETIREES TODAY", 120]], "#7a2e2a", "#f4ead0", 1024, 256);
  addTo(it, new Geo().box(1.0, 4.0, 3.0, 3.75, 3.2, 3.3), { color: hx("#2a1a10"), outline: 0.02 });
  addTo(it, picQuad(2.5, 3.375, 3.19, 2.9, 0.7), { tex: TX.sW, color: [1, 1, 1], late: true });
  addTo(it, new Geo().box(-4.0, -1.0, 3.0, 3.75, 3.2, 3.3), { color: hx("#2a1a10"), outline: 0.02 });
  addTo(it, picQuad(-2.5, 3.375, 3.19, 2.9, 0.7), { tex: TX.sR, color: [1, 1, 1], late: true });
  // hanging lamps
  const cords = new Geo(), heads = new Geo();
  for (const x of [-3, 0, 3]) { cords.box(x - 0.01, x + 0.01, 3.2, 7, 1.2 - 0.01, 1.2 + 0.01); heads.cone([x, 2.9, 1.2], 0.45, 0.08, 0.3, 18); }
  addTo(it, cords, { color: [0.1, 0.1, 0.1] }); addTo(it, heads, { color: hx("#2f6a5a"), spec: 0.8, outline: 0.012 });
  const bulbs = new Geo(); for (const x of [-3, 0, 3]) bulbs.sphere([x, 2.88, 1.2], 0.12, 10); addTo(it, bulbs, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 8), noShadow: true });
  // year plaques (shot 20)
  DYN.years || dynTex("years", 1024, 256);
  addTo(it, new Geo().box(-0.35 + 2.0, 1.65 + 2.0, 1.55, 2.25, 0.62, 0.68), { color: hx("#2a1a10"), outline: 0.015 });
  addTo(it, picQuad(2.65, 1.9, 0.615, 1.6, 0.6), { tex: DYN.years.tex, color: [1, 1, 1], late: true });
  SETS.belt = { items: it, env: envInterior("#ffd2a0", [-0.35, 0.9, -0.55], "#4a3040", 1.0) };
  SETS.belt.env.shadowCenter = [0, 0.8, 0.5]; SETS.belt.env.shadowExtent = 7;
  const coin = new Geo(); coin.cyl([0, 0.12, 0], 0.12, 0.03, "z", 22); SETS.coinMesh = mesh(coin);
}

function buildTown() {
  const it = []; seed(44);
  TX.snow = snowTex(); TX.road = roadSnowTex();
  addTo(it, new Geo().box(-40, 40, -0.02, 0, -20, 160, 6), { tex: TX.snow, color: [1, 1, 1], spec: 0.25, rough: 0.5 });
  const rd = new Geo(); rd.quad([3.5, 0.003, -20], [-3.5, 0.003, -20], [-3.5, 0.003, 160], [3.5, 0.003, 160], [[1, 0], [0, 0], [0, 18], [1, 18]]); addTo(it, rd, { tex: TX.road, color: [1, 1, 1], spec: 0.2 });
  const swk = new Geo(); swk.box(-6, -3.5, 0, 0.12, -20, 160, 1.5); swk.box(3.5, 6, 0, 0.12, -20, 160, 1.5); addTo(it, swk, { tex: TX.snow, color: [0.97, 0.97, 1.0] });
  const PAL = [["#c94a3a", "#f4ecdc"], ["#e8dcc0", "#f8f4ea"], ["#5a7a9a", "#f4ecdc"], ["#e2c070", "#f8f4ea"], ["#7a9a6a", "#f4ecdc"], ["#f2eee4", "#5a6a8a"]];
  const facTex = PAL.map(([b, t], i) => clapTex(b, t, i % 2 === 0));
  const bodies = {};
  const roofs = new Geo(), snowRoofs = new Geo();
  const house = (side, z, w, h, k, roofCol) => {
    const x = side * 7, d = 8;
    const f = new Geo();
    if (side < 0) f.quad([x, 0, z + w], [x, 0, z], [x, h, z], [x, h, z + w], [[1, 0], [0, 0], [0, h / 8], [1, h / 8]]);
    else f.quad([x, 0, z], [x, 0, z + w], [x, h, z + w], [x, h, z], [[0, 0], [1, 0], [1, h / 8], [0, h / 8]]);
    addTo(it, f, { tex: facTex[k], color: [1, 1, 1], spec: 0.05 });
    const x0 = side < 0 ? x - d : x, x1 = side < 0 ? x : x + d;
    const b = new Geo(); b.box(x0, x1, 0, h, z + 0.02, z + w - 0.02, 0, { [side < 0 ? "right" : "left"]: true });
    addTo(it, b, { color: hx(PAL[k][0]) });
    // gable roof along z
    const xm = (x0 + x1) / 2, rh = 2.6;
    roofs.hexa([[x0 - 0.4, h, z + w + 0.3], [x1 + 0.4, h, z + w + 0.3], [x1 + 0.4, h, z - 0.3], [x0 - 0.4, h, z - 0.3], [xm, h + rh, z + w + 0.3], [xm, h + rh, z + w + 0.3], [xm, h + rh, z - 0.3], [xm, h + rh, z - 0.3]]);
    snowRoofs.hexa([[x0 - 0.42, h + 0.12, z + w + 0.32], [x1 + 0.42, h + 0.12, z + w + 0.32], [x1 + 0.42, h + 0.12, z - 0.32], [x0 - 0.42, h + 0.12, z - 0.32], [xm, h + rh + 0.14, z + w + 0.32], [xm, h + rh + 0.14, z + w + 0.32], [xm, h + rh + 0.14, z - 0.32], [xm, h + rh + 0.14, z - 0.32]]);
  };
  let k = 0;
  for (const side of [-1, 1]) { let z = -6; while (z < 110) { const w = 7 + rnd() * 3; const hit = (side > 0 && z + w > 21 && z < 40) || (side > 0 && z + w > 41 && z < 57) || (side < 0 && z + w > 51 && z < 70); const hh = 5.5 + rnd() * 2.5, kk = k++ % PAL.length; if (!hit) house(side, z, w, hh, kk); z += w + 1.5 + rnd() * 2; } }
  addTo(it, roofs, { color: hx("#4a4058"), spec: 0.1 }); addTo(it, snowRoofs, { color: hx("#f4f6fc"), spec: 0.2 });
  // church at the end of the street
  const ch = new Geo(); ch.box(-3, 3, 0, 7, 118, 126); addTo(it, ch, { color: hx("#f4f0e6"), outline: 0.03 });
  const tw = new Geo(); tw.box(-1.2, 1.2, 7, 12, 117.5, 119.9); addTo(it, tw, { color: hx("#f4f0e6"), outline: 0.03 });
  const sp = new Geo(); sp.cone([0, 12, 118.7], 1.5, 0, 6, 4); addTo(it, sp, { color: hx("#4a4058"), outline: 0.03 });
  // pines
  const pine = new Geo(), pineS = new Geo(), trunk = new Geo();
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = side * (17 + rnd() * 14), z = -10 + rnd() * 140, s = 0.8 + rnd() * 0.8;
    trunk.cyl([x, 0.6 * s, z], 0.25 * s, 1.2 * s, "y", 8);
    for (let j = 0; j < 3; j++) { pine.cone([x, (1 + j * 1.5) * s, z], (2.2 - j * 0.55) * s, 0.1, 2.4 * s, 10); pineS.cone([x, (1.9 + j * 1.5) * s, z], (1.3 - j * 0.35) * s, 0.05, 1.3 * s, 10); } }
  addTo(it, trunk, { color: hx("#4a3020") }); addTo(it, pine, { color: hx("#2f5a48") }); addTo(it, pineS, { color: hx("#f0f4fc") });
  // old street lamps
  const lp = new Geo(), lh = new Geo();
  for (let z = 4; z < 110; z += 16) for (const s of [-1, 1]) { const x = s * 3.9; if (s > 0 && z + 8 > 20 && z + 8 < 58) continue; lp.cyl([x, 1.8, z + (s > 0 ? 8 : 0)], 0.06, 3.6, "y", 10); lh.box(x - 0.18, x + 0.18, 3.6, 4.0, z + (s > 0 ? 8 : 0) - 0.18, z + (s > 0 ? 8 : 0) + 0.18); }
  addTo(it, lp, { color: hx("#1e2430"), outline: 0.01 }); addTo(it, lh, { color: [1, 0.9, 0.7], em: lin("#ffd08a", 3), noShadow: true });
  // shop signs + welcome sign
  TX.sLud = signTex([["RIVERTON", 150, 0.42], ["EST. 1886", 70, 0.78]], "#2f4a6a", "#f4ead0", 1024, 384);
  addTo(it, new Geo().box(-5.6, -5.5, 0, 1.4, 10.8, 10.9), { color: hx("#3a2a1e") }); addTo(it, new Geo().box(-5.6, -5.5, 0, 1.4, 13.0, 13.1), { color: hx("#3a2a1e") });
  addTo(it, new Geo().box(-5.62, -5.48, 1.2, 2.5, 10.7, 13.2), { color: hx("#3a2a1e"), outline: 0.02 });
  addTo(it, picQuadX(-5.47, 1.85, 11.95, 2.3, 1.15, true), { tex: TX.sLud, color: [1, 1, 1], late: true });
  TX.sStore = signTex([["GENERAL STORE", 130]], "#7a2e2a", "#f4ead0", 1024, 200); TX.sPost = signTex([["POST OFFICE", 130]], "#2f4a6a", "#f4ead0", 1024, 200);
  addTo(it, picQuadX(-6.98, 4.4, 2.5, 4.2, 0.8, true), { tex: TX.sStore, color: [1, 1, 1] });
  addTo(it, picQuadX(6.98, 4.4, 15, 4.2, 0.8, false), { tex: TX.sPost, color: [1, 1, 1] });
  // newspaper box on the sidewalk with 1939
  TX.news39 = paperTex((g, w, h) => { g.textAlign = "center"; g.font = SERIF(66); g.fillText("The Vermont Tribune", w / 2, 100); g.fillRect(40, 130, w - 80, 6); g.font = FONT(220); g.fillText("1939", w / 2, 420); g.font = SERIF(40, 400); for (let i = 0; i < 9; i++) g.fillRect(60 + (i % 2) * 340, 520 + Math.floor(i / 2) * 70, 300, 14); });
  addTo(it, new Geo().box(-4.8, -4.0, 0, 1.25, 7.6, 8.3), { color: hx("#b8322c"), outline: 0.015, spec: 0.5 });
  addTo(it, picQuadX(-3.99, 1.0, 7.95, 0.5, 0.62, true), { tex: TX.news39, color: [1, 1, 1], late: true });
  // Rutland: Social Security Board field office (brick) on the right, z 23..39
  TX.brick = brickTex();
  const so = new Geo(); so.quad([7, 0, 24], [7, 0, 38], [7, 9, 38], [7, 9, 24], [[0, 0], [5, 0], [5, 3.5], [0, 3.5]]); addTo(it, so, { tex: TX.brick, color: [1, 1, 1] });
  addTo(it, new Geo().box(7, 15, 0, 9, 24, 38, 0, { left: true }), { color: hx("#8a4a3a") });
  addTo(it, new Geo().box(6.6, 7.2, 8.8, 9.3, 23.6, 38.4), { color: hx("#e8e0d0") });
  TX.sSSB = signTex([["TOWN PENSION BOARD", 92, 0.4], ["FIELD OFFICE", 60, 0.76]], "#1e2f4a", "#f4ead0", 1024, 300);
  addTo(it, new Geo().box(6.8, 6.98, 4.0, 5.4, 26.2, 35.8), { color: hx("#1e2f4a"), outline: 0.02 });
  addTo(it, picQuadX(6.79, 4.7, 31, 9.4, 1.32, false), { tex: TX.sSSB, color: [1, 1, 1], late: true });
  const door = new Geo(); door.box(6.85, 7.0, 0.12, 3.0, 30.2, 31.8); addTo(it, door, { color: hx("#3a2418"), outline: 0.015 });
  const dw = new Geo(); dw.box(6.84, 6.86, 1.6, 2.7, 30.5, 31.5); addTo(it, dw, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 1.5) });
  const wins = new Geo(); for (const z of [25.5, 28, 34, 36.5]) for (const y of [1.2, 5.9]) wins.box(6.86, 6.9, y, y + 1.7, z - 0.6, z + 0.6);
  addTo(it, wins, { color: [0.9, 0.75, 0.5], em: lin("#ffbf70", 1.2) });
  // Ida's house (z ~ 60, left) with porch + mailbox
  const ih = new Geo(); ih.quad([-8, 0, 66], [-8, 0, 56], [-8, 6, 56], [-8, 6, 66], [[1, 0], [0, 0], [0, 0.75], [1, 0.75]]); addTo(it, ih, { tex: facTex[1], color: [1, 1, 1] });
  addTo(it, new Geo().box(-8, -6.3, 0, 0.45, 56.5, 65.5), { color: hx("#e8e0d0"), outline: 0.015 });
  const posts = new Geo(); for (const z of [56.8, 61, 65.2]) posts.box(-6.45, -6.3, 0.45, 3.3, z - 0.08, z + 0.08); posts.box(-8, -6.2, 3.3, 3.5, 56.5, 65.5); addTo(it, posts, { color: hx("#f4f0e6"), outline: 0.012 });
  const mpost = new Geo(); mpost.box(-4.15, -4.0, 0, 1.15, 59.9, 60.05); addTo(it, mpost, { color: hx("#4a3020"), outline: 0.012 });
  const mbox = new Geo(); mbox.box(-4.38, -3.78, 1.15, 1.5, 59.7, 60.25); mbox.cyl([-4.08, 1.5, 59.975], 0.3, 0.55, "z", 16); addTo(it, mbox, { color: hx("#3a4a5a"), spec: 0.8, rough: 0.3, outline: 0.012 });
  TX.news40 = paperTex((g, w, h) => { g.textAlign = "center"; g.font = SERIF(66); g.fillText("The Vermont Tribune", w / 2, 100); g.fillRect(40, 130, w - 80, 6); g.font = FONT(120); g.fillText("FEBRUARY", w / 2, 300); g.font = FONT(200); g.fillText("1940", w / 2, 500); for (let i = 0; i < 6; i++) g.fillRect(60 + (i % 2) * 340, 600 + Math.floor(i / 2) * 70, 300, 14); });
  addTo(it, flatQuad(-5.8, 0.47, 62.2, 0.62, 0.8, 1.3), { tex: TX.news40, color: [1, 1, 1] });
  SETS.town = { items: it, snow: true, env: {
    sunDir: V.norm([0.55, 0.62, 0.55]), sunCol: lin("#fff1e0", 1.5), sunSky: lin("#fff4e0", 0.5), hemiSky: lin("#a9bbe8", 0.85), hemiGround: lin("#c9d0e6", 0.5),
    fog: lin("#d4dbee", 1.0), fogD: 0.0055, fogH: 30, skyTop: lin("#7f98cc"), skyMid: lin("#bcc8e4"), skyHor: lin("#eef0f6"), shadowCenter: [0, 0, 20], shadowExtent: 30 } };
  const flag = new Geo(); flag.box(-0.02, 0.02, 0, 0.32, -0.05, 0.05); flag.box(-0.02, 0.02, 0.2, 0.32, 0.05, 0.2); SETS.flagMesh = mesh(flag);
}

function room(it, wallTex, floorTex, w = 7, d = 7, h = 3.4, wainscot = null) {
  addTo(it, new Geo().box(-w, w, -0.01, 0, -d, d, 1.4), { tex: floorTex, color: [1, 1, 1], spec: 0.3, rough: 0.35 });
  addTo(it, wallQuad(-w, 0, w, h, d), { tex: wallTex, color: [1, 1, 1] });
  addTo(it, picQuadX(w, h / 2, 0, 2 * d, h, false), { tex: wallTex, color: [1, 1, 1] });
  addTo(it, picQuadX(-w, h / 2, 0, 2 * d, h, true), { tex: wallTex, color: [1, 1, 1] });
  addTo(it, new Geo().box(-w, w, h, h + 0.05, -d, d), { color: hx("#efe4d0") });
  if (wainscot) { addTo(it, new Geo().box(-w, w, 0, 1.1, d - 0.08, d), { tex: wainscot, color: [1, 1, 1] }); addTo(it, new Geo().box(w - 0.08, w, 0, 1.1, -d, d), { tex: wainscot, color: [1, 1, 1] }); addTo(it, new Geo().box(-w, -w + 0.08, 0, 1.1, -d, d), { tex: wainscot, color: [1, 1, 1] }); }
}
function windowOn(it, cx, cy, z, w, h) { // bright snowy window in a back wall at z
  TX.winView = TX.winView || ctex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#b8c8ee"); gr.addColorStop(0.6, "#e8ecf8"); gr.addColorStop(1, "#ffffff"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#6a7a9a"; for (let i = 0; i < 7; i++) { const x = i * 80 + 20; g.beginPath(); g.moveTo(x, 330); g.lineTo(x + 40, 200 - (i % 2) * 40); g.lineTo(x + 80, 330); g.fill(); }
    g.fillStyle = "#ffffff"; g.fillRect(0, 330, 512, 182); }, false);
  addTo(it, picQuad(cx, cy, z - 0.01, w, h), { tex: TX.winView, color: [1, 1, 1], em: lin("#ffffff", 1.2), mode: 2, toonLight: 0.0, noShadow: true });
  const fr = new Geo(); fr.box(cx - w / 2 - 0.1, cx + w / 2 + 0.1, cy - h / 2 - 0.1, cy - h / 2, z - 0.15, z); fr.box(cx - w / 2 - 0.1, cx + w / 2 + 0.1, cy + h / 2, cy + h / 2 + 0.1, z - 0.1, z);
  fr.box(cx - w / 2 - 0.1, cx - w / 2, cy - h / 2, cy + h / 2, z - 0.1, z); fr.box(cx + w / 2, cx + w / 2 + 0.1, cy - h / 2, cy + h / 2, z - 0.1, z); fr.box(cx - 0.03, cx + 0.03, cy - h / 2, cy + h / 2, z - 0.08, z); fr.box(cx - w / 2, cx + w / 2, cy - 0.03, cy + 0.03, z - 0.08, z);
  addTo(it, fr, { color: hx("#f4efe4"), outline: 0.01 });
}

function buildLaw() {
  const it = []; seed(55);
  TX.wpLaw = wallpaperTex("#c9b48a", "#bea67a", null); TX.floorL = woodTex("#7a4a2a", "#2a160c", 10); TX.wain = woodTex("#5a321e", "#24120a", 6, true);
  room(it, TX.wpLaw, TX.floorL, 6, 6, 3.4, TX.wain);
  windowOn(it, 1.8, 2.0, 6, 1.6, 1.7);
  // desk
  TX.deskL = woodTex("#6a3a22", "#2a140a", 4);
  addTo(it, new Geo().box(-1.2, 1.2, 0.74, 0.8, 1.2, 2.2, 1), { tex: TX.deskL, color: [1, 1, 1], spec: 0.4, rough: 0.3, outline: 0.012 });
  addTo(it, new Geo().box(-1.15, -0.55, 0, 0.74, 1.3, 2.15, 1).box(0.55, 1.15, 0, 0.74, 1.3, 2.15, 1), { tex: TX.deskL, color: [0.85, 0.85, 0.85], outline: 0.012 });
  // typewriter
  const tw = new Geo(); tw.hexa([[-0.32, 0.8, 1.45], [0.32, 0.8, 1.45], [0.32, 0.8, 1.85], [-0.32, 0.8, 1.85], [-0.3, 0.92, 1.5], [0.3, 0.92, 1.5], [0.3, 1.0, 1.82], [-0.3, 1.0, 1.82]]);
  tw.cyl([0, 1.05, 1.86], 0.05, 0.62, "x", 14);
  addTo(it, tw, { color: hx("#22222a"), spec: 1.0, rough: 0.2, outline: 0.01 });
  const keys = new Geo(); for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) keys.cyl([-0.24 + c * 0.06, 0.93 + r * 0.025, 1.52 + r * 0.07], 0.022, 0.02, "y", 10);
  addTo(it, keys, { color: hx("#efe8d8"), spec: 0.6 });
  addTo(it, picQuad(0, 1.22, 1.87, 0.34, 0.36), { color: hx("#f8f4ea") });
  // file cabinet, bookshelf, coat rack
  addTo(it, new Geo().box(-4.6, -3.8, 0, 1.4, 5.2, 5.95), { color: hx("#5a6a5a"), spec: 0.6, outline: 0.015 });
  const shelf = new Geo(); shelf.box(2.9, 4.9, 0, 2.6, 5.6, 5.95);
  addTo(it, shelf, { tex: TX.deskL, color: [0.8, 0.8, 0.8], outline: 0.015 });
  const books = new Geo(); const bcol = ["#7a2e2a", "#2f4a6a", "#3a5a3a", "#8a6a2a", "#5a2a4a"];
  for (let r = 0; r < 4; r++) { let x = 3.0; while (x < 4.8) { const bw = 0.06 + rnd() * 0.06; books.box(x, x + bw, 0.15 + r * 0.62, 0.15 + r * 0.62 + 0.4 + rnd() * 0.1, 5.62, 5.85); x += bw + 0.01; } }
  addTo(it, books, { color: hx(bcol[2]), spec: 0.2 });
  const rack = new Geo(); rack.cyl([-2.6, 1.0, 5.2], 0.04, 2.0, "y", 8); rack.cyl([-2.6, 0.04, 5.2], 0.3, 0.06, "y", 16); addTo(it, rack, { color: hx("#3a2418"), outline: 0.01 });
  // calendar NOVEMBER 1939 + cake 65
  TX.calNov = paperTex((g, w, h) => { g.textAlign = "center"; g.fillStyle = "#b8322c"; g.fillRect(0, 0, w, 230); g.fillStyle = "#fff"; g.font = FONT(100); g.fillText("NOV", w / 2, 120); g.font = FONT(80); g.fillText("1939", w / 2, 205); g.fillStyle = "#2a1e18"; g.font = FONT(44);
    for (let i = 0; i < 30; i++) { const x = 70 + (i % 7) * 105, y = 330 + Math.floor(i / 7) * 120; g.fillText(String(i + 1), x, y); } g.strokeStyle = "#b8322c"; g.lineWidth = 8; g.beginPath(); g.arc(70 + 3 * 105, 330 - 15, 48, 0, 7); g.stroke(); });
  addTo(it, picQuad(-1.4, 2.0, 5.98, 0.6, 0.8), { tex: TX.calNov, color: [1, 1, 1] });
  SETS.law = { items: it, env: envInterior("#fff0dc", [0.25, 0.75, 0.6], "#5a3a3a", 1.05) };
  SETS.law.env.shadowCenter = [0, 0.8, 2]; SETS.law.env.shadowExtent = 5;
  // cake (used in shot 5)
  const cake = new Geo(); cake.cyl([0, 0.11, 0], 0.22, 0.22, "y", 24); SETS.cakeMesh = mesh(cake);
  const icing = new Geo(); icing.cyl([0, 0.225, 0], 0.225, 0.03, "y", 24); SETS.icingMesh = mesh(icing);
  const candle = new Geo(); candle.cyl([0, 0.3, 0], 0.012, 0.12, "y", 8); SETS.candleMesh = mesh(candle);
  const flame = new Geo(); flame.ellip([0, 0.385, 0], [0.018, 0.035, 0.018], 8); SETS.flameMesh = mesh(flame);
  DYN.cakeNum || dynTex("cakeNum", 256, 160);
  const cn = new Geo(); cn.quad([0.16, 0, 0], [-0.16, 0, 0], [-0.16, 0.2, 0], [0.16, 0.2, 0], [[0, 1], [1, 1], [1, 0], [0, 0]]); SETS.cakeNumMesh = mesh(cn);
}

function buildSSO() {
  const it = []; seed(66);
  TX.wpS = wallpaperTex("#d8cfb4", "#cdc3a6", null); TX.floorS = ctex(512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#2a2a34" : "#d8d0c0"; g.fillRect(i * 64, j * 64, 64, 64); } speckle(g, 512, 512, 3000, 0.1); });
  room(it, TX.wpS, TX.floorS, 6, 6, 3.6, TX.wain || woodTex("#5a321e", "#24120a", 6, true));
  // counter across the room at z=1.6
  addTo(it, new Geo().box(-4, 4, 0, 1.1, 1.4, 2.0, 1), { tex: TX.deskL || woodTex("#6a3a22", "#2a140a", 4), color: [1, 1, 1], spec: 0.4, outline: 0.015 });
  addTo(it, new Geo().box(-4.1, 4.1, 1.1, 1.18, 1.3, 2.05), { color: hx("#4a2a18"), spec: 0.6, outline: 0.012 });
  const grille = new Geo(); for (let x = -1.0; x <= 1.0; x += 0.12) grille.box(x - 0.012, x + 0.012, 1.18, 2.3, 1.68, 1.7); grille.box(-1.05, 1.05, 2.28, 2.36, 1.66, 1.72); grille.box(-1.05, -0.95, 1.18, 2.36, 1.66, 1.72); grille.box(0.95, 1.05, 1.18, 2.36, 1.66, 1.72);
  addTo(it, grille, { color: hx("#c8a040"), spec: 1.4, rough: 0.2, outline: 0.006 });
  TX.pSS = signTex([["DEPARTMENT STORE", 110, 0.3], ["CLOTHING · SHOES · HOME", 58, 0.6], ["OPEN 9 TO 5", 64, 0.84]], "#1e2f4a", "#f4ead0", 1024, 512);
  addTo(it, picQuad(2.6, 2.4, 5.98, 2.0, 1.0), { tex: TX.pSS, color: [1, 1, 1] });
  TX.pBoard = signTex([["CUSTOMER SERVICE", 92]], "#7a2e2a", "#f4ead0", 1024, 160);
  addTo(it, picQuad(0, 2.75, 1.69, 2.2, 0.34), { tex: TX.pBoard, color: [1, 1, 1], late: true });
  // wall clock + pendant lamps
  const clk = new Geo(); clk.cyl([-2.6, 2.6, 5.95], 0.32, 0.08, "z", 28); addTo(it, clk, { color: hx("#3a2418"), outline: 0.012 });
  TX.clkFace = ctex(256, 256, (g) => { g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#2a1e18"; g.lineWidth = 8; g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84); g.stroke(); } g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 + 10); g.moveTo(128, 128); g.lineTo(128 - 10, 40); g.stroke(); }, false);
  addTo(it, picQuad(-2.6, 2.6, 5.9, 0.56, 0.56), { tex: TX.clkFace, color: [1, 1, 1], late: true });
  const pend = new Geo(), pb = new Geo(); for (const x of [-2, 2]) { pend.cone([x, 2.7, 0.5], 0.36, 0.06, 0.25, 16); pb.sphere([x, 2.68, 0.5], 0.1, 8); }
  addTo(it, pend, { color: hx("#2f6a5a"), spec: 0.8, outline: 0.01 }); addTo(it, pb, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 7), noShadow: true });
  // bench
  addTo(it, new Geo().box(-5.6, -3.6, 0.42, 0.5, -1.5, -0.9).box(-5.5, -5.4, 0, 0.42, -1.4, -1.0).box(-3.8, -3.7, 0, 0.42, -1.4, -1.0), { tex: TX.deskL, color: [1, 1, 1], outline: 0.012 });
  // pay stub + form on the counter (dynamic form for signing)
  TX.stub = paperTex((g, w, h) => { g.textAlign = "left"; g.font = FONT(40); g.fillText("PAY STUB · 1938", 50, 90); g.fillRect(40, 120, w - 80, 4); g.font = SERIF(40, 400);
    g.fillText("Wages", 60, 220); g.textAlign = "right"; g.fillText("$75.00", w - 60, 220); g.textAlign = "left"; g.fillStyle = "#b8322c"; g.font = FONT(44); g.fillText("S.S. TAX 1%", 60, 330); g.textAlign = "right"; g.fillText("-$0.75", w - 60, 330);
    g.fillStyle = "#2a1e18"; g.textAlign = "left"; g.font = SERIF(40, 400); g.fillText("Take home", 60, 440); g.textAlign = "right"; g.fillText("$74.25", w - 60, 440); }, 768, 520);
  SETS.stubMesh = mesh(flatQuad(0, 0, 0, 0.5, 0.34));
  DYN.form || dynTex("form", 600, 800);
  SETS.formMesh = mesh(flatQuad(0, 0, 0, 0.42, 0.56));
  SETS.sso = { items: it, env: envInterior("#ffe6c0", [-0.3, 0.85, -0.45], "#4a3a3a", 1.05) };
  SETS.sso.env.shadowCenter = [0, 0.8, 1.5]; SETS.sso.env.shadowExtent = 5;
}

function buildHome() {
  const it = []; seed(77);
  TX.wpH = wallpaperTex("#d9b9a4", "#cfae98", "#b86a6a"); TX.floorH = woodTex("#8a5a34", "#3a2010", 9);
  room(it, TX.wpH, TX.floorH, 6, 6, 3.2, woodTex("#e8e0d0", "#b8b0a0", 6, true));
  windowOn(it, -1.9, 1.9, 6, 1.5, 1.6);
  // round table
  const tb = new Geo(); tb.cyl([0, 0.76, 1.6], 0.9, 0.06, "y", 36); tb.cyl([0, 0.38, 1.6], 0.07, 0.76, "y", 12); tb.cyl([0, 0.03, 1.6], 0.4, 0.06, "y", 20);
  TX.cloth = ctex(256, 256, (g) => { g.fillStyle = "#f4ecdc"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "rgba(184,60,60,0.35)"; g.lineWidth = 10; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.moveTo(0, x); g.lineTo(256, x); g.stroke(); } });
  addTo(it, tb, { tex: TX.cloth, color: [1, 1, 1], spec: 0.1, outline: 0.012 });
  // rocking chair
  const rc = new Geo(); rc.box(1.9, 2.6, 0.42, 0.48, 2.4, 3.0); rc.hexa([[1.9, 0.48, 3.0], [2.6, 0.48, 3.0], [2.6, 0.48, 2.94], [1.9, 0.48, 2.94], [1.9, 1.45, 3.15], [2.6, 1.45, 3.15], [2.6, 1.45, 3.09], [1.9, 1.45, 3.09]]);
  for (const x of [1.95, 2.55]) { rc.box(x - 0.03, x + 0.03, 0.08, 0.42, 2.45, 2.51); rc.box(x - 0.03, x + 0.03, 0.08, 0.42, 2.89, 2.95); rc.box(x - 0.025, x + 0.025, 0.04, 0.1, 2.25, 3.15); }
  addTo(it, rc, { tex: TX.deskL || woodTex("#6a3a22", "#2a140a", 4), color: [1, 1, 1], outline: 0.012 });
  // side table + lamp + phone
  addTo(it, new Geo().box(-2.9, -2.2, 0, 0.7, 2.8, 3.4), { tex: TX.deskL, color: [1, 1, 1], outline: 0.012 });
  const lb = new Geo(); lb.cyl([-2.75, 0.85, 3.2], 0.08, 0.3, "y", 12); addTo(it, lb, { color: hx("#c8a040"), spec: 1.0, outline: 0.01 });
  const ls = new Geo(); ls.cone([-2.75, 1.0, 3.2], 0.3, 0.16, 0.3, 18); addTo(it, ls, { color: hx("#f4e4c4"), em: lin("#ffcf8a", 0.9), outline: 0.012 });
  const phone = new Geo(); phone.hexa([[-2.55, 0.7, 2.85], [-2.25, 0.7, 2.85], [-2.25, 0.7, 3.05], [-2.55, 0.7, 3.05], [-2.52, 0.82, 2.9], [-2.28, 0.82, 2.9], [-2.28, 0.86, 3.05], [-2.52, 0.86, 3.05]]);
  SETS.phoneBase = mesh(phone);
  const hand = new Geo(); hand.box(-2.58, -2.22, 0.87, 0.92, 2.94, 2.99); hand.box(-2.6, -2.5, 0.85, 0.95, 2.9, 3.03); hand.box(-2.3, -2.2, 0.85, 0.95, 2.9, 3.03); SETS.phoneHand = mesh(hand);
  // fireplace
  addTo(it, new Geo().box(3.6, 5.6, 0, 1.5, 5.4, 6.0).box(3.4, 5.8, 1.5, 1.62, 5.3, 6.0), { tex: brickTex(), color: [1, 1, 1], outline: 0.015 });
  addTo(it, new Geo().box(4.1, 5.1, 0.1, 0.95, 5.38, 5.42), { color: [0.05, 0.03, 0.03] });
  const fire = new Geo(); fire.ellip([4.6, 0.3, 5.5], [0.35, 0.28, 0.08], 10); addTo(it, fire, { color: [1, 0.5, 0.2], em: lin("#ff8a30", 5), noShadow: true });
  // framed picture
  addTo(it, picQuad(1.2, 2.1, 5.98, 0.8, 0.6), { tex: TX.winView, color: [0.9, 0.9, 1] });
  // calendar (dynamic)
  DYN.cal || dynTex("cal", 512, 640);
  addTo(it, picQuad(0.1, 1.95, 5.97, 0.7, 0.88), { tex: DYN.cal.tex, color: [1, 1, 1], late: true });
  // tin box for checks
  SETS.tinMesh = mesh(new Geo().box(-0.25, 0.25, 0, 0.18, -0.16, 0.16));
  SETS.tinLid = mesh(new Geo().box(-0.26, 0.26, 0, 0.03, -0.17, 0.17));
  TX.env = signTex([["TOWN TREASURY", 70, 0.3], ["Miss May Green", 54, 0.6], ["Riverton", 44, 0.8]], "#efe6d0", "#2a1e18", 768, 384, SERIF, false);
  SETS.envMesh = mesh(flatQuad(0, 0, 0, 0.62, 0.31));
  TX.news50 = paperTex((g, w, h) => { g.textAlign = "center"; g.font = SERIF(62); g.fillText("The Vermont Tribune", w / 2, 90); g.font = SERIF(34, 400); g.fillText("AUGUST 1950", w / 2, 140); g.fillRect(40, 160, w - 80, 6); g.font = FONT(78); g.fillText("CONGRESS RAISES", w / 2, 270); g.fillText("TOWN PENSION", w / 2, 360);
    g.fillStyle = "#7a7068"; g.font = FONT(90); g.fillText("$22.54", w / 2 - 150, 520); g.fillStyle = "#b8322c"; g.fillText("→", w / 2 + 10, 520); g.fillStyle = "#1e6a3a"; g.fillText("$41.30", w / 2 + 170, 620);
    g.fillStyle = "#2a1e18"; for (let i = 0; i < 6; i++) g.fillRect(60 + (i % 2) * 340, 720 + Math.floor(i / 2) * 70, 300, 14); });
  SETS.newsMesh = mesh(flatQuad(0, 0, 0, 0.62, 0.83));
  TX.wash = signTex([["CALL FROM", 60, 0.3], ["CITY HALL", 76, 0.68]], "#f4ecd8", "#1e2f4a", 768, 300);
  SETS.washMesh = mesh(flatQuad(0, 0, 0, 0.44, 0.17));
  SETS.home = { items: it, env: envInterior("#ffe2b8", [-0.35, 0.8, 0.5], "#5a3a3a", 1.05) };
  SETS.home.env.shadowCenter = [0, 0.8, 2]; SETS.home.env.shadowExtent = 5;
}

// ---------------- dynamic textures ----------------
function drawTally(v) {
  const D = DYN.tally, g = D.g, w = 1024, h = 300;
  g.fillStyle = "#2a1a10"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f4ead0"; g.font = FONT(44); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("PAID TO MAY GREEN", w / 2, 48);
  const s = "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  g.fillStyle = "#16110c"; g.fillRect(60, 92, w - 120, 180); g.fillStyle = "#ffd36a"; g.font = FONT(140); g.fillText(s, w / 2, 186);
  upd("tally");
}
function drawCal(month, year) {
  const D = DYN.cal, g = D.g, w = 512, h = 640;
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#b8322c"; g.fillRect(0, 0, w, 200);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = FONT(76); g.fillText(month, w / 2, 70); g.font = FONT(84); g.fillText(String(year), w / 2, 150);
  g.fillStyle = "#2a1e18"; g.font = FONT(34); for (let i = 0; i < 28; i++) g.fillText(String(i + 1), 50 + (i % 7) * 69, 260 + Math.floor(i / 7) * 95);
  upd("cal");
}
function drawYears(n) {
  const D = DYN.years, g = D.g, w = 1024, h = 256;
  g.fillStyle = "#2a1a10"; g.fillRect(0, 0, w, h);
  ["1937", "1938", "1939"].forEach((y, i) => { const on = i < n; g.fillStyle = on ? "#ffd36a" : "#5a4a3a"; g.font = FONT(110); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(y, 180 + i * 330, 135); });
  upd("years");
}
function drawForm(p) {
  const D = DYN.form, g = D.g, w = 600, h = 800;
  g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a1e18"; g.textAlign = "center"; g.font = FONT(40); g.fillText("CLAIM FOR", w / 2, 70); g.fillText("MONTHLY BENEFITS", w / 2, 118);
  g.textAlign = "left"; g.font = SERIF(30, 400); ["Name", "Town", "Age", "Employer"].forEach((t, i) => { g.fillText(t, 40, 220 + i * 90); g.fillRect(180, 226 + i * 90, 380, 3); });
  g.font = SERIF(34, 700); g.fillStyle = "#1e2f6a"; [["Ida May Fuller", 0], ["Ludlow, Vt.", 1], ["65", 2], ["Law office", 3]].forEach(([t, i]) => { const k = clamp(p * 5 - i * 0.6, 0, 1); g.save(); g.beginPath(); g.rect(180, 170 + i * 90, 380 * k, 60); g.clip(); g.fillText(t, 190, 218 + i * 90); g.restore(); });
  g.fillStyle = "#2a1e18"; g.font = SERIF(30, 400); g.fillText("Signature", 40, 660); g.fillRect(180, 666, 380, 3);
  const k = clamp(p * 2.2 - 1.0, 0, 1); g.strokeStyle = "#1e2f6a"; g.lineWidth = 5; g.beginPath();
  for (let i = 0; i <= 60 * k; i++) { const x = 190 + i * 6, y = 640 + Math.sin(i * 0.7) * 16 + Math.sin(i * 0.23) * 8; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  upd("form");
}
function drawCakeNum(n) { const D = DYN.cakeNum, g = D.g; g.clearRect(0, 0, 256, 160); g.fillStyle = "#f4ead0"; g.beginPath(); g.roundRect(8, 8, 240, 144, 24); g.fill(); g.strokeStyle = "#b8322c"; g.lineWidth = 10; g.stroke(); g.fillStyle = "#b8322c"; g.font = FONT(100); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 128, 86); upd("cakeNum"); }


// ---------- generic pieces ----------
const coinGeo = (r = 0.05, h = 0.008) => { const g = new Geo(); g.cyl([0, h / 2, 0], r, h, "y", 20); return mesh(g); };
let COIN;
const silver = { color: hx("#c8ccd4"), spec: 1.8, rough: 0.15, outline: 0.004 }, gold = { color: hx("#e0b040"), spec: 1.8, rough: 0.15, outline: 0.004 };
function coinStack(L, p, n, mat, spread = 0) { seed(77 + Math.round(p[0] * 100)); for (let i = 0; i < n; i++) L.push({ mesh: COIN, model: M4.trs([p[0] + (rnd() - 0.5) * spread, p[1] + i * 0.0085, p[2] + (rnd() - 0.5) * spread], rnd() * 3), mat }); }
DYN.card || dynTex("card", 768, 384);
function drawCard(lines, bg = "#f4ecd8", fg = "#2a1e18") { const g = DYN.card.g; g.fillStyle = bg; g.fillRect(0, 0, 768, 384); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(14, 14, 740, 356); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; lines.forEach(([t, sz, y]) => { g.font = FONT(sz); g.fillText(t, 384, y); }); upd("card"); }
const cardMesh = () => SETS._card || (SETS._card = mesh(picQuad(0, 0, 0, 0.6, 0.3)));
function cardAt(L, p, rot = 0, s = 1) { L.push({ mesh: cardMesh(), model: M4.trs(p, rot, [s, s, s]), mat: { tex: DYN.card.tex, color: [1, 1, 1], mode: 2, toonLight: 0.2 }, }); }


function buildVault() {
  const it = []; seed(5);
  TX.marble = ctex(512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const gr = g.createRadialGradient(i * 128 + 64, j * 128 + 64, 4, i * 128 + 64, j * 128 + 64, 90); gr.addColorStop(0, "#ffd890"); gr.addColorStop(1, "#c8823a"); g.fillStyle = gr; g.fillRect(i * 128, j * 128, 128, 128);
    g.strokeStyle = "rgba(120,60,20,0.35)"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(i * 128 + rnd() * 128, j * 128); g.bezierCurveTo(i * 128 + rnd() * 128, j * 128 + 40, i * 128 + rnd() * 128, j * 128 + 90, i * 128 + rnd() * 128, j * 128 + 128); g.stroke(); } }
    g.fillStyle = "#3a3a42"; for (let i = 0; i <= 4; i++) { g.fillRect(i * 128 - 5, 0, 10, 512); g.fillRect(0, i * 128 - 5, 512, 10); } });
  TX.stoneF = ctex(512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 52 + rnd() * 14; g.fillStyle = `rgb(${v},${v},${v + 8})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } speckle(g, 512, 512, 4000, 0.1); });
  addTo(it, new Geo().box(-14, 14, -0.01, 0, -10, 12, 2.5), { tex: TX.stoneF, color: [1, 1, 1], spec: 0.6, rough: 0.25 });
  const mw = new Geo(); mw.quad([14, 0, 8], [-14, 0, 8], [-14, 9, 8], [14, 9, 8], [[0, 3.6], [11, 3.6], [11, 0], [0, 0]]);
  addTo(it, mw, { tex: TX.marble, color: [1, 1, 1], em: lin("#ffc070", 1.1), emK: 1, mode: 2, toonLight: 0.0, noShadow: true });
  for (const s of [-1, 1]) { const g = new Geo(); g.quad(s < 0 ? [-9, 0, -10] : [9, 0, 8], s < 0 ? [-9, 0, 8] : [9, 0, -10], s < 0 ? [-9, 9, 8] : [9, 9, -10], s < 0 ? [-9, 9, -10] : [9, 9, 8], [[0, 3.6], [7, 3.6], [7, 0], [0, 0]]); addTo(it, g, { tex: TX.marble, color: [1, 1, 1], em: lin("#ffc070", 0.9), mode: 2, toonLight: 0, noShadow: true }); }
  // book tower (glass stack of books) behind
  TX.books = ctex(512, 512, (g) => { g.fillStyle = "#2a1a10"; g.fillRect(0, 0, 512, 512); const cols = ["#7a2e2a", "#2f4a6a", "#3a5a3a", "#8a6a2a", "#5a2a4a", "#c8b48a"]; for (let r = 0; r < 8; r++) { let x = 0; while (x < 512) { const bw = 10 + rnd() * 18; g.fillStyle = cols[(rnd() * 6) | 0]; g.fillRect(x, r * 64 + 6, bw - 2, 56); g.fillStyle = "rgba(255,220,150,0.5)"; g.fillRect(x + 2, r * 64 + 14, bw - 6, 3); x += bw; } } });
  addTo(it, new Geo().box(-3.2, 3.2, 0, 7, 5, 7, 1.6), { tex: TX.books, color: [1, 1, 1], em: lin("#ffd090", 0.35), spec: 0.8, rough: 0.1, outline: 0.02 });
  // display case: pedestal + bronze frame + velvet
  addTo(it, new Geo().box(-0.6, 0.6, 0, 0.95, -0.45, 0.45), { color: hx("#2a2228"), spec: 0.6, rough: 0.3, outline: 0.015 });
  addTo(it, new Geo().box(-0.55, 0.55, 0.95, 0.98, -0.4, 0.4), { color: hx("#5a1e2a"), spec: 0.1 });
  const fr = new Geo(); for (const x of [-0.58, 0.58]) for (const z of [-0.43, 0.43]) fr.box(x - 0.015, x + 0.015, 0.95, 1.55, z - 0.015, z + 0.015);
  for (const y of [1.55]) { fr.box(-0.6, 0.6, y - 0.015, y + 0.015, -0.445, -0.415); fr.box(-0.6, 0.6, y - 0.015, y + 0.015, 0.415, 0.445); fr.box(-0.595, -0.565, y - 0.015, y + 0.015, -0.43, 0.43); fr.box(0.565, 0.595, y - 0.015, y + 0.015, -0.43, 0.43); }
  addTo(it, fr, { color: hx("#b88a40"), spec: 1.6, rough: 0.2, outline: 0.004 });
  TX.plaque = signTex([["READING ROOM", 74, 0.36], ["BUSINESS SECTION", 54, 0.7]], "#2a2228", "#e8c070", 768, 256);
  addTo(it, picQuad(0, 0.75, -0.455, 0.7, 0.23), { tex: TX.plaque, color: [1, 1, 1], late: true });
  TX.hall = signTex([["TOWN LIBRARY", 100, 0.4], ["EST. 1886", 60, 0.74]], "#2a2228", "#e8c070", 1024, 300);
  addTo(it, new Geo().box(-1.8, 1.8, 2.95, 4.05, 4.9, 5.0), { color: hx("#2a2228"), outline: 0.02 });
  addTo(it, picQuad(0, 3.5, 4.89, 3.5, 1.02), { tex: TX.hall, color: [1, 1, 1], late: true, mode: 2, toonLight: 0.2 });
  // auction corner (x -6): podium, easel
  addTo(it, new Geo().box(-7.0, -5.8, 0, 1.2, 3.0, 3.6), { tex: TX.deskL, color: [1, 1, 1], outline: 0.015 });
  TX.lot = signTex([["STOCK GUIDES", 90, 0.3], ["ANNUAL REPORTS", 56, 0.6], ["NEWSPAPERS", 56, 0.82]], "#f4ecd8", "#2a1e18", 768, 512);
  addTo(it, new Geo().box(-5.3, -4.1, 1.0, 1.85, 3.3, 3.36), { color: hx("#3a2418"), outline: 0.015 });
  addTo(it, picQuad(-4.7, 1.42, 3.29, 1.1, 0.75), { tex: TX.lot, color: [1, 1, 1], late: true });
  const ease2 = new Geo(); ease2.box(-5.0, -4.95, 0, 1.0, 3.35, 3.4); ease2.box(-4.45, -4.4, 0, 1.0, 3.35, 3.4); addTo(it, ease2, { color: hx("#3a2418") });
  const chairs = new Geo(); for (let i = 0; i < 3; i++) { const x = -4.3 - i * 0.9; chairs.box(x - 0.25, x + 0.25, 0.45, 0.5, 0.6, 1.1); chairs.box(x - 0.25, x + 0.25, 0.5, 1.0, 0.6, 0.65); }
  addTo(it, chairs, { color: hx("#5a1e2a"), outline: 0.012 });
  SETS.vault = { items: it, env: envInterior("#ffe0b0", [0.3, 0.8, -0.5], "#4a3040", 1.0) };
  SETS.vault.env.shadowCenter = [0, 1, 0]; SETS.vault.env.shadowExtent = 6;
  COIN = coinGeo();
  const gav = new Geo(); gav.cyl([0, 0, 0], 0.05, 0.16, "x", 14); gav.box(-0.012, 0.012, -0.22, 0, -0.012, 0.012); SETS.gavel = mesh(gav);
}


function buildCarMeshes() {
  // local frame: front = +z, length 4.4, width 1.72
  const body = new Geo();
  body.hexa([[-0.86, 0.3, 2.22], [0.86, 0.3, 2.22], [0.86, 0.3, -2.22], [-0.86, 0.3, -2.22], [-0.82, 0.8, 2.05], [0.82, 0.8, 2.05], [0.82, 0.84, -2.12], [-0.82, 0.84, -2.12]]);
  const cabin = new Geo();
  cabin.hexa([[-0.78, 0.8, 0.78], [0.78, 0.8, 0.78], [0.78, 0.82, -1.25], [-0.78, 0.82, -1.25], [-0.66, 1.33, 0.25], [0.66, 1.33, 0.25], [0.66, 1.33, -0.95], [-0.66, 1.33, -0.95]], 0, { top: true, bottom: true });
  const roof = new Geo(); roof.box(-0.67, 0.67, 1.31, 1.37, -0.98, 0.28);
  const pillars = new Geo();
  for (const sx of [-1, 1]) { pillars.hexa([[sx * 0.79 - 0.03, 0.8, 0.8], [sx * 0.79 + 0.03, 0.8, 0.8], [sx * 0.79 + 0.03, 0.8, 0.7], [sx * 0.79 - 0.03, 0.8, 0.7], [sx * 0.67 - 0.03, 1.33, 0.3], [sx * 0.67 + 0.03, 1.33, 0.3], [sx * 0.67 + 0.03, 1.33, 0.2], [sx * 0.67 - 0.03, 1.33, 0.2]]);
    pillars.hexa([[sx * 0.79 - 0.03, 0.82, -1.18], [sx * 0.79 + 0.03, 0.82, -1.18], [sx * 0.79 + 0.03, 0.82, -1.3], [sx * 0.79 - 0.03, 0.82, -1.3], [sx * 0.67 - 0.03, 1.33, -0.88], [sx * 0.67 + 0.03, 1.33, -0.88], [sx * 0.67 + 0.03, 1.33, -1.0], [sx * 0.67 - 0.03, 1.33, -1.0]]);
    pillars.box(sx * 0.795 - 0.03, sx * 0.795 + 0.03, 0.8, 1.3, -0.35, -0.25); }
  const wheels = new Geo(); for (const x of [-0.8, 0.8]) for (const z of [-1.38, 1.38]) wheels.cyl([x, 0.32, z], 0.32, 0.22, "x", 22);
  const hubs = new Geo(); for (const x of [-0.92, 0.92]) for (const z of [-1.38, 1.38]) hubs.cyl([x, 0.32, z], 0.15, 0.03, "x", 16);
  const chrome = new Geo(); chrome.box(-0.9, 0.9, 0.3, 0.44, 2.2, 2.34); chrome.box(-0.9, 0.9, 0.3, 0.44, -2.34, -2.2);
  chrome.box(-0.42, 0.42, 0.52, 0.72, 2.22, 2.25); // grille
  const head = new Geo(); for (const x of [-0.62, 0.62]) head.cyl([x, 0.64, 2.12], 0.12, 0.08, "z", 16);
  const tail = new Geo(); for (const x of [-0.66, 0.66]) tail.box(x - 0.1, x + 0.1, 0.56, 0.74, -2.25, -2.18);
  const plate = new Geo(); plate.quad([0.26, 0.47, -2.26], [-0.26, 0.47, -2.26], [-0.26, 0.6, -2.26], [0.26, 0.6, -2.26], [[0, 1], [1, 1], [1, 0], [0, 0]]);
  const plateF = new Geo(); plateF.quad([-0.26, 0.47, 2.35], [0.26, 0.47, 2.35], [0.26, 0.6, 2.35], [-0.26, 0.6, 2.35], [[0, 1], [1, 1], [1, 0], [0, 0]]);
  return { body: mesh(body), cabin: mesh(cabin), roof: mesh(roof), pillars: mesh(pillars), wheels: mesh(wheels), hubs: mesh(hubs), chrome: mesh(chrome), head: mesh(head), tail: mesh(tail), plate: mesh(plate), plateF: mesh(plateF) };
}

// ===== Episode 6: The Janitor's Breakfast (Ronald Read) =====
Object.assign(CAST, {
  grandpa: { hat: "cap", hatColor: "#2f4a6a", band: "#e8e0d0", coat: "#8a3a2a", vest: "#3a3a4a", hair: "#d8d8dc", glasses: true, height: 0.95 },
  grandpaHat: { hat: "beanie", hatColor: "#c8322c", band: "#e8dcc0", coat: "#8a3a2a", vest: "#3a3a4a", hair: "#d8d8dc", glasses: true, height: 0.95 },
  grandpaYoung: { hat: "none", hair: "#5a3a22", coat: "#5a6a8a", vest: "#e8e0d0", height: 0.86 },
  grandpaGas: { hat: "cap", hatColor: "#2a4a7a", band: "#e8e0d0", coat: "#e8e2d4", vest: "#2a4a7a", buttons: "#2a4a7a", hair: "#5a3a22" },
  grandpaJanitor: { hat: "none", hair: "#a8a4a0", coat: "#4a5a6a", vest: "#d8d4c8", height: 0.95 },
  waitress: { hat: "none", hair: "#c86a3a", coat: "#e86a7a", vest: "#ffffff", height: 0.92 },
  helper: { hat: "none", hair: "#d8d4dc", coat: "#6a8a5a", vest: "#efe4d0", glasses: true, scarf: "#c8322c", height: 0.88 },
});
TX.deskL = woodTex("#6a3a22", "#2a140a", 4);

// ---------- dynamic signs ----------
DYN.dsign || dynTex("dsign", 1024, 256);
let lastSign = "";
function diningSign(txt) { if (txt === lastSign) return; lastSign = txt; const g = DYN.dsign.g; g.fillStyle = "#1e2f4a"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#ffd36a"; g.lineWidth = 14; g.strokeRect(14, 14, 996, 228); g.fillStyle = "#ffd36a"; g.font = FONT(120); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 512, 134); upd("dsign"); }
function drawTally2(v, label) {
  const D = DYN.tally, g = D.g, w = 1024, h = 300;
  g.fillStyle = "#2a1a10"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f4ead0"; g.font = FONT(44); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, 48);
  g.fillStyle = "#16110c"; g.fillRect(60, 92, w - 120, 180); g.fillStyle = "#ffd36a"; g.font = FONT(130); g.fillText("$" + Math.round(v).toLocaleString("en-US"), w / 2, 186);
  upd("tally");
}

// ---------- SET: diner ----------
function buildDiner() {
  const it = []; seed(61);
  TX.wpD = wallpaperTex("#e8d8b8", "#e0cca8", "#c86a6a");
  TX.floorD = ctex(512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#2a2a34" : "#e8e0d0"; g.fillRect(i * 64, j * 64, 64, 64); } speckle(g, 512, 512, 3000, 0.1); });
  room(it, TX.wpD, TX.floorD, 6, 6, 3.3, woodTex("#8a2e2a", "#3a120e", 6, true));
  windowOn(it, -2.2, 2.2, 6, 1.8, 1.3); windowOn(it, 2.2, 2.2, 6, 1.8, 1.3);
  // counter along the back wall, stools
  addTo(it, new Geo().box(-5, 5, 0, 1.05, 4.4, 5.0, 1), { color: hx("#c8322c"), spec: 0.8, rough: 0.25, outline: 0.015 });
  addTo(it, new Geo().box(-5.05, 5.05, 1.05, 1.12, 4.3, 5.05), { color: hx("#e8e4dc"), spec: 1.0, rough: 0.2, outline: 0.01 });
  const st = new Geo(); for (let x = -4; x <= 4; x += 1.1) { st.cyl([x, 0.38, 3.8], 0.05, 0.76, "y", 10); st.cyl([x, 0.78, 3.8], 0.22, 0.08, "y", 18); }
  addTo(it, st, { color: hx("#c8322c"), spec: 0.8, outline: 0.01 });
  const chrome = new Geo(); for (let x = -4; x <= 4; x += 1.1) chrome.cyl([x, 0.04, 3.8], 0.2, 0.06, "y", 16); addTo(it, chrome, { color: hx("#d8d8e0"), spec: 1.6, rough: 0.15 });
  // pie case + coffee pots on the counter
  addTo(it, new Geo().box(1.2, 2.2, 1.12, 1.6, 4.45, 4.95), { color: hx("#bcd4e0"), spec: 1.5, rough: 0.1, outline: 0.01 });
  const pots = new Geo(); for (const x of [-2.6, -2.2]) { pots.cyl([x, 1.25, 4.7], 0.1, 0.22, "y", 14); } addTo(it, pots, { color: hx("#3a2a24"), spec: 1.2, outline: 0.008 });
  // hanging sign
  addTo(it, new Geo().box(-1.6, 1.6, 2.6, 3.4, 5.9, 5.98), { color: hx("#1e2f4a"), outline: 0.02 });
  addTo(it, picQuad(0, 3.0, 5.89, 3.1, 0.78), { tex: DYN.dsign.tex, color: [1, 1, 1], late: true, mode: 2, toonLight: 0.15, em: lin("#ffd36a", 0.25) });
  // booth table in the front
  const tb = new Geo(); tb.box(0.6, 2.6, 0.74, 0.8, 0.9, 1.7); tb.box(1.55, 1.65, 0, 0.74, 1.25, 1.35); addTo(it, tb, { color: hx("#e8e4dc"), spec: 0.6, outline: 0.012 });
  const bench = new Geo(); bench.box(0.6, 2.6, 0.42, 0.5, 1.9, 2.4); bench.box(0.6, 2.6, 0.5, 1.3, 2.3, 2.45); addTo(it, bench, { color: hx("#c8322c"), spec: 0.6, outline: 0.012 });
  // pendant lamps
  const pend = new Geo(), pb = new Geo(); for (const x of [-2.5, 0, 2.5]) { pend.cone([x, 2.6, 2.5], 0.32, 0.06, 0.22, 16); pb.sphere([x, 2.58, 2.5], 0.09, 8); }
  addTo(it, pend, { color: hx("#2f6a5a"), spec: 0.8, outline: 0.01 }); addTo(it, pb, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 7), noShadow: true });
  SETS.diner = { items: it, env: envInterior("#ffe6c0", [-0.3, 0.8, 0.5], "#5a3a3a", 1.05) };
  SETS.diner.env.shadowCenter = [0, 0.8, 2]; SETS.diner.env.shadowExtent = 5;
  const mug = new Geo(); mug.cyl([0, 0.06, 0], 0.045, 0.12, "y", 14); SETS.mug = mesh(mug);
  const plate = new Geo(); plate.cyl([0, 0.008, 0], 0.13, 0.016, "y", 20); SETS.plate = mesh(plate);
  const muffin = new Geo(); muffin.cyl([0, 0.025, 0], 0.06, 0.03, "y", 16); SETS.muffin = mesh(muffin);
  const hatG = new Geo(); hatG.ellip([0, 0, 0], [0.13, 0.12, 0.13], 14, 1); SETS.hat = mesh(hatG);
}

// ---------- town extras: gas station, woodpile, car ----------
function townExtras() {
  const it = SETS.town.items; seed(70);
  // gas station lot (right side, z 44-56)
  const posts = new Geo(); for (const x of [4.8, 9.2]) for (const z of [45, 53]) posts.box(x - 0.1, x + 0.1, 0, 3.6, z - 0.1, z + 0.1);
  addTo(it, posts, { color: hx("#e8e4dc"), outline: 0.012 });
  addTo(it, new Geo().box(4.4, 9.6, 3.6, 4.0, 44.6, 53.4), { color: hx("#c8322c"), spec: 0.5, outline: 0.02 });
  TX.gas = signTex([["SERVICE STATION", 110]], "#c8322c", "#f4ead0", 1024, 180);
  addTo(it, picQuad(7.0, 3.8, 44.58, 5.2, 0.4), { tex: TX.gas, color: [1, 1, 1], late: true, mode: 2, toonLight: 0.3 });
  const pump = new Geo(); for (const z of [47.5, 50.5]) pump.box(6.6, 7.1, 0.12, 1.5, z - 0.22, z + 0.22); addTo(it, pump, { color: hx("#c8322c"), spec: 0.8, rough: 0.25, outline: 0.012 });
  const globe = new Geo(); for (const z of [47.5, 50.5]) globe.sphere([6.85, 1.72, z], 0.18, 12); addTo(it, globe, { color: [1, 0.95, 0.85], em: lin("#fff2d0", 1.6), outline: 0.008 });
  addTo(it, new Geo().box(9.6, 15, 0, 3.4, 45, 53), { tex: TX.brick || (TX.brick = brickTex()), color: [1, 1, 1], outline: 0.02 });
  const ow = new Geo(); ow.box(9.58, 9.62, 0.9, 2.4, 46, 49); ow.box(9.58, 9.62, 0.12, 2.6, 50.2, 51.4); addTo(it, ow, { color: [0.9, 0.75, 0.5], em: lin("#ffbf70", 1.0) });
  // woodpile + chopping block by Ronald's house (left side, z ~ 63)
  const logs = new Geo(); for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) logs.cyl([-6.3 + 0.0, 0.18 + r * 0.3, 63.4 + i * 0.3 + r * 0.15], 0.15, 1.0, "x", 10);
  addTo(it, logs, { color: hx("#8a5a34"), outline: 0.01 });
  const block = new Geo(); block.cyl([-4.8, 0.3, 64.6], 0.3, 0.5, "y", 14); addTo(it, block, { color: hx("#6a4a2a"), outline: 0.012 });
  // high-school sign on the road (shot 4)
  TX.hs = signTex([["HIGH SCHOOL", 100, 0.42], ["RIVERTON  →", 70, 0.78]], "#2f4a6a", "#f4ead0", 1024, 300);
  addTo(it, new Geo().box(-4.2, -4.1, 0, 2.6, 17.9, 18.0), { color: hx("#3a2a1e") });
  addTo(it, picQuad(-4.15, 2.2, 17.89, 1.6, 0.48), { tex: TX.hs, color: [1, 1, 1], late: true });
  // car (second-hand hatchback)
  const CM = buildCarMeshes();
  const paint = { color: hx("#8fa4b8"), spec: 0.9, rough: 0.18, outline: 0.02 };
  SETS.car = [[CM.body, paint], [CM.roof, paint], [CM.pillars, paint], [CM.cabin, { color: [0.16, 0.18, 0.3], spec: 1.6, rough: 0.08 }], [CM.wheels, { color: [0.09, 0.08, 0.1], outline: 0.01 }], [CM.hubs, { color: [0.85, 0.85, 0.9], spec: 2, rough: 0.1 }], [CM.chrome, { color: [0.85, 0.85, 0.9], spec: 2, rough: 0.1, outline: 0.008 }], [CM.head, { color: [1, 0.95, 0.8], em: lin("#ffe2a8", 6), noShadow: true }], [CM.tail, { color: [0.9, 0.1, 0.08], em: lin("#ff3020", 3), noShadow: true }]];
}

// ---------- desk props ----------
let STUFF = {};
function buildDeskStuff() {
  TX.warmap = ctex(1024, 683, (g) => { g.fillStyle = "#e8d8b0"; g.fillRect(0, 0, 1024, 683); g.fillStyle = "#9cc4d8"; g.fillRect(0, 0, 1024, 683);
    g.fillStyle = "#d8c89a"; const blob = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = "#7a6a4a"; g.lineWidth = 3; g.stroke(); };
    blob([[60, 120], [260, 80], [330, 160], [300, 280], [220, 420], [170, 330], [80, 250]]); // americas (north)
    blob([[210, 430], [300, 420], [320, 560], [250, 660], [220, 560]]);
    blob([[420, 90], [600, 70], [640, 160], [560, 210], [470, 200]]); // europe
    blob([[440, 240], [620, 230], [660, 330], [600, 480], [520, 520], [470, 380]]); // africa
    blob([[620, 80], [940, 70], [980, 220], [860, 300], [700, 260], [640, 190]]); // asia
    blob([[850, 470], [960, 460], [980, 560], [880, 580]]); // australia
    g.fillStyle = "#2a1e18"; g.font = "italic 700 34px Georgia"; g.textAlign = "center"; g.fillText("1942 – 1945", 512, 650);
  }, false);
  STUFF.map = mesh(flatQuad(0, 0, 0, 1.2, 0.8));
  const pin = new Geo(); pin.cone([0, 0, 0], 0.035, 0.0, 0.12, 10); pin.sphere([0, 0.13, 0], 0.03, 8); STUFF.pin = mesh(pin);
  TX.cert = ctex(1024, 448, (g, w, h) => { g.fillStyle = "#e8f0e0"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 10) { g.fillStyle = "rgba(60,110,80,0.08)"; g.fillRect(0, y, w, 4); } g.strokeStyle = "#2f6a4a"; g.lineWidth = 18; g.strokeRect(20, 20, w - 40, h - 40); g.lineWidth = 4; g.strokeRect(48, 48, w - 96, h - 96);
    g.fillStyle = "#1e4a32"; g.textAlign = "center"; g.font = SERIF(64); g.fillText("STOCK CERTIFICATE", w / 2, 150); g.font = SERIF(40, 400); g.fillText("This certifies that RONALD J. READ", w / 2, 230); g.fillText("is the owner of  ONE HUNDRED  shares", w / 2, 290);
    g.fillStyle = "#c8a040"; g.beginPath(); g.arc(w - 140, h - 120, 52, 0, 7); g.fill(); }, false);
  const ck = new Geo(); ck.box(-0.3, 0.3, 0, 0.0025, -0.13, 0.13); STUFF.sheet = mesh(ck);
  STUFF.certTop = mesh(flatQuad(0, 0.0027, 0, 0.6, 0.26));
  const box = new Geo(); box.box(-0.36, 0.36, 0, 0.16, -0.18, 0.18); STUFF.box = mesh(box);
  const lid = new Geo(); lid.box(-0.36, 0.36, 0, 0.02, -0.36, 0); STUFF.lid = mesh(lid);
  const tube = new Geo(); tube.cyl([0, 0.04, 0], 0.04, 0.28, "x", 14); tube.cyl([0.17, 0.04, 0], 0.025, 0.06, "x", 10); STUFF.tube = mesh(tube);
  const soap = new Geo(); soap.ellip([0, 0.03, 0], [0.09, 0.035, 0.06], 12); STUFF.soap = mesh(soap);
  const stamp = new Geo(); stamp.box(-0.12, 0.12, 0, 0.08, -0.08, 0.08); stamp.cyl([0, 0.16, 0], 0.03, 0.16, "y", 10); stamp.sphere([0, 0.27, 0], 0.06, 10); STUFF.stamp = mesh(stamp);
  TX.sell = signTex([["SELL", 150]], "#c8322c", "#ffffff", 512, 200, FONT, false);
  STUFF.sellLabel = mesh(picQuad(0, 0.04, -0.081, 0.22, 0.07));
  const pinB = new Geo(); pinB.box(-0.004, 0.004, -0.06, 0.06, -0.004, 0.004); pinB.box(-0.02, 0.02, 0.055, 0.065, -0.004, 0.004); STUFF.safety = mesh(pinB);
}
function certStack(L, p, n, rot = 0) { seed(31); for (let i = 0; i < n; i++) { const m = M4.trs([p[0] + (rnd() - 0.5) * 0.02, p[1] + i * 0.0027, p[2] + (rnd() - 0.5) * 0.015], rot + (rnd() - 0.5) * 0.08); L.push({ mesh: STUFF.sheet, model: m, mat: { color: hx("#e8f0e0") } }); if (i === n - 1) L.push({ mesh: STUFF.certTop, model: m, mat: { tex: TX.cert, color: [1, 1, 1] } }); } }
function certAt(L, p, rot = 0) { const m = M4.trs(p, rot); L.push({ mesh: STUFF.sheet, model: m, mat: { color: hx("#e8f0e0") } }); L.push({ mesh: STUFF.certTop, model: m, mat: { tex: TX.cert, color: [1, 1, 1] } }); }
const DESK = 0.962;
function hat3D(L, p, rot = 0) { L.push({ mesh: SETS.hat, model: M4.trs(p, rot, [1, 1, 1], 0, Math.PI / 2), mat: { color: hx("#c8322c"), outline: 0.008 } }); }
function mapPins(L, n) { const P = [[0.53, 0.48], [0.555, 0.28], [0.86, 0.6]]; for (let i = 0; i < Math.min(n, 3); i++) { const [u, v] = P[i]; L.push({ mesh: STUFF.pin, model: M4.trs([0.6 - u * 1.2, DESK + 0.002, 0.4 - v * 0.8]), mat: { color: hx("#c8322c"), outline: 0.006 } }); } }

// ---------------- dynamic prop helpers ----------------
function stack(L, x, z, n) {
  const S = SETS.stage; const mat = { color: hx("#d8ead8"), spec: 0.2 }, top = { tex: TX.ckTop, color: [1, 1, 1] };
  seed(5);
  for (let i = 0; i < n; i++) { const m = M4.trs([x + (rnd() - 0.5) * 0.04, 0.96 + i * 0.0062, z + (rnd() - 0.5) * 0.03], (rnd() - 0.5) * 0.25); L.push({ mesh: S.ckMesh, model: m, mat }); if (i === n - 1) L.push({ mesh: S.ckTopMesh, model: m, mat: top }); }
}
function rain(L, t, topY) {
  const S = SETS.stage; seed(9);
  for (let i = 0; i < 14; i++) {
    const ph = (t * 0.75 + rnd()) % 1, x = 0.6 + (rnd() - 0.5) * 0.5, z = 0.1 + (rnd() - 0.5) * 0.4;
    const y = lerp(3.6, topY + 0.02, ph * ph);
    if (ph > 0.97) continue;
    const m = M4.trs([x, y, z], t * 2 + i, [1, 1, 1], Math.sin(t * 3 + i) * 0.5 * (1 - ph), Math.cos(t * 2.5 + i) * 0.4 * (1 - ph));
    L.push({ mesh: S.ckMesh, model: m, mat: { color: hx("#d8ead8"), spec: 0.2 } }); L.push({ mesh: S.ckTopMesh, model: m, mat: { tex: TX.ckTop, color: [1, 1, 1] } });
  }
}
let lastTally = -1; function tally(v) { v = Math.round(v * 100) / 100; if (v !== lastTally) { drawTally(v); lastTally = v; } }
function firstCheck(L, p, rot) { L.push({ mesh: SETS.stage.firstMesh, model: M4.trs(p, rot), mat: { tex: TX.firstCheck, color: [1, 1, 1] } }); }
function cakeAt(L, p, n, s) {
  if (s <= 0) return; const sc = [s, s, s];
  L.push({ mesh: SETS.cakeMesh, model: M4.trs(p, 0, sc), mat: { color: hx("#f0c0c8"), spec: 0.3, outline: 0.01 } });
  L.push({ mesh: SETS.icingMesh, model: M4.trs(p, 0, sc), mat: { color: hx("#fff6ee"), spec: 0.4 } });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, q = [p[0] + Math.sin(a) * 0.13 * s, p[1], p[2] + Math.cos(a) * 0.13 * s]; L.push({ mesh: SETS.candleMesh, model: M4.trs(q, 0, sc), mat: { color: hx(["#e85a5a", "#5a8ae8", "#e8c85a"][i % 3]) } }); L.push({ mesh: SETS.flameMesh, model: M4.trs(q, 0, sc), mat: { color: [1, 0.8, 0.4], em: lin("#ffb050", 6), noShadow: true } }); }
  drawCakeNum(n); L.push({ mesh: SETS.cakeNumMesh, model: M4.trs([p[0], p[1] + 0.27 * s, p[2] - 0.05], Math.PI, sc), mat: { tex: DYN.cakeNum.tex, color: [1, 1, 1], alphaTest: 0.4, late: true } });
}
function tin(L, p, n, open, stackIn = false) {
  L.push({ mesh: SETS.tinMesh, model: M4.trs(p), mat: { color: hx("#b8322c"), spec: 1.0, rough: 0.25, outline: 0.01 } });
  L.push({ mesh: SETS.tinLid, model: M4.trs([p[0] - 0.05, p[1] + 0.18 + open * 0.1, p[2] + open * 0.22], 0, [1, 1, 1], -open * 1.3), mat: { color: hx("#c8a040"), spec: 1.2, rough: 0.2, outline: 0.01 } });
  if (stackIn) for (let i = 0; i < n; i++) L.push({ mesh: SETS.stage.ckMesh, model: M4.trs([p[0], p[1] + 0.03 + i * 0.0062, p[2]], 0.05 * Math.sin(i), [0.62, 1, 0.82]), mat: { color: hx("#d8ead8") } });
}
function phone(L, t, ringing) {
  const sh = ringing ? Math.sin(t * 60) * 0.012 : 0, lift = ringing ? Math.abs(Math.sin(t * 30)) * 0.02 : 0;
  L.push({ mesh: SETS.phoneBase, model: M4.trs([sh, 0, 0]), mat: { color: hx("#22222a"), spec: 1.0, rough: 0.2, outline: 0.01 } });
  if (ringing) L.push({ mesh: SETS.phoneHand, model: M4.trs([sh, lift, 0]), mat: { color: hx("#22222a"), spec: 1.0, rough: 0.2, outline: 0.01 } });
}
function piggy(L, p, k) {
  const S = SETS.stage, pink = { color: hx("#f2a0b4"), spec: 0.9, rough: 0.2, outline: 0.02 }, dark = { color: hx("#c87890"), outline: 0.012 };
  const off = easeOut(k) * 0.55, rz = easeOut(k) * 0.5, drop = k * k * 0.25;
  for (const s of [-1, 1]) {
    const base = [p[0] + s * off, p[1] - drop, p[2]];
    L.push({ mesh: s < 0 ? S.pigL : S.pigR, model: M4.trs(base, 0, [1, 1, 1], 0, s * rz), mat: pink });
  }
  // snout + ears + legs follow the halves loosely
  L.push({ mesh: S.snout, model: M4.trs([p[0] + 0.62 + off, p[1] - drop, p[2]]), mat: pink });
  for (const z of [-0.18, 0.18]) L.push({ mesh: S.ear, model: M4.trs([p[0] + 0.32 + off, p[1] + 0.42 - drop, p[2] + z], 0, [1, 1, 1], 0, -0.3 - rz), mat: dark });
  for (const x of [-0.32, 0.32]) for (const z of [-0.22, 0.22]) L.push({ mesh: S.leg, model: M4.trs([p[0] + x + Math.sign(x) * off, p[1] - 0.45 - drop * 0.4, p[2] + z]), mat: pink });
  L.push({ mesh: S.tag, model: M4.trs([p[0] - 0.05 - off * 0.3, p[1] + 0.12 - drop, p[2] - 0.52], 0, [1, 1, 1], 0, rz * 0.4), mat: { tex: TX.pigTag, color: [1, 1, 1] } });
  // coin slot sticker / sparkles
}
function coins(L, t, x0, x1, speed) {
  const m = { color: hx("#e0b040"), spec: 1.6, rough: 0.2, outline: 0.008 };
  const len = x0 - x1, n = 9;
  for (let i = 0; i < n; i++) { const ph = ((t * speed + i / n) % 1); L.push({ mesh: SETS.coinMesh, model: M4.trs([x0 - ph * len, 0.86, (i % 2 ? 0.08 : -0.08)], 0), mat: m }); }
  SETS.beltScroll.mat.scroll = [-t * speed * len / 1.0 * 1.0, 0];
  L.push({ mesh: SETS.beltScroll.mesh, model: ID, mat: SETS.beltScroll.mat });
}

// ---------------- captions (project style: 1-2 words, y .80, 70px @1080) ----------------
let CAPS = [];
function groupWords(words, minDur = 0.22) { const out = []; for (const w of words) { const last = out[out.length - 1]; if (last && last.end - last.start < minDur && (last.w + " " + w.w).length <= 14 && !/[.?!]$/.test(last.w)) { last.w += " " + w.w; last.end = w.end; } else out.push({ ...w }); } return out; }
function drawCaption(t) {
  const c = CAPS.find((w) => t >= w.start && t < w.end + 0.04); if (!c) return;
  const k = t - c.start, s = k < 0.07 ? lerp(0.8, 1.08, k / 0.07) : k < 0.13 ? lerp(1.08, 1, (k - 0.07) / 0.06) : 1;
  const sc = W / 1080, txt = c.w.replace(/[,]$/, "");
  og.save(); og.translate(W / 2, H * 0.80); og.scale(s, s);
  og.font = `900 ${70 * sc}px Montserrat`; og.textAlign = "center"; og.textBaseline = "middle";
  og.shadowColor = "rgba(0,0,0,0.45)"; og.shadowBlur = 10 * sc; og.shadowOffsetY = 6 * sc;
  og.lineJoin = "round"; og.lineWidth = 22 * sc; og.strokeStyle = "#111014"; og.strokeText(txt, 0, 0);
  og.shadowColor = "transparent"; og.fillStyle = "#ffffff"; og.fillText(txt, 0, 0);
  og.restore();
}
// falling snow overlay (exterior shots)
function drawSnow(t, cam) {
  seed(99); og.save();
  for (let i = 0; i < 160; i++) { const d = 0.3 + rnd() * 0.7, sz = (1.2 + rnd() * 3.2) * d * (W / 720), sp = 60 + 90 * d, x = ((rnd() * W + Math.sin(t * 0.8 + i) * 20 * d - cam.pos[0] * 120 * d) % W + W) % W, y = (rnd() * H + t * sp) % H;
    og.globalAlpha = 0.45 + 0.45 * d; og.fillStyle = "#ffffff"; og.beginPath(); og.arc(x, y, sz, 0, 7); og.fill(); }
  og.restore();
}


Object.assign(CAST, {
  holder: { hat: "none", coat: "#1e1e26", vest: "#f4f0e6", hair: "#6a4428", beard: true },
  banker: { hat: "top", hatColor: "#1e1a18", band: "#5a2e2a", coat: "#5a2e2a", vest: "#e8dcc0", moustache: true, hair: "#3a2a1e" },
  wk1: { hat: "flatcap", hatColor: "#6a4a2a", coat: "#4a6a8a", hair: "#3a2a1e" },
  wk2: { hat: "beanie", hatColor: "#b83a3a", coat: "#8a6a3a", hair: "#2a1e16" },
  sold1: { hat: "kepi", hatColor: "#2a3a6a", band: "#c8322c", coat: "#2a3a6a", buttons: "#e0b84a", hair: "#3a2a1e" },
  sold2: { hat: "helmet", hatColor: "#6a6a4a", coat: "#5a6a3a", hair: "#2a1e16" },
  curator: { hat: "none", coat: "#2f4a6a", vest: "#e8e4dc", hair: "#8a6a4a", glasses: true },
  clerk2: { hat: "none", coat: "#2f7f78", vest: "#f2e6c8", hair: "#e0b050", height: 0.95 },
  auct: { hat: "none", coat: "#1e1e24", vest: "#c8322c", hair: "#5a3a2a", moustache: true },
  bid1: { hat: "bowler", hatColor: "#2a2a2a", coat: "#5a4a6a", hair: "#2a1e16" },
  bid2: { hat: "none", coat: "#7a3a4a", hair: "#c88a3a", glasses: true, height: 0.94 },
});

// ---------- the bond (dynamic goatskin) ----------
DYN.bond || dynTex("bond", 1024, 768);
function drawBond(p = 1, notes = 0, back = false, glowForever = 0) {
  const g = DYN.bond.g, w = 1024, h = 768;
  seed(1648);
  g.fillStyle = "#e6cfa0"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "120,80,40" : "255,240,210"},${0.04 + rnd() * 0.06})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 160, 30 + rnd() * 90, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(90,60,30,0.5)"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  const ink = "#2a1a10";
  const script = (x, y, len, k) => { g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); const n = Math.floor(len / 9 * k); for (let i = 0; i <= n; i++) { const xx = x + i * 9, yy = y + Math.sin(i * 1.7 + y) * 7 + (rnd() - 0.5) * 4; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); if (rnd() < 0.08) { g.moveTo(xx + 8, y); } } g.stroke(); };
  if (!back) {
    g.fillStyle = ink; g.textAlign = "center"; g.font = "italic 700 60px Georgia"; g.fillText("Anno 1648", w / 2, 92);
    let k = clamp(p * 1.6, 0, 1);
    for (let r = 0; r < 6; r++) script(90, 150 + r * 44, 840, clamp(k * 6 - r, 0, 1));
    const k2 = clamp(p * 1.6 - 0.6, 0, 1);
    if (k2 > 0) { g.save(); g.globalAlpha = k2; g.fillStyle = ink; g.font = "italic 700 64px Georgia"; g.fillText("1,000 guilders", w / 2, 460); g.font = "italic 700 50px Georgia"; g.fillText("50 guilders a year", w / 2, 540);
      if (glowForever > 0) { g.fillStyle = `rgba(255,200,80,${0.5 * glowForever})`; g.fillRect(w / 2 - 230, 560, 460, 90); }
      g.fillStyle = "#7a1e14"; g.font = "italic 900 78px Georgia"; g.fillText("FOREVER", w / 2, 630); g.restore(); }
    // wax seal
    g.fillStyle = "#a82a1e"; g.beginPath(); g.arc(880, 660, 52, 0, 7); g.fill(); g.fillStyle = "#7a1a10"; g.beginPath(); g.arc(880, 660, 34, 0, 7); g.fill();
    // payment notes in the margins
    for (let i = 0; i < Math.min(notes, 24); i++) { const x = i < 12 ? 40 : 1024 - 110, y = 120 + (i % 12) * 52; g.fillStyle = "#3a2a1a"; g.font = "italic 400 26px Georgia"; g.textAlign = "left"; g.fillText(String(1649 + i), x, y); }
  } else {
    g.fillStyle = ink; g.textAlign = "left"; g.font = "italic 400 26px Georgia";
    const n = Math.min(notes, 120);
    for (let i = 0; i < n; i++) { const c = Math.floor(i / 20), r = i % 20; g.fillText(String(1700 + i * 2), 40 + c * 165, 54 + r * 35); script(108 + c * 165, 46 + r * 35, 60, 1); }
  }
  upd("bond");
}
DYN.allonge || dynTex("allonge", 512, 768);
function drawAllonge(n) { const g = DYN.allonge.g; g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 512, 768); g.strokeStyle = "rgba(120,90,60,0.3)"; g.lineWidth = 4; g.strokeRect(4, 4, 504, 760);
  g.fillStyle = "#2a1e18"; g.font = "700 30px Georgia"; g.textAlign = "center"; g.fillText("ALLONGE", 256, 50); g.textAlign = "left"; g.font = "400 24px Georgia";
  for (let i = 0; i < n; i++) g.fillText(`${1944 + i * 3}  ·  paid`, 40, 100 + i * 34); upd("allonge"); }

const bondMesh = () => SETS._bond || (SETS._bond = mesh(flatQuad(0, 0, 0, 0.6, 0.45)));
const allongeMesh = () => SETS._all || (SETS._all = mesh(flatQuad(0, 0, 0, 0.3, 0.45)));
function bondAt(L, p, rot = 0, scale = 1, rx = 0) { L.push({ mesh: bondMesh(), model: M4.trs(p, rot, [scale, 1, scale], rx), mat: { tex: DYN.bond.tex, color: [1, 1, 1], spec: 0.15 } }); }


// ---------- SET: 1648 river Lek with dike ----------
function buildRiver() {
  const it = []; seed(16);
  TX.grass = ctex(512, 512, (g) => { g.fillStyle = "#6f9a4a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(40,80,30,0.35)" : "rgba(170,200,90,0.35)"; g.fillRect(rnd() * 512, rnd() * 512, 2, 4 + rnd() * 5); } });
  TX.mud = ctex(512, 512, (g) => { g.fillStyle = "#7a5a3a"; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, 7000, 0.25); });
  TX.water = ctex(512, 512, (g) => { g.fillStyle = "#3f7aa0"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${rnd() < 0.6 ? "200,230,255" : "30,70,110"},${0.15 + rnd() * 0.25})`; g.lineWidth = 2 + rnd() * 3; const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 6, x + 40 + rnd() * 30, y); g.stroke(); } });
  // polder ground (+x side), river (-x side)
  addTo(it, new Geo().box(4, 120, -0.01, 0.6, -40, 200, 3), { tex: TX.grass, color: [1, 1, 1] });
  const dike = new Geo(); dike.hexa([[-3, 0, 200], [6, 0, 200], [6, 0, -40], [-3, 0, -40], [0, 3, 200], [3, 3, 200], [3, 3, -40], [0, 3, -40]], 3);
  addTo(it, dike, { tex: TX.grass, color: [1, 1, 1] });
  const mud = new Geo(); mud.hexa([[-4.5, -0.4, 200], [-2.6, -0.4, 200], [-2.6, -0.4, -40], [-4.5, -0.4, -40], [-3.0, 0.5, 200], [-2.0, 0.6, 200], [-2.0, 0.6, -40], [-3.0, 0.5, -40]], 2);
  addTo(it, mud, { tex: TX.mud, color: [1, 1, 1] });
  const wq = new Geo(); wq.quad([-3.2, 0.2, -40], [-90, 0.2, -40], [-90, 0.2, 200], [-3.2, 0.2, 200], [[0, 0], [12, 0], [12, 30], [0, 30]]);
  SETS.riverWater = { mesh: mesh(wq), mat: { tex: TX.water, color: [1, 1, 1], spec: 1.6, rough: 0.12, scroll: [0, 0], noShadow: true } };
  const far = new Geo(); far.box(-140, -60, -0.01, 0.5, -40, 200, 3); addTo(it, far, { tex: TX.grass, color: [0.9, 0.95, 0.9] });
  // piers (groynes): rows of posts into the river
  const posts = new Geo(); for (const z of [14, 30, 46, 62]) for (let x = -3.2; x > -14; x -= 0.45) posts.cyl([x, 0.25, z + (rnd() - 0.5) * 0.08], 0.11, 1.0, "y", 8);
  addTo(it, posts, { color: hx("#6a4a2a"), outline: 0.008 });
  // windmill on the polder
  const tower = new Geo(); tower.cone([16, 0.6, 34], 2.4, 1.4, 8, 8); addTo(it, tower, { color: hx("#7a5a4a"), outline: 0.03 });
  const cap = new Geo(); cap.cone([16, 8.6, 34], 1.8, 0.2, 2.0, 8); addTo(it, cap, { color: hx("#3a2a2a"), outline: 0.03 });
  const sail = new Geo(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const P = (r, o) => [Math.cos(a) * r - Math.sin(a) * o, Math.sin(a) * r + Math.cos(a) * o, 0]; sail.quad(P(0.8, -0.05), P(7, -0.05), P(7, 1.4), P(0.8, 1.4)); sail.quad(P(0.8, 1.4), P(7, 1.4), P(7, -0.05), P(0.8, -0.05)); }
  SETS.sails = mesh(sail);
  // farmhouse + water board house with step gable
  const fh = new Geo(); fh.box(20, 26, 0.6, 4, 10, 18); addTo(it, fh, { tex: brickTex(), color: [1, 1, 1], outline: 0.02 });
  const fr = new Geo(); fr.hexa([[19.6, 4, 18.3], [26.4, 4, 18.3], [26.4, 4, 9.7], [19.6, 4, 9.7], [23, 7, 18.3], [23, 7, 18.3], [23, 7, 9.7], [23, 7, 9.7]]); addTo(it, fr, { color: hx("#3a3a4a"), outline: 0.02 });
  // water board house near camera path (shot 23)
  const wb = new Geo(); wb.box(7, 13, 0.6, 5.2, 4, 9); addTo(it, wb, { tex: TX.brick || (TX.brick = brickTex()), color: [1, 1, 1], outline: 0.02 });
  const steps = new Geo(); for (let k = 0; k < 4; k++) steps.box(7.4 + k * 0.6, 12.6 - k * 0.6, 5.2 + k * 0.6, 5.8 + k * 0.6, 3.95, 4.15); addTo(it, steps, { tex: TX.brick, color: [1, 1, 1], outline: 0.015 });
  TX.since = signTex([["WATER BOARD", 96, 0.38], ["SINCE 1323", 110, 0.74]], "#1e2f4a", "#f4ead0", 1024, 400);
  addTo(it, new Geo().box(8.0, 12.0, 2.6, 4.2, 3.86, 3.95), { color: hx("#1e2f4a"), outline: 0.02 });
  addTo(it, picQuad(10, 3.4, 3.85, 3.9, 1.52), { tex: TX.since, color: [1, 1, 1], late: true });
  const door = new Geo(); door.box(9.4, 10.6, 0.6, 2.5, 3.9, 4.0); addTo(it, door, { color: hx("#2f4a3a"), outline: 0.015 });
  // flag pole for shot 14
  const pole = new Geo(); pole.cyl([3.0, 6, 9], 0.06, 6, "y", 10); addTo(it, pole, { color: hx("#e8e0d0"), outline: 0.01 });
  DYN.flag || dynTex("flag", 384, 256);
  const fg = new Geo(); fg.quad([3.0, 7.9, 9], [3.0 + 1.6, 7.9, 9], [3.0 + 1.6, 8.95, 9], [3.0, 8.95, 9], [[0, 1], [1, 1], [1, 0], [0, 0]]); SETS.flagMesh = mesh(fg);
  // clouds as flat billboards in the sky (soft)
  SETS.river = { items: it, env: {
    sunDir: V.norm([0.45, 0.62, 0.65]), sunCol: lin("#fff0d8", 1.8), sunSky: lin("#fff0d0", 0.6), hemiSky: lin("#9fb8e8", 0.85), hemiGround: lin("#8a9a6a", 0.45),
    fog: lin("#cfdcee", 1.0), fogD: 0.006, fogH: 30, skyTop: lin("#4f7fc8"), skyMid: lin("#8fb4e4"), skyHor: lin("#dfeaf6"), shadowCenter: [0, 0, 18], shadowExtent: 24 } };
  // erosion chunks (shot 4)
  const ch = new Geo(); ch.box(-0.35, 0.35, -0.2, 0.2, -0.4, 0.4); SETS.chunk = mesh(ch);
}
function drawFlag(k) { const g = DYN.flag.g; const sets = [["#c8322c", "#f4f0e6", "#2a4a8a"], ["#e87a2a", "#f4f0e6", "#2a4a8a"], ["#2a4a8a", "#f4f0e6", "#c8322c"], ["#c8322c", "#f4f0e6", "#2a4a8a"]]; const c = sets[k % sets.length]; const vert = k % 4 === 2; c.forEach((col, i) => { g.fillStyle = col; vert ? g.fillRect(i * 128, 0, 128, 256) : g.fillRect(0, i * 85.4, 384, 86); }); upd("flag"); }

// ---------- SET: 1648 water board office (candles) ----------
function buildOffice() {
  const it = []; seed(48);
  TX.plaster = plainTex("#d8c8a8", 4000, 0.15); TX.floorO = woodTex("#6a4a2a", "#2a160c", 8);
  room(it, TX.plaster, TX.floorO, 5, 5, 3.4, TX.wain);
  windowOn(it, 1.6, 2.1, 5, 1.3, 1.6);
  const beams = new Geo(); for (let x = -4.5; x <= 4.5; x += 1.5) beams.box(x - 0.12, x + 0.12, 3.15, 3.4, -5, 5); addTo(it, beams, { color: hx("#3a2418") });
  addTo(it, new Geo().box(-1.3, 1.3, 0.76, 0.84, 0.6, 1.8, 1), { tex: TX.deskL, color: [1, 1, 1], spec: 0.4, rough: 0.3, outline: 0.012 });
  const legs = new Geo(); for (const x of [-1.2, 1.2]) for (const z of [0.7, 1.7]) legs.box(x - 0.05, x + 0.05, 0, 0.76, z - 0.05, z + 0.05); addTo(it, legs, { tex: TX.deskL, color: [0.8, 0.8, 0.8], outline: 0.01 });
  // candles
  const cs = new Geo(); for (const [x, z] of [[-1.0, 1.55], [1.05, 1.5]]) { cs.cyl([x, 0.86, z], 0.07, 0.04, "y", 14); cs.cyl([x, 0.98, z], 0.03, 0.22, "y", 10); } addTo(it, cs, { color: hx("#efe4cc"), outline: 0.008 });
  const fl = new Geo(); for (const [x, z] of [[-1.0, 1.55], [1.05, 1.5]]) fl.ellip([x, 1.13, z], [0.022, 0.045, 0.022], 8); addTo(it, fl, { color: [1, 0.8, 0.4], em: lin("#ffb050", 10), noShadow: true });
  // inkpot + quill
  const ip = new Geo(); ip.cyl([0.7, 0.88, 1.0], 0.06, 0.08, "y", 14); addTo(it, ip, { color: hx("#1e1e2a"), spec: 1.4, rough: 0.1, outline: 0.008 });
  const ql = new Geo(); ql.hexa([[0.68, 0.9, 0.98], [0.72, 0.9, 0.98], [0.72, 0.9, 1.02], [0.68, 0.9, 1.02], [0.5, 1.25, 1.12], [0.62, 1.28, 1.1], [0.62, 1.28, 1.14], [0.5, 1.25, 1.16]]); SETS.quill = mesh(ql);
  // coffer chest
  addTo(it, new Geo().box(-3.4, -2.4, 0, 0.6, 2.6, 3.3), { tex: TX.deskL, color: [0.9, 0.8, 0.7], outline: 0.015 });
  const band = new Geo(); band.box(-3.42, -2.38, 0.25, 0.32, 2.58, 3.32); addTo(it, band, { color: hx("#c8a040"), spec: 1.2, outline: 0.006 });
  const lid = new Geo(); lid.box(-0.5, 0.5, 0, 0.12, -0.7, 0); SETS.lid = mesh(lid);
  // map of the river on the wall
  TX.map = paperTex((g, w, h) => { g.strokeStyle = "#3f7aa0"; g.lineWidth = 40; g.beginPath(); g.moveTo(0, 600); g.bezierCurveTo(250, 420, 500, 760, 768, 500); g.stroke(); g.strokeStyle = "#6a4a2a"; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(120 + i * 100, 560 + Math.sin(i) * 40); g.lineTo(120 + i * 100, 640 + Math.sin(i) * 40); g.stroke(); } g.fillStyle = "#2a1e18"; g.font = "italic 700 60px Georgia"; g.textAlign = "center"; g.fillText("De Lek", 384, 200); g.font = "italic 400 40px Georgia"; g.fillText("Anno 1648", 384, 270); });
  addTo(it, picQuad(-1.6, 2.1, 4.97, 1.0, 1.3), { tex: TX.map, color: [1, 1, 1] });
  DYN.year || dynTex("year", 512, 256);
  addTo(it, new Geo().box(2.6, 4.0, 2.4, 3.05, 4.9, 4.98), { color: hx("#3a2418"), outline: 0.015 });
  addTo(it, picQuad(3.3, 2.725, 4.895, 1.3, 0.58), { tex: DYN.year.tex, color: [1, 1, 1], late: true, mode: 2, toonLight: 0.25 });
  SETS.office = { items: it, env: envInterior("#ffd8a8", [-0.3, 0.75, 0.55], "#4a3030", 0.95) };
  SETS.office.env.shadowCenter = [0, 0.8, 1.5]; SETS.office.env.shadowExtent = 5;
  const sackG = new Geo(); sackG.ellip([0, 0.14, 0], [0.16, 0.15, 0.14], 14); sackG.cone([0, 0.26, 0], 0.07, 0.03, 0.1, 10); SETS.sack = mesh(sackG);
}
function drawYear(txt) { const g = DYN.year.g; g.fillStyle = "#2a1a10"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#ffd36a"; g.font = FONT(150); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 136); upd("year"); }

// ---------- SET: plane cabin ----------
function buildCabin() {
  const it = []; seed(9);
  addTo(it, new Geo().box(-1.8, 1.8, -0.01, 0, -6, 6, 1), { color: hx("#3a3f5a") });
  const wall = new Geo(); wall.box(1.8, 1.9, 0, 2.3, -6, 6); wall.box(-1.9, -1.8, 0, 2.3, -6, 6); wall.box(-1.9, 1.9, 2.3, 2.4, -6, 6); addTo(it, wall, { color: hx("#e8e6e0") });
  TX.sky = ctex(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#5f8fd8"); gr.addColorStop(1, "#d8e6f6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,0.85)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(rnd() * 256, 150 + rnd() * 90, 40 + rnd() * 40, 14, 0, 0, 7); g.fill(); } }, false);
  for (let z = -4.5; z <= 4.5; z += 1.0) addTo(it, picQuadX(1.79, 1.35, z, 0.32, 0.46, false), { tex: TX.sky, color: [1, 1, 1], em: lin("#ffffff", 1.4), mode: 2, toonLight: 0, noShadow: true });
  const seats = new Geo(); for (let z = -4.5; z <= 4.5; z += 1.0) for (const x of [1.45, 0.95, -0.95, -1.45]) { seats.box(x - 0.24, x + 0.24, 0.4, 0.5, z - 0.25, z + 0.2); seats.box(x - 0.24, x + 0.24, 0.5, 1.3, z + 0.2, z + 0.32); }
  addTo(it, seats, { color: hx("#2f4a8a"), spec: 0.3, outline: 0.01 });
  const bins = new Geo(); bins.box(0.9, 1.8, 1.9, 2.3, -6, 6); bins.box(-1.8, -0.9, 1.9, 2.3, -6, 6); addTo(it, bins, { color: hx("#f4f2ec"), outline: 0.012 });
  const lights = new Geo(); for (let z = -5; z < 6; z += 1.0) lights.box(-0.4, 0.4, 2.29, 2.3, z - 0.1, z + 0.1); addTo(it, lights, { color: [1, 1, 1], em: lin("#fff4e0", 2.5), noShadow: true });
  SETS.cabin = { items: it, env: envInterior("#fff4e0", [0.9, 0.6, 0.1], "#5a5a7a", 1.0) };
  SETS.cabin.env.shadowCenter = [0, 0.8, 0]; SETS.cabin.env.shadowExtent = 4;
}


// ---------------- Marco/Aira sets (modern, dimmer, no coplanar surfaces) ----------------
function envOutdoor(sun, k = 1) {
  return { sunDir: V.norm([0.5, 0.75, 0.45]), sunCol: lin(sun, 1.15 * k), sunSky: lin("#fff4e0", 0.32), hemiSky: lin("#a9bbe8", 0.62 * k), hemiGround: lin("#8a9478", 0.42 * k),
    fog: lin("#cfd8e8", 1), fogD: 0.004, fogH: 30, skyTop: lin("#6f92c8"), skyMid: lin("#aebfe0"), skyHor: lin("#e8e4d8"), shadowCenter: [0, 0, 2.5], shadowExtent: 14 };
}
function buildMOffice() { // modern office: two desks + monitors, door, whiteboard, city window
  const it = []; seed(101);
  TX.wpMO = plainTex("#cfd4d2", 2500, 0.08); TX.floorMO = ctex(512, 512, (g) => { g.fillStyle = "#9aa0a4"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#93999e" : "#a4aaae"; g.fillRect(i * 128, j * 128, 128, 128); } speckle(g, 512, 512, 2500, 0.08); });
  room(it, TX.wpMO, TX.floorMO, 6, 6, 3.4, null);
  // city window (left back wall)
  TX.city = ctex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#8fb0d8"); gr.addColorStop(1, "#dfe6ea"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    const cols = ["#7a8aa0", "#5f7089", "#93a3b5", "#6b7f96"]; for (let i = 0; i < 9; i++) { const w = 44 + (i % 3) * 16, h = 180 + ((i * 67) % 200); g.fillStyle = cols[i % 4]; g.fillRect(i * 58 + 4, 512 - h, w, h);
      g.fillStyle = "rgba(255,240,200,0.85)"; for (let y = 512 - h + 16; y < 490; y += 30) for (let x = i * 58 + 12; x < i * 58 + w - 8; x += 18) if ((x + y) % 3) g.fillRect(x, y, 9, 12); } }, false);
  addTo(it, picQuad(-3.4, 2.05, 5.97, 3.4, 1.9), { tex: TX.city, color: [1, 1, 1], em: lin("#cfe0f2", 0.35), mode: 2, toonLight: 0, noShadow: true });
  const wf = new Geo(); wf.box(-5.2, -1.6, 2.98, 3.08, 5.9, 6); wf.box(-5.2, -1.6, 1.02, 1.12, 5.9, 6); wf.box(-4.28, -4.18, 1.1, 3.0, 5.92, 6); wf.box(-2.62, -2.52, 1.1, 3.0, 5.92, 6);
  addTo(it, wf, { color: hx("#e8e6e0"), outline: 0.01 });
  // whiteboard + clock
  TX.board = signTex([["TEAM", 90, 0.3], ["— — —", 60, 0.62]], "#f2f4f2", "#3a5a7a", 768, 384);
  addTo(it, new Geo().box(-0.9, 1.5, 1.7, 2.9, 5.9, 5.98), { color: hx("#8a9298"), outline: 0.012 });
  addTo(it, picQuad(0.3, 2.3, 5.88, 2.24, 1.04), { tex: TX.board, color: [1, 1, 1], late: true });
  const clk = new Geo(); clk.cyl([2.2, 2.75, 5.93], 0.26, 0.07, "z", 26); addTo(it, clk, { color: hx("#2e3438"), outline: 0.01 });
  addTo(it, picQuad(2.2, 2.75, 5.88, 0.46, 0.46), { tex: TX.clkFace || (TX.clkFace = ctex(256, 256, (g) => { g.fillStyle = "#f4ecd8"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = "#2a1e18"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.moveTo(128, 128); g.lineTo(180, 150); g.stroke(); }, false)), color: [1, 1, 1], late: true });
  // door (right back wall, clearly visible)
  addTo(it, new Geo().box(3.55, 4.75, 0, 2.5, 5.86, 5.98), { color: hx("#7a5a3e"), outline: 0.015 });
  addTo(it, new Geo().box(3.68, 4.62, 0.06, 2.38, 5.8, 5.88), { color: hx("#9a744e"), outline: 0.01 });
  addTo(it, new Geo().box(3.82, 4.48, 1.35, 2.15, 5.76, 5.82), { color: hx("#bcd2e2"), spec: 1.2, rough: 0.15, outline: 0.008 });
  const knob = new Geo(); knob.sphere([4.45, 1.05, 5.74], 0.045, 10); addTo(it, knob, { color: hx("#c8a040"), spec: 1.4, outline: 0.006 });
  // two desks side by side
  for (const cx of [-0.72, 0.72]) {
    addTo(it, new Geo().box(cx - 0.95, cx + 0.95, 0.74, 0.8, 1.45, 2.35), { color: hx("#d8d2c4"), spec: 0.4, outline: 0.012 });
    const legs = new Geo(); for (const x of [cx - 0.85, cx + 0.85]) for (const z of [1.55, 2.25]) legs.box(x - 0.04, x + 0.04, 0, 0.74, z - 0.04, z + 0.04);
    addTo(it, legs, { color: hx("#5a6066"), spec: 0.7, outline: 0.008 });
    // chair behind desk (seat + back + legs, complete)
    const ch = new Geo(); ch.box(cx - 0.32, cx + 0.32, 0.44, 0.52, 2.5, 3.05); ch.box(cx - 0.32, cx + 0.32, 0.52, 1.25, 2.98, 3.08);
    for (const x of [cx - 0.26, cx + 0.26]) for (const z of [2.58, 2.98]) ch.box(x - 0.03, x + 0.03, 0, 0.44, z - 0.03, z + 0.03);
    addTo(it, ch, { color: hx("#3e5a72"), spec: 0.3, outline: 0.01 });
    // monitor to the outer side, screen facing camera, on a stand on the desk
    const mx = cx + (cx < 0 ? -0.52 : 0.52);
    addTo(it, new Geo().box(mx - 0.42, mx + 0.42, 0.98, 1.52, 2.06, 2.13), { color: hx("#22262c"), outline: 0.01 });
    TX.screen = TX.screen || ctex(512, 320, (g) => { g.fillStyle = "#20303e"; g.fillRect(0, 0, 512, 320); const cols = ["#7ac7e8", "#a8d8a8", "#e8c87a", "#d8e4ee"]; for (let i = 0; i < 11; i++) { g.fillStyle = cols[i % 4]; g.fillRect(36 + (i % 3) * 34, 34 + i * 24, 150 + ((i * 53) % 220), 11); } }, false);
    addTo(it, picQuad(mx, 1.25, 2.045, 0.76, 0.46), { tex: TX.screen, color: [1, 1, 1], em: lin("#9fc8e8", 0.5), mode: 2, toonLight: 0.1, late: true, noShadow: true });
    const stand = new Geo(); stand.box(mx - 0.05, mx + 0.05, 0.8, 1.0, 2.06, 2.12); stand.box(mx - 0.2, mx + 0.2, 0.8, 0.84, 1.95, 2.2);
    addTo(it, stand, { color: hx("#3a4046"), outline: 0.008 });
    // keyboard + mug on desk (resting on top surface y=0.8)
    addTo(it, new Geo().box(cx - 0.34, cx + 0.34, 0.8, 0.835, 1.62, 1.86), { color: hx("#eceae4"), outline: 0.008 });
    const mug = new Geo(); mug.cyl([cx + (cx < 0 ? 0.62 : -0.62), 0.87, 1.72], 0.055, 0.14, "y", 14);
    addTo(it, mug, { color: hx(cx < 0 ? "#c8553e" : "#3e7ac8"), spec: 0.7, outline: 0.008 });
  }
  // plant + shelf
  const pot = new Geo(); pot.cyl([-3.1, 0.24, 3.4], 0.3, 0.48, "y", 16); addTo(it, pot, { color: hx("#b06a44"), outline: 0.012 });
  const leaves = new Geo(); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; leaves.ellip([-3.1 + Math.cos(a) * 0.32, 1.05 + (i % 3) * 0.22, 3.4 + Math.sin(a) * 0.32], [0.3, 0.42, 0.3], 10); }
  addTo(it, leaves, { color: hx("#3f7a4a"), outline: 0.01 });
  addTo(it, new Geo().box(4.9, 5.7, 0, 1.9, 4.6, 5.5), { color: hx("#cac2b2"), outline: 0.012 });
  const books = new Geo(); for (let i = 0; i < 8; i++) books.box(4.98 + (i % 4) * 0.16, 5.1 + (i % 4) * 0.16, 1.15 + Math.floor(i / 4) * 0.55, 1.55 + Math.floor(i / 4) * 0.55, 4.75, 5.15);
  addTo(it, books, { color: hx("#7a5a8a"), outline: 0.006 });
  // ceiling light panels (dim emissive)
  const panels = new Geo(); for (const x of [-2.2, 0.4, 3]) panels.box(x - 0.8, x + 0.8, 3.34, 3.4, 1.4, 2.6);
  addTo(it, panels, { color: [1, 1, 1], em: lin("#eef2f8", 1.1), noShadow: true });
  SETS.moffice = { items: it, env: envInterior("#f2e8d8", [-0.3, 0.85, -0.4], "#55505e", 1.02) };
  SETS.moffice.env.shadowCenter = [0, 0.8, 2.2]; SETS.moffice.env.shadowExtent = 6;
}
function buildMHome() { // Marco's bedroom: bed, door, window, lamp, rug
  const it = []; seed(102);
  TX.wpMH = plainTex("#c9b8a6", 2500, 0.09); TX.floorMH = woodTex("#7d5636", "#33200f", 8);
  room(it, TX.wpMH, TX.floorMH, 6, 6, 3.3, null);
  // rug (raised above floor, no z-fight)
  addTo(it, new Geo().box(-1.9, 1.9, 0.012, 0.035, 0.4, 3.1), { color: hx("#7a4a5e"), outline: 0.008 });
  addTo(it, new Geo().box(-1.65, 1.65, 0.037, 0.05, 0.65, 2.85), { color: hx("#96687e") });
  // bed left: frame, mattress, pillow, blanket (layered with offsets)
  addTo(it, new Geo().box(-4.4, -1.7, 0.12, 0.42, 2.7, 5.2), { color: hx("#6a4a30"), outline: 0.014 });
  addTo(it, new Geo().box(-4.4, -1.7, 0.42, 1.25, 5.0, 5.2), { color: hx("#6a4a30"), outline: 0.014 }); // headboard
  addTo(it, new Geo().box(-4.3, -1.8, 0.42, 0.62, 2.8, 5.05), { color: hx("#e9e2d2"), outline: 0.01 }); // mattress
  addTo(it, new Geo().box(-4.15, -2.6, 0.62, 0.8, 4.35, 4.95), { color: hx("#f6f1e4"), outline: 0.01 }); // pillow
  addTo(it, new Geo().box(-4.32, -1.78, 0.6, 0.72, 2.78, 4.05), { color: hx("#4a6a8a"), outline: 0.01 }); // blanket
  // window with night city (back wall, left of door)
  addTo(it, picQuad(-0.2, 2.05, 5.97, 2.0, 1.7), { tex: TX.city || plainTex("#2a3a5e"), color: [0.75, 0.8, 0.95], em: lin("#8fb0d8", 0.3), mode: 2, toonLight: 0, noShadow: true });
  const wf = new Geo(); wf.box(-1.3, 0.9, 2.9, 3.0, 5.9, 6); wf.box(-1.3, 0.9, 1.1, 1.2, 5.9, 6); wf.box(-0.26, -0.14, 1.2, 2.9, 5.92, 6);
  addTo(it, wf, { color: hx("#e8e0d0"), outline: 0.01 });
  // door (right back wall)
  addTo(it, new Geo().box(2.9, 4.1, 0, 2.5, 5.86, 5.98), { color: hx("#7a5a3e"), outline: 0.015 });
  addTo(it, new Geo().box(3.03, 3.97, 0.06, 2.38, 5.8, 5.88), { color: hx("#9a744e"), outline: 0.01 });
  const knob = new Geo(); knob.sphere([3.82, 1.05, 5.74], 0.045, 10); addTo(it, knob, { color: hx("#c8a040"), spec: 1.4, outline: 0.006 });
  // side table + lamp beside bed
  addTo(it, new Geo().box(-1.45, -0.85, 0, 0.62, 4.3, 4.9), { color: hx("#6a4a30"), outline: 0.012 });
  const lb = new Geo(); lb.cyl([-1.15, 0.78, 4.6], 0.05, 0.32, "y", 10); addTo(it, lb, { color: hx("#3a3430"), outline: 0.008 });
  const ls = new Geo(); ls.cone([-1.15, 1.02, 4.6], 0.24, 0.13, 0.26, 16); addTo(it, ls, { color: hx("#f2ddba"), em: lin("#ffcf8a", 0.85), outline: 0.01 });
  // poster + small desk/chair right
  TX.poster = signTex([["★", 150]], "#2e4a6e", "#f2d98a", 384, 512);
  addTo(it, picQuad(1.75, 2.15, 5.96, 0.85, 1.15), { tex: TX.poster, color: [1, 1, 1], late: true });
  addTo(it, new Geo().box(2.4, 4.2, 0.72, 0.78, 2.6, 3.5), { color: hx("#c9bda6"), outline: 0.012 });
  const dl = new Geo(); for (const x of [2.55, 4.05]) for (const z of [2.72, 3.38]) dl.box(x - 0.04, x + 0.04, 0, 0.72, z - 0.04, z + 0.04);
  addTo(it, dl, { color: hx("#6a4a30"), outline: 0.008 });
  const ch = new Geo(); ch.box(3.0, 3.62, 0.44, 0.52, 1.85, 2.4); ch.box(3.0, 3.62, 0.52, 1.2, 1.78, 1.88);
  for (const x of [3.08, 3.54]) for (const z of [1.93, 2.32]) ch.box(x - 0.03, x + 0.03, 0, 0.44, z - 0.03, z + 0.03);
  addTo(it, ch, { color: hx("#5a6e52"), outline: 0.01 });
  SETS.mhome = { items: it, env: envInterior("#ffe0b8", [-0.35, 0.8, 0.45], "#55424c", 1.0) };
  SETS.mhome.env.shadowCenter = [0, 0.8, 2.6]; SETS.mhome.env.shadowExtent = 6;
}
function buildMStreet() { // modern street crossing (tawiran): zebra, traffic light, buildings, no snow
  const it = []; seed(103);
  addTo(it, new Geo().box(-16, 16, -0.02, 0, -6, 16, 4), { color: hx("#8f9494") }); // base ground
  addTo(it, new Geo().box(-16, 16, 0, 0.12, 3.6, 16, 2), { color: hx("#b4b8b4"), outline: 0.01 }); // far sidewalk
  addTo(it, new Geo().box(-16, 16, 0, 0.12, -6, 0.9, 2), { color: hx("#b4b8b4"), outline: 0.01 }); // near sidewalk
  const road = new Geo(); road.quad([16, 0.015, 0.9], [-16, 0.015, 0.9], [-16, 0.015, 3.6], [16, 0.015, 3.6], [[8, 0], [0, 0], [0, 1], [8, 1]]);
  TX.asphalt = ctex(512, 256, (g) => { g.fillStyle = "#3c4046"; g.fillRect(0, 0, 512, 256); speckle(g, 512, 256, 5000, 0.14); g.fillStyle = "#e8c84a"; g.fillRect(0, 122, 512, 10); });
  addTo(it, road, { tex: TX.asphalt, color: [1, 1, 1], spec: 0.15 });
  // zebra stripes raised above road (no coplanar flicker)
  const zeb = new Geo(); for (let x = -2.6; x <= 2.6; x += 0.85) zeb.box(x - 0.26, x + 0.26, 0.02, 0.045, 1.05, 3.45);
  addTo(it, zeb, { color: hx("#eef0ea"), outline: 0.006 });
  // buildings across the street
  const cols = ["#c8a284", "#9db3c4", "#c4b49a", "#a8bfa5", "#c49aa8", "#b5a8c9"];
  let bx = -13;
  for (let i = 0; i < 7; i++) { const w = 3.4 + (i % 3) * 0.7, h = 4.6 + ((i * 37) % 30) / 10;
    addTo(it, new Geo().box(bx, bx + w, 0.12, h, 6.4, 9.5), { color: hx(cols[i % 6]), outline: 0.02 });
    const win = new Geo(); for (let wy = 1.1; wy < h - 0.7; wy += 1.15) for (let wx = bx + 0.45; wx < bx + w - 0.4; wx += 0.85) win.box(wx, wx + 0.5, wy, wy + 0.72, 6.34, 6.42);
    addTo(it, win, { color: hx("#cfe0ee"), em: lin("#ffe2a8", 0.35), spec: 1.0, rough: 0.2 });
    bx += w + 0.55; }
  // shop awning + sign
  TX.shop = signTex([["KAINAN", 120]], "#8a2e2a", "#f6ead2", 1024, 220);
  addTo(it, new Geo().box(-3.4, 0.4, 2.35, 2.95, 6.28, 6.42), { color: hx("#8a2e2a"), outline: 0.015 });
  addTo(it, picQuad(-1.5, 2.65, 6.25, 3.6, 0.52), { tex: TX.shop, color: [1, 1, 1], late: true });
  const awn = new Geo(); awn.hexa([[-3.5, 2.32, 6.4], [0.5, 2.32, 6.4], [0.5, 2.32, 5.5], [-3.5, 2.32, 5.5], [-3.5, 2.05, 5.5], [0.5, 2.05, 5.5], [0.5, 2.32, 6.4], [-3.5, 2.32, 6.4]]);
  addTo(it, awn, { color: hx("#2e7a5e"), outline: 0.012 });
  // traffic light (green for pedestrians)
  const pole = new Geo(); pole.cyl([3.35, 1.7, 3.95], 0.06, 3.4, "y", 10); addTo(it, pole, { color: hx("#2e3438"), outline: 0.01 });
  addTo(it, new Geo().box(3.14, 3.56, 2.75, 3.85, 3.82, 4.08), { color: hx("#22262c"), outline: 0.012 });
  const tl = (y, col, em) => { const s = new Geo(); s.sphere([3.35, y, 3.8], 0.115, 12); addTo(it, s, { color: hx(col), em: lin(col, em), noShadow: true }); };
  tl(3.58, "#e8452e", 0.25); tl(3.3, "#f2c84a", 0.25); tl(3.02, "#3ed97a", 2.2);
  // street lamps + trees on far sidewalk
  const lp = new Geo(), lh = new Geo();
  for (const x of [-5.5, 5.8]) { lp.cyl([x, 2.0, 4.3], 0.055, 4.0, "y", 10); lh.sphere([x, 4.05, 4.3], 0.17, 12); }
  addTo(it, lp, { color: hx("#2e3438"), outline: 0.01 }); addTo(it, lh, { color: [1, 0.92, 0.75], em: lin("#ffd08a", 1.6), noShadow: true });
  const tr = new Geo(), lv = new Geo();
  for (const x of [-4.6, 4.9]) { tr.cyl([x, 0.85, 4.9], 0.13, 1.7, "y", 10); for (let i = 0; i < 5; i++) lv.ellip([x + Math.cos(i * 1.7) * 0.55, 2.25 + (i % 3) * 0.4, 4.9 + Math.sin(i * 1.7) * 0.4], [0.72, 0.62, 0.66], 10); }
  addTo(it, tr, { color: hx("#5a4030"), outline: 0.012 }); addTo(it, lv, { color: hx("#40704a"), outline: 0.012 });
  SETS.mstreet = { items: it, env: envOutdoor("#fff0dc", 1) };
}
function buildMPark() { // park path + bench + trees for ending
  const it = []; seed(104);
  TX.grass = ctex(512, 512, (g) => { g.fillStyle = "#5d8a4e"; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, 7000, 0.16); });
  addTo(it, new Geo().box(-18, 18, -0.02, 0, -7, 18, 5), { tex: TX.grass, color: [1, 1, 1] });
  const path = new Geo(); path.quad([2.2, 0.018, -7], [-0.6, 0.018, -7], [-2.4, 0.018, 12], [0.6, 0.018, 12], [[1, 0], [0, 0], [0, 6], [1, 6]]);
  TX.pathT = ctex(256, 256, (g) => { g.fillStyle = "#c9bda4"; g.fillRect(0, 0, 256, 256); speckle(g, 256, 256, 3500, 0.14); });
  addTo(it, path, { tex: TX.pathT, color: [1, 1, 1] });
  // bench beside path (complete: seat slats, back, legs)
  const bn = new Geo();
  for (let i = 0; i < 3; i++) bn.box(1.7, 3.5, 0.46, 0.52, 3.05 + i * 0.2, 3.2 + i * 0.2);
  for (let i = 0; i < 2; i++) bn.box(1.7, 3.5, 0.78 + i * 0.3, 0.92 + i * 0.3, 3.62, 3.7);
  for (const x of [1.85, 3.35]) { bn.box(x - 0.05, x + 0.05, 0, 0.46, 3.08, 3.18); bn.box(x - 0.05, x + 0.05, 0, 1.15, 3.6, 3.7); }
  addTo(it, bn, { color: hx("#7a5636"), outline: 0.012 });
  // trees
  const tr = new Geo(), lv = new Geo();
  for (const [x, z, s] of [[-3.6, 3.4, 1.15], [4.6, 5.2, 1.3], [-5.2, 7.5, 1.45], [3.2, 9.5, 1.2], [-2.8, 11, 1.5]]) {
    tr.cyl([x, 0.95 * s, z], 0.16 * s, 1.9 * s, "y", 10);
    for (let i = 0; i < 6; i++) lv.ellip([x + Math.cos(i * 1.35) * 0.75 * s, (2.35 + (i % 3) * 0.5) * s, z + Math.sin(i * 1.35) * 0.55 * s], [0.95 * s, 0.8 * s, 0.85 * s], 10);
  }
  addTo(it, tr, { color: hx("#5a4030"), outline: 0.014 }); addTo(it, lv, { color: hx("#3d6e44"), outline: 0.014 });
  // lamp + flowers
  const lp = new Geo(); lp.cyl([-1.9, 1.7, 4.6], 0.05, 3.4, "y", 10); addTo(it, lp, { color: hx("#2e3438"), outline: 0.01 });
  const lh = new Geo(); lh.sphere([-1.9, 3.5, 4.6], 0.17, 12); addTo(it, lh, { color: [1, 0.92, 0.75], em: lin("#ffd08a", 1.8), noShadow: true });
  const fl = new Geo(); seed(7); for (let i = 0; i < 40; i++) fl.sphere([-5 + rnd() * 10, 0.09, 0.5 + rnd() * 8], 0.055, 7);
  addTo(it, fl, { color: hx("#e88ab0"), outline: 0.005 });
  // distant skyline
  const cols = ["#8fa3b8", "#7d92aa", "#9db0c2"];
  let bx = -14; for (let i = 0; i < 8; i++) { const w = 3 + (i % 3), h = 5 + ((i * 41) % 45) / 10; addTo(it, new Geo().box(bx, bx + w, 0, h, 14.5, 17.5), { color: hx(cols[i % 3]) }); bx += w + 0.8; }
  SETS.mpark = { items: it, env: envOutdoor("#ffe4c0", 0.95) };
}

// ---------------- ep3 sets: palayan / kubo / albularyo (Totoo Ba Ito? sipol) ----------------
// All ground layers offset in y (no coplanar tops -> no z-flicker). +x = screen left.
function buildPalayan() { // rice field: pilapil bund down the middle, paddies, patubig, balete, kubo, moon
  const it = []; seed(301);
  TX.palayG = ctex(512, 512, (g) => { g.fillStyle = "#4a7a3e"; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, 8000, 0.18); });
  TX.mudP = ctex(512, 512, (g) => { g.fillStyle = "#6e5236"; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, 7000, 0.2); });
  TX.waterP = ctex(512, 512, (g) => { g.fillStyle = "#2e5a66"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 220; i++) { g.strokeStyle = `rgba(${rnd() < 0.6 ? "210,235,250" : "25,60,80"},${0.12 + rnd() * 0.22})`; g.lineWidth = 2 + rnd() * 3; const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 5, x + 46 + rnd() * 30, y); g.stroke(); } });
  addTo(it, new Geo().box(-26, 26, -0.06, -0.02, -8, 46, 5), { tex: TX.palayG, color: [0.85, 0.95, 0.85] }); // base
  // paddy water sheets either side of the main pilapil (tops at y=0.015, offset from base)
  for (const [x0, x1] of [[-26, -0.42], [0.42, 26]]) {
    const wq = new Geo(); wq.quad([x1, 0.015, -8], [x0, 0.015, -8], [x0, 0.015, 46], [x1, 0.015, 46], [[0, 0], [10, 0], [10, 20], [0, 20]]);
    addTo(it, wq, { tex: TX.waterP, color: [1, 1, 1], spec: 1.5, rough: 0.14, noShadow: true });
  }
  // main pilapil (raised bund, top y=0.16) running away from camera + cross bunds
  addTo(it, new Geo().box(-0.24, 0.24, -0.02, 0.16, -8, 46, 1.2), { tex: TX.mudP, color: [1, 1, 1], outline: 0.01 });
  addTo(it, new Geo().box(-0.17, 0.17, 0.16, 0.185, -8, 46, 1.2), { tex: TX.mudP, color: [0.82, 0.78, 0.72], outline: 0.006 }); // muddy crest
  for (const z of [7.5, 14, 22, 32]) addTo(it, new Geo().box(-26, 26, -0.02, 0.13, z - 0.3, z + 0.3, 2.5), { tex: TX.mudP, color: [0.95, 0.95, 0.95], outline: 0.008 });
  for (const x of [-6.5, 6.5, -13, 13]) addTo(it, new Geo().box(x - 0.3, x + 0.3, -0.02, 0.12, -8, 46, 2.5), { tex: TX.mudP, color: [0.92, 0.92, 0.92], outline: 0.008 });
  // palay tufts in rows (cones), denser near camera, skip the pilapil
  const tuft = new Geo(), tuft2 = new Geo(); seed(302);
  for (let z = -3; z < 30; z += 0.62) for (let x = -11; x <= 11; x += 0.58) {
    if (Math.abs(x) < 0.75) continue;
    const jx = x + (rnd() - 0.5) * 0.35, jz = z + (rnd() - 0.5) * 0.4, s = 0.8 + rnd() * 0.55;
    (rnd() < 0.5 ? tuft : tuft2).cone([jx, 0.02, jz], 0.11 * s, 0.01, 0.5 * s, 6);
  }
  addTo(it, tuft, { color: hx("#4f8f3f"), outline: 0.006 });
  addTo(it, tuft2, { color: hx("#67a34c"), outline: 0.006 });
  // patubig: water channel crossing at z=4.6 with wooden gate planks + bamboo pipe
  const ch = new Geo(); ch.quad([7, 0.05, 4.15], [-7, 0.05, 4.15], [-7, 0.05, 5.05], [7, 0.05, 5.05], [[6, 0], [0, 0], [0, 1], [6, 1]]);
  addTo(it, ch, { tex: TX.waterP, color: [1.05, 1.05, 1.05], spec: 1.6, rough: 0.12, noShadow: true });
  const gate = new Geo();
  for (let i = 0; i < 4; i++) gate.box(-0.62 + i * 0.32, -0.36 + i * 0.32, 0.02, 0.62, 4.52, 4.62);
  gate.box(-0.78, 0.78, 0.55, 0.68, 4.5, 4.64);
  for (const x of [-0.82, 0.82]) gate.box(x - 0.07, x + 0.07, -0.05, 0.85, 4.48, 4.66);
  addTo(it, gate, { color: hx("#7a5a36"), outline: 0.012 });
  const pipe = new Geo(); pipe.cyl([1.7, 0.34, 4.6], 0.11, 2.4, "x", 12); addTo(it, pipe, { color: hx("#a8b06a"), outline: 0.01 });
  // balete tree (screen right background, x negative) + punso mound
  const trunk = new Geo(); trunk.cyl([-7.6, 1.7, 15], 0.55, 3.6, "y", 12);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; trunk.cyl([-7.6 + Math.cos(a) * 0.75, 0.7, 15 + Math.sin(a) * 0.75], 0.14, 1.6, "y", 8); }
  addTo(it, trunk, { color: hx("#4e3a2c"), outline: 0.02 });
  const canopy = new Geo(); seed(303);
  for (let i = 0; i < 9; i++) canopy.ellip([-7.6 + (rnd() - 0.5) * 4.2, 4.1 + rnd() * 1.6, 15 + (rnd() - 0.5) * 3.0], [1.45, 1.25, 1.35], 10);
  addTo(it, canopy, { color: hx("#2f5a38"), outline: 0.018 });
  const punso = new Geo(); punso.cone([-3.4, 0.0, 8.6], 0.85, 0.08, 0.95, 12); addTo(it, punso, { tex: TX.mudP, color: [0.9, 0.9, 0.9], outline: 0.012 });
  // coconut trees scattered
  const ctr = new Geo(), cfr = new Geo(); seed(304);
  for (const [x, z, s] of [[5.6, 10, 1.1], [8.5, 18, 1.3], [-10.5, 24, 1.4], [11, 28, 1.5], [-5.2, 30, 1.25]]) {
    ctr.cyl([x, 2.1 * s, z], 0.15 * s, 4.4 * s, "y", 9);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; cfr.ellip([x + Math.cos(a) * 1.05 * s, (4.5 - (i % 3) * 0.22) * s, z + Math.sin(a) * 1.05 * s], [1.05 * s, 0.34 * s, 0.42 * s], 8); }
    cfr.sphere([x, 4.25 * s, z], 0.3 * s, 10);
  }
  addTo(it, ctr, { color: hx("#6e5138"), outline: 0.014 }); addTo(it, cfr, { color: hx("#3c7a44"), outline: 0.012 });
  // bahay kubo in the distance (screen left, x positive): stilts, walls, nipa roof, lit window
  const kubo = new Geo();
  for (const x of [6.2, 9.4]) for (const z of [19.5, 22.5]) kubo.box(x - 0.14, x + 0.14, 0, 1.1, z - 0.14, z + 0.14);
  kubo.box(5.9, 9.7, 1.1, 3.3, 19.2, 22.8);
  addTo(it, kubo, { tex: woodTex("#9a7a4e", "#4a3018", 7, true), color: [1, 1, 1], outline: 0.02 });
  const roof = new Geo(); roof.hexa([[5.5, 3.3, 23.2], [10.1, 3.3, 23.2], [10.1, 3.3, 18.8], [5.5, 3.3, 18.8], [7.8, 5.1, 23.2], [7.8, 5.1, 23.2], [7.8, 5.1, 18.8], [7.8, 5.1, 18.8]]);
  addTo(it, roof, { color: hx("#8a6f42"), outline: 0.02 });
  addTo(it, new Geo().box(6.7, 7.7, 1.9, 2.8, 19.05, 19.22), { color: [1, 0.82, 0.5], em: lin("#ffbe6a", 2.4), noShadow: true }); // gasera window
  addTo(it, new Geo().box(8.3, 9.1, 1.1, 2.9, 19.05, 19.2), { color: hx("#5a4028"), outline: 0.014 }); // door
  // distant hills + moon + stars (emissive, read at night; pale by day)
  const hills = new Geo(); hills.cone([-17, -0.1, 42], 13, 0.5, 6.5, 14); hills.cone([15, -0.1, 44], 15, 0.5, 7.5, 14); hills.cone([0, -0.1, 48], 17, 0.5, 5.5, 14);
  addTo(it, hills, { color: hx("#4a6a58"), outline: 0.02 });
  const moon = new Geo(); moon.sphere([-8.5, 11.5, 44], 1.7, 22);
  addTo(it, moon, { color: [0.96, 0.95, 0.88], em: lin("#f2ecd8", 1.5), noShadow: true });
  const stars = new Geo(); seed(305);
  for (let i = 0; i < 90; i++) stars.sphere([-24 + rnd() * 48, 7 + rnd() * 13, 42 + rnd() * 6], 0.07 + rnd() * 0.06, 6);
  addTo(it, stars, { color: [1, 1, 1], em: lin("#dfe8ff", 1.1), noShadow: true });
  // fireflies low over the palay (small emissive dots; subtle by day, glow at night)
  const ff = new Geo(); seed(306);
  for (let i = 0; i < 42; i++) { const x = (rnd() - 0.5) * 15; if (Math.abs(x) < 0.8) continue; ff.sphere([x, 0.45 + rnd() * 0.9, 1 + rnd() * 13], 0.035, 6); }
  addTo(it, ff, { color: [1, 0.9, 0.55], em: lin("#ffd76a", 2.2), noShadow: true });
  SETS.palayan = { items: it, env: envOutdoor("#fff0dc", 0.98) };
  SETS.palayan.env.shadowCenter = [0, 0, 4]; SETS.palayan.env.shadowExtent = 16;
}
function kuboRoom(it, wallCol) { // shared kubo interior shell: bamboo walls, wood floor, door, window
  TX.bamboo = woodTex(wallCol, "#4a3018", 9, true); TX.floorK = woodTex("#7d5a36", "#33200f", 8);
  room(it, TX.bamboo, TX.floorK, 6, 6, 3.3, null);
  // banig rug (offset above floor)
  TX.banig = ctex(512, 512, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#c8a45e" : "#a87f42"; g.fillRect(i * 32, 0, 32, 512); } for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(90,60,20,0.25)"; g.fillRect(0, i * 32, 512, 4); } });
  addTo(it, new Geo().box(-2.1, 2.1, 0.012, 0.04, 0.3, 3.4, 1.6), { tex: TX.banig, color: [1, 1, 1], outline: 0.008 });
  // door on back wall (screen left, x positive), clearly visible with frame + knob
  addTo(it, new Geo().box(2.85, 4.15, 0, 2.55, 5.84, 5.98), { color: hx("#5a4028"), outline: 0.016 });
  addTo(it, new Geo().box(2.98, 4.02, 0.05, 2.42, 5.76, 5.86), { tex: woodTex("#8a683e", "#3d2812", 5, true), color: [1, 1, 1], outline: 0.012 });
  const knob = new Geo(); knob.sphere([3.85, 1.08, 5.7], 0.05, 10); addTo(it, knob, { color: hx("#3a2c1c"), spec: 0.8, outline: 0.006 });
  // window with moonlit night outside (back wall, screen right)
  TX.nightWin = ctex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#101a3e"); gr.addColorStop(1, "#2a3a68"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#f2ecd8"; g.beginPath(); g.arc(390, 110, 52, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; seed(307); for (let i = 0; i < 90; i++) g.fillRect(rnd() * 512, rnd() * 380, 3, 3);
    g.fillStyle = "#16281e"; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 420); g.quadraticCurveTo(256, 360, 512, 430); g.lineTo(512, 512); g.fill(); }, false);
  addTo(it, picQuad(-2.6, 2.1, 5.96, 1.9, 1.6), { tex: TX.nightWin, color: [1, 1, 1], em: lin("#aebfe8", 0.28), mode: 2, toonLight: 0, noShadow: true });
  const wf = new Geo(); wf.box(-3.65, -1.55, 2.9, 3.0, 5.88, 5.98); wf.box(-3.65, -1.55, 1.2, 1.3, 5.88, 5.98);
  wf.box(-3.65, -3.55, 1.3, 2.9, 5.9, 5.98); wf.box(-1.65, -1.55, 1.3, 2.9, 5.9, 5.98); wf.box(-2.66, -2.54, 1.3, 2.9, 5.9, 5.98);
  addTo(it, wf, { color: hx("#6e5138"), outline: 0.012 });
}
function gasera(it, x, y, z) { // oil lamp on a surface: base, glass, flame glow
  const b = new Geo(); b.cyl([x, y + 0.07, z], 0.09, 0.14, "y", 14); b.cyl([x, y + 0.2, z], 0.035, 0.14, "y", 10);
  addTo(it, b, { color: hx("#8a6a3a"), spec: 1.0, outline: 0.008 });
  const gl = new Geo(); gl.ellip([x, y + 0.34, z], [0.075, 0.13, 0.075], 12);
  addTo(it, gl, { color: [1, 0.85, 0.55], em: lin("#ffb85e", 2.6), noShadow: true });
}
function buildKubo() { // Domeng's bahay kubo interior: bed, table+gasera, door, window
  const it = []; seed(308); kuboRoom(it, "#a8845a");
  // bed (screen right): frame, mattress, pillow, blanket layered with offsets
  addTo(it, new Geo().box(-4.5, -1.9, 0.1, 0.4, 2.9, 5.3), { color: hx("#6a4a30"), outline: 0.014 });
  addTo(it, new Geo().box(-4.5, -1.9, 0.4, 1.3, 5.05, 5.3), { color: hx("#6a4a30"), outline: 0.014 }); // headboard
  addTo(it, new Geo().box(-4.4, -2.0, 0.4, 0.6, 3.0, 5.05), { color: hx("#e6dcc4"), outline: 0.01 }); // mattress
  addTo(it, new Geo().box(-4.2, -2.9, 0.6, 0.78, 4.45, 5.0), { color: hx("#f6f1e4"), outline: 0.01 }); // pillow
  addTo(it, new Geo().box(-4.42, -1.98, 0.58, 0.7, 2.98, 4.15), { color: hx("#7a4a52"), outline: 0.01 }); // blanket
  // table + gasera + bowl (screen left of door)
  addTo(it, new Geo().box(0.6, 2.2, 0.72, 0.78, 3.6, 4.5), { color: hx("#7a5a36"), outline: 0.012 });
  const tl = new Geo(); for (const x of [0.75, 2.05]) for (const z of [3.75, 4.35]) tl.box(x - 0.04, x + 0.04, 0, 0.72, z - 0.04, z + 0.04);
  addTo(it, tl, { color: hx("#5a4028"), outline: 0.008 });
  gasera(it, 1.05, 0.78, 4.1);
  const bowl = new Geo(); bowl.cyl([1.75, 0.84, 4.05], 0.16, 0.11, "y", 16); addTo(it, bowl, { color: hx("#e8e2d2"), outline: 0.008 });
  // stool (complete legs) + basket on floor + salakot hanging on wall
  const st = new Geo(); st.box(0.95, 1.55, 0.44, 0.52, 2.7, 3.25);
  for (const x of [1.03, 1.47]) for (const z of [2.78, 3.17]) st.box(x - 0.035, x + 0.035, 0, 0.44, z - 0.035, z + 0.035);
  addTo(it, st, { color: hx("#7a5a36"), outline: 0.01 });
  const bask = new Geo(); bask.cyl([2.6, 0.26, 2.9], 0.34, 0.52, "y", 14); addTo(it, bask, { color: hx("#c8a45e"), outline: 0.012 });
  const sal = new Geo(); sal.cone([0.2, 2.35, 5.82], 0.52, 0.04, 0.3, 18); addTo(it, sal, { color: hx("#d8b96e"), outline: 0.012 });
  SETS.kubo = { items: it, env: envInterior("#ffd9a8", [-0.35, 0.8, 0.45], "#55402e", 0.98) };
  SETS.kubo.env.shadowCenter = [0, 0.8, 3]; SETS.kubo.env.shadowExtent = 6;
}
function buildAlbularyo() { // healer's room: table with candle+tawas bowl+bottles, herbs, banig, stool
  const it = []; seed(309); kuboRoom(it, "#8f6f48");
  // low table center-back with ritual items resting on top (y=0.66)
  addTo(it, new Geo().box(-1.5, 1.5, 0.6, 0.66, 3.7, 4.6), { color: hx("#6a4a30"), outline: 0.012 });
  const tl = new Geo(); for (const x of [-1.35, 1.35]) for (const z of [3.85, 4.45]) tl.box(x - 0.05, x + 0.05, 0, 0.6, z - 0.05, z + 0.05);
  addTo(it, tl, { color: hx("#4e3620"), outline: 0.008 });
  gasera(it, -1.05, 0.66, 4.15);
  const tawas = new Geo(); tawas.cyl([0.15, 0.72, 4.1], 0.24, 0.12, "y", 18); addTo(it, tawas, { color: hx("#d8d2c0"), outline: 0.01 });
  const tWater = new Geo(); tWater.cyl([0.15, 0.785, 4.1], 0.21, 0.015, "y", 18); addTo(it, tWater, { color: hx("#7aa8bc"), spec: 1.5, rough: 0.12, noShadow: true });
  const bots = new Geo(); seed(310);
  for (let i = 0; i < 6; i++) { const x = 0.75 + (i % 3) * 0.3, z = 3.95 + Math.floor(i / 3) * 0.34; bots.cyl([x, 0.8, z], 0.07, 0.28, "y", 10); bots.cyl([x, 0.98, z], 0.035, 0.1, "y", 8); }
  addTo(it, bots, { color: hx("#4a6a52"), spec: 1.1, rough: 0.2, outline: 0.008 });
  const leaves = new Geo(); for (let i = 0; i < 5; i++) leaves.ellip([-0.55 + i * 0.16, 0.72, 4.42], [0.11, 0.05, 0.16], 8);
  addTo(it, leaves, { color: hx("#3f7a44"), outline: 0.008 });
  // stools both sides of table (complete)
  for (const cx of [-0.95, 0.95]) {
    const st = new Geo(); st.box(cx - 0.3, cx + 0.3, 0.42, 0.5, 2.75, 3.3);
    for (const x of [cx - 0.23, cx + 0.23]) for (const z of [2.83, 3.22]) st.box(x - 0.035, x + 0.035, 0, 0.42, z - 0.035, z + 0.035);
    addTo(it, st, { color: hx("#7a5a36"), outline: 0.01 });
  }
  // hanging herb bundles + shelf with jars on back wall
  const herbs = new Geo(); seed(311);
  for (let i = 0; i < 6; i++) { const x = -1.4 + i * 0.55; herbs.cyl([x, 2.85, 5.8], 0.02, 0.5, "y", 6); herbs.cone([x, 2.15, 5.8], 0.16, 0.05, 0.55, 9); }
  addTo(it, herbs, { color: hx("#4a7a48"), outline: 0.008 });
  addTo(it, new Geo().box(1.9, 3.1, 1.85, 1.93, 5.55, 5.92), { color: hx("#6a4a30"), outline: 0.01 });
  const jars = new Geo(); for (let i = 0; i < 4; i++) jars.cyl([2.1 + i * 0.28, 2.08, 5.74], 0.1, 0.3, "y", 12);
  addTo(it, jars, { color: hx("#a87f52"), spec: 0.6, outline: 0.008 });
  SETS.albularyo = { items: it, env: envInterior("#ffcf96", [-0.3, 0.75, 0.5], "#4a3626", 0.95) };
  SETS.albularyo.env.shadowCenter = [0, 0.8, 3.2]; SETS.albularyo.env.shadowExtent = 6;
}

function buildPalayanDay() { // same field without moon/stars/fireflies (dawn + tanghali shots)
  if (!SETS.palayan) buildPalayan();
  SETS.palayanday = { items: SETS.palayan.items.slice(0, -3), env: SETS.palayan.env };
}
