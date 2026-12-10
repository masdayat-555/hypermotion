// ── Preset TEKSTUR — Fase 4 (8 Des 2026) ────────────────────────────────────
// KOREKSI (Dayat): tekstur SUDAH ADA — jangan bikin dari nol. Fondasinya
// adalah sistem material proyek sumber (`template/src/engine/mats.ts`)
// yang SUDAH di-port ke `engine/hypermotion.js`:
//   plastic(color, rough=0.5)  — plastik halus, metalness 0
//   metal(color, rough=0.32)   — metalness 0.85
//   glow(color, intensity=2)   — emissive (memancarkan cahaya)
//   TEX                        — 10 tekstur prosedural kanvas: cobble,
//                                stone, planks, tiles, carpet, grass,
//                                sand, roof, plaster, ripple
//   textured(nama, rep, tint, rough=0.85) — material bertekstur (map)
//   water(color, rep=8)        — roughness 0.12, transparan, normal map
//                                riak yang bergerak (setWaterTime)
//   setWaterTime(t)            — menggerakkan offset normal map air
// Yang BARU di sini hanyalah PRESET-nya: memetakan nama-nama tekstur
// (halus, kasar, licin, licin mengkilap, matte/doff, glossy, berpori,
// berbutir, berserat, berbulu, basah, dll.) ke material + parameter yang
// sudah ada. Bukan sistem tekstur baru, bukan duplikat.
// KOREKSI KE-2 (Dayat, demo-v6): pola WARNA saja BUKAN tekstur — "itu cuma
// pola mozaik... tekstur itu ada naik turun permukaan, bisa acak bisa
// pattern. Bisa keliatan kasar". Maka sejak perbaikan ini, pola memakai
// RELIEF NYATA (textures/relief.js): medan ketinggian -> normal map +
// displacement map + roughness map. Klaim lama di bawah ini SALAH dan
// dicabut: "Roughness-lah yang paling menentukan apakah sebuah permukaan
// terasa halus/kasar" — SALAH: roughness hanya mengatur KILAP (finish);
// yang membuat permukaan terbaca KASAR adalah RELIEF (naik-turun).
// Riset taksonomi (PBR), DIPERBARUI: dua sumbu yang menentukan "rasa":
// (1) FINISH = kekasaran/kilap (roughness: 0 = cermin/glossy, 1 = matte;
//    glossiness = kebalikan roughness; metalness: 0 = non-logam, 1 = logam)
// (2) TEKSTUR = relief permukaan (naik-turun: acak/noise atau pattern;
//    diwujudkan via height field -> normal/displacement/roughness map).
// Detail lengkap: textures/TEKSTUR.md (ciri, syarat, syarat wajib,
// jenis + syarat masing-masing, cara verifikasi).
//
// Struktur preset (seperti forms/ + expressions/):
//   - nilai default sudah bagus (langsung pakai)
//   - parameter terbuka (bisa diubah: roughness, kilap, warna, tint, rep)
//   - bisa di-skala (rep = kerapatan pola; roughness = intensitas kilap)
// Pakai: textureMaterial("glossy") atau textureMaterial("kasar", "#ffffff").
// Demo: films/textures.js + compositions/textures.html (demo-v6.mp4).

import {
  plastic, metal, glow, water, setWaterTime,
} from "../engine/hypermotion.js";
import { reliefMaterial } from "./relief.js";

export { setWaterTime };

/**
 * Satu preset tekstur.
 *   label   — nama Indonesia (untuk label demo + README)
 *   kind    — "finish" (tanpa map, hanya roughness/metalness),
 *             "pattern" (dengan map prosedural), "special" (air/cahaya)
 *   desc    — sifatnya (1 kalimat)
 *   roughness / metalness — nilai PBR (untuk dokumentasi + override)
 *   build   — (color, p) => THREE.Material (memanggil builder engine)
 *   params  — nilai default parameter (terbuka, bisa di-override)
 *   color   — warna default (null = pakai warna yang diberikan pemanggil)
 */
