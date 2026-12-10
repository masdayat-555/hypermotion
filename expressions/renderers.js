// Renderer format lain — BUKTI peta ekspresi (EXPRESSION_MAP) bisa dipakai.
// Dua kepala geometris SEDERHANA, keduanya digerakkan oleh SATU spesifikasi
// universal yang sama (expressions/map.js) — tanpa file PNG faces-pack:
//   1. buildCartoonHead() — kartun halus non-Lego: kepala bola mulus, mata
//      oval besar, alis busur lentur, mulut fleksibel.
//   2. buildAnimalHead() — hewan bicara (kucing): kepala + moncong + telinga.
//      TIDAK PUNYA ALIS — kanal alis diganti TELINGA (lihat bawah).
// Tiap builder mengembalikan { group, apply(spec) }: apply(spec) murni
// fungsi spesifikasi universal (+ t untuk denyut halus) — deterministik.
// Pemetaan kanal (didokumentasikan lengkap di EXPRESSION_MAP.md):
//   mata  -> skala Y bola mata (bukaan), offset pupil (lirik), garis kelopak
//   alis  -> posisi Y + rotasi busur (kartun) / sudut telinga (hewan)
//   mulut -> bentuk geometris (busur / cakram / elips) + skala + gigi
//   kepala-> rotasi leher (pitch/yaw/tilt) + condong badan (lean)
//   ekstra-> pipi merona (opacity), air mata (opacity), tanda marah
import * as THREE from "../assets/vendor/three.module.min.js";
import { M, G, sphere, box, cyl, torus, plastic, clamp } from "../engine/hypermotion.js";

const D2R = Math.PI / 180;
const DARK = "#2a1a10"; // garis/kelopak
const MOUTH_DARK = "#5a1010"; // rongga mulut
const TEETH = "#ffffff";
const BLUSH = "#ff9db0";
const TEAR = "#7ec8f0";
const ANGER = "#e33a2e";

/** Lingkaran datar menghadap +z (pipi, mulut "o"). */
const disc = (r, color, opacity = 1) => {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 28),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.7, transparent: opacity < 1, opacity }),
  );
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
};

/** Satu mata: bola putih + pupil + garis kelopak (saat tertutup). */
function buildEye(rWhite = 0.24) {
  const g = G();
  const white = M(sphere(rWhite, 24, 16), plastic("#ffffff", 0.35), [0, 0, 0], { cast: false, recv: false });
  white.scale.set(1, 1, 0.45);
  const pupil = M(sphere(0.11, 16, 12), plastic("#1c1210", 0.3), [0, 0, 0.12], { cast: false, recv: false });
  const lid = M(torus(0.2, 0.035, 8, 20, 2.2), plastic(DARK, 0.6), [0, 0, 0.02], { cast: false, recv: false });
  lid.rotation.z = 0.47; // busur di atas (seperti mata tertutup ∪ terbalik: ∩)
  lid.visible = false;
  g.add(white, pupil, lid);
  return { group: g, white, pupil, lid };
}

const EYE_SHAPE_Y = { round: 1, oval: 1.15, wide: 1.1, narrow: 0.8, squint: 0.6, closed: 0.05 };

/** Terapkan parameter mata universal ke sepasang mata. */
function applyEyes(pair, spec) {
  const s = spec.eyes;
  const shapeY = EYE_SHAPE_Y[s.shape] ?? 1;
  const openY = Math.max(0.05, shapeY * (0.15 + 0.85 * s.open));
  for (const e of [pair.left, pair.right]) {
    e.white.scale.set(1, openY, 0.45);
    e.pupil.visible = s.open > 0.15;
    e.pupil.scale.setScalar(Math.max(0.4, s.pupil));
    e.pupil.position.x = s.gaze[0] * 0.08;
    e.pupil.position.y = s.gaze[1] * 0.07;
    e.lid.visible = s.open <= 0.15;
  }
  if (spec._microSide === "left") {
    pair.left.white.scale.y = 0.06; // wink: mata kiri menutup + pupil hilang
    pair.left.pupil.visible = false;
    pair.left.lid.visible = true;
  }
  if (spec._microSide === "right") {
    pair.right.white.scale.y = 0.06;
    pair.right.pupil.visible = false;
    pair.right.lid.visible = true;
  }
}

