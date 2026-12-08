// HyperMotion — engine animasi 3D imperatif (tanpa React / R3F / Remotion).
// Fondasi: engine proyek sumber (template/src/engine/*.ts(x)).
// Semua animasi tetap fungsi murni dari waktu t (deterministik, seeded) —
// itu yang membuat engine ini cocok dengan model seek HyperFrames: render(t).
// Yang DIGANTI: JSX/R3F -> Three.js imperatif; ThreeCanvas/Stage -> renderer
// langsung + hf-seek; rantai pasca-proses (GTAO/Bloom/DOF) DISEDERHANAKAN
// (lihat buildStage di bawah + README). Yang DIPERTAHANKAN: semua matematika
// waktu, pose, kamera, caption, material prosedural, dan aset PNG wajah.
import * as THREE from "../assets/vendor/three.module.min.js";
import { RoundedBoxGeometry } from "../assets/vendor/RoundedBoxGeometry.js";

// ── util (dari util.ts, verbatim) ────────────────────────────────────────────
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const pop = (t) => {
  const x = clamp(t);
  const c1 = 1.9, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const v3lerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** Smooth pseudo-noise dari jumlah sinus (handheld deterministik). */
export const wobble = (t, seed) =>
  Math.sin(t * 1.31 + seed) * 0.5 + Math.sin(t * 2.17 + seed * 1.7) * 0.3 + Math.sin(t * 3.73 + seed * 2.3) * 0.2;

// ── geo (dari geo.ts) ────────────────────────────────────────────────────────
const geoStore = new Map();
export const cached = (key, make) => {
  const hit = geoStore.get(key);
  if (hit) return hit;
  const g = make();
  geoStore.set(key, g);
  return g;
};
/** Kotak bersudut bulat (ciri khas balok plastik). */
export const box = (w, h, d, r = 0.04, seg = 2) => {
  const rr = Math.max(0.0001, Math.min(r, w * 0.49, h * 0.49, d * 0.49));
  return cached(`b|${w}|${h}|${d}|${rr}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, rr));
};
export const cyl = (rt, rb, h, seg = 32, open = false, ts = 0, tl = Math.PI * 2) =>
  cached(`c|${rt}|${rb}|${h}|${seg}|${open}|${ts}|${tl}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, ts, tl));
export const sphere = (r, ws = 32, hs = 16, phiLen = Math.PI * 2, thetaLen = Math.PI) =>
  cached(`s|${r}|${ws}|${hs}|${phiLen}|${thetaLen}`, () => new THREE.SphereGeometry(r, ws, hs, 0, phiLen, 0, thetaLen));
export const torus = (R, r, rs = 8, ts = 48, arc = Math.PI * 2) =>
  cached(`t|${R}|${r}|${rs}|${ts}|${arc}`, () => new THREE.TorusGeometry(R, r, rs, ts, arc));
export const planeGeo = (w, d, sx = 1, sz = 1) =>
  cached(`plane${w},${d},${sx},${sz}`, () => {
    const g = new THREE.PlaneGeometry(w, d, sx, sz);
    g.rotateX(-Math.PI / 2);
    return g;
  });

// ── helper kecil: mesh dengan bayangan ───────────────────────────────────────
export const S = { castShadow: true, receiveShadow: true };
/** Buat mesh; pos/rot/scale opsional; opts {cast, recv, layers}. */
export function M(geo, mat, pos = [0, 0, 0], opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (opts.rot) m.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  if (opts.scale) m.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.recv ?? true;
  if (opts.layers !== undefined) m.layers.set(opts.layers);
  return m;
}
export function G(pos = [0, 0, 0], rot = null, scale = null) {
  const g = new THREE.Group();
  if (pos) g.position.set(pos[0], pos[1], pos[2]);
  if (rot) g.rotation.set(rot[0], rot[1], rot[2]);
  if (scale) g.scale.set(scale[0], scale[1], scale[2]);
  return g;
}

// ── mats (dari mats.ts, verbatim — pelukis tekstur kanvas prosedural) ────────
const mats = new Map();
/** Flat smooth plastic, tampilan balok-avatar. */
export const plastic = (color, rough = 0.5) => {
  const k = `p${color}${rough}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: rough, metalness: 0 });
    mats.set(k, m);
  }
  return m;
};
export const metal = (color, rough = 0.32) => {
  const k = `m${color}${rough}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: rough, metalness: 0.85 });
    mats.set(k, m);
  }
  return m;
};
export const glow = (color, intensity = 2) => {
  const k = `g${color}${intensity}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 0.6 });
    mats.set(k, m);
  }
  return m;
};

const texCache = new Map();
const canvasTex = (key, w, h, paint, seed = 7) => {
  let t = texCache.get(key);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  paint(g, w, h, mulberry32(seed));
  t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
};
const shade = (hex, k) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};

const cobble = (g, w, h, r) => {
  g.fillStyle = "#6f655a";
  g.fillRect(0, 0, w, h);
  const n = 11;
  const cs = w / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const cx = (x + 0.5 + (y % 2) * 0.5) * cs + (r() - 0.5) * cs * 0.25;
      const cy = (y + 0.5) * cs + (r() - 0.5) * cs * 0.25;
      const rx = cs * (0.38 + r() * 0.08), ry = cs * (0.36 + r() * 0.08);
      const base = ["#a39684", "#8f8270", "#b2a590", "#978a76", "#857a6b"][Math.floor(r() * 5)];
      for (const dx of [-w, 0, w]) {
        const grd = g.createRadialGradient(cx + dx - rx * 0.3, cy - ry * 0.3, 1, cx + dx, cy, rx * 1.1);
        grd.addColorStop(0, shade(base, 1.18));
        grd.addColorStop(1, shade(base, 0.72));
        g.fillStyle = grd;
        g.beginPath();
        g.ellipse(cx + dx, cy, rx, ry, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
};

const stoneBand = (g, w, h, r) => {
  g.fillStyle = "#8e8576";
  g.fillRect(0, 0, w, h);
  const rows = 8;
  const rh = h / rows;
  for (let y = 0; y < rows; y++) {
    const brick = y % 4 === 3;
    const bw = brick ? w / 10 : w / 4;
    const off = (y % 2) * bw * 0.5;
    for (let x = -1; x < w / bw + 1; x++) {
      const base = brick
        ? ["#9b4a33", "#8c3f2b", "#a85a3e"][Math.floor(r() * 3)]
        : ["#cbbf9f", "#bdb08f", "#d4c8a8", "#b6a886", "#c6b996"][Math.floor(r() * 5)];
      const x0 = x * bw + off;
      const grd = g.createLinearGradient(0, y * rh, 0, (y + 1) * rh);
      grd.addColorStop(0, shade(base, 1.08));
      grd.addColorStop(1, shade(base, 0.86));
      g.fillStyle = grd;
      g.fillRect(x0 + 2, y * rh + 2, bw - 4, rh - 4);
      g.fillStyle = "rgba(60,50,40,0.18)";
      for (let k = 0; k < 6; k++) g.fillRect(x0 + r() * bw, y * rh + r() * rh, 2 + r() * 4, 2 + r() * 3);
    }
  }
};

const planks = (g, w, h, r) => {
  const n = 6;
  for (let i = 0; i < n; i++) {
    const base = ["#8a5a33", "#7c4f2c", "#94633a", "#835530"][i % 4];
    g.fillStyle = base;
    g.fillRect(0, (i * h) / n, w, h / n);
    g.strokeStyle = "rgba(40,22,10,0.25)";
    g.lineWidth = 1.5;
    for (let k = 0; k < 9; k++) {
      const y = (i * h) / n + r() * (h / n);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 6, w * 0.7, y + (r() - 0.5) * 6, w, y);
      g.stroke();
    }
    g.fillStyle = "rgba(30,15,5,0.55)";
    g.fillRect(0, (i * h) / n, w, 3);
  }
};

const tiles = (g, w, h, r) => {
  const n = 4;
  const s = w / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 ? "#e8dcc4" : "#d8c7a6";
      g.fillRect(x * s, y * s, s, s);
      g.fillStyle = "#2f6f8f";
      g.save();
      g.translate(x * s + s / 2, y * s + s / 2);
      g.rotate(Math.PI / 4);
      g.fillRect(-s * 0.12, -s * 0.12, s * 0.24, s * 0.24);
      g.restore();
      g.strokeStyle = "rgba(90,70,50,0.35)";
      g.lineWidth = 3;
      g.strokeRect(x * s, y * s, s, s);
      void r;
    }
};

const carpet = (g, w, h, r) => {
  g.fillStyle = "#a3242b";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#e3b34c";
  g.lineWidth = w * 0.03;
  g.strokeRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88);
  g.strokeStyle = "#1f3f6b";
  g.lineWidth = w * 0.015;
  g.strokeRect(w * 0.12, h * 0.12, w * 0.76, h * 0.76);
  g.fillStyle = "#e3b34c";
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      g.save();
      g.translate(w * (0.25 + i * 0.125), h * (0.25 + j * 0.125));
      g.rotate(Math.PI / 4);
      g.fillRect(-w * 0.02, -w * 0.02, w * 0.04, w * 0.04);
      g.restore();
    }
  void r;
};

const grass = (g, w, h, r) => {
  g.fillStyle = "#58a43d";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = ["#4f9a36", "#62b046", "#4a8f33", "#6cbb4e"][Math.floor(r() * 4)];
    g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5);
  }
};

const sand = (g, w, h, r) => {
  g.fillStyle = "#cdb88a";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2000; i++) {
    g.fillStyle = ["#c2ad7e", "#d6c294", "#bba574"][Math.floor(r() * 3)];
    g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4);
  }
};

const roofTiles = (g, w, h, r) => {
  const rows = 8;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < 8; x++) {
      const base = ["#b5523a", "#a8492f", "#c06046"][Math.floor(r() * 3)];
      const x0 = (x + (y % 2) * 0.5) * (w / 8);
      const grd = g.createLinearGradient(0, (y * h) / rows, 0, ((y + 1) * h) / rows);
      grd.addColorStop(0, shade(base, 0.8));
      grd.addColorStop(1, shade(base, 1.1));
      g.fillStyle = grd;
      g.fillRect(x0 - w / 8, (y * h) / rows, w / 8 - 2, h / rows - 2);
      g.fillRect(x0, (y * h) / rows, w / 8 - 2, h / rows - 2);
    }
  }
};

const plaster = (g, w, h, r) => {
  g.fillStyle = "#efe2c6";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(150,120,80,${0.04 + r() * 0.05})`;
    g.fillRect(r() * w, r() * h, 3 + r() * 10, 3 + r() * 10);
  }
};

