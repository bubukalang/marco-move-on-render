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
  addTo(it, ff, { color: [1, 0.9, 0.55], em: lin("#ffd76a", 1.5), noShadow: true });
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

// ---------------- ep4 sets: kape alamid (Totoo Ba Ito?) ----------------
// Ground layers y-offset (no coplanar tops). +x = screen left, camera at -z.
function coffeeBush(leaf, cherry, trunk, x, z, s, leafHi, cherryHi) {
  trunk.cyl([x, 0.42 * s, z], 0.07 * s, 0.85 * s, "y", 10);
  trunk.cyl([x - 0.22 * s, 0.62 * s, z], 0.04 * s, 0.55 * s, "x", 8);
  trunk.cyl([x + 0.22 * s, 0.68 * s, z], 0.04 * s, 0.55 * s, "x", 8);
  for (const [dx, dy, dz, r] of [[0, 1.05, 0, 0.62], [-0.45, 0.82, 0.1, 0.45], [0.45, 0.85, -0.05, 0.48], [0, 1.38, 0.05, 0.44], [-0.28, 1.22, -0.18, 0.38], [0.3, 1.18, -0.15, 0.4], [0, 0.78, -0.3, 0.42]])
    leaf.ellip([x + dx * s, dy * s, z + dz * s], [r * s, r * 0.82 * s, r * 0.9 * s], 10);
  if (leafHi) for (const [dx, dy, dz, r] of [[-0.2, 1.32, -0.34, 0.3], [0.26, 1.05, -0.42, 0.27], [-0.48, 0.95, -0.3, 0.24], [0.05, 1.55, -0.2, 0.26]])
    leafHi.ellip([x + dx * s, dy * s, z + dz * s], [r * s, r * 0.62 * s, r * 0.55 * s], 9);
  seed(400 + Math.round((x + 9) * 13 + z * 7));
  for (let i = 0; i < 38; i++) {
    const a = rnd() * Math.PI * 2, rr = 0.3 + rnd() * 0.48;
    const cx = x + Math.cos(a) * rr * s, cy = (0.66 + rnd() * 0.92) * s, cz = z - Math.abs(Math.sin(a)) * rr * s - 0.2 * s;
    cherry.sphere([cx, cy, cz], (0.045 + rnd() * 0.025) * s, 7);
    if (cherryHi && i % 3 === 0) cherryHi.sphere([cx - 0.02 * s, cy + 0.025 * s, cz - 0.035 * s], 0.016 * s, 6);
  }
}
// ep4 beautify helpers (only used by ep4 sets)
function grassTufts(it, sd, n, x0, x1, z0, z1, col = "#3e7a3c", avoidC = 1.05) {
  const g1 = new Geo(), g2 = new Geo(); seed(sd);
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
    if (Math.abs(x) < avoidC && z < 6) continue;
    const h = 0.14 + rnd() * 0.2, geo = i % 2 ? g1 : g2;
    geo.cone([x, 0.01, z], 0.05 + rnd() * 0.04, 0.008, h, 7);
    geo.cone([x + 0.07, 0.01, z + 0.04], 0.04, 0.006, h * 0.75, 7);
  }
  addTo(it, g1, { color: hx(col), outline: 0.004 });
  addTo(it, g2, { color: hx("#57a04c"), outline: 0.004 });
}
function flowers(it, sd, n, x0, x1, z0, z1) {
  const stem = new Geo(), petal = new Geo(), core = new Geo(); seed(sd);
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
    if (Math.abs(x) < 1.0 && z < 6) continue;
    const h = 0.18 + rnd() * 0.16;
    stem.cyl([x, h / 2, z], 0.012, h, "y", 6);
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; petal.sphere([x + Math.cos(a) * 0.045, h + 0.02, z + Math.sin(a) * 0.045], 0.035, 7); }
    core.sphere([x, h + 0.045, z], 0.028, 7);
  }
  addTo(it, stem, { color: hx("#3e7a3c"), outline: 0.003 });
  addTo(it, petal, { color: hx("#f2e6f0"), outline: 0.003 });
  addTo(it, core, { color: hx("#f2c94c"), em: lin("#f2c94c", 0.25), outline: 0.003 });
}
function clouds(it, sd, n, y, z, col = "#ffffff", emK = 0.35) {
  const c = new Geo(); seed(sd);
  for (let i = 0; i < n; i++) {
    const x = -20 + rnd() * 40, cy = y + rnd() * 3.5, s = 1.6 + rnd() * 2.2;
    c.ellip([x, cy, z + rnd() * 6], [s, s * 0.34, s * 0.4], 14);
    c.ellip([x + s * 0.55, cy + s * 0.14, z + rnd() * 6], [s * 0.62, s * 0.3, s * 0.36], 12);
    c.ellip([x - s * 0.55, cy + s * 0.08, z + rnd() * 6], [s * 0.55, s * 0.26, s * 0.34], 12);
  }
  addTo(it, c, { color: hx(col), em: lin(col, emK), noShadow: true });
}
function fgLeaves(it, col = "#234d2e") { // soft foreground framing, low corners only (never covers faces)
  const f = new Geo();
  for (const sx of [-1, 1]) {
    f.ellip([sx * 2.35, -0.12, 0.35], [0.85, 0.5, 0.5], 12);
    f.ellip([sx * 2.7, 0.28, 0.7], [0.6, 0.42, 0.45], 12);
    f.ellip([sx * 2.05, -0.3, 0.1], [0.6, 0.38, 0.4], 12);
  }
  addTo(it, f, { color: hx(col), outline: 0.012 });
}
function steamWisps(it, x, y, z, n = 4, s = 1) {
  const st = new Geo(); seed(499);
  for (let i = 0; i < n; i++) st.ellip([x + Math.sin(i * 1.7) * 0.05 * s, y + i * 0.13 * s, z], [(0.045 + i * 0.016) * s, 0.07 * s, 0.04 * s], 10);
  addTo(it, st, { color: [0.97, 0.97, 1], em: lin("#ffffff", 0.5), noShadow: true });
}

// ---- ep4 v3 "Mga Lugar" reference helpers (ep4 sets only; characters untouched) ----
function capizTex() { return ctex(512, 512, (g) => {
  const gr = g.createLinearGradient(0,0,0,512); gr.addColorStop(0,"#fff3d0"); gr.addColorStop(1,"#f2dcae");
  g.fillStyle = gr; g.fillRect(0,0,512,512); seed(601); speckle(g,512,512,1800,0.05);
  g.strokeStyle = "#6a4a2a"; g.lineWidth = 10; g.strokeRect(5,5,502,502); g.lineWidth = 5;
  for (let i=1;i<6;i++){ g.beginPath(); g.moveTo(i*512/6,0); g.lineTo(i*512/6,512); g.stroke(); g.beginPath(); g.moveTo(0,i*512/6); g.lineTo(512,i*512/6); g.stroke(); }
}, false); }
function banigTex() { return ctex(512, 512, (g) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0,0,512,512);
  const cols = ["#c83a3a","#2a7a6a","#e8a83a","#3a5a9a","#8a4a7a"];
  for (let y=0;y<8;y++) for (let x=0;x<8;x++){ g.fillStyle = cols[(x+y)%5]; g.save(); g.translate(x*64+32,y*64+32); g.rotate(Math.PI/4); g.fillRect(-19,-19,38,38); g.restore(); }
  seed(602); speckle(g,512,512,2600,0.07);
}); }
function thatchTex() { return ctex(512, 512, (g) => {
  g.fillStyle = "#a8834e"; g.fillRect(0,0,512,512); seed(603);
  for (let i=0;i<2600;i++){ g.strokeStyle = rnd()<0.5?"rgba(90,64,30,0.5)":"rgba(232,204,140,0.55)"; g.lineWidth=2; const x=rnd()*512,y=rnd()*512; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(rnd()-0.5)*10,y+18+rnd()*26); g.stroke(); }
  for (let y=0;y<512;y+=64){ g.fillStyle="rgba(70,48,20,0.35)"; g.fillRect(0,y,512,5); }
}); }
function bambooTex() { return ctex(512, 512, (g) => {
  g.fillStyle = "#c8a868"; g.fillRect(0,0,512,512); seed(604);
  for (let x=0;x<512;x+=64){ g.fillStyle = x%128?"#b89858":"#d4b878"; g.fillRect(x,0,64,512); g.fillStyle="rgba(90,64,30,0.6)"; g.fillRect(x,0,4,512);
    for (let y=40;y<512;y+=128){ g.fillStyle="rgba(90,64,30,0.45)"; g.fillRect(x,y,64,6); } }
  speckle(g,512,512,2200,0.08);
}); }
function palmTree(it, x, z, s, dark) {
  const trunk = new Geo(), frond = new Geo(), frondHi = new Geo(), coco = new Geo();
  let px = x, py = 0;
  for (let i=0;i<6;i++){ const nx = px + 0.09*s, ny = py + 0.62*s; trunk.cyl([(px+nx)/2,(py+ny)/2,z], (0.13-0.012*i)*s, 0.68*s, "y", 9); px=nx; py=ny; }
  for (let k=0;k<9;k++){ const a = k/9*Math.PI*2 + 0.3, dx=Math.cos(a), dz=Math.sin(a)*0.55;
    for (let j=1;j<=4;j++){ const t=j/4, fx=px+dx*1.8*s*t, fy=py+ (0.38*t-1.25*t*t)*s, fz=z+dz*1.8*s*t;
      (j%2?frond:frondHi).ellip([fx,fy,fz],[(0.72-0.11*j)*s,0.045*s,0.16*s],7); } }
  for (let i=0;i<5;i++) coco.sphere([px+(i%3-1)*0.17*s, py-0.14*s-(i>2?0.16*s:0), z+((i*7)%3-1)*0.14*s], 0.13*s, 10);
  addTo(it, trunk, { color: hx(dark?"#4a3a2c":"#7a5c3e"), outline: 0.012 });
  addTo(it, frond, { color: hx(dark?"#1e4a30":"#2e7a44"), outline: 0.01 });
  addTo(it, frondHi, { color: hx(dark?"#2a5c3a":"#46a058"), outline: 0.008 });
  addTo(it, coco, { color: hx("#6a8a3a"), outline: 0.008 });
}
function bananaPlant(it, x, z, s) {
  const trunk = new Geo(), leaf = new Geo(), leafHi = new Geo();
  trunk.cyl([x,0.8*s,z],0.13*s,1.6*s,"y",9);
  for (let k=0;k<7;k++){ const a=k/7*Math.PI*2+0.5, dx=Math.cos(a), dz=Math.sin(a)*0.5;
    for (let j=1;j<=3;j++){ const t=j/3; (j%2?leaf:leafHi).ellip([x+dx*1.05*s*t, (1.6+0.5*t-0.55*t*t)*s, z+dz*1.05*s*t],[(0.55-0.09*j)*s,0.06*s,0.24*s],7); } }
  addTo(it, trunk, { color: hx("#7a9a52"), outline: 0.01 });
  addTo(it, leaf, { color: hx("#35924c"), outline: 0.009 });
  addTo(it, leafHi, { color: hx("#57b868"), outline: 0.007 });
}
function bunting(it, x0, x1, y, z, sag = 0.5, n = 14) {
  const cols = ["#e83a3a","#f2a81e","#2a9a6a","#2a6ac8","#f4ecd8","#e87ab8"];
  const geos = cols.map(()=>new Geo()); const line = new Geo(); seed(605);
  let prev = null;
  for (let i=0;i<=n;i++){ const t=i/n, x=lerp(x0,x1,t), yy=y-Math.sin(t*Math.PI)*sag;
    if (prev) line.box(Math.min(prev[0],x),Math.max(prev[0],x),Math.min(prev[1],yy),Math.max(prev[1],yy)+0.018,z-0.012,z+0.012);
    prev=[x,yy];
    if (i<n){ const t2=(i+1)/n, x2=lerp(x0,x1,t2), y2=y-Math.sin(t2*Math.PI)*sag, mx=(x+x2)/2, my=(yy+y2)/2;
      geos[i%6].quad([x,yy,z],[x2,y2,z],[mx,my-0.34,z],[mx,my-0.34,z],[[0,0],[1,0],[0.5,1],[0.5,1]]); } }
  addTo(it, line, { color: [0.16,0.13,0.11], noShadow: true });
  geos.forEach((g,i)=>addTo(it,g,{ color: hx(cols[i]), outline: 0.005, noShadow: true }));
}
function kuboHouse(it, x, z, s) { // bahay kubo backdrop: stilts, bamboo walls, capiz window, thatch roof
  const stilt = new Geo();
  for (const dx of [-1.15,0,1.15]) for (const dz of [-0.7,0.7]) stilt.cyl([x+dx*s,0.45*s,z+dz*s],0.09*s,0.95*s,"y",8);
  addTo(it, stilt, { color: hx("#6a4a2e"), outline: 0.01 });
  addTo(it, new Geo().box(x-1.45*s,x+1.45*s,0.9*s,2.55*s,z-0.95*s,z+0.95*s,1.1), { tex: bambooTex(), color: [1,1,1], outline: 0.016 });
  addTo(it, new Geo().box(x-1.55*s,x+1.55*s,0.82*s,0.94*s,z-1.05*s,z+1.05*s,1.2), { tex: woodTex("#8a6238","#3d2812",6), color: [1,1,1], outline: 0.012 });
  const roof = new Geo(); roof.hexa([[x-1.85*s,2.5*s,z+1.3*s],[x+1.85*s,2.5*s,z+1.3*s],[x+1.85*s,2.5*s,z-1.3*s],[x-1.85*s,2.5*s,z-1.3*s],
    [x-0.25*s,3.75*s,z+1.3*s],[x+0.25*s,3.75*s,z+1.3*s],[x+0.25*s,3.75*s,z-1.3*s],[x-0.25*s,3.75*s,z-1.3*s]],1.0);
  addTo(it, roof, { tex: thatchTex(), color: [1,1,1], outline: 0.018 });
  // capiz window + door on camera face (z- side)
  addTo(it, picQuad(x-0.72*s,1.85*s,z-0.97*s,0.95*s,0.95*s), { tex: capizTex(), color:[1,1,1], em: lin("#ffe9b8",0.35), mode:2, toonLight:0, noShadow:true });
  const wf = new Geo(); wf.box(x-1.24*s,x-0.2*s,1.33*s,1.4*s,z-1.0*s,z-0.94*s); wf.box(x-1.24*s,x-0.2*s,2.3*s,2.37*s,z-1.0*s,z-0.94*s);
  wf.box(x-1.24*s,x-1.17*s,1.33*s,2.37*s,z-1.0*s,z-0.94*s); wf.box(x-0.27*s,x-0.2*s,1.33*s,2.37*s,z-1.0*s,z-0.94*s);
  addTo(it, wf, { color: hx("#5a3c20"), outline: 0.01 });
  addTo(it, new Geo().box(x+0.38*s,x+1.12*s,0.94*s,2.42*s,z-1.0*s,z-0.92*s,0.9), { tex: woodTex("#7a5230","#33200e",5,true), color:[1,1,1], outline:0.012 });
  const knob = new Geo(); knob.sphere([x+0.5*s,1.65*s,z-1.04*s],0.055*s,10); addTo(it,knob,{color:hx("#e8c87a"),spec:1.2,outline:0.005});
  const steps = new Geo(); for (let i=0;i<4;i++) steps.box(x+0.4*s,x+1.1*s,(0.68-i*0.22)*s,(0.76-i*0.22)*s,z-(1.25+i*0.3)*s,z-(1.0+i*0.3)*s);
  addTo(it, steps, { color: hx("#8a683e"), outline: 0.01 });
  const pots = new Geo(), potLeaf = new Geo();
  for (const dx of [-1.7,1.75]){ pots.cyl([x+dx*s,0.24*s,z-1.15*s],0.26*s,0.48*s,"y",12);
    potLeaf.ellip([x+dx*s,0.72*s,z-1.15*s],[0.36*s,0.3*s,0.32*s],10); potLeaf.ellip([x+(dx-0.2)*s,0.6*s,z-1.2*s],[0.24*s,0.2*s,0.2*s],9); }
  addTo(it, pots, { color: hx("#a85a3a"), outline: 0.01 });
  addTo(it, potLeaf, { color: hx("#35924c"), outline: 0.008 });
}
function chicken(it, x, z, s, flip) {
  const body = new Geo(), tail = new Geo(), comb = new Geo(), beak = new Geo(), legs = new Geo();
  body.ellip([x,0.3*s,z],[0.3*s,0.24*s,0.22*s],14); body.sphere([x+flip*0.3*s,0.52*s,z],0.15*s,12);
  tail.ellip([x-flip*0.32*s,0.5*s,z],[0.16*s,0.26*s,0.08*s],10);
  comb.sphere([x+flip*0.3*s,0.68*s,z],0.07*s,9); comb.sphere([x+flip*0.38*s,0.64*s,z],0.055*s,9);
  beak.cone([x+flip*0.44*s,0.46*s,z],0.05*s,0.01,0.12*s,8);
  legs.cyl([x-0.08*s,0.09*s,z],0.018*s,0.18*s,"y",6); legs.cyl([x+0.1*s,0.09*s,z],0.018*s,0.18*s,"y",6);
  addTo(it, body, { color: hx("#f6f2e8"), outline: 0.008 });
  addTo(it, tail, { color: hx("#e8e0cc"), outline: 0.007 });
  addTo(it, comb, { color: hx("#d83a3a"), outline: 0.005 });
  addTo(it, beak, { color: hx("#f2a81e"), outline: 0.004 });
  addTo(it, legs, { color: hx("#e8a83a"), outline: 0.004 });
}
function richSky(env) { env.skyTop = lin("#477fc6"); env.skyMid = lin("#84b4e6"); env.skyHor = lin("#eef0d8"); env.fog = lin("#c8dcf0",1); env.fogD = 0.0032; return env; }

function grassTex(base, blade, sd) {
  return ctex(1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); seed(sd);
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${30 + rnd() * 50},${90 + rnd() * 70},${35 + rnd() * 40},0.24)`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 110, 16 + rnd() * 50, rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = blade; g.lineWidth = 2.4;
    for (let i = 0; i < 11000; i++) { const x = rnd() * 1024, y = rnd() * 1024, h = 8 + rnd() * 20; g.globalAlpha = 0.25 + rnd() * 0.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - 0.5) * 7, y - h * 0.6, x + (rnd() - 0.5) * 11, y - h); g.stroke(); }
    g.globalAlpha = 1; for (let i=0;i<260;i++){ g.fillStyle = rnd()<0.5?'rgba(240,230,180,0.5)':'rgba(120,90,50,0.45)'; g.beginPath(); g.ellipse(rnd()*1024,rnd()*1024,2+rnd()*5,1.5+rnd()*3,rnd()*3,0,7); g.fill(); } speckle(g, 1024, 1024, 7000, 0.12);
  });
}
function dirtTex(base, sd) {
  return ctex(1024, 1024, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); seed(sd);
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${110 + rnd() * 70},${80 + rnd() * 45},${45 + rnd() * 30},0.22)`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 26 + rnd() * 90, 14 + rnd() * 42, rnd() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2100; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(220,200,170,0.55)" : "rgba(90,65,40,0.55)"; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 2 + rnd() * 7, 1.5 + rnd() * 4, rnd() * 3, 0, 7); g.fill(); }
    speckle(g, 1024, 1024, 7000, 0.14);
  });
}
function droppings(it, x, z, s = 1) { // cartoonish pile with pale coffee beans on top
  const pile = new Geo(), beans = new Geo();
  pile.ellip([x, 0.1 * s, z], [0.42 * s, 0.17 * s, 0.34 * s], 12);
  pile.ellip([x - 0.3 * s, 0.07 * s, z + 0.14 * s], [0.26 * s, 0.12 * s, 0.22 * s], 10);
  pile.ellip([x + 0.32 * s, 0.06 * s, z + 0.1 * s], [0.24 * s, 0.11 * s, 0.2 * s], 10);
  pile.cone([x + 0.05 * s, 0.16 * s, z - 0.04 * s], 0.2 * s, 0.05 * s, 0.24 * s, 12);
  addTo(it, pile, { color: hx("#6e4a2a"), outline: 0.01 });
  seed(431);
  for (let i = 0; i < 30; i++) beans.ellip([x + (rnd() - 0.5) * 0.62 * s, (0.19 + rnd() * 0.12) * s, z + (rnd() - 0.5) * 0.4 * s], [0.042 * s, 0.03 * s, 0.036 * s], 8);
  addTo(it, beans, { color: hx("#c9a86a"), outline: 0.005 });
}
function beanDisc(it, x, y, z, r, col = "#7a5230") {
  const d = new Geo(); d.cyl([x, y, z], r, 0.035, "y", 24); addTo(it, d, { color: hx(col), outline: 0.006 });
  const b = new Geo(); seed(433);
  for (let i = 0; i < 110; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * r * 0.9; b.ellip([x + Math.cos(a) * rr, y + 0.028 + rnd() * 0.02, z + Math.sin(a) * rr], [0.04, 0.026, 0.033], 8); }
  addTo(it, b, { color: hx("#8a5f36"), outline: 0.004 });
}
function buildCoffee(night) {
  const it = []; seed(night ? 401 : 402);
  TX.coffeeG = grassTex("#557a44", "#74b45e", 407);
  TX.dirtP = dirtTex("#7a5c3a", 408);
  addTo(it, new Geo().box(-24, 24, -0.06, -0.02, -8, 42, 5), { tex: TX.coffeeG, color: [0.9, 0.98, 0.9] });
  const path = new Geo(); path.quad([0.85, 0.015, -8], [-0.85, 0.015, -8], [-0.85, 0.015, 30], [0.85, 0.015, 30], [[0, 0], [1, 0], [1, 16], [0, 16]]);
  addTo(it, path, { tex: TX.dirtP, color: [1, 1, 1], outline: 0.006 });
  const leaf = new Geo(), cherry = new Geo(), trunk = new Geo(), leafHi = new Geo(), cherryHi = new Geo();
  for (const z of [0.6, 2.6, 4.8, 7.2, 10, 13.5, 17.5]) for (const x of [-7.2, -5.4, -3.4, -1.85, 1.85, 3.4, 5.4, 7.2]) {
    if (z < 3 && Math.abs(x) < 2.2) continue;
    coffeeBush(leaf, cherry, trunk, x + ((z * 7 + x * 3) % 0.4), z, 0.95 + (z > 8 ? 0.35 : 0), leafHi, cherryHi);
  }
  addTo(it, trunk, { color: hx("#5a4030"), outline: 0.01 });
  addTo(it, leaf, { color: hx("#2f6238"), outline: 0.012 });
  addTo(it, leafHi, { color: hx("#478a4e"), outline: 0.008 });
  addTo(it, cherry, { color: hx("#c92a2a"), spec: 0.9, rough: 0.25, outline: 0.004 });
  addTo(it, cherryHi, { color: [1, 0.92, 0.88], em: lin("#fff2e0", 0.7), noShadow: true });
  grassTufts(it, night ? 413 : 414, 95, -7.5, 7.5, 0.2, 13);
  if (!night) flowers(it, 415, 42, -6.5, 6.5, 0.4, 11);
  const pathStones = new Geo(); seed(416);
  for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1; pathStones.ellip([sx * (1.0 + rnd() * 0.16), 0.03, 0.3 + i * 0.55], [0.11 + rnd() * 0.06, 0.045, 0.09], 9); }
  addTo(it, pathStones, { color: hx("#8a7a68"), outline: 0.007 });
  fgLeaves(it, night ? "#1c3d2a" : "#234d2e");
  palmTree(it, -3.9, 10.5, 1.05, night); palmTree(it, 4.1, 11.5, 1.15, night); palmTree(it, -6.4, 16, 1.35, night); palmTree(it, 6.8, 18, 1.45, night);
  bananaPlant(it, -3.1, 8.6, 0.95); bananaPlant(it, 3.3, 9.8, 1.05);
  if (!night) { kuboHouse(it, -4.35, 13.5, 1.12); bunting(it, -3.4, 3.4, 3.55, 8.2, 0.55, 16); }
  const hills = new Geo(); hills.cone([-15, -0.1, 40], 13, 0.5, 7, 14); hills.cone([14, -0.1, 42], 15, 0.5, 8, 14); hills.cone([0, -0.1, 46], 17, 0.5, 9.5, 16);
  addTo(it, hills, { color: hx(night ? "#2c4a44" : "#4c7a58"), outline: 0.02 });
  if (night) {
    const halo = new Geo(); halo.sphere([-7.5, 10.5, 41.5], 2.25, 22);
    addTo(it, halo, { color: [0.75, 0.8, 1], em: lin("#aebfff", 0.32), noShadow: true });
    const moon = new Geo(); moon.sphere([-7.5, 10.5, 40], 1.6, 28);
    addTo(it, moon, { color: [0.96, 0.95, 0.88], em: lin("#f2ecd8", 1.7), noShadow: true });
    const craters = new Geo();
    for (const [cx, cy, r] of [[-8.0, 10.9, 0.3], [-7.1, 10.1, 0.24], [-7.7, 9.9, 0.18]]) craters.sphere([cx, cy, 38.55], r, 12);
    addTo(it, craters, { color: hx("#d8d2bc"), em: lin("#cfc8ae", 0.8), noShadow: true });
    clouds(it, 409, 5, 11.5, 42, "#8a90c8", 0.22);
    const stars = new Geo(); seed(405);
    for (let i = 0; i < 160; i++) stars.sphere([-24 + rnd() * 48, 5.5 + rnd() * 14, 38 + rnd() * 6], 0.045 + rnd() * 0.09, 6);
    addTo(it, stars, { color: [1, 1, 1], em: lin("#dfe8ff", 1.1), noShadow: true });
    const ff = new Geo(); seed(406);
    for (let i = 0; i < 64; i++) { const x = (rnd() - 0.5) * 13; if (Math.abs(x) < 0.85) continue; ff.sphere([x, 0.35 + rnd() * 1.5, 0.3 + rnd() * 11], 0.018 + rnd() * 0.02, 7); }
    addTo(it, ff, { color: [1, 0.9, 0.55], em: lin("#ffd76a", 1.5), noShadow: true });
  } else {
    const halo = new Geo(); halo.sphere([8.5, 10, 41.5], 3.1, 22);
    addTo(it, halo, { color: [1, 0.88, 0.6], em: lin("#ffdf9a", 0.8), noShadow: true });
    const sun = new Geo(); sun.sphere([8.5, 10, 40], 1.9, 28);
    addTo(it, sun, { color: [1, 0.9, 0.6], em: lin("#ffd76a", 2.2), noShadow: true });
    clouds(it, 410, 7, 10.5, 40, "#ffffff", 0.5);
  }
  const key = night ? "coffeenight" : "coffeeday";
  SETS[key] = { items: it, env: night ? envOutdoor("#cdd8ff", 0.9) : richSky(envOutdoor("#fff0dc", 1.0)) };
  SETS[key].env.shadowCenter = [0, 0, 4]; SETS[key].env.shadowExtent = 15;
}
function buildForest() { // forest floor: trees, bushes, droppings pile foreground
  const it = []; seed(411);
  TX.forestG = grassTex("#5a7042", "#7cb862", 417);
  addTo(it, new Geo().box(-24, 24, -0.06, -0.02, -8, 42, 5), { tex: TX.forestG, color: [0.92, 1, 0.92] });
  const leaf = new Geo(), cherry = new Geo(), trunk = new Geo(), leafHi = new Geo(), cherryHi = new Geo();
  for (const [x, z, s] of [[-4.6, 5.5, 1.2], [4.8, 6.5, 1.25], [-3.2, 9.5, 1.4], [3.4, 11, 1.5], [-6, 13, 1.6], [6.2, 15, 1.7], [0, 17, 1.8], [-2.6, 3.4, 0.9], [3.1, 2.8, 0.85]])
    coffeeBush(leaf, cherry, trunk, x, z, s, leafHi, cherryHi);
  for (const [x, z] of [[-7.5, 10], [7.8, 12], [-5, 18], [5.5, 20]]) trunk.cyl([x, 2.4, z], 0.32, 5, "y", 10);
  addTo(it, trunk, { color: hx("#4e3a2c"), outline: 0.014 });
  addTo(it, leaf, { color: hx("#2c5c34"), outline: 0.012 });
  addTo(it, leafHi, { color: hx("#478a4e"), outline: 0.008 });
  addTo(it, cherry, { color: hx("#c92a2a"), spec: 0.9, rough: 0.25, outline: 0.004 });
  addTo(it, cherryHi, { color: [1, 0.92, 0.88], em: lin("#fff2e0", 0.7), noShadow: true });
  grassTufts(it, 418, 105, -7.5, 7.5, 0.2, 12);
  flowers(it, 419, 36, -6.5, 6.5, 0.4, 10);
  const fallen = new Geo(); seed(420);
  for (let i = 0; i < 60; i++) fallen.ellip([(rnd() - 0.5) * 12, 0.025, 0.3 + rnd() * 10], [0.11, 0.02, 0.07], 8);
  addTo(it, fallen, { color: hx("#8a9a4a"), outline: 0.003 });
  clouds(it, 421, 7, 11, 40, "#ffffff", 0.55);
  palmTree(it, -4.0, 11, 1.1, false); palmTree(it, 4.2, 12, 1.2, false); palmTree(it, 3.4, 8.2, 0.9, false);
  bananaPlant(it, -3.4, 7.6, 1.0); bananaPlant(it, 3.8, 6.2, 0.85);
  kuboHouse(it, 4.45, 13.5, 1.12);
  chicken(it, -1.32, 2.55, 0.8, 1); chicken(it, 2.3, 5.4, 0.7, -1);
  fgLeaves(it);
  const rocks = new Geo(); seed(412);
  for (let i = 0; i < 12; i++) rocks.ellip([(rnd() - 0.5) * 11, 0.08, 0.5 + rnd() * 9], [0.22 + rnd() * 0.2, 0.14, 0.2], 8);
  addTo(it, rocks, { color: hx("#8a8d90"), outline: 0.008 });
  droppings(it, -0.55, 3.05, 1.25); // screen-right foreground, readable
  droppings(it, 1.9, 5.2, 0.8);
  const hills = new Geo(); hills.cone([0, -0.1, 44], 18, 0.5, 7, 14);
  addTo(it, hills, { color: hx("#46684e"), outline: 0.02 });
  SETS.forest = { items: it, env: richSky(envOutdoor("#fff0dc", 0.99)) };
  SETS.forest.env.shadowCenter = [0, 0, 4]; SETS.forest.env.shadowExtent = 15;
}
function yardBase(it) { // farmer yard: ground, bamboo fence, kubo wall, trees, sun
  TX.yardG = dirtTex("#8a7a52", 422);
  addTo(it, new Geo().box(-20, 20, -0.06, -0.02, -8, 30, 5), { tex: TX.yardG, color: [1, 1, 1] });
  const fence = new Geo();
  for (let x = -7; x <= 7; x += 0.55) fence.cyl([x, 0.75, 8.6], 0.09, 1.5, "y", 8);
  fence.box(-7.2, 7.2, 0.55, 0.65, 8.48, 8.56); fence.box(-7.2, 7.2, 1.15, 1.25, 8.48, 8.56);
  addTo(it, fence, { color: hx("#b39a5e"), outline: 0.008 });
  addTo(it, new Geo().box(3.4, 7.6, 0, 3.0, 6.4, 8.4), { tex: woodTex("#9a7a4e", "#4a3018", 7, true), color: [1, 1, 1], outline: 0.018 });
  const roof = new Geo(); roof.hexa([[3.0, 3.0, 8.8], [8.0, 3.0, 8.8], [8.0, 3.0, 6.0], [3.0, 3.0, 6.0], [5.5, 4.4, 8.8], [5.5, 4.4, 8.8], [5.5, 4.4, 6.0], [5.5, 4.4, 6.0]]);
  addTo(it, roof, { color: hx("#8a6f42"), outline: 0.018 });
  addTo(it, new Geo().box(4.4, 5.4, 0.9, 2.2, 6.28, 6.42), { color: hx("#5a4028"), outline: 0.012 });
  const leaf = new Geo(), cherry = new Geo(), trunk = new Geo(), leafHi = new Geo(), cherryHi = new Geo();
  coffeeBush(leaf, cherry, trunk, -4.6, 6.8, 1.3, leafHi, cherryHi); coffeeBush(leaf, cherry, trunk, -6.2, 9.5, 1.5, leafHi, cherryHi);
  coffeeBush(leaf, cherry, trunk, 2.6, 7.6, 1.05, leafHi, cherryHi);
  addTo(it, trunk, { color: hx("#5a4030"), outline: 0.01 });
  addTo(it, leaf, { color: hx("#2f6238"), outline: 0.012 });
  addTo(it, leafHi, { color: hx("#478a4e"), outline: 0.008 });
  addTo(it, cherry, { color: hx("#c92a2a"), spec: 0.9, rough: 0.25, outline: 0.004 });
  addTo(it, cherryHi, { color: [1, 0.92, 0.88], em: lin("#fff2e0", 0.7), noShadow: true });
  grassTufts(it, 423, 90, -7, 7, 0.3, 8, "#5d8a46", 1.6);
  flowers(it, 424, 24, -6.5, 3, 0.5, 7.5);
  // sampayan: clothesline with towels on the fence
  const line = new Geo(); line.box(-3.4, 0.6, 1.78, 1.81, 8.42, 8.45); addTo(it, line, { color: [0.25, 0.2, 0.16] });
  for (const [tx, col] of [[-2.9, "#e8e2d4"], [-2.0, "#7ab8c8"], [-1.1, "#e8a0a8"], [-0.25, "#f2d88a"]])
    addTo(it, new Geo().box(tx - 0.32, tx + 0.32, 1.12, 1.78, 8.4, 8.46), { color: hx(col), outline: 0.008 });
  palmTree(it, -4.1, 11, 1.1, false); palmTree(it, 4.4, 12, 1.2, false);
  bananaPlant(it, -3.2, 7.4, 0.9);
  bunting(it, -3.6, 3.6, 3.7, 8.3, 0.55, 16);
  chicken(it, -2.35, 4.9, 0.75, 1);
  addTo(it, picQuad(5.9, 2.05, 6.36, 1.05, 1.05), { tex: capizTex(), color:[1,1,1], em: lin("#ffe9b8",0.3), mode:2, toonLight:0, noShadow:true });
  clouds(it, 425, 7, 10.5, 38, "#ffffff", 0.55);
  const halo = new Geo(); halo.sphere([-8, 9.5, 37.5], 2.9, 22);
  addTo(it, halo, { color: [1, 0.88, 0.6], em: lin("#ffdf9a", 0.8), noShadow: true });
  const sun = new Geo(); sun.sphere([-8, 9.5, 36], 1.8, 28);
  addTo(it, sun, { color: [1, 0.9, 0.6], em: lin("#ffd76a", 2.0), noShadow: true });
}
function buildWash() { // palanggana washing station
  const it = []; seed(421); yardBase(it);
  const stand = new Geo();
  for (const x of [-0.55, 0.55]) for (const z of [2.75, 3.65]) stand.box(x - 0.05, x + 0.05, 0, 0.42, z - 0.05, z + 0.05);
  stand.box(-0.7, 0.7, 0.38, 0.44, 2.62, 3.78);
  addTo(it, stand, { color: hx("#7a5a36"), outline: 0.01 });
  const basin = new Geo(); basin.cyl([0, 0.58, 3.2], 0.62, 0.3, "y", 26);
  addTo(it, basin, { color: hx("#3a7ca8"), spec: 0.7, outline: 0.012 });
  const water = new Geo(); water.cyl([0, 0.72, 3.2], 0.56, 0.03, "y", 26);
  addTo(it, water, { color: hx("#9fd0e8"), spec: 1.6, rough: 0.1, noShadow: true });
  beanDisc(it, 0, 0.735, 3.2, 0.42, "#c9b088");
  const bask = new Geo(); bask.cyl([1.35, 0.26, 3.3], 0.36, 0.52, "y", 14);
  addTo(it, bask, { color: hx("#c8a45e"), outline: 0.012 });
  beanDisc(it, 1.35, 0.53, 3.3, 0.3, "#c9b088");
  const dip = new Geo(); dip.cyl([-1.25, 0.2, 3.15], 0.2, 0.4, "y", 14);
  addTo(it, dip, { color: hx("#8a5a3a"), outline: 0.01 });
  const bubbles = new Geo(); seed(426);
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.5; bubbles.sphere([Math.cos(a) * rr, 0.76 + rnd() * 0.05, 3.2 + Math.sin(a) * rr], 0.03 + rnd() * 0.045, 9); }
  for (let i = 0; i < 6; i++) bubbles.sphere([(rnd() - 0.5) * 0.9, 0.88 + rnd() * 0.26, 3.2 + (rnd() - 0.5) * 0.7], 0.02 + rnd() * 0.022, 8);
  addTo(it, bubbles, { color: [0.95, 0.99, 1], em: lin("#dff2ff", 0.55), spec: 1.4, rough: 0.08, noShadow: true });
  const splash = new Geo(); seed(427);
  for (let i = 0; i < 22; i++) splash.sphere([(rnd() - 0.5) * 1.15, 0.8 + rnd() * 0.28, 3.2 + (rnd() - 0.5) * 0.95], 0.02 + rnd() * 0.025, 7);
  addTo(it, splash, { color: hx("#bfe4f4"), em: lin("#cfeaff", 0.4), noShadow: true });
  SETS.wash = { items: it, env: richSky(envOutdoor("#fff0dc", 0.99)) };
  SETS.wash.env.shadowCenter = [0, 0, 3.4]; SETS.wash.env.shadowExtent = 10;
}
function buildBilad() { // bilao of beans drying under the sun
  const it = []; seed(422); yardBase(it);
  const stand = new Geo();
  for (const x of [-0.75, 0.95]) for (const z of [2.8, 4.1]) stand.box(x - 0.05, x + 0.05, 0, 0.4, z - 0.05, z + 0.05);
  addTo(it, stand, { color: hx("#7a5a36"), outline: 0.01 });
  const bilao = new Geo(); bilao.cyl([0.1, 0.45, 3.45], 1.08, 0.07, "y", 30);
  addTo(it, bilao, { color: hx("#c8a45e"), outline: 0.012 });
  beanDisc(it, 0.1, 0.49, 3.45, 0.95, "#c9b088");
  const bask = new Geo(); bask.cyl([-1.7, 0.26, 3.4], 0.36, 0.52, "y", 14);
  addTo(it, bask, { color: hx("#c8a45e"), outline: 0.012 });
  beanDisc(it, -1.7, 0.53, 3.4, 0.3, "#c9b088");
  const bilao2 = new Geo(); bilao2.cyl([-1.85, 0.16, 4.6], 0.72, 0.06, "y", 26);
  addTo(it, bilao2, { color: hx("#d8b96e"), outline: 0.01 });
  beanDisc(it, -1.85, 0.2, 4.6, 0.62, "#c9b088");
  const birds = new Geo();
  for (const [bx, by] of [[-3.6, 4.6], [-2.7, 5.1], [3.4, 5.4]]) {
    birds.ellip([bx, by, 20], [0.34, 0.09, 0.12], 10);
    birds.ellip([bx - 0.36, by + 0.12, 20], [0.3, 0.07, 0.1], 10);
    birds.ellip([bx + 0.36, by + 0.12, 20], [0.3, 0.07, 0.1], 10);
  }
  addTo(it, birds, { color: hx("#3a4458"), outline: 0.006, noShadow: true });
  SETS.bilad = { items: it, env: richSky(envOutdoor("#fff2d8", 1.0)) };
  SETS.bilad.env.shadowCenter = [0, 0, 3.4]; SETS.bilad.env.shadowExtent = 10;
}
function buildRoast() { // kawali over open fire
  const it = []; seed(423); yardBase(it);
  const stones = new Geo(); seed(424);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; stones.ellip([Math.cos(a) * 0.62, 0.14, 3.35 + Math.sin(a) * 0.55], [0.2, 0.16, 0.18], 8); }
  addTo(it, stones, { color: hx("#7d7f84"), outline: 0.01 });
  const logs = new Geo();
  logs.cyl([0, 0.16, 3.35], 0.09, 1.0, "x", 10); logs.cyl([0.1, 0.24, 3.3], 0.08, 0.9, "z", 10);
  addTo(it, logs, { color: hx("#5a3a22"), outline: 0.01 });
  const flame = new Geo();
  flame.cone([-0.18, 0.2, 3.35], 0.3, 0.02, 0.62, 14); flame.cone([0.22, 0.2, 3.28], 0.24, 0.02, 0.5, 14); flame.cone([0.02, 0.2, 3.5], 0.2, 0.02, 0.42, 14);
  addTo(it, flame, { color: [1, 0.55, 0.15], em: lin("#ff8a2a", 2.8), noShadow: true });
  const flameIn = new Geo();
  flameIn.cone([-0.14, 0.22, 3.32], 0.17, 0.015, 0.44, 12); flameIn.cone([0.2, 0.22, 3.3], 0.13, 0.015, 0.36, 12); flameIn.cone([0.03, 0.22, 3.46], 0.11, 0.015, 0.3, 12);
  addTo(it, flameIn, { color: [1, 0.88, 0.45], em: lin("#ffd76a", 3.4), noShadow: true });
  const embers = new Geo(); seed(428);
  for (let i = 0; i < 26; i++) embers.sphere([(rnd() - 0.5) * 0.85, 0.18 + rnd() * 0.14, 3.35 + (rnd() - 0.5) * 0.7], 0.035 + rnd() * 0.035, 8);
  addTo(it, embers, { color: [1, 0.45, 0.12], em: lin("#ff6a1a", 2.4), noShadow: true });
  const sparks = new Geo(); seed(429);
  for (let i = 0; i < 30; i++) sparks.sphere([(rnd() - 0.5) * 0.9 + rnd() * 0.35, 0.85 + rnd() * 1.15, 3.35 + (rnd() - 0.5) * 0.6], 0.016 + rnd() * 0.02, 6);
  addTo(it, sparks, { color: [1, 0.8, 0.4], em: lin("#ffcf6a", 3.2), noShadow: true });
  const kawali = new Geo(); kawali.cyl([0, 0.72, 3.35], 0.66, 0.2, "y", 28);
  kawali.box(-0.92, -0.62, 0.76, 0.84, 3.28, 3.42); kawali.box(0.62, 0.92, 0.76, 0.84, 3.28, 3.42);
  addTo(it, kawali, { color: hx("#2e2e34"), spec: 0.8, outline: 0.012 });
  beanDisc(it, 0, 0.83, 3.35, 0.55, "#5a3a22");
  const smoke = new Geo(); seed(425);
  for (let i = 0; i < 7; i++) smoke.ellip([(rnd() - 0.5) * 0.3 + i * 0.08, 1.12 + i * 0.19, 3.35 + (rnd() - 0.5) * 0.2], [0.06 + i * 0.016, 0.04 + i * 0.01, 0.055 + i * 0.013], 10);
  addTo(it, smoke, { color: [0.72, 0.74, 0.78], em: lin("#8a909a", 0.14), noShadow: true });
  const woodpile = new Geo();
  for (let i = 0; i < 5; i++) woodpile.cyl([1.62, 0.12 + Math.floor(i / 3) * 0.19, 3.15 + (i % 3) * 0.24], 0.085, 0.85, "x", 10);
  addTo(it, woodpile, { color: hx("#6a4630"), outline: 0.01 });
  const sack = new Geo(); sack.ellip([-1.65, 0.34, 3.4], [0.42, 0.36, 0.38], 14);
  addTo(it, sack, { color: hx("#b8a27a"), outline: 0.012 });
  beanDisc(it, -1.65, 0.68, 3.4, 0.3, "#5a3a22");
  SETS.roast = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)) };
  SETS.roast.env.shadowCenter = [0, 0, 3.4]; SETS.roast.env.shadowExtent = 10;
}
function buildCafe() { // sosyal cafe: table, cup, sign, window, lamp
  const it = []; seed(441);
  TX.cafeWall = wallpaperTex("#bb986c", "#a8845c", "#f0e0b8"); TX.cafeFloor = woodTex("#8a5c34", "#38200e", 10);
  room(it, TX.cafeWall, TX.cafeFloor, 6, 6, 3.4, null);
  TX.cafeSign = signTex([["KAPE ALAMID", 92, 0.42], ["PREMIUM", 54, 0.78]], "#2e1e14", "#e8c87a", 1024, 320);
  addTo(it, new Geo().box(-1.7, 1.7, 2.35, 3.25, 5.82, 5.96), { color: hx("#241812"), outline: 0.016 });
  addTo(it, picQuad(0, 2.8, 5.8, 3.2, 0.82), { tex: TX.cafeSign, color: [1, 1, 1], em: lin("#e8c87a", 0.22), mode: 2, toonLight: 0, noShadow: true });
  TX.cafeWin = ctex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#bcd8f0"); gr.addColorStop(1, "#e8f0dc"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#7a9a8a"; for (let i = 0; i < 6; i++) g.fillRect(i * 92 + 10, 240 - (i % 3) * 60, 66, 272 + (i % 3) * 60); }, false);
  addTo(it, picQuad(-1.42, 1.82, 5.96, 0.72, 1.05), { tex: capizTex(), color: [1, 1, 1], em: lin("#ffe9b8", 0.42), mode: 2, toonLight: 0, noShadow: true });
  addTo(it, picQuad(1.45, 2.82, 5.96, 0.6, 0.6), { tex: capizTex(), color: [1, 1, 1], em: lin("#ffe9b8", 0.35), mode: 2, toonLight: 0, noShadow: true });
  const beams = new Geo(); for (const bz of [1.2, 3.0, 4.8]) beams.box(-6, 6, 3.18, 3.4, bz - 0.14, bz + 0.14);
  addTo(it, beams, { color: hx("#5a3c20"), outline: 0.012 });
  TX.cafePic = ctex(512, 640, (g) => { g.fillStyle="#f4ecd8"; g.fillRect(0,0,512,640); g.fillStyle="#7ab0e8"; g.fillRect(36,36,440,300);
    g.fillStyle="#3e6a4c"; g.beginPath(); g.moveTo(36,336); g.lineTo(200,140); g.lineTo(330,336); g.fill();
    g.fillStyle="#2f6238"; g.beginPath(); g.moveTo(210,336); g.lineTo(360,180); g.lineTo(476,336); g.fill();
    g.fillStyle="#8a5c34"; g.fillRect(36,336,440,268); g.fillStyle="#c92a2a";
    seed(606); for (let i=0;i<40;i++){ g.beginPath(); g.arc(60+rnd()*390,370+rnd()*200,9,0,7); g.fill(); }
    g.strokeStyle="#5a3c20"; g.lineWidth=22; g.strokeRect(11,11,490,618); }, false);
  addTo(it, picQuad(-1.45, 2.85, 5.94, 0.52, 0.6), { tex: TX.cafePic, color:[1,1,1], mode:2, toonLight:0, noShadow:true });
  // counter with jars at back right (sari-sari style shelves)
  addTo(it, new Geo().box(1.28, 2.5, 0, 1.02, 5.15, 5.85, 1.1), { tex: woodTex("#7a5230","#33200e",6,true), color:[1,1,1], outline:0.014 });
  addTo(it, new Geo().box(1.22, 2.56, 1.02, 1.1, 5.08, 5.92), { color: hx("#5a3a22"), outline: 0.012 });
  const counterJars = new Geo(), counterLids = new Geo();
  for (let i=0;i<3;i++){ counterJars.cyl([1.5+i*0.4,1.32,5.5],0.14,0.44,"y",14); counterLids.cyl([1.5+i*0.4,1.57,5.5],0.15,0.07,"y",14); }
  addTo(it, counterJars, { color: hx("#8a5f36"), spec: 0.9, outline: 0.008 });
  addTo(it, counterLids, { color: hx("#b83a3a"), outline: 0.007 });
  const wf = new Geo(); wf.box(-2.24, -1.32, 2.37, 2.45, 5.88, 5.98); wf.box(-2.24, -1.32, 1.19, 1.27, 5.88, 5.98);
  wf.box(-2.24, -2.16, 1.27, 2.37, 5.9, 5.98); wf.box(-1.4, -1.32, 1.27, 2.37, 5.9, 5.98);
  addTo(it, wf, { color: hx("#4a3220"), outline: 0.012 });
  // table (foreground center) + cup + saucer + beans jar
  addTo(it, new Geo().box(-1.35, 1.35, 0.74, 0.8, 3.95, 5.0), { color: hx("#5a3a22"), outline: 0.012 });
  const tl = new Geo(); for (const x of [-1.2, 1.2]) for (const z of [4.1, 4.85]) tl.box(x - 0.05, x + 0.05, 0, 0.74, z - 0.05, z + 0.05);
  addTo(it, tl, { color: hx("#3e2814"), outline: 0.008 });
  const cup = new Geo(); cup.cyl([-0.45, 0.87, 4.35], 0.14, 0.14, "y", 18);
  addTo(it, cup, { color: hx("#f4f1ea"), outline: 0.008 });
  const cof = new Geo(); cof.cyl([-0.45, 0.945, 4.35], 0.12, 0.02, "y", 18);
  addTo(it, cof, { color: hx("#4a2c18"), spec: 1.2, noShadow: true });
  const jar = new Geo(); jar.cyl([0.75, 0.98, 4.5], 0.17, 0.36, "y", 16);
  addTo(it, jar, { color: hx("#6e4a2a"), spec: 0.9, outline: 0.008 });
  beanDisc(it, 0.75, 1.17, 4.5, 0.13, "#5a3a22");
  // chairs + hanging lamp
  for (const cx of [-0.85, 0.85]) {
    const ch = new Geo(); ch.box(cx - 0.3, cx + 0.3, 0.46, 0.52, 5.05, 5.55);
    for (const x of [cx - 0.24, cx + 0.24]) for (const z of [5.12, 5.48]) ch.box(x - 0.035, x + 0.035, 0, 0.46, z - 0.035, z + 0.035);
    ch.box(cx - 0.3, cx + 0.3, 0.95, 1.45, 5.47, 5.55);
    addTo(it, ch, { color: hx("#7a5636"), outline: 0.01 });
  }
  for (const lx of [-2.3, 2.3]) {
    const cord = new Geo(); cord.cyl([lx, 3.05, 3.1], 0.02, 0.7, "y", 6); addTo(it, cord, { color: [0.1, 0.1, 0.1] });
    const shade = new Geo(); shade.cone([lx, 2.42, 3.1], 0.42, 0.1, 0.34, 20); addTo(it, shade, { color: hx("#2f6a5a"), spec: 0.9, outline: 0.012 });
    const bulb = new Geo(); bulb.sphere([lx, 2.4, 3.1], 0.11, 14); addTo(it, bulb, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 2.8), noShadow: true });
    const glow = new Geo(); glow.sphere([lx, 2.4, 3.1], 0.3, 14); addTo(it, glow, { color: [1, 0.85, 0.6], em: lin("#ffcf8a", 0.35), noShadow: true });
  }
  // shelf with cups + jars, menu board, plant, rug, steam over table cup
  addTo(it, new Geo().box(-2.2, -1.35, 1.02, 1.1, 5.62, 5.92), { color: hx("#5a3a22"), outline: 0.012 });
  const shelfItems = new Geo();
  for (let i = 0; i < 3; i++) shelfItems.cyl([-2.02 + i * 0.32, 1.2, 5.77], 0.09, 0.2, "y", 14);
  addTo(it, shelfItems, { color: hx("#f4f1ea"), outline: 0.008 });
  const shelfJars = new Geo();
  for (let i = 0; i < 3; i++) shelfJars.cyl([-2.02 + i * 0.34, 0.62, 5.55], 0.12, 0.3, "y", 14);
  addTo(it, shelfJars, { color: hx("#6e4a2a"), spec: 0.9, outline: 0.008 });
  addTo(it, new Geo().box(-2.2, -1.35, 0.44, 0.5, 5.35, 5.75), { color: hx("#5a3a22"), outline: 0.012 });
  TX.menuBoard = signTex([["MENU", 72, 0.24], ["ALAMID  \u20B1\u20B1\u20B1", 58, 0.55], ["BARAKO  \u20B1", 58, 0.84]], "#26302a", "#f2e6c8", 768, 512);
  addTo(it, new Geo().box(1.02, 1.9, 1.66, 2.36, 5.86, 5.96), { color: hx("#3e2814"), outline: 0.014 });
  addTo(it, picQuad(1.46, 2.01, 5.84, 0.8, 0.62), { tex: TX.menuBoard, color: [1, 1, 1], mode: 2, toonLight: 0, noShadow: true });
  const pot = new Geo(); pot.cyl([2.85, 0.28, 4.9], 0.34, 0.56, "y", 16); addTo(it, pot, { color: hx("#a85a3a"), outline: 0.012 });
  const plant = new Geo(), plantHi = new Geo();
  for (const [dx, dy, r] of [[0, 0.95, 0.42], [-0.3, 0.78, 0.3], [0.3, 0.8, 0.32], [0, 1.22, 0.3]]) plant.ellip([2.85 + dx, dy, 4.9], [r, r * 0.8, r * 0.85], 12);
  plantHi.ellip([2.7, 1.12, 4.62], [0.24, 0.16, 0.18], 10);
  addTo(it, plant, { color: hx("#2f6238"), outline: 0.01 });
  addTo(it, plantHi, { color: hx("#478a4e"), outline: 0.008 });
  addTo(it, new Geo().box(-1.9, 1.9, 0.012, 0.03, 3.55, 5.55, 1.15), { tex: banigTex(), color: [1, 1, 1], outline: 0.006 });
  const pastry = new Geo(); pastry.cyl([0.15, 0.84, 4.7], 0.24, 0.05, "y", 20); addTo(it, pastry, { color: hx("#f4f1ea"), outline: 0.008 });
  const cake = new Geo(); cake.cyl([0.15, 0.93, 4.7], 0.17, 0.13, "y", 20); addTo(it, cake, { color: hx("#e8b8c8"), outline: 0.008 });
  const cherryTop = new Geo(); cherryTop.sphere([0.15, 1.03, 4.7], 0.045, 10); addTo(it, cherryTop, { color: hx("#c92a2a"), spec: 1, outline: 0.004 });
  SETS.cafe = { items: it, env: envInterior("#ffd9a8", [-0.3, 0.8, 0.5], "#7a5a3e", 1.18) };
  SETS.cafe.env.shadowCenter = [0, 0.8, 3.2]; SETS.cafe.env.shadowExtent = 7;
}
function buildCage() { // hawla: big readable cage, bowl of cherries inside, bare yard
  const it = []; seed(451);
  TX.cageG = dirtTex("#7d6c4c", 431);
  addTo(it, new Geo().box(-20, 20, -0.06, -0.02, -8, 30, 5), { tex: TX.cageG, color: [1, 1, 1] });
  const bars = new Geo();
  const x0 = -1.75, x1 = 0.75, zF = 2.5, zB = 4.1, hTop = 1.78;
  for (let x = x0; x <= x1 + 0.01; x += 0.25) { bars.box(x - 0.022, x + 0.022, 0, hTop, zF - 0.022, zF + 0.022); bars.box(x - 0.022, x + 0.022, 0, hTop, zB - 0.022, zB + 0.022); }
  for (let z = zF; z <= zB + 0.01; z += 0.27) { bars.box(x0 - 0.022, x0 + 0.022, 0, hTop, z - 0.022, z + 0.022); bars.box(x1 - 0.022, x1 + 0.022, 0, hTop, z - 0.022, z + 0.022); }
  for (const y of [0.06, 0.92, hTop - 0.05]) {
    bars.box(x0 - 0.04, x1 + 0.04, y, y + 0.06, zF - 0.03, zF + 0.03); bars.box(x0 - 0.04, x1 + 0.04, y, y + 0.06, zB - 0.03, zB + 0.03);
    bars.box(x0 - 0.03, x0 + 0.03, y, y + 0.06, zF, zB); bars.box(x1 - 0.03, x1 + 0.03, y, y + 0.06, zF, zB);
  }
  for (let x = x0; x <= x1 + 0.01; x += 0.31) bars.box(x - 0.02, x + 0.02, hTop, hTop + 0.04, zF, zB); // roof bars
  // door outline + padlock on front
  bars.box(-0.15, 0.55, 0.1, 0.16, zF - 0.05, zF - 0.01); bars.box(-0.15, 0.55, 1.28, 1.34, zF - 0.05, zF - 0.01);
  bars.box(-0.15, -0.09, 0.1, 1.34, zF - 0.05, zF - 0.01); bars.box(0.49, 0.55, 0.1, 1.34, zF - 0.05, zF - 0.01);
  addTo(it, bars, { color: hx("#565a63"), spec: 1.1, rough: 0.3, outline: 0.006 });
  const lock = new Geo(); lock.box(0.42, 0.6, 0.78, 1.0, zF - 0.12, zF - 0.04);
  addTo(it, lock, { color: hx("#c8a040"), spec: 1.1, outline: 0.008 });
  const floor = new Geo(); floor.box(x0, x1, 0.005, 0.045, zF, zB, 1.2);
  addTo(it, floor, { tex: woodTex("#8a683e", "#3d2812", 6), color: [1, 1, 1], outline: 0.008 });
  const bowl = new Geo(); bowl.cyl([0.35, 0.13, 3.5], 0.3, 0.17, "y", 18);
  addTo(it, bowl, { color: hx("#a83a3a"), outline: 0.01 });
  const cher = new Geo(); seed(452);
  for (let i = 0; i < 12; i++) cher.sphere([0.35 + (rnd() - 0.5) * 0.4, 0.24 + rnd() * 0.07, 3.5 + (rnd() - 0.5) * 0.4], 0.06, 8);
  addTo(it, cher, { color: hx("#c92a2a"), outline: 0.004 });
  droppings(it, -1.15, 3.75, 0.75);
  // bare fence + one coffee bush far behind (walang gubat)
  const straw = new Geo(); seed(432);
  for (let i = 0; i < 46; i++) straw.box(-1.55 + rnd() * 2.1, -1.2 + rnd() * 2.1, 0.05, 0.075, 2.7 + rnd() * 1.2, 2.76 + rnd() * 1.2);
  addTo(it, straw, { color: hx("#d8c078"), outline: 0.003 });
  const waterBowl = new Geo(); waterBowl.cyl([-1.3, 0.11, 2.95], 0.24, 0.14, "y", 18);
  addTo(it, waterBowl, { color: hx("#3a7ca8"), spec: 0.8, outline: 0.01 });
  const waterTop = new Geo(); waterTop.cyl([-1.3, 0.185, 2.95], 0.2, 0.02, "y", 18);
  addTo(it, waterTop, { color: hx("#9fd0e8"), spec: 1.5, rough: 0.1, noShadow: true });
  grassTufts(it, 433, 70, -6.5, 6.5, 0.4, 8, "#6a8a4a", 0);
  const leaf = new Geo(), cherry = new Geo(), trunk = new Geo(), leafHi = new Geo(), cherryHi = new Geo();
  coffeeBush(leaf, cherry, trunk, -5.2, 9.8, 1.5, leafHi, cherryHi);
  coffeeBush(leaf, cherry, trunk, 5.6, 10.5, 1.6, leafHi, cherryHi);
  addTo(it, trunk, { color: hx("#5a4030"), outline: 0.01 });
  addTo(it, leaf, { color: hx("#2f6238"), outline: 0.012 });
  addTo(it, leafHi, { color: hx("#478a4e"), outline: 0.008 });
  addTo(it, cherry, { color: hx("#c92a2a"), spec: 0.9, outline: 0.004 });
  addTo(it, cherryHi, { color: [1, 0.92, 0.88], em: lin("#fff2e0", 0.7), noShadow: true });
  palmTree(it, -4.0, 11, 1.1, false); palmTree(it, 4.2, 12, 1.2, false);
  bananaPlant(it, 3.6, 7.8, 0.9);
  kuboHouse(it, -4.5, 13.5, 1.1);
  chicken(it, 2.45, 4.4, 0.75, -1);
  clouds(it, 434, 6, 11, 38, "#ffffff", 0.5);
  const fence = new Geo();
  for (let x = -7; x <= 7; x += 0.55) fence.cyl([x, 0.75, 8.6], 0.09, 1.5, "y", 8);
  fence.box(-7.2, 7.2, 1.15, 1.25, 8.48, 8.56);
  addTo(it, fence, { color: hx("#a8905c"), outline: 0.008 });
  SETS.cage = { items: it, env: richSky(envOutdoor("#ffe4c0", 0.96)) };
  SETS.cage.env.shadowCenter = [0, 0, 3.4]; SETS.cage.env.shadowExtent = 10;
}
function buildMarket() { // stall with sacks of beans + price sign
  const it = []; seed(461); yardBase(it);
  addTo(it, new Geo().box(-2.0, 2.0, 0.72, 0.8, 3.3, 4.5), { color: hx("#7a5a36"), outline: 0.012 });
  const tl = new Geo(); for (const x of [-1.85, 1.85]) for (const z of [3.45, 4.35]) tl.box(x - 0.05, x + 0.05, 0, 0.72, z - 0.05, z + 0.05);
  addTo(it, tl, { color: hx("#5a4028"), outline: 0.008 });
  for (const [x, z] of [[-1.3, 3.9], [-0.35, 4.05], [0.65, 3.9], [1.45, 4.05]]) {
    const sack = new Geo(); sack.ellip([x, 1.06, z], [0.4, 0.34, 0.36], 12);
    addTo(it, sack, { color: hx("#b8a27a"), outline: 0.012 });
    beanDisc(it, x, 1.38, z, 0.28, "#5a3a22");
  }
  TX.priceSign = signTex([["KAPE ALAMID", 84, 0.36], ["\u20B1 / KILO", 84, 0.76]], "#f4ecd8", "#7a2e1e", 1024, 384);
  addTo(it, new Geo().box(-1.5, 1.5, 2.15, 3.15, 4.62, 4.74), { color: hx("#5a4028"), outline: 0.014 });
  addTo(it, picQuad(0, 2.65, 4.6, 2.85, 0.92), { tex: TX.priceSign, color: [1, 1, 1], mode: 2, toonLight: 0, noShadow: true });
  const posts = new Geo(); posts.box(-1.55, -1.45, 0, 2.2, 4.62, 4.72); posts.box(1.45, 1.55, 0, 2.2, 4.62, 4.72);
  posts.box(-2.15, -2.05, 0, 3.05, 3.15, 3.25); posts.box(2.05, 2.15, 0, 3.05, 3.15, 3.25);
  addTo(it, posts, { color: hx("#5a4028"), outline: 0.01 });
  TX.awning = ctex(512, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4ecd8" : "#b83a3a"; g.fillRect(i * 64, 0, 64, 256); } seed(435); speckle(g, 512, 256, 1800, 0.08); });
  const awn = new Geo(); awn.quad([2.35, 3.02, 2.95], [-2.35, 3.02, 2.95], [-2.35, 3.62, 4.85], [2.35, 3.62, 4.85], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  addTo(it, awn, { tex: TX.awning, color: [1, 1, 1], outline: 0.012 });
  const crates = new Geo();
  for (const [cx, cy, cz] of [[-2.35, 0.3, 3.7], [-2.35, 0.9, 3.75], [2.4, 0.3, 3.9]]) crates.box(cx - 0.42, cx + 0.42, cy - 0.3, cy + 0.3, cz - 0.36, cz + 0.36);
  addTo(it, crates, { tex: woodTex("#9a7a4e", "#4a3018", 4), color: [1, 1, 1], outline: 0.012 });
  const hang = new Geo(), hangLeaf = new Geo(); seed(436);
  for (const hx3 of [-1.7, -0.6, 0.6, 1.7]) {
    for (let i = 0; i < 7; i++) hang.sphere([hx3 + (rnd() - 0.5) * 0.22, 2.82 - rnd() * 0.26, 3.05], 0.055, 9);
    hangLeaf.ellip([hx3, 2.92, 3.05], [0.2, 0.07, 0.1], 10);
  }
  addTo(it, hang, { color: hx("#c92a2a"), spec: 0.9, outline: 0.004 });
  addTo(it, hangLeaf, { color: hx("#3f7a44"), outline: 0.006 });
  // palengke side stalls + readable price signs
  for (const sx of [-1, 1]) {
    addTo(it, new Geo().box(sx*2.62-0.85, sx*2.62+0.85, 0.68, 0.76, 3.9, 5.1), { color: hx("#7a5a36"), outline: 0.012 });
    const sl = new Geo(); for (const dx of [-0.8,0.8]) for (const dz of [4.05,4.95]) sl.box(sx*2.62+dx-0.05,sx*2.62+dx+0.05,0,0.68,dz-0.05,dz+0.05);
    addTo(it, sl, { color: hx("#5a4028"), outline: 0.008 });
    const awn2 = new Geo(); awn2.quad([sx*2.62+1.1,2.42,3.7],[sx*2.62-1.1,2.42,3.7],[sx*2.62-1.1,2.95,5.35],[sx*2.62+1.1,2.95,5.35],[[0,0],[1,0],[1,1],[0,1]]);
    addTo(it, awn2, { tex: ctex(512,256,(g)=>{ for(let i=0;i<8;i++){ g.fillStyle=i%2?"#f4ecd8":(sx<0?"#2a7a6a":"#2a5a9a"); g.fillRect(i*64,0,64,256);} seed(607); speckle(g,512,256,1500,0.08); }), color:[1,1,1], outline:0.012 });
    const goods = new Geo(), goods2 = new Geo(); seed(sx<0?608:609);
    for (let i=0;i<16;i++) goods.sphere([sx*2.62+(rnd()-0.5)*1.35,0.88+rnd()*0.12,4.5+(rnd()-0.5)*0.8],0.11,10);
    for (let i=0;i<10;i++) goods2.ellip([sx*2.62+(rnd()-0.5)*1.3,0.86,4.15+(rnd()-0.5)*0.4],[0.16,0.09,0.1],10);
    addTo(it, goods, { color: hx(sx<0?"#e8872a":"#c92a2a"), spec:0.7, outline:0.006 });
    addTo(it, goods2, { color: hx(sx<0?"#57a04c":"#f2c94c"), outline:0.006 });
  }
  TX.signSari = signTex([["KAPE AT BUNGA",64,0.38],["SARIWA ARAW-ARAW",52,0.74]],"#f4ecd8","#7a2e1e",1024,320);
  addTo(it, picQuad(-1.18, 1.62, 3.22, 0.95, 0.34), { tex: TX.signSari, color:[1,1,1], mode:2, toonLight:0, noShadow:true });
  TX.signPresyo = signTex([["PRESYO",72,0.36],["KADA KILO",60,0.74]],"#26302a","#f2e6c8",768,384);
  addTo(it, picQuad(1.22, 1.66, 3.22, 0.72, 0.4), { tex: TX.signPresyo, color:[1,1,1], mode:2, toonLight:0, noShadow:true });
  bunting(it, -4.6, 4.6, 4.15, 6.4, 0.6, 18); bunting(it, -2.2, 2.2, 3.42, 2.92, 0.3, 14);
  SETS.market = { items: it, env: richSky(envOutdoor("#fff0dc", 0.99)) };
  SETS.market.env.shadowCenter = [0, 0, 3.6]; SETS.market.env.shadowExtent = 10;
}
function buildMt() { // Mt. Matutum: big mountain, coffee bushes, free forest
  const it = []; seed(471);
  TX.mtG = grassTex("#57784e", "#7eb864", 437);
  addTo(it, new Geo().box(-24, 24, -0.06, -0.02, -8, 42, 5), { tex: TX.mtG, color: [0.95, 1, 0.95] });
  const mt = new Geo(); mt.cone([0, -0.1, 30], 13, 0.4, 11.5, 18);
  addTo(it, mt, { color: hx("#3e6a4c"), outline: 0.02 });
  const cap = new Geo(); cap.cone([0, 8.6, 30], 3.4, 0.4, 2.8, 18);
  addTo(it, cap, { color: hx("#5d8a5e"), outline: 0.016 });
  const ridge = new Geo(); ridge.cone([-13, -0.1, 34], 10, 0.4, 7.5, 16); ridge.cone([13.5, -0.1, 36], 11, 0.4, 8.5, 16);
  addTo(it, ridge, { color: hx("#4c7a58"), outline: 0.018 });
  const pines = new Geo(), pineTrunk = new Geo(); seed(438);
  for (let i = 0; i < 26; i++) {
    const x = (rnd() - 0.5) * 17, z = 9 + rnd() * 9, s = 0.8 + rnd() * 0.9;
    if (Math.abs(x) < 2.4) continue;
    pineTrunk.cyl([x, 0.5 * s, z], 0.09 * s, s, "y", 8);
    pines.cone([x, 0.8 * s, z], 0.62 * s, 0.08 * s, 1.7 * s, 12);
    pines.cone([x, 1.7 * s, z], 0.44 * s, 0.05 * s, 1.3 * s, 12);
  }
  addTo(it, pineTrunk, { color: hx("#4e3a2c"), outline: 0.01 });
  addTo(it, pines, { color: hx("#26543a"), outline: 0.012 });
  const leaf = new Geo(), cherry = new Geo(), trunk = new Geo(), leafHi = new Geo(), cherryHi = new Geo();
  for (const [x, z, s] of [[-4.4, 5, 1.2], [4.6, 5.5, 1.25], [-3, 8.5, 1.4], [3.2, 9.5, 1.45], [-6, 11, 1.6], [6.2, 12, 1.65], [-2.7, 3.2, 0.85], [3.0, 2.7, 0.8]])
    coffeeBush(leaf, cherry, trunk, x, z, s, leafHi, cherryHi);
  addTo(it, trunk, { color: hx("#5a4030"), outline: 0.01 });
  addTo(it, leaf, { color: hx("#2f6238"), outline: 0.012 });
  addTo(it, leafHi, { color: hx("#478a4e"), outline: 0.008 });
  addTo(it, cherry, { color: hx("#c92a2a"), spec: 0.9, rough: 0.25, outline: 0.004 });
  addTo(it, cherryHi, { color: [1, 0.92, 0.88], em: lin("#fff2e0", 0.7), noShadow: true });
  grassTufts(it, 439, 100, -7.5, 7.5, 0.2, 12);
  flowers(it, 440, 52, -6.5, 6.5, 0.4, 11);
  clouds(it, 441, 8, 11.5, 40, "#ffffff", 0.6);
  palmTree(it, -4.0, 11, 1.1, false); palmTree(it, 4.2, 12, 1.2, false);
  bananaPlant(it, -3.3, 7.2, 0.95);
  kuboHouse(it, 4.5, 13.5, 1.08);
  TX.mtSign = signTex([["MT. MATUTUM",76,0.4],["BAWAL IKULONG ANG MUSANG",44,0.76]],"#f4ecd8","#2f5c3a",1024,384);
  const mtPosts = new Geo(); mtPosts.box(-0.65,-0.55,0,2.0,6.4,6.5); mtPosts.box(1.25,1.35,0,2.0,6.4,6.5);
  addTo(it, mtPosts, { color: hx("#5a4028"), outline: 0.01 });
  addTo(it, new Geo().box(-0.75,1.45,1.95,2.85,6.42,6.54), { color: hx("#5a4028"), outline: 0.012 });
  addTo(it, picQuad(0.35, 2.4, 6.4, 2.08, 0.82), { tex: TX.mtSign, color:[1,1,1], mode:2, toonLight:0, noShadow:true });
  fgLeaves(it);
  droppings(it, 1.6, 4.6, 0.85);
  const halo = new Geo(); halo.sphere([8.5, 10, 39.5], 3.0, 22);
  addTo(it, halo, { color: [1, 0.88, 0.6], em: lin("#ffdf9a", 0.8), noShadow: true });
  const sun = new Geo(); sun.sphere([8.5, 10, 38], 1.8, 28);
  addTo(it, sun, { color: [1, 0.9, 0.6], em: lin("#ffd76a", 2.2), noShadow: true });
  SETS.mt = { items: it, env: richSky(envOutdoor("#fff0dc", 1.0)) };
  SETS.mt.env.shadowCenter = [0, 0, 4]; SETS.mt.env.shadowExtent = 15;
}

// ===== Daniel 2026-12-19: true-to-type vehicles + animated elements =====
// Vehicles are reusable: vehicleJeep(it,cx,cz,s) etc. Front faces -x (screen
// right, since +x is screen left). Detailed/readable at phone size: correct
// silhouette, windows, wheels+hubcaps, lights, chrome, readable signage.
// Animated elements: set.dyn entries rendered per-frame in frame.js moving():
// {kind:"fire"|"smoke"|"clouds"|"water", x,y,z,s} — apoy flickers, usok rises,
// ulap drifts, tubig ripples. Opt-in per set; old episodes unchanged.
function vBox(it, cx, cz, s, x0, x1, y0, y1, z0, z1, col, extra = {}) {
  const g = new Geo(); g.box(cx + Math.min(x0, x1) * s, cx + Math.max(x0, x1) * s, y0 * s, y1 * s, cz + Math.min(z0, z1) * s, cz + Math.max(z0, z1) * s);
  addTo(it, g, { color: hx(col), outline: 0.012, ...extra });
}
function vCyl(it, cx, cz, s, dx, y, dz, r, h, axis, col, extra = {}) {
  const g = new Geo(); g.cyl([cx + dx * s, y * s, cz + dz * s], r * s, h * s, axis, 22);
  addTo(it, g, { color: hx(col), outline: 0.01, ...extra });
}
function vEll(it, cx, cz, s, dx, y, dz, rx, ry, rz, col, extra = {}) {
  const g = new Geo(); g.ellip([cx + dx * s, y * s, cz + dz * s], [rx * s, ry * s, rz * s], 16);
  addTo(it, g, { color: hx(col), outline: 0.01, ...extra });
}
let _tubeMesh = null;
function vTube(it, cx, cz, s, a, b, r, col) { // tube between [dx,y,dz] points (bike/motor frames, bangka poles)
  if (!_tubeMesh) { const g = new Geo(); g.cyl([0, 0, 0], 1, 1, "y", 12); _tubeMesh = mesh(g); }
  const A = [cx + a[0] * s, a[1] * s, cz + a[2] * s], B = [cx + b[0] * s, b[1] * s, cz + b[2] * s];
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz) || 0.01;
  const rz = Math.atan2(-dx, dy), rx = Math.atan2(dz, Math.hypot(dx, dy));
  it.push({ mesh: _tubeMesh, model: M4.trs([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], 0, [r * s, len, r * s], rx, rz), mat: { color: hx(col), outline: 0.008 } });
}
function vWheel(it, cx, cz, s, dx, r, dz = -0.58) {
  vCyl(it, cx, cz, s, dx, r, dz, r, 0.2, "z", "#1c1c22");
  vCyl(it, cx, cz, s, dx, r, dz - 0.1, r * 0.55, 0.05, "z", "#c8ccd4", { spec: 0.9 });
  vCyl(it, cx, cz, s, dx, r, dz - 0.13, r * 0.2, 0.05, "z", "#8a8f9a", { spec: 0.9 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; vEll(it, cx, cz, s, dx + Math.cos(a) * r * 0.36, r + Math.sin(a) * r * 0.36, dz - 0.14, r * 0.1, r * 0.1, 0.03, "#5a5e68"); }
}
function vSign(it, cx, cz, s, dx, y, dz, w, h, lines, bg, fg) {
  const tex = signTex(lines, bg, fg, 1024, Math.round(1024 * h / w));
  addTo(it, picQuad(cx + dx * s, y * s, cz + dz * s, w * s, h * s), { tex, color: [1, 1, 1], mode: 2, toonLight: 0, noShadow: true });
}
function vehicleJeep(it, cx, cz, s = 0.82) { // Philippine jeepney: long body, open windows, hood, chrome grille
  // passenger cabin (rear, +x) and hood (front, -x)
  vBox(it, cx, cz, s, -1.05, 2.55, 0.42, 1.02, -0.56, 0.56, "#c8322c");           // lower body red
  vBox(it, cx, cz, s, -1.05, 2.55, 0.78, 1.02, -0.58, -0.54, "#2a6ac8");          // blue side stripe
  vBox(it, cx, cz, s, -1.05, 2.55, 0.5, 0.68, -0.58, -0.54, "#f2a81e");           // gold stripe
  vBox(it, cx, cz, s, -0.95, 2.5, 1.02, 1.78, -0.52, 0.52, "#20303e");           // open-window band (dark interior)
  for (let i = 0; i < 7; i++) vBox(it, cx, cz, s, -0.9 + i * 0.56, -0.78 + i * 0.56, 1.02, 1.8, -0.57, -0.5, "#e8e2d4"); // window pillars
  for (let i = 0; i < 5; i++) vEll(it, cx, cz, s, -0.35 + i * 0.58, 1.32, -0.34, 0.17, 0.2, 0.14, ["#c98a5e", "#a86a42", "#e0aa7a", "#8a5a38", "#d89a6a"][i]); // passenger heads
  vBox(it, cx, cz, s, -1.15, 2.65, 1.8, 1.98, -0.62, 0.62, "#e8e2d4");           // roof
  vBox(it, cx, cz, s, -1.15, 2.65, 1.92, 1.98, -0.64, -0.58, "#c8322c");         // roof trim
  vSign(it, cx, cz, s, -0.55, 2.18, -0.3, 1.9, 0.34, [["CUBAO - QUIAPO", 100, 0.52]], "#f4ecd8", "#b8322c"); // route sign
  vBox(it, cx, cz, s, -1.45, -1.38, 1.95, 2.38, -0.2, -0.1, "#8a8f9a");        // sign posts
  vBox(it, cx, cz, s, 0.35, 0.42, 1.95, 2.38, -0.2, -0.1, "#8a8f9a");
  vSign(it, cx, cz, s, 0.62, 0.88, -0.6, 1.55, 0.3, [["SAN ISIDRO", 125, 0.52]], "#f2a81e", "#7a1e1e"); // side name
  // hood + front
  vBox(it, cx, cz, s, -2.55, -1.05, 0.45, 1.08, -0.5, 0.5, "#c8322c");
  vBox(it, cx, cz, s, -2.55, -1.05, 1.08, 1.16, -0.52, 0.52, "#e8e2d4");
  vBox(it, cx, cz, s, -2.62, -2.52, 0.42, 1.1, -0.5, 0.5, "#c8ccd4", { spec: 0.9 }); // chrome grille face
  for (let i = 0; i < 6; i++) vBox(it, cx, cz, s, -2.66, -2.62, 0.5, 1.04, -0.42 + i * 0.15, -0.36 + i * 0.15, "#6a6e78", { spec: 0.8 });
  vCyl(it, cx, cz, s, -2.6, 0.92, -0.38, 0.15, 0.1, "x", "#fff2c8", { em: lin("#ffe9a8", 0.9) }); // headlights
  vCyl(it, cx, cz, s, -2.6, 0.92, 0.38, 0.15, 0.1, "x", "#fff2c8", { em: lin("#ffe9a8", 0.9) });
  vBox(it, cx, cz, s, -2.72, -2.58, 0.3, 0.44, -0.58, 0.58, "#c8ccd4", { spec: 0.9 }); // bumper
  vBox(it, cx, cz, s, -1.2, -1.02, 1.16, 1.8, -0.52, 0.52, "#9fc4dc", { spec: 0.7 });  // windshield
  vBox(it, cx, cz, s, -1.28, -1.18, 1.42, 1.66, -0.72, -0.6, "#2a2e36");              // side mirror
  vBox(it, cx, cz, s, 2.5, 2.62, 0.42, 1.78, -0.5, 0.5, "#20303e");                    // rear open entrance
  vBox(it, cx, cz, s, 2.55, 2.85, 0.28, 0.4, -0.45, 0.45, "#8a8f9a");                 // rear step
  vWheel(it, cx, cz, s, -1.85, 0.42); vWheel(it, cx, cz, s, 1.75, 0.42);
  vBox(it, cx, cz, s, -2.35, -1.35, 0.78, 0.9, -0.62, -0.5, "#8a2020");                // fenders
  vBox(it, cx, cz, s, 1.25, 2.25, 0.78, 0.9, -0.62, -0.5, "#8a2020");
}
function vehicleTricycle(it, cx, cz, s = 0.95) { // motorcycle + sidecar, TODA sign
  // motorcycle (front -x)
  vWheel(it, cx, cz, s, -1.25, 0.34, 0.18); vWheel(it, cx, cz, s, 0.75, 0.34, 0.18);
  vTube(it, cx, cz, s, [-1.25, 0.34, 0.18], [-0.95, 1.05, 0.18], 0.045, "#3a3e46");   // fork
  vTube(it, cx, cz, s, [-0.95, 1.05, 0.02], [-0.88, 1.12, 0.36], 0.04, "#2a2e36");    // handlebar
  vCyl(it, cx, cz, s, -1.08, 0.92, 0.18, 0.11, 0.09, "x", "#fff2c8", { em: lin("#ffe9a8", 0.8) }); // headlight
  vEll(it, cx, cz, s, -0.45, 0.88, 0.18, 0.42, 0.2, 0.2, "#2a6ac8");                  // fuel tank
  vBox(it, cx, cz, s, -0.05, 0.72, 0.88, 1.0, 0.02, 0.34, "#2a2e36");                 // seat
  vBox(it, cx, cz, s, -0.35, 0.35, 0.38, 0.72, 0.02, 0.34, "#5a5e68", { spec: 0.6 }); // engine
  vTube(it, cx, cz, s, [0.1, 0.42, 0.3], [0.95, 0.5, 0.3], 0.055, "#c8ccd4");          // exhaust
  vBox(it, cx, cz, s, -1.55, -0.95, 0.62, 0.72, 0.06, 0.3, "#2a6ac8");                // front fender
  // sidecar (camera side, -z): cabin with roof, windshield, open window
  vBox(it, cx, cz, s, -0.85, 0.95, 0.32, 0.95, -0.95, -0.18, "#e87a2a");
  vBox(it, cx, cz, s, -0.85, 0.95, 0.62, 0.8, -0.97, -0.93, "#2a6ac8");
  vBox(it, cx, cz, s, -0.7, 0.85, 0.95, 1.5, -0.9, -0.24, "#20303e");                 // window band
  for (const px of [-0.7, 0.05, 0.78]) vBox(it, cx, cz, s, px, px + 0.1, 0.95, 1.52, -0.93, -0.86, "#e8e2d4");
  vEll(it, cx, cz, s, 0.38, 1.18, -0.55, 0.17, 0.2, 0.15, "#c98a5e");                  // passenger head
  vBox(it, cx, cz, s, -0.95, -0.82, 0.95, 1.52, -0.92, -0.22, "#9fc4dc", { spec: 0.7 }); // windshield
  vBox(it, cx, cz, s, -0.95, 1.05, 1.52, 1.66, -1.0, -0.14, "#c8322c");               // roof
  vSign(it, cx, cz, s, -0.18, 0.5, -0.98, 0.95, 0.3, [["TODA 07", 150, 0.52]], "#f4ecd8", "#1e4a2e");
  vWheel(it, cx, cz, s, 0.55, 0.3, -0.92);
  vTube(it, cx, cz, s, [-0.2, 0.45, 0.1], [-0.2, 0.45, -0.5], 0.04, "#3a3e46");       // sidecar struts
  vTube(it, cx, cz, s, [0.6, 0.45, 0.1], [0.6, 0.45, -0.5], 0.04, "#3a3e46");
}
function vehicleBangka(it, cx, cz, s = 0.9) { // outrigger boat on water (y=0 waterline)
  const hull = new Geo(); // tapered hull, bow at -x
  hull.hexa([[cx - 2.5 * s, 0.55 * s, cz], [cx - 2.5 * s, 0.55 * s, cz], [cx + 2.3 * s, 0.5 * s, cz - 0.42 * s], [cx + 2.3 * s, 0.5 * s, cz + 0.42 * s],
             [cx - 2.1 * s, 0.95 * s, cz - 0.3 * s], [cx - 2.1 * s, 0.95 * s, cz + 0.3 * s], [cx + 2.3 * s, 0.95 * s, cz - 0.48 * s], [cx + 2.3 * s, 0.95 * s, cz + 0.48 * s]]);
  addTo(it, hull, { color: hx("#3598d8"), outline: 0.014 });
  vBox(it, cx, cz, s, -2.15, 2.32, 0.88, 1.0, -0.5, -0.42, "#f2a81e");                 // gunwale stripe
  vBox(it, cx, cz, s, -2.05, 2.3, 0.48, 0.88, -0.5, -0.43, "#2a8ac8");                 // blue hull side
  vEll(it, cx, cz, s, -2.35, 0.72, 0, 0.55, 0.24, 0.3, "#2a8ac8");                     // pointed bow
  vBox(it, cx, cz, s, -1.9, 2.25, 0.72, 0.9, -0.44, 0.44, "#8a5c34");                  // deck
  for (const px of [-1.2, -0.2, 0.8]) vBox(it, cx, cz, s, px, px + 0.55, 0.9, 1.0, -0.4, 0.4, "#a8743e"); // bench planks
  vSign(it, cx, cz, s, 0.05, 0.68, -0.52, 1.5, 0.28, [["SAN ISIDRO", 130, 0.52]], "#f4ecd8", "#1e4a7a");
  // outriggers: bamboo poles + floats both sides
  for (const sz of [-1, 1]) {
    vCyl(it, cx, cz, s, 0, 0.18, sz * 1.35, 0.13, 3.6, "x", "#7a5c3e");
    vEll(it, cx, cz, s, -1.85, 0.18, sz * 1.35, 0.35, 0.13, 0.13, "#7a5c3e");
    vEll(it, cx, cz, s, 1.85, 0.18, sz * 1.35, 0.35, 0.13, 0.13, "#7a5c3e");
    for (const px of [-1.1, 0.9]) vTube(it, cx, cz, s, [px, 0.95, sz * 0.4], [px, 0.3, sz * 1.35], 0.045, "#b89a5e");
  }
  // canopy + posts, motor at stern
  for (const px of [-0.7, 1.15]) for (const pz of [-0.42, 0.42]) vTube(it, cx, cz, s, [px, 0.95, pz], [px, 1.95, pz], 0.04, "#8a5c34");
  vBox(it, cx, cz, s, -0.95, 1.4, 1.95, 2.08, -0.62, 0.62, "#e8dcc0");
  vBox(it, cx, cz, s, -0.95, 1.4, 2.08, 2.14, -0.64, -0.56, "#c8322c");
  vBox(it, cx, cz, s, 2.32, 2.62, 0.75, 1.25, -0.2, 0.2, "#2a2e36");                   // outboard motor
  vTube(it, cx, cz, s, [2.45, 0.8, 0], [2.55, 0.05, 0], 0.05, "#5a5e68");
  vEll(it, cx, cz, s, -1.55, 1.12, 0, 0.3, 0.18, 0.3, "#e87a2a");                      // life ring-ish buoy
}
function vehicleBus(it, cx, cz, s = 0.78) {
  vBox(it, cx, cz, s, -2.9, 2.9, 0.4, 2.35, -0.62, 0.62, "#e8e2d4");
  vBox(it, cx, cz, s, -2.9, 2.9, 0.4, 0.95, -0.64, -0.6, "#2a6ac8");
  vBox(it, cx, cz, s, -2.9, 2.9, 0.95, 1.1, -0.64, -0.6, "#f2a81e");
  for (let i = 0; i < 7; i++) vBox(it, cx, cz, s, -1.9 + i * 0.68, -1.38 + i * 0.68, 1.45, 2.05, -0.64, -0.58, "#9fc4dc", { spec: 0.6 }); // windows
  vBox(it, cx, cz, s, -2.88, -2.3, 1.35, 2.1, -0.64, -0.58, "#9fc4dc", { spec: 0.6 }); // windshield side
  vBox(it, cx, cz, s, -2.25, -1.75, 0.45, 2.05, -0.65, -0.59, "#20303e");              // door
  vBox(it, cx, cz, s, -2.02, -1.98, 0.45, 2.05, -0.66, -0.6, "#c8ccd4");
  vSign(it, cx, cz, s, 0.6, 2.22, -0.64, 2.6, 0.32, [["SAN ISIDRO - CUBAO", 86, 0.52]], "#1e3a5e", "#ffd36a");
  vCyl(it, cx, cz, s, -2.92, 0.85, -0.4, 0.14, 0.08, "x", "#fff2c8", { em: lin("#ffe9a8", 0.8) });
  vBox(it, cx, cz, s, -3.0, -2.9, 0.32, 0.5, -0.64, 0.64, "#3a3e46");
  vBox(it, cx, cz, s, -2.9, 2.9, 2.35, 2.45, -0.6, 0.6, "#c8ccd4");
  vWheel(it, cx, cz, s, -1.95, 0.46, -0.62); vWheel(it, cx, cz, s, 1.95, 0.46, -0.62);
}
function vehicleCar(it, cx, cz, s = 0.95) { // sedan (kotse)
  vBox(it, cx, cz, s, -2.1, 2.1, 0.38, 0.92, -0.58, 0.58, "#b8322c");
  vBox(it, cx, cz, s, -2.15, -1.7, 0.55, 0.85, -0.56, 0.56, "#a02828");
  vBox(it, cx, cz, s, -0.8, 0.95, 0.92, 1.46, -0.52, 0.52, "#20303e");                 // glass cabin
  for (const px of [-0.8, 0.02, 0.85]) vBox(it, cx, cz, s, px, px + 0.12, 0.92, 1.48, -0.55, -0.48, "#b8322c");
  vBox(it, cx, cz, s, -0.92, 1.05, 1.46, 1.56, -0.55, 0.55, "#8a2020");                  // roof
  vBox(it, cx, cz, s, -2.1, 2.1, 0.82, 0.9, -0.6, -0.56, "#c8ccd4", { spec: 0.8 });    // chrome trim
  for (const px of [-0.55, 0.55]) vBox(it, cx, cz, s, px, px + 0.3, 0.78, 0.84, -0.61, -0.57, "#3a3e46"); // door handles
  vCyl(it, cx, cz, s, -2.12, 0.72, -0.38, 0.13, 0.08, "x", "#fff2c8", { em: lin("#ffe9a8", 0.8) });
  vBox(it, cx, cz, s, 2.08, 2.16, 0.62, 0.8, -0.5, -0.28, "#e83a3a", { em: lin("#ff4a4a", 0.5) }); // tail light
  vBox(it, cx, cz, s, -2.22, -2.1, 0.34, 0.48, -0.6, 0.6, "#3a3e46");
  vBox(it, cx, cz, s, -1.25, -1.12, 1.05, 1.24, -0.72, -0.6, "#2a2e36");               // mirror
  vWheel(it, cx, cz, s, -1.35, 0.38, -0.58); vWheel(it, cx, cz, s, 1.35, 0.38, -0.58);
}
function vehicleMotor(it, cx, cz, s = 1.05) { // motorsiklo
  vWheel(it, cx, cz, s, -1.15, 0.36, 0); vWheel(it, cx, cz, s, 1.0, 0.36, 0);
  vTube(it, cx, cz, s, [-1.15, 0.36, 0], [-0.82, 1.12, 0], 0.045, "#3a3e46");
  vTube(it, cx, cz, s, [-0.82, 1.12, -0.34], [-0.74, 1.2, 0.34], 0.04, "#2a2e36");
  vEll(it, cx, cz, s, -0.82, 1.24, -0.36, 0.09, 0.12, 0.04, "#9fc4dc", { spec: 0.8 }); // mirror
  vCyl(it, cx, cz, s, -0.98, 0.98, 0, 0.12, 0.1, "x", "#fff2c8", { em: lin("#ffe9a8", 0.9) });
  vEll(it, cx, cz, s, -0.32, 0.95, 0, 0.34, 0.18, 0.19, "#c8322c");                    // tank
  vBox(it, cx, cz, s, 0.05, 0.82, 0.94, 1.06, -0.15, 0.15, "#2a2e36");                 // seat
  vBox(it, cx, cz, s, -0.3, 0.4, 0.4, 0.75, -0.2, 0.2, "#5a5e68", { spec: 0.6 });      // engine
  vTube(it, cx, cz, s, [-0.75, 1.05, 0], [-0.1, 0.55, 0], 0.05, "#c8322c");             // frame
  vTube(it, cx, cz, s, [0.35, 0.6, 0.12], [1.15, 0.68, 0.12], 0.06, "#c8ccd4");         // exhaust
  vBox(it, cx, cz, s, -1.5, -0.85, 0.66, 0.76, -0.14, 0.14, "#c8322c");                // front fender
  vBox(it, cx, cz, s, 0.75, 1.3, 0.7, 0.8, -0.14, 0.14, "#8a2020");
  vBox(it, cx, cz, s, 1.18, 1.28, 0.78, 0.92, -0.1, 0.1, "#e83a3a", { em: lin("#ff4a4a", 0.5) });
}
function vehicleBike(it, cx, cz, s = 1.05) { // bisikleta: thin frame, spokes, basket
  const wheel = (dx) => {
    const ring = new Geo(); // torus-ish: 24 small boxes around circle in xy plane
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, x = cx + (dx + Math.cos(a) * 0.42) * s, y = (0.42 + Math.sin(a) * 0.42) * s;
      ring.box(x - 0.035 * s, x + 0.035 * s, y - 0.035 * s, y + 0.035 * s, cz - 0.035 * s, cz + 0.035 * s); }
    addTo(it, ring, { color: hx("#1c1c22"), outline: 0.006 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; vTube(it, cx, cz, s, [dx, 0.42, 0], [dx + Math.cos(a) * 0.4, 0.42 + Math.sin(a) * 0.4, 0], 0.012, "#c8ccd4"); }
    vCyl(it, cx, cz, s, dx, 0.42, 0, 0.05, 0.08, "z", "#8a8f9a");
  };
  wheel(-0.95); wheel(0.95);
  vTube(it, cx, cz, s, [-0.95, 0.42, 0], [-0.72, 1.12, 0], 0.035, "#2a6ac8");          // fork
  vTube(it, cx, cz, s, [-0.72, 1.12, -0.3], [-0.66, 1.18, 0.3], 0.03, "#3a3e46");      // handlebar
  vTube(it, cx, cz, s, [-0.72, 1.08, 0], [0.42, 1.08, 0], 0.04, "#2a6ac8");            // top tube
  vTube(it, cx, cz, s, [-0.7, 1.05, 0], [0.05, 0.42, 0], 0.04, "#2a6ac8");             // down tube
  vTube(it, cx, cz, s, [0.42, 1.08, 0], [0.05, 0.42, 0], 0.04, "#2a6ac8");             // seat tube
  vTube(it, cx, cz, s, [0.42, 1.05, 0], [0.95, 0.42, 0], 0.03, "#2a6ac8");
  vTube(it, cx, cz, s, [0.05, 0.42, 0], [0.95, 0.42, 0], 0.03, "#2a6ac8");
  vEll(it, cx, cz, s, 0.45, 1.16, 0, 0.24, 0.07, 0.13, "#5a3a22");                     // saddle
  vCyl(it, cx, cz, s, 0.05, 0.42, -0.09, 0.13, 0.04, "z", "#8a8f9a");                  // chainring
  vTube(it, cx, cz, s, [0.05, 0.42, -0.12], [-0.12, 0.24, -0.12], 0.025, "#3a3e46");    // pedals
  vTube(it, cx, cz, s, [0.05, 0.42, -0.12], [0.22, 0.6, -0.12], 0.025, "#3a3e46");
  vBox(it, cx, cz, s, -1.28, -0.82, 0.78, 1.08, -0.24, 0.24, "#b89a5e");               // front basket
  vEll(it, cx, cz, s, -1.05, 1.12, 0, 0.2, 0.1, 0.2, "#e87a2a");                       // laman ng basket
  vCyl(it, cx, cz, s, -0.8, 0.98, 0, 0.07, 0.07, "x", "#fff2c8", { em: lin("#ffe9a8", 0.7) }); // lamp
}
// ---- sample sets (fitting Pinoy places) ----
function vehGround(it, roadCol = "#4a4a52") {
  addTo(it, flatQuad(0, -0.02, 6, 40, 26), { color: hx("#7a9a52"), outline: 0 });
  addTo(it, flatQuad(0, 0, 2.9, 40, 6.6), { tex: plainTex(roadCol, 6000, 0.14), color: [1, 1, 1] });
  const line = new Geo(); for (let i = -6; i < 7; i++) line.box(i * 1.6 - 0.4, i * 1.6 + 0.4, 0.012, 0.03, 5.55, 5.72);
  addTo(it, line, { color: hx("#f4ecd8"), noShadow: true });
  addTo(it, flatQuad(0, 0.015, 0.45, 40, 0.5), { color: hx("#b8b0a0") }); // sidewalk
}
function vehBuildings(it) {
  const cols = ["#e8b87a", "#a8c8e8", "#e8a8a8", "#b8d8a8", "#f0d8a8"];
  for (let i = 0; i < 5; i++) { const x = -8 + i * 4.1, h = 3.2 + (i % 3) * 0.9;
    const b = new Geo(); b.box(x - 1.8, x + 1.8, 0, h, 8.6, 11); addTo(it, b, { color: hx(cols[i]), outline: 0.014 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const w = new Geo(); w.box(x - 1.3 + c * 1.05, x - 0.55 + c * 1.05, 0.7 + r * 1.05, 1.45 + r * 1.05, 8.52, 8.6);
      addTo(it, w, { color: hx("#9fc4dc"), spec: 0.5, noShadow: true }); } }
}
function vehSetBase(it) { clouds(it, 901, 6, 7.5, 16); bunting(it, -4.5, 4.5, 4.1, 5.2, 0.55, 16); bunting(it, -4.5, 4.5, 4.5, 7.4, 0.6, 16); }
function buildVehJeep() { const it = []; seed(910); vehGround(it); vehBuildings(it); vehSetBase(it); vehicleJeep(it, 0, 3.7, 0.82);
  SETS.vehjeep = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn: [{ kind: "clouds", x: 0, y: 8.6, z: 18, s: 1 }] }; SETS.vehjeep.env.shadowCenter = [0, 0, 3.7]; SETS.vehjeep.env.shadowExtent = 12; }
function buildVehTrike() { const it = []; seed(920); vehGround(it, "#6a6258"); vehSetBase(it);
  const store = new Geo(); store.box(-3.4, 3.4, 0, 3.1, 6.4, 9); addTo(it, store, { color: hx("#f0c86a"), outline: 0.014 });
  const awn = new Geo(); awn.box(-3.6, 3.6, 2.45, 2.62, 5.5, 6.5); addTo(it, awn, { color: hx("#2a9a6a"), outline: 0.012 });
  const shelf = new Geo(); shelf.box(-3.1, 3.1, 0.5, 2.35, 6.25, 6.42); addTo(it, shelf, { color: hx("#4a3428") });
  const goods = ["#e83a3a", "#f2a81e", "#2a9a6a", "#2a6ac8", "#e87ab8", "#f4ecd8"];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const g = new Geo(); g.box(-3 + i * 0.45, -2.68 + i * 0.45, 0.62 + r * 0.46, 0.98 + r * 0.46, 6.14, 6.28);
    addTo(it, g, { color: hx(goods[(i + r) % 6]), noShadow: true }); }
  TX.sariSign = signTex([["ALING NENA'S", 105, 0.34], ["SARI-SARI STORE", 92, 0.72]], "#f4ecd8", "#b8322c", 1024, 300);
  addTo(it, picQuad(0, 3.35, 6.35, 4.6, 1.05), { tex: TX.sariSign, color: [1, 1, 1], mode: 2, toonLight: 0, noShadow: true });
  palmTree(it, -4.3, 6.8, 0.95); palmTree(it, 4.4, 7.2, 0.85);
  vehicleTricycle(it, 0.1, 3.55, 0.95);
  SETS.vehtrike = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn: [{ kind: "clouds", x: 0, y: 8.6, z: 18, s: 1 }] }; SETS.vehtrike.env.shadowCenter = [0, 0, 3.6]; SETS.vehtrike.env.shadowExtent = 12; }
function buildVehBangka() { const it = []; seed(930);
  addTo(it, flatQuad(0, -0.03, 7.5, 44, 20), { tex: plainTex("#2a7ab8", 5000, 0.1), color: [1, 1, 1] }); // dagat
  addTo(it, flatQuad(0, 0.02, -0.4, 44, 5.6), { tex: plainTex("#ecd9a8", 7000, 0.12), color: [1, 1, 1] }); // buhangin
  const foam = new Geo(); for (let i = 0; i < 12; i++) foam.ellip([-7 + i * 1.25, 0.05, 2.35 + Math.sin(i * 2.1) * 0.16], [0.55, 0.035, 0.16], 10);
  addTo(it, foam, { color: hx("#ffffff"), em: lin("#ffffff", 0.25), noShadow: true });
  const isl = new Geo(); isl.ellip([-7.5, 0.4, 17], [4.5, 1.7, 2], 14); isl.ellip([8, 0.3, 18], [5, 1.4, 2], 14);
  addTo(it, isl, { color: hx("#4a8a5e"), outline: 0.01 });
  clouds(it, 931, 7, 7.8, 18); palmTree(it, -3.6, 1.6, 1.05); palmTree(it, 3.9, 2.0, 0.9); kuboHouse(it, 3.4, 5.4, 0.75);
  vehicleBangka(it, 0, 4.15, 1.04);
  SETS.vehbangka = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)),
    dyn: [{ kind: "water", x: 0, y: 0.04, z: 4.3, s: 1 }, { kind: "water", x: -2.6, y: 0.04, z: 6.2, s: 0.8 }, { kind: "clouds", x: 0, y: 9, z: 19, s: 1 }] };
  SETS.vehbangka.env.shadowCenter = [0, 0, 4]; SETS.vehbangka.env.shadowExtent = 12; }
function buildVehBus() { const it = []; seed(940); vehGround(it); vehBuildings(it); vehSetBase(it);
  TX.termSign = signTex([["TERMINAL", 120, 0.5]], "#1e3a5e", "#ffd36a", 1024, 240);
  addTo(it, picQuad(2.15, 3.15, 6.2, 2.6, 0.62), { tex: TX.termSign, color: [1, 1, 1], mode: 2, toonLight: 0, noShadow: true });
  const post = new Geo(); post.box(2.07, 2.23, 0, 3.0, 6.2, 6.36); addTo(it, post, { color: hx("#5a5e68") });
  vehicleBus(it, -0.2, 3.8, 0.78);
  SETS.vehbus = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn: [{ kind: "clouds", x: 0, y: 8.6, z: 18, s: 1 }] }; SETS.vehbus.env.shadowCenter = [0, 0, 3.8]; SETS.vehbus.env.shadowExtent = 12; }
function buildVehCar() { const it = []; seed(950); vehGround(it); vehBuildings(it); vehSetBase(it); vehicleCar(it, 0, 3.6, 0.95);
  SETS.vehcar = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn: [{ kind: "clouds", x: 0, y: 8.6, z: 18, s: 1 }] }; SETS.vehcar.env.shadowCenter = [0, 0, 3.6]; SETS.vehcar.env.shadowExtent = 12; }
function buildVehMotor() { const it = []; seed(960); vehGround(it, "#5c564c"); vehBuildings(it); vehSetBase(it); vehicleMotor(it, 0.15, 3.45, 1.05);
  SETS.vehmotor = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn: [{ kind: "clouds", x: 0, y: 8.6, z: 18, s: 1 }] }; SETS.vehmotor.env.shadowCenter = [0, 0, 3.5]; SETS.vehmotor.env.shadowExtent = 12; }
function buildVehBike() { const it = []; seed(970);
  addTo(it, flatQuad(0, -0.02, 7, 40, 24), { tex: grassTex("#5c9a4a", "#3e7a34", 971), color: [1, 1, 1] });
  addTo(it, flatQuad(0, 0.01, 3.4, 40, 2.6), { tex: dirtTex("#c8a878", 972), color: [1, 1, 1] });
  clouds(it, 973, 6, 7.6, 17); palmTree(it, -3.8, 6.4, 1.0); palmTree(it, 4.0, 6.8, 0.9); bananaPlant(it, -2.9, 5.6, 0.9); flowers(it, 974, 26, -5, 5, 5, 7.5); grassTufts(it, 975, 40, -5, 5, 4.9, 7);
  kuboHouse(it, 3.2, 8.2, 0.8); bunting(it, -4.2, 4.2, 3.9, 5.6, 0.5, 14);
  vehicleBike(it, 0.1, 3.35, 1.08);
  SETS.vehbike = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn: [{ kind: "clouds", x: 0, y: 8.8, z: 18, s: 1 }] }; SETS.vehbike.env.shadowCenter = [0, 0, 3.4]; SETS.vehbike.env.shadowExtent = 12; }
function buildVehMotion() { // motion test yard: apoy+usok, tubig, ulap, banig/bench for body motions
  const it = []; seed(980); yardBase(it);
  const stones = new Geo(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; stones.ellip([-1.55 + Math.cos(a) * 0.55, 0.13, 3.5 + Math.sin(a) * 0.48], [0.18, 0.15, 0.16], 8); }
  addTo(it, stones, { color: hx("#7d7f84"), outline: 0.01 });
  const logs = new Geo(); logs.cyl([-1.55, 0.15, 3.5], 0.085, 0.9, "x", 10); logs.cyl([-1.45, 0.23, 3.45], 0.075, 0.8, "z", 10);
  addTo(it, logs, { color: hx("#5a3a22"), outline: 0.01 });
  const kawali = new Geo(); kawali.cyl([-1.55, 0.78, 3.5], 0.58, 0.18, "y", 26); kawali.box(-2.38, -2.1, 0.82, 0.9, 3.43, 3.57); kawali.box(-1.0, -0.72, 0.82, 0.9, 3.43, 3.57);
  addTo(it, kawali, { color: hx("#2e2e34"), spec: 0.8, outline: 0.012 });
  // pond / tubig
  addTo(it, flatQuad(1.75, 0.03, 4.15, 2.5, 1.9), { tex: plainTex("#3a8ac8", 4000, 0.1), color: [1, 1, 1] });
  const rim = new Geo(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; rim.ellip([1.75 + Math.cos(a) * 1.28, 0.09, 4.15 + Math.sin(a) * 0.98], [0.2, 0.12, 0.16], 8); }
  addTo(it, rim, { color: hx("#9a948a"), outline: 0.01 });
  // banig + bench for higa/bangon/upo
  addTo(it, flatQuad(0.15, 0.045, 2.55, 1.9, 1.05), { tex: banigTex(), color: [1, 1, 1] });
  const bench = new Geo(); bench.box(1.15, 2.35, 0.42, 0.54, 2.35, 2.8); bench.box(1.25, 1.4, 0, 0.42, 2.42, 2.72); bench.box(2.1, 2.25, 0, 0.42, 2.42, 2.72);
  addTo(it, bench, { tex: woodTex("#8a5c34", "#38200e", 4), color: [1, 1, 1], outline: 0.012 });
  clouds(it, 981, 5, 7.4, 16);
  SETS.vehmotion = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)),
    dyn: [{ kind: "fire", x: -1.55, y: 0.22, z: 3.5, s: 1 }, { kind: "smoke", x: -1.55, y: 1.0, z: 3.5, s: 1 },
          { kind: "water", x: 1.75, y: 0.06, z: 4.15, s: 0.75 }, { kind: "clouds", x: 0, y: 8.8, z: 18, s: 1 }] };
  SETS.vehmotion.env.shadowCenter = [0, 0, 3.4]; SETS.vehmotion.env.shadowExtent = 12; }
// ---- animated element meshes (cached, transformed per frame) ----
let _dynMesh = null;
function dynMeshes() {
  if (_dynMesh) return _dynMesh;
  const flame = new Geo(); flame.cone([0, 0, 0], 0.3, 0.02, 0.66, 14); flame.cone([-0.2, 0, 0.05], 0.2, 0.02, 0.48, 12); flame.cone([0.2, 0, -0.04], 0.18, 0.02, 0.42, 12);
  const flameIn = new Geo(); flameIn.cone([0, 0.02, 0.02], 0.17, 0.015, 0.46, 12); flameIn.cone([-0.16, 0.02, 0.05], 0.11, 0.015, 0.32, 10);
  const puff = new Geo(); puff.ellip([0, 0, 0], [0.16, 0.12, 0.13], 12);
  const cloud = new Geo(); cloud.ellip([0, 0, 0], [1.9, 0.55, 0.7], 14); cloud.ellip([1.1, 0.22, 0.1], [1.15, 0.48, 0.6], 12); cloud.ellip([-1.1, 0.14, -0.1], [1.0, 0.42, 0.55], 12);
  const ring = new Geo(); // flat annulus for water ripples
  for (let i = 0; i < 28; i++) { const a0 = i / 28 * 6.283, a1 = (i + 1) / 28 * 6.283;
    ring.quad([Math.cos(a1), 0, Math.sin(a1)], [Math.cos(a0), 0, Math.sin(a0)], [Math.cos(a0) * 0.86, 0, Math.sin(a0) * 0.86], [Math.cos(a1) * 0.86, 0, Math.sin(a1) * 0.86], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  const spark = new Geo(); spark.sphere([0, 0, 0], 0.025, 6);
  return (_dynMesh = { flame: mesh(flame), flameIn: mesh(flameIn), puff: mesh(puff), cloud: mesh(cloud), ring: mesh(ring), spark: mesh(spark) });
}
function dynItems(set, lt) { // per-frame animated apoy/usok/ulap/tubig for sets with .dyn
  const L = []; if (!set || !set.dyn) return L;
  const M = dynMeshes();
  for (const d of set.dyn) {
    if (d.kind === "fire") { // flickering layered flames + rising sparks
      const f1 = 1 + Math.sin(lt * 13) * 0.14 + Math.sin(lt * 29 + 1.7) * 0.09;
      const sway = Math.sin(lt * 7.3) * 0.09;
      L.push({ mesh: M.flame, model: M4.trs([d.x, d.y, d.z], 0, [d.s, d.s * f1, d.s], 0, sway), mat: { color: [1, 0.55, 0.15], em: lin("#ff8a2a", 2.8), noShadow: true } });
      const f2 = 1 + Math.sin(lt * 17 + 2) * 0.18;
      L.push({ mesh: M.flameIn, model: M4.trs([d.x, d.y + 0.02, d.z + 0.03], 0, [d.s, d.s * f2, d.s], 0, -sway * 1.4), mat: { color: [1, 0.88, 0.45], em: lin("#ffd76a", 3.4), noShadow: true } });
      for (let i = 0; i < 10; i++) { const u = (lt * 0.55 + i / 10) % 1;
        L.push({ mesh: M.spark, model: M4.trs([d.x + Math.sin(i * 7.3 + lt * 3) * 0.28 * d.s + u * 0.35, d.y + 0.55 + u * 1.25, d.z + Math.cos(i * 5.1) * 0.2], 0, [1 - u * 0.6, 1 - u * 0.6, 1 - u * 0.6]),
          mat: { color: [1, 0.8, 0.4], em: lin("#ffcf6a", 3.2), noShadow: true } }); }
    } else if (d.kind === "smoke") { // puffs rise, grow, drift
      for (let i = 0; i < 7; i++) { const u = (lt * 0.16 + i / 7) % 1, sc = d.s * (0.4 + u * 1.05);
        L.push({ mesh: M.puff, model: M4.trs([d.x + Math.sin(u * 5 + i) * 0.14 + u * 0.85, d.y + u * 1.9, d.z], 0, [sc, sc * 0.8, sc]),
          mat: { color: [0.86, 0.88, 0.9], em: lin("#aab0ba", 0.2), noShadow: true } }); }
    } else if (d.kind === "clouds") { // ulap drifting across sky, wraps
      for (let i = 0; i < 4; i++) { const span = 34, x = ((lt * 0.55 + i * 9.5) % span) - span / 2;
        L.push({ mesh: M.cloud, model: M4.trs([d.x + x, d.y + (i % 2) * 1.3, d.z + (i % 3) * 1.6], 0, [d.s * (0.62 + (i % 3) * 0.18), d.s * 0.72, d.s * 0.72]),
          mat: { color: hx("#ffffff"), em: lin("#ffffff", 0.4), noShadow: true } }); }
    } else if (d.kind === "water") { // expanding ripple rings + flow strips
      for (let i = 0; i < 3; i++) { const u = (lt * 0.42 + i / 3) % 1, r = d.s * (0.18 + u * 0.8);
        L.push({ mesh: M.ring, model: M4.trs([d.x + Math.sin(i * 4.2) * 0.35, d.y + 0.012 + i * 0.004, d.z + Math.cos(i * 3.1) * 0.25], 0, [r, 1, r * 0.72]),
          mat: { color: hx("#cfeaf8"), em: lin("#bfe4f8", 0.35), noShadow: true } }); }
    }
  }
  return L;
}

// ===== Daniel 2026-12-19 rule 2: camera motion/angles + place detail =====
// Additive/opt-in only: nothing below changes ep2/ep3/ep4/epveh sets or the
// generated characters. Detailed Pinoy places, readable signage (Montserrat,
// auto-fitted, correct Tagalog text), true shapes for bato/puno/ulap/kaldero/
// bahay/building/bukid. Coordinates: camera sits at -z looking toward +z,
// +x is SCREEN LEFT, -x is screen right; building fronts face -z.
//
// ---- Camera presets (usable in any episodes/*/build/shots.js) ----
// Each returns a cam array [posA, posB, targetA, targetB]; frame.js lerps
// pos+target with easeIO(u), so every preset starts/ends soft (no jitter).
// Pair with def.fov as a number (static) OR [start,end] (animated zoom).
//   cam: camPush([0,2,-6.2],[0,1.1,3.6],0.22), fov: [56,50]   // dolly-in
//   cam: camPull([0,1.8,-4.5],[0,1.2,4],0.3),  fov: [48,58]   // reveal/wide
//   cam: camPanL([0,2,-6],[0,1.4,6],2.4)  // pan to screen-left  (+x)
//   cam: camPanR([0,2,-6],[0,1.4,6],2.4)  // pan to screen-right (-x)
//   cam: camTiltUp([0,1.6,-5],[0,1,4],1.6)   // look up (puno/ulap/bubong)
//   cam: camTiltDown([0,3.4,-5],[0,1.6,4],1.4)
//   cam: camLow([0,2,-5.5],[0,1.2,4])    // mababang angle, heroic, rises a bit
//   cam: camHigh([0,2,-6],[0,1,5])       // mataas na angle, settles down a bit
//   cam: camClose([0,1.7,-4.2],[0,1,3.4]), fov: [52,42]  // close-up push
//   cam: camWide([0,2,-5],[0,1.3,5]),      fov: [50,62]  // wide establishing
//   cam: camTrack([0,2,-6],[0,1.2,4],-3) // dolly sideways (follow a jeep: dx<0
//                                         // tracks toward screen-right)
// Amounts are metres for pan/tilt/track, fraction of distance for push/pull.
function camPush(pos, target, amt = 0.22) {
  const b = pos.map((v, i) => v + (target[i] - v) * amt);
  return [pos.slice(), b, target.slice(), target.slice()];
}
function camPull(pos, target, amt = 0.3) {
  const b = pos.map((v, i) => v - (target[i] - v) * amt);
  return [pos.slice(), b, target.slice(), target.slice()];
}
function camPanL(pos, target, amt = 2.2) { // view sweeps to screen-left (+x)
  return [pos.slice(), [pos[0] + amt * 0.35, pos[1], pos[2]], target.slice(), [target[0] + amt, target[1], target[2]]];
}
function camPanR(pos, target, amt = 2.2) { // view sweeps to screen-right (-x)
  return [pos.slice(), [pos[0] - amt * 0.35, pos[1], pos[2]], target.slice(), [target[0] - amt, target[1], target[2]]];
}
function camTiltUp(pos, target, amt = 1.5) {
  return [pos.slice(), [pos[0], pos[1] - amt * 0.12, pos[2]], target.slice(), [target[0], target[1] + amt, target[2]]];
}
function camTiltDown(pos, target, amt = 1.3) {
  return [pos.slice(), [pos[0], pos[1] + amt * 0.12, pos[2]], target.slice(), [target[0], target[1] - amt, target[2]]];
}
function camLow(pos, target) { // low angle: camera near ground looking up
  const y = Math.min(pos[1], 0.55);
  return [[pos[0], y, pos[2]], [pos[0], y + 0.3, pos[2] + (target[2] - pos[2]) * 0.08],
          [target[0], target[1] + 0.35, target[2]], [target[0], target[1] + 0.5, target[2]]];
}
function camHigh(pos, target) { // high angle: camera above looking down
  const y = Math.max(pos[1], 4.4);
  return [[pos[0], y, pos[2]], [pos[0], y - 0.7, pos[2] + (target[2] - pos[2]) * 0.06],
          target.slice(), [target[0], target[1] - 0.2, target[2]]];
}
function camClose(pos, target) { return camPush(pos, target, 0.4); }
function camWide(pos, target) { return camPull(pos, target, 0.32); }
function camTrack(pos, target, dx = -3) { // sideways dolly, framing kept
  return [pos.slice(), [pos[0] + dx, pos[1], pos[2]], target.slice(), [target[0] + dx, target[1], target[2]]];
}
// Moving vehicle for def.extra: builds the vehicle ONCE (geometry + sign
// textures cached) and re-poses it each frame by translation only, instead
// of calling vehicleJeep() per frame (which would leak GL buffers/textures).
//   const jeep = vehicleMover(vehicleJeep, 3.9, 0.82);
//   extra: (lt, u, list) => jeep(list, 4.6 - u * 9.2, lt)  // +x -> -x travel
// Honest limit: wheels are baked geometry, so they translate without
// spinning; a slight body bob sells the motion at phone size.
function vehicleMover(builder, cz, s) {
  let items = null;
  return (list, x, lt = 0) => {
    if (!items) { items = []; builder(items, 0, cz, s); }
    const bob = Math.sin(lt * 21) * 0.012, T = M4.trs([x, bob, 0]);
    for (const it of items) list.push({ mesh: it.mesh, model: M4.mul(T, it.model), mat: it.mat });
  };
}

// ---- detail helpers (local coords scaled by s around cx,cy,cz) ----
function dBox(it, cx, cy, cz, s, x0, x1, y0, y1, z0, z1, col, extra = {}) {
  const g = new Geo(); g.box(cx + Math.min(x0, x1) * s, cx + Math.max(x0, x1) * s, cy + y0 * s, cy + y1 * s, cz + Math.min(z0, z1) * s, cz + Math.max(z0, z1) * s);
  addTo(it, g, { color: hx(col), outline: 0.011, ...extra });
}
function dCyl(it, cx, cy, cz, s, dx, y, dz, r, h, axis, col, extra = {}) {
  const g = new Geo(); g.cyl([cx + dx * s, cy + y * s, cz + dz * s], r * s, h * s, axis, 22);
  addTo(it, g, { color: hx(col), outline: 0.01, ...extra });
}
function dEll(it, cx, cy, cz, s, dx, y, dz, rx, ry, rz, col, extra = {}, seg = 14) {
  const g = new Geo(); g.ellip([cx + dx * s, cy + y * s, cz + dz * s], [rx * s, ry * s, rz * s], seg);
  addTo(it, g, { color: hx(col), outline: 0.01, ...extra });
}
function dCone(it, cx, cy, cz, s, dx, y, dz, r0, r1, h, col, extra = {}, seg = 14) {
  const g = new Geo(); g.cone([cx + dx * s, cy + y * s, cz + dz * s], r0 * s, r1 * s, h * s, seg);
  addTo(it, g, { color: hx(col), outline: 0.01, ...extra });
}
function dTube(it, cx, cy, cz, s, a, b, r, col) { // tube between local [dx,y,dz] points
  if (!_tubeMesh) { const g = new Geo(); g.cyl([0, 0, 0], 1, 1, "y", 12); _tubeMesh = mesh(g); }
  const A = [cx + a[0] * s, cy + a[1] * s, cz + a[2] * s], B = [cx + b[0] * s, cy + b[1] * s, cz + b[2] * s];
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz) || 0.01;
  const rz = Math.atan2(-dx, dy), rx = Math.atan2(dz, Math.hypot(dx, dy));
  it.push({ mesh: _tubeMesh, model: M4.trs([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], 0, [r * s, len, r * s], rx, rz), mat: { color: hx(col), outline: 0.008 } });
}
// Signage: Montserrat 900, text auto-fitted to the board so long Tagalog
// names never overflow or shrink to gibberish. lines: "TEXT" or ["TEXT",rel].
const _detailSignCache = {};
function detailSignTex(lines, bg, fg, w = 1024, h = 256) {
  const key = JSON.stringify([lines, bg, fg, w, h]);
  if (_detailSignCache[key]) return _detailSignCache[key];
  const tex = ctex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = h * 0.055; g.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length;
    lines.forEach((l, i) => {
      const txt = Array.isArray(l) ? l[0] : l, rel = Array.isArray(l) ? (l[1] || 1) : 1;
      let sz = (n === 1 ? h * 0.58 : h * 0.42) * rel;
      g.font = FONT(sz);
      const tw = g.measureText(txt).width;
      if (tw > w * 0.88) { sz *= (w * 0.88) / tw; g.font = FONT(sz); }
      g.fillText(txt, w / 2, h * ((i + 1) / (n + 1)) + h * 0.02);
    });
  }, false);
  return (_detailSignCache[key] = tex);
}
function detailSign(it, cx, cy, z, w, h, lines, bg, fg) {
  const tex = detailSignTex(lines, bg, fg, 1024, Math.max(96, Math.round(1024 * h / w)));
  addTo(it, picQuad(cx, cy, z, w, h), { tex, color: [1, 1, 1], mode: 2, toonLight: 0, noShadow: true });
}
function concreteTex() { // plastered hollow-block wall: block lines, stains, speckle
  if (TX.concrete) return TX.concrete;
  return (TX.concrete = ctex(512, 512, (g) => {
    g.fillStyle = "#efe9dc"; g.fillRect(0, 0, 512, 512); seed(1101);
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${150 + rnd() * 60},${140 + rnd() * 45},${115 + rnd() * 35},${0.1 + rnd() * 0.14})`;
      g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 26 + rnd() * 90, 16 + rnd() * 55, rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(90,80,66,0.4)"; g.lineWidth = 3;
    for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (let r = 0; r < 8; r++) for (let x = (r % 2) * 64; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); }
    for (let i = 0; i < 22; i++) { const x = rnd() * 512; g.fillStyle = "rgba(96,88,70,0.16)"; g.fillRect(x, rnd() * 300, 3 + rnd() * 6, 90 + rnd() * 200); } // rain streaks
    speckle(g, 512, 512, 5200, 0.1);
  }));
}
function yeroTex() { // corrugated GI roof sheet
  if (TX.yero) return TX.yero;
  return (TX.yero = ctex(512, 512, (g) => {
    g.fillStyle = "#d8d2c8"; g.fillRect(0, 0, 512, 512); seed(1102);
    for (let x = 0; x < 512; x += 32) {
      const gr = g.createLinearGradient(x, 0, x + 32, 0);
      gr.addColorStop(0, "rgba(70,64,58,0.55)"); gr.addColorStop(0.45, "rgba(255,252,244,0.5)"); gr.addColorStop(1, "rgba(70,64,58,0.55)");
      g.fillStyle = gr; g.fillRect(x, 0, 32, 512);
    }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(150,92,52,${0.08 + rnd() * 0.16})`; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 8 + rnd() * 42, 5 + rnd() * 22, 0, 0, 7); g.fill(); } // kalawang
    for (let y = 0; y < 512; y += 170) { g.fillStyle = "rgba(70,64,58,0.4)"; g.fillRect(0, y, 512, 4); }
    speckle(g, 512, 512, 3000, 0.08);
  }));
}
function awningTex(c1, c2) {
  const key = "awn" + c1 + c2;
  if (TX[key]) return TX[key];
  return (TX[key] = ctex(512, 256, (g) => {
    for (let x = 0; x < 512; x += 64) { g.fillStyle = (x / 64) % 2 ? c1 : c2; g.fillRect(x, 0, 64, 256); }
    seed(1103); speckle(g, 512, 256, 1800, 0.07);
  }));
}

// ---- bato: irregular faceted rocks, grey/brown shading, moss, pebbles ----
function rockCluster(it, x, z, s = 1, sd = 1201) {
  seed(sd);
  const cols = ["#8a8d90", "#767a80", "#94867a", "#6e6a66", "#a09a90"];
  const rock = (cx, cz, r, h, col) => {
    const j = () => 0.78 + rnd() * 0.45, ox = (rnd() - 0.5) * r * 0.5, oz = (rnd() - 0.5) * r * 0.5;
    const g = new Geo();
    g.hexa([[cx - r * j(), -0.06, cz + r * 0.8 * j()], [cx + r * j(), -0.06, cz + r * 0.8 * j()],
            [cx + r * j(), -0.06, cz - r * 0.8 * j()], [cx - r * j(), -0.06, cz - r * 0.8 * j()],
            [cx - r * 0.52 * j() + ox, h, cz + r * 0.4 * j() + oz], [cx + r * 0.52 * j() + ox, h * (0.82 + rnd() * 0.3), cz + r * 0.4 * j() + oz],
            [cx + r * 0.52 * j() + ox, h * (0.9 + rnd() * 0.25), cz - r * 0.4 * j() + oz], [cx - r * 0.52 * j() + ox, h * (0.75 + rnd() * 0.3), cz - r * 0.4 * j() + oz]]);
    addTo(it, g, { color: hx(col), outline: 0.013 });
    return [cx + ox, h, cz + oz];
  };
  const tops = [rock(x, z, 0.52 * s, 0.62 * s, cols[0]), rock(x + 0.62 * s, z + 0.18 * s, 0.4 * s, 0.44 * s, cols[2]),
                rock(x - 0.58 * s, z + 0.3 * s, 0.34 * s, 0.36 * s, cols[1]), rock(x + 0.18 * s, z - 0.42 * s, 0.3 * s, 0.3 * s, cols[3]),
                rock(x - 0.3 * s, z - 0.38 * s, 0.24 * s, 0.24 * s, cols[4])];
  const moss = new Geo(), mossHi = new Geo();
  for (const [tx, ty, tz] of tops) {
    moss.ellip([tx - 0.08 * s, ty + 0.015, tz], [0.2 * s, 0.045 * s, 0.15 * s], 8);
    mossHi.ellip([tx + 0.1 * s, ty * 0.72, tz - 0.2 * s], [0.13 * s, 0.09 * s, 0.05 * s], 8);
  }
  addTo(it, moss, { color: hx("#4a7a3e"), outline: 0.006 });
  addTo(it, mossHi, { color: hx("#67a34c"), outline: 0.005 });
  const peb = new Geo();
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, rr = (0.55 + rnd() * 0.75) * s;
    peb.ellip([x + Math.cos(a) * rr, 0.035 * s, z + Math.sin(a) * rr * 0.75], [(0.06 + rnd() * 0.07) * s, 0.045 * s, (0.05 + rnd() * 0.05) * s], 7); }
  addTo(it, peb, { color: hx("#9a948a"), outline: 0.006 });
}
// ---- puno: trunk + root flare + branches + layered dahon clusters ----
function punoDetail(it, x, z, s = 1, sd = 1211) {
  seed(sd);
  const trunk = new Geo();
  let px = x, py = 0;
  for (let i = 0; i < 4; i++) { const nx = px + (i - 1) * 0.07 * s, ny = py + 0.62 * s;
    trunk.cyl([(px + nx) / 2, (py + ny) / 2, z], (0.24 - i * 0.035) * s, 0.7 * s, "y", 11); px = nx; py = ny; }
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + 0.4;
    trunk.cone([x + Math.cos(a) * 0.3 * s, -0.02, z + Math.sin(a) * 0.3 * s], 0.17 * s, 0.05 * s, 0.5 * s, 8); } // root flare
  addTo(it, trunk, { color: hx("#5e4630"), outline: 0.014 });
  const barkHi = new Geo(); barkHi.cyl([x - 0.13 * s, 1.1 * s, z - 0.14 * s], 0.07 * s, 1.9 * s, "y", 8);
  addTo(it, barkHi, { color: hx("#7a5c3e"), outline: 0.008 });
  const branchTips = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.5, r = (0.95 + (i % 3) * 0.28) * s;
    const tip = [px + Math.cos(a) * r, py + (0.55 + (i % 2) * 0.4) * s, z + Math.sin(a) * r * 0.62];
    dTube(it, 0, 0, 0, 1, [px, py - 0.25 * s, z], tip, 0.075 * s, "#5e4630");
    branchTips.push(tip); }
  // layered canopy: dark under-layer, mid, light top + dahon edge shapes
  const dark = new Geo(), mid = new Geo(), lite = new Geo(), dahon = new Geo(), bunga = new Geo();
  for (const [tx, ty, tz] of branchTips) {
    dark.ellip([tx, ty + 0.18 * s, tz], [0.78 * s, 0.5 * s, 0.62 * s], 11);
    mid.ellip([tx - 0.12 * s, ty + 0.48 * s, tz - 0.1 * s], [0.66 * s, 0.44 * s, 0.52 * s], 11);
    lite.ellip([tx + 0.08 * s, ty + 0.78 * s, tz - 0.16 * s], [0.48 * s, 0.32 * s, 0.4 * s], 10);
  }
  dark.ellip([px, py + 0.95 * s, z], [1.15 * s, 0.62 * s, 0.85 * s], 12);
  mid.ellip([px - 0.15 * s, py + 1.3 * s, z - 0.12 * s], [0.95 * s, 0.55 * s, 0.72 * s], 12);
  lite.ellip([px + 0.1 * s, py + 1.68 * s, z - 0.2 * s], [0.68 * s, 0.42 * s, 0.52 * s], 11);
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, rr = (0.9 + rnd() * 0.6) * s;
    dahon.ellip([px + Math.cos(a) * rr, py + (0.95 + rnd() * 0.95) * s, z + Math.sin(a) * rr * 0.6 - 0.3 * s],
      [0.15 * s, 0.075 * s, 0.1 * s], 7); } // individual leaf shapes on the rim
  for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, rr = (0.9 + rnd() * 0.8) * s;
    bunga.sphere([px + Math.cos(a) * rr, py + (0.55 + rnd() * 0.8) * s, z + Math.sin(a) * rr * 0.6 - 0.35 * s], 0.085 * s, 9); } // mangga
  addTo(it, dark, { color: hx("#2c5c34"), outline: 0.013 });
  addTo(it, mid, { color: hx("#3c7f42"), outline: 0.011 });
  addTo(it, lite, { color: hx("#57a84e"), outline: 0.009 });
  addTo(it, dahon, { color: hx("#6cbc58"), outline: 0.005 });
  addTo(it, bunga, { color: hx("#e8b83a"), spec: 0.5, outline: 0.006 });
  // hanging vines
  for (let i = 0; i < 4; i++) { const vx = px + (i - 1.5) * 0.75 * s;
    dTube(it, 0, 0, 0, 1, [vx, py + 0.8 * s, z - 0.55 * s], [vx + 0.12 * s, py - 0.15 * s, z - 0.6 * s], 0.025 * s, "#3c7f42"); }
}
// ---- ulap: layered puffy clouds (static layer; pair with dyn "clouds") ----
function cloudPuffs(it, sd = 1221, n = 5, y = 8.6, z = 19) {
  const body = new Geo(), shade = new Geo(), hi = new Geo(); seed(sd);
  for (let i = 0; i < n; i++) {
    const cx = -17 + (i + 0.5) * (34 / n) + (rnd() - 0.5) * 3, cy = y + rnd() * 2.6, cz = z + rnd() * 5, s = 1.5 + rnd() * 1.3;
    shade.ellip([cx, cy - 0.27 * s, cz + 0.15], [1.5 * s, 0.3 * s, 0.58 * s], 13); // grey-blue underside
    body.ellip([cx, cy, cz], [1.7 * s, 0.55 * s, 0.66 * s], 14);
    body.ellip([cx - 1.05 * s, cy + 0.12 * s, cz], [1.0 * s, 0.45 * s, 0.55 * s], 12);
    body.ellip([cx + 1.05 * s, cy + 0.16 * s, cz], [1.05 * s, 0.48 * s, 0.58 * s], 12);
    hi.ellip([cx - 0.35 * s, cy + 0.48 * s, cz - 0.1], [0.85 * s, 0.5 * s, 0.5 * s], 12);
    hi.ellip([cx + 0.55 * s, cy + 0.38 * s, cz - 0.08], [0.65 * s, 0.42 * s, 0.45 * s], 11);
  }
  addTo(it, shade, { color: hx("#c3d2e6"), em: lin("#c3d2e6", 0.3), noShadow: true });
  addTo(it, body, { color: hx("#ffffff"), em: lin("#ffffff", 0.42), noShadow: true });
  addTo(it, hi, { color: hx("#ffffff"), em: lin("#ffffff", 0.55), noShadow: true });
}
// ---- kalan (3-stone stove) + kaldero + kawali; dyn array gets apoy/usok ----
function kalanDetail(it, x, z, s = 1, dyn = null) {
  const stones = new Geo(), ash = new Geo();
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28 + 0.5;
    stones.ellip([x + Math.cos(a) * 0.42 * s, 0.15 * s, z + Math.sin(a) * 0.42 * s], [0.26 * s, 0.17 * s, 0.22 * s], 7); }
  ash.cyl([x, 0.035 * s, z], 0.46 * s, 0.07 * s, "y", 18);
  addTo(it, stones, { color: hx("#7d766c"), outline: 0.012 });
  addTo(it, ash, { color: hx("#b8b0a2"), outline: 0.008 });
  dTube(it, x, 0, z, s, [-0.42, 0.12, 0.1], [0.4, 0.2, -0.12], 0.07, "#5a3a22"); // kahoy
  dTube(it, x, 0, z, s, [-0.15, 0.1, 0.42], [0.28, 0.24, -0.3], 0.06, "#6e4630");
  dTube(it, x, 0, z, s, [0.45, 0.12, 0.3], [-0.3, 0.22, -0.05], 0.055, "#4e3018");
  const embers = new Geo(); seed(1231);
  for (let i = 0; i < 12; i++) embers.sphere([x + (rnd() - 0.5) * 0.5 * s, (0.1 + rnd() * 0.1) * s, z + (rnd() - 0.5) * 0.5 * s], 0.04 * s, 7);
  addTo(it, embers, { color: [1, 0.45, 0.12], em: lin("#ff6a1a", 2.2), noShadow: true });
  if (dyn) dyn.push({ kind: "fire", x, y: 0.14 * s, z, s: 0.85 * s });
  return 0.34 * s; // pot seat height
}
function kaldero(it, x, y, z, s = 1, dyn = null) { // y = base (kalan seat / table)
  dEll(it, x, y, z, s, 0, 0.27, 0, 0.37, 0.28, 0.37, "#9aa0a8", { spec: 0.85, rough: 0.3 }, 18); // body
  dEll(it, x, y, z, s, 0, 0.1, 0, 0.33, 0.14, 0.33, "#3a3632", { spec: 0.3 }, 16);              // soot-blackened bottom
  dCyl(it, x, y, z, s, 0, 0.46, 0, 0.34, 0.16, "y", "#aeb4bc", { spec: 0.9, rough: 0.25 });    // neck
  dCyl(it, x, y, z, s, 0, 0.545, 0, 0.375, 0.05, "y", "#c8ccd4", { spec: 0.95, rough: 0.2 });   // rim
  dCyl(it, x, y, z, s, 0, 0.53, 0, 0.325, 0.03, "y", "#d87a2e", { spec: 0.7, em: lin("#c86a24", 0.25) }); // sabaw
  const gulay = new Geo(); seed(1241);
  for (let i = 0; i < 10; i++) { const a = rnd() * 6.28, rr = rnd() * 0.22 * s;
    gulay.ellip([x + Math.cos(a) * rr, y + 0.555 * s, z + Math.sin(a) * rr], [0.05 * s, 0.025 * s, 0.04 * s], 8); }
  addTo(it, gulay, { color: hx("#4a8a3e"), outline: 0.005 });
  for (const sx of [-1, 1]) { // ear handles (tube arcs)
    dTube(it, x, y, z, s, [sx * 0.34, 0.42, 0], [sx * 0.52, 0.5, 0], 0.032, "#5a5e68");
    dTube(it, x, y, z, s, [sx * 0.52, 0.5, 0], [sx * 0.34, 0.54, 0], 0.032, "#5a5e68");
  }
  // takip (lid) ajar: tilted, slid to one side so sabaw + steam show
  const lid = new Geo(); lid.cone([0, 0, 0], 0.36, 0.1, 0.14, 22); lid.sphere([0, 0.16, 0], 0.055, 10);
  it.push({ mesh: mesh(lid), model: M4.trs([x + 0.17 * s, y + 0.58 * s, z + 0.05 * s], 0, [s, s, s], 0.3, -0.34),
            mat: { color: hx("#c8ccd4"), spec: 0.95, rough: 0.2, outline: 0.009 } });
  if (dyn) dyn.push({ kind: "smoke", x: x - 0.12 * s, y: y + 0.62 * s, z, s: 0.55 * s }); // singaw
}
function kawaliDetail(it, x, y, z, s = 1, dyn = null) { // y = base
  dCyl(it, x, y, z, s, 0, 0.11, 0, 0.52, 0.2, "y", "#2e2e34", { spec: 0.8, rough: 0.35 }, );
  dEll(it, x, y, z, s, 0, 0.04, 0, 0.44, 0.09, 0.44, "#1e1e24", { spec: 0.5 }, 18);   // rounded bottom
  dCyl(it, x, y, z, s, 0, 0.215, 0, 0.545, 0.035, "y", "#4a4a52", { spec: 0.9 });     // rim lip
  dCyl(it, x, y, z, s, 0, 0.2, 0, 0.47, 0.035, "y", "#e8d8a8", { spec: 0.4 });        // sinangag surface
  const bits = new Geo(), bits2 = new Geo(); seed(1251);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.4 * s;
    (i % 3 ? bits : bits2).ellip([x + Math.cos(a) * rr, y + 0.23 * s, z + Math.sin(a) * rr], [0.045 * s, 0.025 * s, 0.035 * s], 7); }
  addTo(it, bits, { color: hx("#d8a83a"), outline: 0.004 });   // bawang / itlog bits
  addTo(it, bits2, { color: hx("#4a8a3e"), outline: 0.004 });  // dahon ng sibuyas
  for (const sx of [-1, 1]) { // loop ear handles
    dTube(it, x, y, z, s, [sx * 0.5, 0.14, -0.1], [sx * 0.72, 0.2, 0], 0.03, "#2e2e34");
    dTube(it, x, y, z, s, [sx * 0.72, 0.2, 0], [sx * 0.5, 0.14, 0.1], 0.03, "#2e2e34");
  }
  if (dyn) dyn.push({ kind: "smoke", x, y: y + 0.3 * s, z, s: 0.65 * s });
}
// ---- kalabaw: grey body, hump, curved horns, ears, tail, rope + bell ----
function kalabaw(it, x, z, s = 1) { // faces -x (screen right)
  const skin = "#6e747e", skinD = "#565c66", skinL = "#8a9098";
  dEll(it, x, 0, z, s, 0, 1.08, 0, 0.98, 0.52, 0.44, skin, {}, 18);                    // body
  dEll(it, x, 0, z, s, -0.42, 1.48, 0, 0.42, 0.3, 0.36, skin, {}, 14);                 // hump
  dEll(it, x, 0, z, s, 0.15, 0.82, -0.2, 0.8, 0.36, 0.3, skinL, {}, 14);               // belly light
  dTube(it, x, 0, z, s, [-0.78, 1.22, 0], [-1.22, 1.0, 0], 0.24, skin);                // neck
  dEll(it, x, 0, z, s, -1.42, 0.96, 0, 0.36, 0.28, 0.25, skin, {}, 16);                // head
  dEll(it, x, 0, z, s, -1.74, 0.84, 0, 0.2, 0.18, 0.2, skinD, {}, 14);                 // snout
  dEll(it, x, 0, z, s, -1.9, 0.88, -0.09, 0.05, 0.04, 0.045, "#2e2a28", {}, 8);        // nostrils
  dEll(it, x, 0, z, s, -1.9, 0.88, 0.09, 0.05, 0.04, 0.045, "#2e2a28", {}, 8);
  dEll(it, x, 0, z, s, -1.52, 1.06, -0.24, 0.05, 0.055, 0.035, "#1e1a18", { spec: 0.8 }, 9); // eye (camera side)
  dEll(it, x, 0, z, s, -1.52, 1.06, 0.24, 0.05, 0.055, 0.035, "#1e1a18", { spec: 0.8 }, 9);
  for (const sz of [-1, 1]) { // curved horns sweeping out, back, up
    dTube(it, x, 0, z, s, [-1.34, 1.2, sz * 0.16], [-1.28, 1.34, sz * 0.48], 0.07, "#d8cbb2");
    dTube(it, x, 0, z, s, [-1.28, 1.34, sz * 0.48], [-1.02, 1.52, sz * 0.62], 0.055, "#e4d8c0");
    dTube(it, x, 0, z, s, [-1.02, 1.52, sz * 0.62], [-0.78, 1.72, sz * 0.6], 0.038, "#efe4cc");
    dEll(it, x, 0, z, s, -1.22, 1.08, sz * 0.36, 0.16, 0.07, 0.1, skinD, {}, 10);      // ears
  }
  for (const [lx, lz] of [[-0.62, -0.27], [-0.62, 0.27], [0.66, -0.27], [0.66, 0.27]]) {
    dCyl(it, x, 0, z, s, lx, 0.44, lz, 0.115, 0.88, "y", skin, {}, );
    dBox(it, x, 0, z, s, lx - 0.1, lx + 0.12, 0, 0.11, lz - 0.1, lz + 0.1, "#3a3632"); // hooves
  }
  dTube(it, x, 0, z, s, [0.96, 1.32, 0], [1.14, 0.72, 0.06], 0.045, skinD);             // tail
  dCone(it, x, 0, z, s, 1.16, 0.42, 0.06, 0.09, 0.02, 0.34, "#3a3632", {}, 9);          // tail tuft (point down via cone up = brush)
  dTube(it, x, 0, z, s, [-1.78, 0.98, -0.14], [-1.82, 0.72, -0.16], 0.028, "#b89a5e");  // nose rope
  dTube(it, x, 0, z, s, [-1.8, 0.74, -0.15], [-2.15, 0.06, -0.5], 0.026, "#b89a5e");    // lead rope to peg
  dCyl(it, x, 0, z, s, -2.18, 0.14, -0.52, 0.05, 0.3, "y", "#6a4a2e");                  // peg
  dEll(it, x, 0, z, s, -1.05, 0.72, -0.1, 0.09, 0.11, 0.09, "#e8b83a", { spec: 1.1 }, 12); // bell
}

// ---- bahay na konkreto: plaster walls, yero roof, capiz windows, hagdan ----
function concreteHouse(it, x, z, s = 1, opts = {}) {
  const wall = opts.wall || "#f2d8a8", roofCol = opts.roof || "#b84a3a", sign = opts.sign || "BAHAY NI LOLA";
  const body = new Geo(); body.box(x - 1.65 * s, x + 1.65 * s, 0, 2.55 * s, z - 1.15 * s, z + 1.15 * s, 1.7);
  addTo(it, body, { tex: concreteTex(), color: hx(wall), outline: 0.016 });
  dBox(it, x, 0, z, s, -1.72, 1.72, 0, 0.34, -1.22, 1.22, "#8a7a66");                  // base trim
  for (const sx of [-1, 1]) dBox(it, x, 0, z, s, sx * 1.58 - 0.09, sx * 1.58 + 0.09, 0, 2.55, -1.2, -1.08, "#e8e2d4"); // pilasters
  const roof = new Geo(); // ridge along x, gable ends at sides
  roof.hexa([[x - 1.95 * s, 2.5 * s, z + 1.45 * s], [x + 1.95 * s, 2.5 * s, z + 1.45 * s],
             [x + 1.95 * s, 2.5 * s, z - 1.45 * s], [x - 1.95 * s, 2.5 * s, z - 1.45 * s],
             [x - 1.95 * s, 3.55 * s, z], [x + 1.95 * s, 3.55 * s, z], [x + 1.95 * s, 3.55 * s, z], [x - 1.95 * s, 3.55 * s, z]], 0.55);
  addTo(it, roof, { tex: yeroTex(), color: hx(roofCol), outline: 0.016 });
  dBox(it, x, 0, z, s, -1.98, 1.98, 3.5, 3.62, -0.09, 0.09, "#7a3226");                // ridge cap
  // capiz windows (front, -z face) with wood frames + sills + flower boxes
  for (const wx of [-1.02, 1.02]) {
    addTo(it, picQuad(x + wx * s, 1.72 * s, z - 1.17 * s, 0.92 * s, 1.05 * s),
      { tex: capizTex(), color: [1, 1, 1], em: lin("#ffe9b8", 0.32), mode: 2, toonLight: 0, noShadow: true });
    const fr = new Geo();
    fr.box(x + (wx - 0.52) * s, x + (wx + 0.52) * s, 2.28 * s, 2.37 * s, z - 1.22 * s, z - 1.14 * s);
    fr.box(x + (wx - 0.56) * s, x + (wx + 0.56) * s, 1.12 * s, 1.2 * s, z - 1.26 * s, z - 1.12 * s); // sill
    fr.box(x + (wx - 0.52) * s, x + (wx - 0.44) * s, 1.18 * s, 2.3 * s, z - 1.22 * s, z - 1.14 * s);
    fr.box(x + (wx + 0.44) * s, x + (wx + 0.52) * s, 1.18 * s, 2.3 * s, z - 1.22 * s, z - 1.14 * s);
    addTo(it, fr, { color: hx("#5a3c20"), outline: 0.01 });
    dBox(it, x, 0, z, s, wx - 0.42, wx + 0.42, 0.94, 1.12, -1.34, -1.16, "#a85a3a");   // flower box
    const fl = new Geo(); seed(1261 + Math.round(wx * 10));
    for (let i = 0; i < 7; i++) fl.sphere([x + (wx - 0.34 + i * 0.11) * s, 1.2 * s, z - 1.26 * s], 0.055 * s, 8);
    addTo(it, fl, { color: hx("#e87ab8"), outline: 0.005 });
  }
  // door + porch + hagdan steps
  addTo(it, new Geo().box(x - 0.4 * s, x + 0.4 * s, 0.3 * s, 2.15 * s, z - 1.2 * s, z - 1.12 * s, 0.8),
    { tex: woodTex("#7a4a2c", "#33200e", 5, true), color: [1, 1, 1], outline: 0.012 });
  dBox(it, x, 0, z, s, -0.48, 0.48, 2.12, 2.24, -1.24, -1.1, "#5a3c20");               // door header
  const knob = new Geo(); knob.sphere([x + 0.28 * s, 1.22 * s, z - 1.24 * s], 0.05 * s, 10);
  addTo(it, knob, { color: hx("#e8c87a"), spec: 1.2, outline: 0.005 });
  dBox(it, x, 0, z, s, -0.95, 0.95, 0.22, 0.32, -1.95, -1.1, "#b8b0a0");               // porch slab
  for (const sx of [-1, 1]) dCyl(it, x, 0, z, s, sx * 0.85, 1.28, -1.85, 0.06, 2.0, "y", "#8a683e");
  const awn = new Geo(); // slanted porch awning (striped)
  awn.hexa([[x - 1.05 * s, 2.32 * s, z - 1.05 * s], [x + 1.05 * s, 2.32 * s, z - 1.05 * s],
            [x + 1.05 * s, 2.05 * s, z - 2.05 * s], [x - 1.05 * s, 2.05 * s, z - 2.05 * s],
            [x - 1.05 * s, 2.42 * s, z - 1.05 * s], [x + 1.05 * s, 2.42 * s, z - 1.05 * s],
            [x + 1.05 * s, 2.15 * s, z - 2.05 * s], [x - 1.05 * s, 2.15 * s, z - 2.05 * s]], 0.7);
  addTo(it, awn, { tex: awningTex("#c83a3a", "#f4ecd8"), color: [1, 1, 1], outline: 0.01 });
  for (let i = 0; i < 3; i++) dBox(it, x, 0, z, s, -0.55, 0.55, 0, 0.24 - i * 0.075, -2.62 + i * 0.24, -2.38 + i * 0.24, "#a89c8a"); // hagdan
  if (sign) detailSign(it, x, 2.62 * s, z - 1.52 * s, 1.7 * s, 0.34 * s, [sign], "#f4ecd8", "#7a3226");
  // paso (pots) flanking the steps
  for (const dx of [-1.35, 1.35]) {
    dCyl(it, x, 0, z, s, dx, 0.22, -1.55, 0.24, 0.44, "y", "#a85a3a");
    dEll(it, x, 0, z, s, dx, 0.66, -1.55, 0.34, 0.3, 0.3, "#35924c", {}, 11);
    dEll(it, x, 0, z, s, dx - 0.18, 0.54, -1.62, 0.22, 0.2, 0.2, "#57b868", {}, 10);
  }
}
// ---- building row: varied Pinoy colors, awnings, readable Tagalog signage ----
// front faces at z = frontZ (facing -z / camera). Default row reads, screen
// left to right (+x to -x): TINDAHAN NI ALING ROSA | BOTIKA | PAARALAN.
function buildingRow(it, frontZ = 6.4, s = 1, specs = null) {
  const B = specs || [
    { x: 3.55, w: 3.5, h: 3.7, col: "#f6c87a", sign: ["TINDAHAN NI ALING ROSA", ["SARI-SARI · BIGAS · KAPE", 0.62]], signBg: "#b8322c", signFg: "#fff4dc", awn: ["#2a9a6a", "#f4ecd8"], kind: "tindahan" },
    { x: 0, w: 3.3, h: 4.5, col: "#a8d8c8", sign: ["BOTIKA", ["GAMOT · VITAMINS", 0.62]], signBg: "#1e6a4a", signFg: "#ffffff", awn: ["#2a6ac8", "#f4ecd8"], kind: "botika" },
    { x: -3.55, w: 3.5, h: 3.9, col: "#f2e2b8", sign: ["PAARALAN", ["ELEMENTARYA", 0.66]], signBg: "#1e3a5e", signFg: "#ffd36a", awn: ["#c83a3a", "#f4ecd8"], kind: "paaralan" },
  ];
  for (const b of B) {
    const cx = b.x * s, fz = frontZ, depth = 2.3 * s;
    const body = new Geo(); body.box(cx - b.w / 2 * s, cx + b.w / 2 * s, 0, b.h * s, fz, fz + depth, 1.8);
    addTo(it, body, { tex: concreteTex(), color: hx(b.col), outline: 0.016 });
    dBox(it, cx, 0, fz, s, -b.w / 2 - 0.08, b.w / 2 + 0.08, b.h - 0.16, b.h + 0.06, -0.1, depth / s + 0.1, "#e8e2d4"); // parapet
    const roof = new Geo();
    roof.hexa([[cx - (b.w / 2 + 0.15) * s, (b.h + 0.04) * s, fz + depth + 0.15 * s], [cx + (b.w / 2 + 0.15) * s, (b.h + 0.04) * s, fz + depth + 0.15 * s],
               [cx + (b.w / 2 + 0.15) * s, (b.h + 0.04) * s, fz - 0.15 * s], [cx - (b.w / 2 + 0.15) * s, (b.h + 0.04) * s, fz - 0.15 * s],
               [cx - (b.w / 2 + 0.15) * s, (b.h + 0.72) * s, fz + depth / 2], [cx + (b.w / 2 + 0.15) * s, (b.h + 0.72) * s, fz + depth / 2],
               [cx + (b.w / 2 + 0.15) * s, (b.h + 0.72) * s, fz + depth / 2], [cx - (b.w / 2 + 0.15) * s, (b.h + 0.72) * s, fz + depth / 2]], 0.55);
    addTo(it, roof, { tex: yeroTex(), color: hx(b.kind === "botika" ? "#3a7a8a" : "#a84a3a"), outline: 0.014 });
    // upper windows: framed glass / capiz, readable at phone size
    const rows = b.h > 4.1 ? 2 : 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < 3; c++) {
      const wx = cx + (c - 1) * (b.w / 3.1) * s, wy = (b.h - 0.85 - r * 1.15) * s;
      if (r === 0 && c === 1 && b.kind === "botika") { // green cross window sign
        dBox(it, wx, 0, fz, s, -0.34, 0.34, wy / s - 0.42, wy / s + 0.42, -0.1, -0.02, "#ffffff");
        dBox(it, wx, 0, fz, s, -0.11, 0.11, wy / s - 0.32, wy / s + 0.32, -0.14, -0.08, "#1e9a5a", { em: lin("#1e9a5a", 0.35) });
        dBox(it, wx, 0, fz, s, -0.3, 0.3, wy / s - 0.11, wy / s + 0.11, -0.14, -0.08, "#1e9a5a", { em: lin("#1e9a5a", 0.35) });
        continue;
      }
      dBox(it, wx, 0, fz, s, -0.4, 0.4, wy / s - 0.5, wy / s + 0.5, -0.07, -0.01, "#f4ecd8");
      if ((c + r) % 2) addTo(it, picQuad(wx, wy, fz - 0.085 * s, 0.68 * s, 0.88 * s),
        { tex: capizTex(), color: [1, 1, 1], em: lin("#ffe9b8", 0.3), mode: 2, toonLight: 0, noShadow: true });
      else dBox(it, wx, 0, fz, s, -0.34, 0.34, wy / s - 0.44, wy / s + 0.44, -0.1, -0.05, "#8fc0dc", { spec: 0.75, em: lin("#bfe0f2", 0.18) });
      dBox(it, wx, 0, fz, s, -0.03, 0.03, wy / s - 0.44, wy / s + 0.44, -0.12, -0.08, "#f4ecd8"); // mullion
    }
    // sign board (big, auto-fitted) above the shopfront
    detailSign(it, cx, 2.78 * s, fz - 0.14 * s, (b.w - 0.25) * s, 0.78 * s, b.sign, b.signBg, b.signFg);
    dBox(it, cx, 0, fz, s, -b.w / 2 + 0.05, b.w / 2 - 0.05, 2.34, 2.42, -0.16, -0.04, "#5a4a3a"); // sign ledge
    // shopfront opening + door
    dBox(it, cx, 0, fz, s, -b.w / 2 + 0.22, b.w / 2 - 0.22, 0.06, 2.32, -0.06, 0.02, "#3a2e26");
    if (b.kind === "tindahan") { // shelves of goods, sacks of bigas
      const goods = ["#e83a3a", "#f2a81e", "#2a9a6a", "#2a6ac8", "#e87ab8", "#f4ecd8", "#e87a2a"];
      for (let r = 0; r < 3; r++) {
        dBox(it, cx, 0, fz, s, -b.w / 2 + 0.34, 0.55, 0.72 + r * 0.52, 0.78 + r * 0.52, -0.3, -0.1, "#7a5a36");
        for (let i = 0; i < 8; i++) dBox(it, cx, 0, fz, s, -b.w / 2 + 0.42 + i * 0.26, -b.w / 2 + 0.62 + i * 0.26,
          0.78 + r * 0.52, 1.08 + r * 0.52, -0.28, -0.14, goods[(i + r * 2) % 7], { noShadow: true });
      }
      for (let i = 0; i < 3; i++) dEll(it, cx, 0, fz, s, 0.95 + i * 0.02, 0.34 + i * 0.3, -0.42, 0.34, 0.24, 0.26, i % 2 ? "#d8c8a0" : "#b8a27a", {}, 12); // sako
      dBox(it, cx, 0, fz, s, -b.w / 2 + 0.3, 0.7, 0.3, 0.72, -0.62, -0.34, "#8a6238"); // counter
    } else { // glass storefront + door
      dBox(it, cx, 0, fz, s, -b.w / 2 + 0.36, 0.35, 0.35, 2.2, -0.14, -0.08, "#9fc8de", { spec: 0.8, em: lin("#cfe8f4", 0.22) });
      for (let i = 0; i < 3; i++) dBox(it, cx, 0, fz, s, -b.w / 2 + 0.36 + i * 0.62, -b.w / 2 + 0.42 + i * 0.62, 0.35, 2.2, -0.17, -0.13, "#e8e2d4");
      if (b.kind === "botika") { const meds = ["#ffffff", "#e87ab8", "#7ac8e8", "#f2d88a"];
        for (let i = 0; i < 6; i++) dBox(it, cx, 0, fz, s, -1.25 + i * 0.26, -1.05 + i * 0.26, 0.85, 1.18, -0.2, -0.15, meds[i % 4], { noShadow: true }); }
      if (b.kind === "paaralan") detailSign(it, cx - 0.62 * s, 1.55 * s, fz - 0.2 * s, 1.15 * s, 0.34 * s, ["WELCOME"], "#f4ecd8", "#1e3a5e");
    }
    addTo(it, new Geo().box(cx + 0.72 * s, cx + 1.42 * s, 0.04 * s, 2.24 * s, fz - 0.12 * s, fz - 0.04 * s, 0.8),
      { tex: woodTex("#6a4a2e", "#2e1c0c", 5, true), color: [1, 1, 1], outline: 0.011 }); // door
    const dk = new Geo(); dk.sphere([cx + 0.86 * s, 1.1 * s, fz - 0.16 * s], 0.045 * s, 9);
    addTo(it, dk, { color: hx("#e8c87a"), spec: 1.2, outline: 0.005 });
    for (let i = 0; i < 2; i++) dBox(it, cx, 0, fz, s, 0.62, 1.52, 0, 0.16 - i * 0.07, -0.72 + i * 0.26, -0.46 + i * 0.26, "#a89c8a"); // hagdan
    // striped awning over shopfront
    const awn = new Geo();
    awn.hexa([[cx - (b.w / 2 - 0.05) * s, 2.36 * s, fz - 0.05 * s], [cx + (b.w / 2 - 0.05) * s, 2.36 * s, fz - 0.05 * s],
              [cx + (b.w / 2 - 0.05) * s, 2.08 * s, fz - 0.95 * s], [cx - (b.w / 2 - 0.05) * s, 2.08 * s, fz - 0.95 * s],
              [cx - (b.w / 2 - 0.05) * s, 2.46 * s, fz - 0.05 * s], [cx + (b.w / 2 - 0.05) * s, 2.46 * s, fz - 0.05 * s],
              [cx + (b.w / 2 - 0.05) * s, 2.18 * s, fz - 0.95 * s], [cx - (b.w / 2 - 0.05) * s, 2.18 * s, fz - 0.95 * s]], 0.62);
    addTo(it, awn, { tex: awningTex(b.awn[0], b.awn[1]), color: [1, 1, 1], outline: 0.01 });
    dBox(it, cx, 0, fz, s, b.w / 2 - 0.62, b.w / 2 - 0.14, b.h - 1.32, b.h - 0.95, -0.3, -0.04, "#c8ccd4", { spec: 0.5 }); // aircon
  }
  // flag pole in front of PAARALAN (screen right, -x end)
  const fx = -5.45 * s, fz2 = frontZ - 0.85 * s;
  dCyl(it, fx, 0, fz2, s, 0, 2.1, 0, 0.045, 4.2, "y", "#c8ccd4", { spec: 0.8 });
  dEll(it, fx, 0, fz2, s, 0, 4.28, 0, 0.07, 0.07, 0.07, "#e8c87a", { spec: 1.1 }, 10);
  dBox(it, fx, 0, fz2, s, -0.78, -0.04, 3.86, 4.14, -0.02, 0.02, "#2a4a9a");           // watawat: blue stripe
  dBox(it, fx, 0, fz2, s, -0.78, -0.04, 3.58, 3.86, -0.02, 0.02, "#c8322c");           // red stripe
  dBox(it, fx, 0, fz2, s, -0.34, -0.04, 3.68, 4.04, -0.035, -0.015, "#ffffff");        // white triangle (block)
  dEll(it, fx, 0, fz2, s, -0.2, 3.86, -0.045, 0.055, 0.055, 0.02, "#f2c94c", { em: lin("#f2c94c", 0.4) }, 9); // araw
}
// ---- bukid: palayan rows (green + gold), pilapil, patubig, panakot ----
function palayRows(it, x0, x1, z0, z1, colA, colB, sd) {
  const gA = new Geo(), gB = new Geo(); seed(sd);
  for (let z = z0; z < z1; z += 0.55) for (let x = x0; x < x1; x += 0.52) {
    const jx = x + (rnd() - 0.5) * 0.22, jz = z + (rnd() - 0.5) * 0.24, sc = 0.85 + rnd() * 0.5;
    (rnd() < 0.5 ? gA : gB).cone([jx, 0.03, jz], 0.16 * sc, 0.03, 0.5 * sc, 7);
    (rnd() < 0.5 ? gB : gA).cone([jx + 0.11, 0.03, jz + 0.06], 0.11 * sc, 0.025, 0.4 * sc, 7);
  }
  addTo(it, gA, { color: hx(colA), outline: 0.005 });
  addTo(it, gB, { color: hx(colB), outline: 0.005 });
}
function bukidDetail(it, dyn = null) {
  TX.bukidG = grassTex("#5c8a46", "#3e6a34", 1301);
  TX.mudD = dirtTex("#7a5c3a", 1302);
  TX.waterD = ctex(512, 512, (g) => { g.fillStyle = "#3a7a8c"; g.fillRect(0, 0, 512, 512); seed(1303);
    for (let i = 0; i < 240; i++) { g.strokeStyle = `rgba(${rnd() < 0.65 ? "215,240,252" : "22,62,80"},${0.14 + rnd() * 0.22})`;
      g.lineWidth = 2 + rnd() * 3; const x = rnd() * 512, y = rnd() * 512;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 24, y - 5, x + 52 + rnd() * 34, y); g.stroke(); } });
  addTo(it, new Geo().box(-24, 24, -0.07, -0.02, -8, 34, 5), { tex: TX.bukidG, color: [1, 1, 1] });
  // paddy water sheets: green plot (screen left, +x) and gold/hinog plot (-x)
  for (const [x0, x1, tint] of [[0.45, 12, [0.9, 1.05, 0.9]], [-12, -0.45, [1.08, 1.0, 0.82]]]) {
    const wq = new Geo(); wq.quad([x1, 0.02, 3.3], [x0, 0.02, 3.3], [x0, 0.02, 26], [x1, 0.02, 26], [[0, 0], [8, 0], [8, 15], [0, 15]]);
    addTo(it, wq, { tex: TX.waterD, color: tint, spec: 1.4, rough: 0.15, noShadow: true });
  }
  palayRows(it, 0.75, 8.5, 3.7, 17, "#4f9a3f", "#6cb84c", 1311);        // berdeng palay
  palayRows(it, -8.5, -0.75, 3.7, 17, "#d8a83a", "#eec95e", 1312);      // hinog na palay (ginto)
  // pilapil bunds: centre walkway + cross bunds + side bunds
  addTo(it, new Geo().box(-0.3, 0.3, -0.02, 0.2, 1.2, 26, 1.1), { tex: TX.mudD, color: [1, 1, 1], outline: 0.01 });
  addTo(it, new Geo().box(-0.2, 0.2, 0.2, 0.24, 1.2, 26, 1.1), { tex: TX.mudD, color: [0.85, 0.82, 0.76], outline: 0.006 });
  for (const z of [7.6, 12.4, 18]) addTo(it, new Geo().box(-12, 12, -0.02, 0.16, z - 0.28, z + 0.28, 2.2), { tex: TX.mudD, color: [0.96, 0.96, 0.96], outline: 0.008 });
  for (const x of [-6.2, 6.2]) addTo(it, new Geo().box(x - 0.28, x + 0.28, -0.02, 0.15, 3.3, 26, 2.2), { tex: TX.mudD, color: [0.93, 0.93, 0.93], outline: 0.008 });
  grassTufts(it, 1313, 70, -6, 6, 3.5, 12, "#4a8a3e", 0.55);
  // patubig: irrigation channel across the foreground with gate + bamboo pipe
  const ch = new Geo(); ch.quad([9, 0.045, 2.15], [-9, 0.045, 2.15], [-9, 0.045, 3.15], [9, 0.045, 3.15], [[9, 0], [0, 0], [0, 1], [9, 1]]);
  addTo(it, ch, { tex: TX.waterD, color: [1.06, 1.06, 1.06], spec: 1.6, rough: 0.12, noShadow: true });
  for (const z of [2.02, 3.28]) addTo(it, new Geo().box(-9, 9, -0.02, 0.17, z - 0.14, z + 0.14, 1.6), { tex: TX.mudD, color: [1, 1, 1], outline: 0.009 });
  const gate = new Geo();
  for (let i = 0; i < 4; i++) gate.box(1.1 + i * 0.32, 1.36 + i * 0.32, 0.02, 0.6, 2.58, 2.68);
  gate.box(0.94, 2.46, 0.52, 0.65, 2.56, 2.7);
  for (const x of [0.9, 2.5]) gate.box(x - 0.07, x + 0.07, -0.04, 0.82, 2.54, 2.72);
  addTo(it, gate, { color: hx("#7a5a36"), outline: 0.011 });
  const pipe = new Geo(); pipe.cyl([2.1, 0.36, 2.65], 0.11, 2.6, "x", 12);
  addTo(it, pipe, { color: hx("#a8b06a"), outline: 0.01 });                            // kawayan pipe
  const fall = new Geo(); fall.box(3.32, 3.48, 0.05, 0.34, 2.56, 2.74);
  addTo(it, fall, { color: hx("#cfeaf8"), em: lin("#bfe4f8", 0.4), noShadow: true });   // buhos ng tubig
  if (dyn) { dyn.push({ kind: "water", x: -2.4, y: 0.07, z: 2.65, s: 0.9 }, { kind: "water", x: 3.4, y: 0.07, z: 2.65, s: 0.7 },
                      { kind: "water", x: 3.2, y: 0.05, z: 6.4, s: 1.1 }, { kind: "water", x: -3.4, y: 0.05, z: 9.5, s: 1.2 }); }
  // panakot (scarecrow) in the gold plot
  const px = -3.1, pz = 8.6;
  dCyl(it, px, 0, pz, 1, 0, 0.85, 0, 0.05, 1.7, "y", "#6a4a2e");
  dTube(it, px, 0, pz, 1, [-0.72, 1.42, 0], [0.72, 1.34, 0], 0.04, "#6a4a2e");
  dBox(it, px, 0, pz, 1, -0.34, 0.34, 0.82, 1.52, -0.09, 0.09, "#c83a3a");              // kamiseta
  dBox(it, px, 0, pz, 1, -0.72, -0.3, 1.26, 1.5, -0.08, 0.08, "#c83a3a");
  dBox(it, px, 0, pz, 1, 0.3, 0.72, 1.2, 1.44, -0.08, 0.08, "#c83a3a");
  dEll(it, px, 0, pz, 1, 0, 1.72, 0, 0.21, 0.23, 0.2, "#e8d8a8", {}, 12);              // ulo (sako)
  dCyl(it, px, 0, pz, 1, 0, 1.92, 0, 0.36, 0.045, "y", "#d8b86a");                      // salakot brim
  dCone(it, px, 0, pz, 1, 0, 1.93, 0, 0.24, 0.03, 0.2, "#c8a452", {}, 14);
  const straw = new Geo(); seed(1314);
  for (let i = 0; i < 16; i++) straw.cyl([px + (rnd() - 0.5) * 1.3, 0.75 + rnd() * 0.5, pz - 0.12], 0.016, 0.4, "y", 5);
  addTo(it, straw, { color: hx("#e8c95e"), outline: 0.004 });                           // dayami
}

// ---- sample sets: detailmain / detailbukid / detailkaldero / detailbuilding ----
function buildDetailMain() { // kubo + concrete house + building row + puno + bato + kaldero fg + ulap
  const it = [], dyn = []; seed(1401);
  addTo(it, new Geo().box(-22, 22, -0.07, -0.02, -8, 30, 5), { tex: grassTex("#63a04c", "#43743a", 1402), color: [1, 1, 1] });
  addTo(it, flatQuad(0, 0.012, 3.4, 1.7, 13), { tex: dirtTex("#c8a878", 1403), color: [1, 1, 1] }); // daang lupa
  buildingRow(it, 14.6, 0.82);                                                          // malayong building row
  kuboHouse(it, 2.85, 9.3, 0.92);                                                       // bahay kubo (screen left)
  concreteHouse(it, -2.9, 9.5, 0.98);                                                   // bahay na konkreto (screen right)
  punoDetail(it, 3.55, 6.1, 1.0, 1411);
  palmTree(it, -4.3, 6.6, 0.95); bananaPlant(it, 4.5, 8.2, 0.9); bananaPlant(it, -4.6, 8.6, 0.8);
  rockCluster(it, -1.82, 1.85, 1.05, 1412);                                             // bato foreground (screen right)
  const seat = kalanDetail(it, 1.52, 2.05, 1.12, dyn);                                   // kaldero foreground (screen left)
  kaldero(it, 1.52, seat, 2.05, 1.12, dyn);
  bunting(it, -4.4, 4.4, 4.15, 5.4, 0.55, 16);
  grassTufts(it, 1413, 90, -6, 6, 0.4, 8, "#4a8a3e", 1.15);
  flowers(it, 1414, 34, -5.5, 5.5, 0.6, 7.5);
  chicken(it, -1.35, 4.6, 0.8, 1); chicken(it, 2.5, 5.2, 0.7, -1);
  cloudPuffs(it, 1415, 5, 9.2, 21);
  dyn.push({ kind: "clouds", x: 0, y: 9.6, z: 20, s: 1 });
  SETS.detailmain = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.detailmain.env.shadowCenter = [0, 0, 4]; SETS.detailmain.env.shadowExtent = 13;
}
function buildDetailBukid() { // palayan/pilapil/patubig/kubo/kalabaw/puno/ulap
  const it = [], dyn = []; seed(1421);
  bukidDetail(it, dyn);
  const hills = new Geo(); hills.cone([-15, -0.1, 34], 12, 0.6, 6, 14); hills.cone([14, -0.1, 36], 14, 0.6, 7, 14); hills.cone([0, -0.1, 40], 16, 0.6, 5, 14);
  addTo(it, hills, { color: hx("#4a7a58"), outline: 0.018 });
  kuboHouse(it, 3.6, 11.2, 0.88);
  punoDetail(it, -4.7, 9.8, 1.05, 1422);
  palmTree(it, 5.4, 13.5, 1.05); palmTree(it, -6.2, 14.5, 1.15);
  kalabaw(it, -1.38, 5.15, 0.9);                                                        // kalabaw sa pilapil/gold plot edge
  rockCluster(it, 2.3, 1.35, 0.72, 1423);
  flowers(it, 1424, 22, -5, 5, 0.5, 2.0);
  cloudPuffs(it, 1425, 6, 9.6, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.2, z: 22, s: 1.1 });
  SETS.detailbukid = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.detailbukid.env.shadowCenter = [0, 0, 5]; SETS.detailbukid.env.shadowExtent = 14;
}
function buildDetailKaldero() { // close: kaldero + kawali on kalan, apoy/usok
  const it = [], dyn = []; seed(1431);
  addTo(it, new Geo().box(-20, 20, -0.07, -0.02, -8, 26, 5), { tex: dirtTex("#9a7f56", 1432), color: [1, 1, 1] });
  addTo(it, flatQuad(0, 0.012, 6.4, 22, 9), { tex: grassTex("#5c9a4a", "#3e7034", 1433), color: [1, 1, 1] });
  const fence = new Geo();
  for (let x = -7; x <= 7; x += 0.55) fence.cyl([x, 0.72, 7.6], 0.09, 1.45, "y", 8);
  fence.box(-7.2, 7.2, 0.52, 0.62, 7.48, 7.56); fence.box(-7.2, 7.2, 1.1, 1.2, 7.48, 7.56);
  addTo(it, fence, { color: hx("#b39a5e"), outline: 0.008 });
  kuboHouse(it, 3.3, 10.6, 0.85);
  punoDetail(it, -3.9, 7.4, 0.95, 1434);
  bananaPlant(it, 3.1, 6.4, 0.95); bananaPlant(it, -2.9, 6.0, 0.8);
  const seatK = kalanDetail(it, -0.62, 3.35, 1.38, dyn);
  kaldero(it, -0.62, seatK, 3.35, 1.38, dyn);                                           // kaldero (screen right)
  const seatW = kalanDetail(it, 1.05, 3.0, 1.08, dyn);
  kawaliDetail(it, 1.05, seatW, 3.0, 1.08, dyn);                                       // kawali (screen left)
  // mesa na kahoy with gulay + plato (screen-left mid)
  const mesa = new Geo(); mesa.box(1.55, 2.75, 0.62, 0.7, 4.3, 5.0);
  for (const [lx, lz] of [[1.65, 4.4], [2.65, 4.4], [1.65, 4.9], [2.65, 4.9]]) mesa.box(lx - 0.05, lx + 0.05, 0, 0.62, lz - 0.05, lz + 0.05);
  addTo(it, mesa, { tex: woodTex("#8a5c34", "#38200e", 4), color: [1, 1, 1], outline: 0.011 });
  dEll(it, 1.95, 0, 4.62, 1, 0, 0.82, 0, 0.3, 0.16, 0.26, "#b89a5e", {}, 12);           // bilao/basket of gulay
  const gulay = new Geo(); seed(1435);
  for (let i = 0; i < 9; i++) gulay.ellip([1.95 + (rnd() - 0.5) * 0.4, 0.98, 4.62 + (rnd() - 0.5) * 0.3], [0.09, 0.07, 0.08], 8);
  addTo(it, gulay, { color: hx("#4a9a3e"), outline: 0.006 });
  dCyl(it, 2.5, 0, 4.6, 1, 0, 0.73, 0, 0.2, 0.035, "y", "#f4f2ec", { spec: 0.6 });       // plato
  const woodpile = new Geo();
  for (let i = 0; i < 5; i++) woodpile.cyl([-2.15, 0.11 + Math.floor(i / 3) * 0.19, 3.1 + (i % 3) * 0.24], 0.085, 0.9, "x", 10);
  addTo(it, woodpile, { color: hx("#6a4630"), outline: 0.01 });                         // panggatong
  rockCluster(it, -2.3, 1.7, 0.66, 1436);
  grassTufts(it, 1437, 60, -5.5, 5.5, 0.4, 6.5, "#4a8a3e", 1.7);
  flowers(it, 1438, 20, -5, 5, 4.8, 7);
  chicken(it, 2.35, 2.2, 0.75, -1);
  cloudPuffs(it, 1439, 5, 9.0, 20);
  dyn.push({ kind: "clouds", x: 0, y: 9.4, z: 19, s: 1 });
  SETS.detailkaldero = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.detailkaldero.env.shadowCenter = [0, 0, 3.4]; SETS.detailkaldero.env.shadowExtent = 11;
}
function buildDetailBuilding() { // building row close with signage + street (jeep passes here)
  const it = [], dyn = []; seed(1441);
  addTo(it, flatQuad(0, -0.03, 8, 44, 22), { tex: grassTex("#639a4e", "#43743a", 1442), color: [1, 1, 1] });
  addTo(it, flatQuad(0, 0.0, 3.55, 44, 3.7), { tex: plainTex("#4a4a52", 7000, 0.14), color: [1, 1, 1] }); // kalsada
  const line = new Geo(); for (let i = -8; i < 9; i++) line.box(i * 1.6 - 0.42, i * 1.6 + 0.42, 0.012, 0.03, 3.5, 3.68);
  addTo(it, line, { color: hx("#f4ecd8"), noShadow: true });                            // guhit ng kalsada
  addTo(it, flatQuad(0, 0.018, 5.85, 44, 1.15), { tex: plainTex("#b8b0a0", 5000, 0.12), color: [1, 1, 1] }); // bangketa
  const curb = new Geo(); curb.box(-14, 14, 0, 0.09, 5.24, 5.36);
  addTo(it, curb, { color: hx("#8a8478"), outline: 0.006 });
  buildingRow(it, 6.45, 1);
  punoDetail(it, -4.9, 6.0, 0.92, 1443);
  palmTree(it, 5.1, 6.2, 0.9);
  rockCluster(it, 4.15, 5.75, 0.6, 1444);
  bunting(it, -4.6, 4.6, 4.95, 5.3, 0.5, 16);
  // poste ng kuryente + wires (screen left)
  dCyl(it, 5.6, 0, 5.9, 1, 0, 2.6, 0, 0.09, 5.2, "y", "#6a5a48");
  dBox(it, 5.6, 0, 5.9, 1, -0.75, 0.75, 4.72, 4.84, -0.05, 0.05, "#6a5a48");
  for (const wy of [4.78, 4.55]) for (let i = 0; i < 8; i++) {
    const x0 = 5.6 - i * 1.55, x1 = 5.6 - (i + 1) * 1.55;
    dTube(it, 0, 0, 0, 1, [x0, wy - Math.sin(i / 8 * 3.14) * 0.16, 5.9], [x1, wy - Math.sin((i + 1) / 8 * 3.14) * 0.16, 5.9], 0.018, "#2e2a28");
  }
  grassTufts(it, 1445, 36, -6, 6, 6.5, 7.5, "#4a8a3e", 0.4);
  cloudPuffs(it, 1446, 5, 9.4, 21);
  dyn.push({ kind: "clouds", x: 0, y: 9.8, z: 20, s: 1 });
  SETS.detailbuilding = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.detailbuilding.env.shadowCenter = [0, 0, 4.2]; SETS.detailbuilding.env.shadowExtent = 13;
}

// ===== Daniel 2026-12-19: everyday animals (mga hayop na makikita araw-araw) =====
// True-to-type, side profile, instantly readable at phone size, with motion.
// Additive/opt-in only: nothing below changes ep2/ep3/ep4/epveh/epdetail sets
// or the generated characters. The old static kalabaw()/chicken() builders are
// untouched; the animalXxx builders below supersede them for new episodes.
//
// API (all builders share one signature):
//   animalIbon(list, cx, cz, s, opt)   // also: animalKalabaw, animalKabayo,
//   animalBaka, animalManok, animalIsda, animalPato, animalAso, animalPusa,
//   animalKambing, animalBaboy, animalPalaka, animalParuparo, animalTutubi
//   ANIMALS = { ibon, kalabaw, kabayo, baka, manok, isda, pato, aso, pusa,
//               kambing, baboy, palaka, paruparo, tutubi }  // dispatch by name
// Animals face -x (screen right, same as vehicles/kalabaw); opt.flip faces +x.
// Origin is ground centre under the body (y=0 = lupa/tubig surface), s scales
// the whole animal (s=1 is roughly life-size next to the cast, slightly
// cartoon-big for small animals so they read at phone size).
// opt: { t: seconds (drives all motion), pose, flip, cy: base height,
//        phase: motion phase offset, speed: motion speed multiplier,
//        col: main colour override, hen: true (manok), white: true (pato),
//        saddle/rope/collar/mud: species extras }
// Poses: "stand" (idle: tail/ear/breath micro-motion), "walk" (leg cycle +
// head bob; pair with moving cx for travel, match speed so it never slides),
// "graze" (head down to damo, slow sway), "peck" (manok/ibon), "swim"
// (pato/isda: bob + paddle/tail wiggle), "fly" (ibon/paruparo/tutubi: wing
// flap), "perch" (ibon on a branch), "sit" (aso/pusa), "hop" (palaka),
// "root" (baboy nguso sa lupa), "waddle" (pato lakad).
// Use in a shot (per-frame, meshes are cached unit shapes, no GL leak):
//   extra: (lt, u, list) => {
//     animalManok(list, 0.8 - u * 1.6, 3.4, 0.95, { t: lt, pose: "walk" });
//     animalPato(list, -1.5, 4.3, 0.9, { t: lt, pose: "swim", cy: 0.05 });
//   }
// or bake a still pose into a set: animalBaka(it, -0.6, 4.2, 1, { t: 0.6, pose: "graze" });
// Sample places (animals added per shot via extra): anibukid (palayan),
// anipastulan, anibakuran (may pond), aniilog, anipuno, anibahay,
// anikulungan, anigarden. Sample episode: episodes/epanimal.
let _aM = null;
function aMeshes() { // cached unit shapes, transformed per part per frame
  if (_aM) return _aM;
  const ell = new Geo(); ell.ellip([0, 0, 0], [1, 1, 1], 18);
  const box = new Geo(); box.box(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5);
  const cyl = new Geo(); cyl.cyl([0, 0, 0], 1, 1, "y", 14);
  const cone = new Geo(); cone.cone([0, -0.5, 0], 1, 0.001, 1, 14); // tip +y
  const coneF = new Geo(); coneF.cone([0, -0.5, 0], 1, 0.42, 1, 14); // tapered tube
  return (_aM = { ell: mesh(ell), box: mesh(box), cyl: mesh(cyl), cone: mesh(cone), coneF: mesh(coneF) });
}
const aMat = (col, extra = {}) => ({ color: typeof col === "string" ? hx(col) : col, outline: 0.01, ...extra });
function aRoot(cx, cz, s, opt = {}) {
  return M4.trs([cx, opt.cy || 0, cz], (opt.flip ? Math.PI : 0) + (opt.yaw || 0), [s, s, s], opt.pitch || 0, opt.tilt || 0);
}
function aPart(L, R, kind, x, y, z, sx, sy, sz, col, extra = {}, rot = {}) {
  L.push({ mesh: aMeshes()[kind], model: M4.mul(R, M4.trs([x, y, z], rot.ry || 0, [sx, sy, sz], rot.rx || 0, rot.rz || 0)), mat: aMat(col, extra) });
}
const aEll = (L, R, x, y, z, rx, ry, rz, col, extra, rot) => aPart(L, R, "ell", x, y, z, rx, ry, rz, col, extra, rot);
const aBox = (L, R, x, y, z, sx, sy, sz, col, extra, rot) => aPart(L, R, "box", x, y, z, sx, sy, sz, col, extra, rot);
const aCyl = (L, R, x, y, z, r, h, col, extra, rot) => aPart(L, R, "cyl", x, y, z, r, h, r, col, extra, rot);
const aCone = (L, R, x, y, z, r, h, col, extra, rot) => aPart(L, R, "cone", x, y, z, r, h, r, col, extra, rot);
// tube between local points a->b (legs, neck, tail, horns, whiskers)
function aTube(L, R, a, b, r, col, extra = {}, taper = false) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 0.01;
  const rz = Math.atan2(-dx, dy), rx = Math.atan2(dz, Math.hypot(dx, dy));
  aPart(L, R, taper ? "coneF" : "cyl", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, len, r, col, extra, { rx, rz });
}
// rotate point p around pivot: Z = head pitch (graze/peck), Y = tail wag, X = wing flap
const aRotZ = (p, piv, a) => { const dx = p[0] - piv[0], dy = p[1] - piv[1], c = Math.cos(a), s = Math.sin(a); return [piv[0] + dx * c - dy * s, piv[1] + dx * s + dy * c, p[2]]; };
const aRotY = (p, piv, a) => { const dx = p[0] - piv[0], dz = p[2] - piv[2], c = Math.cos(a), s = Math.sin(a); return [piv[0] + dx * c + dz * s, p[1], piv[2] - dx * s + dz * c]; };
const aRotX = (p, piv, a) => { const dy = p[1] - piv[1], dz = p[2] - piv[2], c = Math.cos(a), s = Math.sin(a); return [p[0], piv[1] + dy * c - dz * s, piv[2] + dy * s + dz * c]; };
function aEye(L, R, x, y, z, r = 0.038) { // mata + kislap, both sides get one
  aEll(L, R, x, y, z, r, r * 1.08, r * 0.55, "#1c1611", { spec: 0.9, outline: 0.004 });
  aEll(L, R, x - r * 0.32, y + r * 0.38, z - Math.sign(z || -1) * r * 0.42, r * 0.34, r * 0.34, r * 0.2, "#ffffff", { em: lin("#ffffff", 0.85), noShadow: true, outline: 0 });
}
const aPh = (opt, k = 1) => (opt.t || 0) * (opt.speed || 1) * k + (opt.phase || 0);
// walk leg swing: [angle, lift]; lift peaks mid forward-swing so feet clear ground
const aSwing = (ph, amp = 0.46, lift = 0.1) => [Math.sin(ph) * amp, Math.max(0, -Math.cos(ph)) * lift];
// articulated leg: hip -> knee (bend) -> foot; foot kinds: hoof|paw|web|toe|none
function aLeg(L, R, hip, len, r, col, swing = 0, lift = 0, foot = "hoof", footCol = "#3a322c", bend = -0.035) {
  const fx = hip[0] + Math.sin(swing) * len * 0.94, fy = Math.max(0.015, hip[1] - len * Math.cos(swing)) + lift;
  const knee = [(hip[0] + fx) / 2 + bend, (hip[1] + fy) / 2 + 0.01, hip[2]];
  aTube(L, R, hip, knee, r, col, {}, true);
  aTube(L, R, knee, [fx, fy + 0.02, hip[2]], r * 0.72, col, {}, true);
  if (foot === "hoof") { aBox(L, R, fx - 0.015, 0.045 + lift, hip[2] - r * 0.55, 0.13, 0.09, r * 0.95, footCol); aBox(L, R, fx - 0.015, 0.045 + lift, hip[2] + r * 0.55, 0.13, 0.09, r * 0.95, footCol); }
  else if (foot === "paw") { aEll(L, R, fx - 0.03, 0.04 + lift, hip[2], 0.085, 0.045, 0.06, footCol); for (let i = -1; i <= 1; i++) aEll(L, R, fx - 0.1, 0.035 + lift, hip[2] + i * 0.04, 0.035, 0.03, 0.026, footCol); }
  else if (foot === "web") { aEll(L, R, fx - 0.05, 0.025 + lift, hip[2], 0.13, 0.022, 0.085, footCol); }
  else if (foot === "toe") { for (const a of [-0.55, 0, 0.55]) aTube(L, R, [fx, 0.03 + lift, hip[2]], [fx - Math.cos(a) * 0.13, 0.015 + lift, hip[2] + Math.sin(a) * 0.11], 0.016, footCol); aTube(L, R, [fx, 0.03 + lift, hip[2]], [fx + 0.08, 0.015 + lift, hip[2]], 0.014, footCol); }
  return [fx, fy, hip[2]];
}
// quadruped legs with diagonal-pair walk cycle; hips: [[x,z] front, [x,z] hind]
function aQuadLegs(L, R, opt, hipY, len, r, col, foot, footCol, fx, hx2, spread, bendF = -0.04, bendH = 0.05) {
  const walk = opt.pose === "walk", ph = aPh(opt, 5.2);
  const legs = [[fx, -spread, 0, bendF], [fx, spread, Math.PI, bendF], [hx2, -spread, Math.PI, bendH], [hx2, spread, 0, bendH]];
  for (const [lx, lz, off, bend] of legs) {
    const [sw, lift] = walk ? aSwing(ph + off, 0.42, 0.09) : [0, 0];
    aLeg(L, R, [lx, hipY, lz], len, r, col, sw, lift, foot, footCol, bend);
  }
}
const aBob = (opt, amp = 0.02) => opt.pose === "walk" ? Math.abs(Math.sin(aPh(opt, 5.2))) * amp : Math.sin(aPh(opt, 1.7)) * 0.006; // hinga / lakad bob

// ---- IBON (maya-style songbird): fly flap / perch / stand / peck ----
function animalIbon(L, cx, cz, s = 1, opt = {}) {
  const t = opt.t || 0, pose = opt.pose || "perch";
  const body = opt.col || "#2e7ac2", wing = "#1e4a8a", belly = "#f6ead2", accent = "#f2a81e";
  const fly = pose === "fly", R = aRoot(cx, cz, s, { ...opt, tilt: (opt.tilt || 0) + (fly ? 0.32 + Math.sin(aPh(opt, 14)) * 0.05 : pose === "perch" ? -0.38 : -0.12) });
  const bob = fly ? Math.sin(aPh(opt, 14)) * 0.035 : 0;
  // buntot: long tail feathers fanning back
  for (let i = -1; i <= 1; i++) aEll(L, R, 0.52, 0.34 + bob, i * 0.055, 0.34, 0.035, 0.055, i === 0 ? wing : "#2a5fa8", {}, { rz: fly ? 0.12 : 0.55, ry: i * 0.13 });
  aEll(L, R, 0, 0.42 + bob, 0, 0.4, 0.3, 0.27, body);                                   // katawan
  aEll(L, R, -0.1, 0.33 + bob, 0, 0.32, 0.22, 0.22, belly);                             // dibdib
  // pakpak: flap in fly, folded on the sides when perched
  const flap = fly ? Math.sin(aPh(opt, 14)) * 0.95 : 0;
  for (const sz of [-1, 1]) {
    if (fly) {
      const sh = [0.02, 0.52 + bob, sz * 0.16];
      const mid = aRotX([0.06, 0.56 + bob, sz * 0.62], sh, sz * flap), tip = aRotX([0.14, 0.58 + bob, sz * 1.08], sh, sz * flap * 1.18);
      aEll(L, R, mid[0], mid[1], mid[2], 0.3, 0.045, 0.5, wing, {}, { rx: sz * flap, rz: 0.1 });
      aEll(L, R, tip[0], tip[1], tip[2], 0.22, 0.035, 0.42, "#2a5fa8", {}, { rx: sz * flap * 1.18, rz: 0.22 });
      aEll(L, R, mid[0] - 0.05, mid[1] + 0.03, mid[2], 0.2, 0.04, 0.34, accent, {}, { rx: sz * flap }); // wing bar
    } else {
      aEll(L, R, 0.1, 0.46 + bob, sz * 0.24, 0.34, 0.17, 0.07, wing, {}, { rz: 0.5 });
      aEll(L, R, 0.02, 0.52 + bob, sz * 0.27, 0.2, 0.09, 0.05, accent, {}, { rz: 0.5 });
      aEll(L, R, 0.3, 0.3 + bob, sz * 0.2, 0.24, 0.08, 0.05, "#2a5fa8", {}, { rz: 0.62 }); // feather tips
    }
  }
  // ulo: head bob / peck around neck pivot
  const piv = [-0.3, 0.58 + bob, 0];
  const peck = pose === "peck" ? 0.25 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(aPh(opt, 6.4)), 2) : Math.sin(aPh(opt, 2.3)) * 0.07;
  const hp = (p) => aRotZ(p, piv, peck);
  let p = hp([-0.46, 0.74 + bob, 0]); aEll(L, R, p[0], p[1], p[2], 0.21, 0.2, 0.18, body);          // ulo
  p = hp([-0.52, 0.66 + bob, 0]); aEll(L, R, p[0], p[1], p[2], 0.15, 0.13, 0.14, belly);           // pisngi
  p = hp([-0.42, 0.94 + bob, 0]); aEll(L, R, p[0], p[1], p[2], 0.16, 0.07, 0.05, wing, {}, { rz: 0.7 }); // crest
  p = hp([-0.72, 0.7 + bob, 0]); aCone(L, R, p[0], p[1], p[2], 0.07, 0.26, accent, {}, { rz: Math.PI / 2 + peck }); // tuka
  for (const sz of [-1, 1]) { p = hp([-0.56, 0.79 + bob, sz * 0.155]); aEye(L, R, p[0], p[1], p[2], 0.045); }
  // paa: grip when perched, tucked when flying
  if (!fly) for (const sz of [-1, 1]) {
    aTube(L, R, [-0.05, 0.22, sz * 0.1], [-0.05, 0.03, sz * 0.1], 0.022, "#8a6a4a");
    for (const a of [-0.6, 0, 0.6]) aTube(L, R, [-0.05, 0.03, sz * 0.1], [-0.05 - Math.cos(a) * 0.11, 0.005, sz * 0.1 + Math.sin(a) * 0.09], 0.013, "#8a6a4a");
  } else for (const sz of [-1, 1]) aEll(L, R, 0.12, 0.16 + bob, sz * 0.09, 0.12, 0.05, 0.05, "#8a6a4a", {}, { rz: 0.4 });
}

// ---- KALABAW (carabao): curved horns, bell, nose rope, tail swish, graze ----
function animalKalabaw(L, cx, cz, s = 1, opt = {}) {
  const skin = opt.col || "#868d96", skinD = "#5f656e", skinL = "#9aa0a8", horn = "#ddd0b4";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.015) });
  const graze = opt.pose === "graze" ? 0.62 + Math.sin(aPh(opt, 0.9)) * 0.07 : Math.sin(aPh(opt, 1.4)) * 0.045;
  aQuadLegs(L, R, opt, 0.78, 0.78, 0.115, skin, "hoof", "#37322e", -0.6, 0.64, 0.27);
  aEll(L, R, 0, 1.08, 0, 0.98, 0.52, 0.44, skin);                                        // katawan
  aEll(L, R, -0.4, 1.46, 0, 0.44, 0.3, 0.36, skin);                                      // umbok (hump)
  aEll(L, R, 0.18, 0.8, 0, 0.78, 0.34, 0.36, skinL);                                     // tiyan
  aEll(L, R, -0.82, 0.92, 0, 0.3, 0.42, 0.3, skinD);                                     // dewlap
  for (let i = 0; i < 4; i++) aEll(L, R, -0.5 + i * 0.34, 1.52 - Math.abs(i - 1) * 0.05, 0, 0.17, 0.07, 0.2, skinD); // likod ridge
  // buntot: swish side to side
  const wag = Math.sin(aPh(opt, 2.6)) * 0.5, tb = [0.95, 1.34, 0];
  const t1 = aRotY([1.12, 0.85, 0], tb, wag), t2 = aRotY([1.16, 0.48, 0], tb, wag * 1.25);
  aTube(L, R, tb, t1, 0.042, skinD, {}, true); aTube(L, R, t1, t2, 0.034, skinD, {}, true);
  aEll(L, R, t2[0], t2[1] - 0.1, t2[2], 0.075, 0.17, 0.075, "#37322e");                  // tuft
  // ulo + leeg around shoulder pivot (graze lowers the whole head)
  const piv = [-0.72, 1.24, 0], hp = (p) => aRotZ(p, piv, graze);
  aTube(L, R, piv, hp([-1.24, 1.02, 0]), 0.25, skin, {}, true);                          // leeg
  let p = hp([-1.44, 0.97, 0]); aEll(L, R, p[0], p[1], p[2], 0.37, 0.29, 0.26, skin, {}, { rz: graze });   // ulo
  p = hp([-1.76, 0.85, 0]); aEll(L, R, p[0], p[1], p[2], 0.21, 0.19, 0.21, skinD, {}, { rz: graze });      // nguso
  for (const sz of [-1, 1]) {
    p = hp([-1.93, 0.89, sz * 0.09]); aEll(L, R, p[0], p[1], p[2], 0.05, 0.042, 0.045, "#2b2724", { outline: 0.004 }); // butas ilong
    p = hp([-1.55, 1.08, sz * 0.24]); aEye(L, R, p[0], p[1], p[2], 0.042);
    // sungay: big crescent sweeping out, back, up (segmented, tapered, ridged)
    const flick = Math.pow(Math.max(0, Math.sin(aPh(opt, 0.8) + sz)), 8) * 0.16;
    const ear = hp([-1.24, 1.06, sz * 0.38]); aEll(L, R, ear[0], ear[1] + flick * 0.4, ear[2], 0.17, 0.07, 0.11, skinD, {}, { rz: graze - flick, ry: sz * 0.4 }); // tenga
    const hpts = [[-1.36, 1.22, sz * 0.17], [-1.42, 1.4, sz * 0.48], [-1.3, 1.58, sz * 0.64], [-1.06, 1.7, sz * 0.62]].map(hp);
    for (let i = 0; i < hpts.length - 1; i++) aTube(L, R, hpts[i], hpts[i + 1], 0.075 - i * 0.014, i % 2 ? "#cfc0a2" : horn, {}, true);
  }
  // kampana (bell) swinging under the neck + lubid sa ilong
  const bellP = hp([-1.06, 0.66, -0.05]), swing = Math.sin(aPh(opt, opt.pose === "walk" ? 5.2 : 2.2)) * 0.09;
  aTube(L, R, hp([-1.02, 0.9, -0.05]), [bellP[0] + swing, bellP[1] + 0.08, bellP[2]], 0.025, "#8a6a3a");
  aEll(L, R, bellP[0] + swing, bellP[1], bellP[2], 0.095, 0.115, 0.095, "#e8b83a", { spec: 1.15, rough: 0.3 });
  aEll(L, R, bellP[0] + swing, bellP[1] - 0.1, bellP[2], 0.045, 0.04, 0.045, "#8a6a1e", { spec: 0.8 });
  if (opt.rope !== false) {
    const n1 = hp([-1.84, 0.96, -0.13]), n2 = hp([-1.88, 0.7, -0.15]);
    aTube(L, R, n1, n2, 0.026, "#b89a5e");
    aTube(L, R, n2, [-2.3, 0.05, -0.55], 0.024, "#b89a5e");                              // tali papuntang tulos
    aCyl(L, R, -2.32, 0.15, -0.56, 0.05, 0.32, "#6a4a2e", {}, { rz: 0.18 });             // tulos (peg)
  }
}

// ---- KABAYO (horse): mane, blaze, muzzle, hooves, flowing tail ----
function animalKabayo(L, cx, cz, s = 1, opt = {}) {
  const coat = opt.col || "#8a4f2a", dark = "#3a2415", lite = "#a86a3c";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.025) });
  const graze = opt.pose === "graze" ? 0.95 + Math.sin(aPh(opt, 0.8)) * 0.06
    : opt.pose === "walk" ? 0.12 + Math.sin(aPh(opt, 5.2)) * 0.09 : Math.sin(aPh(opt, 1.5)) * 0.05;
  aQuadLegs(L, R, opt, 0.92, 0.92, 0.085, coat, "hoof", "#2e2620", -0.58, 0.62, 0.22, -0.03, 0.07);
  for (const [lx, lz] of [[-0.58, -0.22], [-0.58, 0.22], [0.62, -0.22], [0.62, 0.22]])
    aEll(L, R, lx, 0.16, lz, 0.075, 0.1, 0.07, dark);                                    // fetlock
  aEll(L, R, 0, 1.18, 0, 0.92, 0.46, 0.38, coat);                                        // katawan
  aEll(L, R, -0.62, 1.22, 0, 0.42, 0.44, 0.36, lite);                                    // dibdib/balikat
  aEll(L, R, 0.66, 1.24, 0, 0.44, 0.46, 0.37, coat);                                     // puwitan
  aEll(L, R, 0.1, 0.92, 0, 0.72, 0.3, 0.32, lite);                                       // tiyan
  if (opt.saddle) { aBox(L, R, -0.02, 1.56, 0, 0.72, 0.1, 0.86, "#c8322c"); aEll(L, R, -0.02, 1.66, 0, 0.3, 0.11, 0.3, "#6a3a1e"); aBox(L, R, -0.02, 1.28, -0.4, 0.09, 0.5, 0.04, "#3a2415"); }
  // buntot: long flowing, sways
  const sway = Math.sin(aPh(opt, 2.1)) * 0.16, tb = [1.02, 1.42, 0];
  let prev = tb;
  for (let i = 1; i <= 4; i++) { const q = aRotY([1.1 + i * 0.05, 1.42 - i * 0.26, 0], tb, sway * i * 0.55); aTube(L, R, prev, q, 0.085 - i * 0.013, dark, {}, true); prev = q; }
  aEll(L, R, prev[0], prev[1] - 0.08, prev[2], 0.07, 0.16, 0.07, dark);
  // leeg + ulo around withers pivot
  const piv = [-0.66, 1.42, 0], hp = (p) => aRotZ(p, piv, graze);
  aTube(L, R, piv, hp([-1.08, 1.86, 0]), 0.24, coat, {}, true);                          // leeg
  aTube(L, R, hp([-0.92, 1.66, 0]), hp([-1.16, 1.94, 0]), 0.19, coat, {}, true);
  // kiling (mane) along the top of the neck + forelock
  for (let i = 0; i < 6; i++) { const q = hp([-0.6 - i * 0.1, 1.62 + i * 0.085, -0.1]); aEll(L, R, q[0], q[1], q[2], 0.13, 0.2, 0.07, dark, {}, { rz: graze + 0.65 }); }
  let p = hp([-1.3, 1.98, 0]); aEll(L, R, p[0], p[1], p[2], 0.3, 0.24, 0.2, coat, {}, { rz: graze + 0.35 });  // ulo
  p = hp([-1.62, 1.78, 0]); aEll(L, R, p[0], p[1], p[2], 0.3, 0.17, 0.16, lite, {}, { rz: graze + 0.55 });   // nguso (muzzle)
  p = hp([-1.86, 1.68, 0]); aEll(L, R, p[0], p[1], p[2], 0.13, 0.13, 0.15, "#6a3c20", {}, { rz: graze + 0.55 });
  for (const sz of [-1, 1]) {
    p = hp([-1.94, 1.72, sz * 0.08]); aEll(L, R, p[0], p[1], p[2], 0.045, 0.055, 0.04, "#2b1c10", { outline: 0.004 }); // butas ilong
    p = hp([-1.42, 2.04, sz * 0.17]); aEye(L, R, p[0], p[1], p[2], 0.04);
    const flick = Math.pow(Math.max(0, Math.sin(aPh(opt, 0.7) + sz * 2)), 8) * 0.35;
    p = hp([-1.16, 2.24, sz * 0.11]); aCone(L, R, p[0], p[1], p[2], 0.065, 0.24, coat, {}, { rz: graze + 0.25 + flick, rx: sz * 0.18 }); // tenga
    p = hp([-1.16, 2.22, sz * 0.13]); aCone(L, R, p[0], p[1], p[2], 0.035, 0.16, "#c88a6a", {}, { rz: graze + 0.25 + flick, rx: sz * 0.18 });
  }
  p = hp([-1.52, 1.96, -0.13]); aEll(L, R, p[0], p[1], p[2], 0.13, 0.055, 0.03, "#f6f0e2", {}, { rz: graze + 0.6 }); // blaze
  p = hp([-1.24, 2.2, 0]); aEll(L, R, p[0], p[1], p[2], 0.14, 0.13, 0.12, dark, {}, { rz: graze + 0.4 });          // forelock
}

// ---- BAKA (cow): patches, pink muzzle, udder, horns, bell collar ----
function animalBaka(L, cx, cz, s = 1, opt = {}) {
  const hide = opt.col || "#f2ede2", patch = "#7a4a2e", pink = "#e8a8a0";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.015) });
  const graze = opt.pose === "graze" ? 0.8 + Math.sin(aPh(opt, 0.85)) * 0.07
    : opt.pose === "walk" ? 0.1 + Math.sin(aPh(opt, 5.2)) * 0.06 : Math.sin(aPh(opt, 1.3)) * 0.04;
  aQuadLegs(L, R, opt, 0.74, 0.74, 0.1, hide, "hoof", "#4a3a30", -0.56, 0.6, 0.25);
  aEll(L, R, 0, 1.04, 0, 0.94, 0.5, 0.43, hide);                                         // katawan
  aEll(L, R, 0.12, 0.76, 0, 0.74, 0.32, 0.36, "#e6ddcc");                                // tiyan
  for (const sz of [-1, 1]) { // batik (patches) both sides
    aEll(L, R, -0.28, 1.18, sz * 0.4, 0.34, 0.27, 0.09, patch, {}, { rz: 0.3 });
    aEll(L, R, 0.42, 0.98, sz * 0.41, 0.27, 0.22, 0.09, patch, {}, { rz: -0.4 });
    aEll(L, R, 0.02, 1.34, sz * 0.36, 0.2, 0.15, 0.09, "#3a3230", {}, { rz: 0.15 });
  }
  aEll(L, R, 0.52, 0.62, 0, 0.26, 0.2, 0.24, pink);                                      // suso (udder)
  for (const [tx, tz] of [[0.42, -0.1], [0.42, 0.1], [0.62, -0.1], [0.62, 0.1]]) aCyl(L, R, tx, 0.42, tz, 0.035, 0.14, pink);
  const wag = Math.sin(aPh(opt, 2.9)) * 0.55, tb = [0.92, 1.3, 0];
  const t1 = aRotY([1.06, 0.82, 0], tb, wag), t2 = aRotY([1.09, 0.5, 0], tb, wag * 1.3);
  aTube(L, R, tb, t1, 0.038, hide, {}, true); aTube(L, R, t1, t2, 0.03, hide, {}, true);
  aEll(L, R, t2[0], t2[1] - 0.1, t2[2], 0.07, 0.16, 0.07, patch);                        // buntot tuft
  const piv = [-0.7, 1.18, 0], hp = (p) => aRotZ(p, piv, graze);
  aTube(L, R, piv, hp([-1.14, 1.06, 0]), 0.27, hide, {}, true);                          // leeg
  aEll(L, R, -0.84, 0.78, 0, 0.24, 0.36, 0.26, "#e6ddcc");                               // dewlap
  let p = hp([-1.36, 1.08, 0]); aEll(L, R, p[0], p[1], p[2], 0.34, 0.3, 0.27, hide, {}, { rz: graze });     // ulo
  p = hp([-1.66, 0.94, 0]); aEll(L, R, p[0], p[1], p[2], 0.2, 0.18, 0.22, pink, {}, { rz: graze });         // nguso
  for (const sz of [-1, 1]) {
    p = hp([-1.82, 0.98, sz * 0.1]); aEll(L, R, p[0], p[1], p[2], 0.045, 0.04, 0.045, "#8a4a44", { outline: 0.004 });
    p = hp([-1.48, 1.18, sz * 0.25]); aEye(L, R, p[0], p[1], p[2], 0.044);
    const flick = Math.pow(Math.max(0, Math.sin(aPh(opt, 0.9) + sz)), 8) * 0.2;
    p = hp([-1.18, 1.14, sz * 0.42]); aEll(L, R, p[0], p[1] + flick * 0.3, p[2], 0.2, 0.08, 0.12, hide, {}, { rz: graze - flick, ry: sz * 0.5 }); // tenga
    p = hp([-1.18, 1.12, sz * 0.44]); aEll(L, R, p[0], p[1] + flick * 0.3, p[2], 0.13, 0.05, 0.07, pink, {}, { rz: graze - flick, ry: sz * 0.5 });
    const hpts = [[-1.3, 1.34, sz * 0.18], [-1.3, 1.48, sz * 0.4], [-1.42, 1.58, sz * 0.52]].map(hp);          // sungay
    for (let i = 0; i < 2; i++) aTube(L, R, hpts[i], hpts[i + 1], 0.05 - i * 0.016, "#e2d4b8", {}, true);
  }
  p = hp([-1.34, 1.38, 0]); aEll(L, R, p[0], p[1], p[2], 0.2, 0.09, 0.18, patch, {}, { rz: graze });         // buhok sa noo
  if (opt.collar !== false) { // kwelyo + kampana
    const cc = hp([-1.02, 1.04, 0]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; aEll(L, R, cc[0] + Math.cos(a) * 0.06, cc[1] + Math.sin(a) * 0.3, Math.cos(a) * 0.32, 0.04, 0.04, 0.04, "#b83a3a", { outline: 0.005 }); }
    const bp = hp([-1.08, 0.68, -0.04]), sw = Math.sin(aPh(opt, opt.pose === "walk" ? 5.2 : 2.4)) * 0.07;
    aEll(L, R, bp[0] + sw, bp[1], bp[2], 0.085, 0.1, 0.085, "#e8b83a", { spec: 1.15, rough: 0.3 });
  }
}

// ---- MANOK (rooster; opt.hen = inahin): comb, wattle, arched tail, peck ----
function animalManok(L, cx, cz, s = 1, opt = {}) {
  const hen = !!opt.hen;
  const body = opt.col || (hen ? "#b87a44" : "#c85a2a"), hackle = hen ? "#d8a05e" : "#e88a2a";
  const wingC = hen ? "#9a6236" : "#7a2e2a", tailC = hen ? "#8a552e" : "#1e4a3a";
  const walk = opt.pose === "walk", ph = aPh(opt, 7);
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + (walk ? Math.abs(Math.sin(ph)) * 0.025 : 0) });
  // paa: scaly yellow legs, toes, spur (rooster)
  for (const sz of [-1, 1]) {
    const [sw, lift] = walk ? aSwing(ph + (sz < 0 ? 0 : Math.PI), 0.5, 0.07) : [sz * 0.06, 0];
    aLeg(L, R, [0.02, 0.34, sz * 0.11], 0.34, 0.032, "#e8a83a", sw, lift, "toe", "#e8a83a", 0.02);
    if (!hen) aCone(L, R, 0.1, 0.14, sz * 0.11, 0.02, 0.11, "#d8cbb2", {}, { rz: -Math.PI / 2.4 }); // tahid (spur)
  }
  const tilt = hen ? 0.32 : 0.42;
  aEll(L, R, 0.05, 0.52, 0, 0.42, 0.34, 0.3, body, {}, { rz: tilt });                   // katawan
  aEll(L, R, -0.18, 0.48, 0, 0.3, 0.28, 0.26, hackle, {}, { rz: tilt });                // dibdib
  for (const sz of [-1, 1]) { // pakpak: layered feathers on the side
    aEll(L, R, 0.12, 0.56, sz * 0.27, 0.27, 0.16, 0.07, wingC, {}, { rz: 0.55 });
    aEll(L, R, 0.2, 0.46, sz * 0.29, 0.26, 0.14, 0.06, hen ? "#c88a52" : "#1e4a3a", {}, { rz: 0.62 });
    aEll(L, R, 0.3, 0.38, sz * 0.27, 0.2, 0.1, 0.05, tailC, {}, { rz: 0.7 });
  }
  // buntot: rooster sickle feathers arching up and over; hen short fan
  if (!hen) {
    const sway = Math.sin(aPh(opt, 1.8)) * 0.05;
    for (let i = 0; i < 6; i++) {
      const a = -0.5 + i * 0.22, base = [0.4, 0.72, (i - 2.5) * 0.045];
      const mid = [0.72 + Math.sin(a) * 0.12, 1.14 + Math.cos(a * 1.4) * 0.14, (i - 2.5) * 0.07];
      const tip = [0.98 + Math.sin(a) * 0.2 + sway, 0.92 - Math.abs(i - 2.5) * 0.05, (i - 2.5) * 0.09];
      const col = ["#1e4a3a", "#14532e", "#1e3a6a", "#14532e", "#1e4a3a", "#2a5a4a"][i];
      aTube(L, R, base, mid, 0.045, col, {}, true); aTube(L, R, mid, tip, 0.034, col, {}, true);
      aEll(L, R, tip[0], tip[1], tip[2], 0.09, 0.16, 0.04, col, {}, { rz: -0.7 });
    }
    aEll(L, R, 0.42, 0.76, 0, 0.2, 0.18, 0.2, hackle);                                   // saddle feathers
  } else {
    for (let i = -2; i <= 2; i++) aEll(L, R, 0.48, 0.78, i * 0.06, 0.26, 0.11, 0.05, tailC, {}, { rz: -0.85, ry: i * 0.16 });
  }
  // leeg + ulo: peck dives to the ground, walk head-bobs forward/back
  const piv = [-0.26, 0.62, 0];
  const peck = opt.pose === "peck" ? 0.18 + 1.0 * Math.pow(0.5 + 0.5 * Math.sin(aPh(opt, 6.8)), 2.2)
    : walk ? 0.12 + Math.sin(ph * 2) * 0.1 : Math.sin(aPh(opt, 2.6)) * 0.08;
  const hp = (p) => aRotZ(p, piv, peck);
  aTube(L, R, piv, hp([-0.44, 0.88, 0]), hen ? 0.13 : 0.15, hackle, {}, true);           // leeg (hackle)
  for (let i = 0; i < 4; i++) { const q = hp([-0.3 - i * 0.05, 0.68 + i * 0.07, -0.1]); aEll(L, R, q[0], q[1], q[2], 0.09, 0.13, 0.05, hackle, {}, { rz: peck + 0.4 }); }
  let p = hp([-0.52, 0.98, 0]); aEll(L, R, p[0], p[1], p[2], 0.17, 0.16, 0.15, body);    // ulo
  // palong (comb): row of red bumps
  const combN = hen ? 3 : 5;
  for (let i = 0; i < combN; i++) { p = hp([-0.64 + i * 0.075, 1.13 + Math.sin(i / (combN - 1) * Math.PI) * (hen ? 0.03 : 0.06), 0]);
    aEll(L, R, p[0], p[1], p[2], hen ? 0.045 : 0.062, hen ? 0.06 : 0.095, 0.035, "#d8322c"); }
  if (!hen) for (const sz of [-1, 1]) { p = hp([-0.6, 0.8, sz * 0.07]); aEll(L, R, p[0], p[1], p[2], 0.06, 0.13, 0.045, "#d8322c", {}, { rz: peck + 0.2 }); } // wattle
  p = hp([-0.72, 0.95, 0]); aCone(L, R, p[0], p[1], p[2], 0.055, 0.2, "#e8a83a", {}, { rz: Math.PI / 2 + peck }); // tuka
  for (const sz of [-1, 1]) { p = hp([-0.58, 1.02, sz * 0.13]); aEye(L, R, p[0], p[1], p[2], 0.04); }
}

// ---- ISDA (tilapia/bangus): scales, fins, tail wiggle swim ----
function animalIsda(L, cx, cz, s = 1, opt = {}) {
  const body = opt.col || "#7ab8c8", dark = "#2e6a8a", lite = "#cfeaf2", fin = "#e88a4a";
  const swim = opt.pose !== "stand", wig = swim ? Math.sin(aPh(opt, 7.5)) : 0;
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + (swim ? Math.sin(aPh(opt, 2.2)) * 0.03 : 0),
    yaw: (opt.yaw || 0) + wig * 0.14, tilt: (opt.tilt || 0) + (opt.pose === "leap" ? 0.7 : 0) });
  // buntot: forked tail fin wagging around peduncle
  const tb = [0.52, 0, 0], wagA = wig * 0.55;
  const tc = aRotY([0.72, 0, 0], tb, wagA);
  aTube(L, R, tb, tc, 0.09, dark, {}, true);
  for (const sy of [-1, 1]) { const tip = aRotY([0.98, sy * 0.24, 0], tb, wagA * 1.25);
    aEll(L, R, (tc[0] + tip[0]) / 2, (tc[1] + tip[1]) / 2, tip[2], 0.17, 0.13, 0.035, fin, {}, { rz: sy * 0.65, ry: -wagA }); }
  aEll(L, R, 0, 0, 0, 0.62, 0.34, 0.17, body);                                           // katawan
  aEll(L, R, -0.08, -0.14, 0, 0.5, 0.2, 0.15, lite);                                    // tiyan
  aEll(L, R, -0.44, 0.02, 0, 0.26, 0.27, 0.16, body);                                   // ulo
  for (const sz of [-1, 1]) {
    // kaliskis: scale rows on both flanks
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++)
      aEll(L, R, -0.28 + i * 0.17 + (row % 2) * 0.08, 0.14 - row * 0.14, sz * (0.155 - Math.abs(row - 1) * 0.02),
        0.07, 0.06, 0.02, (i + row) % 2 ? "#9fd0de" : "#5e9ab2", { spec: 0.7, rough: 0.35, outline: 0.004 });
    aEll(L, R, -0.3, 0.03, sz * 0.16, 0.05, 0.24, 0.03, dark, {}, { rz: 0.25 });         // hasang (gill cover edge)
    aEye(L, R, -0.56, 0.1, sz * 0.14, 0.055);
    const flap = swim ? Math.sin(aPh(opt, 7.5) + sz) * 0.5 : 0;                          // palikpik (pectoral)
    aEll(L, R, -0.18, -0.16, sz * 0.2, 0.17, 0.09, 0.03, fin, {}, { rz: 0.7, rx: sz * (0.5 + flap) });
  }
  aEll(L, R, -0.72, -0.06, 0, 0.09, 0.07, 0.09, "#5e9ab2");                             // bibig
  aEll(L, R, -0.78, -0.04, -0.05, 0.035, 0.03, 0.03, "#2e4a5a", { outline: 0.003 });
  // dorsal fin with spines + anal fin
  aEll(L, R, 0.08, 0.34, 0, 0.38, 0.09, 0.035, fin, {}, { rz: 0.12 });
  for (let i = 0; i < 6; i++) aCone(L, R, -0.24 + i * 0.13, 0.47 - Math.abs(i - 2.5) * 0.02, 0, 0.022, 0.13, dark, {}, { rz: 0.35 });
  aEll(L, R, 0.34, -0.32, 0, 0.2, 0.1, 0.03, fin, {}, { rz: -0.4 });
  aEll(L, R, -0.02, 0.05, -0.175, 0.5, 0.028, 0.02, dark, { outline: 0.003 });           // lateral line
}

// ---- PATO / ITIK (duck): flat bill, webbed feet, swim / waddle ----
function animalPato(L, cx, cz, s = 1, opt = {}) {
  const white = !!opt.white, swim = opt.pose === "swim", walk = opt.pose === "walk" || opt.pose === "waddle";
  const body = opt.col || (white ? "#f6f2e8" : "#a8764a"), headC = white ? "#f6f2e8" : "#3a5a3a";
  const wingC = white ? "#e2dac8" : "#7a552e", bill = "#f2a81e";
  const ph = aPh(opt, 8), roll = walk ? Math.sin(ph) * 0.13 : swim ? Math.sin(aPh(opt, 2.4)) * 0.05 : 0;
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + (swim ? Math.sin(aPh(opt, 2.8)) * 0.025 : walk ? Math.abs(Math.sin(ph)) * 0.02 : 0), tilt: (opt.tilt || 0) + roll });
  if (!swim) for (const sz of [-1, 1]) { // webbed feet (hidden paddling when swimming)
    const [sw, lift] = walk ? aSwing(ph + (sz < 0 ? 0 : Math.PI), 0.42, 0.06) : [sz * 0.05, 0];
    aLeg(L, R, [0.05, 0.3, sz * 0.13], 0.3, 0.035, bill, sw, lift, "web", bill, 0.03);
  } else for (const sz of [-1, 1]) { // paddling feet just under the surface
    const pad = Math.sin(aPh(opt, 6) + (sz < 0 ? 0 : Math.PI)) * 0.16;
    aEll(L, R, 0.18 + pad, -0.06, sz * 0.16, 0.14, 0.025, 0.09, bill, {}, { rz: pad * 1.4 });
  }
  const by = swim ? 0.12 : 0.44;
  aEll(L, R, 0.05, by, 0, 0.52, 0.34, 0.32, body, {}, { rz: 0.14 });                     // katawan (bangka shape)
  aEll(L, R, -0.2, by - 0.1, 0, 0.36, 0.24, 0.27, white ? "#ffffff" : "#c89868");        // dibdib
  for (const sz of [-1, 1]) { // pakpak folded with speculum patch
    aEll(L, R, 0.16, by + 0.1, sz * 0.29, 0.36, 0.18, 0.07, wingC, {}, { rz: 0.3 });
    aEll(L, R, 0.3, by + 0.06, sz * 0.32, 0.16, 0.1, 0.05, white ? "#d8cdb2" : "#2e6a8a", {}, { rz: 0.35 });
  }
  aEll(L, R, 0.56, by + 0.2, 0, 0.22, 0.1, 0.14, wingC, {}, { rz: -0.75 });              // buntot pataas
  // leeg + ulo: head dip when swimming, bob when waddling
  const piv = [-0.34, by + 0.14, 0];
  const dip = swim ? 0.12 + Math.max(0, Math.sin(aPh(opt, 1.6))) * 0.38 : walk ? 0.1 + Math.sin(ph * 2) * 0.12 : Math.sin(aPh(opt, 2.2)) * 0.07;
  const hp = (p) => aRotZ(p, piv, dip);
  aTube(L, R, piv, hp([-0.52, by + 0.42, 0]), 0.14, headC === body ? body : (white ? body : "#8a6238"), {}, true);
  if (!white) { const q = hp([-0.5, by + 0.36, 0]); aEll(L, R, q[0], q[1], q[2], 0.15, 0.09, 0.15, "#f6f2e8", {}, { rz: dip }); } // white neck ring
  let p = hp([-0.62, by + 0.56, 0]); aEll(L, R, p[0], p[1], p[2], 0.2, 0.19, 0.17, headC); // ulo
  p = hp([-0.88, by + 0.5, 0]); aEll(L, R, p[0], p[1], p[2], 0.19, 0.055, 0.13, bill, {}, { rz: dip + 0.08 }); // tuka flat
  p = hp([-1.02, by + 0.47, 0]); aEll(L, R, p[0], p[1], p[2], 0.07, 0.045, 0.1, "#d88a1a", {}, { rz: dip + 0.08 });
  for (const sz of [-1, 1]) { p = hp([-0.68, by + 0.62, sz * 0.15]); aEye(L, R, p[0], p[1], p[2], 0.042); }
}

// ---- ASO (aspin dog): floppy ears, wagging tail, collar, sit ----
function animalAso(L, cx, cz, s = 1, opt = {}) {
  const coat = opt.col || "#c88a52", lite = "#f2e2c8", dark = "#7a4a26", sit = opt.pose === "sit";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.03) });
  const wag = Math.sin(aPh(opt, opt.pose === "walk" ? 9 : 11)) * 0.65;
  if (sit) {
    aEll(L, R, 0.28, 0.34, 0, 0.4, 0.42, 0.32, coat, {}, { rz: 0.5 });                  // puwitan nakaupo
    for (const sz of [-1, 1]) {
      aEll(L, R, 0.34, 0.2, sz * 0.3, 0.3, 0.24, 0.14, coat, {}, { rz: 0.4 });           // hita
      aEll(L, R, 0.02, 0.05, sz * 0.32, 0.2, 0.05, 0.09, lite);                          // paa harap ng hita
      aLeg(L, R, [-0.3, 0.62, sz * 0.17], 0.62, 0.06, coat, 0, 0, "paw", lite, -0.01);   // front legs straight
    }
    aEll(L, R, -0.08, 0.72, 0, 0.42, 0.44, 0.3, coat, {}, { rz: 0.42 });                // katawan pataas
    aEll(L, R, -0.3, 0.66, 0, 0.24, 0.36, 0.24, lite, {}, { rz: 0.42 });                // dibdib
  } else {
    aQuadLegs(L, R, opt, 0.52, 0.52, 0.062, coat, "paw", lite, -0.4, 0.42, 0.17, -0.02, 0.05);
    aEll(L, R, 0, 0.68, 0, 0.58, 0.32, 0.27, coat);                                     // katawan
    aEll(L, R, -0.36, 0.7, 0, 0.3, 0.3, 0.25, coat);                                    // balikat
    aEll(L, R, 0.08, 0.52, 0, 0.44, 0.2, 0.22, lite);                                   // tiyan
    aEll(L, R, 0.18, 0.82, -0.24, 0.24, 0.18, 0.07, dark, {}, { rz: 0.3 });             // batik
    aEll(L, R, 0.18, 0.82, 0.24, 0.24, 0.18, 0.07, dark, {}, { rz: 0.3 });
  }
  // buntot: up-curved, wagging fast
  const tb = sit ? [0.58, 0.3, 0] : [0.56, 0.86, 0];
  const t1 = aRotY([tb[0] + 0.24, tb[1] + 0.24, 0], tb, wag), t2 = aRotY([tb[0] + 0.3, tb[1] + 0.5, 0], tb, wag * 1.35);
  aTube(L, R, tb, t1, 0.055, coat, {}, true); aTube(L, R, t1, t2, 0.045, lite, {}, true);
  // ulo
  const piv = sit ? [-0.34, 1.02, 0] : [-0.52, 0.86, 0];
  const nod = opt.pose === "walk" ? Math.sin(aPh(opt, 5.2)) * 0.08 : Math.sin(aPh(opt, 2)) * 0.05;
  const hp = (p) => aRotZ(p, piv, nod);
  aTube(L, R, piv, hp([piv[0] - 0.18, piv[1] + 0.14, 0]), 0.17, coat, {}, true);        // leeg
  let p = hp([piv[0] - 0.3, piv[1] + 0.24, 0]); aEll(L, R, p[0], p[1], p[2], 0.24, 0.22, 0.2, coat); // ulo
  p = hp([piv[0] - 0.54, piv[1] + 0.13, 0]); aEll(L, R, p[0], p[1], p[2], 0.2, 0.13, 0.14, lite, {}, { rz: nod }); // nguso
  p = hp([piv[0] - 0.72, piv[1] + 0.18, 0]); aEll(L, R, p[0], p[1], p[2], 0.07, 0.06, 0.075, "#241a14", { spec: 0.9 }); // ilong
  if (opt.pose !== "walk") { p = hp([piv[0] - 0.58, piv[1] - 0.04, -0.03]); aEll(L, R, p[0], p[1], p[2], 0.07, 0.13, 0.055, "#e87a8a", {}, { rz: nod + 0.25 }); } // dila
  for (const sz of [-1, 1]) {
    p = hp([piv[0] - 0.38, piv[1] + 0.32, sz * 0.17]); aEye(L, R, p[0], p[1], p[2], 0.045);
    const flop = Math.sin(aPh(opt, opt.pose === "walk" ? 5.2 : 2) + sz) * 0.12;
    p = hp([piv[0] - 0.14, piv[1] + 0.3, sz * 0.2]); aEll(L, R, p[0], p[1], p[2], 0.11, 0.24, 0.06, dark, {}, { rz: nod + 0.35 + flop, rx: sz * 0.25 }); // tenga bagsak
  }
  if (opt.collar !== false) { // kwelyo + tag
    const c = hp([piv[0] - 0.1, piv[1] + 0.06, 0]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; aEll(L, R, c[0] + Math.sin(a) * 0.05, c[1] + Math.cos(a) * 0.21, Math.sin(a) * 0.22, 0.038, 0.038, 0.038, "#c8322c", { outline: 0.005 }); }
    aCyl(L, R, c[0] - 0.06, c[1] - 0.26, -0.05, 0.045, 0.02, "#e8b83a", { spec: 1.1 }, { rx: Math.PI / 2 });
  }
}

// ---- PUSA (cat): pointy ears, whiskers, stripes, tail sway, sit ----
function animalPusa(L, cx, cz, s = 1, opt = {}) {
  const coat = opt.col || "#e88a3a", lite = "#f8ecd8", dark = "#b85e22", sit = opt.pose === "sit";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.018) });
  const sway = Math.sin(aPh(opt, 2.4)) * 0.4;
  if (sit) {
    aEll(L, R, 0.24, 0.3, 0, 0.36, 0.38, 0.28, coat, {}, { rz: 0.45 });
    for (const sz of [-1, 1]) {
      aEll(L, R, 0.3, 0.18, sz * 0.26, 0.27, 0.22, 0.12, coat, {}, { rz: 0.35 });
      aEll(L, R, 0.0, 0.045, sz * 0.28, 0.18, 0.045, 0.08, lite);
      aLeg(L, R, [-0.26, 0.56, sz * 0.15], 0.56, 0.05, coat, 0, 0, "paw", lite, -0.01);
    }
    aEll(L, R, -0.06, 0.64, 0, 0.38, 0.4, 0.26, coat, {}, { rz: 0.4 });
    aEll(L, R, -0.26, 0.58, 0, 0.2, 0.32, 0.2, lite, {}, { rz: 0.4 });
  } else {
    aQuadLegs(L, R, opt, 0.44, 0.44, 0.05, coat, "paw", lite, -0.36, 0.38, 0.15, -0.02, 0.04);
    aEll(L, R, 0, 0.58, 0, 0.54, 0.27, 0.23, coat);
    aEll(L, R, 0.06, 0.44, 0, 0.4, 0.17, 0.19, lite);
    for (let i = 0; i < 4; i++) aEll(L, R, -0.3 + i * 0.2, 0.8, 0, 0.055, 0.1, 0.2, dark, {}, { rz: 0.15 }); // guhit likod
  }
  // buntot: long, up with curled tip, striped
  const tb = sit ? [0.5, 0.26, 0] : [0.52, 0.72, 0];
  let prev = tb;
  for (let i = 1; i <= 4; i++) {
    const q = aRotY([tb[0] + 0.16 + i * 0.05 - (i > 2 ? (i - 2) * 0.09 : 0), tb[1] + i * 0.2, 0], tb, sway * i * 0.4);
    aTube(L, R, prev, q, 0.048 - i * 0.005, i % 2 ? coat : dark, {}, true); prev = q;
  }
  aEll(L, R, prev[0], prev[1] + 0.03, prev[2], 0.05, 0.07, 0.05, lite);
  // ulo
  const piv = sit ? [-0.3, 0.92, 0] : [-0.46, 0.74, 0];
  const nod = Math.sin(aPh(opt, 1.8)) * 0.05, hp = (p) => aRotZ(p, piv, nod);
  aTube(L, R, piv, hp([piv[0] - 0.14, piv[1] + 0.12, 0]), 0.15, coat, {}, true);
  let p = hp([piv[0] - 0.26, piv[1] + 0.22, 0]); aEll(L, R, p[0], p[1], p[2], 0.22, 0.2, 0.19, coat); // ulo
  p = hp([piv[0] - 0.42, piv[1] + 0.12, 0]); aEll(L, R, p[0], p[1], p[2], 0.13, 0.1, 0.13, lite);    // nguso
  p = hp([piv[0] - 0.54, piv[1] + 0.16, 0]); aCone(L, R, p[0], p[1], p[2], 0.035, 0.06, "#e87a8a", {}, { rz: Math.PI / 2 + nod }); // ilong
  for (const sz of [-1, 1]) {
    p = hp([piv[0] - 0.36, piv[1] + 0.28, sz * 0.15]); aEye(L, R, p[0], p[1], p[2], 0.048);
    p = hp([piv[0] - 0.36, piv[1] + 0.28, sz * 0.185]); aEll(L, R, p[0], p[1], p[2], 0.016, 0.04, 0.012, "#1c3a1c", { outline: 0 }); // slit pupil hint
    const twitch = Math.pow(Math.max(0, Math.sin(aPh(opt, 0.9) + sz * 3)), 8) * 0.3;
    p = hp([piv[0] - 0.16, piv[1] + 0.46, sz * 0.13]); aCone(L, R, p[0], p[1], p[2], 0.09, 0.24, coat, {}, { rz: nod + 0.18 + twitch, rx: sz * 0.22 }); // tenga
    p = hp([piv[0] - 0.18, piv[1] + 0.44, sz * 0.15]); aCone(L, R, p[0], p[1], p[2], 0.05, 0.16, "#f2b8c8", {}, { rz: nod + 0.18 + twitch, rx: sz * 0.22 });
    for (let i = 0; i < 3; i++) { // bigote (whiskers)
      const a = hp([piv[0] - 0.48, piv[1] + 0.12 + (i - 1) * 0.035, sz * 0.08]);
      const b = hp([piv[0] - 0.82, piv[1] + 0.16 + (i - 1) * 0.09, sz * 0.3]);
      aTube(L, R, a, b, 0.006, "#ffffff", { em: lin("#ffffff", 0.35), noShadow: true, outline: 0 });
    }
  }
  for (let i = 0; i < 3; i++) { p = hp([piv[0] - 0.3 + i * 0.09, piv[1] + 0.4, 0]); aEll(L, R, p[0], p[1], p[2], 0.03, 0.06, 0.1, dark, { outline: 0.004 }); } // noo stripes
}

// ---- KAMBING (goat): curved horns, beard, droopy ears, up tail ----
function animalKambing(L, cx, cz, s = 1, opt = {}) {
  const coat = opt.col || "#e8e0d0", patch = "#8a6a4a", dark = "#5e4630";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.02) });
  const graze = opt.pose === "graze" ? 0.85 + Math.sin(aPh(opt, 1.1)) * 0.09
    : opt.pose === "browse" ? -0.35 + Math.sin(aPh(opt, 1.6)) * 0.08 : Math.sin(aPh(opt, 1.6)) * 0.05;
  aQuadLegs(L, R, opt, 0.62, 0.62, 0.065, coat, "hoof", "#3a322c", -0.42, 0.44, 0.19, -0.02, 0.04);
  aEll(L, R, 0, 0.86, 0, 0.66, 0.38, 0.3, coat);                                         // katawan
  aEll(L, R, 0.06, 0.64, 0, 0.52, 0.24, 0.26, "#d8cdb8");                                // tiyan
  for (const sz of [-1, 1]) aEll(L, R, 0.24, 0.98, sz * 0.28, 0.26, 0.2, 0.07, patch, {}, { rz: 0.3 }); // batik
  aEll(L, R, 0.4, 0.52, 0, 0.16, 0.14, 0.15, "#e8b8b0");                                 // suso
  const wag = Math.sin(aPh(opt, 6)) * 0.4, tb = [0.64, 1.06, 0];
  const tt = aRotY([0.82, 1.34, 0], tb, wag);
  aTube(L, R, tb, tt, 0.045, coat, {}, true); aEll(L, R, tt[0], tt[1], tt[2], 0.06, 0.1, 0.06, patch); // buntot pataas
  const piv = [-0.5, 1.0, 0], hp = (p) => aRotZ(p, piv, graze);
  aTube(L, R, piv, hp([-0.78, 1.24, 0]), 0.17, coat, {}, true);                          // leeg
  let p = hp([-0.94, 1.34, 0]); aEll(L, R, p[0], p[1], p[2], 0.24, 0.2, 0.17, coat, {}, { rz: graze + 0.3 }); // ulo
  p = hp([-1.16, 1.22, 0]); aEll(L, R, p[0], p[1], p[2], 0.15, 0.12, 0.12, "#d8cdb8", {}, { rz: graze + 0.4 }); // nguso
  p = hp([-1.14, 1.04, 0]); aCone(L, R, p[0], p[1], p[2], 0.06, 0.26, dark, {}, { rz: graze + Math.PI });      // balbas (beard)
  for (const sz of [-1, 1]) {
    p = hp([-1.28, 1.26, sz * 0.06]); aEll(L, R, p[0], p[1], p[2], 0.035, 0.03, 0.035, "#4a3a30", { outline: 0.003 });
    p = hp([-1.02, 1.42, sz * 0.16]); aEye(L, R, p[0], p[1], p[2], 0.04);
    p = hp([-0.8, 1.3, sz * 0.26]); aEll(L, R, p[0], p[1], p[2], 0.09, 0.2, 0.06, patch, {}, { rz: graze + 0.5, rx: sz * 0.5 }); // tenga bagsak
    const hpts = [[-0.86, 1.5, sz * 0.1], [-0.7, 1.66, sz * 0.13], [-0.46, 1.68, sz * 0.14], [-0.3, 1.58, sz * 0.14]].map(hp); // sungay paatras
    for (let i = 0; i < 3; i++) aTube(L, R, hpts[i], hpts[i + 1], 0.042 - i * 0.009, i % 2 ? "#b8a888" : "#cfc0a2", {}, true);
  }
  if (opt.collar !== false) { const bp = hp([-0.72, 0.98, -0.03]), sw = Math.sin(aPh(opt, 3)) * 0.05;
    aEll(L, R, bp[0] + sw, bp[1], bp[2], 0.06, 0.075, 0.06, "#e8b83a", { spec: 1.1, rough: 0.3 }); }
}

// ---- BABOY (pig): snout disc, curly tail, floppy ears, rooting ----
function animalBaboy(L, cx, cz, s = 1, opt = {}) {
  const skin = opt.col || "#f2b8c4", dark = "#d88a9c", snout = "#e87a96";
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + aBob(opt, 0.018) });
  const root = opt.pose === "root" || opt.pose === "graze";
  const nod = root ? 0.55 + Math.sin(aPh(opt, 3.4)) * 0.16 : Math.sin(aPh(opt, 1.7)) * 0.05;
  aQuadLegs(L, R, opt, 0.4, 0.4, 0.085, skin, "hoof", "#8a5a66", -0.42, 0.44, 0.24, -0.015, 0.03);
  aEll(L, R, 0, 0.68, 0, 0.72, 0.44, 0.4, skin);                                         // katawan bilog
  aEll(L, R, 0.05, 0.48, 0, 0.58, 0.3, 0.34, "#f8ccd4");                                 // tiyan
  if (opt.mud) for (const sz of [-1, 1]) { aEll(L, R, 0.2, 0.66, sz * 0.39, 0.18, 0.13, 0.06, "#9a7a52", {}, { rz: 0.4 }); aEll(L, R, -0.3, 0.52, sz * 0.37, 0.13, 0.1, 0.06, "#8a6a44", {}, { rz: -0.3 }); }
  // buntot: tight curl (spiral of small tubes)
  const wag = Math.sin(aPh(opt, 5)) * 0.3; let prev = [0.7, 0.92, 0];
  for (let i = 1; i <= 7; i++) { const a = i / 7 * 5.2;
    const q = aRotY([0.78 + Math.cos(a) * 0.09, 0.98 + Math.sin(a) * 0.09 + i * 0.012, Math.sin(a) * 0.02], [0.7, 0.92, 0], wag);
    aTube(L, R, prev, q, 0.026, dark); prev = q; }
  const piv = [-0.56, 0.78, 0], hp = (p) => aRotZ(p, piv, nod);
  let p = hp([-0.82, 0.76, 0]); aEll(L, R, p[0], p[1], p[2], 0.34, 0.32, 0.3, skin, {}, { rz: nod });   // ulo
  p = hp([-1.14, 0.68, 0]); aCyl(L, R, p[0], p[1], p[2], 0.16, 0.14, snout, {}, { rz: Math.PI / 2 + nod }); // nguso disc
  for (const sz of [-1, 1]) {
    p = hp([-1.22, 0.7, sz * 0.07]); aEll(L, R, p[0], p[1], p[2], 0.04, 0.055, 0.04, "#a84a62", { outline: 0.003 }); // butas ilong
    p = hp([-0.92, 0.9, sz * 0.27]); aEye(L, R, p[0], p[1], p[2], 0.04);
    const flop = Math.sin(aPh(opt, opt.pose === "walk" ? 5.2 : 2.2) + sz) * 0.14;
    p = hp([-0.66, 1.06, sz * 0.2]); aEll(L, R, p[0], p[1], p[2], 0.14, 0.2, 0.06, dark, {}, { rz: nod - 0.5 + flop, rx: sz * 0.45 }); // tenga
    p = hp([-0.68, 1.04, sz * 0.23]); aEll(L, R, p[0], p[1], p[2], 0.09, 0.14, 0.04, "#f8ccd4", {}, { rz: nod - 0.5 + flop, rx: sz * 0.45 });
  }
}

// ---- PALAKA (frog): eye bumps, throat sac, folded hind legs, hop ----
function animalPalaka(L, cx, cz, s = 1, opt = {}) {
  const skin = opt.col || "#4aa84e", lite = "#cfe8a8", dark = "#2e7a38";
  const hop = opt.pose === "hop", u = hop ? (aPh(opt, 0.55) % 1) : 0;
  const air = hop ? Math.sin(u * Math.PI) : 0;
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + air * 0.55, tilt: (opt.tilt || 0) + (hop ? Math.cos(u * Math.PI) * 0.5 : 0) });
  const croak = 0.5 + 0.5 * Math.sin(aPh(opt, 2.6));
  aEll(L, R, 0, 0.3, 0, 0.42, 0.3, 0.34, skin, {}, { rz: 0.18 });                       // katawan
  aEll(L, R, -0.14, 0.2, 0, 0.32, 0.2, 0.27, lite, {}, { rz: 0.18 });                   // tiyan
  for (let i = 0; i < 5; i++) aEll(L, R, -0.2 + i * 0.14, 0.56 - Math.abs(i - 2) * 0.03, (i % 2 ? 0.12 : -0.12), 0.06, 0.04, 0.06, dark, { outline: 0.004 }); // batik likod
  aEll(L, R, -0.4, 0.34, 0, 0.24, 0.2, 0.28, skin);                                      // ulo malapad
  aEll(L, R, -0.56, 0.26, 0, 0.1, 0.05, 0.2, dark, { outline: 0.004 });                  // bibig malapad
  aEll(L, R, -0.42, 0.14, 0, 0.16 + croak * 0.07, 0.12 + croak * 0.08, 0.17, "#e8f2c8"); // lalamunan (throat sac)
  for (const sz of [-1, 1]) {
    aEll(L, R, -0.42, 0.56, sz * 0.17, 0.11, 0.11, 0.11, skin);                          // eye bump
    aEye(L, R, -0.48, 0.58, sz * 0.2, 0.075);
    // hind leg: big folded thigh, shin, long toes (extends in hop)
    const ext = air * 0.5;
    aEll(L, R, 0.3, 0.3, sz * 0.34, 0.3, 0.2, 0.13, skin, {}, { rz: 0.5 - ext * 0.6 });
    aTube(L, R, [0.42, 0.18, sz * 0.38], [0.18 + ext, 0.06 + ext * 0.3, sz * 0.4], 0.055, skin, {}, true);
    for (let i = 0; i < 3; i++) aTube(L, R, [0.18 + ext, 0.05 + ext * 0.3, sz * 0.4],
      [0.02 + ext - i * 0.03, 0.02 + ext * 0.3, sz * (0.4 + (i - 1) * 0.09)], 0.018, dark);
    // front leg straight down with toe discs
    aTube(L, R, [-0.3, 0.32, sz * 0.24], [-0.34, 0.04, sz * 0.26], 0.045, skin, {}, true);
    for (let i = 0; i < 3; i++) aEll(L, R, -0.44 - (i === 1 ? 0.04 : 0), 0.03, sz * 0.26 + (i - 1) * 0.07, 0.045, 0.025, 0.035, lite);
  }
}

// ---- PARUPARO (butterfly): 4 spotted wings, antennae, hover flap ----
function animalParuparo(L, cx, cz, s = 1, opt = {}) {
  const wingC = opt.col || "#f28a2a", edge = "#2e2620";
  const flap = Math.sin(aPh(opt, 16)) * 0.95;
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + Math.sin(aPh(opt, 3.2)) * 0.06, tilt: (opt.tilt || 0) + 0.25 });
  aTube(L, R, [-0.3, 0, 0], [0.42, -0.04, 0], 0.055, edge, {}, true);                    // katawan
  for (let i = 0; i < 4; i++) aEll(L, R, -0.05 + i * 0.13, -0.01, 0, 0.045, 0.06, 0.06, i % 2 ? "#4a3a2a" : edge, { outline: 0.004 });
  aEll(L, R, -0.38, 0.03, 0, 0.09, 0.09, 0.09, edge);                                    // ulo
  for (const sz of [-1, 1]) {
    aEye(L, R, -0.44, 0.06, sz * 0.07, 0.04);
    const a1 = [-0.44, 0.1, sz * 0.04], a2 = [-0.66, 0.34, sz * 0.16];
    aTube(L, R, a1, a2, 0.012, edge, { outline: 0.003 }); aEll(L, R, a2[0], a2[1], a2[2], 0.035, 0.035, 0.035, wingC); // antena
    const sh = [-0.05, 0.05, sz * 0.05];
    const fore = aRotX([-0.18, 0.1, sz * 0.52], sh, sz * flap), hind = aRotX([0.3, 0.02, sz * 0.44], sh, sz * flap * 0.92);
    aEll(L, R, fore[0], fore[1], fore[2], 0.34, 0.018, 0.5, edge, { outline: 0.006 }, { rx: sz * flap, rz: 0.25 });   // pakpak harap (gilid itim)
    aEll(L, R, fore[0], fore[1] + 0.03, fore[2], 0.28, 0.032, 0.42, wingC, { outline: 0.005 }, { rx: sz * flap, rz: 0.25 });
    aEll(L, R, fore[0], fore[1] - 0.03, fore[2], 0.28, 0.032, 0.42, wingC, { outline: 0.005 }, { rx: sz * flap, rz: 0.25 });
    aEll(L, R, hind[0], hind[1], hind[2], 0.3, 0.018, 0.42, edge, { outline: 0.006 }, { rx: sz * flap * 0.92, rz: -0.3 });
    aEll(L, R, hind[0], hind[1] + 0.03, hind[2], 0.24, 0.032, 0.34, "#f2b84a", { outline: 0.005 }, { rx: sz * flap * 0.92, rz: -0.3 });
    aEll(L, R, hind[0], hind[1] - 0.03, hind[2], 0.24, 0.032, 0.34, "#f2b84a", { outline: 0.005 }, { rx: sz * flap * 0.92, rz: -0.3 });
    for (const [wx, wz] of [[-0.3, 0.62], [-0.05, 0.78], [0.36, 0.56]]) {                // batik sa pakpak
      const q = aRotX([wx, 0.13, sz * wz], sh, sz * flap);
      aEll(L, R, q[0], q[1], q[2], 0.07, 0.03, 0.07, "#ffffff", { em: lin("#ffffff", 0.3), noShadow: true, outline: 0 });
    }
    for (let i = 0; i < 3; i++) aTube(L, R, [-0.15 + i * 0.14, -0.05, sz * 0.05], [-0.2 + i * 0.16, -0.3, sz * 0.16], 0.012, edge, { outline: 0.003 }); // paa
  }
}

// ---- TUTUBI (dragonfly): long segmented abdomen, big eyes, 4 glass wings ----
function animalTutubi(L, cx, cz, s = 1, opt = {}) {
  const body = opt.col || "#2a8ac8", dark = "#1e4a6a";
  const flap = Math.sin(aPh(opt, 34)) * 0.4;
  const R = aRoot(cx, cz, s, { ...opt, cy: (opt.cy || 0) + Math.sin(aPh(opt, 4.5)) * 0.04, tilt: (opt.tilt || 0) + 0.12 });
  for (let i = 0; i < 8; i++) aEll(L, R, 0.12 + i * 0.13, -i * 0.012, 0, 0.115 - i * 0.008, 0.06 - i * 0.004, 0.055 - i * 0.004,
    i % 2 ? dark : body, { spec: 0.8, rough: 0.3, outline: 0.004 });                    // buntot mahaba
  aEll(L, R, -0.08, 0.02, 0, 0.2, 0.14, 0.13, body, { spec: 0.8, rough: 0.3 });         // dibdib
  aEll(L, R, -0.34, 0.06, 0, 0.13, 0.12, 0.16, dark);                                    // ulo
  for (const sz of [-1, 1]) {
    aEll(L, R, -0.4, 0.1, sz * 0.1, 0.09, 0.1, 0.09, "#123a2a", { spec: 1.2, rough: 0.2 }); // malaking mata
    aEll(L, R, -0.46, 0.15, sz * 0.14, 0.03, 0.03, 0.03, "#ffffff", { em: lin("#ffffff", 0.8), noShadow: true, outline: 0 });
    const sh = [-0.08, 0.12, sz * 0.08];
    const fore = aRotX([-0.22, 0.16, sz * 0.66], sh, sz * flap), hind = aRotX([0.18, 0.14, sz * 0.62], sh, -sz * flap);
    aEll(L, R, fore[0], fore[1], fore[2], 0.16, 0.012, 0.62, "#d8f0f8", { em: lin("#cfeaf8", 0.35), noShadow: true, outline: 0.003 }, { rx: sz * flap, rz: 0.3 });
    aEll(L, R, hind[0], hind[1], hind[2], 0.2, 0.012, 0.58, "#c8e4f2", { em: lin("#cfeaf8", 0.3), noShadow: true, outline: 0.003 }, { rx: -sz * flap, rz: -0.25 });
    for (let i = 0; i < 3; i++) aTube(L, R, [-0.16 + i * 0.1, -0.08, sz * 0.07], [-0.24 + i * 0.12, -0.34, sz * 0.18], 0.011, dark, { outline: 0.003 });
  }
}
const ANIMALS = { ibon: animalIbon, kalabaw: animalKalabaw, kabayo: animalKabayo, baka: animalBaka,
  manok: animalManok, isda: animalIsda, pato: animalPato, aso: animalAso, pusa: animalPusa,
  kambing: animalKambing, baboy: animalBaboy, palaka: animalPalaka, paruparo: animalParuparo, tutubi: animalTutubi };
// animalExtra("manok", x, z, s, {pose:"peck"}) -> ready def.extra fn; x may be (u,lt)=>x
function animalExtra(kind, x, z, s = 1, opt = {}) {
  return (lt, u, list) => ANIMALS[kind](list, typeof x === "function" ? x(u, lt) : x, z, s, { ...opt, t: lt });
}

// ---- animal sample places: detailed Pinoy sets, animals added via extra ----
function aniFence(it, z, x0, x1, h = 1.05) { // bakod na kawayan
  const f = new Geo();
  for (let x = x0; x <= x1; x += 0.42) f.cyl([x, h / 2, z], 0.055, h, "y", 8);
  f.box(x0 - 0.1, x1 + 0.1, h * 0.42, h * 0.42 + 0.07, z - 0.045, z + 0.045);
  f.box(x0 - 0.1, x1 + 0.1, h * 0.82, h * 0.82 + 0.07, z - 0.045, z + 0.045);
  addTo(it, f, { color: hx("#b39a5e"), outline: 0.008 });
}
function aniPond(it, x, z, rx, rz, dyn) { // pond with rim rocks, reeds, lily pads, ripple dyn
  const R = M4.ident();
  aEll(it, R, x, 0.015, z, rx, 0.045, rz, "#2e7ab8", { spec: 1.5, rough: 0.12, outline: 0.006 });
  aEll(it, R, x - rx * 0.18, 0.045, z - rz * 0.15, rx * 0.72, 0.03, rz * 0.68, "#4aa8d8", { spec: 1.6, rough: 0.1, outline: 0.004 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283;
    aEll(it, R, x + Math.cos(a) * rx * 1.02, 0.07, z + Math.sin(a) * rz * 1.05, 0.17, 0.1, 0.14, i % 2 ? "#9a948a" : "#8a8478", {}, { ry: a }); }
  for (const [lx, lz] of [[-0.45, 0.3], [0.5, -0.35], [0.15, 0.55]]) { // dahon ng lotus + bulaklak
    aEll(it, R, x + lx * rx, 0.075, z + lz * rz, 0.24, 0.025, 0.2, "#3e8a4a", { outline: 0.005 });
  }
  aEll(it, R, x - 0.45 * rx, 0.14, z + 0.3 * rz, 0.09, 0.08, 0.09, "#f2a8c8");
  aEll(it, R, x - 0.45 * rx, 0.19, z + 0.3 * rz, 0.045, 0.045, 0.045, "#f2c94c", { em: lin("#f2c94c", 0.3) });
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { // tambo / reeds
    const rxp = x + sx * rx * (0.92 + (i % 2) * 0.08), rzp = z + (i - 2) * rz * 0.32;
    aTube(it, R, [rxp, 0, rzp], [rxp + sx * 0.08, 0.85 + (i % 3) * 0.16, rzp], 0.02, "#4a8a3e");
    aEll(it, R, rxp + sx * 0.09, 0.95 + (i % 3) * 0.16, rzp, 0.045, 0.13, 0.045, "#8a6a3a");
  }
  if (dyn) dyn.push({ kind: "water", x, y: 0.09, z, s: rx * 0.55 });
}
function aniTrough(it, x, z, s = 1) { // labangan na may damo/tubig
  const R = M4.trs([x, 0, z], 0, [s, s, s]);
  aBox(it, R, 0, 0.24, 0, 1.5, 0.34, 0.55, "#7a5a36");
  aBox(it, R, 0, 0.42, 0, 1.36, 0.08, 0.42, "#4a8a3e");
  for (let i = 0; i < 7; i++) aEll(it, R, -0.55 + i * 0.18, 0.5, (i % 2 ? 0.1 : -0.1), 0.13, 0.09, 0.12, i % 2 ? "#57a84e" : "#3e7a34");
  for (const sx of [-1, 1]) aBox(it, R, sx * 0.62, 0.08, 0, 0.12, 0.18, 0.5, "#5e4630");
}
function aniHay(it, x, z, s = 1) { // dayami roll + loose straw
  const R = M4.trs([x, 0, z], 0, [s, s, s]);
  aCyl(it, R, 0, 0.52, 0, 0.52, 0.8, "#e0bc62", {}, { rx: Math.PI / 2 });
  aCyl(it, R, 0, 0.52, -0.41, 0.4, 0.03, "#c8a452", {}, { rx: Math.PI / 2 });
  aCyl(it, R, 0, 0.52, -0.42, 0.24, 0.03, "#e8cc7a", {}, { rx: Math.PI / 2 });
  aCyl(it, R, 0, 0.52, -0.43, 0.1, 0.03, "#b8923e", {}, { rx: Math.PI / 2 });
  for (let i = 0; i < 8; i++) aEll(it, R, -0.7 + i * 0.18, 0.04, -0.55 + (i % 3) * 0.14, 0.14, 0.035, 0.07, "#e8cc7a", {}, { ry: i * 0.7 });
}
function aniBase(it, dyn, groundCol = "#63a04c", sd = 1501) {
  addTo(it, new Geo().box(-24, 24, -0.07, -0.02, -8, 32, 5), { tex: grassTex(groundCol, "#43743a", sd), color: [1, 1, 1] });
  const hills = new Geo(); hills.cone([-16, -0.1, 36], 13, 0.6, 6.5, 14); hills.cone([15, -0.1, 38], 15, 0.6, 7.5, 14); hills.cone([0, -0.1, 42], 17, 0.6, 5.5, 14);
  addTo(it, hills, { color: hx("#4a7a58"), outline: 0.018 });
  cloudPuffs(it, sd + 1, 6, 9.6, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.2, z: 22, s: 1.1 });
}
function aniEnv(it, dyn, cz = 4.2) {
  const set = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  set.env.shadowCenter = [0, 0, cz]; set.env.shadowExtent = 13;
  return set;
}
function buildAniBukid() { // palayan para sa kalabaw (reuse detail bukid, no baked animal)
  const it = [], dyn = []; seed(1511);
  bukidDetail(it, dyn);
  const hills = new Geo(); hills.cone([-15, -0.1, 34], 12, 0.6, 6, 14); hills.cone([14, -0.1, 36], 14, 0.6, 7, 14); hills.cone([0, -0.1, 40], 16, 0.6, 5, 14);
  addTo(it, hills, { color: hx("#4a7a58"), outline: 0.018 });
  kuboHouse(it, 3.6, 11.2, 0.88);
  punoDetail(it, -4.7, 9.8, 1.05, 1512);
  palmTree(it, 5.4, 13.5, 1.05); palmTree(it, -6.2, 14.5, 1.15);
  rockCluster(it, 2.3, 1.35, 0.72, 1513);
  flowers(it, 1514, 22, -5, 5, 0.5, 2.0);
  cloudPuffs(it, 1515, 6, 9.6, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.2, z: 22, s: 1.1 });
  SETS.anibukid = aniEnv(it, dyn, 5);
}
function buildAniPastulan() { // pastulan: bakod, puno, dayami, labangan, karatula
  const it = [], dyn = []; seed(1521);
  aniBase(it, dyn, "#6aa84e", 1522);
  aniFence(it, 7.6, -7.5, 7.5, 1.1);
  punoDetail(it, 3.9, 6.4, 1.05, 1523);
  punoDetail(it, -4.8, 8.6, 0.9, 1524);
  palmTree(it, -5.6, 11, 1.0);
  aniHay(it, -2.9, 5.6, 0.95);
  aniTrough(it, 2.4, 5.9, 1);
  rockCluster(it, -3.4, 2.2, 0.6, 1525);
  grassTufts(it, 1526, 110, -6.5, 6.5, 0.4, 7.2, "#4a8a3e", 0.4);
  flowers(it, 1527, 30, -6, 6, 0.6, 7);
  const post = new Geo(); post.box(1.62, 1.76, 0, 1.72, 6.9, 7.04); addTo(it, post, { color: hx("#6a4a2e"), outline: 0.01 });
  detailSign(it, 1.69, 1.95, 6.88, 1.9, 0.44, ["PASTULAN"], "#f4ecd8", "#2e6a34");
  SETS.anipastulan = aniEnv(it, dyn);
}
function buildAniBakuran() { // bakuran: kubo, bakod, pond, puno, banderitas
  const it = [], dyn = []; seed(1531);
  aniBase(it, dyn, "#67a04c", 1532);
  addTo(it, flatQuad(-0.6, 0.012, 4.4, 6.4, 6.2), { tex: dirtTex("#c8a878", 1533), color: [1, 1, 1] }); // lupang bakuran
  kuboHouse(it, 3.1, 9.2, 0.95);
  aniFence(it, 7.8, -7.5, 1.2, 1.0);
  punoDetail(it, -4.4, 6.8, 1.0, 1534);
  bananaPlant(it, 4.6, 7.6, 0.95);
  bunting(it, -4.2, 4.2, 4.0, 7.4, 0.55, 16);
  aniPond(it, -1.9, 5.1, 1.45, 0.95, dyn);
  aniTrough(it, 2.7, 5.2, 0.85);
  grassTufts(it, 1535, 80, -6.5, 6.5, 0.4, 7.4, "#4a8a3e", 0.4);
  flowers(it, 1536, 34, -6, 6, 0.6, 7.2);
  const post = new Geo(); post.box(-2.27, -2.13, 0, 1.6, 6.6, 6.74); addTo(it, post, { color: hx("#6a4a2e"), outline: 0.01 });
  detailSign(it, -2.2, 1.82, 6.58, 1.7, 0.42, ["BAKURAN"], "#f4ecd8", "#7a4a1e");
  SETS.anibakuran = aniEnv(it, dyn);
}
function buildAniIlog() { // ilog: tubig band, pampang, bato, tambo, tulay kawayan
  const it = [], dyn = []; seed(1541);
  aniBase(it, dyn, "#5c9a4a", 1542);
  addTo(it, flatQuad(0, 0.012, 1.7, 26, 3.6), { tex: dirtTex("#c2a878", 1543), color: [1, 1, 1] }); // pampang harap
  const water = new Geo(); water.quad([13, 0.05, 3.1], [-13, 0.05, 3.1], [-13, 0.05, 8.6], [13, 0.05, 8.6], [[0, 0], [10, 0], [10, 4], [0, 4]]);
  addTo(it, water, { tex: plainTex("#3a8ac8", 5000, 0.08), color: [1, 1, 1], spec: 1.5, rough: 0.12, noShadow: true });
  const deep = new Geo(); deep.quad([13, 0.065, 5.4], [-13, 0.065, 5.4], [-13, 0.065, 8.6], [13, 0.065, 8.6], [[0, 0], [10, 0], [10, 2], [0, 2]]);
  addTo(it, deep, { tex: plainTex("#2e72b0", 5000, 0.08), color: [1, 1, 1], spec: 1.5, rough: 0.12, noShadow: true });
  addTo(it, flatQuad(0, 0.012, 10.4, 26, 3.8), { tex: grassTex("#5c9a4a", "#3e7034", 1544), color: [1, 1, 1] }); // kabilang pampang
  rockCluster(it, 3.3, 3.0, 0.8, 1545); rockCluster(it, -3.6, 3.2, 0.65, 1546); rockCluster(it, 2.6, 8.2, 0.7, 1547);
  const R = M4.ident();
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { // tambo sa gilid ng tubig
    const x = sx * (2.9 + (i % 3) * 0.35), z = 3.3 + Math.floor(i / 3) * 4.6 + (i % 2) * 0.3;
    aTube(it, R, [x, 0, z], [x + sx * 0.1, 1.0 + (i % 3) * 0.18, z], 0.022, "#4a8a3e");
    aEll(it, R, x + sx * 0.11, 1.12 + (i % 3) * 0.18, z, 0.05, 0.14, 0.05, "#8a6a3a");
  }
  // tulay na kawayan sa likod
  const bridge = new Geo();
  for (let i = 0; i < 9; i++) bridge.cyl([-4.6 + i * 0.16, 0.62, 9.3], 0.07, 5.4, "z", 9);
  for (const sx of [-1, 1]) { bridge.cyl([-4.0 + sx * 0.62, 1.25, 9.3], 0.05, 5.4, "z", 8);
    for (const z of [7.0, 9.3, 11.6]) bridge.cyl([-4.0 + sx * 0.62, 0.75, z], 0.055, 1.5, "y", 8); }
  addTo(it, bridge, { color: hx("#b39a5e"), outline: 0.01 });
  punoDetail(it, 4.6, 10.6, 1.05, 1548);
  palmTree(it, -5.8, 11.5, 1.1); bananaPlant(it, 5.6, 8.8, 0.9);
  grassTufts(it, 1549, 70, -6.5, 6.5, 0.3, 2.8, "#4a8a3e", 0.4);
  flowers(it, 1550, 24, -6, 6, 0.5, 2.6);
  const post = new Geo(); post.box(-1.42, -1.28, 0, 1.55, 2.5, 2.64); addTo(it, post, { color: hx("#6a4a2e"), outline: 0.01 });
  detailSign(it, -1.35, 1.76, 2.48, 1.35, 0.42, ["ILOG"], "#e8f4f8", "#1e5a8a");
  dyn.push({ kind: "water", x: -0.4, y: 0.1, z: 4.6, s: 1.1 }, { kind: "water", x: 2.2, y: 0.1, z: 6.2, s: 1.3 }, { kind: "water", x: -2.6, y: 0.1, z: 6.8, s: 1.2 });
  SETS.aniilog = aniEnv(it, dyn, 5);
}
function buildAniPuno() { // puno with a low branch for perched ibon + langit
  const it = [], dyn = []; seed(1561);
  aniBase(it, dyn, "#63a04c", 1562);
  kuboHouse(it, -3.8, 10.4, 0.85);
  punoDetail(it, 2.6, 7.2, 1.25, 1563);
  punoDetail(it, -4.6, 8.8, 0.85, 1564);
  // mababang sanga sa harap (perch): from screen-left trunk toward centre
  const R = M4.ident();
  aTube(it, R, [3.1, 1.15, 5.6], [1.7, 2.05, 4.6], 0.13, "#5e4630", {}, true);
  aTube(it, R, [1.7, 2.05, 4.6], [-0.9, 2.32, 4.15], 0.085, "#6a4e34", {}, true);
  aTube(it, R, [-0.9, 2.32, 4.15], [-2.2, 2.62, 4.3], 0.05, "#6a4e34", {}, true);
  for (const [lx, ly, lz, ls] of [[-2.3, 2.85, 4.3, 0.55], [-1.5, 2.7, 4.1, 0.45], [2.2, 2.45, 4.9, 0.5], [-0.4, 2.62, 4.35, 0.4]]) {
    aEll(it, R, lx, ly, lz, ls, ls * 0.62, ls * 0.75, "#3c7f42");
    aEll(it, R, lx - 0.12, ly + 0.22, lz - 0.1, ls * 0.7, ls * 0.45, ls * 0.55, "#57a84e");
    aEll(it, R, lx + 0.2, ly - 0.05, lz - 0.15, 0.09, 0.09, 0.09, "#e8b83a", { spec: 0.5 }); // mangga
  }
  aniFence(it, 8.2, -7.5, 7.5, 0.95);
  bunting(it, -4.4, 4.4, 4.3, 8.0, 0.55, 16);
  grassTufts(it, 1565, 90, -6.5, 6.5, 0.4, 7.6, "#4a8a3e", 0.4);
  flowers(it, 1566, 40, -6, 6, 0.6, 7.4);
  rockCluster(it, -3.2, 2.4, 0.55, 1567);
  SETS.anipuno = aniEnv(it, dyn);
}
function buildAniBahay() { // harap ng bahay para sa aso/pusa
  const it = [], dyn = []; seed(1571);
  aniBase(it, dyn, "#67a04c", 1572);
  concreteHouse(it, 0.4, 9.6, 1.05, { sign: "BAHAY NI LOLA" });
  kuboHouse(it, -4.2, 10.2, 0.8);
  addTo(it, flatQuad(0.2, 0.012, 4.6, 2.0, 7.5), { tex: dirtTex("#c8a878", 1573), color: [1, 1, 1] }); // daanan
  punoDetail(it, 4.3, 6.6, 1.0, 1574);
  bananaPlant(it, -4.4, 7.2, 0.9);
  aniFence(it, 7.4, -7.5, -2.6, 0.85); aniFence(it, 7.4, 3.2, 7.5, 0.85);
  bunting(it, -4.2, 4.2, 4.15, 7.2, 0.55, 16);
  grassTufts(it, 1575, 80, -6.5, 6.5, 0.4, 7.2, "#4a8a3e", 0.4);
  flowers(it, 1576, 44, -6, 6, 0.6, 7.0);
  rockCluster(it, 3.1, 2.3, 0.55, 1577);
  SETS.anibahay = aniEnv(it, dyn);
}
function buildAniKulungan() { // kulungan: bamboo pen, labangan, dayami, karatula
  const it = [], dyn = []; seed(1581);
  aniBase(it, dyn, "#7aa452", 1582);
  addTo(it, flatQuad(0, 0.012, 4.9, 8.6, 6.4), { tex: dirtTex("#b89a6a", 1583), color: [1, 1, 1] }); // lupang kulungan
  aniFence(it, 7.7, -4.6, 4.6, 1.25);
  const side = new Geo();
  for (const sx of [-1, 1]) { for (let z = 2.6; z <= 7.7; z += 0.42) side.cyl([sx * 4.6, 0.62, z], 0.055, 1.25, "y", 8);
    side.box(sx * 4.6 - 0.045, sx * 4.6 + 0.045, 0.52, 0.59, 2.5, 7.8); side.box(sx * 4.6 - 0.045, sx * 4.6 + 0.045, 1.02, 1.09, 2.5, 7.8); }
  addTo(it, side, { color: hx("#b39a5e"), outline: 0.008 });
  // bubong na pawid sa sulok (silungan)
  const R = M4.ident();
  for (const [px, pz] of [[-4.2, 6.2], [-2.2, 6.2], [-4.2, 7.5], [-2.2, 7.5]]) aCyl(it, R, px, 1.05, pz, 0.07, 2.1, "#6a4a2e");
  const roof = new Geo(); roof.hexa([[-4.7, 2.05, 7.9], [-1.7, 2.05, 7.9], [-1.7, 2.05, 5.9], [-4.7, 2.05, 5.9], [-3.2, 2.75, 7.9], [-3.2, 2.75, 7.9], [-3.2, 2.75, 5.9], [-3.2, 2.75, 5.9]]);
  addTo(it, roof, { tex: thatchTex(), color: [1, 1, 1], outline: 0.016 });
  aniTrough(it, 2.5, 6.3, 1.05);
  aniHay(it, -3.1, 5.4, 0.85);
  punoDetail(it, 4.9, 9.4, 0.95, 1584);
  kuboHouse(it, -4.6, 11.4, 0.85);
  grassTufts(it, 1585, 60, -6.5, 6.5, 0.4, 2.4, "#4a8a3e", 0.4);
  flowers(it, 1586, 20, -6, 6, 0.5, 2.2);
  const post = new Geo(); post.box(2.23, 2.37, 0, 1.7, 7.5, 7.64); addTo(it, post, { color: hx("#6a4a2e"), outline: 0.01 });
  detailSign(it, 2.3, 1.94, 7.48, 2.0, 0.46, ["KULUNGAN"], "#f4ecd8", "#7a3226");
  SETS.anikulungan = aniEnv(it, dyn);
}
function buildAniGarden() { // hardin: pond, bulaklak, bato, puno para sa palaka/paruparo
  const it = [], dyn = []; seed(1591);
  aniBase(it, dyn, "#5c9a4a", 1592);
  aniPond(it, -1.7, 4.9, 1.55, 1.0, dyn);
  punoDetail(it, 3.8, 7.0, 1.1, 1593);
  bananaPlant(it, -4.5, 7.4, 0.95); bananaPlant(it, 4.8, 8.6, 0.85);
  kuboHouse(it, 3.4, 11.0, 0.85);
  aniFence(it, 8.4, -7.5, 7.5, 0.9);
  rockCluster(it, 2.2, 2.6, 0.65, 1594); rockCluster(it, -3.6, 3.0, 0.5, 1595);
  grassTufts(it, 1596, 120, -6.5, 6.5, 0.4, 8, "#4a8a3e", 0.4);
  flowers(it, 1597, 70, -6, 6, 0.6, 8);
  const R = M4.ident();
  for (let i = 0; i < 9; i++) { // malalaking dahon / gabi leaves foreground sides
    const sx = i % 2 ? 1 : -1, lx = sx * (2.6 + (i % 3) * 0.5), lz = 2.2 + Math.floor(i / 3) * 1.1;
    aTube(it, R, [lx, 0, lz], [lx - sx * 0.15, 0.75, lz], 0.03, "#3e7a34");
    aEll(it, R, lx - sx * 0.2, 0.92, lz, 0.42, 0.1, 0.34, i % 2 ? "#4a9a44" : "#3c8a3e", {}, { rz: sx * 0.35 });
  }
  SETS.anigarden = aniEnv(it, dyn);
}

// ===== Daniel 2026-12-20: semi-realistic graphics upgrade ("mejo realistic,
// i-upgrade mo lahat") =====
// Opt-in only: episode style { realistic: true } (frame.js STYLE.realistic ->
// realisticEnv + contact shadows under cast + engine uReal rim/wrap/AO/soft
// shadow/sky glow/final S-curve) and/or the real* sets below. Characters keep
// their approved generated style; environments/vehicles/animals/props/light
// push semi-realistic. Old episodes without the flag render unchanged.
// Sets: realbukid, realkalye, realsari, realcafe, realdagat, realpastulan,
// realpalengke. Sample episode: episodes/epreal.
function realisticEnv(env, setName) {
  const e = Object.assign({}, env);
  const interior = /cafe|kubo|office|home|diner|law|sso|vault|cabin|albularyo/.test(setName || "");
  if (interior) {
    e.sunCol = lin("#ffd9a8", 1.3); e.sunSky = lin("#ffe9c4", 0.4);
    e.hemiSky = lin("#c8b490", 0.5); e.hemiGround = lin("#6a5138", 0.45);
    e.fogD = Math.min(e.fogD || 0.004, 0.002);
  } else {
    e.sunDir = V.norm([0.55, 0.68, 0.38]);            // warm late-morning sun, long soft shadows
    e.sunCol = lin("#ffd9a8", 1.38); e.sunSky = lin("#ffe9c4", 0.52);
    e.hemiSky = lin("#bcd4f2", 0.55); e.hemiGround = lin("#7a7a5e", 0.45);
    e.fog = lin("#d8e4ee", 1); e.fogD = 0.0055; e.fogH = 26; // atmospheric haze on distant layers
    e.skyTop = lin("#3f74b8"); e.skyMid = lin("#7fb0dd"); e.skyHor = lin("#f2e8ce");
  }
  return e;
}
// ---- procedural semi-realistic textures (muted, detailed, 1024px) ----
function realGrassTex() { if (TX.realGrass) return TX.realGrass; return (TX.realGrass = ctex(1024, 1024, (g) => {
  g.fillStyle = "#4d7a3c"; g.fillRect(0, 0, 1024, 1024); seed(2001);
  for (let i = 0; i < 340; i++) { g.fillStyle = `rgba(${52 + rnd() * 40},${96 + rnd() * 52},${40 + rnd() * 34},0.28)`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 34 + rnd() * 120, 18 + rnd() * 54, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(122,102,58,${0.1 + rnd() * 0.16})`; // dry soil patches
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 16 + rnd() * 60, 9 + rnd() * 30, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 16000; i++) { const x = rnd() * 1024, y = rnd() * 1024, h = 7 + rnd() * 19;
    g.strokeStyle = rnd() < 0.55 ? "rgba(38,84,34,0.75)" : rnd() < 0.5 ? "rgba(104,160,74,0.8)" : "rgba(168,190,96,0.65)";
    g.lineWidth = 1.6 + rnd() * 1.4; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + (rnd() - 0.5) * 6, y - h * 0.6, x + (rnd() - 0.5) * 12, y - h); g.stroke(); }
  speckle(g, 1024, 1024, 5000, 0.1);
})); }
function realDirtTex() { if (TX.realDirt) return TX.realDirt; return (TX.realDirt = ctex(1024, 1024, (g) => {
  g.fillStyle = "#8a6c48"; g.fillRect(0, 0, 1024, 1024); seed(2002);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${96 + rnd() * 66},${70 + rnd() * 44},${40 + rnd() * 28},0.26)`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 26 + rnd() * 96, 14 + rnd() * 46, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 3400; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(214,192,158,0.6)" : "rgba(84,62,38,0.6)";
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 1.6 + rnd() * 6.5, 1.2 + rnd() * 3.6, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(70,50,30,0.35)"; for (let i = 0; i < 46; i++) { g.lineWidth = 1 + rnd() * 2; // cracks / ruts
    let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  speckle(g, 1024, 1024, 8000, 0.13);
})); }
function realAsphaltTex() { if (TX.realAsphalt) return TX.realAsphalt; return (TX.realAsphalt = ctex(1024, 1024, (g) => {
  g.fillStyle = "#43464c"; g.fillRect(0, 0, 1024, 1024); seed(2003);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${52 + rnd() * 34},${54 + rnd() * 32},${60 + rnd() * 34},0.3)`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 110, 16 + rnd() * 50, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 12000; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(196,200,208,0.5)" : "rgba(24,25,30,0.55)";
    g.fillRect(rnd() * 1024, rnd() * 1024, 1.6 + rnd() * 2.6, 1.4 + rnd() * 2.2); } // aggregate stones
  g.strokeStyle = "rgba(20,21,26,0.55)"; for (let i = 0; i < 30; i++) { g.lineWidth = 1.4 + rnd() * 2.2; // cracks
    let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 130; y += (rnd() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 12; i++) { g.fillStyle = "rgba(30,31,36,0.4)"; g.fillRect(rnd() * 900, rnd() * 900, 70 + rnd() * 130, 44 + rnd() * 80); } // patches
})); }
function realConcreteTex() { if (TX.realConcrete) return TX.realConcrete; return (TX.realConcrete = ctex(1024, 1024, (g) => {
  g.fillStyle = "#e6ddcb"; g.fillRect(0, 0, 1024, 1024); seed(2004);
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(${150 + rnd() * 56},${138 + rnd() * 44},${112 + rnd() * 34},${0.1 + rnd() * 0.16})`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 110, 18 + rnd() * 64, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(96,86,70,0.42)"; g.lineWidth = 3;
  for (let y = 0; y <= 1024; y += 86) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  for (let r = 0; r < 12; r++) for (let x = (r % 2) * 86; x <= 1024; x += 172) { g.beginPath(); g.moveTo(x, r * 86); g.lineTo(x, r * 86 + 86); g.stroke(); }
  for (let i = 0; i < 40; i++) { const x = rnd() * 1024; g.fillStyle = `rgba(92,84,66,${0.1 + rnd() * 0.14})`;
    g.fillRect(x, rnd() * 500, 3 + rnd() * 8, 140 + rnd() * 360); } // rain streaks
  const gr = g.createLinearGradient(0, 820, 0, 1024); gr.addColorStop(0, "rgba(80,72,54,0)"); gr.addColorStop(1, "rgba(80,72,54,0.4)");
  g.fillStyle = gr; g.fillRect(0, 820, 1024, 204); // ground grime
  speckle(g, 1024, 1024, 9000, 0.1);
})); }
function realWoodTex() { if (TX.realWood) return TX.realWood; return (TX.realWood = ctex(1024, 1024, (g) => {
  seed(2005); const planks = 7, h = 1024 / planks;
  for (let i = 0; i < planks; i++) { const v = rnd() * 22;
    g.fillStyle = `rgb(${128 + v},${88 + v * 0.7},${50 + v * 0.4})`; g.fillRect(0, i * h, 1024, h);
    for (let k = 0; k < 42; k++) { g.strokeStyle = rnd() < 0.5 ? "rgba(66,40,18,0.4)" : "rgba(232,196,140,0.34)";
      g.lineWidth = 1 + rnd() * 2.2; const y = i * h + rnd() * h; g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(300, y + (rnd() - 0.5) * 9, 700, y + (rnd() - 0.5) * 9, 1024, y + (rnd() - 0.5) * 7); g.stroke(); }
    for (let k = 0; k < 3; k++) { const x = rnd() * 1024, y = i * h + h * (0.25 + rnd() * 0.5); // knots
      for (let r = 9; r > 1; r -= 2.4) { g.strokeStyle = "rgba(60,36,16,0.5)"; g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(x, y, r * 1.7, r, 0, 0, 7); g.stroke(); } }
    g.fillStyle = "rgba(40,24,10,0.65)"; g.fillRect(0, i * h, 1024, 4);
    g.fillStyle = "rgba(255,232,190,0.28)"; g.fillRect(0, i * h + 4, 1024, 3);
    for (const nx of [36, 988]) { g.fillStyle = "#3a3e46"; g.beginPath(); g.arc(nx, i * h + h / 2, 6, 0, 7); g.fill(); } // nails
  }
  speckle(g, 1024, 1024, 5000, 0.09);
})); }
function realYeroTex() { if (TX.realYero) return TX.realYero; return (TX.realYero = ctex(1024, 1024, (g) => {
  g.fillStyle = "#c9c2b4"; g.fillRect(0, 0, 1024, 1024); seed(2006);
  for (let x = 0; x < 1024; x += 56) { const gr = g.createLinearGradient(x, 0, x + 56, 0);
    gr.addColorStop(0, "rgba(62,58,52,0.62)"); gr.addColorStop(0.38, "rgba(255,252,242,0.55)");
    gr.addColorStop(0.62, "rgba(210,204,190,0.25)"); gr.addColorStop(1, "rgba(62,58,52,0.62)");
    g.fillStyle = gr; g.fillRect(x, 0, 56, 1024); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${138 + rnd() * 44},${76 + rnd() * 30},${38 + rnd() * 20},${0.1 + rnd() * 0.22})`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 8 + rnd() * 54, 5 + rnd() * 30, rnd() * 0.6, 0, 7); g.fill(); } // kalawang
  for (let i = 0; i < 44; i++) { const x = rnd() * 1024; g.fillStyle = `rgba(150,88,46,${0.12 + rnd() * 0.18})`;
    g.fillRect(x, rnd() * 600, 3 + rnd() * 6, 120 + rnd() * 300); } // rust streaks
  for (let y = 0; y < 1024; y += 256) { g.fillStyle = "rgba(62,58,52,0.45)"; g.fillRect(0, y, 1024, 5);
    for (let x = 28; x < 1024; x += 112) { g.fillStyle = "#565a63"; g.beginPath(); g.arc(x, y + 22, 7, 0, 7); g.fill();
      g.fillStyle = "rgba(255,255,255,0.65)"; g.beginPath(); g.arc(x - 2, y + 19, 2.6, 0, 7); g.fill(); } } // screws
  speckle(g, 1024, 1024, 6000, 0.09);
})); }
function realThatchTex() { if (TX.realThatch) return TX.realThatch; return (TX.realThatch = ctex(1024, 1024, (g) => {
  g.fillStyle = "#9a7a46"; g.fillRect(0, 0, 1024, 1024); seed(2007);
  for (let i = 0; i < 9000; i++) { g.strokeStyle = rnd() < 0.5 ? "rgba(82,58,26,0.55)" : rnd() < 0.5 ? "rgba(226,196,132,0.55)" : "rgba(160,128,72,0.6)";
    g.lineWidth = 1.8 + rnd() * 1.6; const x = rnd() * 1024, y = rnd() * 1024;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 14, y + 26 + rnd() * 44); g.stroke(); }
  for (let y = 0; y < 1024; y += 128) { g.fillStyle = "rgba(62,42,16,0.42)"; g.fillRect(0, y, 1024, 9);
    g.fillStyle = "rgba(240,214,150,0.3)"; g.fillRect(0, y + 9, 1024, 5); } // layered rows
})); }
function realBambooTex() { if (TX.realBamboo) return TX.realBamboo; return (TX.realBamboo = ctex(1024, 1024, (g) => {
  seed(2008);
  for (let x = 0; x < 1024; x += 92) { const v = rnd() * 18;
    const gr = g.createLinearGradient(x, 0, x + 92, 0);
    gr.addColorStop(0, `rgb(${140 + v},${108 + v},${58})`); gr.addColorStop(0.45, `rgb(${206 + v},${172 + v},${104})`);
    gr.addColorStop(1, `rgb(${128 + v},${98 + v},${52})`); g.fillStyle = gr; g.fillRect(x, 0, 92, 1024);
    g.fillStyle = "rgba(84,60,28,0.7)"; g.fillRect(x, 0, 5, 1024);
    for (let y = 60 + rnd() * 60; y < 1024; y += 210) { g.fillStyle = "rgba(96,70,34,0.55)"; g.fillRect(x, y, 92, 10);
      g.fillStyle = "rgba(244,222,168,0.5)"; g.fillRect(x, y + 10, 92, 5); } } // nodes
  speckle(g, 1024, 1024, 6000, 0.09);
})); }
function realStoneTex() { if (TX.realStone) return TX.realStone; return (TX.realStone = ctex(1024, 1024, (g) => {
  g.fillStyle = "#7d7f84"; g.fillRect(0, 0, 1024, 1024); seed(2009);
  for (let i = 0; i < 240; i++) { const v = 96 + rnd() * 62;
    g.fillStyle = `rgba(${v},${v * 0.98},${v * 1.04},0.34)`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 22 + rnd() * 84, 14 + rnd() * 48, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(74,110,58,${0.12 + rnd() * 0.2})`; // moss
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 12 + rnd() * 44, 8 + rnd() * 26, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(48,50,56,0.5)"; for (let i = 0; i < 36; i++) { g.lineWidth = 1.2 + rnd() * 2;
    let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 110; y += (rnd() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
  speckle(g, 1024, 1024, 11000, 0.13);
})); }
function realWaterTex() { if (TX.realWater) return TX.realWater; return (TX.realWater = ctex(1024, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, "#2e7cae"); gr.addColorStop(0.55, "#3590c0"); gr.addColorStop(1, "#48a8cc");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); seed(2010);
  for (let i = 0; i < 520; i++) { const y = rnd() * 1024, x = rnd() * 1024, len = 26 + rnd() * 120;
    g.strokeStyle = rnd() < 0.62 ? `rgba(226,246,255,${0.14 + rnd() * 0.3})` : `rgba(18,72,108,${0.16 + rnd() * 0.24})`;
    g.lineWidth = 1.6 + rnd() * 3.2; g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 4 - rnd() * 6, x + len, y); g.stroke(); } // ripple streaks
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,252,238,${0.35 + rnd() * 0.5})`; // sun sparkle
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 2 + rnd() * 7, 1 + rnd() * 2.2, 0, 0, 7); g.fill(); }
})); }
function realSandTex() { if (TX.realSand) return TX.realSand; return (TX.realSand = ctex(1024, 1024, (g) => {
  g.fillStyle = "#e2cf9f"; g.fillRect(0, 0, 1024, 1024); seed(2011);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(${196 + rnd() * 36},${168 + rnd() * 30},${112 + rnd() * 26},0.26)`;
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 30 + rnd() * 100, 14 + rnd() * 42, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 14000; i++) { g.fillStyle = rnd() < 0.55 ? "rgba(250,240,210,0.6)" : "rgba(168,140,92,0.55)";
    g.fillRect(rnd() * 1024, rnd() * 1024, 1.8, 1.5); }
  for (let i = 0; i < 60; i++) { g.fillStyle = rnd() < 0.5 ? "#f6ead2" : "#e8b8a8"; // shells
    g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 4 + rnd() * 7, 3 + rnd() * 5, rnd() * 3, 0, 7); g.fill(); }
})); }
function realLeafTex() { if (TX.realLeaf) return TX.realLeaf; return (TX.realLeaf = ctex(512, 512, (g) => {
  g.fillStyle = "#2e5c34"; g.fillRect(0, 0, 512, 512); seed(2012);
  for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512, a = rnd() * 6.28, L = 15 + rnd() * 24;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = rnd() < 0.45 ? "rgba(44,104,52,0.9)" : rnd() < 0.55 ? "rgba(84,156,74,0.9)" : "rgba(140,196,96,0.85)";
    g.beginPath(); g.ellipse(0, 0, L / 2, L / 5.2, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(220,244,190,0.5)"; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); g.stroke(); g.restore(); } // leaf + vein
})); }
// ---- contact shadows (AO feel): layered soft ellipses, no alpha needed ----
let _csMesh = null;
function contactShadowItem(x, z, rx, rz, y = 0) {
  if (!_csMesh) { const g = new Geo(); g.ellip([0, 0, 0], [1, 0.02, 1], 22); _csMesh = mesh(g); }
  return { mesh: _csMesh, model: M4.trs([x + 0.07, y + 0.025, z + 0.05], 0, [rx, 1, rz]),
           mat: { color: hx("#2c3424"), outline: 0, noShadow: true, shadowK: 0 } };
}
function contactShadow(it, x, z, rx, rz, y = 0) {
  const layers = [[1.22, "#3d4436"], [1.0, "#30382a"], [0.76, "#232a20"]];
  layers.forEach(([k, col], i) => {
    const g = new Geo(); g.ellip([x + 0.08, y + 0.014 + i * 0.008, z + 0.06], [rx * k, 0.016, rz * k], 22);
    addTo(it, g, { color: hx(col), outline: 0, noShadow: true, shadowK: 0 });
  });
}
function realFurShine(list, x, y, z, rx, rz = 0.3) { // sun sheen strip on animal back
  const g = new Geo(); g.ellip([x, y, z], [rx, 0.07, rz], 14);
  list.push({ mesh: mesh(g), model: ID, mat: { color: hx("#f4ecd8"), em: lin("#fff2d8", 0.16), outline: 0, noShadow: true } });
}
function hazeHills(it, sd = 2101) { // distant layers, paler with distance (atmospheric depth)
  const far = new Geo(), mid = new Geo();
  far.cone([-17, -0.1, 44], 15, 0.5, 7.5, 16); far.cone([16, -0.1, 46], 16, 0.5, 8.5, 16); far.cone([0, -0.1, 50], 19, 0.5, 6.5, 16);
  mid.cone([-14, -0.1, 35], 12, 0.5, 5.6, 15); mid.cone([14.5, -0.1, 37], 13, 0.5, 6.4, 15);
  addTo(it, far, { color: hx("#8fb2c4"), outline: 0, noShadow: true });
  addTo(it, mid, { color: hx("#5d8a72"), outline: 0.012, noShadow: true });
}
function realTree(it, x, z, s = 1, sd = 2111) { // punoDetail + leaf-textured canopy shell + contact shadow
  punoDetail(it, x, z, s, sd);
  const shell = new Geo(); seed(sd + 7);
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, rr = (0.7 + rnd() * 0.75) * s;
    shell.ellip([x + Math.cos(a) * rr, (3.15 + rnd() * 1.05) * s, z + Math.sin(a) * rr * 0.55 - 0.34 * s],
      [(0.5 + rnd() * 0.3) * s, (0.36 + rnd() * 0.2) * s, (0.4 + rnd() * 0.22) * s], 12); }
  addTo(it, shell, { tex: realLeafTex(), color: [1.06, 1.08, 1.0], outline: 0.008 });
  contactShadow(it, x + 0.25 * s, z + 0.15 * s, 1.5 * s, 0.95 * s);
}
function glassShine(it, cx, cy, z, w, h) { // diagonal reflection streaks on glass
  const g = new Geo();
  for (const [ox, ww] of [[-0.22, 0.13], [0.1, 0.07]])
    g.quad([cx + (ox + ww) * w, cy - h / 2, z], [cx + ox * w, cy - h / 2, z],
           [cx + (ox + 0.34) * w, cy + h / 2, z], [cx + (ox + 0.34 + ww) * w, cy + h / 2, z],
           [[0, 0], [1, 0], [1, 1], [0, 1]]);
  addTo(it, g, { color: hx("#eaf6ff"), em: lin("#eaf6ff", 0.5), spec: 1.6, rough: 0.08, outline: 0, noShadow: true });
}
function tireTread(it, cx, cz, s, dx, r, dz = -0.58) { // tread blocks around a vehicle wheel
  const g = new Geo();
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283;
    const x = cx + (dx + Math.cos(a) * (r + 0.012)) * s, y = (r + Math.sin(a) * (r + 0.012)) * s;
    g.box(x - 0.05 * s, x + 0.05 * s, y - 0.035 * s, y + 0.035 * s, cz + (dz - 0.13) * s, cz + (dz + 0.02) * s); }
  addTo(it, g, { color: hx("#26262e"), outline: 0.004 });
}
function realJeepDetail(it, cx, cz, s) { // chrome, glow, tread, dust, contact shadow over vehicleJeep
  contactShadow(it, cx + 0.1 * s, cz, 2.85 * s, 0.85 * s);
  vBox(it, cx, cz, s, -2.62, 2.6, 0.4, 0.5, -0.6, -0.56, "#d8dde4", { spec: 1.7, rough: 0.12 }); // chrome side trim
  vBox(it, cx, cz, s, -1.15, 2.65, 1.98, 2.04, -0.6, 0.6, "#eef0f2", { spec: 1.2, rough: 0.25 }); // roof sheen
  glassShine(it, cx - 1.11 * s, 1.48 * s, cz - 0.545 * s, 0.34 * s, 0.6 * s);                       // windshield reflection
  for (const dz of [-0.38, 0.38]) vEll(it, cx, cz, s, -2.68, 0.92, dz, 0.1, 0.17, 0.17, "#fff6d8", { em: lin("#ffe9a8", 1.5), outline: 0 }); // headlight glow
  tireTread(it, cx, cz, s, -1.85, 0.42); tireTread(it, cx, cz, s, 1.75, 0.42);
  vBox(it, cx, cz, s, -2.5, 2.55, 0.42, 0.56, -0.585, -0.565, "#8a6a4a", { outline: 0 });           // road dust low on body
}
function realTrikeDetail(it, cx, cz, s) {
  contactShadow(it, cx, cz - 0.2 * s, 1.65 * s, 0.95 * s);
  vBox(it, cx, cz, s, -0.85, 0.95, 0.32, 0.44, -0.97, -0.94, "#d8dde4", { spec: 1.6, rough: 0.14 }); // chrome trim
  glassShine(it, cx - 0.89 * s, 1.24 * s, cz - 0.94 * s, 0.3 * s, 0.52 * s);
  vEll(it, cx, cz, s, -1.16, 0.92, 0.18, 0.08, 0.14, 0.14, "#fff6d8", { em: lin("#ffe9a8", 1.4), outline: 0 });
  tireTread(it, cx, cz, s, 0.55, 0.3, -0.92);
}
function realBangkaDetail(it, cx, cz, s) { // water reflection shadow + hull sheen + wet band
  contactShadow(it, cx, cz + 0.1 * s, 2.7 * s, 1.5 * s, 0.015);
  vBox(it, cx, cz, s, -2.05, 2.3, 0.44, 0.56, -0.52, -0.46, "#1e5a84", { spec: 1.5, rough: 0.1 });  // wet waterline band
  vBox(it, cx, cz, s, -2.0, 2.28, 0.8, 0.88, -0.52, -0.47, "#bfe4f8", { spec: 1.7, rough: 0.08, outline: 0 }); // hull sheen
}
// ---- realistic sets ----
function buildRealBukid() { // palayan + kubo + kalabaw place, water shine, haze hills
  const it = [], dyn = []; seed(2201);
  bukidDetail(it, dyn);
  const shine = new Geo(); // sun glints on paddy water
  for (const [x, z, w] of [[3.2, 6.4, 3.4], [-3.6, 9.8, 4.2], [2.6, 12.5, 3.0], [-2.8, 5.2, 2.6]])
    shine.quad([x + w / 2, 0.035, z], [x - w / 2, 0.035, z], [x - w / 2, 0.035, z + 0.5], [x + w / 2, 0.035, z + 0.5], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  addTo(it, shine, { color: hx("#eaf6ff"), em: lin("#dff2ff", 0.55), spec: 1.8, rough: 0.06, outline: 0, noShadow: true });
  hazeHills(it, 2202);
  kuboHouse(it, 3.6, 11.2, 0.9);
  realTree(it, -4.7, 9.8, 1.05, 2203);
  palmTree(it, 5.4, 13.5, 1.05); palmTree(it, -6.2, 14.5, 1.15);
  rockCluster(it, 2.3, 1.35, 0.72, 2204);
  contactShadow(it, 3.6, 11.0, 1.9, 1.2);
  flowers(it, 2205, 22, -5, 5, 0.5, 2.0);
  cloudPuffs(it, 2206, 6, 9.6, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.2, z: 22, s: 1.1 });
  SETS.realbukid = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.realbukid.env.shadowCenter = [0, 0, 5]; SETS.realbukid.env.shadowExtent = 14;
}
function buildRealKalye() { // barangay street: asphalt, buildings, jeepney, poste/wires
  const it = [], dyn = []; seed(2211);
  addTo(it, flatQuad(0, -0.03, 9, 46, 26), { tex: realGrassTex(), color: [1, 1, 1] });
  addTo(it, new Geo().box(-23, 23, -0.02, 0.0, -3.5, 5.6, 4.2), { tex: realAsphaltTex(), color: [1, 1, 1], spec: 0.35, rough: 0.5 });
  const line = new Geo(); for (let i = -8; i < 9; i++) line.box(i * 1.6 - 0.42, i * 1.6 + 0.42, 0.012, 0.03, 3.05, 3.23);
  addTo(it, line, { color: hx("#e8e2cc"), noShadow: true });
  addTo(it, new Geo().box(-23, 23, 0, 0.13, 5.6, 6.85, 2.4), { tex: realConcreteTex(), color: [0.92, 0.92, 0.9] }); // bangketa
  addTo(it, new Geo().box(-23, 23, 0, 0.13, 0.05, 0.6, 2.4), { tex: realConcreteTex(), color: [0.88, 0.88, 0.86] });
  const puddle = new Geo(); puddle.ellip([2.7, 0.018, 1.55], [1.15, 0.014, 0.42], 20); puddle.ellip([-3.4, 0.018, 4.9], [0.85, 0.014, 0.34], 18);
  addTo(it, puddle, { tex: realWaterTex(), color: [1.15, 1.15, 1.15], spec: 1.9, rough: 0.05, outline: 0, noShadow: true }); // sky reflection
  buildingRow(it, 6.9, 1);
  vehicleJeep(it, 0, 3.55, 0.84); realJeepDetail(it, 0, 3.55, 0.84);
  realTree(it, -5.1, 6.3, 0.92, 2212); palmTree(it, 5.3, 6.5, 0.9);
  bunting(it, -4.6, 4.6, 5.0, 5.7, 0.5, 16);
  dCyl(it, 5.9, 0, 6.1, 1, 0, 2.7, 0, 0.09, 5.4, "y", "#6a5a48");
  dBox(it, 5.9, 0, 6.1, 1, -0.8, 0.8, 4.9, 5.02, -0.05, 0.05, "#6a5a48");
  for (const wy of [4.96, 4.72]) for (let i = 0; i < 8; i++) {
    const x0 = 5.9 - i * 1.6, x1 = 5.9 - (i + 1) * 1.6;
    dTube(it, 0, 0, 0, 1, [x0, wy - Math.sin(i / 8 * 3.14) * 0.17, 6.1], [x1, wy - Math.sin((i + 1) / 8 * 3.14) * 0.17, 6.1], 0.018, "#2e2a28");
  }
  grassTufts(it, 2213, 44, -6.5, 6.5, 6.0, 7.2, "#4a7a3e", 0.4);
  cloudPuffs(it, 2214, 6, 9.8, 22);
  dyn.push({ kind: "clouds", x: 0, y: 10.4, z: 21, s: 1.05 });
  SETS.realkalye = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.realkalye.env.shadowCenter = [0, 0, 4.2]; SETS.realkalye.env.shadowExtent = 13;
}
function buildRealSari() { // sari-sari store + tricycle, jars/bottles, yero roof
  const it = [], dyn = []; seed(2221);
  addTo(it, flatQuad(0, -0.03, 9, 46, 26), { tex: realGrassTex(), color: [1, 1, 1] });
  addTo(it, new Geo().box(-23, 23, -0.02, 0.0, -3.5, 5.9, 4.6), { tex: realDirtTex(), color: [1, 1, 1] });
  const store = new Geo(); store.box(-3.6, 3.6, 0, 3.15, 6.6, 9.6, 2.6);
  addTo(it, store, { tex: realConcreteTex(), color: hx("#f0c86a"), outline: 0.016 });
  const roof = new Geo();
  roof.hexa([[-4.0, 3.12, 9.95], [4.0, 3.12, 9.95], [4.0, 3.12, 6.25], [-4.0, 3.12, 6.25],
             [-4.0, 4.05, 8.1], [4.0, 4.05, 8.1], [4.0, 4.05, 8.1], [-4.0, 4.05, 8.1]], 0.62);
  addTo(it, roof, { tex: realYeroTex(), color: hx("#b85a44"), outline: 0.016 });
  const awn = new Geo();
  awn.hexa([[-3.85, 2.62, 6.55], [3.85, 2.62, 6.55], [3.85, 2.3, 5.45], [-3.85, 2.3, 5.45],
            [-3.85, 2.72, 6.55], [3.85, 2.72, 6.55], [3.85, 2.4, 5.45], [-3.85, 2.4, 5.45]], 0.7);
  addTo(it, awn, { tex: awningTex("#2a9a6a", "#f4ecd8"), color: [1, 1, 1], outline: 0.012 });
  const shelf = new Geo(); shelf.box(-3.25, 3.25, 0.42, 2.3, 6.42, 6.6);
  addTo(it, shelf, { tex: realWoodTex(), color: [0.72, 0.62, 0.52], outline: 0.012 });
  const goodsCols = ["#c83a3a", "#e8a83a", "#2a8a5e", "#2a6ac8", "#e87ab8", "#f0e6cc"];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) {
    const gx = -3.05 + i * 0.435, gy = 0.58 + r * 0.46;
    if ((i + r) % 3 === 0) { const jar = new Geo(); jar.cyl([gx, gy + 0.17, 6.34], 0.13, 0.34, "y", 14);
      addTo(it, jar, { color: hx(goodsCols[(i + r) % 6]), spec: 1.1, rough: 0.22, outline: 0.006 }); }
    else { const g = new Geo(); g.box(gx - 0.16, gx + 0.16, gy, gy + 0.36, 6.26, 6.42);
      addTo(it, g, { color: hx(goodsCols[(i + r) % 6]), outline: 0.005, noShadow: true }); }
  }
  detailSign(it, 0, 3.48, 6.42, 4.9, 1.0, ["ALING NENA'S", ["SARI-SARI STORE", 0.8]], "#f4ecd8", "#b8322c");
  detailSign(it, -2.85, 1.55, 6.34, 1.05, 0.5, ["MAY YELO", ["₱5", 0.85]], "#ffffff", "#1e4a7a");
  detailSign(it, 2.9, 1.62, 6.34, 1.15, 0.5, ["LOAD NA", ["DITO", 0.85]], "#26302a", "#ffd36a");
  const crates = new Geo();
  for (const [cx, cy, cz] of [[-3.15, 0.32, 5.75], [-3.15, 0.95, 5.8], [3.25, 0.32, 5.85]]) crates.box(cx - 0.44, cx + 0.44, cy - 0.31, cy + 0.31, cz - 0.38, cz + 0.38);
  addTo(it, crates, { tex: realWoodTex(), color: [1, 1, 1], outline: 0.012 });
  contactShadow(it, -3.15, 5.75, 0.62, 0.5); contactShadow(it, 3.25, 5.85, 0.62, 0.5);
  palmTree(it, -4.6, 6.9, 1.0); palmTree(it, 4.7, 7.3, 0.9);
  bunting(it, -4.4, 4.4, 4.5, 5.9, 0.5, 16);
  vehicleTricycle(it, 0.1, 3.5, 0.97); realTrikeDetail(it, 0.1, 3.5, 0.97);
  grassTufts(it, 2222, 60, -6.5, 6.5, 0.4, 6.2, "#4a7a3e", 1.6);
  cloudPuffs(it, 2223, 6, 9.8, 22);
  dyn.push({ kind: "clouds", x: 0, y: 10.4, z: 21, s: 1.05 });
  SETS.realsari = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.realsari.env.shadowCenter = [0, 0, 4.4]; SETS.realsari.env.shadowExtent = 13;
}
function buildRealCafe() { // cafe interior + kalan/kaldero, wood, capiz glow, steam
  const it = [], dyn = []; seed(2231);
  TX.realCafeWall = wallpaperTex("#c4a476", "#b08e60", "#f0e0b8");
  room(it, TX.realCafeWall, realWoodTex(), 6, 6, 3.4, null);
  detailSign(it, 0, 2.86, 5.9, 3.3, 0.86, ["KAPE ALAMID", ["PREMIUM", 0.62]], "#2e1e14", "#e8c87a");
  addTo(it, picQuad(-1.95, 1.85, 5.96, 0.95, 1.25), { tex: capizTex(), color: [1, 1, 1], em: lin("#ffe9b8", 0.5), mode: 2, toonLight: 0, noShadow: true });
  glassShine(it, -1.95, 1.85, 5.94, 0.95, 1.25);
  const wf = new Geo(); wf.box(-2.5, -1.4, 2.5, 2.58, 5.88, 5.98); wf.box(-2.5, -1.4, 1.14, 1.22, 5.88, 5.98);
  wf.box(-2.5, -2.42, 1.22, 2.5, 5.9, 5.98); wf.box(-1.48, -1.4, 1.22, 2.5, 5.9, 5.98);
  addTo(it, wf, { tex: realWoodTex(), color: [0.6, 0.5, 0.42], outline: 0.012 });
  detailSign(it, 1.28, 2.0, 5.9, 1.05, 0.95, ["MENU", ["ALAMID ₱₱₱", 0.62], ["BARAKO ₱", 0.62]], "#26302a", "#f2e6c8");
  const beams = new Geo(); for (const bz of [1.2, 3.0, 4.8]) beams.box(-6, 6, 3.18, 3.4, bz - 0.14, bz + 0.14);
  addTo(it, beams, { tex: realWoodTex(), color: [0.62, 0.52, 0.44], outline: 0.012 });
  // counter + jars (back right)
  addTo(it, new Geo().box(1.15, 2.75, 0, 1.02, 5.05, 5.85, 1.2), { tex: realWoodTex(), color: [0.85, 0.76, 0.66], outline: 0.014 });
  addTo(it, new Geo().box(1.08, 2.82, 1.02, 1.1, 4.98, 5.92), { tex: realWoodTex(), color: [0.66, 0.56, 0.46], outline: 0.012 });
  for (let i = 0; i < 3; i++) {
    const jar = new Geo(); jar.cyl([1.45 + i * 0.46, 1.34, 5.45], 0.15, 0.46, "y", 16);
    addTo(it, jar, { color: hx("#7a5230"), spec: 1.25, rough: 0.18, outline: 0.008 });
    const lid = new Geo(); lid.cyl([1.45 + i * 0.46, 1.6, 5.45], 0.16, 0.07, "y", 16);
    addTo(it, lid, { color: hx("#c8ccd4"), spec: 1.5, rough: 0.16, outline: 0.007 });
  }
  contactShadow(it, 1.95, 5.35, 1.0, 0.55, 0.01);
  // table + cup + cake (centre-right)
  addTo(it, new Geo().box(0.15, 2.35, 0.74, 0.81, 3.55, 4.6, 1.1), { tex: realWoodTex(), color: [0.9, 0.8, 0.7], outline: 0.012 });
  const tl = new Geo(); for (const x of [0.32, 2.18]) for (const z of [3.7, 4.45]) tl.box(x - 0.05, x + 0.05, 0, 0.74, z - 0.05, z + 0.05);
  addTo(it, tl, { tex: realWoodTex(), color: [0.6, 0.5, 0.42], outline: 0.008 });
  contactShadow(it, 1.25, 4.05, 1.25, 0.62, 0.01);
  const cup = new Geo(); cup.cyl([0.85, 0.885, 4.0], 0.145, 0.15, "y", 20);
  addTo(it, cup, { color: hx("#f6f2ea"), spec: 1.1, rough: 0.22, outline: 0.008 });
  const cof = new Geo(); cof.cyl([0.85, 0.955, 4.0], 0.125, 0.02, "y", 20);
  addTo(it, cof, { color: hx("#3e2412"), spec: 1.7, rough: 0.08, noShadow: true });
  dyn.push({ kind: "smoke", x: 0.85, y: 1.02, z: 4.0, s: 0.32 }); // singaw ng kape
  const saucer = new Geo(); saucer.cyl([0.85, 0.825, 4.0], 0.21, 0.03, "y", 22);
  addTo(it, saucer, { color: hx("#f6f2ea"), spec: 1.0, outline: 0.007 });
  const cake = new Geo(); cake.cyl([1.65, 0.9, 4.25], 0.19, 0.15, "y", 22);
  addTo(it, cake, { color: hx("#e8b8c8"), outline: 0.008 });
  const cherryTop = new Geo(); cherryTop.sphere([1.65, 1.02, 4.25], 0.05, 12);
  addTo(it, cherryTop, { color: hx("#c92a2a"), spec: 1.3, rough: 0.2, outline: 0.004 });
  // kalan + kaldero (foreground left) with apoy/usok
  const seat = kalanDetail(it, -1.55, 3.15, 1.18, dyn);
  kaldero(it, -1.55, seat, 3.15, 1.18, dyn);
  contactShadow(it, -1.55, 3.15, 0.85, 0.7, 0.01);
  const woodpile = new Geo();
  for (let i = 0; i < 5; i++) woodpile.cyl([-2.5, 0.11 + Math.floor(i / 3) * 0.19, 3.0 + (i % 3) * 0.24], 0.085, 0.9, "x", 10);
  addTo(it, woodpile, { tex: realWoodTex(), color: [0.8, 0.7, 0.6], outline: 0.01 });
  for (const lx of [-2.3, 2.3]) { // pendant lamps with glow
    const cord = new Geo(); cord.cyl([lx, 3.05, 3.1], 0.02, 0.7, "y", 6); addTo(it, cord, { color: [0.1, 0.1, 0.1] });
    const shade = new Geo(); shade.cone([lx, 2.42, 3.1], 0.42, 0.1, 0.34, 22);
    addTo(it, shade, { color: hx("#2f6a5a"), spec: 1.2, rough: 0.3, outline: 0.012 });
    const bulb = new Geo(); bulb.sphere([lx, 2.4, 3.1], 0.11, 16);
    addTo(it, bulb, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 3.2), noShadow: true });
  }
  addTo(it, new Geo().box(-1.9, 1.9, 0.012, 0.03, 3.2, 5.4, 1.15), { tex: banigTex(), color: [1, 1, 1], outline: 0.006 });
  SETS.realcafe = { items: it, env: envInterior("#ffd9a8", [-0.3, 0.8, 0.5], "#7a5a3e", 1.18), dyn };
  SETS.realcafe.env.shadowCenter = [0, 0.8, 3.2]; SETS.realcafe.env.shadowExtent = 7;
}
function buildRealDagat() { // dagat: water reflection, sand, bangka, haze islands
  const it = [], dyn = []; seed(2241);
  addTo(it, new Geo().box(-24, 24, -0.08, -0.04, 2.2, 40, 6), { tex: realWaterTex(), color: [1, 1, 1], spec: 1.7, rough: 0.08, noShadow: true });
  addTo(it, new Geo().box(-24, 24, -0.04, 0.0, -8, 2.7, 5), { tex: realSandTex(), color: [1, 1, 1] });
  const wet = new Geo(); wet.quad([24, 0.012, 1.7], [-24, 0.012, 1.7], [-24, 0.012, 2.85], [24, 0.012, 2.85], [[0, 0], [16, 0], [16, 1], [0, 1]]);
  addTo(it, wet, { tex: realSandTex(), color: [0.78, 0.74, 0.68], spec: 1.4, rough: 0.12, noShadow: true }); // wet sand sheen
  const foam = new Geo(); seed(2242);
  for (let i = 0; i < 16; i++) foam.ellip([-9 + i * 1.2, 0.045, 2.55 + Math.sin(i * 2.1) * 0.18], [0.58, 0.03, 0.15], 12);
  for (let i = 0; i < 12; i++) foam.ellip([-7.5 + i * 1.35, 0.04, 3.6 + Math.cos(i * 1.7) * 0.2], [0.5, 0.025, 0.12], 12);
  addTo(it, foam, { color: hx("#ffffff"), em: lin("#ffffff", 0.3), outline: 0, noShadow: true });
  const glint = new Geo(); // sun path on water
  for (let i = 0; i < 9; i++) glint.quad([2.6 - i * 0.16, 0.02, 5 + i * 1.7], [0.7 - i * 0.1, 0.02, 5 + i * 1.7],
    [0.7 - i * 0.1, 0.02, 5.7 + i * 1.7], [2.6 - i * 0.16, 0.02, 5.7 + i * 1.7], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  addTo(it, glint, { color: hx("#fff2d8"), em: lin("#ffe9b8", 0.5), spec: 1.9, rough: 0.05, outline: 0, noShadow: true });
  hazeHills(it, 2243);
  const isl = new Geo(); isl.ellip([-8.5, 0.35, 19], [4.6, 1.6, 2], 16); isl.ellip([9, 0.3, 20], [5.2, 1.35, 2], 16);
  addTo(it, isl, { tex: realLeafTex(), color: [0.9, 1.0, 0.92], outline: 0.01, noShadow: true });
  palmTree(it, -3.8, 1.3, 1.08); palmTree(it, 4.1, 1.7, 0.92);
  contactShadow(it, -3.5, 1.45, 0.9, 0.6); contactShadow(it, 4.3, 1.85, 0.8, 0.55);
  kuboHouse(it, 3.7, 5.6, 0.72);
  rockCluster(it, -3.2, 2.5, 0.62, 2244);
  vehicleBangka(it, -0.35, 3.85, 1.08); realBangkaDetail(it, -0.35, 3.85, 1.08);
  cloudPuffs(it, 2245, 7, 9.4, 23);
  dyn.push({ kind: "water", x: -0.4, y: 0.05, z: 4.6, s: 1.15 }, { kind: "water", x: -3.0, y: 0.05, z: 6.6, s: 0.9 },
           { kind: "clouds", x: 0, y: 10.0, z: 22, s: 1.1 });
  SETS.realdagat = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.realdagat.env.shadowCenter = [0, 0, 4.2]; SETS.realdagat.env.shadowExtent = 13;
}
function buildRealPastulan() { // pastulan: grass, bakod, puno, dayami, labangan
  const it = [], dyn = []; seed(2251);
  addTo(it, new Geo().box(-24, 24, -0.07, -0.02, -8, 34, 5.5), { tex: realGrassTex(), color: [1, 1, 1] });
  addTo(it, flatQuad(0.4, 0.012, 3.6, 2.0, 9), { tex: realDirtTex(), color: [1, 1, 1] }); // daang lupa
  hazeHills(it, 2252);
  aniFence(it, 7.8, -8, 8, 1.12);
  realTree(it, 4.1, 6.5, 1.08, 2253);
  realTree(it, -5.0, 8.8, 0.92, 2254);
  palmTree(it, -5.9, 11.5, 1.0);
  aniHay(it, -3.1, 5.8, 0.98); contactShadow(it, -3.1, 5.8, 0.95, 0.7);
  aniTrough(it, 2.6, 6.1, 1.02); contactShadow(it, 2.6, 6.1, 0.95, 0.55);
  const troughShine = new Geo(); troughShine.quad([3.25, 0.52, 5.92], [1.95, 0.52, 5.92], [1.95, 0.52, 6.28], [3.25, 0.52, 6.28], [[0, 0], [1, 0], [1, 1], [0, 1]]);
  addTo(it, troughShine, { tex: realWaterTex(), color: [1.1, 1.1, 1.1], spec: 1.8, rough: 0.06, outline: 0, noShadow: true });
  rockCluster(it, -3.6, 2.2, 0.62, 2255);
  grassTufts(it, 2256, 150, -7, 7, 0.4, 7.6, "#477a3a", 0.4);
  flowers(it, 2257, 36, -6.5, 6.5, 0.6, 7.4);
  const post = new Geo(); post.box(1.72, 1.86, 0, 1.78, 7.15, 7.29); addTo(it, post, { tex: realWoodTex(), color: [0.8, 0.7, 0.6], outline: 0.01 });
  detailSign(it, 1.79, 2.02, 7.12, 2.0, 0.46, ["PASTULAN"], "#f4ecd8", "#2e6a34");
  cloudPuffs(it, 2258, 6, 9.8, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.4, z: 22, s: 1.1 });
  SETS.realpastulan = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.realpastulan.env.shadowCenter = [0, 0, 4.6]; SETS.realpastulan.env.shadowExtent = 13;
}
function buildRealPalengke() { // palengke: stalls, awnings, gulay/prutas/isda, signage
  const it = [], dyn = []; seed(2261);
  addTo(it, new Geo().box(-24, 24, -0.05, -0.01, -8, 30, 5), { tex: realConcreteTex(), color: [0.9, 0.9, 0.88] });
  const wet = new Geo(); wet.ellip([2.4, 0.012, 1.7], [1.5, 0.014, 0.6], 20); wet.ellip([-3.1, 0.012, 2.6], [1.1, 0.014, 0.5], 18);
  addTo(it, wet, { tex: realWaterTex(), color: [1.05, 1.05, 1.05], spec: 1.8, rough: 0.06, outline: 0, noShadow: true }); // basang sahig
  buildingRow(it, 11.5, 0.9);
  hazeHills(it, 2262);
  const stall = (cx, cz, awnCol, signLines, kind) => {
    addTo(it, new Geo().box(cx - 1.55, cx + 1.55, 0.72, 0.82, cz - 0.75, cz + 0.75, 1.1),
      { tex: realWoodTex(), color: [0.92, 0.84, 0.74], outline: 0.013 });
    const legs = new Geo(); for (const dx of [-1.42, 1.42]) for (const dz of [-0.62, 0.62])
      legs.box(cx + dx - 0.055, cx + dx + 0.055, 0, 0.72, cz + dz - 0.055, cz + dz + 0.055);
    addTo(it, legs, { tex: realWoodTex(), color: [0.66, 0.56, 0.46], outline: 0.009 });
    for (const dx of [-1.6, 1.6]) for (const dz of [-0.8, 0.8]) {
      const p = new Geo(); p.cyl([cx + dx, 1.45, cz + dz], 0.05, 2.9, "y", 10);
      addTo(it, p, { tex: realBambooTex(), color: [1, 1, 1], outline: 0.008 });
    }
    const awn = new Geo();
    awn.quad([cx + 1.95, 2.62, cz - 1.15], [cx - 1.95, 2.62, cz - 1.15], [cx - 1.95, 3.25, cz + 1.05], [cx + 1.95, 3.25, cz + 1.05],
             [[0, 0], [1, 0], [1, 1], [0, 1]]);
    addTo(it, awn, { tex: awningTex(awnCol, "#f4ecd8"), color: [1, 1, 1], outline: 0.012 });
    detailSign(it, cx, 2.28, cz - 0.92, 2.5, 0.52, signLines, "#f4ecd8", "#7a2e1e");
    contactShadow(it, cx, cz, 1.85, 1.0);
    // goods piles on the table
    const piles = kind === "isda" ? ["#a8c8d8", "#8ab4cc", "#c8dce8"] : kind === "prutas" ? ["#e8872a", "#c92a2a", "#f2c94c"] : ["#4a9a44", "#67b854", "#e8872a"];
    piles.forEach((col, pi) => {
      const px = cx - 0.95 + pi * 0.95, goods = new Geo(); seed(2270 + pi + Math.round(cx * 10));
      for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.34;
        if (kind === "isda") goods.ellip([px + Math.cos(a) * rr, 0.9 + (1 - rr) * 0.1, cz + Math.sin(a) * rr * 0.7], [0.2, 0.055, 0.075], 10);
        else goods.sphere([px + Math.cos(a) * rr, 0.92 + (1 - rr) * 0.16, cz + Math.sin(a) * rr * 0.75], 0.105, 11); }
      addTo(it, goods, { color: hx(col), spec: kind === "isda" ? 1.3 : 0.65, rough: kind === "isda" ? 0.22 : 0.45, outline: 0.006 });
      if (kind === "isda") { const ice = new Geo(); ice.box(px - 0.48, px + 0.48, 0.82, 0.88, cz - 0.42, cz + 0.42);
        addTo(it, ice, { color: hx("#eaf6ff"), em: lin("#dff2ff", 0.3), spec: 1.4, rough: 0.15, outline: 0.006 }); }
      detailSign(it, px, 1.28, cz - 0.86, 0.62, 0.3, [kind === "isda" ? "₱180/KILO" : kind === "prutas" ? "₱60/KILO" : "₱40/TALI"], "#ffffff", "#26302a");
    });
    for (const lx of [-1.1, 1.1]) { // hanging bulb under awning
      const cord = new Geo(); cord.cyl([cx + lx, 2.62, cz - 0.7], 0.016, 0.34, "y", 6); addTo(it, cord, { color: [0.12, 0.12, 0.12] });
      const bulb = new Geo(); bulb.sphere([cx + lx, 2.42, cz - 0.7], 0.075, 14);
      addTo(it, bulb, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 2.4), noShadow: true });
    }
  };
  stall(0, 4.6, "#c83a3a", ["PALENGKE NG SAN ISIDRO", ["SARIWA ARAW-ARAW", 0.62]], "gulay");
  stall(-3.9, 6.3, "#2a7a6a", ["ISDA", ["BAGONG HULI", 0.66]], "isda");
  stall(3.9, 6.3, "#2a5a9a", ["PRUTAS", ["MATAMIS", 0.66]], "prutas");
  const crates = new Geo();
  for (const [cx, cy, cz] of [[-2.15, 0.32, 3.6], [-2.15, 0.95, 3.66], [2.25, 0.32, 3.75], [2.25, 0.32, 4.65]])
    crates.box(cx - 0.44, cx + 0.44, cy - 0.31, cy + 0.31, cz - 0.38, cz + 0.38);
  addTo(it, crates, { tex: realWoodTex(), color: [1, 1, 1], outline: 0.012 });
  contactShadow(it, -2.15, 3.6, 0.62, 0.5); contactShadow(it, 2.25, 4.1, 0.62, 0.75);
  bunting(it, -4.8, 4.8, 4.6, 5.2, 0.55, 18);
  palmTree(it, -5.6, 7.6, 0.95); palmTree(it, 5.7, 7.9, 0.9);
  cloudPuffs(it, 2263, 6, 10.0, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.6, z: 22, s: 1.05 });
  SETS.realpalengke = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.realpalengke.env.shadowCenter = [0, 0, 4.8]; SETS.realpalengke.env.shadowExtent = 13;
}

// ---- ep5 Itlog na Niluto sa Ihi (tongzi dan, Dongyang) sets, realistic ----
// Visual safety: vendor/kaldero/itlog/closed buckets/stall/adult customers only.
function eggPile(it, cx, cy, cz, s, n = 14, cracked = false, sd = 3101) {
  seed(sd);
  const cols = ["#f8ecd0", "#f2e0b8", "#e8cc9c", "#fdf6e0"];
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.62;
    const ex = cx + (Math.cos(a) * rr) * s, ez = cz + (Math.sin(a) * rr * 0.8) * s;
    const ey = cy + (0.1 + (1 - rr) * 0.14 + rnd() * 0.05) * s;
    const g = new Geo(); g.ellip([ex, ey, ez], [0.105 * s, 0.135 * s, 0.105 * s], 14);
    addTo(it, g, { color: hx(cols[i % 4]), spec: 0.55, rough: 0.4, outline: 0.007 });
    if (cracked) { const cr = new Geo();
      cr.box(ex - 0.07 * s, ex + 0.07 * s, ey + 0.025 * s, ey + 0.038 * s, ez - 0.112 * s, ez - 0.102 * s);
      cr.box(ex - 0.008 * s, ex + 0.004 * s, ey - 0.03 * s, ey + 0.04 * s, ez - 0.112 * s, ez - 0.102 * s);
      addTo(it, cr, { color: hx("#6a5138"), outline: 0 }); }
  }
}
function eggPot(it, x, z, s = 1, dyn = null, cracked = false) { // malaking kaldero, kumukulo
  const seat = kalanDetail(it, x, z, 1.25 * s, dyn);
  const y = seat;
  dEll(it, x, y, z, s, 0, 0.34, 0, 0.62, 0.36, 0.62, "#8f959e", { spec: 0.9, rough: 0.28 }, 22); // body
  dEll(it, x, y, z, s, 0, 0.12, 0, 0.55, 0.18, 0.55, "#33302c", { spec: 0.3 }, 18);               // soot bottom
  dCyl(it, x, y, z, s, 0, 0.6, 0, 0.58, 0.22, "y", "#a6adb6", { spec: 0.95, rough: 0.22 });       // neck
  dCyl(it, x, y, z, s, 0, 0.72, 0, 0.63, 0.06, "y", "#c9ced6", { spec: 1.0, rough: 0.18 });       // rim
  dCyl(it, x, y, z, s, 0, 0.7, 0, 0.55, 0.035, "y", "#c98a3a", { spec: 0.85, em: lin("#a86a24", 0.3) }); // kumukulong likido
  const bub = new Geo(); seed(3111);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.46;
    bub.sphere([x + Math.cos(a) * rr * s, y + (0.73 + rnd() * 0.045) * s, z + Math.sin(a) * rr * s], (0.035 + rnd() * 0.04) * s, 9); }
  addTo(it, bub, { color: hx("#f2d8a0"), em: lin("#e8b860", 0.35), spec: 0.9, outline: 0.004 }); // bula
  eggPile(it, x, y + 0.66 * s, z, s, 15, cracked, cracked ? 3121 : 3101);
  for (const sx of [-1, 1]) {
    dTube(it, x, y, z, s, [sx * 0.58, 0.55, 0], [sx * 0.84, 0.66, 0], 0.045, "#565b64");
    dTube(it, x, y, z, s, [sx * 0.84, 0.66, 0], [sx * 0.58, 0.74, 0], 0.045, "#565b64");
  }
  if (dyn) dyn.push({ kind: "smoke", x: x - 0.15 * s, y: y + 0.95 * s, z, s: 0.8 * s }); // singaw
  contactShadow(it, x, z, 0.95 * s, 0.8 * s);
  return y + 0.78 * s; // rim height
}
function eggCrate(it, x, z, s = 1, sd = 3131) {
  dBox(it, x, 0, z, s, -0.55, 0.55, 0.02, 0.3, -0.42, 0.42, "#a87848");
  dBox(it, x, 0, z, s, -0.58, 0.58, 0.3, 0.38, -0.45, 0.45, "#8a6238");
  eggPile(it, x, 0.3 * s, z, 0.82 * s, 12, false, sd);
  contactShadow(it, x, z, 0.72 * s, 0.55 * s);
}
function closedBucket(it, x, z, s = 1, col = "#3a6ac8") { // saradong balde, neutral
  dCyl(it, x, 0, z, s, 0, 0.34, 0, 0.34, 0.68, "y", col, { spec: 0.6, rough: 0.4 });
  dCyl(it, x, 0, z, s, 0, 0.7, 0, 0.37, 0.07, "y", "#e8e2d4", { spec: 0.5 }); // takip
  dTube(it, x, 0, z, s, [-0.34, 0.62, 0], [0, 1.02, 0], 0.03, "#565b64");
  dTube(it, x, 0, z, s, [0, 1.02, 0], [0.34, 0.62, 0], 0.03, "#565b64");
  contactShadow(it, x, z, 0.48 * s, 0.42 * s);
}
function halvedEggs(it, x, y, z, s = 1) { // plato: dilaw na puti, berdeng pula
  dCyl(it, x, y, z, s, 0, 0.03, 0, 0.52, 0.05, "y", "#f4f1ea", { spec: 0.8 });
  for (const [dx, dz] of [[-0.24, 0.05], [0.05, -0.16], [0.28, 0.14]]) {
    dEll(it, x, y, z, s, dx, 0.1, dz, 0.17, 0.09, 0.22, "#f2d98a", { spec: 0.55 }, 16);      // dilaw na puti
    dEll(it, x, y, z, s, dx, 0.16, dz, 0.085, 0.055, 0.11, "#6a7a3a", { spec: 0.5 }, 14);     // berdeng pula
  }
}
function itlogGround(it, col = "#9a958c") {
  addTo(it, new Geo().box(-24, 24, -0.05, -0.01, -8, 30, 5), { tex: realConcreteTex(), color: hx(col) });
  const wet = new Geo(); wet.ellip([2.6, 0.012, 1.6], [1.4, 0.014, 0.55], 18); wet.ellip([-3.2, 0.012, 2.4], [1.0, 0.014, 0.45], 16);
  addTo(it, wet, { tex: realWaterTex(), color: [1.05, 1.05, 1.05], spec: 1.8, rough: 0.06, outline: 0, noShadow: true });
}
function dongyangRow(it, frontZ = 9.5) {
  buildingRow(it, frontZ, 0.92, [
    { x: 3.55, w: 3.5, h: 3.9, col: "#f2d8b8", sign: ["DONGYANG", ["TONGZI DAN", 0.62]], signBg: "#8a2e2a", signFg: "#fff4dc", awn: ["#c83a3a", "#f4ecd8"], kind: "tindahan" },
    { x: 0, w: 3.3, h: 4.6, col: "#cfe0dc", sign: ["ITLOG", ["SARIWA ARAW-ARAW", 0.58]], signBg: "#7a4a1e", signFg: "#fff4dc", awn: ["#e8872a", "#f4ecd8"], kind: "tindahan" },
    { x: -3.55, w: 3.5, h: 4.0, col: "#e8dcc8", sign: ["TSAA", ["MAINIT NA TSAA", 0.58]], signBg: "#2f5c4a", signFg: "#fff4dc", awn: ["#2a9a6a", "#f4ecd8"], kind: "botika" },
  ]);
}
function itlogStall(it, cx, cz, dyn, cracked = false) {
  for (const dx of [-1.7, 1.7]) for (const dz of [-0.85, 0.85]) {
    const p = new Geo(); p.cyl([cx + dx, 1.5, cz + dz], 0.055, 3.0, "y", 10);
    addTo(it, p, { tex: realBambooTex(), color: [1, 1, 1], outline: 0.008 });
  }
  const awn = new Geo();
  awn.quad([cx + 2.1, 2.78, cz - 1.25], [cx - 2.1, 2.78, cz - 1.25], [cx - 2.1, 3.42, cz + 1.15], [cx + 2.1, 3.42, cz + 1.15],
           [[0, 0], [1, 0], [1, 1], [0, 1]]);
  addTo(it, awn, { tex: awningTex("#c83a3a", "#f4ecd8"), color: [1, 1, 1], outline: 0.012 });
  detailSign(it, cx, 2.42, cz - 1.02, 2.9, 0.58, ["TONGZI DAN", ["ITLOG NG DONGYANG", 0.6]], "#8a2e2a", "#fff4dc");
  eggPot(it, cx - 0.55, cz + 0.15, 1.05, dyn, cracked);
  eggCrate(it, cx + 1.25, cz - 0.25, 0.95, 3141);
  closedBucket(it, cx + 1.55, cz + 0.85, 0.9, "#3a6ac8");
  closedBucket(it, cx - 1.75, cz + 0.8, 0.85, "#e8872a");
  for (const lx of [-1.2, 1.2]) {
    const cord = new Geo(); cord.cyl([cx + lx, 2.78, cz - 0.8], 0.016, 0.36, "y", 6); addTo(it, cord, { color: [0.12, 0.12, 0.12] });
    const bulb = new Geo(); bulb.sphere([cx + lx, 2.56, cz - 0.8], 0.08, 14);
    addTo(it, bulb, { color: [1, 0.9, 0.7], em: lin("#ffcf8a", 2.2), noShadow: true });
    const lant = new Geo(); lant.ellip([cx + lx * 1.45, 2.62, cz - 0.9], [0.16, 0.2, 0.16], 14);
    addTo(it, lant, { color: hx("#c8322c"), em: lin("#ff5a3a", 0.55), outline: 0.008 }); // parol/lantern
  }
  contactShadow(it, cx, cz, 2.1, 1.15);
}
function buildItlogStall() {
  const it = [], dyn = []; seed(3201);
  itlogGround(it); dongyangRow(it, 10.5); hazeHills(it, 3202);
  itlogStall(it, 0, 4.7, dyn, false);
  punoDetail(it, -4.6, 6.8, 1.0, 3211); punoDetail(it, 4.8, 7.2, 0.9, 3212);
  cloudPuffs(it, 3203, 6, 10.2, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.8, z: 22, s: 1.05 });
  SETS.itlogstall = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.itlogstall.env.shadowCenter = [0, 0, 4.6]; SETS.itlogstall.env.shadowExtent = 13;
}
function buildItlogClose() {
  const it = [], dyn = []; seed(3221);
  itlogGround(it); dongyangRow(it, 11.5); hazeHills(it, 3222);
  eggPot(it, -0.35, 3.6, 1.45, dyn, true);
  eggCrate(it, 1.65, 3.1, 1.0, 3231);
  closedBucket(it, -2.0, 3.9, 0.95, "#3a6ac8");
  halvedEggs(it, 1.35, 0.62, 4.35, 1.0);
  dBox(it, 1.35, 0, 4.35, 1, -0.62, 0.62, 0.5, 0.62, -0.5, 0.5, "#8a6238"); // maliit na mesa
  for (const dx of [-0.5, 0.5]) for (const dz of [-0.38, 0.38])
    dBox(it, 1.35, 0, 4.35, 1, dx - 0.05, dx + 0.05, 0, 0.5, dz - 0.05, dz + 0.05, "#6e4c2a");
  punoDetail(it, 4.4, 7.0, 0.95, 3232);
  cloudPuffs(it, 3223, 5, 10.2, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.8, z: 22, s: 1.0 });
  SETS.itlogclose = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.itlogclose.env.shadowCenter = [0, 0, 3.8]; SETS.itlogclose.env.shadowExtent = 11;
}
function buildItlogStreet() {
  const it = [], dyn = []; seed(3241);
  itlogGround(it, "#8f8a82"); dongyangRow(it, 9.0); hazeHills(it, 3242);
  detailSign(it, 0, 4.35, 7.6, 4.6, 0.95, ["DONGYANG", ["LUNGSOD NG ITLOG", 0.58]], "#8a2e2a", "#fff4dc");
  for (const sx of [-1, 1]) dCyl(it, sx * 2.5, 0, 7.6, 1, 0, 2.1, 0, 0.09, 4.2, "y", "#8a2e2a");
  itlogStall(it, -2.9, 5.6, dyn, false);
  eggCrate(it, 2.6, 4.4, 1.0, 3251); eggCrate(it, 2.6, 5.5, 0.9, 3252);
  punoDetail(it, 4.9, 6.6, 1.05, 3253); punoDetail(it, -5.2, 7.4, 0.9, 3254);
  cloudPuffs(it, 3243, 6, 10.4, 23);
  dyn.push({ kind: "clouds", x: 0, y: 11, z: 22, s: 1.1 });
  SETS.itlogstreet = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.itlogstreet.env.shadowCenter = [0, 0, 5.2]; SETS.itlogstreet.env.shadowExtent = 14;
}
function buildItlogClinic() {
  const it = [], dyn = []; seed(3261);
  itlogGround(it, "#a8a49c");
  buildingRow(it, 9.5, 0.95, [
    { x: 3.55, w: 3.5, h: 3.9, col: "#e8f0ee", sign: ["CLINIC", ["DOKTOR", 0.66]], signBg: "#1e6a8a", signFg: "#ffffff", awn: ["#2a9ac8", "#f4ecd8"], kind: "botika" },
    { x: 0, w: 3.3, h: 4.6, col: "#ffffff", sign: ["OSPITAL", ["ALAGA SA KALUSUGAN", 0.54]], signBg: "#1e6a4a", signFg: "#ffffff", awn: ["#2a9a6a", "#f4ecd8"], kind: "botika" },
    { x: -3.55, w: 3.5, h: 4.0, col: "#f2e8d8", sign: ["BOTIKA", ["GAMOT", 0.66]], signBg: "#1e6a4a", signFg: "#ffffff", awn: ["#2a6ac8", "#f4ecd8"], kind: "botika" },
  ]);
  hazeHills(it, 3262);
  dBox(it, 0, 0, 4.6, 1, -1.3, 1.3, 0.42, 0.55, -0.32, 0.32, "#8a6238"); // bench
  for (const dx of [-1.1, 1.1]) dBox(it, 0, 0, 4.6, 1, dx - 0.07, dx + 0.07, 0, 0.42, -0.26, 0.26, "#6e4c2a");
  punoDetail(it, -4.4, 6.4, 1.0, 3271); punoDetail(it, 4.6, 6.8, 0.95, 3272);
  cloudPuffs(it, 3263, 5, 10.2, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.8, z: 22, s: 1.0 });
  SETS.itlogclinic = { items: it, env: richSky(envOutdoor("#eef4ff", 0.98)), dyn };
  SETS.itlogclinic.env.shadowCenter = [0, 0, 4.8]; SETS.itlogclinic.env.shadowExtent = 13;
}
function buildItlogHeritage() {
  const it = [], dyn = []; seed(3281);
  itlogGround(it, "#b0a894"); dongyangRow(it, 11.0); hazeHills(it, 3282);
  dBox(it, 0, 0, 5.6, 1, -1.9, 1.9, 0, 0.5, -0.55, 0.55, "#8a7a66");       // plinth
  dBox(it, 0, 0, 5.6, 1, -1.55, 1.55, 0.5, 2.5, -0.28, 0.28, "#e8dfca");   // plaque stone
  detailSign(it, 0, 1.72, 5.28, 2.85, 1.25, ["CULTURAL HERITAGE", ["2008 · DONGYANG", 0.72], ["TONGZI DAN", 0.72]], "#5a4632", "#f4e8c8");
  for (const sx of [-1, 1]) {
    dCyl(it, sx * 2.6, 0, 5.2, 1, 0, 2.4, 0, 0.05, 4.8, "y", "#c8ccd4", { spec: 0.8 });
    dBox(it, sx * 2.6, 0, 5.2, 1, sx > 0 ? 0.04 : -0.95, sx > 0 ? 0.95 : -0.04, 4.05, 4.68, -0.025, 0.025, "#c8322c"); // pulang bandila
    const fl = new Geo(); seed(3290 + sx);
    for (let i = 0; i < 16; i++) fl.sphere([sx * 2.6 + (rnd() - 0.5) * 1.5, 0.22 + rnd() * 0.2, 4.2 + (rnd() - 0.5) * 0.7], 0.09, 9);
    addTo(it, fl, { color: hx(sx > 0 ? "#e87ab8" : "#f2c94c"), outline: 0.005 }); // bulaklak tagsibol
    dEll(it, sx * 2.6, 0, 4.2, 1, 0, 0.14, 0, 0.95, 0.18, 0.5, "#4a8a3e", {}, 14);
  }
  punoDetail(it, -4.8, 7.2, 1.0, 3293); punoDetail(it, 4.9, 7.4, 0.95, 3294);
  cloudPuffs(it, 3283, 6, 10.4, 23);
  dyn.push({ kind: "clouds", x: 0, y: 11, z: 22, s: 1.05 });
  SETS.itlogheritage = { items: it, env: richSky(envOutdoor("#ffe8c8", 0.98)), dyn };
  SETS.itlogheritage.env.shadowCenter = [0, 0, 5.0]; SETS.itlogheritage.env.shadowExtent = 13;
}
function buildItlogTable() { // loob ng bahay: mesa, plato ng itlog, capiz
  const it = [], dyn = []; seed(3301);
  addTo(it, new Geo().box(-14, 14, -0.05, -0.01, -6, 16, 4), { tex: realWoodTex(), color: [0.95, 0.85, 0.72] });
  addTo(it, new Geo().box(-9, 9, 0, 5.2, 7.6, 7.9, 2.2), { tex: concreteTex(), color: hx("#f2e2c4"), outline: 0.014 });
  for (const wx of [-2.6, 2.6]) {
    addTo(it, picQuad(wx, 3.1, 7.55, 2.2, 2.4), { tex: capizTex(), color: [1, 1, 1], em: lin("#ffe9b8", 0.4), mode: 2, toonLight: 0, noShadow: true });
    dBox(it, wx, 0, 7.5, 1, -1.18, 1.18, 4.32, 4.46, -0.06, 0.06, "#5a3c20");
    dBox(it, wx, 0, 7.5, 1, -1.18, 1.18, 1.78, 1.92, -0.06, 0.06, "#5a3c20");
  }
  detailSign(it, 0, 4.35, 7.52, 2.6, 0.62, ["TONGZI DAN", ["ITLOG NG DONGYANG", 0.6]], "#8a2e2a", "#fff4dc");
  dBox(it, 0, 0, 4.3, 1, -1.85, 1.85, 0.78, 0.92, -0.85, 0.85, "#8a6238"); // mesa
  for (const dx of [-1.6, 1.6]) for (const dz of [-0.65, 0.65])
    dBox(it, 0, 0, 4.3, 1, dx - 0.07, dx + 0.07, 0, 0.78, dz - 0.07, dz + 0.07, "#6e4c2a");
  halvedEggs(it, -0.55, 0.92, 4.15, 1.15);
  halvedEggs(it, 0.75, 0.92, 4.55, 1.0);
  eggCrate(it, 2.7, 3.6, 0.9, 3311);
  for (const lx of [-1.4, 1.4]) {
    const cord = new Geo(); cord.cyl([lx, 4.6, 4.3], 0.016, 1.0, "y", 6); addTo(it, cord, { color: [0.12, 0.12, 0.12] });
    const lant = new Geo(); lant.ellip([lx, 3.95, 4.3], [0.24, 0.3, 0.24], 16);
    addTo(it, lant, { color: hx("#c8322c"), em: lin("#ff5a3a", 0.7), outline: 0.008 });
  }
  dyn.push({ kind: "smoke", x: -0.55, y: 1.35, z: 4.15, s: 0.45 }); // singaw ng plato
  SETS.itlogtable = { items: it, env: envInterior("#ffd9a8", [-0.3, 0.8, 0.5], "#7a5a3e", 1.12), dyn };
  SETS.itlogtable.env.shadowCenter = [0, 0.8, 4.2]; SETS.itlogtable.env.shadowExtent = 9;
}
function buildItlogOld() { // lumang panahon: ninuno, lumang kalye at stall
  const it = [], dyn = []; seed(3321);
  itlogGround(it, "#a89880");
  buildingRow(it, 10.5, 0.92, [
    { x: 3.55, w: 3.5, h: 3.6, col: "#d8c8a8", sign: ["DONGYANG", ["LUMANG PANAHON", 0.56]], signBg: "#6a4a2e", signFg: "#f4e8c8", awn: ["#8a6a4a", "#e8dcc0"], kind: "tindahan" },
    { x: 0, w: 3.3, h: 4.2, col: "#cbb894", sign: ["TONGZI DAN", ["TRADISYON", 0.62]], signBg: "#7a3a2a", signFg: "#f4e8c8", awn: ["#a86a4a", "#e8dcc0"], kind: "tindahan" },
    { x: -3.55, w: 3.5, h: 3.8, col: "#e0d0ae", sign: ["TSAA", ["LUMANG TINDAHAN", 0.54]], signBg: "#4a5c48", signFg: "#f4e8c8", awn: ["#6a8a6a", "#e8dcc0"], kind: "botika" },
  ]);
  hazeHills(it, 3322);
  itlogStall(it, 0.4, 4.9, dyn, true);
  punoDetail(it, -4.7, 6.9, 1.05, 3331); rockCluster(it, 3.9, 3.4, 0.8, 3332);
  cloudPuffs(it, 3323, 5, 10.2, 23);
  dyn.push({ kind: "clouds", x: 0, y: 10.8, z: 22, s: 1.0 });
  SETS.itlogold = { items: it, env: richSky(envOutdoor("#ffdfae", 0.96)), dyn };
  SETS.itlogold.env.shadowCenter = [0, 0, 4.8]; SETS.itlogold.env.shadowExtent = 13;
}
