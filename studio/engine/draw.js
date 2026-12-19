// 2D cartoon people drawn in code (the measured style: round white head ~1/3 of the height, small hat,
// dot eyes + thick brows, bean-shaped coat, thin black stick limbs, round white hands, ink outline everywhere).
// Drawn fresh every frame, so walking, blinking, talking and props are just numbers.
const INK = "#161212";
const LW = 9;
const darker = (hex, k) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
};
function hand(g, x, y, r = 15) {
    g.fillStyle = "#fbfaf6";
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
}
function limb(g, pts, w = LW) {
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3)
        g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else
        for (const p of pts.slice(1))
            g.lineTo(p[0], p[1]);
    g.stroke();
}
function drawProp(g, p, x, y, t, side = 1) {
    if (p === "newspaper")
        x += side < 0 ? 0 : -124;
    g.lineWidth = 6;
    g.strokeStyle = INK;
    if (p === "newspaper") {
        g.save();
        g.translate(x + 62, y - 10);
        g.rotate(-0.08);
        g.fillStyle = "#efe8d6";
        g.fillRect(-70, -95, 140, 170);
        g.strokeRect(-70, -95, 140, 170);
        g.fillStyle = INK;
        g.font = "900 22px Georgia";
        g.textAlign = "center";
        g.fillText("THE GLOBE", 0, -62);
        g.fillRect(-55, -50, 110, 4);
        for (let i = 0; i < 7; i++) {
            g.fillStyle = "rgba(20,20,20,0.55)";
            g.fillRect(-55, -36 + i * 14, i % 3 === 2 ? 70 : 110, 6);
        }
        g.restore();
    }
    else if (p === "mug") {
        g.fillStyle = "#d9c89a";
        g.beginPath();
        g.roundRect(x - 22, y - 50, 44, 58, 6);
        g.fill();
        g.stroke();
        g.fillStyle = "#fff8e6";
        g.beginPath();
        g.ellipse(x, y - 52, 26, 12, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.arc(x + 26, y - 22, 14, -1.2, 1.2);
        g.stroke();
    }
    else if (p === "teacup") {
        g.fillStyle = "#f4f1ea";
        g.beginPath();
        g.moveTo(x - 26, y - 34);
        g.quadraticCurveTo(x - 24, y + 4, x, y + 4);
        g.quadraticCurveTo(x + 24, y + 4, x + 26, y - 34);
        g.closePath();
        g.fill();
        g.stroke();
        g.beginPath();
        g.ellipse(x, y + 8, 36, 8, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        for (let i = 0; i < 2; i++) { // steam
            g.strokeStyle = "rgba(255,255,255,0.7)";
            g.lineWidth = 5;
            g.beginPath();
            const sx = x - 8 + i * 16;
            g.moveTo(sx, y - 44);
            g.bezierCurveTo(sx - 12, y - 64 - Math.sin(t * 3 + i) * 6, sx + 12, y - 80, sx, y - 100);
            g.stroke();
        }
    }
    else if (p === "sandwich") {
        g.fillStyle = "#e9c27a";
        g.beginPath();
        g.moveTo(x - 40, y + 10);
        g.lineTo(x + 40, y + 10);
        g.lineTo(x, y - 40);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = "#7cb24a";
        g.fillRect(x - 30, y - 2, 60, 7);
        g.fillStyle = "#d65a4a";
        g.fillRect(x - 24, y + 4, 48, 5);
    }
    else if (p === "coin") {
        g.fillStyle = "#f2c64b";
        g.beginPath();
        g.arc(x, y - 12, 18, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (p === "cane") {
        limb(g, [[x, y], [x + 6, y + 260]], 10);
    }
    else if (p === "whip") {
        limb(g, [[x, y], [x + 30, y - 160]], 6);
        limb(g, [[x + 30, y - 160], [x + 100 + Math.sin(t * 4) * 20, y - 200], [x + 150, y - 140]], 3);
    }
    else if (p === "bulb") { // glowing light bulb (ep2)
        const gl = g.createRadialGradient(x, y - 50, 4, x, y - 50, 70);
        gl.addColorStop(0, "rgba(255,230,140,0.9)");
        gl.addColorStop(1, "rgba(255,200,80,0)");
        g.fillStyle = gl;
        g.beginPath();
        g.arc(x, y - 50, 70, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff3b8";
        g.beginPath();
        g.arc(x, y - 52, 30, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = "#9a9aa4";
        g.fillRect(x - 14, y - 26, 28, 22);
        g.strokeRect(x - 14, y - 26, 28, 22);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x - 8, y - 40);
        g.lineTo(x - 3, y - 58);
        g.lineTo(x + 3, y - 46);
        g.lineTo(x + 8, y - 60);
        g.stroke();
    }
    else if (p === "brush") { // paint brush, wet with grey-brown paint
        limb(g, [[x, y + 20], [x + 20 * side, y - 120]], 12);
        g.fillStyle = "#d9c9a8";
        g.lineWidth = 5;
        g.beginPath();
        g.roundRect(x + 20 * side - 16, y - 170, 32, 54, 6);
        g.fill();
        g.stroke();
        g.fillStyle = "#6a6458";
        g.beginPath();
        g.roundRect(x + 20 * side - 16, y - 186, 32, 26, [12, 12, 2, 2]);
        g.fill();
        g.stroke();
    }
    else if (p === "hammer") {
        const a = Math.sin(t * 9) * 0.5;
        g.save();
        g.translate(x, y);
        g.rotate(a * side);
        limb(g, [[0, 20], [0, -120]], 12);
        g.fillStyle = "#5a5a66";
        g.lineWidth = 6;
        g.beginPath();
        g.roundRect(-40, -150, 80, 34, 6);
        g.fill();
        g.stroke();
        g.restore();
    }
    else if (p === "flag") { // French tricolour on a stick
        limb(g, [[x, y + 30], [x, y - 230]], 8);
        const w = Math.sin(t * 6) * 8;
        const cols = ["#2a4a9a", "#f4f1ea", "#c8322c"];
        cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + i * 46, y - 230 + w * i * 0.3); g.lineTo(x + (i + 1) * 46, y - 230 + w * (i + 1) * 0.3); g.lineTo(x + (i + 1) * 46, y - 130 + w * (i + 1) * 0.3); g.lineTo(x + i * 46, y - 130 + w * i * 0.3); g.closePath(); g.fill(); });
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(x, y - 230);
        g.lineTo(x + 138, y - 230 + w * 0.9);
        g.lineTo(x + 138, y - 130 + w * 0.9);
        g.lineTo(x, y - 130);
        g.stroke();
    }
    else if (p === "phone") { // 2010s smartphone held to the ear
        g.fillStyle = "#1e1e24";
        g.beginPath();
        g.roundRect(x - 16, y - 60, 32, 62, 6);
        g.fill();
        g.stroke();
        g.fillStyle = "#6ac8ff";
        g.fillRect(x - 11, y - 54, 22, 44);
    }
    else if (p === "magnifier") {
        limb(g, [[x, y + 10], [x + 30 * side, y - 50]], 12);
        g.fillStyle = "rgba(200,230,255,0.55)";
        g.lineWidth = 10;
        g.beginPath();
        g.arc(x + 48 * side, y - 82, 38, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = "rgba(255,255,255,0.8)";
        g.beginPath();
        g.arc(x + 38 * side, y - 94, 9, 0, Math.PI * 2);
        g.fill();
    }
    else if (p === "sack") { // loot sack
        g.fillStyle = "#b8a27a";
        g.beginPath();
        g.moveTo(x - 10, y);
        g.quadraticCurveTo(x - 80, y + 40, x - 60, y + 130);
        g.quadraticCurveTo(x + 10, y + 165, x + 80, y + 130);
        g.quadraticCurveTo(x + 90, y + 40, x + 10, y);
        g.closePath();
        g.fill();
        g.lineWidth = 7;
        g.stroke();
        g.fillStyle = "#f2a900";
        g.font = "900 70px Arial";
        g.textAlign = "center";
        g.fillText("₿", x + 6, y + 120);
    }
    else if (p === "popcorn") { // striped popcorn bag
        g.fillStyle = "#f4f1ea";
        g.beginPath();
        g.moveTo(x - 34, y - 70);
        g.lineTo(x + 34, y - 70);
        g.lineTo(x + 24, y + 14);
        g.lineTo(x - 24, y + 14);
        g.closePath();
        g.fill();
        g.lineWidth = 6;
        g.stroke();
        g.fillStyle = "#d8322c";
        for (const k of [-20, 0, 20]) {
            g.beginPath();
            g.moveTo(x + k - 5, y - 70);
            g.lineTo(x + k + 5, y - 70);
            g.lineTo(x + k * 0.7 + 4, y + 14);
            g.lineTo(x + k * 0.7 - 4, y + 14);
            g.closePath();
            g.fill();
        }
        g.fillStyle = "#fff6d0";
        for (let i = 0; i < 7; i++) {
            g.beginPath();
            g.arc(x - 28 + i * 9, y - 76 - (i % 2) * 10, 12, 0, Math.PI * 2);
            g.fill();
            g.lineWidth = 3;
            g.stroke();
        }
    }
    else if (p === "flashlight") {
        g.fillStyle = "#2a2a30";
        g.beginPath();
        g.roundRect(x - 10, y - 60, 20, 70, 4);
        g.fill();
        g.stroke();
        const gl = g.createLinearGradient(x, y - 60, x, y - 260);
        gl.addColorStop(0, "rgba(255,250,210,0.7)");
        gl.addColorStop(1, "rgba(255,250,210,0)");
        g.fillStyle = gl;
        g.beginPath();
        g.moveTo(x - 10, y - 60);
        g.lineTo(x - 60, y - 260);
        g.lineTo(x + 60, y - 260);
        g.lineTo(x + 10, y - 60);
        g.closePath();
        g.fill();
    }
    else if (p === "medbag") { // small pharmacy bag with cross, held by handle at hand
        g.strokeStyle = INK; g.lineWidth = 6;
        g.beginPath(); g.arc(x, y + 6, 26, Math.PI, 0); g.stroke();
        g.fillStyle = "#f4f6f2";
        g.beginPath(); g.roundRect(x - 44, y + 4, 88, 96, 8); g.fill(); g.stroke();
        g.fillStyle = "#2e9e6b";
        g.fillRect(x - 9, y + 28, 18, 48); g.fillRect(x - 24, y + 43, 48, 18);
    }
    else if (p === "chatphone") { // smartphone in hand, chat screen facing camera
        g.save(); g.translate(x, y); g.rotate(-0.08 * side);
        g.fillStyle = "#1e1e24";
        g.beginPath(); g.roundRect(-30, -78, 60, 104, 10); g.fill(); g.stroke();
        g.fillStyle = "#e8f2fa"; g.fillRect(-23, -68, 46, 80);
        g.fillStyle = "#bcd8f0"; g.beginPath(); g.roundRect(-18, -60, 30, 16, 7); g.fill();
        g.fillStyle = "#7ac74f"; g.beginPath(); g.roundRect(-6, -36, 26, 16, 7); g.fill();
        g.fillStyle = "#bcd8f0"; g.beginPath(); g.roundRect(-18, -12, 34, 16, 7); g.fill();
        g.restore();
    }
    else if (p === "bolo") { // farmer bolo held down at hand
        g.fillStyle = "#6a4a2a"; g.beginPath(); g.roundRect(x - 9, y - 6, 18, 52, 6); g.fill(); g.stroke();
        g.fillStyle = "#c8ccd4"; g.beginPath();
        g.moveTo(x - 11, y + 44); g.lineTo(x + 13, y + 44); g.quadraticCurveTo(x + 22, y + 120, x + 2, y + 158);
        g.quadraticCurveTo(x - 14, y + 110, x - 11, y + 44); g.closePath(); g.fill(); g.stroke();
    }
    else if (p === "basket") { // woven basket (bayong) hanging from hand
        g.strokeStyle = INK; g.lineWidth = 6;
        g.beginPath(); g.arc(x, y + 8, 34, Math.PI, 0); g.stroke();
        g.fillStyle = "#c8a45e"; g.beginPath();
        g.moveTo(x - 52, y + 6); g.lineTo(x + 52, y + 6); g.lineTo(x + 40, y + 92); g.lineTo(x - 40, y + 92); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "rgba(90,60,20,0.5)"; g.lineWidth = 4;
        for (const yy of [28, 50, 72]) { g.beginPath(); g.moveTo(x - 50 + (yy-6)*0.14, y + yy); g.lineTo(x + 50 - (yy-6)*0.14, y + yy); g.stroke(); }
        g.strokeStyle = INK;
    }
    else if (p === "bowl") { // small bowl (tawas / water) at hand
        g.fillStyle = "#e8e2d2"; g.beginPath();
        g.moveTo(x - 46, y - 8); g.quadraticCurveTo(x, y + 52, x + 46, y - 8); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#9fc4d8"; g.beginPath(); g.ellipse(x, y - 8, 46, 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    else if (p === "plate") {
        g.fillStyle = "#f4f1ea";
        g.beginPath();
        g.ellipse(x, y - 4, 48, 14, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = "#c98b4a";
        g.beginPath();
        g.ellipse(x - 8, y - 14, 22, 10, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (p === "coffeecup") { // cup of coffee with steam (ep4)
        g.fillStyle = "#f4f1ea"; g.beginPath();
        g.moveTo(x - 34, y - 40); g.quadraticCurveTo(x - 30, y + 8, x, y + 8);
        g.quadraticCurveTo(x + 30, y + 8, x + 34, y - 40); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#4a2c18"; g.beginPath(); g.ellipse(x, y - 40, 34, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.beginPath(); g.arc(x + 40, y - 18, 15, -1.2, 1.2); g.stroke();
        g.fillStyle = "#f4f1ea"; g.beginPath(); g.ellipse(x, y + 14, 46, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        for (let i = 0; i < 2; i++) { g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 5; g.beginPath();
            const sx = x - 10 + i * 20; g.moveTo(sx, y - 54);
            g.bezierCurveTo(sx - 12, y - 74 - Math.sin(t * 3 + i) * 6, sx + 12, y - 90, sx, y - 110); g.stroke(); }
        g.strokeStyle = INK;
    }
    else if (p === "cash") { // fan of peso bills (ep4 price)
        for (let i = -1; i <= 1; i++) { g.save(); g.translate(x, y + 10); g.rotate(i * 0.32);
            g.fillStyle = i === 0 ? "#7ab648" : "#5d9440"; g.beginPath(); g.roundRect(-34, -104, 68, 104, 5); g.fill(); g.stroke();
            g.fillStyle = "#eaf4dc"; g.beginPath(); g.ellipse(0, -52, 19, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke();
            g.fillStyle = "#2e5a22"; g.font = "900 30px Arial"; g.textAlign = "center"; g.fillText("\u20B1", 0, -42); g.restore(); }
    }
    else if (p === "cherries") { // branch of ripe coffee cherries (ep4)
        limb(g, [[x, y + 16], [x + 26 * side, y - 78]], 8);
        g.fillStyle = "#3f7a44";
        for (const [lx, ly, r] of [[6, -66, 30], [40, -88, 26]]) { g.beginPath(); g.ellipse(x + lx * side, y + ly, r, r * 0.45, -0.5 * side, 0, Math.PI * 2); g.fill(); g.stroke(); }
        for (const [cx2, cy2] of [[-16, -34], [14, -46], [38, -30], [2, -12], [30, -62]]) {
            g.fillStyle = "#c92a2a"; g.beginPath(); g.arc(x + cx2 * side, y + cy2, 17, 0, Math.PI * 2); g.fill(); g.stroke();
            g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.arc(x + cx2 * side - 6, y + cy2 - 6, 5, 0, Math.PI * 2); g.fill(); }
    }
    else if (p === "sandok") { // long wooden ladle for roasting (ep4)
        limb(g, [[x, y], [x - 88 * side, y + 118]], 13);
        g.fillStyle = "#a87f52"; g.beginPath(); g.ellipse(x - 104 * side, y + 132, 34, 20, -0.6 * side, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#5a3a22"; g.beginPath(); g.ellipse(x - 104 * side, y + 128, 24, 12, -0.6 * side, 0, Math.PI * 2); g.fill();
    }
    else if (p === "egg") { // nilagang itlog, hawak sa kamay (ep5)
        g.fillStyle = "#f2e3c2"; g.beginPath();
        g.ellipse(x, y - 34, 34, 44, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = "rgba(106,81,56,0.8)"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x - 30, y - 40); g.lineTo(x - 10, y - 30); g.lineTo(x + 8, y - 44); g.lineTo(x + 28, y - 32); g.stroke();
        g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.ellipse(x - 12, y - 56, 9, 14, -0.4, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK;
    }
    else if (p === "eggbag") { // supot ng itlog (ep5 maramihan)
        g.fillStyle = "#e8dcc0"; g.beginPath();
        g.moveTo(x - 46, y - 26); g.quadraticCurveTo(x - 62, y + 60, x - 36, y + 104);
        g.quadraticCurveTo(x, y + 122, x + 36, y + 104); g.quadraticCurveTo(x + 62, y + 60, x + 46, y - 26);
        g.closePath(); g.fill(); g.stroke();
        for (const [ex2, ey2] of [[-26, -34], [2, -44], [28, -32], [-12, -20], [16, -18]]) {
            g.fillStyle = "#f2e3c2"; g.beginPath(); g.ellipse(x + ex2, y + ey2, 17, 22, 0.3, 0, Math.PI * 2); g.fill(); g.stroke(); }
    }
    else if (p === "beansack") { // small sack of coffee beans (ep4)
        g.fillStyle = "#b8a27a"; g.beginPath();
        g.moveTo(x - 40, y - 30); g.quadraticCurveTo(x - 62, y + 50, x - 38, y + 96);
        g.quadraticCurveTo(x, y + 112, x + 38, y + 96); g.quadraticCurveTo(x + 62, y + 50, x + 40, y - 30);
        g.closePath(); g.fill(); g.stroke();
        g.fillStyle = "#6e4a2a";
        for (const [bx2, by2] of [[-24, -34], [0, -42], [24, -34], [-12, -24], [12, -24]]) {
            g.beginPath(); g.ellipse(x + bx2, y + by2, 14, 10, 0.5, 0, Math.PI * 2); g.fill(); g.stroke(); }
    }
}

// ---- musang / alamid (Asian palm civet, ep4): side profile, long ringed tail,
// pointed snout, dark face mask, round ears, spots. Pose: walk, eat, sniff, sad, dir (-1 flips).
function drawMusang(g, s, p) {
    g.clearRect(0, 0, 768, 1024);
    const dir = p.dir ?? 1, walk = p.walk ?? 0, t = p.t ?? 0;
    const ph = t * 8.5;
    const bob = walk ? Math.abs(Math.sin(ph)) * 9 : Math.sin(t * 2.2) * 3;
    const sad = !!p.sad;
    g.save();
    g.translate(384, 0); g.scale(dir * (s.height ?? 1), s.height ?? 1); g.translate(-384, 0);
    const fur = s.fur ?? "#8a7358", dark = "#4a3826", cream = "#e8dcc4";
    g.lineJoin = "round"; g.lineCap = "round";
    // tail: long, curving up behind, with dark rings (low + droopy when sad)
    const tailPts = sad
        ? [[168, 742], [96, 770], [58, 852], [78, 936]]
        : [[168, 726], [84, 664 + Math.sin(t * 2.4) * 10], [52, 540], [96, 428 + Math.sin(t * 2.4 + 1) * 12]];
    // tail with many alternating rings + pale tip
    const tailCurve = (u) => {
        const seg = Math.min(tailPts.length - 2, Math.floor(u * (tailPts.length - 1))), v = u * (tailPts.length - 1) - seg;
        const [x0, y0] = tailPts[seg], [x1, y1] = tailPts[seg + 1];
        const cxp = (x0 + x1) / 2 - 18, cyp = (y0 + y1) / 2;
        return [(1 - v) * (1 - v) * x0 + 2 * (1 - v) * v * cxp + v * v * x1, (1 - v) * (1 - v) * y0 + 2 * (1 - v) * v * cyp + v * v * y1];
    };
    for (let i = 0; i < 14; i++) {
        const [ax, ay] = tailCurve(i / 14), [bx, by2] = tailCurve((i + 1) / 14);
        g.strokeStyle = i === 13 ? cream : i % 2 ? dark : fur; g.lineWidth = 56 - i * 2.6;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by2); g.stroke();
    }
    g.strokeStyle = "rgba(255,244,220,0.35)"; g.lineWidth = 10;
    g.beginPath(); const [tx0, ty0] = tailCurve(0.08); g.moveTo(tx0 - 8, ty0 - 14);
    for (let i = 2; i <= 12; i++) { const [px, py] = tailCurve(i / 14); g.lineTo(px - 8, py - 14); } g.stroke();
    g.strokeStyle = INK; g.lineWidth = 5;
    // legs (far pair darker, near pair fur) with walk swing
    const legX = [252, 330, 468, 542];
    legX.forEach((lx, i) => {
        const far = i % 2 === 0;
        const sw = walk ? Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 44 : 0;
        const lift = walk ? Math.max(0, Math.cos(ph + (i === 0 || i === 3 ? 0 : Math.PI))) * 20 : 0;
        const fx = lx + sw, fy = 986 - lift;
        limb(g, [[lx, 800 - bob], [(lx + fx) / 2 + sw * 0.2, 900], [fx, fy]], 34);
        g.fillStyle = far ? dark : fur;
        g.beginPath(); g.ellipse(fx + 14, fy + 4, 30, 14, 0, 0, Math.PI * 2); g.fill();
        g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
        g.lineWidth = 4; // toe lines
        for (const to of [-8, 4, 16]) { g.beginPath(); g.moveTo(fx + 14 + to, fy - 4); g.lineTo(fx + 18 + to, fy + 8); g.stroke(); }
    });
    // body
    const by = 742 - bob;
    const furGrad = g.createLinearGradient(0, by - 120, 0, by + 120);
    furGrad.addColorStop(0, "#a68a68"); furGrad.addColorStop(0.45, fur); furGrad.addColorStop(1, "#6e5840");
    g.fillStyle = furGrad; g.lineWidth = 9; g.strokeStyle = INK;
    g.beginPath(); g.ellipse(382, by, 238, 112, -0.04, 0, Math.PI * 2); g.fill(); g.stroke();
    // rim light along the back + fur strokes
    g.strokeStyle = "rgba(255,238,200,0.75)"; g.lineWidth = 9;
    g.beginPath(); g.ellipse(382, by - 4, 228, 104, -0.04, Math.PI * 1.12, Math.PI * 1.78); g.stroke();
    g.strokeStyle = "rgba(58,42,28,0.4)"; g.lineWidth = 4;
    for (let i = 0; i < 26; i++) {
        const fx2 = 205 + (i * 67) % 350, fy2 = by - 78 + ((i * 41) % 130);
        g.beginPath(); g.moveTo(fx2, fy2); g.quadraticCurveTo(fx2 + 16, fy2 + 7, fx2 + 34, fy2 + 3); g.stroke();
    }
    g.fillStyle = cream; // belly
    g.beginPath(); g.ellipse(396, by + 58, 178, 58, 0, 0, Math.PI); g.fill();
    g.fillStyle = "rgba(74,56,38,0.55)"; // spots / stripes on back
    for (const [sx2, sy2, r] of [[268, -58, 26], [348, -78, 30], [432, -66, 26], [308, -18, 20], [398, -26, 22], [486, -34, 20], [228, -24, 17], [382, -92, 21], [512, -62, 17], [452, 6, 16], [282, 14, 15]]) {
        g.beginPath(); g.ellipse(sx2, by + sy2, r, r * 0.62, 0.4, 0, Math.PI * 2); g.fill();
    }
    // head: bobbing down when eating / sniffing
    const eatBob = p.eat ? (Math.sin(t * 7) * 0.5 + 0.5) * 46 : 0;
    const sniffBob = p.sniff ? 66 + Math.sin(t * 5) * 14 : 0;
    const hx2 = 598 + (p.sniff ? 26 : 0), hy2 = 672 - bob + eatBob + sniffBob + (sad ? 34 : 0);
    g.fillStyle = cream; // pale chest
    g.beginPath(); g.ellipse(552, by + 34, 62, 66, 0.35, 0, Math.PI * 2); g.fill();
    // ear (droops when sad)
    g.fillStyle = fur; g.lineWidth = 8;
    g.beginPath(); g.ellipse(hx2 - 52, hy2 - 74 + (sad ? 26 : 0), 40, sad ? 26 : 42, sad ? -0.7 : -0.25, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#c89a8a";
    g.beginPath(); g.ellipse(hx2 - 52, hy2 - 70 + (sad ? 26 : 0), 20, sad ? 13 : 23, sad ? -0.7 : -0.25, 0, Math.PI * 2); g.fill();
    if (!sad) { g.strokeStyle = dark; g.lineWidth = 5; // ear tuft
        for (const a of [-0.5, -0.15, 0.2]) { g.beginPath(); g.moveTo(hx2 - 66, hy2 - 108); g.lineTo(hx2 - 66 + Math.sin(a) * 34, hy2 - 108 - Math.cos(a) * 30); g.stroke(); } }
    // skull + pointed snout
    g.fillStyle = fur; g.lineWidth = 9;
    g.beginPath(); g.ellipse(hx2, hy2, 92, 84, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(hx2 + 34, hy2 - 34);
    g.quadraticCurveTo(hx2 + 128, hy2 + 2, hx2 + 142, hy2 + 34);
    g.quadraticCurveTo(hx2 + 96, hy2 + 66, hx2 + 30, hy2 + 58);
    g.closePath(); g.fill(); g.stroke();
    // dark civet mask over eyes + snout bridge
    g.fillStyle = dark;
    g.beginPath(); g.ellipse(hx2 + 30, hy2 - 8, 62, 44, 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = cream; // pale muzzle
    g.beginPath(); g.ellipse(hx2 + 92, hy2 + 40, 46, 30, 0.15, 0, Math.PI * 2); g.fill();
    // nose + mouth (chewing when eating)
    g.fillStyle = "#241a12";
    g.beginPath(); g.ellipse(hx2 + 138, hy2 + 30, 17, 13, 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath(); g.ellipse(hx2 + 132, hy2 + 24, 6, 4, 0.3, 0, Math.PI * 2); g.fill();
    const chew = p.eat ? Math.abs(Math.sin(t * 7)) * 15 : 0;
    g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(hx2 + 128, hy2 + 52);
    g.quadraticCurveTo(hx2 + 92, hy2 + 62 + chew, hx2 + 58, hy2 + 56); g.stroke();
    if (p.eat) { // red cherries at the mouth
        for (const [cx3, cy3] of [[118, 66], [88, 80]]) {
            g.fillStyle = "#c92a2a"; g.lineWidth = 5;
            g.beginPath(); g.arc(hx2 + cx3, hy2 + cy3, 19, 0, Math.PI * 2); g.fill(); g.stroke();
            g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.arc(hx2 + cx3 - 7, hy2 + cy3 - 7, 6, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = "#3f7a44"; g.beginPath(); g.ellipse(hx2 + 104, hy2 + 44, 26, 11, -0.5, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    // eye: big + shiny at night; half / sad in cage
    const blink = (t % 3.9) < 0.12;
    if (blink || sad) {
        g.strokeStyle = INK; g.lineWidth = 7; g.beginPath();
        g.moveTo(hx2 + 6, hy2 - 16); g.quadraticCurveTo(hx2 + 30, hy2 - 6, hx2 + 54, hy2 - 16); g.stroke();
        if (sad) { g.lineWidth = 7; g.beginPath(); g.moveTo(hx2 + 2, hy2 - 52); g.lineTo(hx2 + 52, hy2 - 38); g.stroke(); }
    } else {
        g.fillStyle = "#fff"; g.lineWidth = 6; g.strokeStyle = INK;
        g.beginPath(); g.arc(hx2 + 30, hy2 - 14, 25, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#241a12"; g.beginPath(); g.arc(hx2 + 38, hy2 - 12, 13, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(hx2 + 44, hy2 - 20, 7, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(hx2 + 30, hy2 - 4, 3.5, 0, Math.PI * 2); g.fill();
    }
    // whiskers
    g.strokeStyle = "rgba(40,30,20,0.75)"; g.lineWidth = 4;
    for (const dy of [-10, -2, 8, 20, 30]) { g.beginPath(); g.moveTo(hx2 + 108, hy2 + 38 + dy * 0.4); g.quadraticCurveTo(hx2 + 168, hy2 + 30 + dy, hx2 + 214, hy2 + 20 + dy * 1.6); g.stroke(); }
    g.restore();
}
// Draws one character into a 768 x 1024 canvas (room for pointing arms); feet stand on y = 1000.
function drawToon(g, s, p) {
    if (s.species === "musang") { drawMusang(g, s, p); return; }
    g.clearRect(0, 0, 768, 1024);
    const H = 940 * (s.height ?? 1), cx = 384;
    // Body motions (Daniel 2026-12-19): walk, run (takbo), jump (talon), sit (upo),
    // stand (tayo), get up (bangon), lie down (higa). Usage: pose {run:1},
    // {jump:u}, {act:"upo"|"tayo"|"bangon"|"higa", actU:u}, {lie:1}, {sit:true}.
    const actU = Math.max(0, Math.min(1, p.actU ?? 0)), actE = actU * actU * (3 - 2 * actU);
    const lieAmt = p.lie ? 1 : p.act === "higa" ? actE : p.act === "bangon" ? 1 - actE : 0;
    const jumpU = p.jump == null ? null : Math.max(0, Math.min(1, p.jump));
    const jumpH = jumpU == null ? 0 : Math.sin(jumpU * Math.PI) * 270;
    const ground = 1000 - jumpH;
    if (lieAmt > 0.001) { // rotate whole body down onto the banig/bed, scaled to fit billboard
        g.save(); g.translate(cx + 250 * lieAmt, 965); g.rotate(-1.32 * lieAmt);
        const ls = 1 - 0.27 * lieAmt; g.scale(ls, ls); g.translate(-cx, -1000);
    }
    const W = s.wide ?? 1;
    const run = p.run ?? 0, walk = (p.walk ?? 0) || run, ph = p.t * (run ? 11.5 : 7.5) * (walk || 1);
    const bob = walk ? Math.abs(Math.sin(ph)) * (run ? 24 : 10) : Math.sin(p.t * 2.2) * 3;
    const shiverX = p.shiver ? Math.sin(p.t * 60) * 3 : 0;
    const sitAmt = p.sit ? 1 : p.act === "upo" ? actE : p.act === "tayo" ? 1 - actE : p.act === "bangon" ? Math.sin(actU * Math.PI) * 0.85 : 0;
    const sit = sitAmt > 0.5;
    const headR = H * 0.16;
    const legLen = H * (0.34 - 0.14 * sitAmt);
    const hipY = ground - legLen - bob * 0.3;
    const torsoH = H * 0.3, torsoW = H * 0.22 * W;
    const torsoTop = hipY - torsoH + 12;
    const neckY = torsoTop + 6;
    const headY = torsoTop - headR * 0.82 - bob * 0.2;
    const hx = cx + shiverX;
    // ---- legs ----
    const legSpread = torsoW * 0.22;
    for (const side of [-1, 1]) {
        const sw = walk ? Math.sin(ph + (side > 0 ? Math.PI : 0)) : 0;
        const fx = cx + side * legSpread + sw * (run ? 86 : 46), fy = ground - (walk ? Math.max(0, Math.cos(ph + (side > 0 ? Math.PI : 0))) * (run ? 46 : 18) : 0);
        if (jumpU != null && jumpH > 30) { // talon: knees tucked in the air
            const kx = cx + side * legSpread + 54, ky = hipY + 66;
            limb(g, [[cx + side * legSpread, hipY - 4], [kx, ky], [kx - 26, ky + 92]]);
            g.fillStyle = INK; g.beginPath(); g.ellipse(kx - 8, ky + 96, 24, 11, 0, 0, Math.PI * 2); g.fill();
        }
        else if (sitAmt > 0.03) { // upo/tayo: knees bend as hips lower
            const kx = cx + side * legSpread + 60 * sitAmt, ky = hipY + 6;
            const sfx = (cx + side * legSpread) * (1 - sitAmt) + (kx + 6) * sitAmt;
            limb(g, [[cx + side * legSpread, hipY - 4], [kx, ky], [sfx, ground - 6]]);
            g.fillStyle = INK;
            g.beginPath();
            g.ellipse(sfx + 22, ground - 4, 24, 11, 0, 0, Math.PI * 2);
            g.fill();
        }
        else {
            limb(g, [[cx + side * legSpread, hipY - 4], [(cx + side * legSpread + fx) / 2 + sw * 8, (hipY + fy) / 2], [fx, fy - 6]]);
            g.fillStyle = INK;
            g.beginPath();
            g.ellipse(fx + 12, fy - 6, 25, 11, 0, 0, Math.PI * 2);
            g.fill();
        }
    }
    // ---- arms (behind/around the body): shoulder points ----
    const shY = torsoTop + torsoH * 0.18;
    const arm = (side, a) => {
        const sx = hx + side * torsoW * 0.42, sy = shY;
        const swing = walk ? Math.sin(ph + (side < 0 ? 0 : Math.PI)) * (run ? 72 : 40) : Math.sin(p.t * 2.2 + side) * 4;
        let ex, ey, hx2, hy;
        const L = H * 0.27;
        switch (a) {
            case "hips":
                ex = sx + side * 62;
                ey = sy + L * 0.45;
                hx2 = sx + side * 18;
                hy = sy + L * 0.8;
                break;
            case "wave": {
                const w = Math.sin(p.t * 9) * 18;
                ex = sx + side * 84;
                ey = sy - 24;
                hx2 = sx + side * 112 + w;
                hy = sy - L * 0.85;
                break;
            }
            case "point":
                ex = sx + side * L * 0.5;
                ey = sy - 6;
                hx2 = sx + side * L * 0.95;
                hy = sy - 30;
                break;
            case "hold":
                ex = sx + side * 52;
                ey = sy + L * 0.55;
                hx2 = sx + side * 16 + side * -60;
                hy = sy + L * 0.42;
                break;
            case "up":
                ex = sx + side * 78;
                ey = sy - L * 0.45;
                hx2 = sx + side * 104;
                hy = sy - L * 0.98;
                break;
            case "cross":
                ex = sx + side * 40;
                ey = sy + L * 0.45;
                hx2 = cx - side * torsoW * 0.15;
                hy = sy + L * 0.35;
                break;
            case "shrug":
                ex = sx + side * 66;
                ey = sy + L * 0.2;
                hx2 = sx + side * 100;
                hy = sy - 10;
                break;
            case "drink":
                ex = sx + side * 60;
                ey = sy + L * 0.4;
                hx2 = hx + side * headR * 0.55;
                hy = headY + headR * 0.75;
                break;
            case "phone": // hand up to the ear (phone prop drawn at hand)
                ex = sx + side * 66;
                ey = sy + L * 0.18;
                hx2 = hx + side * headR * 0.92;
                hy = headY + headR * 0.1;
                break;
            case "reach": // hand forward/side at waist height (holding partner's arm/hand)
                ex = sx + side * 58;
                ey = sy + L * 0.42;
                hx2 = sx + side * 118;
                hy = sy + L * 0.55;
                break;
            case "warm":
                ex = sx + side * 46;
                ey = sy + L * 0.5;
                hx2 = cx + side * 18;
                hy = sy + L * 0.25;
                break;

            case "stir": { // circular stirring (roasting / washing)
                const a2 = p.t * 6 + (side < 0 ? Math.PI : 0);
                ex = sx + side * 56; ey = sy + L * 0.45;
                hx2 = cx + side * 66 + Math.cos(a2) * 34; hy = sy + L * 0.82 + Math.sin(a2) * 20; break; }
            case "scrub": // both hands scrubbing in a basin
                ex = sx + side * 48; ey = sy + L * 0.5;
                hx2 = cx + side * 52 + Math.sin(p.t * 10 + side * 2) * 26; hy = sy + L * 0.98; break;
            case "pick": // reaching down to pick up, bobbing
                ex = sx + side * 62; ey = sy + L * 0.55;
                hx2 = sx + side * 92; hy = sy + L * 1.16 + Math.sin(p.t * 3.2) * 20; break;
            case "feed": // offering food forward
                ex = sx + side * 58; ey = sy + L * 0.4;
                hx2 = sx + side * 122; hy = sy + L * 0.5 + Math.sin(p.t * 2.6) * 8; break;
            default:
                ex = sx + side * 18 + swing * 0.3;
                ey = sy + L * 0.5;
                hx2 = sx + side * 14 + swing;
                hy = sy + L;
        }
        return { sx, sy, ex, ey, hx: hx2, hy };
    };
    const aL = arm(-1, p.armL ?? "down"), aR = arm(1, p.armR ?? "down");
    const front = (a) => ["hold", "cross", "drink", "warm", "phone", "reach", "stir", "scrub", "pick", "feed"].includes(a);
    const drawArm = (A) => { limb(g, [[A.sx, A.sy], [A.ex, A.ey], [A.hx, A.hy]]); };
    if (!front(p.armL ?? "down")) {
        drawArm(aL);
        hand(g, aL.hx, aL.hy);
    }
    if (!front(p.armR ?? "down")) {
        drawArm(aR);
        hand(g, aR.hx, aR.hy);
    }
    // ---- body (bean coat) ----
    g.lineWidth = LW;
    g.strokeStyle = INK;
    const bx = hx - torsoW / 2;
    const grd = g.createLinearGradient(bx, 0, bx + torsoW, 0);
    grd.addColorStop(0, s.coat);
    grd.addColorStop(0.7, s.coat);
    grd.addColorStop(1, darker(s.coat, 0.72));
    g.fillStyle = grd;
    g.beginPath();
    g.roundRect(bx, torsoTop, torsoW, torsoH + 18, [torsoW * 0.42, torsoW * 0.42, torsoW * 0.3, torsoW * 0.3]);
    g.fill();
    g.stroke();
    if (s.vest) {
        g.fillStyle = s.vest;
        g.beginPath();
        g.moveTo(hx - torsoW * 0.2, torsoTop + 8);
        g.lineTo(hx, torsoTop + torsoH * 0.55);
        g.lineTo(hx + torsoW * 0.2, torsoTop + 8);
        g.lineTo(hx + torsoW * 0.16, torsoTop + torsoH + 10);
        g.lineTo(hx - torsoW * 0.16, torsoTop + torsoH + 10);
        g.closePath();
        g.fill();
        g.lineWidth = 5;
        g.stroke();
    }
    // lapels
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(hx - torsoW * 0.22, torsoTop + 10);
    g.lineTo(hx - 4, torsoTop + torsoH * 0.5);
    g.moveTo(hx + torsoW * 0.22, torsoTop + 10);
    g.lineTo(hx + 4, torsoTop + torsoH * 0.5);
    g.stroke();
    // buttons
    g.fillStyle = s.buttons ?? "#e9c35a";
    for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(hx + 2, torsoTop + torsoH * (0.58 + i * 0.13), 7, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = 3;
        g.stroke();
    }
    if (s.chest) {
        g.fillStyle = "#f2d24a";
        g.font = `900 ${Math.round(torsoW * 0.26)}px Arial`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineWidth = 6;
        g.strokeStyle = INK;
        g.strokeText(s.chest, hx, torsoTop + torsoH * 0.42);
        g.fillText(s.chest, hx, torsoTop + torsoH * 0.42);
        g.textBaseline = "alphabetic";
    }
    if (s.scarf) {
        g.fillStyle = s.scarf;
        g.lineWidth = 5;
        g.beginPath();
        g.ellipse(hx, neckY + 6, torsoW * 0.3, 18, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.roundRect(hx + 8, neckY + 8, 26, 70, 8);
        g.fill();
        g.stroke();
    }
    if (front(p.armL ?? "down")) {
        drawArm(aL);
    }
    if (front(p.armR ?? "down")) {
        drawArm(aR);
    }
    if (s.skirt) { // skirt over coat bottom
        g.fillStyle = s.skirt; g.lineWidth = 6; g.strokeStyle = INK;
        g.beginPath();
        g.moveTo(hx - torsoW * 0.34, hipY - torsoH * 0.32);
        g.lineTo(hx + torsoW * 0.34, hipY - torsoH * 0.32);
        g.lineTo(hx + torsoW * 0.58, hipY + H * 0.1);
        g.lineTo(hx - torsoW * 0.58, hipY + H * 0.1);
        g.closePath(); g.fill(); g.stroke();
    }
    if (s.hairLong) { // long hair falling to shoulders, behind the face
        g.fillStyle = s.hair ?? "#3a2418"; g.lineWidth = 6; g.strokeStyle = INK;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(hx + side * headR * 0.35, headY - headR * 1.02);
            g.quadraticCurveTo(hx + side * headR * 1.28, headY - headR * 0.7, hx + side * headR * 1.18, headY + headR * 0.9);
            g.quadraticCurveTo(hx + side * headR * 1.05, headY + headR * 1.55, hx + side * headR * 0.72, headY + headR * 1.5);
            g.quadraticCurveTo(hx + side * headR * 0.82, headY + headR * 0.4, hx + side * headR * 0.8, headY - headR * 0.5);
            g.closePath(); g.fill(); g.stroke();
        }
        g.beginPath(); // top cap of hair
        g.ellipse(hx, headY - headR * 0.42, headR * 1.06, headR * 0.72, 0, Math.PI * 1.02, Math.PI * 1.98);
        g.quadraticCurveTo(hx, headY - headR * 0.95, hx - headR * 1.06, headY - headR * 0.42);
        g.closePath(); g.fill(); g.stroke();
    }
    // ---- head ----
    g.fillStyle = "#fbfaf6";
    g.strokeStyle = INK;
    g.lineWidth = 10;
    g.beginPath();
    g.ellipse(hx, headY, headR * 1.04, headR, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // soft cheek shade
    const sh = g.createRadialGradient(hx - headR * 0.3, headY - headR * 0.4, headR * 0.2, hx, headY, headR * 1.05);
    sh.addColorStop(0, "rgba(255,255,255,0)");
    sh.addColorStop(1, "rgba(120,110,150,0.22)");
    g.fillStyle = sh;
    g.beginPath();
    g.ellipse(hx, headY, headR * 0.98, headR * 0.94, 0, 0, Math.PI * 2);
    g.fill();
    // hair tufts at the sides
    if (s.hair) {
        g.fillStyle = s.hair;
        g.lineWidth = 5;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(hx + side * headR * 0.98, headY - headR * 0.35);
            g.quadraticCurveTo(hx + side * headR * 1.15, headY + headR * 0.1, hx + side * headR * 0.86, headY + headR * 0.35);
            g.quadraticCurveTo(hx + side * headR * 0.7, headY - headR * 0.1, hx + side * headR * 0.98, headY - headR * 0.35);
            g.fill();
            g.stroke();
        }
    }
    if (s.whiskers) {
        g.fillStyle = "#e8e3da";
        g.lineWidth = 5;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(hx + side * headR * 0.95, headY - headR * 0.2);
            g.quadraticCurveTo(hx + side * headR * 1.25, headY + headR * 0.55, hx + side * headR * 0.45, headY + headR * 0.8);
            g.quadraticCurveTo(hx + side * headR * 0.75, headY + headR * 0.2, hx + side * headR * 0.95, headY - headR * 0.2);
            g.fill();
            g.stroke();
        }
    }
    // ---- face ----
    const blink = (p.t % 3.7) < 0.12;
    const eyes = blink ? "closed" : p.eyes ?? "dot";
    const ex = headR * 0.36, ey = headY - headR * 0.05, look = (p.look ?? 0) * 6;
    g.fillStyle = INK;
    g.strokeStyle = INK;
    for (const side of [-1, 1]) {
        const x = hx + side * ex + look;
        if (eyes === "closed") {
            g.lineWidth = 6;
            g.beginPath();
            g.moveTo(x - 13, ey);
            g.lineTo(x + 13, ey);
            g.stroke();
        }
        else if (eyes === "happy") {
            g.lineWidth = 6;
            g.beginPath();
            g.arc(x, ey + 6, 12, Math.PI * 1.1, Math.PI * 1.9);
            g.stroke();
        }
        else if (eyes === "wide") {
            g.fillStyle = "#fff";
            g.lineWidth = 5;
            g.beginPath();
            g.arc(x, ey, 20, 0, Math.PI * 2);
            g.fill();
            g.stroke();
            g.fillStyle = INK;
            g.beginPath();
            g.arc(x + look * 0.5, ey, 8, 0, Math.PI * 2);
            g.fill();
        }
        else if (eyes === "half") {
            g.beginPath();
            g.ellipse(x, ey + 3, 9, 7, 0, 0, Math.PI * 2);
            g.fill();
            g.lineWidth = 6;
            g.beginPath();
            g.moveTo(x - 15, ey - 3);
            g.lineTo(x + 15, ey - 3);
            g.stroke();
        }
        else {
            g.beginPath();
            g.ellipse(x, ey, 8.5, 11.5, 0, 0, Math.PI * 2);
            g.fill();
        }
        // brows
        g.lineWidth = 8;
        g.lineCap = "round";
        const by = ey - headR * 0.3;
        g.beginPath();
        if (eyes === "angry") {
            g.moveTo(x - side * 16, by - 6);
            g.lineTo(x + side * 14, by + 8);
        }
        else if (eyes === "sad") {
            g.moveTo(x - side * 16, by + 6);
            g.lineTo(x + side * 14, by - 6);
        }
        else if (eyes === "wide") {
            g.moveTo(x - 14, by - 10);
            g.quadraticCurveTo(x, by - 18, x + 14, by - 10);
        }
        else {
            g.moveTo(x - 14, by);
            g.lineTo(x + 14, by - 2);
        }
        g.stroke();
    }
    if (s.mask) { // burglar's eye mask
        g.fillStyle = "#16141c";
        g.beginPath();
        g.ellipse(hx + look, ey, headR * 0.82, headR * 0.24, 0, 0, Math.PI * 2);
        g.fill();
        for (const side of [-1, 1]) {
            g.fillStyle = "#fbfaf6";
            g.beginPath();
            g.ellipse(hx + side * ex + look, ey, 15, 11, 0, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = INK;
            g.beginPath();
            g.arc(hx + side * ex + look * 1.5, ey, 7, 0, Math.PI * 2);
            g.fill();
        }
    }
    // moustache
    if (s.moustache) {
        g.fillStyle = s.hair ?? "#4a2f22";
        g.lineWidth = 4;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.moveTo(hx, headY + headR * 0.28);
            g.quadraticCurveTo(hx + side * headR * 0.32, headY + headR * 0.15, hx + side * headR * 0.52, headY + headR * 0.36);
            g.quadraticCurveTo(hx + side * headR * 0.28, headY + headR * 0.45, hx, headY + headR * 0.36);
            g.fill();
            g.stroke();
        }
    }
    if (s.detail) { // ep4 beautify: soft blush + nose (opt-in, other episodes unchanged)
        g.fillStyle = "rgba(240,150,140,0.4)";
        for (const side of [-1, 1]) { g.beginPath(); g.ellipse(hx + side * headR * 0.58, headY + headR * 0.3, headR * 0.2, headR * 0.13, 0, 0, Math.PI * 2); g.fill(); }
        g.strokeStyle = "rgba(90,60,40,0.8)"; g.lineWidth = 5;
        g.beginPath(); g.moveTo(hx + 2, headY + headR * 0.12); g.quadraticCurveTo(hx + 10, headY + headR * 0.26, hx, headY + headR * 0.3); g.stroke();
    }
    // mouth
    let mouth = p.mouth ?? "smile";
    if (p.talk)
        mouth = Math.sin(p.t * 22) > 0.1 ? "open" : "flat";
    const my = headY + headR * (s.moustache ? 0.52 : 0.42);
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.fillStyle = "#6b1e1e";
    g.beginPath();
    if (mouth === "smile") {
        g.arc(hx, my - 14, 18, Math.PI * 0.2, Math.PI * 0.8);
        g.stroke();
    }
    else if (mouth === "grin") {
        g.moveTo(hx - 24, my - 6);
        g.quadraticCurveTo(hx, my + 22, hx + 24, my - 6);
        g.closePath();
        g.fill();
        g.stroke();
    }
    else if (mouth === "open") {
        g.ellipse(hx, my, 13, 11, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (mouth === "o") {
        g.ellipse(hx, my, 9, 12, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (mouth === "whistle") { // pursed lips for whistling
        g.ellipse(hx, my, 7, 6, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (mouth === "frown") {
        g.arc(hx, my + 14, 16, Math.PI * 1.2, Math.PI * 1.8);
        g.stroke();
    }
    else if (mouth === "wavy") {
        g.moveTo(hx - 18, my);
        g.quadraticCurveTo(hx - 9, my - 8, hx, my);
        g.quadraticCurveTo(hx + 9, my + 8, hx + 18, my);
        g.stroke();
    }
    else {
        g.moveTo(hx - 14, my);
        g.lineTo(hx + 14, my);
        g.stroke();
    }
    if (p.tears) { // tears locked to both eyes: same phase L/R (pantay), fall down cheeks
        const k = typeof p.tears === "number" ? p.tears : 1;
        for (const side of [-1, 1]) {
            const tx = hx + side * ex + look;
            for (let i = 0; i < 2; i++) {
                const ph2 = ((p.t * 0.85 + i * 0.5) % 1);
                const ty = ey + 16 + ph2 * headR * 0.85;
                const r = (9 + ph2 * 5) * k;
                g.save();
                g.globalAlpha = 0.95 - ph2 * 0.45;
                g.fillStyle = "#5fb2e8"; g.strokeStyle = "#2a6aa8"; g.lineWidth = 3;
                g.beginPath();
                g.moveTo(tx, ty - r * 1.5);
                g.quadraticCurveTo(tx + r * 0.85, ty + r * 0.2, tx, ty + r * 0.95);
                g.quadraticCurveTo(tx - r * 0.85, ty + r * 0.2, tx, ty - r * 1.5);
                g.fill(); g.stroke();
                g.fillStyle = "rgba(255,255,255,0.85)";
                g.beginPath(); g.ellipse(tx - r * 0.3, ty + r * 0.25, r * 0.22, r * 0.34, 0, 0, Math.PI * 2); g.fill();
                g.restore();
            }
        }
    }
    if (s.beard) {
        g.fillStyle = s.hair ?? "#5a3a26";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(hx - headR * 0.6, headY + headR * 0.5);
        g.quadraticCurveTo(hx, headY + headR * 1.5, hx + headR * 0.6, headY + headR * 0.5);
        g.quadraticCurveTo(hx, headY + headR * 0.85, hx - headR * 0.6, headY + headR * 0.5);
        g.fill();
        g.stroke();
    }
    if (s.glasses) {
        g.lineWidth = 5;
        for (const side of [-1, 1]) {
            g.beginPath();
            g.arc(hx + side * ex + look, ey, 20, 0, Math.PI * 2);
            g.stroke();
        }
    }
    // ---- hat ----
    const hc = s.hatColor ?? "#2a2a33";
    const top = headY - headR * 0.78;
    g.lineWidth = 7;
    g.strokeStyle = INK;
    if (s.hat === "top") {
        g.fillStyle = hc;
        g.beginPath();
        g.roundRect(hx - headR * 0.62, top - headR * 1.15, headR * 1.24, headR * 1.2, 6);
        g.fill();
        g.stroke();
        if (s.band) {
            g.fillStyle = s.band;
            g.fillRect(hx - headR * 0.62 + 4, top - headR * 0.3, headR * 1.24 - 8, headR * 0.2);
        }
        g.fillStyle = hc;
        g.beginPath();
        g.ellipse(hx, top + 2, headR * 1.0, headR * 0.17, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (s.hat === "bowler") {
        g.fillStyle = hc;
        g.beginPath();
        g.ellipse(hx, top + 4, headR * 1.05, headR * 0.17, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(hx - headR * 0.72, top + 2);
        g.bezierCurveTo(hx - headR * 0.75, top - headR * 0.85, hx + headR * 0.75, top - headR * 0.85, hx + headR * 0.72, top + 2);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = "rgba(255,255,255,0.18)";
        g.beginPath();
        g.ellipse(hx - headR * 0.25, top - headR * 0.4, headR * 0.16, headR * 0.1, -0.5, 0, Math.PI * 2);
        g.fill();
    }
    else if (s.hat === "flatcap" || s.hat === "stripecap") {
        g.fillStyle = hc;
        g.beginPath();
        g.moveTo(hx - headR * 0.95, top + headR * 0.25);
        g.bezierCurveTo(hx - headR * 0.9, top - headR * 0.55, hx + headR * 0.9, top - headR * 0.6, hx + headR * 1.0, top + headR * 0.2);
        g.quadraticCurveTo(hx + headR * 1.45, top + headR * 0.35, hx + headR * 1.25, top + headR * 0.42);
        g.lineTo(hx - headR * 0.95, top + headR * 0.32);
        g.closePath();
        g.fill();
        g.stroke();
        if (s.hat === "stripecap") {
            g.save();
            g.clip();
            g.strokeStyle = s.band ?? "#e8e4dc";
            g.lineWidth = 7;
            for (let i = -6; i <= 6; i++) {
                g.beginPath();
                g.moveTo(hx + i * 22, top - headR);
                g.quadraticCurveTo(hx + i * 26, top, hx + i * 28, top + headR * 0.5);
                g.stroke();
            }
            g.restore();
            g.lineWidth = 7;
            g.strokeStyle = INK;
            g.stroke();
        }
    }
    else if (s.hat === "cabbie") {
        g.fillStyle = hc;
        g.beginPath();
        g.roundRect(hx - headR * 0.85, top - headR * 0.45, headR * 1.7, headR * 0.6, [headR * 0.3, headR * 0.3, 4, 4]);
        g.fill();
        g.stroke();
        g.fillStyle = INK;
        g.beginPath();
        g.ellipse(hx + headR * 0.3, top + headR * 0.17, headR * 0.7, headR * 0.12, 0.05, 0, Math.PI * 2);
        g.fill();
        if (s.band) {
            g.fillStyle = s.band;
            g.fillRect(hx - headR * 0.82, top - headR * 0.05, headR * 1.64, headR * 0.12);
        }
    }
    else if (s.hat === "helmet") {
        g.fillStyle = hc;
        g.beginPath();
        g.ellipse(hx, top + 6, headR * 0.95, headR * 0.15, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(hx - headR * 0.72, top + 4);
        g.bezierCurveTo(hx - headR * 0.8, top - headR * 1.25, hx + headR * 0.8, top - headR * 1.25, hx + headR * 0.72, top + 4);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = hc;
        g.beginPath();
        g.arc(hx, top - headR * 0.98, headR * 0.12, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = s.band ?? "#d9d9e0";
        g.beginPath();
        g.moveTo(hx, top - headR * 0.6);
        g.lineTo(hx + headR * 0.18, top - headR * 0.3);
        g.lineTo(hx, top - headR * 0.05);
        g.lineTo(hx - headR * 0.18, top - headR * 0.3);
        g.closePath();
        g.fill();
        g.lineWidth = 4;
        g.stroke();
    }
    else if (s.hat === "aviator") { // leather flying cap with ear flaps + goggles pushed up (ep2)
        g.fillStyle = hc;
        g.beginPath();
        g.moveTo(hx - headR * 1.0, headY + headR * 0.25);
        g.bezierCurveTo(hx - headR * 1.15, top - headR * 0.9, hx + headR * 1.15, top - headR * 0.9, hx + headR * 1.0, headY + headR * 0.25);
        g.lineTo(hx + headR * 0.82, headY + headR * 0.55);
        g.lineTo(hx + headR * 0.7, headY - headR * 0.25);
        g.quadraticCurveTo(hx, top - headR * 0.15, hx - headR * 0.7, headY - headR * 0.25);
        g.lineTo(hx - headR * 0.82, headY + headR * 0.55);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = "rgba(0,0,0,0.25)";
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(hx, top - headR * 0.55);
        g.lineTo(hx, top + headR * 0.1);
        g.stroke();
        g.strokeStyle = INK;
        // goggles on the forehead
        g.fillStyle = s.band ?? "#3a2a22";
        g.lineWidth = 6;
        g.fillRect(hx - headR * 0.95, top + headR * 0.05, headR * 1.9, headR * 0.16);
        for (const side of [-1, 1]) {
            g.fillStyle = "#c9e2ee";
            g.beginPath();
            g.arc(hx + side * headR * 0.36, top + headR * 0.12, headR * 0.26, 0, Math.PI * 2);
            g.fill();
            g.lineWidth = 8;
            g.stroke();
            g.fillStyle = "rgba(255,255,255,0.7)";
            g.beginPath();
            g.arc(hx + side * headR * 0.36 - 8, top + headR * 0.06, 7, 0, Math.PI * 2);
            g.fill();
        }
    }
    else if (s.hat === "kepi") { // French officer's kepi: red crown, dark band, black visor
        const kw = headR * 1.2, kh = headR * 0.75;
        g.fillStyle = s.band ?? "#1f2a52";
        g.beginPath();
        g.moveTo(hx - kw / 2, top + 6);
        g.lineTo(hx - kw / 2 + 8, top - kh);
        g.lineTo(hx + kw / 2 - 8, top - kh);
        g.lineTo(hx + kw / 2, top + 6);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = hc;
        g.beginPath();
        g.moveTo(hx - kw / 2 + 5, top - kh * 0.45);
        g.lineTo(hx - kw / 2 + 8, top - kh);
        g.lineTo(hx + kw / 2 - 8, top - kh);
        g.lineTo(hx + kw / 2 - 5, top - kh * 0.45);
        g.closePath();
        g.fill();
        g.lineWidth = 5;
        g.stroke();
        g.fillStyle = hc;
        g.beginPath();
        g.ellipse(hx, top - kh, kw / 2 - 8, headR * 0.1, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.strokeStyle = "#e0b84a";
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(hx - kw / 2 + 4, top - kh * 0.2);
        g.lineTo(hx + kw / 2 - 4, top - kh * 0.2);
        g.stroke();
        g.strokeStyle = INK;
        g.fillStyle = INK;
        g.beginPath();
        g.ellipse(hx + headR * 0.15, top + headR * 0.08, headR * 0.62, headR * 0.12, 0.05, 0, Math.PI * 2);
        g.fill();
    }
    else if (s.hat === "beanie") {
        g.fillStyle = hc;
        g.beginPath();
        g.moveTo(hx - headR * 0.98, top + headR * 0.35);
        g.bezierCurveTo(hx - headR * 1.0, top - headR * 0.75, hx + headR * 1.0, top - headR * 0.75, hx + headR * 0.98, top + headR * 0.35);
        g.closePath();
        g.fill();
        g.stroke();
        g.fillStyle = s.band ?? darker(hc, 0.75);
        g.beginPath();
        g.roundRect(hx - headR * 1.02, top + headR * 0.12, headR * 2.04, headR * 0.3, 8);
        g.fill();
        g.stroke();
    }
    else if (s.hat === "messy") { // messy hair on top, no hat
        g.fillStyle = s.hair ?? "#2a1e16";
        g.beginPath();
        g.moveTo(hx - headR * 0.98, top + headR * 0.45);
        for (let i = 0; i <= 8; i++) {
            const a = Math.PI + (i / 8) * Math.PI;
            const rr = headR * (i % 2 ? 1.12 : 0.96);
            g.lineTo(hx + Math.cos(a) * rr, top + headR * 0.45 + Math.sin(a) * rr * 0.75);
        }
        g.closePath();
        g.fill();
        g.lineWidth = 6;
        g.stroke();
    }
    else if (s.hat === "cap") { // police / agent peaked cap
        g.fillStyle = hc;
        g.beginPath();
        g.roundRect(hx - headR * 0.85, top - headR * 0.5, headR * 1.7, headR * 0.62, [headR * 0.35, headR * 0.35, 4, 4]);
        g.fill();
        g.stroke();
        g.fillStyle = INK;
        g.beginPath();
        g.ellipse(hx + headR * 0.25, top + headR * 0.14, headR * 0.75, headR * 0.12, 0.05, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = s.band ?? "#e0b84a";
        g.beginPath();
        g.arc(hx, top - headR * 0.22, headR * 0.13, 0, Math.PI * 2);
        g.fill();
        g.lineWidth = 4;
        g.stroke();
    }
    else if (s.hat === "salakot") { // wide conical farmer hat (ep3 Mang Domeng)
        g.fillStyle = hc;
        g.beginPath();
        g.moveTo(hx - headR * 1.55, top + headR * 0.34);
        g.quadraticCurveTo(hx, top - headR * 0.95, hx + headR * 1.55, top + headR * 0.34);
        g.quadraticCurveTo(hx, top + headR * 0.52, hx - headR * 1.55, top + headR * 0.34);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = "rgba(90,60,20,0.45)"; g.lineWidth = 3;
        for (const k of [-0.9,-0.45,0,0.45,0.9]) { g.beginPath(); g.moveTo(hx + k*headR*0.25, top - headR*0.62); g.quadraticCurveTo(hx + k*headR, top - headR*0.1, hx + k*headR*1.5, top + headR*0.36); g.stroke(); }
        g.strokeStyle = INK;
    }
    else if (s.hat === "bandana") { // cloth head wrap tied at side (ep3 albularyo, bukid style)
        g.fillStyle = hc;
        // dome wrap over top of head, lower edge above the brows
        g.beginPath();
        g.moveTo(hx - headR * 1.14, top + headR * 0.46);
        g.bezierCurveTo(hx - headR * 1.22, top - headR * 0.95, hx + headR * 1.22, top - headR * 0.95, hx + headR * 1.14, top + headR * 0.46);
        g.quadraticCurveTo(hx, top + headR * 0.18, hx - headR * 1.02, top + headR * 0.42);
        g.closePath();
        g.fill();
        g.stroke();
        // folded band across forehead
        g.fillStyle = darker(hc, 0.82);
        g.beginPath();
        g.moveTo(hx - headR * 1.03, top + headR * 0.30);
        g.quadraticCurveTo(hx, top + headR * 0.06, hx + headR * 1.03, top + headR * 0.30);
        g.lineTo(hx + headR * 1.0, top + headR * 0.52);
        g.quadraticCurveTo(hx, top + headR * 0.30, hx - headR * 1.0, top + headR * 0.52);
        g.closePath();
        g.fill();
        g.lineWidth = 5;
        g.stroke();
        // white paisley-ish dots on the wrap
        g.fillStyle = "rgba(255,244,220,0.9)";
        for (const [dx, dy, r] of [[-0.68,-0.34,0.10],[-0.28,-0.58,0.09],[0.16,-0.46,0.10],[0.60,-0.28,0.09],[-0.48,0.0,0.08],[0.42,0.02,0.08],[0.86,0.14,0.07],[-0.90,0.16,0.07],[0.0,-0.12,0.08]]) {
            g.beginPath(); g.arc(hx + dx * headR, top + dy * headR, r * headR, 0, Math.PI * 2); g.fill();
        }
        // knot + two cloth tails hanging at the side
        g.fillStyle = hc;
        for (const [tx, ty, rot] of [[1.18, 0.66, 0.35], [1.36, 0.58, 0.75]]) {
            g.beginPath();
            g.moveTo(hx + headR * 0.98, top + headR * 0.38);
            g.quadraticCurveTo(hx + headR * (tx + 0.18), top + headR * ty, hx + headR * tx, top + headR * (ty + 0.42));
            g.quadraticCurveTo(hx + headR * (tx - 0.22), top + headR * (ty + 0.28), hx + headR * 0.92, top + headR * 0.55);
            g.closePath();
            g.fill();
            g.lineWidth = 5;
            g.stroke();
        }
        g.beginPath();
        g.arc(hx + headR * 1.08, top + headR * 0.44, headR * 0.21, 0, Math.PI * 2);
        g.fill();
        g.stroke();
    }
    else if (s.hat === "bimpo") { // wet cloth on forehead (fever)
        g.fillStyle = "#eef4f2";
        g.beginPath();
        g.roundRect(hx - headR * 0.72, top + headR * 0.02, headR * 1.44, headR * 0.34, 10);
        g.fill();
        g.stroke();
    }
    else if (s.hat === "boater") {
        g.fillStyle = hc;
        g.beginPath();
        g.ellipse(hx, top + 2, headR * 1.15, headR * 0.16, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.roundRect(hx - headR * 0.6, top - headR * 0.4, headR * 1.2, headR * 0.42, 4);
        g.fill();
        g.stroke();
        if (s.band) {
            g.fillStyle = s.band;
            g.fillRect(hx - headR * 0.6 + 3, top - headR * 0.12, headR * 1.2 - 6, headR * 0.12);
        }
    }
    // props held in hand
    const prop = p.prop ?? "none";
    if (prop !== "none") {
        const H2 = (p.propHand ?? "R") === "R" ? aR : aL;
        drawProp(g, prop, H2.hx, H2.hy, p.t, (p.propHand ?? "R") === "R" ? 1 : -1);
    }
    if (front(p.armL ?? "down"))
        hand(g, aL.hx, aL.hy);
    if (front(p.armR ?? "down"))
        hand(g, aR.hx, aR.hy);
    for (const [A, a] of [[aL, p.armL], [aR, p.armR]])
        if (["up", "wave"].includes(a ?? "")) {
            drawArm(A);
            hand(g, A.hx, A.hy);
        }
    if (lieAmt > 0.001) g.restore();
    return { headTopY: top - headR, headY, hipY };
}
// A cartoon horse (side view), drawn in the same ink style. Faces right.
function drawHorse(g, t, walk = 0, color = "#7a4a2c", blanket) {
    g.clearRect(0, 0, 1024, 1024);
    const ground = 1000, ph = t * 6 * (walk || 1), bob = walk ? Math.sin(ph * 2) * 6 : Math.sin(t * 1.8) * 2;
    const bodyY = 560 + bob, bx = 470;
    g.lineCap = "round";
    g.strokeStyle = INK;
    const leg = (x, phase, back) => {
        const sw = walk ? Math.sin(ph + phase) * 40 : 0;
        const kx = x + sw * 0.5, ky = bodyY + 220, fx = x + sw, fy = ground - 14 - (walk ? Math.max(0, Math.cos(ph + phase)) * 22 : 0);
        g.lineWidth = 34;
        g.strokeStyle = back ? darker(color, 0.75) : color;
        g.beginPath();
        g.moveTo(x, bodyY + 60);
        g.quadraticCurveTo(kx, ky, fx, fy);
        g.stroke();
        g.lineWidth = 6;
        g.strokeStyle = INK;
        g.beginPath();
        g.moveTo(x - 17, bodyY + 60);
        g.quadraticCurveTo(kx - 17, ky, fx - 17, fy);
        g.stroke();
        g.beginPath();
        g.moveTo(x + 17, bodyY + 60);
        g.quadraticCurveTo(kx + 17, ky, fx + 17, fy);
        g.stroke();
        g.fillStyle = INK;
        g.beginPath();
        g.roundRect(fx - 22, fy - 6, 46, 24, 6);
        g.fill();
    };
    leg(bx - 190, Math.PI, true);
    leg(bx + 170, 0, true);
    // tail
    g.strokeStyle = "#2b1b12";
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(bx - 280, bodyY - 40);
    g.quadraticCurveTo(bx - 360, bodyY + 40 + Math.sin(t * 3) * 10, bx - 330, bodyY + 200);
    g.stroke();
    // body
    g.fillStyle = color;
    g.lineWidth = 9;
    g.strokeStyle = INK;
    g.beginPath();
    g.ellipse(bx, bodyY, 300, 135, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    if (blanket) {
        g.fillStyle = blanket;
        g.beginPath();
        g.roundRect(bx - 120, bodyY - 132, 220, 170, 20);
        g.fill();
        g.lineWidth = 6;
        g.stroke();
    }
    // neck + head
    g.fillStyle = color;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(bx + 180, bodyY - 70);
    g.lineTo(bx + 290, bodyY - 300);
    g.lineTo(bx + 380, bodyY - 270);
    g.lineTo(bx + 300, bodyY + 10);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(bx + 370, bodyY - 280, 120, 62, 0.45, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = "#2b1b12";
    g.beginPath();
    g.moveTo(bx + 230, bodyY - 250);
    g.quadraticCurveTo(bx + 280, bodyY - 380, bx + 320, bodyY - 330);
    g.lineTo(bx + 220, bodyY - 120);
    g.closePath();
    g.fill();
    g.lineWidth = 5;
    g.stroke();
    // ear, eye, nostril
    g.fillStyle = color;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(bx + 300, bodyY - 320);
    g.lineTo(bx + 310, bodyY - 390);
    g.lineTo(bx + 340, bodyY - 325);
    g.fill();
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    g.ellipse(bx + 360, bodyY - 300, 10, 13, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(bx + 455, bodyY - 238, 7, 5, 0.4, 0, Math.PI * 2);
    g.fill();
    // bridle
    g.strokeStyle = "#3a2214";
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(bx + 320, bodyY - 310);
    g.lineTo(bx + 430, bodyY - 210);
    g.stroke();
    leg(bx - 150, 0, false);
    leg(bx + 210, Math.PI, false);
}
