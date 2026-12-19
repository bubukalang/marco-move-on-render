// ep4 — "Ang kape na galing sa dumi ng hayop" (Kape Alamid, Totoo Ba Ito? commentary)
// Captions OFF (Daniel adds his own). Commentary narration: no character speaks,
// mouths show expression only. Every narrated action (kilos) is performed on screen.
const CAST4 = {
  musang: { species: "musang", fur: "#8a7358", height: 1.0 },
  farmer: { detail: true, hat: "salakot", hatColor: "#d8b96e", hair: "#2a1e16", coat: "#5d7a52", vest: "#e8e0c8", moustache: true },
  farmer2: { detail: true, hat: "bandana", hatColor: "#3a6a8a", hair: "#241a12", coat: "#a86a3a", vest: "#f2e2c8", height: 0.96 },
  rich: { detail: true, hat: "bowler", hatColor: "#2a2a33", hair: "#3a2a1e", coat: "#2e3448", vest: "#e8e2d4", moustache: true, height: 1.02 },
  sosyal: { detail: true, hat: "none", hair: "#2e1c12", hairLong: true, coat: "#8a3a5e", skirt: "#5e2a42", height: 0.95 },
  seller: { detail: true, hat: "flatcap", hatColor: "#6a4a2a", hair: "#2a1e16", coat: "#3a6a8a", vest: "#e8e2d4", height: 0.98 },
  viewer: { detail: true, hat: "cap", hatColor: "#b83a3a", hair: "#241a12", coat: "#c86a4a", vest: "#f2e2c8", height: 0.97 },
};
const P = (o) => (t, u) => ({ t, ...o });
// cameras: +x = screen left, characters around z=3
const CAM_W = [[0, 1.66, -2.65], [0.2, 1.56, -1.95], [0, 0.95, 3.1], [0, 0.95, 3.1]];
const CAM_C = [[-0.35, 1.52, -0.55], [-0.25, 1.45, 0.05], [-0.1, 0.95, 3.1], [-0.1, 0.95, 3.1]];
const CAM_Y = [[0, 1.68, -2.35], [0.2, 1.58, -1.7], [0, 0.92, 3.3], [0, 0.92, 3.3]];
const CAM_YC = [[0.45, 1.62, -0.95], [0.35, 1.54, -0.35], [0.1, 0.88, 3.3], [0.1, 0.88, 3.3]];
const CAM_CAFE = [[0, 1.62, -1.35], [0.1, 1.55, -0.75], [0, 1.05, 3.5], [0, 1.05, 3.5]];
const NIGHT = { mood: "night", exposure: 1.16 };
const SHOTS4 = {
  // 1 hook: pinakamahal na kape... galing sa dumi — rich sips, then reacts
  1: { set: "cafe", exposure: 1.13, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.4], aperture: 0.11,
    cast: [{ who: "rich", pos: [0.55, 0, 3.55], pose: (t, u) => ({ t, armL: "down", armR: u < 0.55 ? "drink" : "hold", eyes: u < 0.55 ? "happy" : "wide", mouth: u < 0.55 ? "smile" : "o", prop: "coffeecup", propHand: "R" }) },
           { who: "sosyal", pos: [-0.75, 0, 3.6], pose: P({ armL: "drink", armR: "down", eyes: "happy", mouth: "smile", prop: "coffeecup", propHand: "L" }) }] },
  // 2 Oo, tama ang narinig mo. Dumi. — farmer points at the pile
  2: { set: "forest", exposure: 0.98, cam: CAM_C, fov: 50, focusAt: [-0.3, 0.9, 3.1], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.42, 0, 3.15], pose: P({ armL: "down", armR: "point", eyes: "wide", mouth: "o", look: -0.8 }) }] },
  // 3 kape alamid / kopi luwak — market stall, seller with bean sack
  3: { set: "market", exposure: 0.96, cam: CAM_Y, fov: 52, focusAt: [0, 1.15, 3.8], aperture: 0.11,
    cast: [{ who: "seller", pos: [0.95, 0, 3.05], pose: P({ armL: "hold", armR: "point", eyes: "dot", mouth: "smile", look: -0.6, prop: "beansack", propHand: "L" }) }] },
  // 4 ang bida: ang alamid, o musang — hero walk across plantation at night
  4: { set: "coffeenight", ...NIGHT, cam: CAM_W, fov: 52, focusAt: [0, 0.85, 3.1], aperture: 0.11,
    cast: [{ who: "musang", pos: (u) => [1.55 - u * 3.1, 0, 3.05], pose: P({ walk: 1, dir: -1 }) }] },
  // 5 pag gabi, gumagala ang musang sa taniman — roaming, sniffing
  5: { set: "coffeenight", ...NIGHT, cam: CAM_W, fov: 52, focusAt: [0, 0.85, 3.3], aperture: 0.11,
    cast: [{ who: "musang", pos: (u) => [-1.9 + u * 3.6, 0, 3.5 - u * 0.5], pose: (t, u) => ({ t, walk: u < 0.7 ? 1 : 0, sniff: u >= 0.7, dir: 1 }) }] },
  // 6 pumipili ng pinakahinog... kinakain nang buo — eating cherries at a bush
  6: { set: "coffeenight", ...NIGHT, cam: CAM_C, fov: 50, focusAt: [-0.6, 0.85, 3.3], aperture: 0.11,
    cast: [{ who: "musang", pos: [-0.22, 0, 3.35], pose: (t, u) => ({ t, walk: u < 0.25 ? 1 : 0, eat: u >= 0.25, dir: 1 }) }] },
  // 7 buto hindi natutunaw sa tiyan — musang pauses, full belly, looks at camera
  7: { set: "coffeenight", ...NIGHT, cam: CAM_C, fov: 50, focusAt: [0, 0.85, 3.1], aperture: 0.11,
    cast: [{ who: "musang", pos: [0.1, 0, 3.15], pose: P({ dir: 1, eyes: "half" }) }] },
  // 8 lalabas kinabukasan kasama ng dumi sa sahig ng gubat — musang walks off, pile stays
  8: { set: "forest", exposure: 1.0, cam: CAM_W, fov: 52, focusAt: [0, 0.85, 3.2], aperture: 0.11,
    cast: [{ who: "musang", pos: (u) => [0.35 - u * 2.4, 0, 3.55], pose: P({ walk: 1, dir: -1 }) }] },
  // 9 sa umaga hinahanap ng magsasaka ang dumi — searching walk, basket in hand
  9: { set: "forest", exposure: 0.98, cam: CAM_W, fov: 52, focusAt: [0, 1.0, 3.4], aperture: 0.11,
    cast: [{ who: "farmer", pos: (u) => [1.55 - u * 1.9, 0, 3.5 - u * 0.3], pose: P({ walk: 1, armL: "down", armR: "pick", eyes: "dot", mouth: "flat", look: -0.5, prop: "basket", propHand: "L" }) },
           { who: "farmer2", pos: (u) => [-2.2 + u * 1.4, 0, 5.2], pose: P({ walk: 1, armL: "down", armR: "pick", eyes: "dot", mouth: "flat", prop: "basket", propHand: "L" }) }] },
  // 10 kinukuha ang mga buto — picking beans from the pile into basket
  10: { set: "forest", exposure: 0.98, cam: CAM_C, fov: 50, focusAt: [-0.2, 0.85, 3.1], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.65, 0, 3.15], pose: P({ armL: "hold", armR: "pick", eyes: "dot", mouth: "flat", look: -0.7, prop: "basket", propHand: "L" }) }] },
  // 11 hinuhugasan nang paulit-ulit — scrubbing beans in palanggana
  11: { set: "wash", exposure: 0.96, cam: CAM_YC, fov: 50, focusAt: [0, 0.9, 3.25], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.8, 0, 3.4], pose: P({ armL: "scrub", armR: "scrub", eyes: "dot", mouth: "flat", look: 0 }) }] },
  // 12 binibilad sa araw — spreading beans on bilao under sun
  12: { set: "bilad", exposure: 0.94, cam: CAM_YC, fov: 50, focusAt: [0.1, 0.85, 3.45], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.85, 0, 3.5], pose: P({ armL: "stir", armR: "stir", eyes: "dot", mouth: "smile", look: -0.6 }) }] },
  // 13 at saka iniihaw — stirring kawali over fire with sandok
  13: { set: "roast", exposure: 0.97, cam: CAM_YC, fov: 50, focusAt: [0, 0.9, 3.35], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.82, 0, 3.55], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: -0.6, prop: "sandok", propHand: "R" }) }] },
  // 14 bakit ginagawa... iba raw ang lasa — drinking, pleased
  14: { set: "cafe", exposure: 1.13, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.4], aperture: 0.11,
    cast: [{ who: "rich", pos: [0.6, 0, 3.55], pose: P({ armL: "down", armR: "drink", eyes: "happy", mouth: "smile", prop: "coffeecup", propHand: "R" }) },
           { who: "viewer", pos: [-0.85, 0, 3.6], pose: P({ armL: "shrug", armR: "shrug", eyes: "wide", mouth: "o", look: 0.7 }) }] },
  // 15 mas malambot, di mapait, amoy caramel — eyes closed savoring steam
  15: { set: "cafe", exposure: 1.14, cam: CAM_C, fov: 50, focusAt: [0.3, 1.1, 3.5], aperture: 0.11,
    cast: [{ who: "sosyal", pos: [0.35, 0, 3.55], pose: P({ armL: "drink", armR: "hold", eyes: "closed", mouth: "smile", prop: "coffeecup", propHand: "L" }) }] },
  // 16 habang nasa tiyan ng musang ang buto, nababago ng asido — eating close
  16: { set: "coffeenight", ...NIGHT, cam: CAM_C, fov: 50, focusAt: [-0.4, 0.85, 3.25], aperture: 0.11,
    cast: [{ who: "musang", pos: [-0.15, 0, 3.3], pose: P({ eat: true, dir: 1 }) }] },
  // 17 ang presyo: libo-libong piso kada kilo — seller fans cash at stall
  17: { set: "market", exposure: 0.96, cam: CAM_YC, fov: 50, focusAt: [0.4, 1.1, 3.6], aperture: 0.11,
    cast: [{ who: "seller", pos: [0.8, 0, 3.05], pose: P({ armL: "point", armR: "hold", eyes: "happy", mouth: "grin", look: -0.4, prop: "cash", propHand: "R" }) }] },
  // 18 isang tasa mas mahal pa sa isang araw na pagkain — rich cup vs ordinary sandwich
  18: { set: "cafe", exposure: 1.13, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.5], aperture: 0.11,
    cast: [{ who: "rich", pos: [0.85, 0, 3.55], pose: P({ armL: "hips", armR: "drink", eyes: "happy", mouth: "smile", prop: "coffeecup", propHand: "R" }) },
           { who: "viewer", pos: [-0.9, 0, 3.6], pose: P({ armL: "hold", armR: "down", eyes: "sad", mouth: "frown", look: 0.7, prop: "sandwich", propHand: "L" }) }] },
  // 19 ikinukulong ang musang sa maliit na hawla — sad musang behind bars, feeder outside
  19: { set: "cage", exposure: 0.95, cam: CAM_Y, fov: 52, focusAt: [-0.3, 0.95, 3.3], aperture: 0.11,
    cast: [{ who: "musang", pos: [-0.55, 0.05, 3.35], pose: P({ sad: true, dir: 1 }) },
           { who: "seller", pos: [0.78, 0, 2.3], pose: P({ armL: "down", armR: "reach", eyes: "dot", mouth: "flat", look: 0.8 }) }] },
  // 20 pinapakain lang ng bunga araw-araw, walang gubat — feeding cherries through bars
  20: { set: "cage", exposure: 0.95, cam: CAM_YC, fov: 50, focusAt: [-0.4, 0.9, 3.3], aperture: 0.11,
    cast: [{ who: "musang", pos: [-0.45, 0.05, 3.3], pose: P({ sad: true, eat: true, dir: 1 }) },
           { who: "seller", pos: [-0.4, 0, 2.25], pose: P({ armL: "hold", armR: "feed", eyes: "dot", mouth: "flat", look: 0.8, prop: "cherries", propHand: "R" }) }] },
  // 21 kung iinom ka, tanungin mo kung saan galing — viewer with cup, questioning
  21: { set: "cafe", exposure: 1.13, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.5], aperture: 0.11,
    cast: [{ who: "viewer", pos: [0.7, 0, 3.55], pose: P({ armL: "shrug", armR: "hold", eyes: "wide", mouth: "o", look: -0.5, prop: "coffeecup", propHand: "R" }) },
           { who: "seller", pos: [-0.85, 0, 3.6], pose: P({ armL: "down", armR: "point", eyes: "dot", mouth: "smile", look: 0.7 }) }] },
  // 22 musang na malayang gumagala sa gubat — free walk in daylight plantation
  22: { set: "coffeeday", exposure: 0.94, cam: CAM_W, fov: 52, focusAt: [0, 0.85, 3.2], aperture: 0.11,
    cast: [{ who: "musang", pos: (u) => [1.55 - u * 3.1, 0, 3.15], pose: P({ walk: 1, dir: -1 }) }] },
  // 23 o musang na nakakulong habang buhay — cage close, sad
  23: { set: "cage", exposure: 0.93, cam: [[-0.2, 1.45, -0.9], [-0.1, 1.38, -0.2], [-0.5, 0.8, 3.3], [-0.5, 0.8, 3.3]], fov: 50, focusAt: [-0.5, 0.8, 3.3], aperture: 0.11,
    cast: [{ who: "musang", pos: [-0.5, 0.05, 3.35], pose: P({ sad: true, dir: -1 }) }] },
  // 24 Mt. Matutum ipinagbabawal ang pagkulong — farmer guards, musang free
  24: { set: "mt", exposure: 0.94, cam: CAM_W, fov: 52, focusAt: [0, 1.0, 3.4], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.9, 0, 3.35], pose: P({ armL: "cross", armR: "cross", eyes: "dot", mouth: "flat", look: -0.4 }) },
           { who: "musang", pos: (u) => [-0.15 - u * 1.3, 0, 3.6], pose: P({ walk: 1, dir: -1 }) }] },
  // 25 kinukuha lang ang duming naiwan sa gubat — picking pile, basket
  25: { set: "forest", exposure: 0.98, cam: CAM_W, fov: 52, focusAt: [0, 0.95, 3.3], aperture: 0.11,
    cast: [{ who: "farmer2", pos: [0.7, 0, 3.2], pose: P({ armL: "hold", armR: "pick", eyes: "dot", mouth: "smile", look: -0.7, prop: "basket", propHand: "L" }) }] },
  // 26 mas kaunti, pero walang nagdurusa — small basket, happy musang beside
  26: { set: "mt", exposure: 0.95, cam: CAM_C, fov: 50, focusAt: [0.2, 0.95, 3.4], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.6, 0, 3.3], pose: P({ armL: "hold", armR: "down", eyes: "happy", mouth: "smile", look: -0.6, prop: "basket", propHand: "L" }) },
           { who: "musang", pos: [-0.72, 0, 3.5], pose: P({ eat: true, dir: 1 }) }] },
  // 27 hinuhugasan, binibilad, iniihaw sa mataas na init — roasting, big flame
  27: { set: "roast", exposure: 0.97, cam: CAM_Y, fov: 52, focusAt: [0.2, 0.95, 3.4], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.85, 0, 3.6], pose: P({ armL: "down", armR: "stir", eyes: "dot", mouth: "smile", look: -0.6, prop: "sandok", propHand: "R" }) },
           { who: "farmer2", pos: [-1.18, 0, 3.7], pose: P({ armL: "hold", armR: "down", eyes: "dot", mouth: "flat", look: 0.5, prop: "beansack", propHand: "L" }) }] },
  // 28 kape pa rin, hindi dumi... nandidiri pa rin — sip then disgust
  28: { set: "cafe", exposure: 1.13, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.5], aperture: 0.11,
    cast: [{ who: "viewer", pos: [0.65, 0, 3.55], pose: (t, u) => ({ t, armL: u > 0.55 ? "up" : "down", armR: u < 0.55 ? "drink" : "reach", eyes: u < 0.55 ? "happy" : "wide", mouth: u < 0.55 ? "smile" : "wavy", prop: "coffeecup", propHand: "R" }) },
           { who: "sosyal", pos: [-0.85, 0, 3.6], pose: P({ armL: "drink", armR: "down", eyes: "happy", mouth: "grin", prop: "coffeecup", propHand: "L" }) }] },
  // 29 ayaw humawak ng dumi ng hayop — recoiling from pile, hands up
  29: { set: "forest", exposure: 0.98, cam: CAM_C, fov: 50, focusAt: [-0.1, 0.95, 3.15], aperture: 0.11,
    cast: [{ who: "viewer", pos: (u) => [0.05 + u * 0.4, 0, 3.15], pose: P({ armL: "up", armR: "up", eyes: "wide", mouth: "wavy", look: -0.8 }) }] },
  // 30 pag mahal ang presyo, biglang sosyal — proud rich pair drinking
  30: { set: "cafe", exposure: 1.14, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.5], aperture: 0.11,
    cast: [{ who: "rich", pos: [0.8, 0, 3.55], pose: P({ armL: "hips", armR: "drink", eyes: "happy", mouth: "grin", prop: "coffeecup", propHand: "R" }) },
           { who: "sosyal", pos: [-0.8, 0, 3.6], pose: P({ armL: "drink", armR: "hips", eyes: "happy", mouth: "grin", prop: "coffeecup", propHand: "L" }) }] },
  // 31 nagsimula bilang dumi... pinulot ng magsasaka sa umaga — walk in, pick, carry out
  31: { set: "forest", exposure: 0.99, cam: CAM_W, fov: 52, focusAt: [0, 0.95, 3.3], aperture: 0.11,
    cast: [{ who: "farmer", pos: (u) => u < 0.35 ? [2.1 - u * 4.0, 0, 3.4] : u < 0.75 ? [0.7, 0, 3.2] : [0.7 - (u - 0.75) * 5.2, 0, 3.2],
      pose: (t, u) => ({ t, walk: u < 0.35 || u >= 0.75 ? 1 : 0, armL: "hold", armR: u >= 0.35 && u < 0.75 ? "pick" : "down", eyes: "dot", mouth: "smile", look: -0.5, prop: "basket", propHand: "L" }) }] },
  // 32 dito sa Pilipinas ginagawa hanggang ngayon — farmer + musang in plantation
  32: { set: "coffeeday", exposure: 0.94, cam: CAM_W, fov: 52, focusAt: [0, 1.0, 3.4], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.78, 0, 3.35], pose: P({ armL: "hold", armR: "point", eyes: "happy", mouth: "smile", look: -0.4, prop: "beansack", propHand: "L" }) },
           { who: "musang", pos: [-0.78, 0, 3.55], pose: P({ eat: true, dir: 1 }) }] },
  // 33 may mag-alok ng isang tasa... iinumin mo ba — offered cup, viewer decides
  33: { set: "cafe", exposure: 1.13, cam: CAM_CAFE, fov: 52, focusAt: [0, 1.1, 3.5], aperture: 0.11,
    cast: [{ who: "seller", pos: [0.9, 0, 3.55], pose: P({ armL: "down", armR: "feed", eyes: "happy", mouth: "smile", look: -0.7, prop: "coffeecup", propHand: "R" }) },
           { who: "viewer", pos: [-0.85, 0, 3.6], pose: (t, u) => ({ t, armL: "shrug", armR: "shrug", eyes: u > 0.6 ? "wide" : "dot", mouth: u > 0.6 ? "o" : "flat", look: 0.7 }) }] },
  // 34 Totoo ba ito? — farmer points at camera, musang beside
  34: { set: "coffeeday", exposure: 0.95, cam: CAM_C, fov: 50, focusAt: [0.2, 1.0, 3.3], aperture: 0.11,
    cast: [{ who: "farmer", pos: [0.5, 0, 3.25], pose: (t, u) => ({ t, armL: "down", armR: u > 0.45 ? "wave" : "point", eyes: "dot", mouth: "smile", look: 0 }) },
           { who: "musang", pos: [-0.6, 0, 3.45], pose: P({ dir: 1 }) }] },
};
window.EP = {
  sets: ["coffeenight", "coffeeday", "forest", "wash", "bilad", "roast", "cafe", "cage", "market", "mt"],
  cast: CAST4,
  shots: SHOTS4,
  style: { captions: false, sat: 1.05, bloom: 0.34, vig: 0.4, grain: 0, trans: "dissolve", transFrames: 6 },
};
