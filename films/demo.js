// Film demo HyperMotion (6 detik, tanpa VO) — port dari
// Di-port dari film demo proyek sumber (template/src/films/demo/film.tsx).
// Tiga shot bahasa visual HyperMotion: close-up + punch-in, kerumunan bersorak,
// meriam menembak dengan kilatan, asap, dan puing.
// Fase 2: efek non-padat (asap lembut, berkas cahaya, debu, kilau) + arah
// cahaya per shot (matahari + rim light) + wajah modular dari paket faces/.
import * as THREE from "../assets/vendor/three.module.min.js";
import {
  M, G, box, textured,
  buildGround, buildWall, buildTower, buildTree,
  buildAvatar, applyPose, idle, CAST,
  buildArmy, buildCannon, buildBlast, buildBall, buildImpact,
  buildSoftSmoke, buildLightShaft, buildDustMotes, buildSparkles,
  makeCaptions, exprAt, blinkOn, blinkEyesFor, talkMouthAt,
} from "../engine/hypermotion.js";

export const SECONDS = 6.0; // offset 0 + voLen 5.4 + tail 0.6
export const END = 6.0;

/** Titik-titik di busur bola (untuk jejak asap): a -> b, busur `arc`, n titik. */
const arcPoints = (a, b, arc, n) => Array.from({ length: n }, (_, i) => {
  const u = (i + 0.5) / n;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * arc, a[2] + (b[2] - a[2]) * u];
});

/** Set demo — dipakai ketiga shot (sama seperti aslinya). */
export function buildWorld() {
  const g = new THREE.Group();
  g.add(buildGround("grass", 400, 60));
  g.add(buildWall({ from: -60, to: 60, z: -30, h: 12, t: 4 }));
  for (const x of [-40, -14, 14, 40]) g.add(buildTower({ x, z: -30, w: 7, h: 18 }));
  const trees = [[-22, 0], [-10, 1], [12, 0], [24, 1]];
  for (const [x, i] of trees) {
    g.add(buildTree([x, 0, -14 - (i % 2) * 4], 1.1, i % 2 ? "cypress" : "round"));
  }
  g.add(M(box(14, 0.3, 40, 0.05), textured("cobble", [3, 8]), [0, 0.1, 6], { cast: false, recv: true }));
  return g;
}

// ── Shot 1 (0–2 dtk): close-up Fatih + punch-in ─────────────────────────────
function buildShot1() {
  const group = new THREE.Group();
  const rig = buildAvatar(CAST.fatih, { expr: "determined", packExpr: "determined" });
  group.add(rig.group);
  // Berkas cahaya hangat dari kanan-atas ke bahu Fatih + kolam cahaya.
  const shaft = buildLightShaft({ from: [7, 15, -4], to: [-0.5, 3.5, 1], r0: 1.1, r1: 3.4, color: "#ffe9c0", opacity: 0.22, seed: 5 });
  group.add(shaft.group);
  // Debu beterbangan di sekitar Fatih — udara terasa hidup.
  const dust = buildDustMotes({ center: [0, 4.5, 2], size: [7, 6, 6], n: 70, color: "#ffe9c0", opacity: 0.4, seed: 5 });
  group.add(dust.group);
  // Asap tipis naik di latar (di tepi frame close-up) — loop terus-menerus.
  const wisps = buildSoftSmoke({ pos: [-4.5, 0.5, -9], n: 8, spread: [3, 0.5, 2], rise: 6, size: [1.6, 3.6], color: "#cfc8bd", opacity: 0.26, life: 4.5, seed: 11 });
  group.add(wisps.group);
  const wisps2 = buildSoftSmoke({ pos: [4.5, 0.5, -11], n: 6, spread: [2.5, 0.5, 2], rise: 5, size: [1.4, 3.2], color: "#cfc8bd", opacity: 0.22, life: 4, seed: 12 });
  group.add(wisps2.group);
  return {
    group,
    update(tl) {
      applyPose(rig, idle(tl));
      // Timeline ekspresi (fase 3, pola asli exprAt): fokus -> teriak saat
      // punch 0,9 dtk ("besar!") -> senyum lega 1,6 dtk (kemenangan).
      // Kata "tekad" (0,6-0,9) diucapkan: mulut bicara, mata tetap determined.
      // Kedip sesekali (jendela 1,1-1,22 dtk, di tengah shout).
      const face = exprAt(tl, [[0, "determined"], [0.9, "shout"], [1.6, "grin"]]);
      const ov = {};
      if (tl >= 0.6 && tl < 0.9) { const tm = talkMouthAt(tl, "determined"); if (tm) ov.mouth = tm; }
      if (blinkOn(tl, 7)) { const be = blinkEyesFor(face); if (be) ov.eyes = be; }
      rig.setPackExpr(face, Object.keys(ov).length ? ov : null);
      shaft.update(tl);
      dust.update(tl);
      wisps.update(tl);
      wisps2.update(tl);
    },
  };
}

