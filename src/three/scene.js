// Dependency-free WebGL background: an "AI lab" of neural networks, loss
// surfaces, system diagrams, code and equations floating at different depths.
// Colours come straight from the site palette (index.css). Loaded lazily by
// Background3D.jsx; returns a destroy() function, or null if WebGL is unavailable.

/* ---------------------------------------------------------------- palette */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const ACCENT = hex("#ff8bb8"); // --accent
const ACCENT_LIGHT = hex("#ffb0cc"); // --accent-dark
const INK = hex("#fff0f5"); // --ink
const MUTED = hex("#d0aebc"); // --muted
const ROSE = hex("#d24b84"); // background glow rgba(210, 75, 132)
const BERRY = hex("#b13068"); // background glow rgba(177, 48, 104)
const PLUM = hex("#772652"); // background glow rgba(119, 38, 82)
const GLOW = INK.map((c, i) => (c + ACCENT_LIGHT[i]) / 2);

const SANS = "'Avenir Next', Avenir, 'Segoe UI', Arial, sans-serif"; // site font
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

/* ------------------------------------------------------------------ math */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => scale3(a, 1 / (len(a) || 1));
const lerp = (a, b, t) => a + (b - a) * t;

// Seeded random so the composition is identical on every visit.
const rng = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const perspective = (fovy, aspect, near, far) => {
  const f = 1 / Math.tan(fovy / 2);
  const nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
};

const lookAt = (eye, target, up) => {
  const z = norm(sub(eye, target));
  const x = norm(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
};

// Column-major 3x3 rotation (Z * Y * X).
const rotation = (rx, ry, rz) => {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  return new Float32Array([
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx,
  ]);
};

// model = T * R * S (uniform s, or per-axis [sx, sy, sz])
const compose = (R, s, t) => {
  const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
  return new Float32Array([
    R[0] * sx, R[1] * sx, R[2] * sx, 0,
    R[3] * sy, R[4] * sy, R[5] * sy, 0,
    R[6] * sz, R[7] * sz, R[8] * sz, 0,
    t[0], t[1], t[2], 1,
  ]);
};

const mul4 = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};

// 3x3 product of two column-major rotations
const mul3 = (a, b) => {
  const o = new Float32Array(9);
  for (let c = 0; c < 3; c++)
    for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
  return o;
};

const IDENTITY_R = rotation(0, 0, 0);

/* -------------------------------------------------------------- geometry */
const build = (verts, indices, normals, flat) => {
  const P = [];
  const N = [];
  for (let i = 0; i < indices.length; i += 3) {
    let tri = [indices[i], indices[i + 1], indices[i + 2]];
    const [a, b, c] = tri.map((k) => verts[k]);
    let fn = norm(cross(sub(b, a), sub(c, a)));
    const ref = flat ? add(add(a, b), c) : add(add(normals[tri[0]], normals[tri[1]]), normals[tri[2]]);
    if (dot(fn, ref) < 0) {
      tri = [tri[0], tri[2], tri[1]];
      fn = scale3(fn, -1);
    }
    for (const k of tri) {
      P.push(...verts[k]);
      N.push(...(flat ? fn : normals[k]));
    }
  }
  return { positions: new Float32Array(P), normals: new Float32Array(N) };
};

const icosphere = (detail) => {
  const t = (1 + Math.sqrt(5)) / 2;
  const verts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t],
    [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(norm);
  let faces = [
    0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8,
    3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1,
  ];
  for (let d = 0; d < detail; d++) {
    const cache = new Map();
    const mid = (i, j) => {
      const key = i < j ? `${i}_${j}` : `${j}_${i}`;
      if (!cache.has(key)) {
        verts.push(norm(scale3(add(verts[i], verts[j]), 0.5)));
        cache.set(key, verts.length - 1);
      }
      return cache.get(key);
    };
    const next = [];
    for (let i = 0; i < faces.length; i += 3) {
      const [a, b, c] = [faces[i], faces[i + 1], faces[i + 2]];
      const [ab, bc, ca] = [mid(a, b), mid(b, c), mid(c, a)];
      next.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca);
    }
    faces = next;
  }
  return { verts, faces };
};

const GEOMETRY = {
  gem: () => {
    const { verts, faces } = icosphere(1);
    return build(verts, faces, null, true);
  },
  cube: () => {
    const v = [];
    for (let i = 0; i < 8; i++) v.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
    const f = [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3];
    return build(v, f, null, true);
  },
  disc: () => {
    // short cylinder: one platter of a database stack
    const seg = 32;
    const verts = [];
    const normals = [];
    const faces = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const n = [Math.cos(a), 0, Math.sin(a)];
      verts.push([n[0], 0.5, n[2]], [n[0], -0.5, n[2]]);
      normals.push(n, n);
    }
    for (let i = 0; i < seg; i++) faces.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    for (const y of [0.5, -0.5]) {
      const c = verts.length;
      verts.push([0, y, 0]);
      normals.push([0, Math.sign(y), 0]);
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        verts.push([Math.cos(a), y, Math.sin(a)]);
        normals.push([0, Math.sign(y), 0]);
      }
      for (let i = 0; i < seg; i++) faces.push(c, c + 1 + i, c + 2 + i);
    }
    return build(verts, faces, normals, false);
  },
};