export const TEXTURE_PRESETS = {
  // ── FINISH (tanpa map — hanya roughness/metalness) ────────────────────────
  halus: {
    label: "Halus", kind: "finish",
    desc: "Plastik halus — highlight lembut, permukaan rata.",
    roughness: 0.5, metalness: 0,
    build: (color, p) => plastic(color, p.roughness),
    params: { roughness: 0.5 },
  },
  matte: {
    label: "Matte / Doff", kind: "finish",
    desc: "Tanpa kilap — cahaya menyebar, highlight hampir hilang.",
    roughness: 0.95, metalness: 0,
    build: (color, p) => plastic(color, p.roughness),
    params: { roughness: 0.95 },
  },
  glossy: {
    label: "Glossy", kind: "finish",
    desc: "Sangat mengkilap — highlight tajam dan kecil.",
    roughness: 0.1, metalness: 0,
    build: (color, p) => plastic(color, p.roughness),
    params: { roughness: 0.1 },
  },
  licin: {
    label: "Licin", kind: "finish",
    desc: "Halus dan licin — highlight jelas tapi tidak setajam glossy.",
    roughness: 0.25, metalness: 0,
    build: (color, p) => plastic(color, p.roughness),
    params: { roughness: 0.25 },
  },
  licinMengkilap: {
    label: "Licin Mengkilap", kind: "finish",
    desc: "Seperti krom/cermin — pantulan berwarna, sangat licin.",
    roughness: 0.12, metalness: 0.85,
    build: (color, p) => metal(color, p.roughness),
    params: { roughness: 0.12 },
  },
  logam: {
    label: "Logam", kind: "finish",
    desc: "Metal standar — pantulan menyebar, kilap logam.",
    roughness: 0.32, metalness: 0.85,
    build: (color, p) => metal(color, p.roughness),
    params: { roughness: 0.32 },
  },

  // ── POLA (dengan map prosedural dari TEX + RELIEF NYATA) ─────────────────
  // Koreksi Dayat 8 Des 2026 (demo-v6): pola warna SAJA bukan tekstur —
  // permukaan harus NAIK-TURUN. Tiap pola di sini kini memakai relief.js:
  //   - height  : medan ketinggian (grid = grid pelukis warna, selaras)
  //   - disp    : skala displacement (satuan dunia; R bola demo = 1,1)
  //               — relief MAKRO: siluet ikut bergelombang
  //   - normal  : normalScale (relief MIKRO dari normal map Sobel)
  //   - seg     : segmen geometri bola ([lebar, tinggi]) — displacement
  //               butuh verteks yang cukup; 96x64 untuk pola kasar.
  //   - rep [1,1] : warna + relief memakai rep SAMA (selaras) dan pola
  //               BESAR supaya relief terbaca (bukan 2x2 yang kecil).
  kasar: {
    label: "Kasar", kind: "pattern",
    desc: "Batu bulat (cobble) — kubah besar, nat menjorok, siluet bergelombang.",
    roughness: 0.85, metalness: 0, map: "cobble",
    build: (color, p) => reliefMaterial("cobble", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.85, disp: 0.14, normal: 1.8, seed: 11 },
    seg: [96, 64],
  },
  berpori: {
    label: "Berpori", kind: "pattern",
    desc: "Batu bata (stone) — dataran bata, nat menjorok, lubang pori.",
    roughness: 0.85, metalness: 0, map: "stone",
    build: (color, p) => reliefMaterial("stone", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.85, disp: 0.07, normal: 2.0, seed: 21 },
    seg: [96, 64],
  },
  berbutir: {
    label: "Berbutir", kind: "pattern",
    desc: "Butiran pasir (sand) — butir kecil rapat, relief mikro.",
    roughness: 0.85, metalness: 0, map: "sand",
    build: (color, p) => reliefMaterial("sand", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.85, disp: 0.035, normal: 1.8, seed: 71 },
    seg: [96, 64],
  },
  berserat: {
    label: "Berserat", kind: "pattern",
    desc: "Serat kayu (planks) — alur memanjang yang menjorok.",
    roughness: 0.85, metalness: 0, map: "planks",
    build: (color, p) => reliefMaterial("planks", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.85, disp: 0.07, normal: 2.0, seed: 31 },
    seg: [96, 64],
  },
  berbulu: {
    label: "Berbulu", kind: "pattern",
    desc: "Rumput/serat halus (grass) — puncak mikro rapat, fuzzy.",
    roughness: 0.9, metalness: 0, map: "grass",
    build: (color, p) => reliefMaterial("grass", p),
    params: { rep: [1, 1], tint: "#e8dcc8", roughness: 0.9, disp: 0.045, normal: 1.8, seed: 61 },
    seg: [96, 64],
  },
  genteng: {
    label: "Genteng", kind: "pattern",
    desc: "Susunan genteng (roof) — baris genteng tumpang tindih.",
    roughness: 0.85, metalness: 0, map: "roof",
    build: (color, p) => reliefMaterial("roof", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.85, disp: 0.09, normal: 1.8, seed: 81 },
    seg: [96, 64],
  },
  plester: {
    label: "Plester", kind: "pattern",
    desc: "Dinding plester (plaster) — noise halus amplitudo kecil.",
    roughness: 0.9, metalness: 0, map: "plaster",
    build: (color, p) => reliefMaterial("plaster", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.9, disp: 0.02, normal: 1.2, seed: 91 },
    seg: [64, 48],
  },
  ubin: {
    label: "Ubin", kind: "pattern",
    desc: "Keramik kotak + berlian (tiles) — nat menjorok ke dalam.",
    roughness: 0.7, metalness: 0, map: "tiles",
    build: (color, p) => reliefMaterial("tiles", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.7, disp: 0.06, normal: 2.0, seed: 41 },
    seg: [96, 64],
  },
  karpet: {
    label: "Karpet", kind: "pattern",
    desc: "Permadani (carpet) — anyaman berselang-seling, serat rapat.",
    roughness: 0.95, metalness: 0, map: "carpet",
    build: (color, p) => reliefMaterial("carpet", p),
    params: { rep: [1, 1], tint: "#ffffff", roughness: 0.95, disp: 0.04, normal: 1.8, seed: 51 },
    seg: [96, 64],
  },

  // ── KHUSUS (air / cahaya) ────────────────────────────────────────────────
  basah: {
    label: "Basah", kind: "special",
    desc: "Permukaan air — transparan, riak bergerak (normal map).",
    roughness: 0.12, metalness: 0.05, map: "ripple",
    build: (color, p) => water(p.color, p.rep),
    params: { color: "#2a86c8", rep: 8 },
  },
  bercahaya: {
    label: "Bercahaya", kind: "special",
    desc: "Memancarkan cahaya sendiri (emissive) — seperti lampu/LED.",
    roughness: 0.6, metalness: 0,
    build: (color, p) => glow(color, p.intensity),
    params: { intensity: 2 },
  },
};