const ripple = (g, w, h, r) => {
  const img = g.createImageData(w, h);
  const ph = Array.from({ length: 6 }, () => [r() * 6.28, 1 + Math.floor(r() * 4), 1 + Math.floor(r() * 4)]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let dx = 0, dy = 0;
      for (const [p, fx, fy] of ph) {
        const a = ((x / w) * fx + (y / h) * fy) * Math.PI * 2 + p;
        dx += Math.cos(a) * fx * 0.12;
        dy += Math.cos(a) * fy * 0.12;
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + dx * 60;
      img.data[i + 1] = 128 + dy * 60;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
};

export const TEX = {
  cobble: () => canvasTex("cobble", 512, 512, cobble, 11),
  stone: () => canvasTex("stone", 512, 512, stoneBand, 21),
  planks: () => canvasTex("planks", 512, 512, planks, 31),
  tiles: () => canvasTex("tiles", 512, 512, tiles, 41),
  carpet: () => canvasTex("carpet", 512, 512, carpet, 51),
  grass: () => canvasTex("grass", 512, 512, grass, 61),
  sand: () => canvasTex("sand", 512, 512, sand, 71),
  roof: () => canvasTex("roof", 256, 256, roofTiles, 81),
  plaster: () => canvasTex("plaster", 256, 256, plaster, 91),
  ripple: () => {
    const t = canvasTex("ripple", 256, 256, ripple, 101);
    t.colorSpace = "";
    return t;
  },
};

/** Textured material; `rep` = texture repeats (cloned texture per key). */
export const textured = (name, rep, tint = "#ffffff", rough = 0.85) => {
  const k = `t${name}${rep}${tint}${rough}`;
  let m = mats.get(k);
  if (!m) {
    const base = TEX[name]();
    const t = base.clone();
    t.repeat.set(rep[0], rep[1]);
    t.needsUpdate = true;
    m = new THREE.MeshStandardMaterial({ map: t, color: new THREE.Color(tint), roughness: rough, metalness: 0 });
    mats.set(k, m);
  }
  return m;
};

const waterMats = new Map();
/** Blue game water; offset animated by the caller through `setWaterTime`. */
export const water = (color = "#2a86c8", rep = 8) => {
  const k = `${color}${rep}`;
  let m = waterMats.get(k);
  if (!m) {
    const n = TEX.ripple().clone();
    n.repeat.set(rep, rep);
    n.needsUpdate = true;
    m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.12, metalness: 0.05, normalMap: n, transparent: true, opacity: 0.93 });
    m.normalScale.set(0.35, 0.35);
    waterMats.set(k, m);
  }
  return m;
};
export const setWaterTime = (t) => {
  for (const m of waterMats.values()) {
    const n = m.normalMap;
    n.offset.set(t * 0.02, t * 0.013);
  }
};

// ── face (dari face.ts) ──────────────────────────────────────────────────────
// Kepala "kaleng" bulat; wajah stiker PNG dilukis di tekstur kepala.
export const HEAD = { r: 0.66, h: 1.24, cr: 0.3 };

const profile = (() => {
  const { r, h, cr } = HEAD;
  const raw = [];
  raw.push([0, 0]);
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 2 + (i / 12) * (Math.PI / 2);
    raw.push([r - cr + Math.cos(a) * cr, cr + Math.sin(a) * cr]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    raw.push([r - cr + Math.cos(a) * cr, h - cr + Math.sin(a) * cr]);
  }
  raw.push([0, h]);
  const seg = [0];
  for (let i = 1; i < raw.length; i++) seg.push(seg[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const L = seg[seg.length - 1];
  const N = 64;
  const out = [];
  for (let k = 0; k <= N; k++) {
    const s = (k / N) * L;
    let i = 1;
    while (i < seg.length - 1 && seg[i] < s) i++;
    const f = (s - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
    out.push(new THREE.Vector2(raw[i - 1][0] + (raw[i][0] - raw[i - 1][0]) * f, raw[i - 1][1] + (raw[i][1] - raw[i - 1][1]) * f));
  }
  const sMid = r - cr + (Math.PI / 2) * cr + (h / 2 - cr);
  return { pts: out, L, sMid };
})();

let headGeo = null;
export const headGeometry = () => {
  if (!headGeo) {
    headGeo = new THREE.LatheGeometry(profile.pts, 72, -Math.PI, Math.PI * 2);
    headGeo.translate(0, -HEAD.h / 2, 0);
  }
  return headGeo;
};

export const ALL_EXPRS = ["neutral", "smile", "grin", "shock", "determined", "angry", "cry", "calm", "worried", "smug", "think"];

const W = 2048;
const H = Math.round((W * profile.L) / (2 * Math.PI * HEAD.r));
const PX = W / (2 * Math.PI * HEAD.r);

const faceCache = new Map();
const faceImgs = new Map();
let facesPromise = null;

/** Preload semua PNG wajah sebelum render pertama (dipakai di buildReady). */
export const preloadFaces = () =>
  (facesPromise ??= Promise.all(
    ALL_EXPRS.map(
      (expr) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            faceImgs.set(expr, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = new URL(`../assets/faces/${expr}.png`, import.meta.url).href;
        }),
    ),
  ).then(() => undefined));

/** Material kepala dengan wajah dilukis. */
export const faceMaterial = (skin, expr) => {
  const key = skin + expr;
  const hit = faceCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = skin;
  g.fillRect(0, 0, W, H);
  const cx = W / 2;
  const cy = H - (profile.sMid - 0.02) * PX;
  const u = (n) => n * PX;
  const img = faceImgs.get(expr);
  if (img) {
    const size = u(1.05);
    g.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: tex, color: new THREE.Color("#ffffff"), roughness: 0.5, metalness: 0 });
  faceCache.set(key, m);
  return m;
};

// ── faces modular (paket faces/, pack.json: [mata, mulut, decal]) ────────────
// Bagian wajah adalah sprite seukuran wajah (420×420, fitur di posisi relatif
// yang benar) — jadi komposisinya cukup digambar bertumpuk di rect yang sama
// dengan PNG utuh: mata → mulut → decal. Fallback ke PNG utuh bila pack
// belum ter-load (supaya tidak pernah ada wajah setengah jadi).
let packJson = null;
let catalogJson = null;
const packImgCache = new Map(); // nama file -> HTMLImageElement (sudah load)
/** Peta kedip: file mata -> file mata saat kedip (dari catalog.json). */
const blinkMap = new Map(); // eyes file -> blink eyes file
/** Set mulut bicara per mood (dari catalog.json "talk"). */
const talkSets = {};
/** Preload PNG bagian wajah untuk ekspresi yang dipakai film (di buildReady).
 * `extraFiles`: file bagian (mata kedip & mulut bicara) yang bukan bagian
 * ekspresi bernama — ikut di-preload supaya override tidak pernah kosong. */
export const preloadFacePack = (names, extraFiles = []) => {
  const p = packJson
    ? Promise.resolve(packJson)
    : fetch(new URL("../assets/faces-pack/pack.json", import.meta.url))
      .then((r) => r.json())
      .then((j) => { packJson = j; return j; });
  const c = catalogJson
    ? Promise.resolve(catalogJson)
    : fetch(new URL("../assets/faces-pack/catalog.json", import.meta.url))
      .then((r) => r.json())
      .then((j) => {
        catalogJson = j;
        for (const e of Object.values(j.eyes ?? {})) if (e.file && e.blink && e.blink !== e.file) blinkMap.set(e.file, e.blink);
        Object.assign(talkSets, j.talk ?? {});
        return j;
      })
      .catch(() => null); // katalog opsional: tanpa dia, kedip/bicara nonaktif
  return Promise.all([p, c]).then(([pack]) => {
    const files = new Set(extraFiles);
    for (const n of names) for (const f of pack.faces[n] ?? []) if (f) files.add(f);
    return Promise.all([...files].map((f) => {
      if (packImgCache.has(f)) return Promise.resolve();
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { packImgCache.set(f, img); resolve(); };
        img.onerror = () => resolve();
        img.src = new URL(`../assets/faces-pack/${f}`, import.meta.url).href;
      });
    }));
  });
};
/** Material kepala dari komposisi pack; fallback ke PNG utuh bila belum siap.
 * `overrides`: { eyes?, mouth?, decal? } — ganti satu slot saja (untuk kedip /
 * mulut bicara); slot yang file override-nya belum ter-load memakai bagian
 * asli ekspresi, jadi wajah tidak pernah setengah jadi. */
export const packFaceMaterial = (skin, faceName, overrides = null) => {
  const ovKey = overrides ? JSON.stringify([overrides.eyes ?? null, overrides.mouth ?? null, overrides.decal ?? null]) : "";
  const key = `pack|${skin}|${faceName}|${ovKey}`;
  const hit = faceCache.get(key);
  if (hit) return hit;
  const parts = packJson?.faces?.[faceName];
  if (!parts || parts.some((f) => f && !packImgCache.has(f))) return faceMaterial(skin, faceName);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = skin;
  g.fillRect(0, 0, W, H);
  const cx = W / 2;
  const cy = H - (profile.sMid - 0.02) * PX;
  const u = (n) => n * PX;
  const size = u(1.05);
  const ov = [overrides?.eyes, overrides?.mouth, overrides?.decal];
  for (let i = 0; i < parts.length; i++) {
    const f = (ov[i] && packImgCache.has(ov[i])) ? ov[i] : parts[i];
    if (!f) continue;
    g.drawImage(packImgCache.get(f), cx - size / 2, cy - size / 2, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: tex, color: new THREE.Color("#ffffff"), roughness: 0.5, metalness: 0 });
  faceCache.set(key, m);
  return m;
};

// ── timeline ekspresi (pola asli konstantinopel/shots.tsx: exprAt) ───────────
// seq = [[detik, ekspresi], ...] (waktu T global / tl shot); yang berlaku =
// entri terakhir yang waktunya sudah lewat — hard-cut, tanpa blend (sesuai
// bahasa visual HyperMotion: ekspresi berganti tepat di kata VO yang relevan).
export const exprAt = (T, seq) => {
  let e = seq[0][1];
  for (const [t, x] of seq) if (T >= t) e = x;
  return e;
};
// Kedip: jendela 0,12 dtk tiap periode 3,6 dtk; fase dari seed supaya tiap
// avatar berkedip di waktu berbeda (tidak serentak — itu terlihat aneh).
// Dipakai bersama blinkEyesFor: mata ekspresi -> mata kedip, mulut tetap.
export const blinkOn = (t, seed) => {
  const P = 3.6, ph = (seed * 1.7) % P;
  return ((t - ph) % P + P) % P < 0.12;
};
/** File mata saat kedip untuk ekspresi ini (null = tidak ada / sama saja). */
export const blinkEyesFor = (faceName) => {
  const eyes = packJson?.faces?.[faceName]?.[0];
  const b = eyes ? blinkMap.get(eyes) : null;
  return b ?? null;
};
// Mood bicara per ekspresi (untuk mulut bicara; default "calm").
const FACE_TALK_MOOD = { determined: "calm", neutral: "calm", think: "calm", calm: "calm", shout: "angry", angry: "angry", mad: "angry", grin: "happy", smile: "happy", happy: "happy", laugh: "happy", epic: "happy", star: "happy", scared: "scared", shock: "scared", scream: "scared", sad: "sad", cry: "sad", worried: "scared", sweat: "scared" };
/** Mulut bicara di detik t untuk ekspresi ini: siklus mulut "talk" dari
 * catalog.json (~6 mulut/dtk, deterministik) — dipakai saat avatar
 * mengucapkan kata (caption/VO), mata tetap dari ekspresinya. */
export const talkMouthAt = (t, faceName) => {
  const set = talkSets[FACE_TALK_MOOD[faceName] ?? "calm"] ?? talkSets.calm;
  if (!set || !set.length) return null;
  return set[Math.floor(t * 6) % set.length];
};

// ── poses (dari poses.ts, verbatim) ──────────────────────────────────────────
export const REST = { la: [0, 0.05], ra: [0, 0.05], ll: 0, rl: 0, hy: 0, hp: 0, lean: 0, bob: 0 };
const P = (p) => ({ ...REST, ...p });
export const mixPose = (a, b, k) => ({
  la: [lerp(a.la[0], b.la[0], k), lerp(a.la[1], b.la[1], k)],
  ra: [lerp(a.ra[0], b.ra[0], k), lerp(a.ra[1], b.ra[1], k)],
  ll: lerp(a.ll, b.ll, k),
  rl: lerp(a.rl, b.rl, k),
  hy: lerp(a.hy, b.hy, k),
  hp: lerp(a.hp, b.hp, k),
  lean: lerp(a.lean, b.lean, k),
  bob: lerp(a.bob, b.bob, k),
  sit: lerp(a.sit ?? 0, b.sit ?? 0, k),
});
export const after = (t, a, b, at, d = 0.25) => mixPose(a, b, easeOut(clamp((t - at) / d)));
export const idle = (t, ph = 0) =>
  P({ la: [0.04 + Math.sin(t * 1.6 + ph) * 0.03, 0.06], ra: [0.04 - Math.sin(t * 1.6 + ph) * 0.03, 0.06], bob: Math.sin(t * 3.2 + ph) * 0.03, hy: Math.sin(t * 0.7 + ph) * 0.06 });
