#!/usr/bin/env python3
"""Split the aligned words into shots.
Usage:  python3 studio/scripts/timing.py ep7            (automatic: one sentence per shot,
                                                          short sentences merged, aim 2-4.5 s)
        python3 studio/scripts/timing.py ep7 "0,1|2|3,4|5"  (manual: sentence numbers per shot)
Writes  episodes/ep7/timing.json  {total, shots:[{id,start,end,words}]}
        episodes/ep7/shots.json   [{id, line}]  (prints the shot list with durations)
"""
import json, sys, os
ep = sys.argv[1]; EPD = os.path.join(os.getcwd(), "episodes", ep)
W = json.load(open(os.path.join(EPD, "words.json"))); words = W["words"]; total = W["total"]
sents = []; cur = []
for w in words:
    cur.append(w)
    if w["w"][-1] in ".?!": sents.append(cur); cur = []
if cur: sents.append(cur)
if len(sys.argv) > 2:
    groups = [[int(x) for x in g.split(",")] for g in sys.argv[2].split("|")]
else:
    groups = []; g = []
    for i, s in enumerate(sents):
        g.append(i); d = sents[g[-1]][-1]["end"] - sents[g[0]][0]["start"]
        nxt = sents[i + 1] if i + 1 < len(sents) else None
        nd = (nxt[-1]["end"] - sents[g[0]][0]["start"]) if nxt else 99
        if d >= 2.0 or nd > 4.5: groups.append(g); g = []
    if g: groups.append(g)
ts = []
for i, g in enumerate(groups): ts.append({"id": i + 1, "words": [w for k in g for w in sents[k]]})
for i, s in enumerate(ts): s["start"] = 0.0 if i == 0 else round((ts[i - 1]["words"][-1]["end"] + s["words"][0]["start"]) / 2, 3)
for i, s in enumerate(ts): s["end"] = total if i == len(ts) - 1 else ts[i + 1]["start"]
json.dump({"total": total, "shots": [{"id": s["id"], "start": s["start"], "end": s["end"], "words": s["words"]} for s in ts]}, open(os.path.join(EPD, "timing.json"), "w"), indent=1)
json.dump([{"id": s["id"], "line": " ".join(w["w"] for w in s["words"])} for s in ts], open(os.path.join(EPD, "shots.json"), "w"), indent=1)
print(f"{len(sents)} sentences -> {len(ts)} shots, {total:.1f}s ({len(ts) / total * 60:.0f} shots/min)")
for s in ts: print(f"{s['id']:>2}  {s['end'] - s['start']:4.1f}s  " + " ".join(w["w"] for w in s["words"])[:80])
