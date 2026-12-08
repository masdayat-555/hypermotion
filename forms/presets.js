// Forms-pack — PRESET bentuk/material (Fase 4).
// Tiap preset: nilai default yang sudah bagus (langsung pakai) + parameter
// terbuka yang bisa diubah (modifikasi) dan di-skala (scale).
// Pola: preset datar (semua parameter di level atas) supaya merge = spread
// sederhana: withPreset("liquid", { flowSpeed: 2 }) — tanpa nilai mati.
// Dipakai demo-v4 (films/forms.js) — yang dilihat Dayat = hasil preset ini.
export const FORM_NAMES = ["liquid", "viscous", "jelly", "gemoy"];
export const FORM_LABELS = { liquid: "CAIR", viscous: "KENTAL", jelly: "KENYAL", gemoy: "GEMOY" };
export const FORM_SUBS = {
  liquid: "mengalir \u2022 transparan \u2022 beriak",
  viscous: "mengalir pelan \u2022 mengkilap \u2022 lengket",
  jelly: "membal \u2022 bergoyang \u2022 kembali ke bentuk",
  gemoy: "bulat \u2022 empuk \u2022 lembut",
};

export const FORM_PRESETS = {
  // ── CAIR (air) ───────────────────────────────────────────────────────────
  // Sifat: mengalir, transparan, memantulkan cahaya, riak, percikan, tetesan.
  liquid: {
    color: "#2a86c8",   // warna air (biru jernih)
    opacity: 0.93,      // transparan (tembus pandang, < 1)
    roughness: 0.12,    // sangat licin -> memantulkan cahaya
    flowSpeed: 1.0,     // kecepatan alir & riak (1 = normal; 2 = deras)
    ripple: 0.35,       // kekuatan riak di permukaan (normalScale)
    poolRadius: 3.2,    // jari-jari genangan (skala genangan)
    poolY: 0.3,         // tinggi permukaan genangan
    streamTop: 4.4,     // tinggi sumber aliran (keran) — muat dalam frame
    streamWidth: 0.36,  // diameter aliran (tebal pancuran)
    dropletCount: 10,   // jumlah tetesan jatuh
    dropletSize: 0.22,  // ukuran tetesan
    splash: 1.0,        // intensitas cincin percikan saat tetes menyentuh air
    scale: 1.0,         // skala keseluruhan (tetes kecil vs genangan besar)
  },
  // ── KENTAL (pasta / sambal) ──────────────────────────────────────────────
  // Sifat: mengalir pelan, mengkilap, lengket, menahan bentuk, bisa ditarik /
  // melar, menetes pelan. Beda dari cair: lebih lambat, lebih tebal, lebih glossy.
  viscous: {
    color: "#c0392b",   // warna sambal (merah)
    opacity: 1.0,       // pekat, tidak transparan seperti air
    roughness: 0.08,    // lebih licin dari air -> lebih mengkilap (glossy)
    flowSpeed: 0.25,    // kecepatan alir (jauh lebih lambat dari cair)
    thickness: 0.6,     // ketebalan gumpalan (radius tetes)
    stretch: 1.6,       // seberapa jauh bisa ditarik/melar sebelum putus
    dripRate: 1.0,      // frekuensi tetes (1 = satu tetes tiap ~2,5 dtk)
    poolRadius: 2.6,    // jari-jari genangan kental
    poolY: 0.35,        // tinggi permukaan genangan
    dripTop: 4.4,       // tinggi sumber tetesan — muat dalam frame
    scale: 1.0,         // skala keseluruhan
  },
  // ── KENYAL (jelly) ───────────────────────────────────────────────────────
  // Sifat: elastis, membal, squash-and-stretch; ditekan/dijatuhkan -> memantul
  // dan bergoyang, lalu kembali ke bentuk.
  jelly: {
    color: "#e86a9e",   // jelly stroberi (pink)
    opacity: 0.85,      // sedikit tembus pandang (translucent)
    roughness: 0.25,    // agak licin (basah) tapi tidak segloss air
    bounce: 1.0,        // kekuatan pantulan (tinggi pantulan pertama)
    wobble: 1.0,        // amplitudo goyangan setelah mendarat
    squash: 0.28,       // seberapa gepeng saat menghantam lantai (0-0,45)
    dropHeight: 2.5,    // tinggi jatuh awal
    radius: 1.6,        // jari-jari kubah jelly
    scale: 1.0,         // skala keseluruhan (jelly kecil vs besar)
  },
  // ── GEMOY (mochi / plush) ────────────────────────────────────────────────
  // Sifat: lucu/gembul, lembut, bulat, empuk; permukaan matte (tidak mengkilap),
  // sedikit squishy saat bergerak.
  gemoy: {
    color: "#ffe3ec",   // mochi pink lembut
    roughness: 0.9,     // matte (plush, tidak mengkilap) — kebalikan jelly
    opacity: 1.0,       // padat, tidak transparan
    squish: 0.12,       // seberapa gepeng saat mendarat (lembut, kecil)
    hop: 0.35,          // tinggi lompatan pelan (kecil, imut)
    waddle: 0.06,       // goyangan kiri-kanan saat bergerak
    size: 1.5,          // jari-jari badan (bulat gembul)
    cheek: 1.0,         // intensitas pipi merona (blush)
    scale: 1.0,         // skala keseluruhan (mochi kecil vs besar)
  },
};

/** Gabung preset dengan override: withPreset("liquid", { flowSpeed: 2 }).
 *  Kunci yang tidak di-override tetap memakai default. */
export const withPreset = (name, overrides = {}) => {
  const base = FORM_PRESETS[name];
  if (!base) throw new Error(`preset bentuk tidak dikenal: ${name}`);
  return { ...base, ...overrides };
};

/** Ambil preset + terapkan skala keseluruhan (mengalikan ukuran). */
export const scaledPreset = (name, scale, overrides = {}) =>
  withPreset(name, { scale, ...overrides });