/* --------------------------------------------------------- text atlas */
const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const drawWindow = (ctx, w, h, title) => {
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.9;
  roundRect(ctx, 4, 4, w - 8, h - 8, 26);
  ctx.stroke();
  ctx.globalAlpha = 0.06;
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(4, 66);
  ctx.lineTo(w - 4, 66);
  ctx.stroke();
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(38 + i * 30, 35, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.5;
  ctx.font = `500 25px ${MONO}`;
  ctx.textAlign = "center";
  ctx.fillText(title, w / 2, 44);
  ctx.textAlign = "left";
};

const CELLS = [
  { key: "tags", text: "</>", font: `600 150px ${MONO}` },
  { key: "braces", text: "{ }", font: `500 150px ${MONO}` },
  { key: "parens", text: "( )", font: `500 150px ${MONO}` },
  { key: "sum", text: "∑", font: `300 180px ${SANS}` },
  { key: "nabla", text: "∇", font: `300 170px ${SANS}` },
  { key: "sigma", text: "y = σ(Wx + b)", font: `italic 500 104px ${SANS}` },
  { key: "attn", text: "softmax(QKᵀ / √d) V", font: `italic 500 92px ${SANS}` },
  { key: "bayes", text: "P(A | B) = P(B | A) P(A) / P(B)", font: `italic 500 80px ${SANS}` },
  {
    key: "terminal",
    w: 1000,
    h: 560,
    draw: (ctx, w, h) => {
      drawWindow(ctx, w, h, "~/portfolio — zsh");
      const lines = [
        ["$ git push origin main", 1],
        ["$ npm run build", 1],
        ["  ✓ compiled successfully in 4.2s", 0.55],
        ["$ python train.py --epochs 50", 1],
        ["  epoch 50/50 · loss 0.0213 · acc 0.974", 0.55],
        ["$ curl -X POST /api/v1/predict", 1],
        ['  200 OK  {"label": "positive"}', 0.55],
        ["$ █", 1],
      ];
      ctx.font = `500 31px ${MONO}`;
      lines.forEach(([text, a], i) => {
        ctx.globalAlpha = a;
        ctx.fillText(text, 36, 120 + i * 54);
      });
    },
  },
  {
    key: "code",
    w: 1060,
    h: 470,
    draw: (ctx, w, h) => {
      drawWindow(ctx, w, h, "rag.ts");
      const lines = [
        "import { embed, search } from './vector';",
        "",
        "export async function answer(q: string) {",
        "  const ctx = await search(embed(q), { k: 5 });",
        "  const res = await llm.chat({ q, ctx });",
        "  return res.text;",
        "}",
      ];
      ctx.font = `500 30px ${MONO}`;
      lines.forEach((text, i) => {
        ctx.globalAlpha = 0.3;
        ctx.fillText(String(i + 1).padStart(2, " "), 30, 122 + i * 48);
        ctx.globalAlpha = text.startsWith("  ") ? 0.7 : 0.95;
        ctx.fillText(text, 96, 122 + i * 48);
      });
    },
  },
  ...["client", "gateway", "auth", "inference", "api", "postgres", "cache"].map((t) => ({
    key: `l_${t}`,
    text: t,
    font: `500 46px ${MONO}`,
  })),
  { key: "l_attn", text: "attention · head 3", font: `500 42px ${MONO}` },
  { key: "l_loss", text: "J(θ)", font: `italic 500 64px ${SANS}` },
  { key: "l_dist", text: "N(μ, σ²)", font: `italic 500 60px ${SANS}` },
  { key: "l_layers", text: "input → hidden → output", font: `500 40px ${MONO}` },
];

const buildAtlas = (scale) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const pad = 14;
  const W = 2048;
  const items = CELLS.map((c) => {
    if (c.draw) return { ...c };
    ctx.font = c.font;
    const size = parseFloat(c.font.match(/(\d+)px/)[1]);
    return { ...c, w: Math.ceil(ctx.measureText(c.text).width) + 8, h: Math.ceil(size * 1.3) };
  });
  // shelf packing (unscaled px)
  let x = 0;
  let y = 0;
  let row = 0;
  for (const it of items) {
    if (x + it.w + pad * 2 > W) {
      x = 0;
      y += row;
      row = 0;
    }
    it.x = x + pad;
    it.y = y + pad;
    x += it.w + pad * 2;
    row = Math.max(row, it.h + pad * 2);
  }
  const H = 2 ** Math.ceil(Math.log2(y + row));
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";
  const cells = {};
  for (const it of items) {
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.draw) {
      ctx.textBaseline = "alphabetic";
      it.draw(ctx, it.w, it.h);
    } else {
      ctx.textBaseline = "middle";
      ctx.font = it.font;
      ctx.fillText(it.text, 4, it.h / 2);
    }
    ctx.restore();
    cells[it.key] = { u0: it.x / W, v0: it.y / H, u1: (it.x + it.w) / W, v1: (it.y + it.h) / H, aspect: it.w / it.h };
  }
  return { canvas, cells };
};

/* --------------------------------------------------------------- shaders */
const MESH_VS = `
attribute vec3 aPos;
attribute vec3 aNormal;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProj;
uniform mat3 uRot;
varying vec3 vN;
varying vec3 vW;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vW = w.xyz;
  vN = uRot * aNormal;
  gl_Position = uProj * uView * w;
}`;

const MESH_FS = `
precision mediump float;
uniform vec3 uBase;
uniform vec3 uRim;
uniform vec3 uCam;
uniform vec3 uLight;
uniform float uAlpha;
varying vec3 vN;
varying vec3 vW;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  vec3 L = normalize(uLight);
  float key = max(dot(N, L), 0.0);
  float fill = max(dot(N, normalize(vec3(0.65, -0.55, 0.35))), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 48.0);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  vec3 col = uBase * (0.25 + 0.95 * key + 0.25 * fill) + uRim * fres * 0.85 + vec3(1.0, 0.94, 0.96) * spec * 0.7;
  float a = uAlpha * clamp(0.5 + 0.5 * fres + spec * 0.6, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}`;