export const walk = (t, speed = 1, ph = 0) => {
  const s = Math.sin(t * 7 * speed + ph);
  return P({ la: [s * 0.7, 0.04], ra: [-s * 0.7, 0.04], ll: -s * 0.7, rl: s * 0.7, bob: Math.abs(Math.cos(t * 7 * speed + ph)) * 0.18 });
};
export const run = (t, ph = 0) => {
  const s = Math.sin(t * 11 + ph);
  return P({ la: [s * 1.1, 0.05], ra: [-s * 1.1, 0.05], ll: -s * 0.95, rl: s * 0.95, bob: Math.abs(Math.cos(t * 11 + ph)) * 0.35, lean: 0.12 });
};
export const cheer = (t, ph = 0) => {
  const s = Math.sin(t * 9 + ph);
  return P({ la: [2.7 + s * 0.2, 0.35], ra: [2.7 - s * 0.2, 0.35], bob: Math.max(0, Math.sin(t * 9 + ph)) * 0.6, hp: 0.15 });
};
export const point = (t, side = "r") => {
  const arm = [1.55 + Math.sin(t * 2) * 0.03, 0.1];
  return side === "r" ? P({ ra: arm, la: [0.05, 0.08], hy: -0.1 }) : P({ la: arm, ra: [0.05, 0.08], hy: 0.1 });
};
export const pointUp = (t) => P({ ra: [2.5 + Math.sin(t * 3) * 0.05, 0.15], la: [0.05, 0.08], hp: 0.2 });
export const armsCrossed = () => P({ la: [1.3, -0.75], ra: [1.3, -0.75] });
export const handsHips = () => P({ la: [0.25, 0.75], ra: [0.25, 0.75] });
export const explain = (t) =>
  P({ la: [1.0 + Math.sin(t * 4) * 0.25, 0.3], ra: [1.2 + Math.sin(t * 4 + 1.6) * 0.3, 0.25], bob: Math.sin(t * 4) * 0.04, hy: Math.sin(t * 1.2) * 0.12 });
export const think = (t) => P({ ra: [2.3, -0.55], la: [1.3, -0.75], hp: 0.1 + Math.sin(t * 1.5) * 0.03, hy: 0.15 });
export const shocked = (t) => P({ la: [1.0, 0.5], ra: [1.0, 0.5], lean: -0.12, bob: Math.max(0, Math.sin(t * 20)) * 0.06 * Math.max(0, 1 - t) });
export const pull = (t, ph = 0) => {
  const s = Math.sin(t * 5 + ph);
  return P({ la: [1.35 + s * 0.15, 0.05], ra: [1.35 + s * 0.15, -0.05], ll: 0.5 + s * 0.3, rl: -0.5 - s * 0.3, lean: -0.35, bob: -0.2 });
};
export const holdFlag = (t) => P({ ra: [1.55, 0.0], la: [0.1 + Math.sin(t * 1.6) * 0.03, 0.08] });
export const raiseFlag = (t) => P({ ra: [2.4, 0.1], la: [0.6, 0.3], hp: 0.25, bob: Math.max(0, Math.sin(t * 6)) * 0.15 });
export const sitPose = (t) => P({ sit: 1, la: [0.6, 0.1], ra: [0.6, 0.1], bob: Math.sin(t * 2) * 0.02 });
export const sitExplain = (t) => ({ ...explain(t), sit: 1, ll: 0, rl: 0 });
export const laugh = (t) => P({ la: [0.4, 0.5], ra: [0.4, 0.5], lean: -0.15 + Math.sin(t * 14) * 0.05, hp: 0.2, bob: Math.abs(Math.sin(t * 14)) * 0.12 });
export const fire = (t) => P({ ra: [1.45, 0.0], la: [0.3, 0.2], lean: 0.1, hy: Math.sin(t) * 0.05 });
export const baby = (t) => P({ la: [1.2 + Math.sin(t * 8) * 0.4, 0.4], ra: [1.2 - Math.sin(t * 8) * 0.4, 0.4], ll: Math.sin(t * 6) * 0.4, rl: -Math.sin(t * 6) * 0.4 });

// ── avatar (dari Avatar.tsx) ─────────────────────────────────────────────────
// Rig balok: torso 2×2×1, lengan & kaki 1×2×1, kepala "kaleng" + wajah stiker.
// Pivot: kaki di pinggul (y=2), lengan di bahu (y=4 relatif kaki), origin di kaki.
const R_BEVEL = 0.09;

function buildHat(o) {
  const c = o.hatColor ?? "#f4f1ea";
  const top = o.hatTop ?? "#c4262e";
  const g = G([0, HEAD.h / 2 - 0.12, 0]);
  const add = (geo, mat, pos, opts = {}) => g.add(M(geo, mat, pos, opts));
  switch (o.hat) {
    case "turbanBig": {
      g.scale.set(0.86, 0.86, 0.86);
      add(sphere(0.92, 40, 20), plastic(c, 0.7), [0, 0.48, 0], { scale: [1, 0.82, 1] });
      add(torus(0.7, 0.2, 14, 40), plastic(c, 0.7), [0, 0.12, 0], { rot: [Math.PI / 2, 0, 0] });
      add(cyl(0.26, 0.32, 0.5, 24), plastic(top, 0.55), [0, 1.18, 0]);
      add(sphere(0.12, 16, 8), metal("#e8c35a"), [0, 0.62, 0.86]);
      add(box(0.06, 0.42, 0.06, 0.02), plastic("#ffffff", 0.4), [0, 0.92, 0.84], { rot: [0.25, 0, 0] });
      return g;
    }
    case "turban": {
      add(sphere(0.8, 36, 18), plastic(c, 0.7), [0, 0.34, 0], { scale: [1, 0.7, 1] });
      add(torus(0.62, 0.16, 12, 36), plastic(c, 0.7), [0, 0.1, 0], { rot: [Math.PI / 2, 0, 0] });
      add(cyl(0.22, 0.28, 0.36, 24), plastic(top, 0.55), [0, 0.86, 0]);
      add(sphere(0.09, 16, 8), metal("#e8c35a"), [0, 0.46, 0.76]);
      return g;
    }
    case "turbanKid": {
      g.position.y = HEAD.h / 2 - 0.1;
      add(sphere(0.74, 32, 16), plastic(c, 0.7), [0, 0.22, 0], { scale: [1, 0.6, 1] });
      add(torus(0.62, 0.13, 12, 36), plastic(c, 0.7), [0, 0.06, 0], { rot: [Math.PI / 2, 0, 0] });
      add(cyl(0.2, 0.25, 0.26, 24), plastic(top, 0.55), [0, 0.62, 0]);
      return g;
    }
    case "turbanUlama": {
      add(cyl(0.72, 0.7, 0.42, 36), plastic(c, 0.75), [0, 0.2, 0]);
      add(torus(0.7, 0.13, 10, 36), plastic(c, 0.75), [0, 0.06, 0], { rot: [Math.PI / 2, 0, 0] });
      add(sphere(0.52, 28, 14, Math.PI * 2, Math.PI / 2), plastic(top, 0.6), [0, 0.4, 0]);
      return g;
    }
    case "bork": {
      g.position.y = HEAD.h / 2 - 0.15;
      add(cyl(0.7, 0.72, 0.36, 32), plastic(c, 0.7), [0, 0.15, 0]);
      add(cyl(0.5, 0.66, 0.9, 32), plastic(c, 0.7), [0, 0.72, -0.05], { rot: [-0.15, 0, 0] });
      add(box(0.9, 0.12, 1.9, 0.05), plastic(c, 0.7), [0, 1.05, -0.95], { rot: [-1.2, 0, 0] });
      add(box(0.34, 0.5, 0.08, 0.03), metal("#e2b84d"), [0, 0.45, 0.66]);
      return g;
    }
    case "helmet": {
      g.position.y = HEAD.h / 2 - 0.2;
      add(sphere(0.76, 32, 16, Math.PI * 2, Math.PI / 2), metal("#a8adb3", 0.35), [0, 0.06, 0]);
      add(cyl(0.8, 0.8, 0.12, 32), metal("#8d9297", 0.4), [0, 0.06, 0]);
      add(box(0.12, 0.5, 0.12, 0.03), metal("#a8adb3", 0.35), [0, 0.98, 0]);
      add(box(0.14, 0.42, 0.9, 0.06), plastic(o.hatTop ?? "#b3242a", 0.7), [0, 1.02, -0.1]);
      return g;
    }
    case "fez": {
      const f = G([0, HEAD.h / 2 + 0.2, 0]);
      f.add(M(cyl(0.42, 0.52, 0.55, 28), plastic(top, 0.6), [0, 0, 0]));
      return f;
    }
    default: {
      if (!o.hair) return null;
      const h = G([0, HEAD.h / 2 - 0.3, -0.03]);
      h.add(M(sphere(0.7, 28, 14, Math.PI * 2, Math.PI / 2), plastic(o.hair, 0.7), [0, 0, 0], { scale: [1, 0.9, 1.05] }));
      return h;
    }
  }
}

/** Kain bendera dari 5 strip berengsel (melambai ala game). */
export function buildFlagCloth(color = "#c8102e", w = 3.2, h = 2.0, emblem = true, pos = [0, 0, 0]) {
  const n = 5;
  const sw = w / n;
  const root = G(pos);
  const strips = [];
  let parent = root;
  for (let i = 0; i < n; i++) {
    const strip = G(i === 0 ? [0.08, 0, 0] : [sw, 0, 0]);
    strip.add(M(box(sw + 0.02, h, 0.07, 0.02), plastic(color, 0.7), [sw / 2, 0, 0], { cast: true, recv: false }));
    if (emblem && i === 2) {
      const em = G([sw / 2, 0, 0]);
      em.add(M(torus(0.42, 0.11, 8, 28, Math.PI * 1.5), plastic("#ffffff", 0.6), [-0.05, 0, 0.05], { rot: [0, 0, Math.PI * 0.5] }));
      em.add(M(box(0.24, 0.24, 0.08, 0.02), plastic("#ffffff", 0.6), [0.35, 0, 0.05], { rot: [0, 0, Math.PI / 4] }));
      strip.add(em);
    }
    parent.add(strip);
    strips.push(strip);
    parent = strip;
  }
  return {
    group: root,
    update(t) {
      for (let i = 0; i < n; i++) strips[i].rotation.y = Math.sin(t * 5 - i * 0.9) * 0.22;
    },
  };
}

/** Bendera merah Ottoman di tiang yang dipegang tangan kanan; melambai dengan t. */
export function buildFlag(color = "#c8102e", pole = 7) {
  const root = G([0, -1.85, 0.25], [Math.PI / 2, 0, 0]);
  root.add(M(cyl(0.08, 0.08, pole, 10), plastic("#6b4a2b"), [0, pole / 2 - 1.2, 0]));
  root.add(M(sphere(0.18, 12, 8), metal("#e8c35a"), [0, pole - 1.1, 0], { cast: false, recv: false }));
  const cloth = buildFlagCloth(color, 3.2, 2.0, true, [0, pole - 2.1, 0]);
  root.add(cloth.group);
  return { group: root, update: (t) => cloth.update(t) };
}

/**
 * Bangun rig avatar. Kembalikan { group, pivots..., headMesh, outfit, setExpr, flag }.
 * opts: { expr="neutral", pos=[0,0,0], yaw=0, scale=1, holding="none", shadows=true }
 */
