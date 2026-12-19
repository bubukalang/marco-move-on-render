// Cartoon in 3D frame loop: shot selection, camera glide, characters, captions, transitions.
// Style: zoom-through transitions, mid-frame captions, punchy grade.
"use strict";
const EP = window.EP;
const STYLE = Object.assign({
  capY: 0.56, capSize: 66, capStroke: 12, capMax: 16, capMinDur: 0.3, // captions (sizes at 1080 wide)
  trans: "zoom", transFrames: 7,                                    // "zoom" (fly-through with blur) or "dissolve"
  sat: 1.05, bloom: 0.3, vig: 0.35, grain: 0, captions: true,
  realistic: false, // Daniel 2026-12-20 semi-realistic direction; opt-in per episode: style:{realistic:true}
}, EP.style || {});
if (STYLE.realistic) { // richer grade defaults; episode style values still win if set explicitly
  const es = EP.style || {};
  if (es.sat === undefined) STYLE.sat = 1.12;
  if (es.bloom === undefined) STYLE.bloom = 0.36;
  if (es.vig === undefined) STYLE.vig = 0.3;
  STYLE.grain = 0; // never shimmer
}
Object.assign(CAST, EP.cast || {});
const SHOTS = EP.shots;
const BUILDERS = { stage: () => buildStage(), belt: () => buildBelt(), town: () => { buildTown(); }, law: () => buildLaw(), sso: () => buildSSO(), home: () => buildHome(),
  vault: () => buildVault(), diner: () => buildDiner(), river: () => buildRiver(), office: () => buildOffice(), cabin: () => buildCabin(), moffice: () => buildMOffice(), mhome: () => buildMHome(), mstreet: () => buildMStreet(), mpark: () => buildMPark(), palayan: () => buildPalayan(), palayanday: () => buildPalayanDay(), kubo: () => buildKubo(), albularyo: () => buildAlbularyo(),
  coffeenight: () => buildCoffee(true), coffeeday: () => buildCoffee(false), forest: () => buildForest(), wash: () => buildWash(), bilad: () => buildBilad(), roast: () => buildRoast(), cafe: () => buildCafe(), cage: () => buildCage(), market: () => buildMarket(), mt: () => buildMt(),
  vehjeep: () => buildVehJeep(), vehtrike: () => buildVehTrike(), vehbangka: () => buildVehBangka(), vehbus: () => buildVehBus(), vehcar: () => buildVehCar(), vehmotor: () => buildVehMotor(), vehbike: () => buildVehBike(), vehmotion: () => buildVehMotion(), detailmain: () => buildDetailMain(), detailbukid: () => buildDetailBukid(), detailkaldero: () => buildDetailKaldero(), detailbuilding: () => buildDetailBuilding(),
  realbukid: () => buildRealBukid(), realkalye: () => buildRealKalye(), realsari: () => buildRealSari(), realcafe: () => buildRealCafe(), realdagat: () => buildRealDagat(), realpastulan: () => buildRealPastulan(), realpalengke: () => buildRealPalengke(), anibukid: () => buildAniBukid(), anipastulan: () => buildAniPastulan(), anibakuran: () => buildAniBakuran(), aniilog: () => buildAniIlog(), anipuno: () => buildAniPuno(), anibahay: () => buildAniBahay(), anikulungan: () => buildAniKulungan(), anigarden: () => buildAniGarden(), itlogstall: () => buildItlogStall(), itlogclose: () => buildItlogClose(), itlogstreet: () => buildItlogStreet(), itlogclinic: () => buildItlogClinic(), itlogheritage: () => buildItlogHeritage(), itlogtable: () => buildItlogTable(), itlogold: () => buildItlogOld() };
