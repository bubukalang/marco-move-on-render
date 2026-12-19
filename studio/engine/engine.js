// Minimal WebGL2 renderer for this kit (no three.js available offline).
// Sun + shadow map (PCF), hemisphere ambient, fog, emissive, inverted-hull outlines on hero props,
// lit billboard characters, then post: depth of field, bloom, filmic tone map, grade, vignette, grain.
"use strict";

// ---------------- math (column-major) ----------------
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const M4 = {
  ident: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = (2 * f * n) / (n - f); return o; },
  ortho(l, r, b, t, n, f) { const o = M4.ident(); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); return o; },
  lookAt(e, c, up) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]); },
  trs(t, ry = 0, s = [1, 1, 1], rx = 0, rz = 0) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    // R = Ry * Rx * Rz
    const Rz = [cz, sz, 0, -sz, cz, 0, 0, 0, 1], Rx = [1, 0, 0, 0, cx, sx, 0, -sx, cx], Ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy];
    const m3 = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) { let v = 0; for (let k = 0; k < 3; k++) v += a[k * 3 + r] * b[c * 3 + k]; o[c * 3 + r] = v; } return o; };
    const R = m3(Ry, m3(Rx, Rz));
    return new Float32Array([R[0] * s[0], R[1] * s[0], R[2] * s[0], 0, R[3] * s[1], R[4] * s[1], R[5] * s[1], 0, R[6] * s[2], R[7] * s[2], R[8] * s[2], 0, t[0], t[1], t[2], 1]);
  },
  invert(m) {
    const inv = new Float32Array(16);
    inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
    inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
    inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
    inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
    inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
    inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
    inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
    inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
    inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
    inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
    inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
    inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
    inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
    inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
    inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
    inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
    let det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12]; det = 1 / det;
    for (let i = 0; i < 16; i++) inv[i] *= det; return inv;
  },
};

