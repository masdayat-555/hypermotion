// Expressions-pack — PRESET ekspresi baru (Fase 4, melengkapi Fase 3).
// Fase 3 punya 47 ekspresi bernama (pack.json). Yang baru di sini: GRADASI &
// CAMPURAN — 17 preset (senyum tipis/lembut/terbuka/lebar, kaget ringan/
// sedang/besar/syok, sedih menahan tangis, marah kesal/meledak, plus bingung,
// bangga, berpikir, lega, curiga. Tiap preset: bagian wajah (mata/mulut/
// decal — file di faces-pack, diverifikasi ada) + gerak sekunder (miring
// kepala hy, angguk hp, condong badan lean, pose lengan).
// Cara pakai: preset diaplikasikan lewat setPackExpr("neutral", overrides)
// (base "neutral" hanya alas — ketiga slot di-override semua), jadi pack.json
// Fase 3 TIDAK diubah. Pose hp/hy/lean ditambahkan ke pose dasar film.
export const EXPR_PRESETS = {
  // ── Senyum (gradasi) ───────────────────────────────────────────────────
  smileThin: { // senyum tipis (level 1) — Normal3 = versi GELAP dari Normal
    label: "Senyum tipis", family: "smile", level: 1,
    eyes: "eyes-Normal3.png", mouth: "mouth-happyclosed.png", decal: null,
    hp: 0, hy: 0, lean: 0, arms: "rest",
  },
  smileSoft: { // senyum lembut (level 2) — Happy2 = versi GELAP dari Happy
    label: "Senyum lembut", family: "smile", level: 2,
    eyes: "eyes-Happy2.png", mouth: "mouth-Happy2.png", decal: null,
    hp: 0, hy: 0, lean: 0, arms: "rest",
  },
  smileOpen: { // senyum terbuka (level 3) — HappyOpened2 = versi GELAP
    label: "Senyum terbuka", family: "smile", level: 3,
    eyes: "eyes-Happy2.png", mouth: "mouth-HappyOpened2.png", decal: "decal-Blush.png",
    hp: 0.05, hy: 0, lean: -0.05, arms: "rest",
  },
  smileWide: { // senyum lebar (level 5) — mata menyipit = pipi naik
    label: "Senyum lebar", family: "smile", level: 5,
    eyes: "eyes-Excited.png", mouth: "mouth-HappyOpened2.png", decal: "decal-Blush.png",
    hp: 0.05, hy: 0, lean: -0.05, arms: "rest",
  },
  // ── Kaget (gradasi) ────────────────────────────────────────────────────
  surpriseMild: { // kaget ringan (level 1)
    label: "Kaget ringan", family: "surprise", level: 1,
    eyes: "eyes-wondering.png", mouth: "mouth-o.png", decal: null,
    hp: 0.05, hy: 0, lean: 0, arms: "rest",
  },
  surpriseMed: { // kaget sedang (level 2) — Oooh2 = versi GELAP dari Oooh
    label: "Kaget sedang", family: "surprise", level: 2,
    eyes: "eyes-wondering.png", mouth: "mouth-Oooh2.png", decal: null,
    hp: 0.05, hy: 0, lean: -0.05, arms: "rest",
  },
  shockMed: { // kaget besar (level 3) — mata takut + mulut menganga gelap
    label: "Kaget besar", family: "surprise", level: 3,
    eyes: "eyes-Scared.png", mouth: "mouth-Oooh2.png", decal: null,
    hp: -0.08, hy: 0, lean: -0.08, arms: "shocked",
  },
  shockBig: { // syok (level 5) — mata "ahh" + mulut menganga lebar
    label: "Syok", family: "surprise", level: 5,
    eyes: "eyes-devestoahh.png", mouth: "mouth-Oooh2.png", decal: null,
    hp: -0.1, hy: 0, lean: -0.1, arms: "shocked",
  },
  // ── Sedih (gradasi) ────────────────────────────────────────────────────
  sadHold: { // sedih menahan tangis (level 1) — satu tetes, mulut tertutup
    label: "Menahan tangis", family: "sad", level: 1,
    eyes: "eyes-worried_sad.png", mouth: "mouth-sadclosed.png", decal: "decal-TearDrop.png",
    hp: 0.15, hy: 0, lean: 0.08, arms: "rest",
  },
  // ── Marah (gradasi) ────────────────────────────────────────────────────
  annoyed: { // marah kesal (level 1)
    label: "Kesal", family: "angry", level: 1,
    eyes: "eyes-AngrySquint.png", mouth: "mouth-SadHalf.png", decal: null,
    hp: 0, hy: 0.1, lean: 0.05, arms: "rest",
  },
  rage: { // marah meledak (level 5) — mata terbaik marah + teriak + decal marah
    label: "Marah meledak", family: "angry", level: 5,
    eyes: "eyes-AngryEyesBEST.png", mouth: "mouth-yellteeth.png", decal: "decal-Angry.png",
    hp: 0.1, hy: 0, lean: 0.15, arms: "shocked",
  },
  // ── Ekspresi baru (campuran / situasi) ─────────────────────────────────
  confused: { // bingung — kepala miring (hy) adalah ciri bingung
    label: "Bingung", family: null, level: 3,
    eyes: "eyes-confused.png", mouth: "mouth-confusedmouth.png", decal: null,
    hp: 0.05, hy: 0.18, lean: 0, arms: "rest",
  },
  curious: { // penasaran — alis naik + condong ke depan (tertarik)
    label: "Penasaran", family: null, level: 3,
    eyes: "eyes-wonderingraised.png", mouth: "mouth-o.png", decal: null,
    hp: 0.1, hy: 0.12, lean: 0.12, arms: "rest",
  },
  proud: { // bangga — dagu naik (hp negatif) + dada tegak + tangan di pinggang
    label: "Bangga", family: null, level: 4,
    eyes: "eyes-happyeyebrow.png", mouth: "mouth-smirk.png", decal: null,
    hp: -0.12, hy: 0, lean: -0.1, arms: "hips",
  },
  thinking: { // berpikir — mata berpikir + tangan ke dagu
    label: "Berpikir", family: null, level: 3,
    eyes: "eyes-thinking.png", mouth: "mouth-neutral.png", decal: null,
    hp: 0.08, hy: 0.1, lean: 0, arms: "think",
  },
  relieved: { // lega — hembusan napas (badan rileks, condong ke belakang)
    label: "Lega", family: null, level: 3,
    eyes: "eyes-relived.png", mouth: "mouth-HappyHalf.png", decal: null,
    hp: 0.05, hy: 0, lean: -0.08, arms: "rest",
  },
  suspicious: { // curiga — lirik samping (side-eye) + senyum tipis sinis
    label: "Curiga", family: null, level: 3,
    eyes: "eyes-sideeye_browroght.png", mouth: "mouth-smirk.png", decal: null,
    hp: 0.05, hy: -0.15, lean: 0, arms: "rest",
  },
};