export function buildAvatar(o, opts = {}) {
  const expr = opts.expr ?? "neutral";
  const shadows = opts.shadows ?? true;
  const sh = (m) => { if (!shadows) { m.castShadow = false; m.receiveShadow = false; } return m; };
  const sleeve = o.sleeve ?? o.shirt;
  const group = G(opts.pos ?? [0, 0, 0], [0, opts.yaw ?? 0, 0]);
  if (opts.scale && opts.scale !== 1) group.scale.set(opts.scale, opts.scale, opts.scale);
  const bob = G();
  group.add(bob);
  // kaki (pivot di pinggul y=2)
  const mkLeg = (s) => {
    const leg = G([s * 0.5, 2, 0]);
    leg.add(sh(M(box(0.98, 2, 1, R_BEVEL), plastic(o.pants), [0, -1, 0])));
    if (o.shoes) leg.add(sh(M(box(1.0, 0.36, 1.06, 0.07), plastic(o.shoes), [0, -1.83, 0.02])));
    bob.add(leg);
    return leg;
  };
  const legL = mkLeg(-1);
  const legR = mkLeg(1);
  // badan (pivot di pinggul untuk lean)
  const torso = G([0, 2, 0]);
  bob.add(torso);
  torso.add(sh(M(box(2, 2, 1, R_BEVEL), plastic(o.shirt), [0, 1, 0])));
  if (o.trim) torso.add(sh(M(box(0.34, 2.0, 0.06, 0.02), plastic(o.trim), [0, 1, 0.51])));
  if (o.sash) torso.add(sh(M(box(2.06, 0.34, 1.06, 0.06), plastic(o.sash), [0, 0.25, 0])));
  if (o.robe) {
    torso.add(sh(M(box(2.1, 1.25, 1.12, 0.08), plastic(o.robe), [0, -0.5, 0])));
    if (o.trim) torso.add(sh(M(box(0.34, 1.2, 0.06, 0.02), plastic(o.trim), [0, -0.5, 0.58], { cast: false, recv: false })));
  }
  if (o.cape) torso.add(sh(M(box(2.1, 2.6, 0.16, 0.06), plastic(o.cape, 0.75), [0, 0.75, -0.62], { rot: [0.06, 0, 0] })));
  // lengan (pivot di bahu)
  const mkArm = (s) => {
    const arm = G([s * 1.5, 1.95, 0]);
    arm.add(sh(M(box(0.98, 2, 1, R_BEVEL), plastic(sleeve), [0, -0.98, 0])));
    if (o.sleeve && o.sleeve !== o.skin) arm.add(sh(M(box(1.0, 0.36, 1.02, 0.07), plastic(o.skin), [0, -1.8, 0])));
    torso.add(arm);
    return arm;
  };
  const armL = mkArm(-1);
  const armR = mkArm(1);
  let flag = null;
  const holding = opts.holding ?? "none";
  if (holding === "flag") {
    flag = buildFlag();
    armR.add(flag.group);
  } else if (holding === "sword") {
    const sw = G([0, -1.85, 0.2], [Math.PI / 2, 0, 0]);
    sw.add(sh(M(box(0.16, 2.6, 0.06, 0.02), metal("#d6dbe0", 0.2), [0, 1.4, 0])));
    sw.add(sh(M(box(0.7, 0.14, 0.2, 0.04), metal("#e2b84d"), [0, 0.1, 0])));
    armR.add(sw);
  } else if (holding === "scroll") {
    armL.add(sh(M(cyl(0.16, 0.16, 1.2, 16), plastic("#f0e2bc"), [0, -1.9, 0.35], { rot: [0, 0, Math.PI / 2] })));
  }
  // kepala
  const head = G([0, 2.0 + HEAD.h / 2 + 0.02, 0]);
  torso.add(head);
  head.add(sh(M(cyl(0.36, 0.4, 0.2, 20), plastic(o.skin), [0, -HEAD.h / 2 - 0.02, 0], { cast: false, recv: false })));
  const headMesh = sh(M(headGeometry(), opts.packExpr ? packFaceMaterial(o.skin, opts.packExpr) : faceMaterial(o.skin, expr), [0, 0, 0]));
  head.add(headMesh);
  if (o.beard) head.add(sh(M(box(1.0, 0.5, 0.34, 0.12), plastic(o.beard, 0.8), [0, -0.5, 0.52])));
  const hat = buildHat(o);
  if (hat) {
    hat.traverse((m) => { if (m.isMesh && !shadows) { m.castShadow = false; m.receiveShadow = false; } });
    head.add(hat);
  }
  const rig = { group, bob, legL, legR, torso, armL, armR, head, headMesh, outfit: o, flag, expr: opts.packExpr ?? expr };
  rig.setExpr = (e) => {
    if (e === rig.expr) return;
    rig.expr = e;
    rig.headMesh.material = faceMaterial(o.skin, e);
  };
  // setPackExpr(e, overrides?): ganti ekspresi + override satu slot (kedip /
  // mulut bicara). exprKey mencakup override supaya pergantian mata/mulut
  // sesaat tetap jalan meski nama ekspresinya sama.
  rig.exprKey = `${rig.expr}|`;
  rig.setPackExpr = (e, overrides = null) => {
    const k = `${e}|${overrides ? JSON.stringify([overrides.eyes ?? null, overrides.mouth ?? null, overrides.decal ?? null]) : ""}`;
    if (k === rig.exprKey) return;
    rig.expr = e;
    rig.exprKey = k;
    rig.headMesh.material = packFaceMaterial(o.skin, e, overrides);
  };
  return rig;
}

/** Terapkan Pose ke rig (dipanggil tiap frame dari t). */
export function applyPose(rig, pose) {
  const sit = pose.sit ?? 0;
  const legSit = (-sit * Math.PI) / 2;
  rig.bob.position.y = pose.bob - sit * 1.0;
  rig.legL.rotation.set(-pose.ll + legSit, 0, 0);
  rig.legR.rotation.set(-pose.rl + legSit, 0, 0);
  rig.torso.rotation.set(pose.lean, 0, 0);
  rig.armL.rotation.set(-pose.la[0], 0, -pose.la[1]);
  rig.armR.rotation.set(-pose.ra[0], 0, pose.ra[1]);
  rig.head.rotation.set(-pose.hp, pose.hy, 0);
  if (rig.flag) rig.flag.update(0); // pemanggil boleh mengeset flagT sendiri via rig.flag.update(t)
}

export const glint = glow;

// ── Cast (dari Avatar.tsx, verbatim) ─────────────────────────────────────────
export const CAST = {
  fatih: { skin: "#d9a273", shirt: "#b3141f", sleeve: "#b3141f", pants: "#2a2f45", shoes: "#3a2616", robe: "#b3141f", sash: "#e2b84d", trim: "#e2b84d", hat: "turbanBig", hatColor: "#f6f3ec", hatTop: "#b3141f" },
  fatihKid: { skin: "#dcaa7c", shirt: "#1f7a4d", pants: "#e9dfc6", shoes: "#5a3a1e", sash: "#e2b84d", hat: "turbanKid", hatColor: "#f6f3ec", hatTop: "#1f7a4d" },
  fatihOld: { skin: "#cf9a6c", shirt: "#7a1520", pants: "#2a2f45", shoes: "#3a2616", robe: "#7a1520", sash: "#e2b84d", trim: "#e2b84d", hat: "turbanBig", hatColor: "#f6f3ec", hatTop: "#7a1520", beard: "#d9d6cf" },
  baby: { skin: "#e3b38a", shirt: "#ffffff", pants: "#ffffff", hat: "none", hair: "#3a2414" },
  murad: { skin: "#c99063", shirt: "#1d4f8c", pants: "#2a2f45", shoes: "#3a2616", robe: "#1d4f8c", sash: "#e2b84d", trim: "#e2b84d", hat: "turbanBig", hatColor: "#f6f3ec", hatTop: "#1d4f8c", beard: "#2b1a10" },
  ulama: { skin: "#c48a5c", shirt: "#e9e2d0", pants: "#e9e2d0", shoes: "#5a3a1e", robe: "#e9e2d0", sash: "#2c6e49", hat: "turbanUlama", hatColor: "#ffffff", hatTop: "#2c6e49", beard: "#eeeeee" },
  vizier: { skin: "#d39d6e", shirt: "#4d2a7a", pants: "#2a2f45", shoes: "#3a2616", robe: "#4d2a7a", sash: "#e2b84d", hat: "turban", hatColor: "#ffffff", hatTop: "#4d2a7a", beard: "#3a2414" },
  janissary: { skin: "#d8a578", shirt: "#1f4fa3", pants: "#c8102e", shoes: "#e2b84d", sash: "#e2b84d", hat: "bork", hatColor: "#f4f1ea" },
  janissary2: { skin: "#b9814f", shirt: "#c8102e", pants: "#1f4fa3", shoes: "#e2b84d", sash: "#e2b84d", hat: "bork", hatColor: "#f4f1ea" },
  sailor: { skin: "#c9925f", shirt: "#ffffff", pants: "#1f4fa3", shoes: "#3a2616", sash: "#c8102e", hat: "fez", hatTop: "#c8102e" },
  guard: { skin: "#e2b48c", shirt: "#7d1e6e", sleeve: "#7d1e6e", pants: "#4a4e57", shoes: "#3a2616", sash: "#e2b84d", hat: "helmet", hatTop: "#7d1e6e", cape: "#7d1e6e", hair: "#3a2414" },
};

