// PETA EKSPRESI FORMAT-AGNOSTIK (Fase 4, lanjutan).
// Masalah yang dipecahkan: preset di `presets.js` TERIKAT ke faces-pack PNG
// proyek sumber (mata/bibir/decal + avatar balok/Lego) — tidak bisa dipakai
// langsung untuk karakter lain (kartun bukan Lego, hewan yang bicara, dst).
// Peta ini mendefinisikan TIAP ekspresi dalam parameter wajah UNIVERSAL —
// angka & bentuk, bukan nama file PNG — supaya renderer format apa pun bisa
// menerjemahkannya. Satu peta, banyak wujud.
// Cara pakai:
//   universalOf("rage")                    -> spesifikasi abstrak marah meledak
//   universalAtLevel("surprise", 2.5)      -> kaget antara level 2 dan 3
//   smoothUniversal(T, seq, opts)          -> seperti smoothExpr, tapi di
//                                             ruang parameter universal
//                                             (kedip menutupi pergantian +
//                                             lerp easeInOut + micro).
// Pemetaan balik ke Lego (PNG mana) TIDAK ada di sini — itu urusan renderer
// Lego (`presets.js` + `resolveExpr`). Modul ini murni data + matematika.
import { easeInOut, lerp } from "../engine/hypermotion.js";

export const EXPR_MAP_VERSION = "1.0";

/** Skema parameter wajah universal — semua nilai ternormalisasi, semua
 *  renderer format apa pun bisa menerjemahkannya tanpa tahu faces-pack.
 *  Satuan: derajat untuk sudut kepala; sisanya 0..1 atau -1..1. */
export const FACE_PARAMS = {
  eyes: {
    // Bentuk kelopak/bukaan mata (kontur), BUKAN file PNG.
    shape: ["round", "oval", "narrow", "squint", "closed", "wide"],
    open: [0, 1], // 0 = tertutup, 1 = terbuka penuh
    gaze: [[-1, 1], [-1, 1]], // [x, y]: x -1 = lirik kiri, +1 = lirik kanan; y -1 = ke bawah, +1 = ke atas
    pupil: [0.5, 1.5], // 0,5 = mengecil (terkejut/terang), 1,5 = membesar (takut/gelap), 1 = normal
  },
  brows: {
    raise: [-1, 1], // alis bagian DALAM: -1 = tertekan ke bawah, 0 = netral, +1 = terangkat tinggi
    slant: [-1, 1], // kemiringan ujung DALAM: -1 = turun (marah), +1 = naik (sedih), 0 = datar
    asym: [-1, 1], // asimetri: + = alis kiri lebih tinggi, - = alis kanan lebih tinggi, 0 = simetris
  },
  mouth: {
    shape: ["closed", "smile", "openSmile", "grin", "o", "flat", "frown", "smirk", "shout", "pursed"],
    open: [0, 1], // 0 = tertutup (rahang rapat), 1 = menganga penuh
    width: [0, 1], // 0 = menyempit/mengerucut, 1 = melebar penuh (senyum lebar)
    corner: [-1, 1], // sudut bibir: -1 = tertarik ke bawah, +1 = tertarik ke atas
    teeth: "boolean", // gigi terlihat
  },
  head: {
    pitch: "derajat", // + = angguk ke bawah (dagu turun), - = dagu naik
    yaw: "derajat", // + = menoleh ke kanan, - = menoleh ke kiri
    tilt: "derajat", // + = miring ke kiri (roll), - = miring ke kanan
    lean: [-1, 1], // badan: -1 = condong ke belakang, +1 = condong ke depan
  },
  extras: {
    blush: [0, 1], // pipi merona
    tears: [0, 1], // air mata (0,5 = satu tetes, 1 = bercucuran)
    sweat: [0, 1], // keringat
    angerMark: "boolean", // tanda marah (decal 💢)
  },
  arms: ["rest", "shocked", "hips", "think"], // petunjuk pose lengan/badan (bukan wajah, tapi bagian dari staging ekspresi)
};

/** Nilai default (wajah netral) — titik awal semua interpolasi. */
export const NEUTRAL_UNIVERSAL = {
  label: "Netral", family: null, level: 0, source: "pack",
  eyes: { shape: "round", open: 0.85, gaze: [0, 0], pupil: 1 },
  brows: { raise: 0, slant: 0, asym: 0 },
  mouth: { shape: "closed", open: 0, width: 0.3, corner: 0, teeth: false },
  head: { pitch: 0, yaw: 0, tilt: 0, lean: 0 },
  extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
  arms: "rest",
};

