// Film demo forms-pack (8 detik, tanpa VO) — Fase 4.
// Empat shot, satu bentuk per shot, masing-masing 2 detik, memakai PRESET
// default (langsung pakai, tanpa override) supaya yang dilihat Dayat adalah
// hasil preset yang sama: CAIR -> KENTAL -> KENYAL -> GEMOY.
// Set studio sederhana: lantai + alas (pedestal) — bentuk jadi fokus frame.
import * as THREE from "../assets/vendor/three.module.min.js";
import {
  M, G, box, buildGround,
  makeCaptions,
} from "../engine/hypermotion.js";
import { buildForm } from "../forms/index.js";

export const SECONDS = 8.0;
export const END = 8.0;

/** Set studio — dipakai keempat shot (sama). */
export function buildWorld() {
  const g = new THREE.Group();
  g.add(buildGround("plaster", 400, 60, "#cfc4b2"));
  // Alas (pedestal) tempat bentuk dipamerkan (y=0,6 = permukaan alas).
  g.add(M(box(7, 0.6, 7, 0.12), new THREE.MeshStandardMaterial({ color: new THREE.Color("#f2ead9"), roughness: 0.7 }), [0, 0.3, 0], { cast: true, recv: true }));
  return g;
}

// ── Shot 1 (0-2 dtk): CAIR — air mengalir ──────────────────────────────────
function buildShotLiquid() {
  const group = new THREE.Group();
  const form = buildForm("liquid"); // preset default
  form.group.position.set(0, 0.6, 0);
  group.add(form.group);
  return { group, update(tl) { form.update(tl); } };
}

// ── Shot 2 (2-4 dtk): KENTAL — pasta / sambal ──────────────────────────────
function buildShotViscous() {
  const group = new THREE.Group();
  const form = buildForm("viscous"); // preset default
  form.group.position.set(0, 0.6, 0);
  group.add(form.group);
  return { group, update(tl) { form.update(tl); } };
}

// ── Shot 3 (4-6 dtk): KENYAL — jelly membal ────────────────────────────────
function buildShotJelly() {
  const group = new THREE.Group();
  const form = buildForm("jelly"); // preset default
  form.group.position.set(0, 0.6, 0);
  group.add(form.group);
  return { group, update(tl) { form.update(tl); } };
}

// ── Shot 4 (6-8 dtk): GEMOY — mochi empuk ──────────────────────────────────
function buildShotGemoy() {
  const group = new THREE.Group();
  const form = buildForm("gemoy"); // preset default
  form.group.position.set(0, 0.6, 0);
  group.add(form.group);
  return { group, update(tl) { form.update(tl); } };
}

// Kamera: close-up pada alas, sedikit push-in tiap shot (bentuk mengisi frame).
const CAM = {
  p: [[0, 3.8, 11], [0, 3.5, 9.5]],
  t: [[0, 2.2, 0], [0, 2.2, 0]],
  fov: [40, 38],
};

export const SHOTS = [
  {
    at: 0, set: "forms", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotLiquid,
  },
  {
    at: 2, set: "forms", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotViscous,
  },
  {
    at: 4, set: "forms", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotJelly,
  },
  {
    at: 6, set: "forms", cam: CAM,
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShotGemoy,
  },
];

// ── Caption: label besar + sub kecil per shot ───────────────────────────────
const W = (w, s, e) => ({ w, s, e });
export const CAPTIONS = makeCaptions({
  words: [W("CAIR", 0.1, 2.0), W("KENTAL", 2.1, 4.0), W("KENYAL", 4.1, 6.0), W("GEMOY", 6.1, 8.0)],
});
// Jendela tampil tiap clip (dipakai sebagai data-start/data-duration di forms.html).
export const CAPTION_CLIPS = [
  { word: "CAIR", start: 0.1, duration: 1.9, cls: "caption" },
  { word: "mengalir \u2022 transparan \u2022 beriak", start: 0.35, duration: 1.65, cls: "sub" },
  { word: "KENTAL", start: 2.1, duration: 1.9, cls: "caption" },
  { word: "mengalir pelan \u2022 mengkilap \u2022 lengket", start: 2.35, duration: 1.65, cls: "sub" },
  { word: "KENYAL", start: 4.1, duration: 1.9, cls: "caption" },
  { word: "dicubit \u2022 ditekan \u2022 membal kembali", start: 4.35, duration: 1.65, cls: "sub" },
  { word: "GEMOY", start: 6.1, duration: 1.9, cls: "caption" },
  { word: "cewek gemoy \u2022 pipi tembem \u2022 kenyal", start: 6.35, duration: 1.65, cls: "sub" },
];
