// Sample stills + motion test: semi-realistic graphics (Daniel 2026-12-20).
// Not an episode. Characters unchanged (approved generated style);
// style.realistic turns on realistic env/grade/contact shadows/uReal shading.
const CASTR = {
  driver: { detail: true, hat: "cap", hatColor: "#2a6ac8", hair: "#241a12", coat: "#e8e2d4", vest: "#2a6ac8", height: 0.98 },
  nanay: { detail: true, hat: "none", hair: "#2e1c12", hairLong: true, coat: "#8a3a5e", skirt: "#5e2a42", height: 0.94 },
  bata: { detail: true, hat: "cap", hatColor: "#b83a3a", hair: "#241a12", coat: "#c86a4a", vest: "#f2e2c8", height: 0.9 },
};
const P = (o) => (t, u) => ({ t, ...o });
const SHOTSR = {
  1: { set: "realbukid", exposure: 0.97, cam: camPush([0.1, 1.95, -4.7], [-0.2, 1.0, 4.8], 0.14), fov: [56, 52],
    focusAt: [-0.3, 1.0, 4.6], aperture: 0.1,
    cast: [{ who: "driver", pos: [0.92, 0.17, 2.0], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: -0.5 }) }],
    extra: (lt, u, list) => { list.push(contactShadowItem(-0.15, 4.4, 1.55, 0.8, 0.03));
      animalKalabaw(list, -0.15, 4.35, 0.95, { t: lt, pose: "stand" }); realFurShine(list, -0.05, 1.52, 4.05, 0.72, 0.26); } },
  2: { set: "realkalye", exposure: 0.97, cam: camPush([0, 2.05, -5.7], [0, 1.2, 3.8], 0.15), fov: [56, 52],
    focusAt: [0, 1.1, 3.6], aperture: 0.1,
    cast: [{ who: "driver", pos: [-1.12, 0, 1.55], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }] },
  3: { set: "realsari", exposure: 0.97, cam: camPush([0, 2.05, -6.1], [0, 1.3, 4.2], 0.15), fov: [57, 53],
    focusAt: [0, 1.2, 4.0], aperture: 0.1,
    cast: [{ who: "nanay", pos: [1.78, 0, 2.35], pose: P({ armL: "hold", armR: "wave", eyes: "happy", mouth: "smile", prop: "basket", propHand: "L" }) }] },
  4: { set: "realcafe", exposure: 0.98, cam: camPush([0.1, 1.95, -4.3], [-0.25, 1.05, 3.7], 0.14), fov: [58, 53],
    focusAt: [-0.8, 1.0, 3.3], aperture: 0.12,
    cast: [{ who: "nanay", pos: [-0.72, 0, 2.62], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: 0.6, prop: "sandok", propHand: "R" }) }] },
  5: { set: "realdagat", exposure: 0.97, cam: camLow([0, 1.9, -4.7], [-0.25, 0.95, 4.0]), fov: 55,
    focusAt: [-0.2, 0.9, 4.4], aperture: 0.1,
    cast: [{ who: "bata", pos: [0.92, 0, 1.05], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.5 }) }],
    extra: (lt, u, list) => { animalIbon(list, -2.2, 6.8, 0.72, { t: lt, pose: "fly", cy: 3.3, yaw: 0.3, col: "#3a7ac8" }); } },
  6: { set: "realpastulan", exposure: 0.97, cam: camPush([0, 1.95, -5.0], [0, 1.05, 4.8], 0.13), fov: [55, 52],
    focusAt: [0, 1.1, 4.9], aperture: 0.1,
    cast: [{ who: "bata", pos: [1.78, 0, 3.0], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.5 }) }],
    extra: (lt, u, list) => {
      list.push(contactShadowItem(0.75, 5.15, 1.2, 0.55, 0.02)); list.push(contactShadowItem(-1.35, 6.0, 1.1, 0.52, 0.02));
      animalKabayo(list, 0.75, 5.1, 0.86, { t: lt, pose: "stand" });
      animalBaka(list, -1.35, 5.95, 0.8, { t: lt, pose: "graze" });
      realFurShine(list, 0.84, 1.47, 4.84, 0.55, 0.22); realFurShine(list, -1.27, 1.24, 5.7, 0.48, 0.2);
    } },
  7: { set: "realpalengke", exposure: 0.97, cam: camPush([0, 2.1, -5.5], [0, 1.3, 4.7], 0.14), fov: [57, 53],
    focusAt: [0, 1.25, 4.6], aperture: 0.1,
    cast: [{ who: "nanay", pos: [1.15, 0, 2.15], pose: P({ armL: "hold", armR: "wave", eyes: "happy", mouth: "smile", prop: "basket", propHand: "L" }) }] },
  // motion test: 8 dagat (ulap + tubig + ibon/pato, camera push)
  8: { set: "realdagat", exposure: 0.97, trans: "none", cam: camPush([0, 1.95, -5.6], [-0.2, 1.0, 4.4], 0.2), fov: [57, 52],
    focusAt: [-0.2, 0.9, 4.4], aperture: 0.1,
    cast: [{ who: "bata", pos: [0.92, 0, 1.05], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) }],
    extra: (lt, u, list) => {
      animalIbon(list, 2.7 - u * 5.4, 6.6, 0.78, { t: lt, pose: "fly", cy: 3.15 + Math.sin(u * 6.28) * 0.22, yaw: 0.3, col: "#3a7ac8" });
      animalPato(list, -2.3 + u * 1.3, 6.9, 0.85, { t: lt, pose: "swim", cy: 0.02, flip: true, white: true });
      animalIsda(list, 1.5 - u * 2.4, 5.9, 0.95, { t: lt, pose: "swim", cy: 0.1 });
    } },
  // motion test: 9 cafe/kaldero (apoy + usok + singaw, camera push)
  9: { set: "realcafe", exposure: 0.98, trans: "none", cam: camPush([0.15, 1.95, -3.9], [-0.5, 1.0, 3.4], 0.2), fov: [55, 49],
    focusAt: [-1.0, 0.95, 3.2], aperture: 0.12,
    cast: [{ who: "nanay", pos: [-0.72, 0, 2.62], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: 0.6, prop: "sandok", propHand: "R" }) }] },
};
window.EP = {
  sets: ["realbukid", "realkalye", "realsari", "realcafe", "realdagat", "realpastulan", "realpalengke"],
  cast: CASTR, shots: SHOTSR,
  style: { captions: false, realistic: true, trans: "dissolve", transFrames: 5 },
};