const LINE_VS = `
attribute vec3 aPos;
attribute float aAlpha;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProj;
varying float vA;
void main() {
  vA = aAlpha;
  gl_Position = uProj * uView * uModel * vec4(aPos, 1.0);
}`;

const LINE_FS = `
precision mediump float;
uniform vec3 uColor;
uniform float uAlpha;
varying float vA;
void main() {
  float a = vA * uAlpha;
  gl_FragColor = vec4(uColor * a, a);
}`;

// Lit neuron spheres (kind 1), static glows (kind 0, speed 0) and data pulses
// travelling from A to B (kind 0, speed > 0) share one point program.
const POINT_VS = `
attribute vec3 aA;
attribute vec3 aB;
attribute vec4 aP;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProj;
uniform float uTime;
uniform float uPx;
uniform float uScale;
varying float vA;
varying float vKind;
void main() {
  float f = fract(uTime * aP.y + aP.x);
  bool moving = aP.y > 0.0;
  vec3 p = moving ? mix(aA, aB, f) : aA;
  vA = moving ? sin(3.14159 * f) : 0.78 + 0.22 * sin(uTime * 1.3 + aP.x * 6.283);
  vec4 v = uView * uModel * vec4(p, 1.0);
  gl_Position = uProj * v;
  gl_PointSize = clamp(aP.z * uScale * uPx / -v.z, 1.5, 48.0);
  vKind = aP.w;
}`;

const POINT_FS = `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uGlow;
uniform vec3 uLight;
uniform float uAlpha;
varying float vA;
varying float vKind;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  c.y = -c.y;
  float r2 = dot(c, c);
  if (r2 > 1.0) discard;
  if (vKind < 0.5) {
    float g = 1.0 - sqrt(r2);
    float a = g * g * vA * uAlpha;
    gl_FragColor = vec4(uGlow * a, a);
  } else {
    vec3 n = vec3(c, sqrt(1.0 - r2));
    float d = max(dot(n, normalize(uLight)), 0.0);
    float rim = pow(1.0 - n.z, 2.0);
    vec3 col = uColor * (0.3 + 0.85 * d) + uGlow * rim * 0.7 + vec3(1.0) * pow(d, 24.0) * 0.45;
    float a = uAlpha * vA * smoothstep(1.0, 0.75, r2);
    gl_FragColor = vec4(col * a, a);
  }
}`;

// Text panels from the atlas (mode 0) or a procedural attention heatmap (mode 1).
const QUAD_VS = `
attribute vec2 aXY;
uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProj;
uniform vec4 uRect;
varying vec2 vUV;
varying vec2 vL;
void main() {
  vL = aXY + 0.5;
  vUV = vec2(mix(uRect.x, uRect.z, vL.x), mix(uRect.w, uRect.y, vL.y));
  gl_Position = uProj * uView * uModel * vec4(aXY, 0.0, 1.0);
}`;

const QUAD_FS = `
precision mediump float;
uniform sampler2D uTex;
uniform vec3 uTint;
uniform vec3 uLow;
uniform float uAlpha;
uniform float uMode;
uniform float uTime;
varying vec2 vUV;
varying vec2 vL;
void main() {
  if (uMode < 0.5) {
    float scan = 0.9 + 0.1 * sin(vL.y * 140.0 - uTime * 1.6);
    float a = texture2D(uTex, vUV).a * uAlpha * scan;
    gl_FragColor = vec4(uTint * a, a);
  } else {
    float n = 12.0;
    vec2 cell = floor(vL * n);
    vec2 f = fract(vL * n);
    float inside = step(0.1, f.x) * step(0.1, f.y) * step(f.x, 0.9) * step(f.y, 0.9);
    float d = abs(cell.x - (n - 1.0 - cell.y));
    float v = exp(-d * 0.55) * (0.7 + 0.3 * sin(uTime * 0.9 + cell.x * 0.8))
            + 0.22 * (0.5 + 0.5 * sin(uTime * 0.7 + cell.x * 1.7 + cell.y * 2.3));
    v = clamp(v, 0.0, 1.0);
    vec3 col = mix(uLow, uTint, v);
    float a = uAlpha * inside * (0.18 + 0.82 * v);
    gl_FragColor = vec4(col * a, a);
  }
}`;

/* ------------------------------------------------------- object builders */
// Each builder returns parts in the object's local space (roughly -1.6..1.6).
const parts = () => {
  const L = { lines: {}, nodes: [], meshes: [], quads: [] };
  return {
    L,
    seg: (a, b, alpha = 1, layer = "main") => (L.lines[layer] = L.lines[layer] || []).push(...a, alpha, ...b, alpha),
    node: (p, size, kind, phase) => L.nodes.push(...p, 0, 0, 0, phase, 0, size, kind),
    pulse: (a, b, size, speed, offset) => L.nodes.push(...a, ...b, offset, speed, size, 0),
    mesh: (geo, pos, size, base, spin = 0) => L.meshes.push({ geo, pos, size, base, spin }),
    quad: (cell, pos, h, tint, alpha = 1, mode = 0, w) => L.quads.push({ cell, pos, h, w, tint, alpha, mode }),
  };
};