// ---------------- geometry builder ----------------
// Geo collects triangles: position, normal, uv, part-centre (for outlines).
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, uvs, center) { // a b c d counter-clockwise seen from outside
    const n = V.norm(V.cross(V.sub(b, a), V.sub(d, a)));
    const cen = center || V.mul(V.add(V.add(a, b), V.add(c, d)), 0.25);
    const U = uvs || [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (const i of [0, 1, 2, 0, 2, 3]) { const v = [a, b, c, d][i]; this.p.push(...v); this.n.push(...n); this.u.push(...U[i]); this.c.push(...cen); }
  }
  // 8 corners: bottom (x-,z+)(x+,z+)(x+,z-)(x-,z-) then top same order. uvScale: metres per texture repeat
  hexa(k, uvScale = 0, skip = {}) {
    const cen = V.mul(k.reduce((s, v) => V.add(s, v), [0, 0, 0]), 1 / 8);
    const F = [[0, 1, 5, 4, "front"], [1, 2, 6, 5, "right"], [2, 3, 7, 6, "back"], [3, 0, 4, 7, "left"], [4, 5, 6, 7, "top"], [3, 2, 1, 0, "bottom"]];
    for (const [a, b, c, d, name] of F) {
      if (skip[name]) continue;
      let uv;
      if (uvScale) { const w = Math.hypot(...V.sub(k[b], k[a])) / uvScale, h = Math.hypot(...V.sub(k[d], k[a])) / uvScale; uv = [[0, 0], [w, 0], [w, h], [0, h]]; }
      this.quad(k[a], k[b], k[c], k[d], uv, cen);
    }
    return this;
  }
  box(x0, x1, y0, y1, z0, z1, uvScale = 0, skip = {}) {
    return this.hexa([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], uvScale, skip);
  }
  // cylinder along an axis ("y" or "x" or "z"), centred at c
  cyl(c, r, h, axis = "y", seg = 24, caps = true) {
    const P = (a, y) => { const s = Math.sin(a) * r, k = Math.cos(a) * r; return axis === "y" ? [c[0] + s, c[1] + y, c[2] + k] : axis === "x" ? [c[0] + y, c[1] + k, c[2] + s] : [c[0] + s, c[1] + k, c[2] + y]; };
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const b0 = P(a0, -h / 2), b1 = P(a1, -h / 2), t1 = P(a1, h / 2), t0 = P(a0, h / 2);
      // smooth normals for the side
      const n0 = V.norm(V.sub(b0, axis === "y" ? [c[0], b0[1], c[2]] : axis === "x" ? [b0[0], c[1], c[2]] : [c[0], c[1], b0[2]]));
      const n1 = V.norm(V.sub(b1, axis === "y" ? [c[0], b1[1], c[2]] : axis === "x" ? [b1[0], c[1], c[2]] : [c[0], c[1], b1[2]]));
      const tri = [[b0, n0, [i / seg, 0]], [b1, n1, [(i + 1) / seg, 0]], [t1, n1, [(i + 1) / seg, 1]], [b0, n0, [i / seg, 0]], [t1, n1, [(i + 1) / seg, 1]], [t0, n0, [i / seg, 1]]];
      for (const [p, n, u] of tri) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.c.push(...c); }
      if (caps) for (const s of [-1, 1]) {
        const cc = axis === "y" ? [c[0], c[1] + s * h / 2, c[2]] : axis === "x" ? [c[0] + s * h / 2, c[1], c[2]] : [c[0], c[1], c[2] + s * h / 2];
        const p0 = P(a0, s * h / 2), p1 = P(a1, s * h / 2);
        const nn = V.norm(V.sub(cc, c));
        const ord = s > 0 ? [cc, p0, p1] : [cc, p1, p0];
        // keep counter-clockwise from outside
        const test = V.dot(V.cross(V.sub(ord[1], ord[0]), V.sub(ord[2], ord[0])), nn);
        const tri2 = test >= 0 ? ord : [ord[0], ord[2], ord[1]];
        for (const p of tri2) { this.p.push(...p); this.n.push(...nn); const d = V.sub(p, cc); this.u.push(0.5 + (axis === "y" ? d[0] : axis === "x" ? d[2] : d[0]) / (2 * r), 0.5 + (axis === "y" ? d[2] : d[1]) / (2 * r)); this.c.push(...c); }
      }
    }
    return this;
  }
  cone(c, r0, r1, h, seg = 20) { // frustum along y, base at c
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const P = (a, r, y) => [c[0] + Math.sin(a) * r, c[1] + y, c[2] + Math.cos(a) * r];
      const b0 = P(a0, r0, 0), b1 = P(a1, r0, 0), t1 = P(a1, r1, h), t0 = P(a0, r1, h);
      const sl = (r0 - r1) / h;
      const N = (a) => V.norm([Math.sin(a), sl, Math.cos(a)]);
      for (const [p, n] of [[b0, N(a0)], [b1, N(a1)], [t1, N(a1)], [b0, N(a0)], [t1, N(a1)], [t0, N(a0)]]) { this.p.push(...p); this.n.push(...n); this.u.push(0, 0); this.c.push(c[0], c[1] + h / 2, c[2]); }
      for (const p of [[c[0], c[1], c[2]], b1, b0]) { this.p.push(...p); this.n.push(0, -1, 0); this.u.push(0, 0); this.c.push(c[0], c[1] + h / 2, c[2]); }
      if (r1 > 0) for (const p of [[c[0], c[1] + h, c[2]], t0, t1]) { this.p.push(...p); this.n.push(0, 1, 0); this.u.push(0, 0); this.c.push(c[0], c[1] + h / 2, c[2]); }
    }
    return this;
  }
  // ellipsoid (sx,sy,sz radii), optional x-range cut for halves: side -1 = x<0 half, 1 = x>0 half, 0 = whole
  ellip(c, rad, seg = 20, side = 0) {
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg * 2; j++) {
      const f = (a, b) => { const th = (a / seg) * Math.PI, ph = (b / (seg * 2)) * Math.PI * 2; return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; };
      const q = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)];
      if (side && q.some((v) => v[0] * side < -1e-6)) continue;
      for (const k of [0, 2, 1, 0, 3, 2]) { const n = q[k]; this.p.push(c[0] + n[0] * rad[0], c[1] + n[1] * rad[1], c[2] + n[2] * rad[2]); this.n.push(...V.norm([n[0] / rad[0], n[1] / rad[1], n[2] / rad[2]])); this.u.push(j / (seg * 2), i / seg); this.c.push(...c); }
    }
    return this;
  }
  sphere(c, r, seg = 16) {
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) {
      const f = (a, b) => { const th = (a / seg) * Math.PI, ph = (b / seg) * Math.PI * 2; return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; };
      const q = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)];
      for (const k of [0, 2, 1, 0, 3, 2]) { const n = q[k]; this.p.push(c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r); this.n.push(...n); this.u.push(j / seg, i / seg); this.c.push(...c); }
    }
    return this;
  }
}