// ── Shot 2 (2–4 dtk): kerumunan bersorak, look golden ───────────────────────
function buildShot2() {
  // Fase 3: wajah MENGHADAP kamera (yaw 0 — seperti demo asli; port lama
  // memakai default yaw PI sehingga kerumunan membelakangi kamera).
  // Ekspresi per baris: depan paling intens, belakang lebih tenang.
  const army = buildArmy({ rows: 3, cols: 8, origin: [-10, 0, 4], dz: 3.6, mode: "cheer", seed: 2, yaw: 0,
    exprs: [["shout", "epic", "laugh", "grin"], ["shout", "happy", "grin", "smile"], ["happy", "smile", "grin", "smile"]] });
  const group = new THREE.Group();
  group.add(army.group);
  // Dua berkas cahaya golden-hour menyilang kerumunan (dari arah matahari).
  const shaft1 = buildLightShaft({ from: [-16, 17, 12], to: [-4, 0, 8], r0: 2.0, r1: 5.0, color: "#ffc37a", opacity: 0.20, seed: 7 });
  group.add(shaft1.group);
  const shaft2 = buildLightShaft({ from: [-8, 19, 2], to: [6, 0, 10], r0: 1.6, r1: 4.2, color: "#ffbf70", opacity: 0.16, seed: 8 });
  group.add(shaft2.group);
  // Debu emas + kilau di atas kerumunan — energi sorakan.
  const dust = buildDustMotes({ center: [-2, 5, 6], size: [26, 9, 14], n: 90, color: "#ffd9a0", opacity: 0.5, seed: 9 });
  group.add(dust.group);
  const sparkles = buildSparkles([0, 9, 6], 24, 6, 1);
  group.add(sparkles.group);
  return {
    group,
    update(_tl, T) {
      army.update(T);
      shaft1.update(_tl);
      shaft2.update(_tl);
      dust.update(_tl);
      sparkles.update(_tl);
    },
  };
}

