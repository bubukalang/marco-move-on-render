// Sample stills: true-to-type vehicles + motion systems (Daniel 2026-12-19). Not an episode.
const CASTV = {
  driver: { detail: true, hat: "cap", hatColor: "#2a6ac8", hair: "#241a12", coat: "#e8e2d4", vest: "#2a6ac8", height: 0.98 },
  nanay: { detail: true, hat: "none", hair: "#2e1c12", hairLong: true, coat: "#8a3a5e", skirt: "#5e2a42", height: 0.94 },
  bata: { detail: true, hat: "cap", hatColor: "#b83a3a", hair: "#241a12", coat: "#c86a4a", vest: "#f2e2c8", height: 0.9 },
};
const P = (o) => (t, u) => ({ t, ...o });
const CAMV = [[0, 2.05, -6.2], [0.1, 1.95, -5.5], [0, 0.98, 3.7], [0, 0.98, 3.7]];
const CAMM = [[0, 1.95, -3.9], [0.1, 1.85, -3.2], [0, 0.95, 3.4], [0, 0.95, 3.4]];
const SHOTSV = {
  1: { set: "vehjeep", exposure: 0.96, cam: CAMV, fov: 54, focusAt: [0, 1.1, 3.7], aperture: 0.1,
    cast: [{ who: "driver", pos: [-1.95, 0, 2.65], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  2: { set: "vehtrike", exposure: 0.96, cam: CAMV, fov: 52, focusAt: [0, 1.0, 3.55], aperture: 0.1,
    cast: [{ who: "driver", pos: [1.55, 0, 2.75], pose: P({ armL: "down", armR: "point", eyes: "dot", mouth: "smile", look: 0.6 }) },
           { who: "nanay", pos: [-1.7, 0, 2.85], pose: P({ armL: "hold", armR: "down", eyes: "happy", mouth: "smile", prop: "basket", propHand: "L" }) }] },
  3: { set: "vehbangka", exposure: 0.96, cam: CAMV, fov: 54, focusAt: [0, 1.0, 4.3], aperture: 0.1,
    cast: [{ who: "driver", pos: [-1.85, 0, 1.7], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  4: { set: "vehbus", exposure: 0.96, cam: CAMV, fov: 55, focusAt: [0, 1.2, 3.8], aperture: 0.1,
    cast: [{ who: "bata", pos: [-2.0, 0, 2.55], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.5 }) }] },
  5: { set: "vehcar", exposure: 0.96, cam: CAMV, fov: 52, focusAt: [0, 0.95, 3.6], aperture: 0.1,
    cast: [{ who: "nanay", pos: [-1.95, 0, 2.65], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "smile" }) }] },
  6: { set: "vehmotor", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0, 0.85, 3.45], aperture: 0.1,
    cast: [{ who: "driver", pos: [1.45, 0, 2.8], pose: P({ armL: "hips", armR: "hips", eyes: "happy", mouth: "grin" }) }] },
  7: { set: "vehbike", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0, 0.85, 3.35], aperture: 0.1,
    cast: [{ who: "bata", pos: [1.5, 0, 2.85], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  // motion montage (1s each): walk->run, jump, upo->tayo, higa->bangon, elements
  8: { set: "vehmotion", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0, 0.95, 3.2], aperture: 0.1,
    cast: [{ who: "bata", pos: (u) => [1.7 - u * 3.4, 0, 2.95], pose: (t, u) => ({ t, walk: u < 0.45 ? 1 : 0, run: u >= 0.45 ? 1 : 0, armL: "down", armR: "down", eyes: "happy", mouth: "grin" }) }] },
  9: { set: "vehmotion", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0, 1.0, 3.2], aperture: 0.1,
    cast: [{ who: "bata", pos: [0.25, 0, 2.95], pose: (t, u) => ({ t, jump: u, armL: "up", armR: "up", eyes: "happy", mouth: "grin" }) }] },
  10: { set: "vehmotion", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0.6, 0.9, 3.1], aperture: 0.1,
    cast: [{ who: "nanay", pos: [1.38, 0, 2.5], pose: (t, u) => u < 0.5
      ? { t, act: "upo", actU: u * 2, armL: "down", armR: "down", eyes: "dot", mouth: "smile" }
      : { t, act: "tayo", actU: (u - 0.5) * 2, armL: "down", armR: "down", eyes: "happy", mouth: "smile" } }] },
  11: { set: "vehmotion", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0, 0.8, 3.1], aperture: 0.1,
    cast: [{ who: "bata", pos: [0.55, 0, 2.6], pose: (t, u) => u < 0.5
      ? { t, act: "higa", actU: u * 2, armL: "down", armR: "down", eyes: "closed", mouth: "smile" }
      : { t, act: "bangon", actU: (u - 0.5) * 2, armL: "down", armR: "down", eyes: "dot", mouth: "smile" } }] },
  12: { set: "vehmotion", exposure: 0.96, cam: CAMM, fov: 52, focusAt: [0, 1.0, 3.5], aperture: 0.1,
    cast: [{ who: "driver", pos: [-0.35, 0, 2.9], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: 0.7, prop: "sandok", propHand: "R" }) }] },
};
window.EP = {
  sets: ["vehjeep", "vehtrike", "vehbangka", "vehbus", "vehcar", "vehmotor", "vehbike", "vehmotion"],
  cast: CASTV, shots: SHOTSV,
  style: { captions: false, sat: 1.06, bloom: 0.32, vig: 0.38, grain: 0, trans: "dissolve", transFrames: 5 },
};
