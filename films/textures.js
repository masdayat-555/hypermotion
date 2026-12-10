// Film demo tekstur (9 detik, tanpa VO) — Fase 4.
// Tiga shot, 4 tekstur per shot, masing-masing 3 detik, memakai PRESET
// (textures/presets.js) di atas fondasi engine yang SUDAH ADA
// (plastic/metal/glow/textured/water dari mats.ts — bukan dibuat baru).
// Objek SAMA (bola, radius sama) untuk semua tekstur supaya yang berubah
// hanya materialnya — bedanya kelihatan langsung:
//   Shot 1 FINISH (kilap/kekasaran): matte -> halus -> glossy -> licin mengkilap
//   Shot 2 POLA (tekstur permukaan): kasar -> berbutir -> berserat -> berbulu
//   Shot 3 KHUSUS: basah -> bercahaya -> berpori -> ubin
// Bola disusun 2x2 (grid) supaya besar dan terbaca di frame portrait.
import * as THREE from "../assets/vendor/three.module.min.js";
import {
  M, sphere, buildGround,
  makeCaptions,
} from "../engine/hypermotion.js";
import { textureMaterial, textureSegments, setWaterTime, DEMO_COLOR } from "../textures/index.js";

export const SECONDS = 9.0;
export const END = 9.0;

/** Set studio — lantai + alas tipis (bola mengambang di atasnya). */
export function buildWorld() {
  const g = new THREE.Group();
  g.add(buildGround("plaster", 400, 60, "#cfc4b2"));
  return g;
}

// Posisi bola 2x2 (grid): kiri-kanan x=±1.6, bawah-atas y=1.2 / 3.8.
const GRID = [
  [-1.6, 3.8, 0], // kiri atas
  [1.6, 3.8, 0], // kanan atas
  [-1.6, 1.2, 0], // kiri bawah
  [1.6, 1.2, 0], // kanan bawah
];
const R = 1.1;

/** Satu shot: 4 bola, masing-masing satu preset tekstur.
 * Bola ber-relief (kind pattern) memakai geometri ber-segmen tinggi
 * (96x64) supaya displacement terbaca; finish/special cukup 48x32.
 * Tiap bola berputar PELAN pada sumbunya (0,25 rad/dtk) supaya relief
 * tertangkap cahaya dari sudut yang berubah — relief yang nyata terlihat
 * bergerak, pola warna yang datar tidak. */
function buildShot(names) {
  const group = new THREE.Group();
  const mats = names.map((n) => textureMaterial(n, DEMO_COLOR));
  const balls = [];
  for (let i = 0; i < 4; i++) {
    const [ws, hs] = textureSegments(names[i]);
    const m = M(sphere(R, ws, hs), mats[i], GRID[i], { cast: true, recv: true });
    group.add(m);
    balls.push(m);
  }
  const hasWater = names.includes("basah");
  return {
    group,
    update(tl, T) {
      // Putar tiap bola pada sumbunya: relief terlihat dari sudut berbeda
      // (parallax + highlight yang bergeser). Tanpa ini, relief hanya
      // terlihat dari satu sudut dan mudah dikira pola datar.
      for (const b of balls) b.rotation.y = tl * 0.25;
      // Air (basah): gerakkan normal map riak supaya terlihat hidup.
      if (hasWater) setWaterTime(T);
    },
  };
}

// Kamera: menghadap grid 2x2, sedikit push-in tiap shot.
const CAM = {
  p: [[0, 2.6, 14], [0, 2.5, 13]],
  t: [[0, 2.5, 0], [0, 2.5, 0]],
  fov: [40, 38],
};

export const SHOTS = [
  {
    at: 0, set: "textures", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: () => buildShot(["matte", "halus", "glossy", "licinMengkilap"]),
  },
  {
    at: 3, set: "textures", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    // Cahaya RAKING (matahari rendah dari kiri-depan): tonjolan relief
    // menangkap cahaya, lekukan menahan bayangan — tanpa cahaya menyamping,
    // relief hampir tidak terlihat (itulah yang terjadi di v6: matahari
    // tinggi dari depan membuat semua bola tampak datar).
    light: { sun: [-1, 0.22, 0.45], sunI: 3.6 },
    build: () => buildShot(["kasar", "berbutir", "berserat", "berbulu"]),
  },
  {
    at: 6, set: "textures", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    light: { sun: [-1, 0.22, 0.45], sunI: 3.6 },
    build: () => buildShot(["basah", "bercahaya", "berpori", "ubin"]),
  },
];

// ── Caption: judul besar per shot ───────────────────────────────────────────
const W = (w, s, e) => ({ w, s, e });
export const CAPTIONS = makeCaptions({
  words: [W("FINISH", 0.1, 3.0), W("POLA", 3.1, 6.0), W("KHUSUS", 6.1, 9.0)],
});
// Jendela tampil tiap clip (dipakai sebagai data-start/data-duration di
// textures.html). Judul + sub di atas; label per bola (12) di bawah.
export const CAPTION_CLIPS = [
  { word: "FINISH", start: 0.1, duration: 2.8, cls: "caption" },
  { word: "kilap & kekasaran — makin ke kanan makin mengkilap", start: 0.35, duration: 2.55, cls: "sub" },
  { word: "POLA", start: 3.1, duration: 2.8, cls: "caption" },
  { word: "tekstur permukaan — naik-turun yang terlihat", start: 3.35, duration: 2.55, cls: "sub" },
  { word: "KHUSUS", start: 6.1, duration: 2.8, cls: "caption" },
  { word: "air • cahaya • pori • ubin", start: 6.35, duration: 2.55, cls: "sub" },
];
// Label per bola: [teks, start, duration, kolom(0=kiri,1=kanan), baris(0=atas,1=bawah)]
// Shot 1: matte/hal­us/glossy/licinMengkilap; Shot 2: kasar/berbutir/berserat/
// berbulu; Shot 3: basah/bercahaya/berpori/ubin.
export const BALL_LABELS = [
  { word: "matte", start: 0.2, duration: 2.7, col: 0, row: 0 },
  { word: "halus", start: 0.2, duration: 2.7, col: 1, row: 0 },
  { word: "glossy", start: 0.2, duration: 2.7, col: 0, row: 1 },
  { word: "licin mengkilap", start: 0.2, duration: 2.7, col: 1, row: 1 },
  { word: "kasar", start: 3.2, duration: 2.7, col: 0, row: 0 },
  { word: "berbutir", start: 3.2, duration: 2.7, col: 1, row: 0 },
  { word: "berserat", start: 3.2, duration: 2.7, col: 0, row: 1 },
  { word: "berbulu", start: 3.2, duration: 2.7, col: 1, row: 1 },
  { word: "basah", start: 6.2, duration: 2.7, col: 0, row: 0 },
  { word: "bercahaya", start: 6.2, duration: 2.7, col: 1, row: 0 },
  { word: "berpori", start: 6.2, duration: 2.7, col: 0, row: 1 },
  { word: "ubin", start: 6.2, duration: 2.7, col: 1, row: 1 },
];