/** Satu set mulut: satu mesh per bentuk, hanya satu yang terlihat. */
function buildMouthSet(scale = 1) {
  const g = G();
  const pieces = {};
  const arc = (r, tube, len, rotZ) => {
    const m = M(torus(r, tube, 8, 24, len), plastic(DARK, 0.6), [0, 0, 0], { cast: false, recv: false });
    m.rotation.z = rotZ;
    m.userData.baseRotZ = rotZ;
    m.visible = false;
    g.add(m);
    return m;
  };
  // Senyum: busur U (tengah di bawah). Frown: busur ∩ (tengah di atas).
  pieces.smile = arc(0.3, 0.05, 2.8, 3.32);
  pieces.frown = arc(0.3, 0.05, 2.8, 0.17);
  pieces.smirk = arc(0.3, 0.05, 2.4, 3.1); // seperti senyum, diputar asimetris
  const flatMesh = () => {
    const m = M(box(0.34, 0.045, 0.02, 0.01), plastic(DARK, 0.6), [0, 0, 0], { cast: false, recv: false });
    m.userData.baseRotZ = 0;
    m.visible = false;
    g.add(m);
    return m;
  };
  pieces.flat = flatMesh();
  pieces.closed = flatMesh(); // mulut tertutup = garis tipis (mesh sendiri, jangan alias flat)
  pieces.pursed = disc(0.09, MOUTH_DARK);
  pieces.pursed.visible = false;
  g.add(pieces.pursed);
  pieces.o = disc(0.17, MOUTH_DARK);
  pieces.o.visible = false;
  g.add(pieces.o);
  // Mulut terbuka: cakram setengah bawah (rongga) + busur bibir di atasnya.
  const openSmile = G();
  const discSmile = disc(0.32, MOUTH_DARK);
  const lipSmile = M(torus(0.32, 0.045, 8, 24, 2.8), plastic(DARK, 0.6), [0, 0, 0.01], { cast: false, recv: false });
  lipSmile.rotation.z = 3.32;
  openSmile.add(discSmile, lipSmile);
  openSmile.visible = false;
  g.add(openSmile);
  pieces.openSmile = openSmile;
  const grin = G();
  const discGrin = disc(0.38, MOUTH_DARK);
  discGrin.scale.set(1.25, 1, 1);
  const lipGrin = M(torus(0.38, 0.045, 8, 24, 2.8), plastic(DARK, 0.6), [0, 0, 0.01], { cast: false, recv: false });
  lipGrin.rotation.z = 3.32;
  lipGrin.scale.set(1.25, 1, 1);
  grin.add(discGrin, lipGrin);
  grin.visible = false;
  g.add(grin);
  pieces.grin = grin;
  // Teriak: elips gelap (rongga) + gigi atas.
  const shout = G();
  const hole = M(sphere(0.3, 24, 16), plastic(MOUTH_DARK, 0.9), [0, 0, 0], { cast: false, recv: false });
  hole.scale.set(0.85, 1.05, 0.35);
  const teethTop = M(box(0.4, 0.09, 0.03, 0.01), plastic(TEETH, 0.4), [0, 0.2, 0.08], { cast: false, recv: false });
  shout.add(hole, teethTop);
  shout.visible = false;
  g.add(shout);
  pieces.shout = shout;
  // Gigi untuk openSmile/grin (terlihat bila teeth=true).
  const teeth = M(box(0.42, 0.08, 0.03, 0.01), plastic(TEETH, 0.4), [0, 0.22, 0.06], { cast: false, recv: false });
  teeth.visible = false;
  g.add(teeth);
  g.scale.setScalar(scale);
  return { group: g, pieces, teeth };
}

/** Terapkan parameter mulut universal ke satu set mulut. */
function applyMouth(set, spec) {
  const s = spec.mouth;
  for (const [k, m] of Object.entries(set.pieces)) m.visible = k === s.shape;
  const m = set.pieces[s.shape];
  if (!m) return;
  // Lebar: skala X. Bukaan: skala Y (untuk bentuk terbuka). Sudut bibir:
  // putar dari rotasi dasar (bukan menimpa — busur senyum punya base 3,32).
  const w = 0.6 + 0.6 * s.width;
  const openY = s.shape === "o" || s.shape === "shout" ? 0.5 + 0.5 * s.open : 0.7 + 0.3 * s.open;
  const baseRot = m.userData.baseRotZ ?? 0;
  if (s.shape === "smirk") m.rotation.z = baseRot - s.corner * 0.4;
  else if (s.shape === "smile" || s.shape === "openSmile" || s.shape === "grin") m.rotation.z = baseRot - s.corner * 0.25;
  else m.rotation.z = baseRot;
  if (s.shape === "o") {
    const r = 0.1 + 0.14 * s.open;
    m.scale.setScalar(r / 0.17);
  } else {
    m.scale.set(w, openY, 1);
  }
  set.teeth.visible = !!s.teeth && (s.shape === "openSmile" || s.shape === "grin");
}