// ---------------- GL setup ----------------
const R = {};
function initGL(canvas, W, H, SS) {
  const gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: true, alpha: false });
  gl.getExtension("EXT_color_buffer_float"); gl.getExtension("OES_texture_float_linear");
  R.gl = gl; R.W = W; R.H = H; R.SW = Math.round(W * SS); R.SH = Math.round(H * SS);
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + "\n" + src.split("\n").map((l, i) => i + 1 + ": " + l).join("\n")); return s; };
  R.prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, "aPos"); gl.bindAttribLocation(p, 1, "aNrm"); gl.bindAttribLocation(p, 2, "aUV"); gl.bindAttribLocation(p, 3, "aCen"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  const tex = (w, h, ifmt, fmt, type, filter = gl.LINEAR) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const fbo = (color, depth) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0); if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); if (!color) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } return f; };
  R.tex = tex; R.fbo = fbo;
  // shadow map
  R.SM = 2048;
  R.shadowTex = tex(R.SM, R.SM, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
  gl.bindTexture(gl.TEXTURE_2D, R.shadowTex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  R.shadowFbo = fbo(null, R.shadowTex);
  // scene HDR + depth
  R.sceneTex = tex(R.SW, R.SH, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
  R.depthTex = tex(R.SW, R.SH, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
  R.sceneFbo = fbo(R.sceneTex, R.depthTex);
  R.dofTex = tex(R.SW, R.SH, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT); R.dofFbo = fbo(R.dofTex);
  const bw = Math.round(R.SW / 4), bh = Math.round(R.SH / 4); R.bw = bw; R.bh = bh;
  R.bloomA = tex(bw, bh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT); R.bloomAF = fbo(R.bloomA);
  R.bloomB = tex(bw, bh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT); R.bloomBF = fbo(R.bloomB);
  R.quadVao = gl.createVertexArray();
  buildPrograms();
}

const MAIN_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in vec3 aCen;
uniform mat4 uModel, uVP, uLVP; uniform float uOutline; uniform vec2 uUVScroll;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec4 vL;
void main(){
  vec3 p = aPos;
  if(uOutline > 0.0){ vec3 d = aPos - aCen; float l = length(d); p = aPos + (l > 1e-4 ? d / l : aNrm) * uOutline; }
  vec4 w = uModel * vec4(p, 1.0); vW = w.xyz; vN = mat3(uModel) * aNrm; vUV = aUV + uUVScroll; vL = uLVP * w;
  gl_Position = uVP * w;
}`;
const MAIN_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW; in vec3 vN; in vec2 vUV; in vec4 vL; out vec4 o;
uniform sampler2D uTex, uEmTex; uniform sampler2DShadow uShadow;
uniform int uUseTex, uUseEm, uMode; // mode 0 lit, 1 unlit-colour (outline), 2 toon billboard, 3 emissive only
uniform vec3 uColor, uEm, uSunDir, uSunCol, uSky, uGround, uCam, uFog; uniform float uFogD, uFogH, uSpec, uRough, uAlphaTest, uToonLight, uEmK, uShadowK, uSpriteZ, uReal;
float shadow(vec4 L, float bias){
  vec3 p = L.xyz / L.w * 0.5 + 0.5; if(p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0||p.z>1.0) return 1.0;
  float s = 0.0; vec2 ts = vec2(1.0/2048.0) * (1.0 + uReal * 1.6); // realistic: softer PCF penumbra
  for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) s += texture(uShadow, vec3(p.xy + vec2(i,j)*ts*1.3, p.z - bias));
  return s / 25.0;
}
void main(){
  gl_FragDepth = uSpriteZ > 0.0 ? uSpriteZ : gl_FragCoord.z;
  vec4 base = vec4(uColor, 1.0);
  if(uUseTex == 1){ vec4 t = texture(uTex, vUV); base = vec4(t.rgb * uColor, t.a); }
  if(base.a < uAlphaTest) discard;
  base.rgb = pow(base.rgb, vec3(2.2));
  if(uMode == 1){ o = vec4(base.rgb, 1.0); return; }
  vec3 N = normalize(vN); vec3 Vd = normalize(uCam - vW);
  if(uMode == 2) N = normalize(vec3(Vd.x, 0.35, Vd.z));
  if(!gl_FrontFacing && uMode != 2) N = -N;
  float ndl = dot(N, uSunDir);
  float nl = max(ndl, 0.0);
  // realistic: wrap diffuse (soft terminator, skin/foliage feel) blended in
  float wrap = clamp((ndl + 0.45) / 1.45, 0.0, 1.0); wrap *= wrap;
  nl = mix(nl, wrap, uReal * 0.55);
  float sh = mix(1.0, shadow(vL, 0.0006 + 0.0012 * (1.0 - nl)), uShadowK);
  vec3 hemi = mix(uGround, uSky, N.y * 0.5 + 0.5);
  vec3 H = normalize(uSunDir + Vd);
  float sp = pow(max(dot(N, H), 0.0), mix(8.0, 90.0, 1.0 - uRough)) * uSpec;
  // realistic: fresnel rim from sun side + sky env reflection on smooth surfaces
  float fres = pow(1.0 - max(dot(N, Vd), 0.0), 3.0);
  float rim = fres * clamp(dot(normalize(vec3(-Vd.x, 0.0, -Vd.z) + vec3(0.0,0.35,0.0)), uSunDir) * 0.5 + 0.5, 0.0, 1.0);
  vec3 Rr = reflect(-Vd, N);
  vec3 envRef = mix(uGround, uSky, clamp(Rr.y * 0.5 + 0.5, 0.0, 1.0)) * (0.25 + 0.75 * pow(max(dot(Rr, uSunDir), 0.0), 6.0));
  vec3 col;
  if(uMode == 2){
    vec3 lit = hemi * 1.25 + uSunCol * (0.55 * sh);
    col = base.rgb * mix(vec3(1.0), lit, uToonLight);
  } else {
    col = base.rgb * (hemi + uSunCol * nl * sh) + uSunCol * sp * sh;
    if(uReal > 0.0){
      // AO feel: darken downward faces + near-ground crevices, keep faces (mode 2) untouched
      float ao = mix(1.0, clamp(0.72 + 0.28 * (N.y * 0.5 + 0.5), 0.0, 1.0), uReal);
      ao *= mix(1.0, 0.82 + 0.18 * clamp(vW.y / 1.4, 0.0, 1.0), uReal * step(abs(N.y), 0.85));
      col *= ao;
      col += uSunCol * rim * 0.16 * uReal * sh;                       // warm rim light
      col += envRef * fres * (1.0 - uRough) * (0.10 + uSpec * 0.22) * uReal; // glass/chrome/water sheen
    }
  }
  vec3 em = uEm * uEmK; if(uUseEm == 1) em += pow(texture(uEmTex, vUV).rgb, vec3(2.2)) * uEmK;
  col += em;
  float d = length(vW - uCam);
  float fog = 1.0 - exp(-d * uFogD) ; fog *= mix(1.0, 0.65, clamp((vW.y) / uFogH, 0.0, 1.0));
  col = mix(col, uFog, clamp(fog, 0.0, 1.0));
  o = vec4(col, 1.0);
}`;
const SHADOW_FS = `#version 300 es
precision highp float; in vec2 vUV; uniform sampler2D uTex; uniform int uUseTex; uniform float uAlphaTest; out vec4 o;
void main(){ if(uUseTex==1 && texture(uTex, vUV).a < uAlphaTest) discard; o = vec4(1.0); }`;
const SHADOW_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=2) in vec2 aUV; uniform mat4 uModel, uLVP; out vec2 vUV;
void main(){ vUV = aUV; gl_Position = uLVP * uModel * vec4(aPos, 1.0); }`;
const QUAD_VS = `#version 300 es
out vec2 vUV; void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); vUV = p; gl_Position = vec4(p*2.0-1.0, 0.0, 1.0); }`;
const SKY_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform mat4 uInvVP; uniform vec3 uTop, uMid, uHor, uSunDir, uSunCol; uniform sampler2D uClouds; uniform float uTime, uReal;
void main(){
  vec4 a = uInvVP * vec4(vUV*2.0-1.0, 1.0, 1.0); vec3 d = normalize(a.xyz / a.w - (uInvVP * vec4(vUV*2.0-1.0, -1.0, 1.0)).xyz / (uInvVP * vec4(vUV*2.0-1.0, -1.0, 1.0)).w);
  float y = d.y;
  vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.18, y)); c = mix(c, uTop, smoothstep(0.18, 0.75, y));
  float s = max(dot(d, uSunDir), 0.0); c += uSunCol * (pow(s, 600.0) * 6.0 + pow(s, 12.0) * 0.35 + pow(s, 3.0) * 0.12);
  if(uReal > 0.0){ c += uSunCol * (pow(s, 90.0) * 0.9 + pow(s, 6.0) * 0.22) * uReal; // sun glow halo
    c = mix(c, uHor * 1.04, smoothstep(0.16, -0.02, y) * 0.55 * uReal); }          // horizon haze band
  // painted clouds on a dome
  if(y > 0.0){ vec2 uv = d.xz / (y + 0.12) * 0.22 + vec2(uTime * 0.004, 0.0); vec4 cl = texture(uClouds, uv); c = mix(c, pow(cl.rgb, vec3(2.2)) * 1.0, cl.a * smoothstep(0.0, 0.08, y) * 0.9); }
  o = vec4(pow(c, vec3(2.2)), 1.0);
}`;
const DOF_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uC, uD; uniform float uN, uF, uFocus, uAper, uMaxR; uniform vec2 uPx;
float lin(float z){ z = z*2.0-1.0; return 2.0*uN*uF/(uF+uN-z*(uF-uN)); }
float coc(float d){ return clamp(abs(d - uFocus) / d * uAper, 0.0, 1.0) * uMaxR; }
const int NT = 28;
void main(){
  float d0 = lin(texture(uD, vUV).r); float c0 = coc(d0);
  vec3 acc = texture(uC, vUV).rgb; float wsum = 1.0;
  for(int i=0;i<NT;i++){
    float fi = float(i); float r = sqrt((fi+0.5)/float(NT)); float a = fi * 2.39996;
    vec2 off = vec2(cos(a), sin(a)) * r;
    vec2 uv = vUV + off * c0 * uPx;
    float ds = lin(texture(uD, uv).r); float cs = coc(ds);
    float w = (ds < d0) ? clamp(cs / max(c0,0.001), 0.0, 1.0) : 1.0; // don't pull sharp foreground into blur
    w *= smoothstep(r * c0 - 1.0, r * c0 + 1.0, max(cs, c0 * 0.999) + 0.5);
    acc += texture(uC, uv).rgb * w; wsum += w;
  }
  o = vec4(acc / wsum, 1.0);
}`;
const BRIGHT_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uC; uniform vec2 uPx; uniform float uTh;
void main(){ vec3 c = vec3(0.0); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) c += texture(uC, vUV + vec2(i,j)*uPx).rgb; c/=9.0;
  float l = max(c.r, max(c.g, c.b)); o = vec4(c * smoothstep(uTh, uTh + 0.6, l), 1.0); }`;