// ── parts (dari parts.tsx) ───────────────────────────────────────────────────
export function buildGround(tex = "grass", size = 900, rep = 90, tint = "#ffffff", y = 0, pos = [0, 0]) {
  const m = M(planeGeo(size, size), textured(tex, [rep, rep], tint, 0.95), [pos[0], y, pos[1]], { cast: false, recv: true });
  return m;
}
export function buildWater(w, d, pos, color, rep = 10) {
  return M(planeGeo(w, d), water(color, rep), pos, { cast: false, recv: true });
}
/** Tembok lurus sepanjang X dengan gigi benteng; `from`/`to` = rentang x. */
export function buildWall({ from, to, z, h, t, y = 0, skip, tint = "#ffffff" }) {
  const group = G();
  const parts = skip ? [[from, skip[0]], [skip[1], to]] : [[from, to]];
  const m = textured("stone", [1, 1], tint);
  for (const [a, b] of parts) {
    const len = b - a;
    if (len <= 0.1) continue;
    const mat = textured("stone", [len / 8, h / 8], tint);
    const n = Math.floor(len / 2.4);
    group.add(M(box(len, h, t, 0.05), mat, [(a + b) / 2, y + h / 2, z]));
    for (let k = 0; k < n; k++) {
      group.add(M(box(1.3, 1.3, t * 0.35, 0.05), m, [a + 1.2 + k * 2.4, y + h + 0.65, z + t * 0.32]));
    }
  }
  return group;
}
export function buildTower({ x, z, w, h, y = 0, round = false, tint = "#ffffff" }) {
  const group = G([x, y, z]);
  const mat = textured("stone", [w / 6, h / 8], tint);
  const m2 = textured("stone", [0.6, 0.3], tint);
  const merlons = 8;
  if (round) group.add(M(cyl(w / 2, w / 2 + 0.3, h, 24), mat, [0, h / 2, 0]));
  else group.add(M(box(w, h, w, 0.08), mat, [0, h / 2, 0]));
  group.add(M(box(w + 0.6, 0.6, w + 0.6, 0.05), mat, [0, h, 0]));
  for (let k = 0; k < merlons; k++) {
    const a = (k / merlons) * Math.PI * 2 + Math.PI / 8;
    const r = w / 2;
    group.add(M(box(1.2, 1.4, 1.2, 0.05), m2, [Math.cos(a) * r, h + 1, Math.sin(a) * r]));
  }
  for (const [k, f] of [0.35, 0.65].entries()) {
    group.add(M(box(0.4, 1.6, 0.2, 0.02), plastic("#2a2420", 0.9), [0, h * f, w / 2 + 0.02], { cast: false, recv: false }));
  }
  return group;
}
export function buildDome(r, pos, color = "#8fa3ad", drum = 0, finial = true) {
  const group = G(pos);
  if (drum > 0) group.add(M(cyl(r * 1.02, r * 1.02, drum, 32), textured("plaster", [3, 1]), [0, drum / 2, 0]));
  group.add(M(sphere(r, 40, 20, Math.PI * 2, Math.PI / 2), plastic(color, 0.45), [0, drum, 0]));
  if (finial) {
    const f = G([0, drum + r, 0]);
    f.add(M(cyl(r * 0.04, r * 0.04, r * 0.4, 8), metal("#e2b84d"), [0, r * 0.2, 0], { cast: false, recv: false }));
    f.add(M(torus(r * 0.09, r * 0.025, 6, 16, Math.PI * 1.5), metal("#e2b84d"), [0, r * 0.48, 0], { rot: [0, 0, Math.PI * 0.75], cast: false, recv: false }));
    group.add(f);
  }
  return group;
}
export function buildMinaret(pos, h, r = 1.1) {
  const group = G(pos);
  group.add(M(cyl(r, r * 1.1, h, 16), textured("plaster", [2, 6]), [0, h / 2, 0]));
  for (const f of [0.55, 0.8]) {
    group.add(M(cyl(r * 1.6, r * 1.3, 0.6, 16), textured("plaster", [2, 1]), [0, h * f, 0]));
  }
  group.add(M(cyl(0.01, r * 1.05, h * 0.18, 16), plastic("#6f8793", 0.45), [0, h + h * 0.09, 0]));
  return group;
}
export function buildHouse(pos, w, d, h, yaw = 0, wall = "#efe2c6") {
  const roofH = Math.min(w, d) * 0.45;
  const group = G(pos, [0, yaw, 0]);
  group.add(M(box(w, h, d, 0.05), textured("plaster", [w / 6, h / 6], wall), [0, h / 2, 0]));
  group.add(M(cyl(0.01, Math.max(w, d) * 0.74, roofH, 4), textured("roof", [2, 2]), [0, h + roofH / 2, 0], { rot: [0, Math.PI / 4, 0], scale: [w / Math.max(w, d), 1, d / Math.max(w, d)] }));
  group.add(M(box(1.2, 2.0, 0.1, 0.02), plastic("#5a3a1e"), [0, 1, d / 2 + 0.02]));
  if (h > 5) group.add(M(box(1.2, 1.2, 0.1, 0.02), plastic("#2f4f6f", 0.3), [w * 0.25, h * 0.7, d / 2 + 0.02]));
  return group;
}
/** Distrik rumah deterministik dalam persegi; lewati radius di sekitar `hole`. */
export function buildDistrict({ x0, x1, z0, z1, seed, y, hole }) {
  const r = mulberry32(seed);
  const group = G();
  for (let z = z0; z < z1; z += 9)
    for (let x = x0; x < x1; x += 9) {
      const px = x + r() * 3, pz = z + r() * 3;
      if (hole && Math.hypot(px - hole[0], pz - hole[1]) < hole[2]) continue;
      if (r() < 0.12) continue;
      const w = 4 + r() * 3, d = 4 + r() * 3, h = 3.5 + r() * 4;
      const yaw = (r() - 0.5) * 0.3;
      const wall = ["#efe2c6", "#e8d2b0", "#f3ead8", "#dfc9a3"][Math.floor(r() * 4)];
      group.add(buildHouse([px, y ? y(px, pz) : 0, pz], w, d, h, yaw, wall));
    }
  return group;
}
export function buildTent(pos, r = 3.5, color = "#f1e6cf", stripe = "#c8102e", yaw = 0) {
  const group = G(pos, [0, yaw, 0]);
  group.add(M(cyl(r, r, 2.6, 20), plastic(color, 0.8), [0, 1.3, 0]));
  group.add(M(cyl(r * 1.06, r * 1.06, 0.4, 20), plastic(stripe, 0.7), [0, 2.5, 0]));
  group.add(M(cyl(0.05, r * 1.12, r * 0.9, 20), plastic(color, 0.8), [0, 2.7 + r * 0.45, 0]));
  group.add(M(sphere(0.25, 12, 8), metal("#e2b84d"), [0, 2.8 + r * 0.9, 0], { cast: false, recv: false }));
  group.add(M(box(1.6, 2.2, 0.1, 0.02), plastic("#3a2a1a", 0.9), [0, 1.1, r - 0.02]));
  return group;
}
export function buildTree(pos, s = 1, kind = "round") {
  const group = G(pos, null, [s, s, s]);
  group.add(M(box(0.8, 3, 0.8, 0.08), plastic("#6b4a2b"), [0, 1.5, 0]));
  if (kind === "cypress") {
    group.add(M(cyl(0.2, 1.4, 7, 10), plastic("#2f6b34", 0.8), [0, 5.8, 0]));
  } else {
    group.add(M(box(3.6, 3, 3.6, 0.4), plastic("#4b9a3c", 0.8), [0, 4.4, 0]));
    group.add(M(box(2.4, 1.6, 2.4, 0.3), plastic("#56a845", 0.8), [0, 6.4, 0]));
  }
  return group;
}

// ── Kapal ────────────────────────────────────────────────────────────────────
const hullGeo = (L, W, H) =>
  cached(`hull${L},${W},${H}`, () => {
    const s = new THREE.Shape();
    s.moveTo(-L / 2, -W * 0.36);
    s.lineTo(L * 0.22, -W / 2);
    s.quadraticCurveTo(L * 0.45, -W * 0.4, L / 2 + 0.6, 0);
    s.quadraticCurveTo(L * 0.45, W * 0.4, L * 0.22, W / 2);
    s.lineTo(-L / 2, W * 0.36);
    s.lineTo(-L / 2, -W * 0.36);
    const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2);
    return g;
  });
/** Galai sepanjang +X (haluan di +X). Origin di tengah garis air. */
export function buildShip({ L = 18, sail = "#f4efe2", hull = "#7a4a26", flag = "#c8102e", t = 0, furled = false, oars = true } = {}) {
  const W = L * 0.28, H = 2.4;
  const group = G();
  group.add(M(hullGeo(L, W, H), textured("planks", [L / 8, 0.5], hull === "#7a4a26" ? "#ffffff" : hull), [0, -1.0, 0]));
  group.add(M(box(L * 0.8, 0.2, W * 0.7, 0.05), textured("planks", [L / 6, 1], "#d9b48a"), [-L * 0.05, H - 0.9, 0]));
  group.add(M(box(L * 0.18, 1.6, W * 0.66, 0.1), plastic("#6b4423"), [-L * 0.38, H - 0.1, 0]));
  group.add(M(box(L * 0.85, 0.3, 0.2, 0.05), plastic("#e2b84d", 0.5), [-L * 0.02, H - 0.6, W * 0.42], { cast: false, recv: false }));
  group.add(M(box(L * 0.85, 0.3, 0.2, 0.05), plastic("#e2b84d", 0.5), [-L * 0.02, H - 0.6, -W * 0.42], { cast: false, recv: false }));
  group.add(M(cyl(0.22, 0.28, L * 0.75, 10), plastic("#5a3a1e"), [L * 0.05, H - 0.9 + L * 0.375, 0]));
  group.add(M(box(0.24, 0.24, W * 1.3, 0.05), plastic("#5a3a1e"), [L * 0.05, H + L * 0.6, 0]));
  if (furled) {
    group.add(M(cyl(0.4, 0.4, W * 1.2, 10), plastic(sail, 0.85), [L * 0.05, H + L * 0.58, 0], { rot: [Math.PI / 2, 0, 0] }));
  } else {
    group.add(M(box(0.2, L * 0.42, W * 1.2, 0.1), plastic(sail, 0.85), [L * 0.12, H + L * 0.37, 0], { rot: [0, 0, -0.06 + Math.sin(t * 1.3) * 0.02] }));
  }
  const cloth = buildFlagCloth(flag, 2.4, 1.4, flag === "#c8102e", [L * 0.05, H + L * 0.75, 0]);
  group.add(cloth.group);
  if (oars) {
    for (let i = 0; i < 7; i++) {
      for (const s of [-1, 1]) {
        group.add(M(box(0.18, 0.18, W * 0.8, 0.04), plastic("#8a5a33"), [-L * 0.3 + i * L * 0.09, H - 1.4, s * W * 0.72], { rot: [s * 0.5, Math.sin(t * 3 + i * 0.4) * 0.25, 0], cast: true, recv: false }));
      }
    }
  }
  return { group, update: (tt) => cloth.update(tt) };
}

// ── Meriam ───────────────────────────────────────────────────────────────────
/** Bombard perunggu raksasa di dudukan kayu, laras sepanjang +Z. `recoil` 0..1. */
export function buildCannon(scale = 1) {
  const group = G(null, null, [scale, scale, scale]);
  group.add(M(box(5.6, 1.2, 12, 0.1), textured("planks", [1, 2]), [0, 0.6, -0.5]));
  for (const s of [-1, 1]) {
    group.add(M(box(0.8, 2.4, 9, 0.1), textured("planks", [1, 2], "#d8b890"), [s * 2.5, 2.2, -0.5]));
  }
  const barrel = G([0, 3.4, 0]);
  barrel.add(M(cyl(1.9, 1.7, 12, 32), metal("#b07a3a", 0.38), [0, 0, 1.5], { rot: [Math.PI / 2, 0, 0] }));
  barrel.add(M(cyl(2.2, 2.2, 0.8, 32), metal("#c38a45", 0.34), [0, 0, 7.3], { rot: [Math.PI / 2, 0, 0] }));
  barrel.add(M(cyl(2.05, 2.05, 0.6, 32), metal("#c38a45", 0.34), [0, 0, -1], { rot: [Math.PI / 2, 0, 0] }));
  barrel.add(M(cyl(1.3, 1.3, 0.3, 24), plastic("#1a1410", 0.9), [0, 0, 7.6], { rot: [Math.PI / 2, 0, 0] }));
  barrel.add(M(sphere(1.8, 24, 12), metal("#a06c30", 0.4), [0, 0, -4.5], { scale: [1, 1, 0.6] }));
  group.add(barrel);
  return {
    group,
    setRecoil(recoil, elev = 0.12) {
      barrel.position.z = -recoil * 1.6;
      barrel.rotation.x = -elev;
    },
  };
}

/** Rantai pelabuhan mengambang dari x0 ke x1 di z. */
export function buildChain(x0, x1, z, y = 0.35) {
  const n = Math.floor((x1 - x0) / 1.25);
  const group = G();
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 1.25;
    const sag = Math.sin((i / n) * Math.PI) * 0.15;
    group.add(M(torus(0.55, 0.17, 8, 18), metal("#3d3f44", 0.45), [x, y - sag, z], { rot: [i % 2 ? Math.PI / 2 : 0, 0, 0] }));
  }
  for (let i = 0; i < Math.floor(n / 6); i++) {
    group.add(M(box(1.8, 0.7, 2.4, 0.2), textured("planks", [0.5, 0.5]), [x0 + 3 + i * 7.5, 0.1, z]));
  }
  return group;
}