/** Pipi merona + air mata + tanda marah — satu set ekstra untuk satu kepala. */
function buildExtras() {
  const g = G();
  const blushL = disc(0.17, BLUSH, 0);
  blushL.position.set(-0.68, -0.25, 0);
  const blushR = disc(0.17, BLUSH, 0);
  blushR.position.set(0.68, -0.25, 0);
  const tear = M(sphere(0.09, 12, 10), plastic(TEAR, 0.2), [0.42, -0.28, 0.15], { cast: false, recv: false });
  tear.scale.set(1, 1.5, 0.6);
  tear.material = tear.material.clone();
  tear.material.transparent = true;
  tear.material.opacity = 0;
  const anger = G([-0.8, 0.5, -0.2]); // pelipis kiri (di permukaan kepala, bukan melayang)
  const bar1 = M(box(0.3, 0.09, 0.03, 0.01), plastic(ANGER, 0.5), [0, 0, 0], { cast: false, recv: false });
  const bar2 = M(box(0.09, 0.3, 0.03, 0.01), plastic(ANGER, 0.5), [0, 0, 0], { cast: false, recv: false });
  const bar3 = M(box(0.22, 0.07, 0.03, 0.01), plastic(ANGER, 0.5), [0.1, 0.12, 0], { cast: false, recv: false });
  bar3.rotation.z = 0.6;
  const bar4 = M(box(0.22, 0.07, 0.03, 0.01), plastic(ANGER, 0.5), [-0.1, 0.12, 0], { cast: false, recv: false });
  bar4.rotation.z = -0.6;
  anger.add(bar1, bar2, bar3, bar4);
  anger.visible = false;
  g.add(blushL, blushR, tear, anger);
  return { group: g, blushL, blushR, tear, anger };
}

function applyExtras(ex, spec, zBase = 0) {
  const e = spec.extras;
  for (const b of [ex.blushL, ex.blushR]) b.material.opacity = 0.85 * e.blush;
  ex.tear.material.opacity = e.tears;
  ex.tear.scale.set(1, 1.2 + 0.6 * e.tears, 0.6);
  ex.anger.visible = !!e.angerMark;
  void zBase;
}

/** Kerangka kepala umum: badan + leher (pivot) + kepala. apply() menggerakkan
 *  leher (pitch/yaw/tilt) dan badan (lean) dari spesifikasi universal. */
function buildHeadBase({ skin, shirt, headR = 1.15, headY = 4.6, headScale = [1, 1, 1] }) {
  const group = G();
  // Badan (pivot di y=1,0 supaya lean memutar dari pinggang).
  const upper = G([0, 1.0, 0]);
  group.add(upper);
  const torso = M(box(2.1, 1.9, 1.05, 0.12), plastic(shirt, 0.6), [0, 1.35, 0], {});
  upper.add(torso);
  // Leher (pivot) + kepala.
  const neck = G([0, 2.9, 0]); // pivot leher (dunia y≈3,9)
  upper.add(neck);
  const head = M(sphere(headR, 48, 32), plastic(skin, 0.5), [0, 0.7, 0], {});
  head.scale.set(...headScale);
  neck.add(head);
  return { group, upper, neck, head };
}

function applyHeadPose(neck, upper, spec) {
  const h = spec.head;
  neck.rotation.set(-h.pitch * D2R, h.yaw * D2R, h.tilt * D2R);
  upper.rotation.x = h.lean * 0.26; // lean ±1 ≈ ±15°
}

// ── Kepala kartun (non-Lego) ────────────────────────────────────────────────
// Kepala bola mulus, mata oval besar, alis busur lentur, mulut fleksibel.
export function buildCartoonHead() {
  const base = buildHeadBase({ skin: "#f2c89b", shirt: "#2a7a8c" });
  const { neck } = base;
  // Mata (di depan permukaan bola: y +0,25, z ~1,02).
  const eyeL = buildEye();
  eyeL.group.position.set(-0.42, 0.95, 1.02);
  const eyeR = buildEye();
  eyeR.group.position.set(0.42, 0.95, 1.02);
  // Alis busur di atas mata (tengah busur di atas, rotasi dasar 0,57).
  const browL = M(torus(0.27, 0.05, 8, 24, 2.0), plastic(DARK, 0.6), [-0.42, 1.38, 0.95], { cast: false, recv: false });
  browL.rotation.z = 0.57;
  const browR = M(torus(0.27, 0.05, 8, 24, 2.0), plastic(DARK, 0.6), [0.42, 1.38, 0.95], { cast: false, recv: false });
  browR.rotation.z = 0.57;
  // Mulut (y -0,55 dari pusat kepala, z ~0,98).
  const mouth = buildMouthSet(1);
  mouth.group.position.set(0, 0.15, 0.98);
  // Ekstra (posisi relatif pusat kepala; z ~0,9).
  const ex = buildExtras();
  ex.group.position.set(0, 0.7, 0.9);
  ex.blushL.position.set(-0.68, -0.25, 0);
  ex.blushR.position.set(0.68, -0.25, 0);
  ex.tear.position.set(0.42, -0.28, 0.15);
  neck.add(eyeL.group, eyeR.group, browL, browR, mouth.group, ex.group);
  const pair = { left: eyeL, right: eyeR };
  return {
    group: base.group,
    kind: "cartoon",
    apply(spec) {
      applyEyes(pair, spec);
      // Alis: raise -> naik; slant -> ujung dalam turun (marah) / naik (sedih);
      // asym -> kiri lebih tinggi.
      const b = spec.brows;
      browL.position.y = 1.38 + b.raise * 0.14 + b.asym * 0.12;
      browR.position.y = 1.38 + b.raise * 0.14 - b.asym * 0.12;
      browL.rotation.z = 0.57 + b.slant * 0.45;
      browR.rotation.z = 0.57 - b.slant * 0.45;
      applyMouth(mouth, spec);
      applyExtras(ex, spec);
      applyHeadPose(neck, base.upper, spec);
    },
  };
}