/** Pose (gerak sekunder) untuk ekspresi dasar pack.json yang dipakai di
 *  keluarga level — supaya transisi halus juga menggerakkan kepala/badan. */
export const BASE_EXPR_POSE = {
  smile: { hp: 0, hy: 0, lean: 0, arms: "rest" },
  happy: { hp: 0.05, hy: 0, lean: -0.05, arms: "rest" },
  grin: { hp: 0.05, hy: 0, lean: -0.05, arms: "rest" },
  oh: { hp: 0.05, hy: 0, lean: 0, arms: "rest" },
  shock: { hp: -0.08, hy: 0, lean: -0.08, arms: "shocked" },
  scream: { hp: -0.1, hy: 0, lean: -0.1, arms: "shocked" },
  sad: { hp: 0.12, hy: 0, lean: 0.05, arms: "rest" },
  tear: { hp: 0.12, hy: 0, lean: 0.05, arms: "rest" },
  cry: { hp: 0.15, hy: 0, lean: 0.08, arms: "rest" },
  frown: { hp: 0, hy: 0.05, lean: 0.03, arms: "rest" },
  angry: { hp: 0.05, hy: 0, lean: 0.1, arms: "rest" },
  mad: { hp: 0.05, hy: 0, lean: 0.1, arms: "rest" },
};

/** Keluarga level 1-5 (skala intensitas): exprAtLevel("surprise", 1) = kaget
 *  ringan, level 5 = syok. Tangis mentok di "cry" (level 4 = 5 — menangis
 *  memang titik maksimal sedih). Semua anggota keluarga memakai bagian
 *  GELAP (bukan varian putih eyes-Normal/Happy, mouth-Oooh/HappyOpened). */
export const EXPR_LEVELS = {
  smile: ["smileThin", "smileSoft", "smileOpen", "smileWide", "grin"],
  surprise: ["surpriseMild", "surpriseMed", "shockMed", "shockBig", "scream"],
  sad: ["sadHold", "sad", "tear", "cry", "cry"],
  angry: ["annoyed", "frown", "angry", "mad", "rage"],
};

/** Gabung preset dengan override (seperti withPreset di forms). */
export const exprPreset = (name, overrides = {}) => {
  const base = EXPR_PRESETS[name];
  if (!base) throw new Error(`preset ekspresi tidak dikenal: ${name}`);
  return { ...base, ...overrides };
};

/** Nama ekspresi untuk keluarga + level (level dijepit 1-5). */
export const exprAtLevel = (family, level) => {
  const arr = EXPR_LEVELS[family];
  if (!arr) throw new Error(`keluarga ekspresi tidak dikenal: ${family}`);
  const l = Math.max(1, Math.min(5, Math.round(level)));
  return arr[l - 1];
};

/** Selesaikan nama ekspresi (preset baru ATAU nama dasar pack.json) menjadi
 *  { face, overrides, hp, hy, lean, arms, label } yang siap dipakai film.
 *  Preset baru: face "neutral" + override ketiga slot. Dasar: face = nama,
 *  overrides = null (pakai bagian asli pack). */
export function resolveExpr(name) {
  const p = EXPR_PRESETS[name];
  if (p) {
    return {
      face: "neutral",
      overrides: { eyes: p.eyes, mouth: p.mouth, decal: p.decal },
      hp: p.hp, hy: p.hy, lean: p.lean, arms: p.arms, label: p.label,
    };
  }
  const pose = BASE_EXPR_POSE[name] ?? { hp: 0, hy: 0, lean: 0, arms: "rest" };
  return { face: name, overrides: null, hp: pose.hp, hy: pose.hy, lean: pose.lean, arms: pose.arms, label: name };
}

/** Selesaikan keluarga + level langsung menjadi ekspresi siap pakai. */
export const exprLevel = (family, level) => resolveExpr(exprAtLevel(family, level));

/** Semua file bagian (mata/mulut/decal) yang dipakai preset baru + micro —
 *  untuk di-preload film lewat preloadFacePack extraFiles. */
export const EXPR_PRESET_FILES = [
  ...new Set(Object.values(EXPR_PRESETS).flatMap((p) => [p.eyes, p.mouth, p.decal]).filter(Boolean)),
  "eyes-ClosedEyes.png", "eyes-RaisedEyebrow.png", "eyes-blockysideeye.png",
  "eyes-Happy2.png", "eyes-wink_left.png",
];