const BUILDERS = {
  // Feed-forward network: layers of neurons on rings, weights, forward-pass pulses.
  network: (rand) => {
    const p = parts();
    const sizes = [4, 7, 7, 5, 2];
    const layers = sizes.map((n, li) => {
      const x = -1.6 + (li * 3.2) / (sizes.length - 1);
      const r = 0.18 + n * 0.11;
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + li * 0.4;
        return [x, Math.cos(a) * r, Math.sin(a) * r];
      });
    });
    layers.forEach((layer) => layer.forEach((v) => p.node(v, 0.13, 1, rand())));
    for (let li = 0; li < layers.length - 1; li++) {
      for (const a of layers[li]) {
        for (const b of layers[li + 1]) {
          p.seg(a, b, 0.25 + rand() * 0.45);
          if (rand() < 0.42) p.pulse(a, b, 0.09, 0.28 + rand() * 0.3, rand());
        }
      }
    }
    p.quad("l_layers", [0, -1.25, 0], 0.17, MUTED, 0.6);
    return p.L;
  },

  // "AI core": a geodesic web of neurons wrapped around a faceted crystal.
  brain: (rand) => {
    const p = parts();
    const N = 72;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.39996;
      const wobble = 1 + (rand() - 0.5) * 0.12;
      pts.push([Math.cos(th) * r * wobble * 1.2, y * wobble, Math.sin(th) * r * wobble * 1.2]);
    }
    const seen = new Set();
    pts.forEach((a, i) => {
      p.node(a, 0.08, 1, rand());
      pts
        .map((b, j) => [len(sub(a, b)), j])
        .sort((u, v) => u[0] - v[0])
        .slice(1, 4)
        .forEach(([, j]) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (seen.has(key)) return;
          seen.add(key);
          p.seg(a, pts[j], 0.3 + rand() * 0.4);
          if (rand() < 0.35) p.pulse(a, pts[j], 0.07, 0.35 + rand() * 0.4, rand());
        });
      if (rand() < 0.18) {
        p.seg(a, [0, 0, 0], 0.12, "inner");
        p.pulse(a, [0, 0, 0], 0.06, 0.25 + rand() * 0.2, rand());
      }
    });
    p.mesh("gem", [0, 0, 0], 0.34, BERRY, 0.4);
    return p.L;
  },

  // Loss landscape with a gradient-descent trajectory and coordinate axes.
  loss: () => {
    const p = parts();
    const f = (x, z) => 0.2 * Math.sin(2 * x) * Math.cos(1.7 * z) + 0.17 * (x * x + z * z) - 0.45;
    const n = 22;
    const R = 1.6;
    const at = (i, j) => {
      const x = -R + (i / n) * 2 * R;
      const z = -R + (j / n) * 2 * R;
      return [x, f(x, z), z];
    };
    const fade = (v) => Math.max(0, 1 - Math.max(0, Math.hypot(v[0], v[2]) / R - 0.55) / 0.45);
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j < n; j++) {
        const a = at(i, j);
        const b = at(i, j + 1);
        p.seg(a, b, 0.5 * Math.min(fade(a), fade(b)), "grid");
        const c = at(j, i);
        const d = at(j + 1, i);
        p.seg(c, d, 0.5 * Math.min(fade(c), fade(d)), "grid");
      }
    }
    let x = 1.3;
    let z = -1.2;
    const eps = 1e-3;
    const path = [];
    for (let k = 0; k < 60; k++) {
      path.push([x, f(x, z) + 0.03, z]);
      const gx = (f(x + eps, z) - f(x - eps, z)) / (2 * eps);
      const gz = (f(x, z + eps) - f(x, z - eps)) / (2 * eps);
      x -= 0.35 * gx;
      z -= 0.35 * gz;
    }
    for (let k = 0; k < path.length - 1; k++) {
      p.seg(path[k], path[k + 1], 1, "path");
      if (k % 2 === 0) p.pulse(path[k], path[k + 1], 0.08, 0.9, -k * 0.06);
    }
    p.node(path[path.length - 1], 0.22, 0, 0);
    p.node(path[0], 0.1, 1, 0.3);
    const o = [-R - 0.1, -0.75, -R - 0.1];
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((ax, ai) => {
      const length = ai === 1 ? 1.4 : 2 * R + 0.2;
      p.seg(o, add(o, scale3(ax, length)), 0.8, "axes");
      for (let t = 0.4; t < length; t += 0.4) {
        const q = add(o, scale3(ax, t));
        const tick = ai === 1 ? [0.06, 0, 0] : [0, 0.06, 0];
        p.seg(sub(q, tick), add(q, tick), 0.6, "axes");
      }
    });
    p.quad("l_loss", [o[0] + 0.05, o[1] + 1.6, o[2]], 0.22, ACCENT_LIGHT, 0.75);
    return p.L;
  },

  // Full-stack system diagram: client → gateway → services → database / cache.
  architecture: (rand) => {
    const p = parts();
    const nodes = {
      client: [-1.6, 0.45, 0],
      gateway: [-0.6, 0, 0.25],
      auth: [0.4, 0.75, -0.2],
      inference: [0.55, 0, 0.45],
      api: [0.4, -0.75, 0],
      postgres: [1.55, -0.35, 0],
      cache: [1.45, 0.65, -0.3],
    };
    const edges = [
      ["client", "gateway"], ["gateway", "auth"], ["gateway", "inference"], ["gateway", "api"],
      ["auth", "postgres"], ["api", "postgres"], ["inference", "cache"], ["inference", "postgres"],
    ];
    edges.forEach(([a, b]) => {
      p.seg(nodes[a], nodes[b], 0.7);
      p.pulse(nodes[a], nodes[b], 0.1, 0.35 + rand() * 0.2, rand());
      p.pulse(nodes[b], nodes[a], 0.07, 0.25 + rand() * 0.2, rand());
    });
    Object.entries(nodes).forEach(([name, pos]) => {
      if (name === "postgres") {
        [-0.17, 0, 0.17].forEach((dy) => p.mesh("disc", add(pos, [0, dy, 0]), [0.26, 0.12, 0.26], ROSE));
      } else if (name === "cache") {
        p.mesh("gem", pos, 0.16, BERRY, 0.6);
      } else {
        p.mesh("cube", pos, 0.13, name === "client" ? ROSE : BERRY, 0.3);
      }
      p.quad(`l_${name}`, add(pos, [0, name === "postgres" ? -0.48 : -0.33, 0]), 0.13, MUTED, 0.8);
    });
    return p.L;
  },

  // Probability: normal distributions over a sampled histogram, two depth slices.
  distribution: () => {
    const p = parts();
    const g = (x, mu, s) => Math.exp(-((x - mu) ** 2) / (2 * s * s));
    const base = -0.6;
    p.seg([-1.7, base, 0], [1.7, base, 0], 0.8, "axes");
    p.seg([-1.7, base, 0], [-1.7, base + 1.5, 0], 0.8, "axes");
    const bins = 15;
    for (let i = 0; i < bins; i++) {
      const x0 = -1.5 + (i * 3) / bins;
      const x1 = x0 + 3 / bins - 0.03;
      const h = 1.2 * g((x0 + x1) / 2, 0, 0.5) * (0.85 + 0.3 * Math.abs(Math.sin(i * 12.9898)));
      p.seg([x0, base, 0], [x0, base + h, 0], 0.45, "grid");
      p.seg([x0, base + h, 0], [x1, base + h, 0], 0.45, "grid");
      p.seg([x1, base + h, 0], [x1, base, 0], 0.45, "grid");
    }
    for (const [z, mu, s, layer] of [[0.02, 0, 0.5, "path"], [-0.5, 0.45, 0.38, "main"]]) {
      let prev = null;
      for (let k = 0; k <= 64; k++) {
        const x = -1.6 + (k / 64) * 3.2;
        const v = [x, base + 1.25 * g(x, mu, s), z];
        if (prev) {
          p.seg(prev, v, layer === "path" ? 1 : 0.5, layer);
          if (layer === "path" && k % 4 === 0) p.pulse(prev, v, 0.08, 0.5, -k * 0.015);
        }
        prev = v;
      }
    }
    p.quad("l_dist", [0.95, base + 1.15, 0], 0.2, ACCENT_LIGHT, 0.8);
    return p.L;
  },

  // LLM attention weights as a live heatmap.
  heatmap: () => {
    const p = parts();
    p.quad(null, [0, 0, 0], 2, ACCENT, 1, 1, 2);
    p.quad("l_attn", [0, -1.22, 0], 0.16, MUTED, 0.8);
    return p.L;
  },

  glyph: (rand, o) => {
    const p = parts();
    p.quad(o.cell, [0, 0, 0], 1, o.tint || ACCENT_LIGHT, 1);
    return p.L;
  },
};