// ── Kepala hewan bicara (kucing) ────────────────────────────────────────────
// TIDAK PUNYA ALIS: kanal alis diganti TELINGA —
//   raise  -> telinga tegak ke depan (waspada/penasaran),
//   slant -1 (marah) -> telinga rebah ke belakang,
//   slant +1 (sedih) -> telinga terkulai ke samping,
//   asym   -> satu telinga miring.
// Moncong + hidung + mulut di bawah moncong. Mata sama seperti kartun.
export function buildAnimalHead() {
  const base = buildHeadBase({ skin: "#e8a34c", shirt: "#e8a34c", headScale: [1.12, 1, 1] });
  const { neck } = base;
  // (Kalung merah dihapus — dari kamera depan hanya busur depannya yang
  // terlihat, terbaca sebagai garis merah aneh di bawah dagu, bukan kalung.)
  // Telinga: kerucut + telinga dalam merah muda.
  const mkEar = (side) => {
    const g = G([side * 0.62, 1.55, 0]);
    g.rotation.z = -side * 0.28;
    const outer = M(new THREE.ConeGeometry(0.34, 0.75, 20), plastic("#e8a34c", 0.6), [0, 0.2, 0], {});
    const inner = M(new THREE.ConeGeometry(0.2, 0.45, 16), plastic("#f2a0a8", 0.6), [0, 0.12, 0.08], { cast: false, recv: false });
    g.add(outer, inner);
    neck.add(g);
    return g;
  };
  const earL = mkEar(-1);
  const earR = mkEar(1);
  // Mata (sedikit lebih lebar/tinggi dari kartun).
  const eyeL = buildEye(0.25);
  eyeL.group.position.set(-0.5, 1.0, 1.05);
  const eyeR = buildEye(0.25);
  eyeR.group.position.set(0.5, 1.0, 1.05);
  // Moncong + hidung.
  const snout = M(sphere(0.5, 24, 16), plastic("#f5d9b0", 0.6), [0, 0.28, 0.85], {});
  snout.scale.set(1.2, 0.8, 0.95);
  const nose = M(sphere(0.13, 12, 10), plastic("#d46a7a", 0.5), [0, 0.45, 1.28], { cast: false, recv: false });
  nose.scale.set(1.3, 0.8, 0.6);
  // Mulut kecil di bawah moncong.
  const mouth = buildMouthSet(0.75);
  mouth.group.position.set(0, 0.02, 1.22);
  // Ekstra.
  const ex = buildExtras();
  ex.group.position.set(0, 0.7, 0.95);
  ex.blushL.position.set(-0.78, -0.3, 0);
  ex.blushR.position.set(0.78, -0.3, 0);
  ex.tear.position.set(0.5, -0.25, 0.15);
  ex.anger.visible = false;
  neck.add(eyeL.group, eyeR.group, snout, nose, mouth.group, ex.group);
  const pair = { left: eyeL, right: eyeR };
  return {
    group: base.group,
    kind: "animal",
    apply(spec) {
      applyEyes(pair, spec);
      // Telinga = kanal alis (lihat komentar di atas).
      const b = spec.brows;
      const earPitch = -b.raise * 0.3 - b.slant * 0.35; // + = rebah ke belakang
      earL.rotation.x = earPitch;
      earR.rotation.x = earPitch;
      earL.rotation.z = 0.28 - b.slant * 0.2 + b.asym * 0.15;
      earR.rotation.z = -0.28 + b.slant * 0.2 - b.asym * 0.15;
      earL.position.y = 1.55 + b.raise * 0.06 + b.asym * 0.1;
      earR.position.y = 1.55 + b.raise * 0.06 - b.asym * 0.1;
      applyMouth(mouth, spec);
      applyExtras(ex, spec);
      applyHeadPose(neck, base.upper, spec);
    },
  };
}
