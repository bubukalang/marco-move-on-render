#!/usr/bin/env node
// Cartoon in 3D renderer (headless Chrome via Playwright).
//   node studio/scripts/render.mjs ep7                 full render -> episodes/ep7/out/episode_7.mp4 (resumes if stopped)
//   node studio/scripts/render.mjs ep7 --stills        middle frame of every shot -> episodes/ep7/stills/sheet.png
//   node studio/scripts/render.mjs ep7 --stills 3,7    only those shots
//   node studio/scripts/render.mjs ep7 --frames 0-150  just those frames (no encode) -> episodes/ep7/test/
//   options: --workers N (default: CPU cores / 2, max 6) --res 1080|720 (default 1080 on a Mac, 720 elsewhere) --ss 1.3 --fresh
import { chromium } from "playwright";
import fs from "fs"; import path from "path"; import os from "os"; import { execFileSync } from "child_process";
const ROOT = process.cwd(), ep = process.argv[2];
if (!ep) { console.log("usage: node studio/scripts/render.mjs epN [--stills [ids]] [--frames a-b] [--workers N] [--res 1080] [--ss 1.3] [--fresh]"); process.exit(1); }
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); };
const EPD = path.join(ROOT, "episodes", ep), BUILD = path.join(EPD, "build");
const timing = JSON.parse(fs.readFileSync(path.join(EPD, "timing.json"), "utf8"));
fs.mkdirSync(BUILD, { recursive: true });
fs.writeFileSync(path.join(BUILD, "timing.js"), "window.TIMING = " + JSON.stringify(timing) + ";");
const isMac = process.platform === "darwin";
const res = +arg("--res", isMac ? 1080 : 720), ss = +arg("--ss", 1.3);
const workers = Math.max(1, +arg("--workers", Math.min(6, Math.max(1, Math.floor(os.cpus().length / 2)))));
const total = Math.ceil(timing.total * 30);
let frames, outDir, mode = "full";
if (arg("--stills")) {
  mode = "stills"; outDir = path.join(EPD, "stills"); const ids = typeof arg("--stills") === "string" ? arg("--stills").split(",").map(Number) : timing.shots.map((s) => s.id);
  frames = timing.shots.filter((s) => ids.includes(s.id)).map((s) => Math.round(((s.start + s.end) / 2) * 30));
} else if (arg("--frames")) {
  mode = "test"; outDir = path.join(EPD, "test"); const [a, b] = String(arg("--frames")).split("-").map(Number); frames = []; for (let f = a; f <= (b ?? a); f++) frames.push(f);
} else { outDir = path.join(EPD, "frames"); frames = [...Array(total).keys()]; }
if (arg("--fresh") || mode !== "full") fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const name = (f) => path.join(outDir, `f${String(f).padStart(5, "0")}.png`);
const todo = frames.filter((f) => !fs.existsSync(name(f)));
console.log(`${ep}: ${mode} · ${todo.length}/${frames.length} frames to render · ${workers} workers · ${res}p · ss ${ss}`);
const launchArgs = ["--allow-file-access-from-files", "--ignore-gpu-blocklist", ...(isMac ? ["--use-angle=metal"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])];
async function launch() { try { return await chromium.launch({ channel: "chrome", args: launchArgs }); } catch { return await chromium.launch({ args: launchArgs }); } }
const url = "file://" + path.join(ROOT, "studio/engine/player.html") + `?ep=${ep}&res=${res}&ss=${ss}`;
let done = 0; const t0 = Date.now();
async function worker(list, wi) {
  if (!list.length) return;
  const b = await launch(); const p = await b.newPage({ viewport: { width: res, height: Math.round(res * 16 / 9) } });
  p.on("pageerror", (e) => console.log(`[w${wi}] page error:`, e.message));
  await p.goto(url); await p.waitForFunction(() => window.render && window.ready, null, { timeout: 60000 }); await p.evaluate(() => window.ready);
  for (const f of list) {
    const d = await p.evaluate((f) => { window.render(f); return document.getElementById("out").toDataURL("image/png"); }, f);
    fs.writeFileSync(name(f), Buffer.from(d.split(",")[1], "base64")); done++;
    if (done % 30 === 0 || done === todo.length) { const s = (Date.now() - t0) / 1000, eta = (s / done) * (todo.length - done); console.log(`  ${done}/${todo.length}  ${(s / done).toFixed(2)}s/frame  eta ${Math.round(eta / 60)} min`); }
  }
  await b.close();
}
// contiguous chunks per worker keep dissolves cheap
const chunk = Math.ceil(todo.length / workers), parts = [...Array(workers).keys()].map((i) => todo.slice(i * chunk, (i + 1) * chunk));
await Promise.all(parts.map((l, i) => worker(l, i)));
if (mode === "stills") {
  const list = frames.map(name).filter((f) => fs.existsSync(f)), tmp = path.join(outDir, "seq"); fs.mkdirSync(tmp, { recursive: true });
  list.forEach((f, i) => fs.copyFileSync(f, path.join(tmp, `s${String(i + 1).padStart(4, "0")}.png`)));
  const cols = Math.min(8, list.length), rows = Math.ceil(list.length / cols);
  try { execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", path.join(tmp, "s%04d.png"), "-vf", `scale=240:-1,tile=${cols}x${rows}:padding=4:color=black`, "-frames:v", "1", path.join(outDir, "sheet.png")]); console.log("contact sheet (left to right = shots in order):", path.join(outDir, "sheet.png")); }
  catch (e) { console.log("stills are in", outDir); }
  fs.rmSync(tmp, { recursive: true, force: true });
} else if (mode === "full") {
  const missing = frames.filter((f) => !fs.existsSync(name(f)));
  if (missing.length) { console.log(`${missing.length} frames missing, run again to resume`); process.exit(1); }
  const n = ep.replace(/\D/g, ""), outMp4 = path.join(EPD, "out", `episode_${n}.mp4`); fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const mix = path.join(ROOT, "public", ep, "mix.wav"), audio = fs.existsSync(mix) ? ["-i", mix, "-c:a", "aac", "-b:a", "192k", "-shortest"] : [];
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", "30", "-i", path.join(outDir, "f%05d.png"), ...audio.slice(0, 2), "-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", ...audio.slice(2), "-movflags", "+faststart", outMp4], { stdio: "inherit" });
  console.log("done:", outMp4, fs.existsSync(mix) ? "(with mix.wav)" : "(no audio yet: run node scripts/sound.mjs " + ep + ")");
  // every finished video is also copied to ~/Cartoon Shorts/<YYYY-MM-DD of the render> (change with SHORTS_OUT=/some/folder)
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const lib = path.join(process.env.SHORTS_OUT || path.join(os.homedir(), "Cartoon Shorts"), day); fs.mkdirSync(lib, { recursive: true });
  let title = ""; try { const m = fs.readFileSync(path.join(EPD, "story.md"), "utf8").match(/^#\s+(.+)$/m); if (m) title = m[1].replace(/^(Ep(isode)?\s*\d+\s*[—:-]\s*)?/i, "").replace(/[\/:*?"<>|]/g, "").trim(); } catch (e) {}
  const libMp4 = path.join(lib, `Ep${n}${title ? " - " + title : ""}.mp4`); fs.copyFileSync(outMp4, libMp4); console.log("copied to:", libMp4);
}
