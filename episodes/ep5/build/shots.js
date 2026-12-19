// ep5 — "Itlog na Niluto sa Ihi" (tongzi dan, Dongyang; Totoo Ba Ito? commentary)
// REALISTIC style (Daniel 2026-12-20). Captions OFF. Commentary: no character
// speaks, mouths = expression only. Every narrated action (kilos) performed.
// Visual safety: no children, no urination/collection — vendor, kaldero, itlog,
// closed buckets, stall, adult customers/family, doctor, heritage sign only.
const CAST5 = {
  vendor:  { detail: true, hat: "flatcap", hatColor: "#8a2e2a", hair: "#2a1e16", coat: "#a83a32", vest: "#f2e2c8", moustache: true, height: 1.0 },
  vendor2: { detail: true, hat: "bandana", hatColor: "#2f5c4a", hair: "#241a12", coat: "#3a6a5a", vest: "#e8e0c8", height: 0.96 },
  customer:{ detail: true, hat: "cap", hatColor: "#2a6ac8", hair: "#241a12", coat: "#3a6ac8", vest: "#f2e2c8", height: 0.98 },
  nanay:   { detail: true, hat: "none", hair: "#2e1c12", hairLong: true, coat: "#8a3a5e", skirt: "#5e2a42", height: 0.94 },
  tatay:   { detail: true, hat: "none", hair: "#3a2a1e", coat: "#5d7a52", vest: "#e8e0c8", moustache: true, height: 1.0 },
  doktor:  { detail: true, hat: "none", hair: "#4a4a4a", coat: "#f4f4f2", vest: "#1e6a8a", height: 1.0 },
  lola:    { detail: true, hat: "bandana", hatColor: "#7a4a8a", hair: "#c8c8c8", coat: "#7a4a8a", skirt: "#4a2e5e", height: 0.9 },
  viewer:  { detail: true, hat: "cap", hatColor: "#b83a3a", hair: "#241a12", coat: "#c86a4a", vest: "#f2e2c8", height: 0.97 },
  ninuno:  { detail: true, hat: "bandana", hatColor: "#6a4a2e", hair: "#8a8a8a", coat: "#7a6248", vest: "#e8dcc0", moustache: true, height: 0.95 },
};
const P = (o) => (t, u) => ({ t, ...o });
const sunItem = (list, x, y, z, s = 1) => {
  const g = new Geo(); g.sphere([x, y, z], 0.55 * s, 20);
  addTo(list, g, { color: [1, 0.85, 0.4], em: lin("#ffcf5a", 2.6), noShadow: true });
  const halo = new Geo(); halo.sphere([x, y, z + 0.3], 0.95 * s, 18);
  addTo(list, halo, { color: [1, 0.9, 0.6], em: lin("#ffe9a8", 0.7), noShadow: true, outline: 0 });
};
const SHOTS5 = {
  // 1 hook: itlog hindi sa tubig kundi sa ihi — vendor lifts egg from boiling pot, customer reacts
  1: { set: "itlogstall", exposure: 0.97, cam: camPush([0, 2.0, -2.9], [-0.3, 1.1, 4.2], 0.16), fov: [56, 51], focusAt: [-0.4, 1.1, 4.4], aperture: 0.1,
    cast: [{ who: "vendor", pos: [0.95, 0, 3.35], pose: (t, u) => ({ t, armL: "down", armR: u < 0.5 ? "stir" : "hold", eyes: "happy", mouth: "grin", look: -0.5, prop: u < 0.5 ? "sandok" : "egg", propHand: "R" }) },
           { who: "customer", pos: [-1.35, 0, 2.9], pose: (t, u) => ({ t, armL: u < 0.5 ? "down" : "up", armR: u < 0.5 ? "point" : "up", eyes: "wide", mouth: "o", look: 0.7 }) }] },
  // 2 Dongyang, tradisyon, tongzi dan — wide street, vendor waves at stall
  2: { set: "itlogstreet", exposure: 0.97, cam: camPull([0, 2.1, -3.7], [0, 1.3, 5.0], 0.14), fov: [55, 58], focusAt: [0, 1.3, 5.2], aperture: 0.1,
    cast: [{ who: "vendor", pos: [-1.7, 0, 3.9], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin" }) },
           { who: "customer", pos: [1.5, 0, 3.4], pose: (t, u) => ({ t, walk: 1, armL: "down", armR: "down", eyes: "dot", mouth: "smile", look: -0.6 }) }] },
  // 3 Ganito ang proseso — vendor points at pot, close
  3: { set: "itlogclose", exposure: 0.97, cam: camPush([0.2, 1.9, -1.7], [-0.3, 1.0, 3.7], 0.18), fov: [54, 50], focusAt: [-0.35, 1.0, 3.7], aperture: 0.11,
    cast: [{ who: "vendor", pos: [-1.15, 0, 2.85], pose: P({ armL: "point", armR: "down", eyes: "dot", mouth: "smile", look: -0.7 }) }] },
  // 4 babad at pakulo sa malaking kaldero, mahinang apoy — stirring, fire motion
  4: { set: "itlogclose", exposure: 0.97, cam: camLow([0, 1.75, -2.1], [-0.3, 1.05, 3.7]), fov: 54, focusAt: [-0.35, 1.05, 3.7], aperture: 0.11,
    cast: [{ who: "vendor", pos: [1.15, 0, 3.15], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "flat", look: -0.7, prop: "sandok", propHand: "R" }) }] },
  // 5 binabasag ang balat ng bawat itlog — tapping egg with sandok
  5: { set: "itlogclose", exposure: 0.97, cam: camClose([0.3, 1.85, -2.2], [-0.2, 1.05, 3.6]), fov: [52, 48], focusAt: [-0.3, 1.05, 3.65], aperture: 0.12,
    cast: [{ who: "vendor", pos: [-0.95, 0, 2.35], pose: (t, u) => ({ t, armL: "pick", armR: "hold", eyes: "dot", mouth: "flat", look: -0.6, prop: "egg", propHand: "R" }) }] },
  // 6 balik sa kaldero, dagdag likido, kulo isang araw — pouring from closed bucket jug, sun moves
  6: { set: "itlogstall", exposure: 0.97, cam: camPanR([0.4, 2.0, -3.1], [-0.3, 1.15, 4.4], 1.6), fov: 54, focusAt: [-0.4, 1.1, 4.5], aperture: 0.1,
    cast: [{ who: "vendor", pos: [1.0, 0, 3.4], pose: P({ armL: "hold", armR: "reach", eyes: "dot", mouth: "flat", look: -0.7, prop: "bowl", propHand: "L" }) },
           { who: "vendor2", pos: [-1.8, 0, 3.8], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: 0.6, prop: "sandok", propHand: "R" }) }],
    extra: (lt, u, list) => { sunItem(list, -3.4 + u * 6.8, 5.6 + Math.sin(u * 3.14) * 1.6, 16, 1.15);
      dTube(list, 0.15, 0, 4.35, 1, [0, 1.85, 0], [-0.35, 1.28, 0.25], 0.035, "#e8b860"); } },
  // 7 dilaw na puti, berdeng pula — halved eggs close, vendor presents plate
  7: { set: "itlogclose", exposure: 0.98, cam: camPush([0.5, 1.9, -1.3], [0.6, 1.0, 3.9], 0.18), fov: [53, 49], focusAt: [0.7, 1.0, 4.0], aperture: 0.12,
    cast: [{ who: "vendor", pos: [-0.15, 0, 2.8], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: 0.8 }) },
           { who: "customer", pos: [1.35, 0, 2.95], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.7 }) }] },
  // 8 maalat, parang tsaa, amoy — customer tastes, reacts to smell
  8: { set: "itlogstall", exposure: 0.97, cam: camPush([0, 1.95, -2.5], [0.4, 1.1, 3.8], 0.15), fov: [55, 51], focusAt: [0.4, 1.1, 3.9], aperture: 0.1,
    cast: [{ who: "customer", pos: [0.75, 0, 3.15], pose: (t, u) => ({ t, armL: "down", armR: u < 0.45 ? "drink" : "reach", eyes: u < 0.45 ? "closed" : "wide", mouth: u < 0.45 ? "smile" : "wavy", prop: "egg", propHand: "R" }) },
           { who: "vendor", pos: [-1.15, 0, 3.7], pose: P({ armL: "cross", armR: "cross", eyes: "happy", mouth: "grin", look: 0.6 }) }] },
  // 9 Bakit ginagawa? — viewer shrugs at stall
  9: { set: "itlogstall", exposure: 0.97, cam: camClose([-0.2, 1.9, -1.5], [0.3, 1.15, 3.6]), fov: [53, 49], focusAt: [0.3, 1.15, 3.7], aperture: 0.11,
    cast: [{ who: "viewer", pos: [0.55, 0, 3.1], pose: P({ armL: "shrug", armR: "shrug", eyes: "wide", mouth: "o", look: -0.5 }) },
           { who: "vendor", pos: [-1.3, 0, 3.9], pose: P({ armL: "down", armR: "point", eyes: "dot", mouth: "smile", look: 0.7 }) }] },
  // 10 naniniwalang nakakabuti — lola nods, holds egg proudly
  10: { set: "itlogstall", exposure: 0.97, cam: camPush([0, 1.95, -2.7], [0.2, 1.1, 4.0], 0.14), fov: [55, 51], focusAt: [0.2, 1.1, 4.0], aperture: 0.1,
    cast: [{ who: "lola", pos: [0.7, 0, 3.2], pose: P({ armL: "down", armR: "hold", eyes: "happy", mouth: "smile", prop: "egg", propHand: "R" }) },
           { who: "vendor", pos: [-1.2, 0, 3.8], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin", look: 0.6 }) }] },
  // 11 pampababa init, dugo, iwas heat stroke — big sun, customer fans self, eats egg
  11: { set: "itlogstreet", exposure: 0.96, cam: camLow([0, 1.85, -2.9], [0.2, 1.2, 4.2]), fov: 55, focusAt: [0.2, 1.2, 4.2], aperture: 0.1,
    cast: [{ who: "customer", pos: [0.8, 0, 3.3], pose: (t, u) => ({ t, armL: "wave", armR: "hold", eyes: u < 0.5 ? "half" : "happy", mouth: u < 0.5 ? "flat" : "smile", prop: "egg", propHand: "R" }) },
           { who: "lola", pos: [-1.1, 0, 3.6], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "smile", look: 0.6 }) }],
    extra: (lt, u, list) => sunItem(list, 2.8, 6.4, 15, 1.5) },
  // 12 sinasabi ng mga doktor — doktor at clinic, arms crossed
  12: { set: "itlogclinic", exposure: 0.98, cam: camPush([0, 2.0, -3.1], [0, 1.25, 4.4], 0.15), fov: [56, 52], focusAt: [0, 1.25, 4.5], aperture: 0.1,
    cast: [{ who: "doktor", pos: [0.55, 0, 3.5], pose: P({ armL: "cross", armR: "cross", eyes: "dot", mouth: "flat" }) },
           { who: "viewer", pos: [-1.25, 0, 3.2], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: 0.7 }) }] },
  // 13 walang ebidensya, dumi, makasama — doktor shakes head, viewer recoils from egg
  13: { set: "itlogclinic", exposure: 0.98, cam: camPanL([0.3, 1.95, -2.7], [0, 1.2, 4.2], 1.5), fov: 54, focusAt: [0, 1.2, 4.3], aperture: 0.1,
    cast: [{ who: "doktor", pos: [0.85, 0, 3.55], pose: (t, u) => ({ t, armL: "down", armR: "point", eyes: "dot", mouth: "flat", look: -0.6 }) },
           { who: "viewer", pos: (u) => [-0.75 - u * 0.45, 0, 3.25], pose: P({ armL: "up", armR: "reach", eyes: "wide", mouth: "wavy", look: 0.8, prop: "egg", propHand: "R" }) }] },
  // 14 tuloy pa rin ang tradisyon — vendor stir, proud
  14: { set: "itlogstall", exposure: 0.97, cam: camPush([0, 1.95, -2.7], [-0.2, 1.15, 4.2], 0.15), fov: [55, 51], focusAt: [-0.3, 1.15, 4.3], aperture: 0.1,
    cast: [{ who: "vendor", pos: [0.95, 0, 3.4], pose: P({ armL: "hips", armR: "stir", eyes: "happy", mouth: "grin", look: -0.5, prop: "sandok", propHand: "R" }) }] },
  // 15 tagsibol, tindero sa kalye, bumibili — queue of adult customers walking
  15: { set: "itlogstall", exposure: 0.97, cam: camWide([0, 2.15, -3.9], [0, 1.25, 4.6]), fov: [54, 57], focusAt: [0, 1.25, 4.7], aperture: 0.1,
    cast: [{ who: "vendor", pos: [1.15, 0, 3.7], pose: P({ armL: "hold", armR: "feed", eyes: "happy", mouth: "grin", look: -0.6, prop: "egg", propHand: "R" }) },
           { who: "customer", pos: (u) => [-2.3 + u * 1.5, 0, 3.0], pose: P({ walk: 1, armL: "down", armR: "hold", eyes: "dot", mouth: "smile", prop: "coin", propHand: "R" }) },
           { who: "nanay", pos: (u) => [-3.1 + u * 1.5, 0, 3.9], pose: P({ walk: 1, armL: "hold", armR: "down", eyes: "dot", mouth: "smile", prop: "basket", propHand: "L" }) },
           { who: "lola", pos: (u) => [2.9 - u * 1.1, 0, 4.3], pose: P({ walk: 1, armL: "down", armR: "down", eyes: "happy", mouth: "smile" }) }] },
  // 16 huwag magulat sa presyo — vendor fans cash, customer shocked
  16: { set: "itlogstall", exposure: 0.97, cam: camClose([0, 1.9, -1.7], [0.2, 1.15, 3.7]), fov: [53, 49], focusAt: [0.2, 1.15, 3.8], aperture: 0.11,
    cast: [{ who: "vendor", pos: [0.85, 0, 3.4], pose: P({ armL: "point", armR: "hold", eyes: "happy", mouth: "grin", look: -0.5, prop: "cash", propHand: "R" }) },
           { who: "customer", pos: [-1.05, 0, 3.1], pose: P({ armL: "up", armR: "up", eyes: "wide", mouth: "o", look: 0.7 }) }] },
  // 17 mas mahal, doble, may bumibili — coins exchange
  17: { set: "itlogstall", exposure: 0.97, cam: camPush([-0.3, 1.95, -2.5], [0.1, 1.15, 3.9], 0.15), fov: [55, 51], focusAt: [0.1, 1.15, 4.0], aperture: 0.1,
    cast: [{ who: "customer", pos: [-0.85, 0, 3.15], pose: P({ armL: "down", armR: "feed", eyes: "dot", mouth: "smile", look: 0.7, prop: "coin", propHand: "R" }) },
           { who: "vendor", pos: [0.95, 0, 3.5], pose: P({ armL: "hold", armR: "feed", eyes: "happy", mouth: "grin", look: -0.6, prop: "egg", propHand: "R" }) }] },
  // 18 pamilya bumibili maramihan — nanay with egg bag + tatay crate
  18: { set: "itlogstreet", exposure: 0.97, cam: camPanR([0.3, 2.0, -3.1], [0, 1.2, 4.3], 1.6), fov: 55, focusAt: [0, 1.2, 4.4], aperture: 0.1,
    cast: [{ who: "nanay", pos: (u) => [1.7 - u * 1.2, 0, 3.3], pose: P({ walk: 1, armL: "hold", armR: "hold", eyes: "happy", mouth: "smile", prop: "eggbag", propHand: "R" }) },
           { who: "tatay", pos: (u) => [2.7 - u * 1.2, 0, 4.1], pose: P({ walk: 1, armL: "hold", armR: "hold", eyes: "dot", mouth: "smile", prop: "basket", propHand: "L" }) },
           { who: "vendor", pos: [-2.2, 0, 4.2], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin", look: 0.6 }) }] },
  // 19 2008 cultural heritage — plaque, vendor + lola proud
  19: { set: "itlogheritage", exposure: 0.97, cam: camPush([0, 2.05, -3.5], [0, 1.4, 5.2], 0.15), fov: [56, 52], focusAt: [0, 1.4, 5.3], aperture: 0.1,
    cast: [{ who: "vendor", pos: [1.55, 0, 3.6], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", look: -0.6 }) },
           { who: "lola", pos: [-1.55, 0, 3.6], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "smile", look: 0.5 }) }] },
  // 20 opisyal na tradisyon ng lugar — wide plaza, family walks
  20: { set: "itlogheritage", exposure: 0.97, cam: camWide([0, 2.2, -4.1], [0, 1.35, 5.2]), fov: [54, 58], focusAt: [0, 1.35, 5.3], aperture: 0.1,
    cast: [{ who: "nanay", pos: (u) => [-2.4 + u * 2.2, 0, 3.4], pose: P({ walk: 1, armL: "hold", armR: "down", eyes: "happy", mouth: "smile", prop: "eggbag", propHand: "L" }) },
           { who: "tatay", pos: (u) => [-3.3 + u * 2.2, 0, 4.2], pose: P({ walk: 1, armL: "down", armR: "down", eyes: "dot", mouth: "smile" }) }] },
  // 21 ayaw hawakan / ipinagmamalaki / kinakain ng pamilya — table family eats, viewer disgusted side
  21: { set: "itlogtable", exposure: 0.98, cam: camPush([0, 2.0, -2.7], [0, 1.2, 4.2], 0.15), fov: [56, 52], focusAt: [0, 1.2, 4.3], aperture: 0.11,
    cast: [{ who: "nanay", pos: [1.35, 0, 3.45], pose: P({ armL: "down", armR: "drink", eyes: "happy", mouth: "smile", look: -0.4, prop: "egg", propHand: "R" }) },
           { who: "tatay", pos: [-0.15, 0, 3.3], pose: P({ armL: "hold", armR: "hold", eyes: "happy", mouth: "grin", prop: "egg", propHand: "L" }) },
           { who: "viewer", pos: [-1.3, 0, 3.0], pose: P({ armL: "up", armR: "up", eyes: "wide", mouth: "wavy", look: 0.7 }) }] },
  // 22 nandidiri sa ihi — viewer recoils from pot
  22: { set: "itlogclose", exposure: 0.97, cam: camClose([0.2, 1.9, -2.8], [-0.2, 1.1, 3.7]), fov: [53, 49], focusAt: [-0.3, 1.1, 3.7], aperture: 0.11,
    cast: [{ who: "viewer", pos: (u) => [0.55 + u * 0.2, 0, 2.3], pose: P({ armL: "up", armR: "up", eyes: "wide", mouth: "wavy", look: -0.8 }) }] },
  // 23 tradisyon, matatanda, pagkain, hinahanap, ipinagmamalaki — lola presents, queue
  23: { set: "itlogstall", exposure: 0.97, cam: camPanL([-0.3, 2.0, -3.1], [0, 1.2, 4.3], 1.6), fov: 55, focusAt: [0, 1.2, 4.4], aperture: 0.1,
    cast: [{ who: "lola", pos: [0.85, 0, 3.3], pose: P({ armL: "down", armR: "feed", eyes: "happy", mouth: "grin", prop: "egg", propHand: "R" }) },
           { who: "customer", pos: (u) => [-2.6 + u * 1.6, 0, 3.2], pose: P({ walk: 1, armL: "down", armR: "reach", eyes: "happy", mouth: "smile", look: 0.6 }) },
           { who: "vendor", pos: [-1.5, 0, 4.1], pose: P({ armL: "cross", armR: "cross", eyes: "happy", mouth: "grin", look: 0.5 }) }] },
  // 24 lakas ng nakasanayan — vendor + lola nod together
  24: { set: "itlogstall", exposure: 0.97, cam: camPush([0, 1.95, -2.6], [0.1, 1.15, 4.0], 0.14), fov: [55, 51], focusAt: [0.1, 1.15, 4.1], aperture: 0.1,
    cast: [{ who: "vendor", pos: [0.8, 0, 3.5], pose: P({ armL: "cross", armR: "cross", eyes: "happy", mouth: "smile", look: -0.4 }) },
           { who: "lola", pos: [-0.85, 0, 3.4], pose: P({ armL: "hold", armR: "hold", eyes: "happy", mouth: "smile", look: 0.5, prop: "egg", propHand: "L" }) }] },
  // 25 doktor walang benepisyo, nandidiri iba, tuloy pa rin — split reactions at stall
  25: { set: "itlogstall", exposure: 0.97, cam: camWide([0, 2.1, -3.7], [0, 1.25, 4.5]), fov: [54, 57], focusAt: [0, 1.25, 4.6], aperture: 0.1,
    cast: [{ who: "doktor", pos: [1.9, 0, 3.3], pose: P({ armL: "cross", armR: "cross", eyes: "dot", mouth: "flat", look: -0.6 }) },
           { who: "viewer", pos: [0.55, 0, 3.0], pose: P({ armL: "up", armR: "up", eyes: "wide", mouth: "wavy", look: -0.5 }) },
           { who: "vendor", pos: [-1.45, 0, 3.9], pose: P({ armL: "down", armR: "stir", eyes: "happy", mouth: "grin", look: 0.6, prop: "sandok", propHand: "R" }) }] },
  // 26 ninuno daan-daang taon — old street, ninuno stirs pot
  26: { set: "itlogold", exposure: 0.96, cam: camPush([0, 2.0, -3.1], [0.1, 1.2, 4.4], 0.15), fov: [56, 52], focusAt: [0.1, 1.2, 4.5], aperture: 0.1,
    cast: [{ who: "ninuno", pos: [1.25, 0, 3.6], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: -0.6, prop: "sandok", propHand: "R" }) },
           { who: "lola", pos: [-1.5, 0, 3.5], pose: P({ armL: "hold", armR: "down", eyes: "happy", mouth: "smile", look: 0.6, prop: "basket", propHand: "L" }) }] },
  // 27 Weird ba? Oo. Totoo ba? Oo rin. — viewer + vendor shrug/nod
  27: { set: "itlogstall", exposure: 0.97, cam: camClose([0, 1.9, -1.8], [0.1, 1.15, 3.8]), fov: [53, 49], focusAt: [0.1, 1.15, 3.9], aperture: 0.11,
    cast: [{ who: "viewer", pos: [0.75, 0, 3.2], pose: P({ armL: "shrug", armR: "shrug", eyes: "wide", mouth: "o", look: -0.5 }) },
           { who: "vendor", pos: [-0.95, 0, 3.7], pose: P({ armL: "down", armR: "wave", eyes: "happy", mouth: "grin", look: 0.6 }) }] },
  // 28 hanggang ngayon tuwing tagsibol — spring flowers, stall busy
  28: { set: "itlogheritage", exposure: 0.97, cam: camPanR([0.3, 2.05, -3.3], [0, 1.3, 4.8], 1.7), fov: 55, focusAt: [0, 1.3, 4.9], aperture: 0.1,
    cast: [{ who: "customer", pos: (u) => [1.35 - u * 1.2, 0, 3.0], pose: P({ walk: 1, armL: "hold", armR: "down", eyes: "happy", mouth: "smile", prop: "eggbag", propHand: "L" }) },
           { who: "nanay", pos: (u) => [-1.45 + u * 1.1, 0, 3.4], pose: P({ walk: 1, armL: "down", armR: "wave", eyes: "happy", mouth: "smile" }) }] },
  // 29 mag-alok ng itlog, kakainin mo ba — vendor offers egg to camera/viewer
  29: { set: "itlogclose", exposure: 0.98, cam: camPush([0.1, 1.9, -1.9], [0.2, 1.15, 3.6], 0.18), fov: [54, 49], focusAt: [0.2, 1.15, 3.7], aperture: 0.11,
    cast: [{ who: "vendor", pos: [0.55, 0, 3.25], pose: P({ armL: "down", armR: "feed", eyes: "happy", mouth: "grin", prop: "egg", propHand: "R" }) },
           { who: "viewer", pos: [-1.25, 0, 3.0], pose: (t, u) => ({ t, armL: u < 0.5 ? "reach" : "up", armR: u < 0.5 ? "reach" : "up", eyes: "wide", mouth: u < 0.5 ? "o" : "wavy", look: 0.7 }) }] },
  // 30 Totoo ba ito? — vendor + viewer point/wave at camera, pot behind
  30: { set: "itlogstall", exposure: 0.97, cam: camPush([0, 1.95, -2.8], [0, 1.2, 4.1], 0.16), fov: [55, 50], focusAt: [0, 1.2, 4.2], aperture: 0.1,
    cast: [{ who: "vendor", pos: [0.85, 0, 3.45], pose: P({ armL: "down", armR: "point", eyes: "happy", mouth: "grin", prop: "egg", propHand: "L" }) },
           { who: "viewer", pos: [-0.95, 0, 3.25], pose: P({ armL: "wave", armR: "point", eyes: "wide", mouth: "o" }) }] },
};
window.EP = {
  sets: ["itlogstall", "itlogclose", "itlogstreet", "itlogclinic", "itlogheritage", "itlogtable", "itlogold"],
  cast: CAST5, shots: SHOTS5,
  style: { captions: false, realistic: true, trans: "dissolve", transFrames: 5 },
};
