// Sample stills + motion test: everyday animals (Daniel 2026-12-19).
// Not an episode. Characters unchanged (same cast style as epveh samples).
// Animals are added per shot via def.extra (animalXxx builders in lib.js).
const CASTA = {
  driver: { detail: true, hat: "cap", hatColor: "#2a6ac8", hair: "#241a12", coat: "#e8e2d4", vest: "#2a6ac8", height: 0.98 },
  nanay: { detail: true, hat: "none", hair: "#2e1c12", hairLong: true, coat: "#8a3a5e", skirt: "#5e2a42", height: 0.94 },
  bata: { detail: true, hat: "cap", hatColor: "#b83a3a", hair: "#241a12", coat: "#c86a4a", vest: "#f2e2c8", height: 0.9 },
};
const P = (o) => (t, u) => ({ t, ...o });
const SHOTSA = {
  // 1 kalabaw sa palayan (graze, bell, nose rope to peg)
  1: { set: "anibukid", exposure: 0.96, cam: camPush([0.1, 1.85, -4.4], [-0.2, 0.95, 4.8], 0.14), fov: 55,
    focusAt: [-0.4, 1.0, 5.0], aperture: 0.1,
    cast: [{ who: "driver", pos: [1.15, 0.17, 2.1], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: -0.5 }) }],
    extra: (lt, u, list) => { animalKalabaw(list, -0.15, 4.35, 0.95, { t: lt, pose: "stand" }); } },
  // 2 kabayo + baka sa pastulan
  2: { set: "anipastulan", exposure: 0.96, cam: camPush([0, 1.9, -4.8], [0, 1.0, 4.7], 0.12), fov: 54,
    focusAt: [0, 1.1, 4.8], aperture: 0.1,
    cast: [{ who: "bata", pos: [1.95, 0, 3.4], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.5 }) }],
    extra: (lt, u, list) => {
      animalKabayo(list, 1.05, 4.6, 0.95, { t: lt, pose: "stand" });
      animalBaka(list, -1.45, 5.4, 0.85, { t: lt, pose: "stand" });
    } },
  // 3 manok + inahin + pato sa bakuran/pond
  3: { set: "anibakuran", exposure: 0.96, cam: camPush([0, 1.8, -4.6], [0, 0.75, 4.2], 0.12), fov: 54,
    focusAt: [0.2, 0.7, 4.2], aperture: 0.1,
    cast: [{ who: "nanay", pos: [1.95, 0, 4.7], pose: P({ armL: "hold", armR: "wave", eyes: "happy", mouth: "smile", prop: "basket", propHand: "L" }) }],
    extra: (lt, u, list) => {
      animalManok(list, 0.45, 3.4, 1.0, { t: lt, pose: "peck" });
      animalManok(list, 1.15, 3.75, 0.82, { t: lt, pose: "peck", hen: true, flip: true, phase: 2.1 });
      animalPato(list, -1.75, 5.0, 0.85, { t: lt, pose: "swim", cy: 0.0, flip: true });
    } },
  // 4 isda + pato sa ilog (fish at surface, one leaping)
  4: { set: "aniilog", exposure: 0.96, cam: camPush([0, 1.55, -4.6], [0, 0.5, 4.5], 0.12), fov: 54,
    focusAt: [0.2, 0.5, 4.4], aperture: 0.1,
    cast: [{ who: "driver", pos: [1.35, 0, 2.2], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.6 }) }],
    extra: (lt, u, list) => {
      animalIsda(list, 0.05, 4.2, 1.05, { t: lt, pose: "swim", cy: 0.12 });
      animalIsda(list, 1.45, 6.3, 0.78, { t: lt, pose: "leap", cy: 0.7, flip: true, col: "#e8a84a" });
      animalPato(list, -1.8, 5.1, 0.85, { t: lt, pose: "swim", cy: 0.0, flip: true, white: true });
    } },
  // 5 ibon: perched on branch + flying
  5: { set: "anipuno", exposure: 0.96, cam: camTiltUp([0, 1.6, -4.8], [0, 1.5, 4.5], 0.55), fov: 55,
    focusAt: [0.1, 2.2, 4.4], aperture: 0.1,
    cast: [{ who: "bata", pos: [1.25, 0, 3.3], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: 0.4 }) }],
    extra: (lt, u, list) => {
      animalIbon(list, 0.5, 4.38, 0.82, { t: lt, pose: "perch", cy: 2.18 });
      animalIbon(list, -1.9, 6.6, 0.78, { t: lt, pose: "fly", cy: 3.45, yaw: 0.3, col: "#c85a7a" });
      animalIbon(list, 2.25, 7.4, 0.58, { t: lt, pose: "fly", cy: 3.95, yaw: -0.3, flip: true, phase: 1.7, col: "#3aa86a" });
    } },
  // 6 aso + pusa sa harap ng bahay
  6: { set: "anibahay", exposure: 0.96, cam: camPush([0, 1.85, -4.7], [0, 0.9, 4.1], 0.12), fov: 54,
    focusAt: [0, 0.9, 4.1], aperture: 0.1,
    cast: [{ who: "nanay", pos: [1.85, 0, 4.4], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "smile" }) }],
    extra: (lt, u, list) => {
      animalAso(list, 0.65, 3.9, 0.98, { t: lt, pose: "sit" });
      animalPusa(list, -1.0, 4.25, 0.88, { t: lt, pose: "sit", flip: true });
    } },
  // 7 kambing + baboy sa kulungan
  7: { set: "anikulungan", exposure: 0.96, cam: camPush([0, 1.9, -4.8], [0, 0.9, 4.5], 0.12), fov: 54,
    focusAt: [0, 0.9, 4.5], aperture: 0.1,
    cast: [{ who: "driver", pos: [1.95, 0, 3.6], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: -0.5 }) }],
    extra: (lt, u, list) => {
      animalKambing(list, 0.85, 4.7, 1.0, { t: lt, pose: "browse" });
      animalBaboy(list, -1.05, 4.05, 1.0, { t: lt, pose: "root", mud: true });
    } },
  // 8 palaka + paruparo + tutubi sa hardin
  8: { set: "anigarden", exposure: 0.96, cam: camPush([0, 1.8, -4.7], [0, 0.95, 4.4], 0.12), fov: 54,
    focusAt: [-0.2, 1.0, 4.5], aperture: 0.1,
    cast: [{ who: "bata", pos: [1.6, 0, 3.7], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.4 }) }],
    extra: (lt, u, list) => {
      animalPalaka(list, -1.2, 4.4, 1.0, { t: lt, pose: "stand", cy: 0.08 });
      animalParuparo(list, 0.3, 3.9, 1.05, { t: lt, pose: "fly", cy: 1.7, yaw: 0.55 });
      animalTutubi(list, -1.15, 5.4, 0.9, { t: lt, pose: "fly", cy: 2.35, flip: true, yaw: -0.5 });
    } },
  // ---- motion test (shots 9-11, 4s total, no dissolve) ----
  // 9 bakuran: ibon fly across, manok walk, inahin peck, pato swim, aso walk+wag
  9: { set: "anibakuran", exposure: 0.96, trans: "none", cam: camPush([0, 1.85, -4.9], [0, 0.85, 4.3], 0.08), fov: 54,
    focusAt: [0.2, 0.8, 4.2], aperture: 0.1,
    cast: [{ who: "nanay", pos: [2.0, 0, 4.6], pose: P({ armL: "hold", armR: "wave", eyes: "happy", mouth: "smile", prop: "basket", propHand: "L" }) }],
    extra: (lt, u, list) => {
      animalIbon(list, 2.6 - u * 5.2, 4.9, 0.82, { t: lt, pose: "fly", yaw: 0.3, cy: 2.55 + Math.sin(u * 6.28) * 0.18 });
      animalManok(list, 1.5 - u * 1.25, 3.6, 1.0, { t: lt, pose: "walk" });
      animalManok(list, 2.0, 4.55, 0.8, { t: lt, pose: "peck", hen: true, flip: true, phase: 1.3 });
      animalPato(list, -1.45 - u * 0.9, 5.0, 0.85, { t: lt, pose: "swim", cy: 0.0 });
      animalAso(list, 0.75 - u * 1.1, 2.95, 0.9, { t: lt, pose: "walk" });
    } },
  // 10 ilog: isda swim across, pato swim, isda leap arc
  10: { set: "aniilog", exposure: 0.96, trans: "none", cam: camPush([0, 1.55, -4.8], [0, 0.5, 4.5], 0.06), fov: 54,
    focusAt: [0.2, 0.5, 4.4], aperture: 0.1,
    cast: [{ who: "driver", pos: [1.55, 0, 2.3], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.6 }) }],
    extra: (lt, u, list) => {
      animalIsda(list, 1.3 - u * 2.2, 4.3, 1.05, { t: lt, pose: "swim", cy: 0.12 });
      animalPato(list, -0.9 - u * 0.8, 5.9, 0.82, { t: lt, pose: "swim", cy: 0.0, white: true });
      animalIsda(list, -1.9 + u * 1.15, 5.7, 0.78, { t: lt, pose: "swim", flip: true, col: "#e8a84a",
        cy: 0.18 + Math.sin(u * Math.PI) * 0.85, tilt: (0.5 - u) * 1.5 });
    } },
  // 11 pastulan: kabayo walk (head bob), baka graze bob, ibon fly bg
  11: { set: "anipastulan", exposure: 0.96, trans: "none", cam: camPush([0, 1.9, -5.0], [0, 1.0, 4.7], 0.06), fov: 54,
    focusAt: [0, 1.1, 4.8], aperture: 0.1,
    cast: [{ who: "bata", pos: [2.1, 0, 3.5], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }],
    extra: (lt, u, list) => {
      animalKabayo(list, 1.35 - u * 1.5, 4.6, 0.95, { t: lt, pose: "walk" });
      animalBaka(list, -1.5, 5.6, 0.85, { t: lt, pose: "graze" });
      animalIbon(list, -2.4 + u * 4.4, 7.2, 0.6, { t: lt, pose: "fly", cy: 3.4, flip: true, col: "#c85a7a" });
    } },
};
window.EP = {
  sets: ["anibukid", "anipastulan", "anibakuran", "aniilog", "anipuno", "anibahay", "anikulungan", "anigarden"],
  cast: CASTA, shots: SHOTSA,
  style: { captions: false, sat: 1.06, bloom: 0.32, vig: 0.38, grain: 0, trans: "dissolve", transFrames: 5 },
};
