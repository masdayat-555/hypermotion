// Film demo expressions-pack (6 detik, tanpa VO) — Fase 4.
// Tiga shot, close-up wajah Fatih, semua transisi lewat smoothExpr (bukan
// hard-cut): kedip menutupi pergantian + kepala/badan di-lerp halus +
// micro-expression di tengah ekspresi.
// Shot 1: gradasi kaget (level 1 -> 5). Shot 2: transisi halus contoh
// (bingung -> paham -> senang). Shot 3: kesal -> meledak -> lega.
import * as THREE from "../assets/vendor/three.module.min.js";
import {
  M, G, buildGround,
  buildAvatar, applyPose, idle, shocked, handsHips, think, CAST,
  makeCaptions,
} from "../engine/hypermotion.js";
import { smoothExpr } from "../expressions/index.js";

export const SECONDS = 6.0;
export const END = 6.0;

/** Set sederhana — lantai studio; kamera close-up wajah jadi fokus. */
export function buildWorld() {
  const g = new THREE.Group();
  g.add(buildGround("plaster", 400, 60, "#cfc4b2"));
  return g;
}

/** Pose dasar dari petunjuk lengan preset (rest/shocked/hips/think). */
const basePoseFor = (arms, tl) => {
  if (arms === "shocked") return shocked(tl);
  if (arms === "hips") return handsHips();
  if (arms === "think") return think(tl);
  return idle(tl);
};

/** Satu shot close-up: avatar + timeline ekspresi halus (seq + micro). */
function buildExprShot(seq, micro) {
  const group = new THREE.Group();
  const rig = buildAvatar(CAST.fatih, { expr: "neutral", packExpr: "neutral" });
  group.add(rig.group);
  return {
    group,
    update(tl) {
      const s = smoothExpr(tl, seq, { transDur: 0.35, micro });
      rig.setPackExpr(s.face, s.overrides);
      const base = basePoseFor(s.arms, tl);
      applyPose(rig, {
        ...base,
        hp: (base.hp || 0) + s.hp,
        hy: (base.hy || 0) + s.hy,
        lean: (base.lean || 0) + s.lean,
      });
    },
  };
}

// ── Shot 1 (0-2 dtk): gradasi kaget, level 1 -> 5 ──────────────────────────
// surpriseMild (0) -> surpriseMed (0,6) -> shockMed (1,1) -> shockBig (1,55).
// Micro: alis naik sesaat (0,3, "oh?"), kedip (1,35).
function buildShotSurprise() {
  return buildExprShot(
    [[0, "surpriseMild"], [0.6, "surpriseMed"], [1.1, "shockMed"], [1.55, "shockBig"]],
    [[0.3, "browRaise", 0.25], [1.35, "blink", 0.12]],
  );
}

// ── Shot 2 (2-4 dtk): transisi halus contoh — bingung -> paham -> senang ──
// confused (0) -> curious / "oh!" (0,7) -> smileWide (1,3).
// Micro: melirik (0,35, "hmm, lihat dulu"), pipi naik (1,5, senyum).
function buildShotUnderstand() {
  return buildExprShot(
    [[0, "confused"], [0.7, "curious"], [1.3, "smileWide"]],
    [[0.35, "glance", 0.3], [1.5, "cheek", 0.4]],
  );
}

// ── Shot 3 (4-6 dtk): kesal -> meledak -> lega ─────────────────────────────
// annoyed (0) -> rage (0,6) -> relieved (1,3).
// Micro: alis naik (0,25, kesal memuncak), kedip (1,15, sebelum lega).
function buildShotRage() {
  return buildExprShot(
    [[0, "annoyed"], [0.6, "rage"], [1.3, "relieved"]],
    [[0.25, "browRaise", 0.25], [1.15, "blink", 0.12]],
  );
}

// Kamera: close-up wajah (kepala di y~4,5), sedikit push-in tiap shot.
const CAM = {
  p: [[0, 4.6, 7.5], [0, 4.6, 6.8]],
  t: [[0, 4.5, 0], [0, 4.5, 0]],
  fov: [36, 33],
};

export const SHOTS = [
  {
    at: 0, set: "expressions", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotSurprise,
  },
  {
    at: 2, set: "expressions", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotUnderstand,
  },
  {
    at: 4, set: "expressions", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotRage,
  },
];

// ── Caption: label besar + sub kecil per shot ───────────────────────────────
const W = (w, s, e) => ({ w, s, e });
export const CAPTIONS = makeCaptions({
  words: [W("KAGET!", 0.1, 2.0), W("PAHAM!", 2.7, 4.0), W("LEGA", 5.3, 6.0)],
});
export const CAPTION_CLIPS = [
  { word: "KAGET!", start: 0.1, duration: 1.9, cls: "caption" },
  { word: "level 1 \u2192 5: ringan \u2192 syok", start: 0.35, duration: 1.65, cls: "sub" },
  { word: "bingung \u2192 paham \u2192 senang", start: 2.1, duration: 1.9, cls: "sub" },
  { word: "PAHAM!", start: 2.7, duration: 1.3, cls: "caption" },
  { word: "kesal \u2192 meledak \u2192 lega", start: 4.1, duration: 1.9, cls: "sub" },
  { word: "LEGA", start: 5.3, duration: 0.7, cls: "caption" },
];