// ── Ruangan ──────────────────────────────────────────────────────────────────
/** Ruang kotak interior: lantai y=0, tembok belakang z=-d/2, tanpa tembok depan. */
export function buildRoom({ w, d, h, floor, wall = "#efe2c6", trim = "#2f6f8f", windows = 3, warm = 1 }) {
  const group = G();
  if (floor) group.add(floor);
  group.add(M(box(w, h, 1, 0.02), textured("plaster", [w / 6, h / 6], wall), [0, h / 2, -d / 2 - 0.5], { cast: false, recv: true }));
  for (const s of [-1, 1]) {
    group.add(M(box(1, h, d, 0.02), textured("plaster", [d / 6, h / 6], wall), [s * (w / 2 + 0.5), h / 2, 0], { cast: false, recv: true }));
  }
  group.add(M(box(w + 2, 0.6, d + 2, 0.02), plastic("#e6d9bd", 0.9), [0, h + 0.3, 0], { cast: false, recv: true }));
  group.add(M(box(w, 3, 0.2, 0.02), textured("tiles", [w / 3, 1]), [0, 1.5, -d / 2 + 0.05], { cast: false, recv: true }));
  for (const s of [-1, 1]) {
    group.add(M(box(0.2, 3, d, 0.02), textured("tiles", [d / 3, 1]), [s * (w / 2 - 0.05), 1.5, 0], { cast: false, recv: true }));
  }
  group.add(M(box(w, 0.5, 0.3, 0.02), plastic(trim, 0.6), [0, h - 0.8, -d / 2 + 0.1], { cast: false, recv: false }));
  for (let i = 0; i < windows; i++) {
    const x = (i - (windows - 1) / 2) * (w / windows);
    const win = G([x, h * 0.55, -d / 2 + 0.06]);
    win.add(M(box(3.4, 5.2, 0.12, 0.02), plastic("#6b4a2b", 0.7), [0, 0, 0], { cast: false, recv: false }));
    win.add(M(box(2.8, 4.6, 0.14, 0.02), glow("#fff1cf", 0.7), [0, 0, 0.02], { cast: false, recv: false }));
    win.add(M(box(0.16, 4.6, 0.2, 0.02), plastic("#6b4a2b", 0.7), [0, 0, 0.06], { cast: false, recv: false }));
    win.add(M(box(2.8, 0.16, 0.2, 0.02), plastic("#6b4a2b", 0.7), [0, 0.6, 0.06], { cast: false, recv: false }));
    win.add(M(sphere(1.7, 24, 8, Math.PI, Math.PI), plastic("#6b4a2b", 0.7), [0, 2.6, 0], { rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.08], cast: false, recv: false }));
    group.add(win);
  }
  const hemi = new THREE.HemisphereLight("#fff3dd", "#8a6a4a", 0.35 * warm);
  group.add(hemi);
  const p1 = new THREE.PointLight("#ffe2b8", 20 * warm, 60, 1.4);
  p1.position.set(0, h - 1.5, 0);
  group.add(p1);
  const p2 = new THREE.PointLight("#fff2dc", 16 * warm, 60, 1.4);
  p2.position.set(0, h * 0.6, d / 2);
  group.add(p2);
  return group;
}
export function buildCarpet(w, d, pos = [0, 0.03, 0]) {
  return M(box(w, 0.06, d, 0.02), textured("carpet", [1, 1]), pos, { cast: false, recv: true });
}
export function buildBook(pos, open = false, color = "#2c6e49", yaw = 0) {
  if (!open) return M(box(0.5, 1.6, 1.2, 0.04), plastic(color), pos, { rot: [0, yaw, 0] });
  const group = G(pos, [0, yaw, 0]);
  for (const s of [-1, 1]) {
    const page = G([0, 0, 0], [0, 0, s * -0.18]);
    page.add(M(box(1.3, 0.1, 1.7, 0.03), plastic(color), [s * 0.66, 0, 0]));
    page.add(M(box(1.2, 0.14, 1.56, 0.02), plastic("#f6edd6", 0.8), [s * 0.64, 0.08, 0]));
    for (let k = 0; k < 5; k++) {
      page.add(M(box(0.9, 0.02, 0.06, 0.005), plastic("#3a2a1a", 0.9), [s * 0.64, 0.16, -0.5 + k * 0.25], { cast: false, recv: false }));
    }
    group.add(page);
  }
  return group;
}
export function buildShelf(pos, w = 6, seed = 3) {
  const r = mulberry32(seed);
  const group = G(pos);
  group.add(M(box(w, 6.4, 1.4, 0.06), textured("planks", [1, 1]), [0, 3.2, -0.2]));
  for (let row = 0; row < 3; row++) {
    group.add(M(box(w - 0.4, 1.8, 1.0, 0.02), plastic("#3b2414", 0.9), [0, 1.15 + row * 2, 0.05]));
  }
  for (let row = 0; row < 3; row++) {
    let x = -w / 2 + 0.4;
    while (x < w / 2 - 0.6) {
      const bw = 0.35 + r() * 0.2;
      const c = ["#2c6e49", "#b3141f", "#1d4f8c", "#7a4a26", "#e2b84d"][Math.floor(r() * 5)];
      const h = 1.1 + r() * 0.5;
      group.add(M(box(0.34, h, 0.9, 0.03), plastic(c, 0.6), [x + bw / 2, 0.9 + row * 2 - 0.55 + h / 2, 0.15]));
      x += bw + 0.04;
    }
  }
  return group;
}

// ── fx (dari fx.tsx) — semua fungsi dari waktu ───────────────────────────────
export const FX_LAYER = 3;
const fxMat = (color, emissive = false) => {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.95, transparent: true, depthWrite: false });
  if (emissive) {
    m.emissive = new THREE.Color(color);
    m.emissiveIntensity = 3;
  }
  return m;
};

/** Kilatan moncong + asap lembut (sprite), mulai t=0. */
export function buildBlast(pos, dir, scale = 1, seed = 1) {
  const N = 22;
  const group = G(pos, null, [scale, scale, scale]);
  const fl = fxMat("#ffd27a", true);
  const r = mulberry32(seed);
  const parts = Array.from({ length: N }, () => ({ sp: 3 + r() * 9, sx: (r() - 0.5) * 2.5, sy: r() * 1.5, sz: (r() - 0.5) * 2.5, s: 0.8 + r() * 1.4, d: r() * 0.15 }));
  const flashMesh = M(sphere(1, 16, 10), fl, [0, 0, 0], { cast: false, recv: false, layers: FX_LAYER });
  group.add(flashMesh);
  const light = new THREE.PointLight("#ffb24a", 0, 60, 1.3);
  group.add(light);
  // Kilau moncong (glow sprite additive) — mengikuti amplop kilatan.
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color("#ffb24a"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const glowSprite = new THREE.Sprite(glowMat);
  glowSprite.scale.set(6, 6, 1);
  glowSprite.renderOrder = 6;
  group.add(glowSprite);
  // Asap: sprite lembut (dulu kotak padat) — gerak sama, rupa jauh lebih hidup.
  const puffTex = softPuffTexture();
  const smokeMeshes = parts.map((p, i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: new THREE.Color("#d9d4cc"), transparent: true, opacity: 0, depthWrite: false }));
    m.renderOrder = 5;
    group.add(m);
    return m;
  });
  return {
    group,
    update(t) {
      group.visible = t >= 0;
      if (t < 0) return;
      const f = clamp(1 - t / 0.22);
      fl.opacity = f;
      flashMesh.visible = f > 0;
      flashMesh.scale.setScalar(1 + easeOut(t / 0.12) * 3.5);
      glowMat.opacity = 0.75 * f;
      glowSprite.scale.setScalar(6 * (1 + easeOut(t / 0.12) * 0.6));
      light.intensity = 400 * f;
      for (let i = 0; i < N; i++) {
        const p = parts[i];
        const k = t - p.d;
        const mesh = smokeMeshes[i];
        if (k < 0) { mesh.visible = false; continue; }
        const e = easeOut(clamp(k / 1.6));
        const life = clamp(1 - k / 3.2);
        mesh.material.opacity = 0.85 * life;
        mesh.material.color.set(k < 0.15 ? "#fff0c0" : "#d9d4cc");
        mesh.visible = life > 0;
        mesh.position.set(dir[0] * p.sp * e * 2 + p.sx * e * 2, dir[1] * p.sp * e * 2 + p.sy * e * 2 + k * 0.6, dir[2] * p.sp * e * 2 + p.sz * e * 2);
        mesh.scale.setScalar(p.s * (0.6 + e * 2.2));
        mesh.material.rotation = k * 1.5 + i;
      }
    },
  };
}

/** Bola batu terbang dari a ke b dengan busur, selama `dur` detik. */
export function buildBall(a, b, dur, arc = 8) {
  const mesh = M(sphere(1.1, 16, 10), metal("#5a5650", 0.6), a);
  const group = G();
  group.add(mesh);
  return {
    group,
    update(t) {
      group.visible = t >= 0 && t <= dur;
      if (!group.visible) return;
      const u = t / dur;
      mesh.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * arc, a[2] + (b[2] - a[2]) * u);
    },
  };
}

/** Pecahan batu + debu dari `pos` (ke +Z), mulai t=0. */
export function buildImpact(pos, n = 26, seed = 3, power = 1) {
  const group = G(pos);
  const r = mulberry32(seed);
  const parts = Array.from({ length: n }, () => ({ vx: (r() - 0.5) * 16, vy: 6 + r() * 12, vz: 4 + r() * 10, s: 0.5 + r() * 1.3, rx: r() * 8, ry: r() * 8 }));
  const r2 = mulberry32(seed + 5);
  const puffs = Array.from({ length: 14 }, () => ({ x: (r2() - 0.5) * 8, y: r2() * 6, z: r2() * 5, s: 2 + r2() * 3 }));
  const stoneMat = textured("stone", [0.25, 0.25]);
  const chunkMeshes = parts.map(() => {
    const m = M(box(1, 0.8, 1, 0.12), stoneMat, [0, 0, 0]);
    group.add(m);
    return m;
  });
  // Debu: sprite lembut (dulu kotak padat) — pecahan batu tetap kotak (memang padat).
  const puffTex = softPuffTexture();
  const puffMeshes = puffs.map((p, i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: new THREE.Color("#cbbd9f"), transparent: true, opacity: 0, depthWrite: false }));
    m.renderOrder = 5;
    group.add(m);
    return m;
  });
  return {
    group,
    update(t) {
      group.visible = t >= 0;
      if (t < 0) return;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const y = p.vy * power * t - 15 * t * t;
        const mesh = chunkMeshes[i];
        if (y < -pos[1]) { mesh.visible = false; continue; }
        mesh.visible = true;
        mesh.position.set(p.vx * power * t, y, p.vz * power * t);
        mesh.rotation.set(p.rx * t, p.ry * t, 0);
        mesh.scale.setScalar(p.s);
      }
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        const e = easeOut(clamp(t / 1.2));
        const life = clamp(1 - t / 3.5);
        const mesh = puffMeshes[i];
        mesh.material.opacity = 0.8 * life;
        mesh.visible = life > 0;
        mesh.position.set(p.x * e * 1.5, p.y * e + t * 0.5, p.z * e * 1.5);
        mesh.scale.setScalar(p.s * (0.5 + e * 1.6));
        mesh.material.rotation = t * 0.4 + i;
      }
    },
  };
}

/** Kilau emas naik & mengorbit di sekitar `pos` — kini glow sprite (dulu kotak). */
export function buildSparkles(pos, n = 28, r = 2.2, amt = 1) {
  const group = G(pos);
  const rr = mulberry32(77);
  const parts = Array.from({ length: n }, () => ({ a: rr() * 6.28, rad: 0.4 + rr() * r, sp: 0.4 + rr() * 0.8, ph: rr() * 3, s: 0.08 + rr() * 0.12 }));
  const tex = glowTexture();
  const meshes = parts.map((p, i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color("#ffd54a"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.renderOrder = 6;
    group.add(m);
    return m;
  });
  return {
    group,
    update(t) {
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const k = (t * p.sp + p.ph) % 3;
        const m = meshes[i];
        m.material.opacity = amt * Math.sin((k / 3) * Math.PI);
        const a = p.a + t * 0.8;
        m.position.set(Math.cos(a) * p.rad, k * 1.2, Math.sin(a) * p.rad);
        m.scale.setScalar(p.s * 8);
      }
    },
  };
}

