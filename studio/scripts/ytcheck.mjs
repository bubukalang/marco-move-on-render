#!/usr/bin/env node
// Check how crowded an idea is on YouTube Shorts.
//   node studio/scripts/ytcheck.mjs "ronald read janitor" "janitor left 8 million"
// Prints the 5 most-viewed Shorts for each search and the overall top one. Rule: skip an idea if any Short on the same story has > 1M views.
import { chromium } from "playwright";
const qs = process.argv.slice(2); if (!qs.length) { console.log('usage: node studio/scripts/ytcheck.mjs "query" ["query" ...]'); process.exit(1); }
const num = (t) => { if (!t) return 0; t = t.replace(/,/g, ""); const m = t.match(/([\d.]+)\s*([KMB])?/); return m ? parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] || 1) : 0; };
let b; try { b = await chromium.launch({ channel: "chrome" }); } catch { b = await chromium.launch(); }
const p = await b.newPage(); await p.goto("https://www.youtube.com");
let best = null;
for (const q of qs) {
  const list = await p.evaluate(async (q) => {
    const html = await fetch("/results?search_query=" + encodeURIComponent(q) + "&sp=EgIYAQ%253D%253D").then((r) => r.text());
    const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s); if (!m) return [];
    const out = []; const walk = (o) => { if (!o || typeof o !== "object") return; if (o.shortsLockupViewModel) { const v = o.shortsLockupViewModel; out.push([v.overlayMetadata?.primaryText?.content, v.overlayMetadata?.secondaryText?.content, v.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId]); } for (const k in o) walk(o[k]); };
    walk(JSON.parse(m[1])); return out; }, q);
  list.sort((a, c) => num(c[1]) - num(a[1]));
  console.log(`\n"${q}"`); for (const [t, v, id] of list.slice(0, 5)) console.log(`  ${String(v).padEnd(12)} ${t}  https://youtube.com/shorts/${id}`);
  if (list[0] && (!best || num(list[0][1]) > num(best[1]))) best = list[0];
}
if (best) console.log(`\nTOP: ${best[1]} · ${best[0]} · https://youtube.com/shorts/${best[2]}${num(best[1]) > 1e6 ? "   ✗ over 1M: skip (if it is the same story)" : "   ✓ open"}`);
await b.close();
