// Film demo peta ekspresi (6 detik, tanpa VO) — bukti peta format-agnostik.
// DUA kepala geometris berbeda digerakkan oleh SATU spesifikasi universal
// yang sama (expressions/map.js) — tanpa file PNG faces-pack:
//   Shot 1 (0-3 dtk): kepala KARTUN non-Lego — senang -> kaget -> marah.
//   Shot 2 (3-6 dtk): kepala HEWAN bicara (kucing) — TIGA ekspresi YANG
//   SAMA, dari peta yang sama. Kalau ekspresinya terbaca di kedua kepala,
//   peta itu terbukti bisa direplikasi ke format lain.
// Transisi lewat smoothUniversal (kedip menutupi pergantian + lerp
// easeInOut + micro) — cerminan smoothExpr di ruang parameter universal.
import * as THREE from "../assets/vendor/three.module.min.js";
import {
  M, buildGround,
  makeCaptions,
} from "../engine/hypermotion.js";
import { smoothUniversal } from "../expressions/map.js";
import { buildCartoonHead, buildAnimalHead } from "../expressions/renderers.js";

export const SECONDS = 6.0;
export const END = 6.0;

/** Set studio — lantai; kamera close-up wajah jadi fokus. */
export function buildWorld() {
  const g = new THREE.Group();
  g.add(buildGround("plaster", 400, 60, "#cfc4b2"));
  return g;
}

// Urutan ekspresi yang SAMA di kedua shot (nama peta universal).
const SEQ = [[0, "smileWide"], [1.0, "shockBig"], [2.0, "rage"]];
const MICRO = [[0.5, "blink", 0.12], [1.5, "browRaise", 0.25]];

/** Satu shot: satu kepala (kartun/hewan) + timeline universal halus. */
function buildHeadShot(buildHead) {
  const group = new THREE.Group();
  const head = buildHead();
  group.add(head.group);
  return {
    group,
    update(tl) {
      const s = smoothUniversal(tl, SEQ, { transDur: 0.35, micro: MICRO });
      head.apply(s);
    },
  };
}

// Kamera: close-up wajah (kepala di y~4,6), sedikit push-in tiap shot.
// Jarak dijaga LONGGAR (z 9,0 -> 8,5): lean +1 (marah) memajukan kepala
// ~0,9 unit ke kamera — kalau kamera terlalu dekat, kepala marah terpotong
// tepi frame + label MARAH menabrak mulut (temuan snapshot pertama).
const CAM = {
  p: [[0, 4.6, 9.0], [0, 4.6, 8.5]],
  t: [[0, 4.5, 0], [0, 4.5, 0]],
  fov: [36, 33],
};

export const SHOTS = [
  {
    at: 0, set: "exprmap", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: () => buildHeadShot(buildCartoonHead),
  },
  {
    at: 3, set: "exprmap", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: () => buildHeadShot(buildAnimalHead),
  },
];

// ── Caption: judul format + sub ─────────────────────────────────────────────
const W = (w, s, e) => ({ w, s, e });
export const CAPTIONS = makeCaptions({
  words: [W("KARTUN", 0.1, 3.0), W("HEWAN", 3.1, 6.0)],
});
export const CAPTION_CLIPS = [
  { word: "KARTUN", start: 0.1, duration: 2.8, cls: "caption" },
  { word: "bukan Lego — kepala bola mulus, mata oval, alis busur", start: 0.35, duration: 2.55, cls: "sub" },
  { word: "HEWAN", start: 3.1, duration: 2.8, cls: "caption" },
  { word: "kucing bicara — alis diganti telinga, mulut di moncong", start: 3.35, duration: 2.55, cls: "sub" },
];
// Label ekspresi per detik (nama yang sama di kedua shot — peta yang sama).
export const EXPR_LABELS = [
  { word: "SENANG", start: 0.2, duration: 0.7 },
  { word: "KAGET", start: 1.2, duration: 0.7 },
  { word: "MARAH", start: 2.2, duration: 0.7 },
  { word: "SENANG", start: 3.2, duration: 0.7 },
  { word: "KAGET", start: 4.2, duration: 0.7 },
  { word: "MARAH", start: 5.2, duration: 0.7 },
];