/* ------------------------------------------------------------ composition */
// Each group belongs to a page section (`at`, a CSS selector): an object sits
// at screen position (nx, ny) when that section is centred in the viewport.
// depth: distance from the camera (parallax layer). Objects hug the edges so
// centred content stays clean. motion: "spin" turns continuously, "sway" rocks
// gently so text panels stay readable. lite: kept on small/touch screens.
const OBJECTS = [
  // hero: a neural network framing the name, code + maths accents
  { at: "#about", type: "network", nx: 0.72, ny: 0.52, depth: 14, scale: 1.3, alpha: 0.85, motion: "spin", speed: 0.07, tilt: [0.25, 0.1], lite: true },
  { at: "#about", type: "glyph", cell: "tags", nx: -0.86, ny: 0.66, depth: 9, scale: 0.5, alpha: 0.5, motion: "sway", lite: true },
  { at: "#about", type: "glyph", cell: "sigma", nx: 0.1, ny: -0.82, depth: 12, scale: 0.4, alpha: 0.4, motion: "sway" },
  { at: "#about", type: "glyph", cell: "sum", nx: 0.94, ny: -0.45, depth: 16, scale: 0.85, alpha: 0.28, motion: "sway", tint: ACCENT },
  // qualifications: optimisation + tooling
  { at: "#portfolio .a2", type: "loss", nx: -0.82, ny: -0.1, depth: 10, scale: 1.1, alpha: 0.8, motion: "spin", speed: 0.05, tilt: [0.42, 0], lite: true },
  { at: "#portfolio .a2", type: "glyph", cell: "terminal", nx: 0.84, ny: 0.3, depth: 10, scale: 1, alpha: 0.5, motion: "sway" },
  // certifications: AI / LLMs
  { at: "#portfolio .a3", type: "brain", nx: 0.84, ny: 0.05, depth: 10, scale: 1, alpha: 0.85, motion: "spin", speed: 0.06, tilt: [0.2, 0.15], lite: true },
  { at: "#portfolio .a3", type: "heatmap", nx: -0.86, ny: -0.25, depth: 11, scale: 0.7, alpha: 0.5, motion: "sway", tilt: [0, 0.05], lite: true },
  { at: "#portfolio .a3", type: "glyph", cell: "attn", nx: -0.78, ny: 0.62, depth: 12, scale: 0.36, alpha: 0.42, motion: "sway" },
  // projects: full-stack systems
  { at: "#projects", type: "architecture", nx: -0.82, ny: 0.05, depth: 10, scale: 0.92, alpha: 0.85, motion: "sway", amp: 0.5, tilt: [0.15, 0], lite: true },
  { at: "#projects", type: "glyph", cell: "code", nx: 0.84, ny: -0.3, depth: 10, scale: 0.9, alpha: 0.5, motion: "sway" },
  { at: "#projects", type: "glyph", cell: "braces", nx: 0.88, ny: 0.55, depth: 9, scale: 0.45, alpha: 0.5, motion: "sway", lite: true },
  // contact: probability + maths
  { at: "#contact", type: "distribution", nx: 0.8, ny: 0.3, depth: 10, scale: 0.95, alpha: 0.8, motion: "sway", amp: 0.45, lite: true },
  { at: "#contact", type: "glyph", cell: "parens", nx: -0.86, ny: 0.45, depth: 9, scale: 0.45, alpha: 0.45, motion: "sway", lite: true },
  { at: "#contact", type: "glyph", cell: "bayes", nx: -0.6, ny: -0.6, depth: 13, scale: 0.32, alpha: 0.36, motion: "sway" },
  { at: "#contact", type: "glyph", cell: "nabla", nx: -0.94, ny: -0.1, depth: 17, scale: 0.85, alpha: 0.22, motion: "sway", tint: ACCENT },
];