// ── Shot 3 (4–6 dtk): meriam menembak ───────────────────────────────────────
function buildShot3() {
  const group = new THREE.Group();
  const holder = G([0, 0, 4], [0, Math.PI, 0]);
  const cannon = buildCannon();
  holder.add(cannon.group);
  group.add(holder);
  const blast = buildBlast([0, 4.6, -4.2], [0, 0.1, -1]);
  const ball = buildBall([0, 4.6, -4.5], [0, 6, -28], 0.9, 3);
  const impact = buildImpact([0, 6, -28]);
  group.add(blast.group, ball.group, impact.group);
  // Jejak asap di busur bola meriam: muncul mengikuti bola, lalu mengembang & hilang.
  const trail = buildSoftSmoke({ points: arcPoints([0, 4.6, -4.5], [0, 6, -28], 3, 10), n: 10, rise: 0.4, size: [1.2, 2.6], color: "#d8d2c8", opacity: 0.5, life: 1.6, stagger: 0.09, loop: false, seed: 21, drift: [0.3, 0, 0] });
  group.add(trail.group);
  // Berkas cahaya hangat dari matahari rendah (kanan-belakang).
  const shaft = buildLightShaft({ from: [15, 13, -13], to: [-1, 2, 3], r0: 1.8, r1: 4.6, color: "#ffb27a", opacity: 0.18, seed: 22 });
  group.add(shaft.group);
  const dust = buildDustMotes({ center: [0, 5, -2], size: [18, 8, 18], n: 60, color: "#ffd2a0", opacity: 0.4, seed: 23 });
  group.add(dust.group);
  return {
    group,
    update(tl) {
      cannon.setRecoil(Math.max(0, 1 - Math.abs(tl - 0.25) * 4));
      blast.update(tl - 0.25);
      ball.update(tl - 0.25);
      impact.update(tl - 1.15);
      trail.update(tl - 0.25);
      shaft.update(tl);
      dust.update(tl);
    },
  };
}

export const SHOTS = [
  {
    at: 0,
    set: "demo",
    cam: { p: [[0.6, 4.2, 9.5], [0.4, 4.3, 8.4]], t: [[0, 4.6, 0], [0, 4.7, 0]], fov: [36, 33] },
    punch: [{ at: 0.9, amt: 0.15 }],
    // Rim dingin dari belakang-kiri: pisahkan Fatih dari tembok bata.
    rim: { dir: [-0.55, 0.45, -0.85], color: "#b9d2ff", intensity: 1.6 },
    build: buildShot1,
  },
  {
    at: 2,
    set: "demo",
    look: "golden",
    cam: { p: [[18, 13, 40], [13, 11, 34]], t: [[-1, 3, 6], [-1, 3, 6]], fov: [42, 38] },
    // Fill hangat dari kanan-depan (pantulan golden-hour).
    rim: { dir: [0.7, 0.3, 0.6], color: "#ffd9a0", intensity: 1.0 },
    build: buildShot2,
  },
  {
    at: 4,
    set: "demo",
    cam: { p: [[17, 6, 19], [15, 6.2, 16]], t: [[0, 4, -5], [0, 4.5, -9]], fov: [48, 44] },
    shake: 2.2,
    punch: [{ at: 4.25, amt: 0.12 }],
    // Matahari rendah dari kanan-belakang: bayangan panjang dramatis di atas batu.
    light: { sun: [0.78, 0.3, -0.5], sunColor: "#ffab6e", sunI: 3.4 },
    // Fill dingin dari depan-kiri supaya sisi kamera tidak gelap total.
    rim: { dir: [-0.6, 0.5, 0.7], color: "#7fa8ff", intensity: 1.5 },
    build: buildShot3,
  },
];

// ── Caption (kata + timing; tanpa VO, kata ditulis langsung seperti aslinya) ──
const W = (w, s, e) => ({ w, s, e });
export const CAPTIONS = makeCaptions({
  words: [W("Satu", 0.1, 0.5), W("tekad", 0.6, 0.9), W("besar!", 0.95, 1.6), W("Semua", 2.1, 2.6), W("bersorak", 2.7, 3.5), W("BOOM!", 4.25, 5.2)],
});
// Jendela tampil tiap kata (dari logika hold makeCaptions.wordAt):
// tampil [s, hold) — dipakai sebagai data-start/data-duration di demo.html.
export const CAPTION_CLIPS = [
  { word: "Satu", start: 0.1, duration: 0.5 },
  { word: "tekad", start: 0.6, duration: 0.35 },
  { word: "besar", start: 0.95, duration: 1.0 },
  { word: "Semua", start: 2.1, duration: 0.6 },
  { word: "bersorak", start: 2.7, duration: 1.15 },
  { word: "BOOM", start: 4.25, duration: 1.35 },
];
