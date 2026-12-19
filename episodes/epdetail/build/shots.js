// Sample stills: place detail + camera presets (Daniel 2026-12-19 rule 2).
// Not an episode. Characters unchanged (same cast style as epveh samples).
const CASTD = {
  driver: { detail: true, hat: "cap", hatColor: "#2a6ac8", hair: "#241a12", coat: "#e8e2d4", vest: "#2a6ac8", height: 0.98 },
  nanay: { detail: true, hat: "none", hair: "#2e1c12", hairLong: true, coat: "#8a3a5e", skirt: "#5e2a42", height: 0.94 },
  bata: { detail: true, hat: "cap", hatColor: "#b83a3a", hair: "#241a12", coat: "#c86a4a", vest: "#f2e2c8", height: 0.9 },
};
const P = (o) => (t, u) => ({ t, ...o });
const SHOTSD = {
  // 1 detailmain: push-in + animated fov (kubo, concrete house, building row,
  //   puno, bato fg, kaldero fg, ulap; character for scale)
  1: { set: "detailmain", exposure: 0.96, cam: camPush([0, 2.1, -6.4], [0, 1.25, 4.2], 0.2), fov: [57, 51],
    focusAt: [0, 1.2, 3.4], aperture: 0.1,
    cast: [{ who: "nanay", pos: [0.15, 0, 3.1], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  // 2 detailbukid: low angle (palayan green/gold, pilapil, patubig, kalabaw)
  2: { set: "detailbukid", exposure: 0.96, cam: camLow([0.25, 2.0, -3.9], [-0.45, 1.15, 4.8]), fov: 57,
    focusAt: [0, 1.0, 4.8], aperture: 0.1,
    cast: [{ who: "driver", pos: [0, 0.24, 4.35], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: -0.5 }) }] },
  // 3 detailkaldero: close push + fov zoom (kaldero/kawali on kalan, apoy/usok)
  3: { set: "detailkaldero", exposure: 0.96, cam: camClose([0, 1.85, -3.6], [0, 0.95, 3.3]), fov: [52, 43],
    focusAt: [0, 0.95, 3.3], aperture: 0.12,
    cast: [{ who: "nanay", pos: [0.14, 0, 4.05], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: 0.6, prop: "sandok", propHand: "R" }) }] },
  // 4 detailbuilding: pan across the row (signage readable: tindahan/botika/paaralan)
  4: { set: "detailbuilding", exposure: 0.96, cam: camPanL([-1.5, 2.25, -6.1], [-1.15, 1.85, 6.2], 2.9), fov: 60,
    focusAt: [0.4, 1.6, 6.0], aperture: 0.08,
    cast: [{ who: "bata", pos: [2.0, 0, 5.8], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  // 5 detailbukid: high angle over the palayan
  5: { set: "detailbukid", exposure: 0.96, cam: camHigh([0, 2.0, -5.9], [0, 0.8, 5.6]), fov: [54, 59],
    focusAt: [0, 0.8, 5.4], aperture: 0.08,
    cast: [{ who: "driver", pos: [0, 0.24, 5.6], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  // 6 detailmain: pull-back wide + tilt up feel (ulap, puno, bubong)
  6: { set: "detailmain", exposure: 0.96, cam: camPull([0, 1.7, -4.8], [0, 2.0, 5.0], 0.26), fov: [50, 59],
    focusAt: [0, 1.4, 4.0], aperture: 0.08,
    cast: [{ who: "bata", pos: [0.1, 0, 3.3], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: 0.4 }) }] },
};
window.EP = {
  sets: ["detailmain", "detailbukid", "detailkaldero", "detailbuilding"],
  cast: CASTD, shots: SHOTSD,
  style: { captions: false, sat: 1.06, bloom: 0.32, vig: 0.38, grain: 0, trans: "dissolve", transFrames: 5 },
};