/** Cipratan air: cincin + tetesan di `pos`, mulai t=0. */
export function buildSplash(pos, scale = 1) {
  const N = 30;
  const group = G(pos, null, [scale, scale, scale]);
  const mats = Array.from({ length: N }, () => fxMat("#e8f6ff"));
  const r = mulberry32(55);
  const parts = Array.from({ length: N }, () => ({ a: r() * 6.28, v: 4 + r() * 8, up: 8 + r() * 10, s: 0.5 + r() * 1.0 }));
  const meshes = parts.map((p, i) => {
    const m = M(box(1, 1, 1, 0.3), mats[i], [0, 0, 0], { cast: false, recv: false });
    group.add(m);
    return m;
  });
  return {
    group,
    update(t) {
      group.visible = t >= 0;
      if (t < 0) return;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const y = p.up * t - 14 * t * t;
        const m = meshes[i];
        if (y < -0.5) { m.visible = false; continue; }
        m.visible = true;
        mats[i].opacity = clamp(1 - t / 1.6) * 0.95;
        m.position.set(Math.cos(p.a) * p.v * t, y, Math.sin(p.a) * p.v * t);
        m.scale.setScalar(p.s);
      }
    },
  };
}

// ── efek non-padat: asap & cahaya (fase 2) ───────────────────────────────────
// Semua efek di sini deterministik (fungsi murni dari t) supaya cocok dengan
// model seek HyperFrames. Teknik: sprite billboard + tekstur kanvas prosedural
// (murah di software GPU — tanpa rantai pasca-proses / bloom).
let _puffTex = null;
/** Tekstur asap lembut: gradien radial + gumpalan acak (bukan lingkaran sempurna). */
const softPuffTexture = () => {
  if (_puffTex) return _puffTex;
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d");
  const cx = S / 2, cy = S / 2;
  const base = g.createRadialGradient(cx, cy, 0, cx, cy, S / 2);
  base.addColorStop(0, "rgba(255,255,255,0.85)");
  base.addColorStop(0.55, "rgba(255,255,255,0.38)");
  base.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  // Gumpalan: pecah tepi lingkaran supaya tampak seperti awan, bukan bola.
  const r = mulberry32(99);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * S * 0.26;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    const rad = S * (0.10 + r() * 0.16);
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    grd.addColorStop(0, `rgba(255,255,255,${0.20 + r() * 0.22})`);
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  _puffTex = t;
  return t;
};

let _glowTex = null;
/** Tekstur cahaya: inti putih panas → halo warna → transparan. */
const glowTexture = () => {
  if (_glowTex) return _glowTex;
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const g = c.getContext("2d");
  const cx = S / 2, cy = S / 2;
  const grd = g.createRadialGradient(cx, cy, 0, cx, cy, S / 2);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.22, "rgba(255,255,255,0.85)");
  grd.addColorStop(0.5, "rgba(255,255,255,0.28)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  _glowTex = t;
  return t;
};

/**
 * Asap lembut dari sprite billboard (bukan kotak padat).
 * opts: { pos, n, spread=[x,y,z], points (ganti spread: posisi tiap puff),
 *   rise, size=[min,max], color, opacity, life, delay, stagger, seed,
 *   drift=[x,y,z], loop=true (asap terus-menerus) / false (sekali jalan) }
 */
export function buildSoftSmoke({ pos = [0, 0, 0], n = 12, spread = [4, 1.5, 4], points = null, rise = 3, size = [1.5, 4], color = "#d9d4cc", opacity = 0.5, life = 3.0, delay = 0, stagger = 0, seed = 1, drift = [0.5, 0, 0.2], loop = true }) {
  const count = points ? points.length : n;
  const group = G(pos);
  const tex = softPuffTexture();
  const r = mulberry32(seed);
  const parts = Array.from({ length: count }, (_, i) => ({
    off: points
      ? [points[i][0] - pos[0], points[i][1] - pos[1], points[i][2] - pos[2]]
      : [(r() - 0.5) * spread[0], (r() - 0.5) * spread[1], (r() - 0.5) * spread[2]],
    s0: size[0] + r() * (size[1] - size[0]),
    ph: r() * 6.28,
    dly: points ? i * stagger : r() * 0.6,
    spin: (r() - 0.5) * 0.6,
    riseK: 0.7 + r() * 0.6,
  }));
  const sprites = parts.map(() => {
    const m = new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(color), transparent: true, opacity: 0, depthWrite: false });
    const s = new THREE.Sprite(m);
    s.renderOrder = 5;
    group.add(s);
    return s;
  });
  return {
    group,
    update(t) {
      const lt = t - delay;
      group.visible = lt >= 0;
      if (lt < 0) return;
      for (let i = 0; i < count; i++) {
        const p = parts[i], s = sprites[i], mat = s.material;
        const k = loop ? ((lt + p.dly) % life) / life : clamp((lt - p.dly) / life);
        const fade = Math.sin(Math.PI * clamp(k, 0, 1));
        mat.opacity = opacity * Math.pow(fade, 0.7);
        s.visible = mat.opacity > 0.01;
        const e = k;
        s.position.set(
          p.off[0] + drift[0] * e * life + Math.sin(lt * 0.6 + p.ph) * 0.3,
          p.off[1] + rise * p.riseK * e,
          p.off[2] + drift[2] * e * life + Math.cos(lt * 0.5 + p.ph) * 0.3,
        );
        const sc = p.s0 * (0.55 + e * 1.9);
        s.scale.set(sc, sc, 1);
        mat.rotation = p.ph + lt * p.spin;
      }
    },
  };
}

/**
 * Kilau cahaya (glow sprite additive). opts: { pos, color, scale, opacity,
 * pulse (0 = statis, mis. 0.3 = berdenyut ±30%), seed }.
 */
export function buildGlow({ pos = [0, 0, 0], color = "#ffd27a", scale = 6, opacity = 0.6, pulse = 0, seed = 1 }) {
  const mat = new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color(color), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const s = new THREE.Sprite(mat);
  s.position.set(pos[0], pos[1], pos[2]);
  s.scale.set(scale, scale, 1);
  s.renderOrder = 6;
  const group = G();
  group.add(s);
  const ph = mulberry32(seed)() * 6.28;
  return {
    group,
    setOpacity(o) { mat.opacity = o; },
    update(t) {
      mat.opacity = opacity * (1 + pulse * Math.sin(t * 2.2 + ph));
    },
  };
}

/**
 * Berkas cahaya volumetrik palsu: kerucut additive dengan shader —
 * terang di tengah siluet, pudar ke tepi & ke bawah (dari `from` ke `to`),
 * plus kolam cahaya di lantai tempat berkas mendarat.
 */
export function buildLightShaft({ from = [0, 15, 0], to = [0, 0, 0], r0 = 1, r1 = 3, color = "#ffe9c0", opacity = 0.14, seed = 1, pool = true, poolY = 0.3 }) {
  const dir = new THREE.Vector3(from[0] - to[0], from[1] - to[1], from[2] - to[2]);
  const len = dir.length();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.2);
        // Lantai 0.3: berkas nyata tidak hilang di ujung bawah — ia mendarat
        // jadi kolam cahaya (bukan menghilang di udara).
        float vert = 0.3 + 0.7 * pow(clamp(vUv.y, 0.0, 1.0), 1.4);
        float a = uOpacity * edge * vert;
        gl_FragColor = vec4(uColor, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const geo = new THREE.CylinderGeometry(r0, r1, len, 24, 1, true);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  mesh.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const group = G();
  group.add(mesh);
  let poolMat = null;
  if (pool) {
    poolMat = new THREE.MeshBasicMaterial({ map: glowTexture(), color: new THREE.Color(color), transparent: true, opacity: opacity * 1.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const poolMesh = new THREE.Mesh(new THREE.CircleGeometry(r1 * 1.1, 32), poolMat);
    poolMesh.rotation.x = -Math.PI / 2;
    poolMesh.position.set(to[0], poolY, to[2]);
    poolMesh.renderOrder = 4;
    group.add(poolMesh);
  }
  const ph = mulberry32(seed)() * 6.28;
  return {
    group,
    update(t) {
      const k = 0.88 + 0.12 * Math.sin(t * 0.6 + ph);
      mat.uniforms.uOpacity.value = opacity * k;
      if (poolMat) poolMat.opacity = opacity * 1.6 * k;
    },
  };
}

/**
 * Debu beterbangan di udara (THREE.Points additive) — bikin udara terasa hidup.
 * opts: { center, size=[x,y,z] (kotak sebaran), n, color, opacity, pointSize, seed }.
 */
export function buildDustMotes({ center = [0, 4, 0], size = [10, 6, 10], n = 80, color = "#ffe9c0", opacity = 0.45, pointSize = 0.32, seed = 3 }) {
  const r = mulberry32(seed);
  const base = new Float32Array(n * 3);
  const ph = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    base[i * 3] = center[0] + (r() - 0.5) * size[0];
    base[i * 3 + 1] = center[1] + (r() - 0.5) * size[1];
    base[i * 3 + 2] = center[2] + (r() - 0.5) * size[2];
    ph[i * 2] = r() * 6.28;
    ph[i * 2 + 1] = r() * 6.28;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(base.slice(), 3));
  const mat = new THREE.PointsMaterial({ map: glowTexture(), color: new THREE.Color(color), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, size: pointSize, sizeAttenuation: true, fog: false });
  const points = new THREE.Points(geo, mat);
  points.renderOrder = 6;
  const group = G();
  group.add(points);
  return {
    group,
    update(t) {
      const pos = geo.attributes.position;
      for (let i = 0; i < n; i++) {
        pos.array[i * 3] = base[i * 3] + Math.sin(t * 0.24 + ph[i * 2]) * 0.7;
        pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.16 + ph[i * 2 + 1]) * 0.5 + Math.sin(t * 0.05 + i) * 0.2;
        pos.array[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.2 + ph[i * 2]) * 0.7;
      }
      pos.needsUpdate = true;
      mat.opacity = opacity * (0.75 + 0.25 * Math.sin(t * 0.5));
    },
  };
}

// ── crowd (dari crowd.tsx) ───────────────────────────────────────────────────
const SKINS = ["#d8a578", "#b9814f", "#e2b48c", "#c48a5c", "#8d5a36", "#e8c19a"];
/**
 * Formasi prajurit balok. opts: { rows, cols, origin, dx=3.4, dz=3.6, yaw=PI,
 * mode="idle", seed=1, advance=0, expr="determined",
 * outfits=[CAST.janissary, CAST.janissary2], shadows=false }
 * (shadows=false = anggota tidak melempar bayangan — hemat di render software.)
 */
export function buildArmy({ rows, cols, origin, dx = 3.4, dz = 3.6, yaw = Math.PI, mode = "idle", seed = 1, advance = 0, expr = "determined", exprs = null, outfits = [CAST.janissary, CAST.janissary2], shadows = false }) {
  const r = mulberry32(seed);
  const group = G();
  const members = [];
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  // Dek ekspresi per baris (fase 3): `exprs` boleh berupa array per baris
  // (baris depan = paling intens, baris belakang = lebih tenang); tiap baris
  // diacak dengan PRNG sendiri supaya tidak ada pola grid yang berulang.
  // `exprs` datar (lama) tetap didukung: dipakai semua baris. Tanpa exprs,
  // mode cheer pakai "grin", lainnya pakai expr tunggal.
  const exprDeck = (() => {
    const re = mulberry32(seed * 7919 + 13);
    const perRow = Array.isArray(exprs?.[0]) ? exprs : null;
    const decks = [];
    for (let row = 0; row < rows; row++) {
      const list = perRow ? (perRow[Math.min(row, perRow.length - 1)] ?? perRow[perRow.length - 1]) : (exprs ?? [mode === "cheer" ? "grin" : expr]);
      const deck = [];
      while (deck.length < cols) deck.push(...list);
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(re() * (i + 1)); const tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp; }
      decks.push(deck.slice(0, cols));
    }
    return decks;
  })();
  for (let row = 0; row < rows; row++) {
    for (let c = 0; c < cols; c++) {
      const ph = r() * 6.28;
      const jx = (r() - 0.5) * 0.8, jz = (r() - 0.5) * 0.8;
      const base = outfits[Math.floor(r() * outfits.length)];
      const o = { ...base, skin: SKINS[Math.floor(r() * SKINS.length)] };
      const x = origin[0] + (c - (cols - 1) / 2) * dx + jx + fx * advance;
      const z = origin[2] + row * dz * -fz + jz + fz * advance;
      const flag = c % 4 === 1 && row === 0 && mode !== "pull";
      const faceName = exprDeck[row][c];
      const rig = buildAvatar(o, {
        expr: faceName,
        packExpr: faceName,
        pos: [x, origin[1], z],
        yaw: yaw + (r() - 0.5) * 0.15,
        holding: flag ? "flag" : "none",
        shadows,
      });
      group.add(rig.group);
      members.push({ rig, ph, flag, faceName });
    }
  }
  const poseFor = (t, ph) =>
    mode === "cheer" ? cheer(t, ph) : mode === "march" ? walk(t, 1, ph) : mode === "run" ? run(t, ph) : mode === "pull" ? pull(t, ph) : idle(t, ph);
  return {
    group,
    update(t) {
      for (const m of members) {
        let pose = poseFor(t, m.ph);
        if (m.flag) pose = { ...pose, ra: [1.55, 0] };
        applyPose(m.rig, pose);
        if (m.rig.flag) m.rig.flag.update(t + m.ph);
        // Kedip per anggota (fase dari ph — tidak serentak).
        const be = blinkOn(t, m.ph) ? blinkEyesFor(m.faceName) : null;
        m.rig.setPackExpr(m.faceName, be ? { eyes: be } : null);
      }
    },
  };
}