export const TEXTURE_NAMES = Object.keys(TEXTURE_PRESETS);
export const TEXTURE_LABELS = Object.fromEntries(
  Object.entries(TEXTURE_PRESETS).map(([k, v]) => [k, v.label]),
);

/** Preset + override (seperti withPreset di forms/). */
export function withTexturePreset(name, overrides = {}) {
  const p = TEXTURE_PRESETS[name];
  if (!p) throw new Error(`Preset tekstur tidak dikenal: ${name}`);
  return { ...p, params: { ...p.params, ...overrides } };
}

/**
 * Material dari preset tekstur.
 *   textureMaterial("glossy")                 — default, warna default
 *   textureMaterial("halus", "#d9a06a")        — warna dasar sama (demo)
 *   textureMaterial("kasar", null, { rep: [4,4] }) — override kerapatan pola
 * Warna default demo = "#d9a06a" (cokelat hangat) supaya perbedaan finish
 * (highlight) terlihat — warna yang sama, hanya tekstur yang berubah.
 * Untuk pola (pattern), `color` diabaikan (map punya warna sendiri) kecuali
 * `tint` di-override; untuk `basah`, warna air dari params.color.
 */
export const DEMO_COLOR = "#d9a06a";
export function textureMaterial(name, color = DEMO_COLOR, overrides = {}) {
  const p = TEXTURE_PRESETS[name];
  if (!p) throw new Error(`Preset tekstur tidak dikenal: ${name}`);
  const params = { ...p.params, ...overrides };
  // Pola: warna dasar tidak dipakai (map yang bicara) — kecuali tint.
  // Basah: warna air dari params.color (bukan argumen color).
  if (p.kind === "pattern") return p.build(null, params);
  if (name === "basah") return p.build(null, params);
  return p.build(color, params);
}

/**
 * Segmen geometri bola untuk preset ini ([lebar, tinggi]).
 * Pola ber-relief butuh verteks rapat supaya displacement terbaca
 * (96x64); finish/special cukup 48x32 (tanpa displacement).
 */
export function textureSegments(name) {
  const p = TEXTURE_PRESETS[name];
  if (!p) throw new Error(`Preset tekstur tidak dikenal: ${name}`);
  return p.seg ?? [48, 32];
}