const BLUR_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uC; uniform vec2 uDir;
void main(){ float w[7] = float[](0.1964,0.1748,0.1210,0.0656,0.0278,0.0092,0.0024); vec3 c = texture(uC, vUV).rgb * w[0];
  for(int i=1;i<7;i++){ c += texture(uC, vUV + uDir*float(i)).rgb * w[i]; c += texture(uC, vUV - uDir*float(i)).rgb * w[i]; } o = vec4(c, 1.0); }`;
const FINAL_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uC, uB; uniform vec2 uPx; uniform float uBloom, uSat, uVig, uGrain, uTime, uExp, uReal; uniform vec3 uShadowTint, uHiTint;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*13.1) * 43758.5453); }
void main(){
  vec2 uv = vec2(vUV.x, vUV.y);
  vec3 c = (texture(uC, uv + vec2(-0.25,-0.25)*uPx).rgb + texture(uC, uv + vec2(0.25,-0.25)*uPx).rgb + texture(uC, uv + vec2(-0.25,0.25)*uPx).rgb + texture(uC, uv + vec2(0.25,0.25)*uPx).rgb) * 0.25;
  c += texture(uB, uv).rgb * uBloom;
  c = aces(c * uExp);
  c = pow(c, vec3(1.0/2.2));
  float l = dot(c, vec3(0.299,0.587,0.114));
  c = mix(vec3(l), c, uSat);
  c = mix(c, c * uShadowTint * 1.6, (1.0 - smoothstep(0.0, 0.45, l)) * 0.35);
  c = mix(c, c * uHiTint, smoothstep(0.55, 1.0, l) * 0.25);
  if(uReal > 0.0){ vec3 sc = c * c * (3.0 - 2.0 * c); c = mix(c, sc, 0.32 * uReal); // gentle filmic S-curve
    c *= mix(vec3(1.0), vec3(1.045, 1.0, 0.945), uReal); }                        // warm sunlight grade
  vec2 q = vUV - 0.5; q.x *= 0.75; c *= 1.0 - uVig * smoothstep(0.25, 0.85, length(q) * 1.25);
  c += (hash(vUV * 1000.0) - 0.5) * uGrain;
  o = vec4(c, 1.0);
}`;