// ── langit (dari Langit.tsx) ─────────────────────────────────────────────────
const lin = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const skyMaterial = (sun, c, k, disk) =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSun: { value: new THREE.Vector3(...sun).normalize() },
      uZen: { value: lin(c.zenith, k) },
      uHor: { value: lin(c.horizon, k) },
      uGlow: { value: lin(c.glow, k) },
      uHalo: { value: lin(c.halo, k) },
      uGnd: { value: lin(c.ground, k) },
      uDisk: { value: disk ? c.sunDisk : 0 },
    },
    vertexShader: `varying vec3 vDir;
      void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform vec3 uSun, uZen, uHor, uGlow, uHalo, uGnd; uniform float uDisk; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 col = y >= 0.0 ? mix(uHor, uZen, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(uHor, uGnd, clamp(-y * 6.0, 0.0, 1.0));
        float m = max(dot(d, uSun), 0.0);
        col += uGlow * pow(m, 6.0) * 0.45 * (1.0 - clamp(y, 0.0, 1.0) * 0.5);
        col += uHalo * pow(m, 90.0) * 0.8;
        if (uDisk > 0.0) col += uHalo * smoothstep(1.0 - 0.0006 * uDisk, 1.0 - 0.0004 * uDisk, m) * 6.0;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });

/** Kubah langit yang terlihat di latar. */
export function buildSkyDome(sun, colors) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), skyMaterial(sun, colors, 1, true));
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}

const envCache = new Map();
/** Peta lingkungan dari langit yang sama (dibuat sekali per look, via PMREM). */
export function skyEnvironment(renderer, sun, colors, intensity = 1) {
  const key = JSON.stringify([sun, colors, intensity]);
  const hit = envCache.get(key);
  if (hit) return hit;
  const sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMaterial(sun, colors, intensity, false)));
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(sc, 0.02).texture;
  pm.dispose();
  envCache.set(key, tex);
  return tex;
}

// ── film (dari Film.tsx) ─────────────────────────────────────────────────────
export const LOOKS = {
  day: {
    sky: { zenith: "#3f86d8", horizon: "#cfe6f7", glow: "#fff6e0", halo: "#ffffff", ground: "#7a8a5a", sunDisk: 14 },
    sun: [0.45, 0.78, 0.55], sunColor: "#fff3e0", sunI: 3.4, exposure: 1.05, fog: 0.0016, env: 0.85,
  },
  golden: {
    sky: { zenith: "#4a78c0", horizon: "#ffd9a8", glow: "#ffb86b", halo: "#fff1d0", ground: "#7a6a4a", sunDisk: 18 },
    sun: [-0.55, 0.32, 0.75], sunColor: "#ffc98a", sunI: 3.6, exposure: 1.02, fog: 0.0019, env: 0.8,
  },
  dusk: {
    sky: { zenith: "#2b3f78", horizon: "#f08a5d", glow: "#ff8a4a", halo: "#ffd0a0", ground: "#4a3a3a", sunDisk: 22 },
    sun: [-0.5, 0.12, 0.85], sunColor: "#ff9a5a", sunI: 2.6, exposure: 0.95, fog: 0.0022, env: 0.6,
  },
  night: {
    sky: { zenith: "#0b1430", horizon: "#2a3a6a", glow: "#8fa8ff", halo: "#dfe8ff", ground: "#141a26", sunDisk: 10 },
    sun: [0.3, 0.6, -0.7], sunColor: "#9fb6ff", sunI: 1.1, exposure: 1.0, fog: 0.002, env: 0.45,
  },
  interior: {
    sky: { zenith: "#9cc4e8", horizon: "#f3e6cf", glow: "#fff0d0", halo: "#ffffff", ground: "#8a6a4a", sunDisk: 0 },
    sun: [0.35, 0.8, 0.5], sunColor: "#fff0d8", sunI: 1.2, exposure: 0.92, fog: 0, env: 0.7,
  },
};

export const shotAt = (shots, T, end) => {
  let i = 0;
  for (let k = 0; k < shots.length; k++) if (shots[k].at <= T) i = k;
  const s = shots[i];
  const stop = i + 1 < shots.length ? shots[i + 1].at : end;
  return { s, tl: T - s.at, dur: stop - s.at };
};

export const cameraFor = (s, tl, dur, T) => {
  const c = s.cam;
  const ez = c.ease === "lin" ? (x) => x : c.ease === "out" ? easeOut : easeInOut;
  const u = ez(clamp(tl / Math.max(0.01, dur)));
  let pos = v3lerp(c.p[0], c.p[1], u);
  let target = v3lerp(c.t[0], c.t[1], u);
  let fov = lerp(c.fov[0], c.fov[1], u);
  for (const p of s.punch ?? []) {
    const k = tl - (p.at - s.at);
    if (k > 0) fov *= 1 - p.amt * pop(k / 0.18) * (1 - 0.25 * clamp((k - 0.18) / 0.6));
  }
  const sh = s.shake ?? 1;
  const dist = Math.hypot(pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]);
  const a = 0.006 * dist * sh;
  const seed = s.at * 13.7;
  pos = [pos[0] + wobble(T, seed) * a, pos[1] + wobble(T, seed + 4) * a * 0.7, pos[2] + wobble(T, seed + 9) * a * 0.5];
  target = [target[0] + wobble(T * 0.8, seed + 2) * a * 0.8, target[1] + wobble(T * 0.8, seed + 6) * a * 0.6, target[2]];
  const roll = wobble(T * 0.6, seed + 11) * 0.006 * sh + (c.roll ?? 0);
  return { pos, target, fov, roll, near: 0.15, far: 4000, focus: dist, aperture: s.dof ?? 0, maxBlur: s.dof ? 0.006 : 0 };
};

/** Caption per kata dari words (hasil transcribe.py). */
export const makeCaptions = (raw, fix = {}, post) => {
  const out = [];
  for (const src of raw.words) {
    let txt = fix[src.w] ?? src.w;
    if (txt.startsWith("-") && out.length) {
      const prev = out[out.length - 1];
      prev.w += txt;
      prev.e = src.e;
      continue;
    }
    txt = txt.replace(/^-/, "");
    out.push({ w: txt, s: src.s, e: src.e });
  }
  const words = out.map((w) => {
    let t = w.w.replace(/[.,!?;:]+$/, "");
    if (post) t = post(t);
    return { ...w, w: t };
  });
  const wordAt = (t) => {
    let lo = -1;
    for (let i = 0; i < words.length; i++) if (words[i].s <= t) lo = i;
    if (lo < 0) return null;
    const cur = words[lo];
    const next = words[lo + 1];
    const hold = next ? Math.min(next.s, cur.e + 0.35) : cur.e + 0.4;
    return t < hold ? { w: cur.w, s: cur.s } : null;
  };
  return { words, wordAt };
};

// ── stage (pengganti Panggung.tsx — DISEDERHANAKAN, lihat README) ───────────
// Asli: EffectComposer + GTAO + Bokeh + UnrealBloom + OutputPass + Grade.
// Di sini: render langsung + PCFSoft shadows + NeutralToneMapping + fog.
// Vinyet & saturasi diganti overlay CSS di komposisi (lihat demo.html).
export const SHADOW_MAP_SIZE = 2048; // asli 4096; 2048 cukup di render software
export function createSun(shadowBox) {
  const aim = new THREE.Object3D();
  const light = new THREE.DirectionalLight("#ffffff", 3);
  light.target = aim;
  light.castShadow = !!shadowBox;
  if (shadowBox) {
    const mn = new THREE.Vector3(...shadowBox.min), mx = new THREE.Vector3(...shadowBox.max);
    const center = mn.clone().add(mx).multiplyScalar(0.5);
    const radius = mx.clone().sub(mn).length() / 2;
    aim.position.copy(center);
    light.position.copy(center).addScaledVector(new THREE.Vector3(...shadowBox.sun).normalize(), radius * 2 + 50);
    const sc = light.shadow.camera;
    sc.left = -radius;
    sc.right = radius;
    sc.top = radius;
    sc.bottom = -radius;
    sc.near = 1;
    sc.far = radius * 4 + 100;
    sc.updateProjectionMatrix();
    light.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
    light.shadow.bias = -0.00025;
    light.shadow.normalBias = 0.025;
    light.shadow.radius = 1.5;
  }
  return { light, aim };
}
/** Lampu arah kedua tanpa bayangan (rim/fill per shot) — murah, tanpa shadow map. */
export function createRimLight() {
  const aim = new THREE.Object3D();
  aim.position.set(0, 4, 0);
  const light = new THREE.DirectionalLight("#ffffff", 0);
  light.target = aim;
  light.castShadow = false;
  light.visible = false;
  return { light, aim };
}
/** Atur rim light dari shot ({ dir, color, intensity }); null = matikan. */
export function applyRimLight(rimObj, rim) {
  if (!rim) { rimObj.light.visible = false; return; }
  rimObj.light.visible = true;
  rimObj.light.position.copy(rimObj.aim.position).addScaledVector(new THREE.Vector3(...rim.dir).normalize(), 60);
  rimObj.light.color.set(rim.color);
  rimObj.light.intensity = rim.intensity ?? 1;
}
/** Terapkan look ke scene/renderer/matahari (dipanggil saat look/shot berubah).
 * lightOverride = { sun, sunColor, sunI } — arah cahaya per shot (ganti look). */
export function applyLook(scene, renderer, sunObj, lookDef, envTex, exposureMul = 1, lightOverride = null) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = lookDef.exposure * exposureMul;
  scene.background = new THREE.Color(lookDef.sky.horizon);
  scene.environment = envTex;
  scene.environmentIntensity = 1;
  scene.fog = lookDef.fog > 0 ? new THREE.FogExp2(lookDef.sky.horizon, lookDef.fog) : null;
  const sunDir = lightOverride?.sun ?? lookDef.sun;
  const sunCol = lightOverride?.sunColor ?? lookDef.sunColor;
  const sunInt = lightOverride?.sunI ?? lookDef.sunI;
  sunObj.light.visible = !!lookDef.sun;
  if (lookDef.sun) {
    const d = sunObj.light.position.distanceTo(sunObj.aim.position) || 1000;
    sunObj.light.position.copy(sunObj.aim.position).addScaledVector(new THREE.Vector3(...sunDir).normalize(), d);
  }
  sunObj.light.color.set(sunCol);
  sunObj.light.intensity = sunInt;
}
/** Terapkan hasil cameraFor ke kamera. */
export function applyShotToCamera(camera, shot) {
  const roll = shot.roll ?? 0;
  camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  camera.fov = shot.fov;
  camera.near = shot.near;
  camera.far = shot.far;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  camera.layers.enable(FX_LAYER);
}
