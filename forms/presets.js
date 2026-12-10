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
  jelly: "dicubit \u2022 ditekan \u2022 membal kembali",
  gemoy: "cewek gemoy \u2022 pipi tembem \u2022 kenyal",
};

export const FORM_PRESETS = {
  // ── CAIR (air) — REVISI v3 (8 Des 2026, demo-v7 DITOLAK Dayat) ──────────
  // Sifat: BENING (bukan biru pekat), Fresnel (tembus dari atas, memantul
  // menyamping), aliran bergelombang + inti terang, mahkota percikan di
  // titik tumbukan, genangan lensa yang alasnya terlihat samar.
  // Pelajaran v1 (yang ditolak): opacity 0,93 = padat; silinder polos =
  // tiang; 10 bola pekat = "bola² apaan"; piringan bertepi keras = piring.
  // Pelajaran v2 (demo-v7, ditolak): inti terang TERLALU dominan (aliran
  // seperti "pita putih"); genangan TERLALU lebar + datar (piringan
  // raksasa, cuma bening); mahkota TERLALU kecil (hampir tak terlihat).
  liquid: {
    color: "#2a86c8",   // warna DALAM air (deep tint — terlihat menembus)
    skyColor: "#dff3ff", // warna pantulan langit (Fresnel menyamping)
    opacity: 0.32,      // opacity DASAR (bening — alas terlihat; Fresnel
                        // menaikkan ke ~0,85 hanya di sudut menyamping)
    roughness: 0.05,    // sangat licin -> specular tajam
    flowSpeed: 1.0,     // kecepatan alir & riak (1 = normal; 2 = deras)
    ripple: 0.5,        // kekuatan riak di permukaan (wobble normal-map)
    poolRadius: 1.5,    // jari-jari genangan (v3: 2,2 -> 1,5 — v2 terlalu
                        // lebar, memenuhi frame seperti piringan raksasa)
    poolDome: 0.30,     // seberapa berkubah genangan (v3: 0,18 -> 0,30 —
                        // lebih menggembung, bukan piringan datar)
    poolY: 0.3,         // tinggi permukaan genangan
    streamTop: 4.4,     // tinggi sumber aliran (keran) — muat dalam frame
    streamWidth: 0.30,  // diameter aliran (v3: 0,34 -> 0,30 — lebih ramping)
    coreAlpha: 0.22,    // opacity inti terang (v3: 0,5 -> 0,22 — v2 inti
                        // terlalu dominan, aliran seperti "pita putih")
    crownSpikes: 8,     // jumlah jari mahkota percikan di titik tumbukan
    crownHeight: 0.8,   // tinggi jari mahkota (v3: 0,5 -> 0,8 — v2 terlalu
                        // kecil, hampir tak terlihat di frame diam)
    crownRadius: 0.5,   // jarak jari mahkota dari sumbu (v3: 0,38 -> 0,5)
    microDropCount: 5,  // tetesan MIKRO di dekat mahkota saja (kecil +
                        // transparan — BUKAN bola besar di sepanjang aliran)
    microDropSize: 0.07, // jari-jari tetesan mikro
    splash: 1.0,        // intensitas cincin riak dari titik tumbukan
    scale: 1.0,         // skala keseluruhan (tetes kecil vs genangan besar)
  },
  // ── KENTAL (pasta / sambal) — REVISI v3 (8 Des 2026, demo-v7 ditolak) ──
  // Sifat: mengalir pelan, mengkilap, lengket, menahan bentuk, bisa ditarik /
  // melar, menetes pelan. Beda dari cair: lebih lambat, lebih tebal, lebih glossy.
  // Perbaikan v2: genangan lebih kecil + lebih menggembung (meniskus kental,
  // bukan piringan datar), ada gundukan "plop" saat tetes mendarat, tetesan
  // lebih kecil + lebih rendah (tidak menabrak caption).
  // Perbaikan v3: tetes LEBIH RENDAH (dripTop 3,0 — v2 tetes melayang jauh
  // di atas genangan, di frame diam kelihatan putus); benang LEBIH TEBAL +
  // jendela LEBIH PANJANG (v2 benang samar, hanya di sebagian kecil siklus);
  // genangan LEBIH KECIL (v2 kubah terlalu besar/dominan).
  viscous: {
    color: "#c0392b",   // warna sambal (merah)
    opacity: 1.0,       // pekat, tidak transparan seperti air
    roughness: 0.08,    // lebih licin dari air -> lebih mengkilap (glossy)
    flowSpeed: 0.25,    // kecepatan alir (jauh lebih lambat dari cair)
    thickness: 0.38,    // ketebalan gumpalan (radius tetes — v3: 0,42 -> 0,38)
    stretch: 1.4,       // seberapa jauh bisa ditarik/melar sebelum putus
    dripRate: 1.0,      // frekuensi tetes (1 = satu tetes tiap ~2,5 dtk)
    poolRadius: 1.5,    // jari-jari genangan kental (v3: 1,9 -> 1,5)
    poolDome: 0.5,      // seberapa menggembung genangan (meniskus kental)
    moundRadius: 0.45,  // jari-jari gundukan "plop" saat tetes mendarat
    poolY: 0.35,        // tinggi permukaan genangan
    dripTop: 3.0,       // tinggi sumber tetesan (v3: 3,8 -> 3,0 — lebih
                        // dekat ke genangan supaya tetes tidak kelihatan putus)
    threadWidth: 0.14,  // ketebalan benang lengket (v3: 0,1 -> 0,14)
    threadFrom: 0.30,   // awal jendela benang (fraksi siklus; v3: 0,45 -> 0,30)
    threadTo: 0.75,     // akhir jendela benang (v3: 0,7 -> 0,75)
    scale: 1.0,         // skala keseluruhan
  },
  // ── KENYAL (jelly) — REVISI v3 (8 Des 2026, arahan Dayat) ───────────────
  // Sifat: elastis, membal, squash-and-stretch; ditekan/dijatuhkan -> memantul
  // dan bergoyang, lalu kembali ke bentuk.
  // v3 (arahan Dayat: "kenyalnya harus beragam. Kayak kenyal dicubit
  // misalnya, kenyal kesentuh dll"): SATU shot menunjukkan EMPAT cara
  // kenyal — jatuh-membal, DICUBIT (dent sisi), DITEKAN (dent puncak +
  // gepeng), lalu goyang sisa. Dent via forms/dent.js.
  // Cacat v2: highlight "basah" (bola putih r 0,28) terbaca sebagai
  // lingkaran pink pucat bertepi keras seperti stiker — DIHAPUS di v3.
  jelly: {
    color: "#e86a9e",   // jelly stroberi (pink)
    opacity: 0.85,      // sedikit tembus pandang (translucent)
    roughness: 0.25,    // agak licin (basah) tapi tidak segloss air
    bounce: 1.0,        // kekuatan pantulan (tinggi pantulan pertama)
    wobble: 1.0,        // amplitudo goyangan setelah mendarat
    squash: 0.20,       // seberapa gepeng saat menghantam lantai (0-0,45)
                        // v2: 0,28 -> 0,20 — di 0,28 kubah sempat jadi
                        // piring datar di satu frame diam; di 0,20 kubah
                        // tetap terlihat di semua frame
    pinchDepth: 0.35,   // kedalaman lekukan saat DICUBIT (fraksi jari-jari;
                        // v3b: 0,25 -> 0,35 — v3a dent hampir tak terbaca)
    pressDepth: 0.30,   // kedalaman lekukan saat DITEKAN dari atas
                        // (v3b: 0,22 -> 0,30)
    dropHeight: 2.5,    // tinggi jatuh awal
    radius: 1.6,        // jari-jari kubah jelly
    scale: 1.0,         // skala keseluruhan (jelly kecil vs besar)
  },
  // ── GEMOY (cewek gemoy / tokoh gemoy) — REVISI v3 (8 Des 2026) ──────────
  // Sifat: GEMOY = KENYAL + bentuk karakter gemuk yang dikenali (arahan
  // Dayat: "gemoy itu ya kenyal tapikan punya bentuk tertentu gtu.
  // Biasanya kan cewek gemoy, tokoh gemoy gtu kan?").
  // v2 hanya bola polos berwajah (mochi) — v3 dibangun ulang sebagai
  // karakter chibi cewek gemoy: kepala BESAR + rambut sanggul dua + poni +
  // pipi TEMBEM besar + tubuh bulat gemuk + gaun + tangan/kaki pendek gemuk.
  // Kenyalnya terlihat LEWAT karakter: dicubit di pipi (dent pipi + pipi
  // merona ikut masuk), ditekan di perut (dent perut + gepeng), hop +
  // squash + goyang. Dent via forms/dent.js.
  gemoy: {
    color: "#ffe3ec",   // kulit mochi pink lembut
    hairColor: "#4a3226", // rambut cokelat gelap
    dressColor: "#b7a6e8", // gaun lavender
    roughness: 0.9,     // matte (plush, tidak mengkilap) — kebalikan jelly
    opacity: 1.0,       // padat, tidak transparan
    squish: 0.12,       // seberapa gepeng saat mendarat (lembut, kecil)
    hop: 0.35,          // tinggi lompatan pelan (kecil, imut)
    waddle: 0.06,       // goyangan kiri-kanan saat bergerak
    pinchDepth: 0.26,   // kedalaman lekukan saat pipi DICUBIT
                        // (v3b: 0,18 -> 0,26 — v3a dent hampir tak terbaca)
    pressDepth: 0.28,   // kedalaman lekukan saat perut DITEKAN
                        // (v3b: 0,20 -> 0,28)
    size: 1.5,          // jari-jari badan acuan (bulat gembul)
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