let built = false;
function setup() {
  TX.deskL = TX.deskL || woodTex("#6a3a22", "#2a140a", 4); TX.wain = TX.wain || woodTex("#5a321e", "#24120a", 6, true);
  const need = new Set(EP.sets);
  if (need.has("home") || need.has("law")) { /* law textures shared */ }
  for (const k of ["stage", "belt", "town", "law", "sso", "home", "vault", "diner", "river", "office", "cabin", "moffice", "mhome", "mstreet", "mpark", "palayan", "palayanday", "kubo", "albularyo", "coffeenight", "coffeeday", "forest", "wash", "bilad", "roast", "cafe", "cage", "market", "mt", "vehjeep", "vehtrike", "vehbangka", "vehbus", "vehcar", "vehmotor", "vehbike", "vehmotion", "detailmain", "detailbukid", "detailkaldero", "detailbuilding", "realbukid", "realkalye", "realsari", "realcafe", "realdagat", "realpastulan", "realpalengke", "anibukid", "anipastulan", "anibakuran", "aniilog", "anipuno", "anibahay", "anikulungan", "anigarden", "itlogstall", "itlogclose", "itlogstreet", "itlogclinic", "itlogheritage", "itlogtable", "itlogold"]) if (need.has(k)) BUILDERS[k]();
  if (need.has("town") && EP.townExtras !== false) townExtras();
  buildDeskStuff();
  if (typeof COIN === "undefined" || !COIN) COIN = coinGeo();
  for (const s of Object.values(SETS)) if (s && s.env && !s.env.clouds) s.env.clouds = TX.cloudTex || (TX.cloudTex = ctex(256, 256, (g) => g.clearRect(0, 0, 256, 256)));
  CAPS = STYLE.captions === false ? [] : groupWords(TIMING.shots.flatMap((s) => s.words), STYLE.capMinDur);
  if (EP.setup) EP.setup();
  built = true;
}
function groupWords(words, minDur) { const out = []; for (const w of words) { const last = out[out.length - 1]; if (last && last.end - last.start < minDur && (last.w + " " + w.w).length <= STYLE.capMax && !/[.?!]$/.test(last.w)) { last.w += " " + w.w; last.end = w.end; } else out.push({ ...w }); } return out; }
function drawCaption(t) {
  const c = CAPS.find((w) => t >= w.start && t < w.end + 0.04); if (!c) return;
  const k = t - c.start, s = k < 0.06 ? lerp(0.85, 1.06, k / 0.06) : k < 0.12 ? lerp(1.06, 1, (k - 0.06) / 0.06) : 1;
  const sc = W / 1080, txt = c.w.replace(/[,]$/, "");
  og.save(); og.translate(W / 2, H * STYLE.capY); og.scale(s, s);
  og.font = `900 ${STYLE.capSize * sc}px Montserrat`; og.textAlign = "center"; og.textBaseline = "middle";
  og.shadowColor = "rgba(0,0,0,0.5)"; og.shadowBlur = 12 * sc; og.shadowOffsetY = 5 * sc;
  og.lineJoin = "round"; og.lineWidth = STYLE.capStroke * sc; og.strokeStyle = "#0e0d12"; og.strokeText(txt, 0, 0);
  og.shadowColor = "transparent"; og.fillStyle = "#ffffff"; og.fillText(txt, 0, 0);
  og.restore();
}
function shotIndexAt(t) { const S = TIMING.shots; for (let i = S.length - 1; i >= 0; i--) if (t >= S[i].start) return i; return 0; }
function moving(def, lt) { // per-frame scenery that moves on its own
  const L = [];
  if (SETS[def.set] && SETS[def.set].dyn && typeof dynItems === "function") L.push(...dynItems(SETS[def.set], lt)); // apoy/usok/ulap/tubig
  if (def.set === "river" && SETS.riverWater) { SETS.riverWater.mat.scroll = [0, -lt * 0.08]; L.push({ mesh: SETS.riverWater.mesh, model: ID, mat: SETS.riverWater.mat }); L.push({ mesh: SETS.sails, model: M4.trs([16 - 1.9, 8.4, 34 - 0.3], -0.7, [1, 1, 1], 0, lt * 0.6), mat: { color: hx("#efe4cc"), outline: 0.02 } }); }
  if (def.sign && typeof diningSign === "function") diningSign(def.sign);
  return L;
}
function renderShot(i, t) {
  const sh = TIMING.shots[i], def = SHOTS[sh.id], set = SETS[def.set];
  const dur = sh.end - sh.start, lt = t - sh.start, u = clamp(lt / dur, 0, 1), k = easeIO(u);
  const c = def.cam, cam = { pos: L3(c[0], c[1], k), target: L3(c[2], c[3], k), fovy: ((Array.isArray(def.fov) ? lerp(def.fov[0], def.fov[1], k) : (def.fov || 54)) * Math.PI) / 180, near: 0.05, far: 300 };
  const list = set.items.slice(); list.push(...moving(def, lt));
  if (def.extra) def.extra(lt, u, list);
  if (STYLE.realistic && typeof contactShadowItem === "function")
    (def.cast || []).forEach((m) => { const pos = typeof m.pos === "function" ? m.pos(u, lt) : m.pos; list.push(contactShadowItem(pos[0], pos[2], 0.42, 0.3, pos[1])); });
  (def.cast || []).forEach((m, j) => {
    const slot = toonSlot(j); const pos = typeof m.pos === "function" ? m.pos(u, lt) : m.pos;
    drawToon(slot.g, CAST[m.swap ? m.swap(u) : m.who], m.pose(lt, u)); updateTex(slot.tex, slot.cv);
    const yaw = Math.atan2(cam.pos[0] - pos[0], cam.pos[2] - pos[2]);
    const dx = cam.pos[0] - pos[0], dz = cam.pos[2] - pos[2], dl = Math.hypot(dx, dz) || 1;
    list.push({ mesh: slot.mesh, model: M4.trs(pos, yaw), mat: slot.mat, anchor: [pos[0] + dx / dl * 0.18, pos[1] + 0.85, pos[2] + dz / dl * 0.18] });
  });
  const f = def.focusAt, focus = Math.hypot(cam.pos[0] - f[0], cam.pos[1] - f[1], cam.pos[2] - f[2]);
  let env = moodEnv(set, def.mood || EP.mood); const night = env.night;
  if (STYLE.realistic && !night && typeof realisticEnv === "function") env = realisticEnv(env, def.set);
  renderFrame({ t, items: list, cam, env, post: { focus, aperture: def.aperture ?? (STYLE.realistic ? 0.11 : undefined), maxBlur: 14, bloom: STYLE.bloom * (night ? 1.3 : 1), bloomTh: 1.0, sat: STYLE.sat, vig: STYLE.vig, grain: STYLE.grain,
    realistic: STYLE.realistic ? 1 : 0,
    exposure: def.exposure || (def.set === "town" || def.set === "mstreet" || def.set === "mpark" ? 0.8 : def.set === "river" ? 0.88 : 0.94), shadowTint: STYLE.realistic ? [0.66, 0.64, 0.88] : [0.62, 0.6, 0.9], hiTint: STYLE.realistic ? [1.06, 1.0, 0.93] : [1.04, 1.0, 0.95] } });
  og.drawImage(glc, 0, 0);
  if (set.snow) drawSnow(t, cam);
}
// mood: "night" turns any set into a neon-night look (dim blue key, purple fill, navy sky, lamps and screens glow)
const MOODS = {};
function moodEnv(set, mood) {
  if (!mood || mood === "day") return set.env;
  const key = set.env, id = Object.keys(SETS).find((k) => SETS[k] === set) + ":" + mood;
  if (MOODS[id]) return MOODS[id];
  const e = Object.assign({}, key);
  if (mood === "night") Object.assign(e, { night: true, sunCol: lin("#8fa0ff", 0.55), sunSky: lin("#9fb0ff", 0.3), hemiSky: lin("#6a58c8", 0.55), hemiGround: lin("#2a1e48", 0.5),
    fog: lin("#2a2458", 1), skyTop: lin("#0c0f2e"), skyMid: lin("#2a2468"), skyHor: lin("#7a4a9a") });
  if (mood === "dusk") Object.assign(e, { sunCol: lin("#ff9a6a", 1.4), hemiSky: lin("#9a7ad8", 0.6), hemiGround: lin("#4a2e58", 0.5), fog: lin("#d88aa0", 1), skyTop: lin("#2a2a7a"), skyMid: lin("#b06aa8"), skyHor: lin("#ffb070") });
  return (MOODS[id] = e);
}
// zoom-through: the outgoing shot rushes forward with radial blur, the incoming shot lands from a zoom
const tmp = mkCanvas(W, H), tg = tmp.getContext("2d");
function zoomBlur(amount, scale) {
  if (amount <= 0.001 && Math.abs(scale - 1) < 0.001) return;
  tg.clearRect(0, 0, W, H); tg.drawImage(out, 0, 0);
  og.save(); og.fillStyle = "#000"; og.fillRect(0, 0, W, H);
  const n = 7;
  for (let i = 0; i < n; i++) { const s = scale * (1 + amount * (i / (n - 1))); og.globalAlpha = i === 0 ? 1 : 0.32; og.drawImage(tmp, W / 2 - (W * s) / 2, H * 0.48 - (H * s) / 2, W * s, H * s); }
  og.restore();
}
const DISS = 5; const prevCv = mkCanvas(W, H), pg = prevCv.getContext("2d"); let prevFor = -1;
function render(frame) {
  if (!built) setup();
  const t = frame / FPS, i = shotIndexAt(t), sh = TIMING.shots[i];
  const into = Math.round((t - sh.start) * FPS), left = Math.round((sh.end - t) * FPS);
  const tr = (SHOTS[sh.id].trans || STYLE.trans), N = STYLE.transFrames;
  if (tr === "dissolve" && i > 0 && into < DISS) {
    if (prevFor !== i) { renderShot(i - 1, Math.min(t, sh.start - 1 / FPS)); pg.drawImage(out, 0, 0); prevFor = i; }
    renderShot(i, t); og.save(); og.globalAlpha = 1 - (into + 1) / (DISS + 1); og.drawImage(prevCv, 0, 0); og.restore();
  } else {
    renderShot(i, t);
    const nextTr = i < TIMING.shots.length - 1 ? (SHOTS[TIMING.shots[i + 1].id].trans || STYLE.trans) : "none";
    if (nextTr === "zoom" && left <= N) { const k = 1 - left / N; zoomBlur(0.35 * k * k, 1 + 0.9 * k * k * k); }
    else if (tr === "zoom" && i > 0 && into < N) { const k = 1 - into / N; zoomBlur(0.3 * k, 1 + 0.35 * k * k); }
  }
  drawCaption(t);
}
window.render = render;
window.ready = document.fonts.load("900 40px Montserrat");