// Global strength of the scene: kept low so content always dominates.
const INTENSITY = 0.7;
const FOV = (40 * Math.PI) / 180;
const TAN = Math.tan(FOV / 2);
const LOOK_DEPTH = 14;

const LINE_STYLE = {
  main: { color: ACCENT, alpha: 0.55 },
  inner: { color: ACCENT_LIGHT, alpha: 0.5 },
  grid: { color: ACCENT, alpha: 0.5 },
  path: { color: ACCENT_LIGHT, alpha: 1 },
  axes: { color: MUTED, alpha: 0.55 },
};

const compile = (gl, vs, fs) => {
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const u = {};
  const nu = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < nu; i++) {
    const { name } = gl.getActiveUniform(program, i);
    u[name] = gl.getUniformLocation(program, name);
  }
  const a = {};
  const na = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);
  for (let i = 0; i < na; i++) {
    const { name } = gl.getActiveAttrib(program, i);
    a[name] = gl.getAttribLocation(program, name);
  }
  return { program, u, a };
};

export const createScene = (canvas, { onReady } = {}) => {
  const mm = (q) => typeof window.matchMedia === "function" && window.matchMedia(q).matches;
  const reduceMotion = mm("(prefers-reduced-motion: reduce)");
  const lite = mm("(pointer: coarse)") || window.innerWidth < 760;
  const finePointer = mm("(hover: hover) and (pointer: fine)");

  let gl = null;
  try {
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: !lite, depth: true, powerPreference: "low-power" });
  } catch (e) {
    gl = null;
  }
  if (!gl) return null;

  let progs;
  try {
    progs = {
      mesh: compile(gl, MESH_VS, MESH_FS),
      line: compile(gl, LINE_VS, LINE_FS),
      point: compile(gl, POINT_VS, POINT_FS),
      quad: compile(gl, QUAD_VS, QUAD_FS),
    };
  } catch (e) {
    return null;
  }

  const buffers = [];
  const upload = (data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    buffers.push(b);
    return b;
  };

  // text atlas -> texture
  const atlas = buildAtlas(lite ? 0.5 : 1);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  atlas.canvas.width = 0; // release the 2D backing store
  atlas.canvas.height = 0;

  const quadBuf = upload(new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]));

  const geoCache = {};
  const geometryFor = (key) => {
    if (!geoCache[key]) {
      const g = GEOMETRY[key]();
      geoCache[key] = { pos: upload(g.positions), nrm: upload(g.normals), count: g.positions.length / 3 };
    }
    return geoCache[key];
  };

  const rand = rng(20260613);
  const objects = OBJECTS.filter((o) => !lite || o.lite)
    .map((o, i) => {
      const L = BUILDERS[o.type](rand, o);
      return {
        ...o,
        scale: lite ? o.scale * 0.72 : o.scale,
        alpha: o.alpha * INTENSITY * (lite ? 0.72 : 1),
        nx: lite ? Math.sign(o.nx) * Math.min(Math.abs(o.nx) * 0.85, 0.8) : o.nx,
        tilt: o.tilt || [0, 0],
        phase: i * 1.37,
        pos: [0, 0, 0],
        lines: Object.entries(L.lines).map(([layer, arr]) => ({ ...LINE_STYLE[layer], buf: upload(new Float32Array(arr)), count: arr.length / 4 })),
        nodes: L.nodes.length ? { buf: upload(new Float32Array(L.nodes)), count: L.nodes.length / 10 } : null,
        meshes: L.meshes.map((m) => ({ ...m, geom: geometryFor(m.geo) })),
        quads: L.quads.map((q) => {
          const cell = q.cell ? atlas.cells[q.cell] : null;
          const w = q.w || (cell ? q.h * cell.aspect : q.h);
          return { ...q, rect: cell ? [cell.u0, cell.v0, cell.u1, cell.v1] : [0, 0, 1, 1], size: [w, q.h, 1] };
        }),
      };
    })
    .sort((a, b) => b.depth - a.depth);

  // ambient "data dust"
  const DUST = lite ? 50 : 120;
  const dustUnit = Array.from({ length: DUST }, () => [Math.random() * 2 - 1, Math.random(), 7 + Math.random() * 24, Math.random()]);
  const dustAttr = new Float32Array(DUST * 10);
  const dustBuf = gl.createBuffer();
  buffers.push(dustBuf);

  // ----- layout (depends on viewport + page height)
  let proj = null;
  let pxScale = 1;
  let k = 0; // world units of camera travel per scrolled pixel

  const layout = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5);
    const w = canvas.clientWidth;
    const h0 = canvas.clientHeight;
    if (!w || !h0) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h0 * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const aspect = w / h0;
    proj = perspective(FOV, aspect, 0.1, 80);
    pxScale = canvas.height / (2 * TAN);
    k = (0.9 * 2 * 10 * TAN) / h0; // the depth-10 layer moves at ~90% of scroll speed

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    for (const o of objects) {
      const el = document.querySelector(o.at);
      let anchor = 0;
      if (el) {
        const r = el.getBoundingClientRect();
        anchor = Math.min(maxScroll, Math.max(0, r.top + window.scrollY + r.height / 2 - h0 / 2));
      }
      const h = 2 * o.depth * TAN;
      o.pos = [(o.nx * h * aspect) / 2, -anchor * k + (o.ny * h) / 2, -o.depth];
      o.reach = h * 0.75 + o.scale * 2; // vertical visibility margin
    }
    const span = maxScroll * k;
    for (let i = 0; i < DUST; i++) {
      const [ux, uy, depth, s] = dustUnit[i];
      const h = 2 * depth * TAN;
      dustAttr.set([(ux * h * aspect * 1.1) / 2, h / 2 - uy * (span + h), -depth, 0, 0, 0, s, 0, 0.035 + 0.05 * s, 0], i * 10);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dustAttr, gl.STATIC_DRAW);
  };

  // ----- input: plain numbers read by the frame loop, no React involvement
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (finePointer && !reduceMotion) window.addEventListener("pointermove", onPointer, { passive: true });

  let camY = 0;

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const bindNodeAttribs = (P, buf) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(P.a.aA, 3, gl.FLOAT, false, 40, 0);
    gl.vertexAttribPointer(P.a.aB, 3, gl.FLOAT, false, 40, 12);
    gl.vertexAttribPointer(P.a.aP, 4, gl.FLOAT, false, 40, 24);
  };

  const WORLD = compose(IDENTITY_R, 1, [0, 0, 0]);

  const render = (time) => {
    if (!proj) return;
    const t = reduceMotion ? 0 : time / 1000;

    pointer.sx = lerp(pointer.sx, pointer.x, 0.045);
    pointer.sy = lerp(pointer.sy, pointer.y, 0.045);
    if (!reduceMotion) camY = lerp(camY, -window.scrollY * k, 0.14);

    const eye = [pointer.sx * 0.9, camY - pointer.sy * 0.6, 0];
    const view = lookAt(eye, [0, camY, -LOOK_DEPTH], [0, 1, 0]);
    const light = [-0.55 + pointer.sx * 0.35, 0.8 - pointer.sy * 0.25, 0.55];

    // per-object transforms; skip anything far off screen
    const visible = [];
    for (const o of objects) {
      if (Math.abs(o.pos[1] - camY) > o.reach) continue;
      const ry =
        o.motion === "spin"
          ? o.phase + t * o.speed + pointer.sx * 0.3
          : Math.sin(t * 0.25 + o.phase) * (o.amp || 0.3) + pointer.sx * 0.15;
      const rx = o.tilt[0] + Math.sin(t * 0.2 + o.phase) * 0.06 - pointer.sy * 0.12;
      o.R = rotation(rx, ry, o.tilt[1]);
      o.M = compose(o.R, o.scale, [o.pos[0], o.pos[1] + Math.sin(t * 0.5 + o.phase) * 0.14, o.pos[2]]);
      visible.push(o);
    }

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // 1) solid shapes (depth pre-pass so translucent shapes never self-blend)
    const M = progs.mesh;
    gl.useProgram(M.program);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(true);
    gl.uniformMatrix4fv(M.u.uView, false, view);
    gl.uniformMatrix4fv(M.u.uProj, false, proj);
    gl.uniform3fv(M.u.uCam, eye);
    gl.uniform3fv(M.u.uLight, light);
    gl.uniform3fv(M.u.uRim, ACCENT_LIGHT);
    gl.enableVertexAttribArray(M.a.aPos);
    gl.enableVertexAttribArray(M.a.aNormal);
    for (const o of visible) {
      for (const m of o.meshes) {
        const r = m.spin ? rotation(t * m.spin, t * m.spin * 1.3, 0) : IDENTITY_R;
        gl.uniformMatrix4fv(M.u.uModel, false, mul4(o.M, compose(r, m.size, m.pos)));
        gl.uniformMatrix3fv(M.u.uRot, false, mul3(o.R, r));
        gl.uniform3fv(M.u.uBase, m.base);
        gl.uniform1f(M.u.uAlpha, o.alpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.geom.pos);
        gl.vertexAttribPointer(M.a.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.geom.nrm);
        gl.vertexAttribPointer(M.a.aNormal, 3, gl.FLOAT, false, 0, 0);
        gl.colorMask(false, false, false, false);
        gl.depthFunc(gl.LESS);
        gl.drawArrays(gl.TRIANGLES, 0, m.geom.count);
        gl.colorMask(true, true, true, true);
        gl.depthFunc(gl.LEQUAL);
        gl.drawArrays(gl.TRIANGLES, 0, m.geom.count);
      }
    }
    gl.depthFunc(gl.LESS);
    gl.disableVertexAttribArray(M.a.aNormal);
    gl.disableVertexAttribArray(M.a.aPos);
    gl.disable(gl.CULL_FACE);

    // everything below is translucent: depth-tested, no depth writes
    gl.depthMask(false);

    // 2) connections, wireframes, axes
    const Ln = progs.line;
    gl.useProgram(Ln.program);
    gl.uniformMatrix4fv(Ln.u.uView, false, view);
    gl.uniformMatrix4fv(Ln.u.uProj, false, proj);
    gl.enableVertexAttribArray(Ln.a.aPos);
    gl.enableVertexAttribArray(Ln.a.aAlpha);
    for (const o of visible) {
      if (!o.lines.length) continue;
      gl.uniformMatrix4fv(Ln.u.uModel, false, o.M);
      for (const l of o.lines) {
        gl.uniform3fv(Ln.u.uColor, l.color);
        gl.uniform1f(Ln.u.uAlpha, l.alpha * o.alpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, l.buf);
        gl.vertexAttribPointer(Ln.a.aPos, 3, gl.FLOAT, false, 16, 0);
        gl.vertexAttribPointer(Ln.a.aAlpha, 1, gl.FLOAT, false, 16, 12);
        gl.drawArrays(gl.LINES, 0, l.count);
      }
    }
    gl.disableVertexAttribArray(Ln.a.aAlpha);
    gl.disableVertexAttribArray(Ln.a.aPos);

    // 3) holographic panels: code, terminal, equations, heatmap
    const Q = progs.quad;
    gl.useProgram(Q.program);
    gl.uniformMatrix4fv(Q.u.uView, false, view);
    gl.uniformMatrix4fv(Q.u.uProj, false, proj);
    gl.uniform1f(Q.u.uTime, t);
    gl.uniform3fv(Q.u.uLow, PLUM);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(Q.u.uTex, 0);
    gl.enableVertexAttribArray(Q.a.aXY);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.vertexAttribPointer(Q.a.aXY, 2, gl.FLOAT, false, 0, 0);
    for (const o of visible) {
      for (const q of o.quads) {
        gl.uniformMatrix4fv(Q.u.uModel, false, mul4(o.M, compose(IDENTITY_R, q.size, q.pos)));
        gl.uniform4fv(Q.u.uRect, q.rect);
        gl.uniform3fv(Q.u.uTint, q.tint);
        gl.uniform1f(Q.u.uAlpha, q.alpha * o.alpha);
        gl.uniform1f(Q.u.uMode, q.mode);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    gl.disableVertexAttribArray(Q.a.aXY);

    // 4) neurons, data pulses and ambient dust
    const P = progs.point;
    gl.useProgram(P.program);
    gl.uniformMatrix4fv(P.u.uView, false, view);
    gl.uniformMatrix4fv(P.u.uProj, false, proj);
    gl.uniform1f(P.u.uTime, t);
    gl.uniform1f(P.u.uPx, pxScale);
    gl.uniform3fv(P.u.uLight, light);
    gl.uniform3fv(P.u.uGlow, GLOW);
    gl.uniform3fv(P.u.uColor, ROSE);
    gl.enableVertexAttribArray(P.a.aA);
    gl.enableVertexAttribArray(P.a.aB);
    gl.enableVertexAttribArray(P.a.aP);
    for (const o of visible) {
      if (!o.nodes) continue;
      gl.uniformMatrix4fv(P.u.uModel, false, o.M);
      gl.uniform1f(P.u.uScale, o.scale);
      gl.uniform1f(P.u.uAlpha, Math.min(1, o.alpha * 1.3));
      bindNodeAttribs(P, o.nodes.buf);
      gl.drawArrays(gl.POINTS, 0, o.nodes.count);
    }
    gl.uniformMatrix4fv(P.u.uModel, false, WORLD);
    gl.uniform1f(P.u.uScale, 1);
    gl.uniform1f(P.u.uAlpha, lite ? 0.35 : 0.42);
    bindNodeAttribs(P, dustBuf);
    gl.drawArrays(gl.POINTS, 0, DUST);
    gl.disableVertexAttribArray(P.a.aP);
    gl.disableVertexAttribArray(P.a.aB);
    gl.disableVertexAttribArray(P.a.aA);
    gl.depthMask(true);
  };

  // ----- loop: capped at 30fps on lite devices, paused when the tab is hidden
  let frame = 0;
  let last = 0;
  let readyFired = false;
  const ready = () => {
    if (!readyFired) {
      readyFired = true;
      onReady?.();
    }
  };
  const minDelta = lite ? 1000 / 31 : 0;
  const tick = (time) => {
    frame = requestAnimationFrame(tick);
    if (time - last < minDelta) return;
    last = time;
    render(time);
    ready();
  };
  const drawStatic = () => {
    render(0);
    ready();
  };
  const start = () => {
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  let lost = false;
  const onVisibility = () => (document.hidden || lost ? stop() : start());
  const onLost = (e) => {
    e.preventDefault();
    lost = true;
    stop();
    canvas.classList.remove("is-ready");
  };

  let resizeFrame = 0;
  const onResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      layout();
      if (reduceMotion) drawStatic();
    });
  };
  // page height changes as images load: re-anchor objects along it
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(onResize) : null;
  ro?.observe(document.body);
  window.addEventListener("resize", onResize);
  canvas.addEventListener("webglcontextlost", onLost);

  layout();
  camY = reduceMotion ? 0 : -window.scrollY * k;
  if (reduceMotion) {
    drawStatic();
  } else {
    document.addEventListener("visibilitychange", onVisibility);
    start();
  }

  return () => {
    stop();
    cancelAnimationFrame(resizeFrame);
    ro?.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onLost);
    if (!lost) {
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteTexture(texture);
      Object.values(progs).forEach((p) => gl.deleteProgram(p.program));
    }
  };
};