function buildPrograms() {
  R.main = R.prog(MAIN_VS, MAIN_FS);
  R.shadow = R.prog(SHADOW_VS, SHADOW_FS);
  R.sky = R.prog(QUAD_VS, SKY_FS);
  R.dof = R.prog(QUAD_VS, DOF_FS);
  R.bright = R.prog(QUAD_VS, BRIGHT_FS);
  R.blur = R.prog(QUAD_VS, BLUR_FS);
  R.final = R.prog(QUAD_VS, FINAL_FS);
}

// upload geometry
function mesh(geo) {
  const gl = R.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const buf = (data, loc, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
  buf(geo.p, 0, 3); buf(geo.n, 1, 3); buf(geo.u, 2, 2); buf(geo.c, 3, 3);
  gl.bindVertexArray(null);
  return { vao, count: geo.p.length / 3 };
}
function canvasTex(cv, repeat = true, mips = true) {
  const gl = R.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  const ext = gl.getExtension("EXT_texture_filter_anisotropic"); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return t;
}
function updateTex(t, cv, mips = true) { const gl = R.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); if (mips) gl.generateMipmap(gl.TEXTURE_2D); }

const clamp01 = (v) => Math.max(0.0001, Math.min(0.9999, v));
// ---------------- frame render ----------------
// scene = { items:[{mesh, model, mat}], cam:{pos,target,fovy,near,far}, env:{...}, post:{...} }
function renderFrame(S) {
  const gl = R.gl, E = S.env;
  const asp = R.W / R.H;
  const P = M4.persp(S.cam.fovy, asp, S.cam.near, S.cam.far), Vw = M4.lookAt(S.cam.pos, S.cam.target, [0, 1, 0]);
  const VP = M4.mul(P, Vw);
  // light matrix: ortho box around focus area
  const L = V.norm(E.sunDir), c = E.shadowCenter, ext = E.shadowExtent;
  const LV = M4.lookAt(V.add(c, V.mul(L, 80)), c, Math.abs(L[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0]);
  const LP = M4.ortho(-ext, ext, -ext, ext, 1, 200);
  const LVP = M4.mul(LP, LV);

  // ---- shadow pass ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.shadowFbo); gl.viewport(0, 0, R.SM, R.SM);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE);
  gl.useProgram(R.shadow.p); gl.uniformMatrix4fv(R.shadow.u.uLVP, false, LVP);
  for (const it of S.items) {
    if (it.mat.noShadow) continue;
    gl.uniformMatrix4fv(R.shadow.u.uModel, false, it.model);
    gl.uniform1i(R.shadow.u.uUseTex, it.mat.tex ? 1 : 0); gl.uniform1f(R.shadow.u.uAlphaTest, it.mat.alphaTest || 0);
    if (it.mat.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.mat.tex); gl.uniform1i(R.shadow.u.uTex, 0); }
    gl.bindVertexArray(it.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, it.mesh.count);
  }

  // ---- scene pass ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.sceneFbo); gl.viewport(0, 0, R.SW, R.SH);
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // sky
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
  gl.useProgram(R.sky.p);
  gl.uniformMatrix4fv(R.sky.u.uInvVP, false, M4.invert(VP));
  gl.uniform3fv(R.sky.u.uTop, E.skyTop); gl.uniform3fv(R.sky.u.uMid, E.skyMid); gl.uniform3fv(R.sky.u.uHor, E.skyHor);
  gl.uniform3fv(R.sky.u.uSunDir, L); gl.uniform3fv(R.sky.u.uSunCol, E.sunSky); gl.uniform1f(R.sky.u.uTime, S.t); gl.uniform1f(R.sky.u.uReal, S.post.realistic || 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, E.clouds); gl.uniform1i(R.sky.u.uClouds, 0);
  gl.bindVertexArray(R.quadVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true);

  const m = R.main; gl.useProgram(m.p);
  gl.uniformMatrix4fv(m.u.uVP, false, VP); gl.uniformMatrix4fv(m.u.uLVP, false, LVP);
  gl.uniform3fv(m.u.uSunDir, L); gl.uniform3fv(m.u.uSunCol, E.sunCol); gl.uniform3fv(m.u.uSky, E.hemiSky); gl.uniform3fv(m.u.uGround, E.hemiGround);
  gl.uniform3fv(m.u.uCam, S.cam.pos); gl.uniform3fv(m.u.uFog, E.fog); gl.uniform1f(m.u.uFogD, E.fogD); gl.uniform1f(m.u.uFogH, E.fogH); gl.uniform1f(m.u.uReal, S.post.realistic || 0);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, R.shadowTex); gl.uniform1i(m.u.uShadow, 2);
  const draw = (it, outline) => {
    const mt = it.mat;
    gl.uniformMatrix4fv(m.u.uModel, false, it.model);
    gl.uniform1f(m.u.uOutline, outline ? mt.outline : 0);
    gl.uniform2fv(m.u.uUVScroll, mt.scroll || [0, 0]);
    gl.uniform1i(m.u.uMode, outline ? 1 : (mt.mode || 0));
    gl.uniform3fv(m.u.uColor, outline ? (mt.inkCol || [0.14, 0.09, 0.07]) : (mt.color || [1, 1, 1]));
    gl.uniform1i(m.u.uUseTex, !outline && mt.tex ? 1 : 0);
    if (mt.tex && !outline) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mt.tex); gl.uniform1i(m.u.uTex, 0); }
    gl.uniform1i(m.u.uUseEm, mt.emTex ? 1 : 0);
    if (mt.emTex) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mt.emTex); gl.uniform1i(m.u.uEmTex, 1); }
    gl.uniform3fv(m.u.uEm, mt.em || [0, 0, 0]); gl.uniform1f(m.u.uEmK, mt.emK ?? 1);
    gl.uniform1f(m.u.uSpec, mt.spec || 0); gl.uniform1f(m.u.uRough, mt.rough ?? 0.6);
    gl.uniform1f(m.u.uAlphaTest, mt.alphaTest || 0); gl.uniform1f(m.u.uToonLight, mt.toonLight ?? 0.2);
    gl.uniform1f(m.u.uShadowK, mt.shadowK ?? 1);
    let sz = 0; if (!outline && it.anchor) { const a = it.anchor, c = [VP[0] * a[0] + VP[4] * a[1] + VP[8] * a[2] + VP[12], VP[2] * a[0] + VP[6] * a[1] + VP[10] * a[2] + VP[14], VP[3] * a[0] + VP[7] * a[1] + VP[11] * a[2] + VP[15]]; sz = clamp01(c[1] / c[2] * 0.5 + 0.5); }
    gl.uniform1f(m.u.uSpriteZ, sz);
    gl.bindVertexArray(it.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, it.mesh.count);
  };
  // opaque
  gl.disable(gl.CULL_FACE);
  for (const it of S.items) if (!it.mat.late) draw(it, false);
  // outlines: back faces of slightly inflated hull
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
  for (const it of S.items) if (it.mat.outline) draw(it, true);
  gl.disable(gl.CULL_FACE);
  for (const it of S.items) if (it.mat.late) draw(it, false);

  // ---- DOF ----
  const pp = S.post;
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.bindVertexArray(R.quadVao);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.dofFbo); gl.viewport(0, 0, R.SW, R.SH);
  gl.useProgram(R.dof.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.sceneTex); gl.uniform1i(R.dof.u.uC, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.depthTex); gl.uniform1i(R.dof.u.uD, 1);
  gl.uniform1f(R.dof.u.uN, S.cam.near); gl.uniform1f(R.dof.u.uF, S.cam.far); gl.uniform1f(R.dof.u.uFocus, pp.focus); gl.uniform1f(R.dof.u.uAper, pp.aperture); gl.uniform1f(R.dof.u.uMaxR, pp.maxBlur * (R.SW / 1080));
  gl.uniform2f(R.dof.u.uPx, 1 / R.SW, 1 / R.SH);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  // ---- bloom ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.bloomAF); gl.viewport(0, 0, R.bw, R.bh);
  gl.useProgram(R.bright.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.dofTex); gl.uniform1i(R.bright.u.uC, 0);
  gl.uniform2f(R.bright.u.uPx, 1.5 / R.SW, 1.5 / R.SH); gl.uniform1f(R.bright.u.uTh, pp.bloomTh); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(R.blur.p);
  for (let k = 0; k < 3; k++) {
    const s = 1 + k * 1.5;
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.bloomBF); gl.bindTexture(gl.TEXTURE_2D, R.bloomA); gl.uniform2f(R.blur.u.uDir, s / R.bw, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.bloomAF); gl.bindTexture(gl.TEXTURE_2D, R.bloomB); gl.uniform2f(R.blur.u.uDir, 0, s / R.bh); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // ---- final ----
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.W, R.H);
  gl.useProgram(R.final.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.dofTex); gl.uniform1i(R.final.u.uC, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.bloomA); gl.uniform1i(R.final.u.uB, 1);
  gl.uniform2f(R.final.u.uPx, 1 / R.SW * 1.5, 1 / R.SH * 1.5);
  gl.uniform1f(R.final.u.uReal, pp.realistic || 0); gl.uniform1f(R.final.u.uBloom, pp.bloom); gl.uniform1f(R.final.u.uSat, pp.sat); gl.uniform1f(R.final.u.uVig, pp.vig); gl.uniform1f(R.final.u.uGrain, pp.grain); gl.uniform1f(R.final.u.uTime, S.t); gl.uniform1f(R.final.u.uExp, pp.exposure);
  gl.uniform3fv(R.final.u.uShadowTint, pp.shadowTint); gl.uniform3fv(R.final.u.uHiTint, pp.hiTint);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