/** Spesifikasi universal TIAP ekspresi. `source`: "preset" = 17 preset baru
 *  Fase 4 (`presets.js`); "pack" = wajah dasar Fase 3 (dipakai keluarga
 *  level — lihat UNIVERSAL_LEVELS). Nilai didasarkan pada arti SEMANTIK
 *  bagian PNG-nya (mis. eyes-Scared = mata lebar + pupil mengecil,
 *  mouth-Oooh2 = mulut "o" menganga), BUKAN nama file-nya.
 *  Catatan satuan: pitch/yaw/tilt dalam DERAJAT (hp/hy Lego × 57,3);
 *  lean dinormalisasi -1..1 (lean Lego × ~6,7, mis. 0,15 → 1,0). */
export const UNIVERSAL_EXPRS = {
  // ── Senyum (gradasi) ───────────────────────────────────────────────────
  smileThin: {
    label: "Senyum tipis", family: "smile", level: 1, source: "preset",
    eyes: { shape: "round", open: 0.85, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0, slant: 0, asym: 0 },
    mouth: { shape: "smile", open: 0, width: 0.35, corner: 0.3, teeth: false },
    head: { pitch: 0, yaw: 0, tilt: 0, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  smileSoft: {
    label: "Senyum lembut", family: "smile", level: 2, source: "preset",
    eyes: { shape: "narrow", open: 0.7, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.1, slant: 0, asym: 0 },
    mouth: { shape: "smile", open: 0.1, width: 0.55, corner: 0.5, teeth: false },
    head: { pitch: 0, yaw: 0, tilt: 0, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  smileOpen: {
    label: "Senyum terbuka", family: "smile", level: 3, source: "preset",
    eyes: { shape: "narrow", open: 0.7, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.1, slant: 0, asym: 0 },
    mouth: { shape: "openSmile", open: 0.45, width: 0.65, corner: 0.6, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.3 },
    extras: { blush: 0.6, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  smileWide: {
    label: "Senyum lebar", family: "smile", level: 5, source: "preset",
    eyes: { shape: "narrow", open: 0.55, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.15, slant: 0, asym: 0 },
    mouth: { shape: "openSmile", open: 0.6, width: 0.85, corner: 0.8, teeth: true },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.3 },
    extras: { blush: 0.8, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  // ── Kaget (gradasi) ────────────────────────────────────────────────────
  surpriseMild: {
    label: "Kaget ringan", family: "surprise", level: 1, source: "preset",
    eyes: { shape: "wide", open: 0.9, gaze: [0, 0], pupil: 0.9 },
    brows: { raise: 0.5, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.25, width: 0.3, corner: 0, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  surpriseMed: {
    label: "Kaget sedang", family: "surprise", level: 2, source: "preset",
    eyes: { shape: "wide", open: 0.95, gaze: [0, 0], pupil: 0.85 },
    brows: { raise: 0.6, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.5, width: 0.35, corner: 0, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.3 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  shockMed: {
    label: "Kaget besar", family: "surprise", level: 3, source: "preset",
    eyes: { shape: "wide", open: 1, gaze: [0, 0], pupil: 0.7 },
    brows: { raise: 0.8, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.65, width: 0.35, corner: 0, teeth: false },
    head: { pitch: -5, yaw: 0, tilt: 0, lean: -0.5 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "shocked",
  },
  shockBig: {
    label: "Syok", family: "surprise", level: 5, source: "preset",
    eyes: { shape: "wide", open: 1, gaze: [0, 0], pupil: 0.6 },
    brows: { raise: 1, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.85, width: 0.4, corner: 0, teeth: false },
    head: { pitch: -6, yaw: 0, tilt: 0, lean: -0.7 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "shocked",
  },
  // ── Sedih (gradasi) ────────────────────────────────────────────────────
  sadHold: {
    label: "Menahan tangis", family: "sad", level: 1, source: "preset",
    eyes: { shape: "oval", open: 0.7, gaze: [0, -0.2], pupil: 1 },
    brows: { raise: 0.2, slant: 0.6, asym: 0 },
    mouth: { shape: "flat", open: 0, width: 0.3, corner: -0.4, teeth: false },
    head: { pitch: 9, yaw: 0, tilt: 0, lean: 0.5 },
    extras: { blush: 0, tears: 0.5, sweat: 0, angerMark: false },
    arms: "rest",
  },
  // ── Marah (gradasi) ────────────────────────────────────────────────────
  annoyed: {
    label: "Kesal", family: "angry", level: 1, source: "preset",
    eyes: { shape: "squint", open: 0.45, gaze: [0, 0], pupil: 1 },
    brows: { raise: -0.2, slant: -0.6, asym: 0 },
    mouth: { shape: "flat", open: 0, width: 0.35, corner: -0.5, teeth: false },
    head: { pitch: 0, yaw: 6, tilt: 0, lean: 0.3 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  rage: {
    label: "Marah meledak", family: "angry", level: 5, source: "preset",
    eyes: { shape: "squint", open: 0.35, gaze: [0, 0], pupil: 0.9 },
    brows: { raise: -0.4, slant: -1, asym: 0 },
    mouth: { shape: "shout", open: 0.9, width: 0.7, corner: -0.2, teeth: true },
    head: { pitch: 6, yaw: 0, tilt: 0, lean: 1 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: true },
    arms: "shocked",
  },
  // ── Ekspresi campuran / situasi ────────────────────────────────────────
  confused: {
    label: "Bingung", family: null, level: 3, source: "preset",
    eyes: { shape: "oval", open: 0.8, gaze: [0.3, 0.1], pupil: 1 },
    brows: { raise: 0.3, slant: 0, asym: 0.7 },
    mouth: { shape: "flat", open: 0.1, width: 0.35, corner: -0.1, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 10, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  curious: {
    label: "Penasaran", family: null, level: 3, source: "preset",
    eyes: { shape: "wide", open: 0.9, gaze: [0, 0.1], pupil: 1.1 },
    brows: { raise: 0.7, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.3, width: 0.3, corner: 0, teeth: false },
    head: { pitch: 6, yaw: 0, tilt: 7, lean: 0.8 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  proud: {
    label: "Bangga", family: null, level: 4, source: "preset",
    eyes: { shape: "narrow", open: 0.7, gaze: [0, 0.1], pupil: 1 },
    brows: { raise: 0.4, slant: 0, asym: 0 },
    mouth: { shape: "smirk", open: 0, width: 0.5, corner: 0.4, teeth: false },
    head: { pitch: -7, yaw: 0, tilt: 0, lean: -0.7 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "hips",
  },
  thinking: {
    label: "Berpikir", family: null, level: 3, source: "preset",
    eyes: { shape: "oval", open: 0.8, gaze: [0.4, 0.5], pupil: 1 },
    brows: { raise: 0.2, slant: 0, asym: 0.3 },
    mouth: { shape: "closed", open: 0, width: 0.3, corner: 0, teeth: false },
    head: { pitch: 5, yaw: 0, tilt: 6, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "think",
  },
  relieved: {
    label: "Lega", family: null, level: 3, source: "preset",
    eyes: { shape: "narrow", open: 0.6, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0, slant: 0, asym: 0 },
    mouth: { shape: "smile", open: 0.15, width: 0.5, corner: 0.4, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.5 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  suspicious: {
    label: "Curiga", family: null, level: 3, source: "preset",
    eyes: { shape: "oval", open: 0.8, gaze: [-0.8, 0], pupil: 1 },
    brows: { raise: 0, slant: -0.3, asym: 0.8 },
    mouth: { shape: "smirk", open: 0, width: 0.45, corner: 0.3, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: -9, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  // ── Wajah dasar Fase 3 (dipakai keluarga level) ────────────────────────
  // Nilai dari arti bagian pack.json-nya (mis. grin = Excited + happyteeth).
  neutral: { ...NEUTRAL_UNIVERSAL },
  grin: {
    label: "Menyeringai lebar", family: "smile", level: 5, source: "pack",
    eyes: { shape: "narrow", open: 0.6, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.1, slant: 0, asym: 0 },
    mouth: { shape: "grin", open: 0.5, width: 0.8, corner: 0.7, teeth: true },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.3 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  scream: {
    label: "Menjerit", family: "surprise", level: 5, source: "pack",
    eyes: { shape: "wide", open: 1, gaze: [0, 0], pupil: 0.6 },
    brows: { raise: 0.9, slant: 0, asym: 0 },
    mouth: { shape: "shout", open: 0.95, width: 0.6, corner: 0, teeth: true },
    head: { pitch: -6, yaw: 0, tilt: 0, lean: -0.7 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "shocked",
  },
  sad: {
    label: "Sedih", family: "sad", level: 2, source: "pack",
    eyes: { shape: "oval", open: 0.65, gaze: [0, -0.2], pupil: 1 },
    brows: { raise: 0.2, slant: 0.7, asym: 0 },
    mouth: { shape: "frown", open: 0.1, width: 0.35, corner: -0.6, teeth: false },
    head: { pitch: 7, yaw: 0, tilt: 0, lean: 0.3 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  tear: {
    label: "Berkaca-kaca", family: "sad", level: 3, source: "pack",
    eyes: { shape: "oval", open: 0.65, gaze: [0, -0.2], pupil: 1 },
    brows: { raise: 0.2, slant: 0.7, asym: 0 },
    mouth: { shape: "frown", open: 0.1, width: 0.35, corner: -0.6, teeth: false },
    head: { pitch: 7, yaw: 0, tilt: 0, lean: 0.3 },
    extras: { blush: 0, tears: 0.7, sweat: 0, angerMark: false },
    arms: "rest",
  },
  cry: {
    label: "Menangis", family: "sad", level: 4, source: "pack",
    eyes: { shape: "squint", open: 0.5, gaze: [0, -0.3], pupil: 1 },
    brows: { raise: 0.2, slant: 0.9, asym: 0 },
    mouth: { shape: "shout", open: 0.8, width: 0.5, corner: -0.8, teeth: false },
    head: { pitch: 9, yaw: 0, tilt: 0, lean: 0.5 },
    extras: { blush: 0, tears: 1, sweat: 0, angerMark: false },
    arms: "rest",
  },
  frown: {
    label: "Cemberut", family: "angry", level: 2, source: "pack",
    eyes: { shape: "narrow", open: 0.5, gaze: [0, 0], pupil: 1 },
    brows: { raise: -0.1, slant: -0.7, asym: 0 },
    mouth: { shape: "frown", open: 0.05, width: 0.35, corner: -0.6, teeth: false },
    head: { pitch: 0, yaw: 3, tilt: 0, lean: 0.2 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  angry: {
    label: "Marah", family: "angry", level: 3, source: "pack",
    eyes: { shape: "squint", open: 0.4, gaze: [0, 0], pupil: 0.9 },
    brows: { raise: -0.3, slant: -0.85, asym: 0 },
    mouth: { shape: "grin", open: 0.3, width: 0.6, corner: -0.4, teeth: true },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: 0.7 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  mad: {
    label: "Sangat marah", family: "angry", level: 4, source: "pack",
    eyes: { shape: "squint", open: 0.4, gaze: [0, 0], pupil: 0.9 },
    brows: { raise: -0.3, slant: -0.85, asym: 0 },
    mouth: { shape: "grin", open: 0.3, width: 0.6, corner: -0.4, teeth: true },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: 0.7 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  happy: {
    label: "Gembira", family: "smile", level: 4, source: "pack",
    eyes: { shape: "narrow", open: 0.7, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.1, slant: 0, asym: 0 },
    mouth: { shape: "openSmile", open: 0.5, width: 0.7, corner: 0.6, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.3 },
    extras: { blush: 0.3, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  oh: {
    label: "Oh!", family: "surprise", level: 2, source: "pack",
    eyes: { shape: "round", open: 0.85, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.3, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.4, width: 0.3, corner: 0, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: 0 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
  shock: {
    label: "Terkejut", family: "surprise", level: 4, source: "pack",
    eyes: { shape: "wide", open: 1, gaze: [0, 0], pupil: 0.7 },
    brows: { raise: 0.8, slant: 0, asym: 0 },
    mouth: { shape: "o", open: 0.6, width: 0.35, corner: 0, teeth: false },
    head: { pitch: -5, yaw: 0, tilt: 0, lean: -0.5 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "shocked",
  },
  smile: {
    label: "Tersenyum", family: "smile", level: 3, source: "pack",
    eyes: { shape: "narrow", open: 0.7, gaze: [0, 0], pupil: 1 },
    brows: { raise: 0.1, slant: 0, asym: 0 },
    mouth: { shape: "smile", open: 0.15, width: 0.55, corner: 0.5, teeth: false },
    head: { pitch: 3, yaw: 0, tilt: 0, lean: -0.3 },
    extras: { blush: 0, tears: 0, sweat: 0, angerMark: false },
    arms: "rest",
  },
};

/** Keluarga level 1–5 — SAMA dengan EXPR_LEVELS di presets.js (nama jangkar).
 *  Level pecahan (mis. 2,5) = interpolasi antar jangkar tetangga. */
export const UNIVERSAL_LEVELS = {
  smile: ["smileThin", "smileSoft", "smileOpen", "smileWide", "grin"],
  surprise: ["surpriseMild", "surpriseMed", "shockMed", "shockBig", "scream"],
  sad: ["sadHold", "sad", "tear", "cry", "cry"],
  angry: ["annoyed", "frown", "angry", "mad", "rage"],
};

/** Ambil spesifikasi universal sebuah ekspresi (preset baru ATAU wajah dasar).
 *  Mengembalikan SALINAN (boleh diubah tanpa merusak peta). */
export function universalOf(name) {
  const s = UNIVERSAL_EXPRS[name];
  if (!s) throw new Error(`ekspresi tidak dikenal di peta: ${name}`);
  return JSON.parse(JSON.stringify(s));
}

/** Interpolasi dua spesifikasi universal (k 0..1). Angka di-lerp; bentuk
 *  kategorikal (mata/mulut/lengan) berganti di tengah (k >= 0,5); boolean
 *  ikut mayoritas (k >= 0,5). Dipakai untuk level pecahan & transisi. */
export function lerpUniversal(a, b, k) {
  const c = (x, y) => lerp(x, y, k);
  const cat = (x, y) => (k < 0.5 ? x : y);
  const bool = (x, y) => (k < 0.5 ? x : y);
  return {
    label: k < 0.5 ? a.label : b.label,
    family: a.family ?? b.family,
    level: c(a.level ?? 0, b.level ?? 0),
    source: "lerp",
    eyes: {
      shape: cat(a.eyes.shape, b.eyes.shape),
      open: c(a.eyes.open, b.eyes.open),
      gaze: [c(a.eyes.gaze[0], b.eyes.gaze[0]), c(a.eyes.gaze[1], b.eyes.gaze[1])],
      pupil: c(a.eyes.pupil, b.eyes.pupil),
    },
    brows: {
      raise: c(a.brows.raise, b.brows.raise),
      slant: c(a.brows.slant, b.brows.slant),
      asym: c(a.brows.asym, b.brows.asym),
    },
    mouth: {
      shape: cat(a.mouth.shape, b.mouth.shape),
      open: c(a.mouth.open, b.mouth.open),
      width: c(a.mouth.width, b.mouth.width),
      corner: c(a.mouth.corner, b.mouth.corner),
      teeth: bool(a.mouth.teeth, b.mouth.teeth),
    },
    head: {
      pitch: c(a.head.pitch, b.head.pitch),
      yaw: c(a.head.yaw, b.head.yaw),
      tilt: c(a.head.tilt, b.head.tilt),
      lean: c(a.head.lean, b.head.lean),
    },
    extras: {
      blush: c(a.extras.blush, b.extras.blush),
      tears: c(a.extras.tears, b.extras.tears),
      sweat: c(a.extras.sweat, b.extras.sweat),
      angerMark: bool(a.extras.angerMark, b.extras.angerMark),
    },
    arms: cat(a.arms, b.arms),
  };
}

/** Spesifikasi universal untuk keluarga + level (level boleh pecahan 1–5).
 *  Level bulat = jangkar; level pecahan = interpolasi antar jangkar. */
export function universalAtLevel(family, level) {
  const arr = UNIVERSAL_LEVELS[family];
  if (!arr) throw new Error(`keluarga ekspresi tidak dikenal: ${family}`);
  const l = Math.max(1, Math.min(5, level));
  const i = Math.min(3, Math.floor(l - 1));
  const f = l - 1 - i;
  if (f <= 0) return universalOf(arr[i]);
  return lerpUniversal(universalOf(arr[i]), universalOf(arr[i + 1]), f);
}

/** Micro-expression universal — override sebagian di atas spesifikasi yang
 *  sedang berjalan (dijadwalkan [detik, jenis, durasi]).
 *  - blink: mata menutup sesaat (kedip).
 *  - browRaise: alis terangkat sesaat ("oh?").
 *  - glance: mata melirik ke samping.
 *  - cheek: pipi naik (senyum sesaat) + mata sedikit menyipit.
 *  - wink: mata kiri menutup (kedip sebelah). `side` hanya berlaku di sini. */
export const MICRO_UNIVERSAL = {
  blink: { eyes: { open: 0 } },
  browRaise: { brows: { raise: 0.5 } },
  glance: { eyes: { gaze: [0.8, 0] } },
  cheek: { eyes: { open: -0.1 }, extras: { blush: 0.4 } },
  wink: { eyes: { open: 0 }, side: "left" },
};

/** Terapkan override sebagian (micro) ke spesifikasi — angka dijumlahkan
 *  (dijepit ke rentang), bentuk/boolean diganti. `side` diteruskan apa adanya
 *  (renderer yang menafsirkan: hanya sisi itu yang berubah). */
export function applyMicro(spec, partial) {
  const out = JSON.parse(JSON.stringify(spec));
  const add = (o, p, keys) => {
    for (const k of keys) if (p[k] !== undefined) o[k] = Math.max(-1.5, Math.min(1.5, o[k] + p[k]));
  };
  if (partial.eyes) {
    const e = out.eyes, p = partial.eyes;
    if (p.open !== undefined) e.open = Math.max(0, Math.min(1, p.open === 0 ? 0 : e.open + p.open));
    if (p.gaze) e.gaze = [Math.max(-1, Math.min(1, e.gaze[0] + p.gaze[0])), Math.max(-1, Math.min(1, e.gaze[1] + p.gaze[1]))];
    if (p.shape) e.shape = p.shape;
  }
  if (partial.brows) add(out.brows, partial.brows, ["raise", "slant", "asym"]);
  if (partial.extras) {
    for (const k of ["blush", "tears", "sweat"]) {
      if (partial.extras[k] !== undefined) {
        out.extras[k] = Math.max(0, Math.min(1, out.extras[k] + partial.extras[k]));
      }
    }
  }
  if (partial.side) out._microSide = partial.side;
  return out;
}

/** Transisi halus di ruang parameter universal — cerminan smoothExpr, tapi
 *  tanpa file PNG. Tiga lapis yang sama:
 *  1. Kedip menutupi pergantian — paruh pertama transisi: mata menutup
 *     (eyes.open -> 0), paruh kedua: ekspresi baru.
 *  2. Semua angka di-lerp easeInOut (mata, alis, mulut, kepala, ekstra).
 *  3. Micro-expression dijadwalkan di atasnya.
 *  seq = [[detik, nama], ...]; opts: { transDur (default 0,35), blinkMask
 *  (default true), micro: [[detik, jenis, durasi], ...] }.
 *  Kembalikan spesifikasi universal penuh + { label, inTransition }. */
export function smoothUniversal(T, seq, opts = {}) {
  const transDur = opts.transDur ?? 0.35;
  const blinkMask = opts.blinkMask ?? true;
  let i = 0;
  for (let j = 0; j < seq.length; j++) if (T >= seq[j][0]) i = j;
  const cur = universalOf(seq[i][1]);
  const prev = i > 0 ? universalOf(seq[i - 1][1]) : cur;
  const dt = T - seq[i][0];
  const inTransition = i > 0 && dt < transDur;
  let spec;
  if (!inTransition) {
    spec = cur;
  } else {
    const k = easeInOut(dt / transDur);
    spec = lerpUniversal(prev, cur, k);
    if (blinkMask && dt < transDur / 2) spec.eyes.open = 0; // paruh pertama: mata tertutup
  }
  for (const [t0, kind, dur] of opts.micro ?? []) {
    if (T >= t0 && T < t0 + dur) {
      const m = MICRO_UNIVERSAL[kind];
      if (m) spec = applyMicro(spec, m);
    }
  }
  return { ...spec, label: cur.label, inTransition };
}

/** Daftar semua nama ekspresi yang ada di peta (preset + wajah dasar). */
export const UNIVERSAL_NAMES = Object.keys(UNIVERSAL_EXPRS);
