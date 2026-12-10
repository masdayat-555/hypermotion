// GEMOY — cewek gemoy / tokoh gemoy (Fase 4, forms-pack) — REVISI v3
// (8 Des 2026, arahan Dayat: "gemoy itu ya kenyal tapikan punya bentuk
// tertentu gtu. Biasanya kan cewek gemoy, tokoh gemoy gtu kan?").
//
// v2 hanya bola polos berwajah (mochi) — tidak dikenali sebagai tokoh.
// v3 = karakter gemuk yang dikenali: kepala BESAR chibi + rambut sanggul
// dua + pipi TEMBEM besar + tubuh bulat gemuk + gaun + tangan/kaki pendek
// gemuk. DAN tubuhnya HARUS menunjukkan sifat kenyal: dicubit di pipi
// (lekukan lalu kembali), ditekan di perut (penyok lalu kembali), hop +
// squash + goyang. Kenyalnya terlihat LEWAT karakter, bukan lewat kubah.
// Lekukan memakai forms/dent.js (depresi Gaussian pada geometri bola).
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, sphere, cyl, torus, plastic, clamp } from "../engine/hypermotion.js";
import { dentEnvelope, applyDents } from "./dent.js";

export function buildGemoy(preset, opts = {}) {
  const s = preset.scale;
  const R = preset.size * s; // jari-jari badan acuan
  const skin = plastic(preset.color, preset.roughness); // matte, plush
  const hairMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(preset.hairColor), roughness: 0.85 });
  const dressMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(preset.dressColor), roughness: 0.8 });
  const group = G(opts.pos ?? [0, 0, 0]);
  const char = G([0, 0, 0]);
  group.add(char);

  // ── Kepala BESAR chibi (geometri SEGAR — new, bukan sphere() cache —
  // vertex-nya diubah tiap frame untuk dent cubit pipi).
  const headR = 0.9 * R;
  const headY = 2.3 * s;
  const headGeo = new THREE.SphereGeometry(headR, 36, 26);
  const headBase = headGeo.attributes.position.array.slice();
  const head = M(headGeo, skin, [0, headY, 0]);
  char.add(head);

  // Rambut: volume di belakang-atas kepala (bola sedikit lebih besar yang
  // digeser ke belakang-atas — wajah depan tetap terbuka) + poni + 2 sanggul.
  const hairCap = M(sphere(headR * 1.03, 28, 20), hairMat,
    [0, headY + 0.28 * s, -0.38 * s], { scale: [1, 0.95, 1] });
  char.add(hairCap);
  const fringe = M(sphere(0.5 * s, 20, 14), hairMat,
    [0, headY + 0.72 * s, 0.85 * s], { scale: [1.15, 0.42, 0.55] });
  char.add(fringe);
  char.add(M(sphere(0.34 * s, 16, 12), hairMat, [-0.98 * s, headY + 1.15 * s, -0.1 * s]));
  char.add(M(sphere(0.34 * s, 16, 12), hairMat, [0.98 * s, headY + 1.15 * s, -0.1 * s]));

  // Wajah: mata tertutup senang (∩), senyum kecil (∪), pipi TEMBEM besar.
  const faceZ = headR * 0.96;
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#2b1a12" });
  char.add(M(torus(0.16 * s, 0.045 * s, 8, 24, Math.PI), eyeMat,
    [-0.45 * s, headY + 0.28 * s, faceZ], { cast: false }));
  char.add(M(torus(0.16 * s, 0.045 * s, 8, 24, Math.PI), eyeMat,
    [0.45 * s, headY + 0.28 * s, faceZ], { cast: false }));
  char.add(M(torus(0.2 * s, 0.045 * s, 8, 24, Math.PI), eyeMat,
    [0, headY - 0.15 * s, faceZ], { rot: [0, 0, Math.PI], cast: false }));
  const blushMat = new THREE.MeshBasicMaterial({ color: "#ff9ebb", transparent: true, opacity: 0.9 * preset.cheek });
  const blushLBaseZ = faceZ * 0.98;
  const blushL = M(sphere(0.26 * s, 14, 10), blushMat,
    [-0.72 * s, headY - 0.05 * s, blushLBaseZ], { scale: [1, 0.75, 0.35], cast: false });
  const blushR = M(sphere(0.26 * s, 14, 10), blushMat,
    [0.72 * s, headY - 0.05 * s, blushLBaseZ], { scale: [1, 0.75, 0.35], cast: false });
  char.add(blushL);
  char.add(blushR);

  // ── Tubuh bulat gemuk + gaun (geometri tubuh SEGAR — new, bukan cache).
  const bodyR = 0.85 * R;
  const bodyY = 1.18 * s;
  const bodyGeo = new THREE.SphereGeometry(bodyR, 36, 26);
  const bodyBase = bodyGeo.attributes.position.array.slice();
  const body = M(bodyGeo, skin, [0, bodyY, 0], { scale: [1, 0.92, 0.9] });
  char.add(body);
  // Gaun: kerucut melebar di bawah tubuh (lavender).
  char.add(M(cyl(0.72 * s, 1.18 * s, 0.95 * s, 28), dressMat,
    [0, 0.62 * s, 0], { cast: false, recv: false }));
  // Tangan pendek gemuk (sisi tubuh) + kaki pendek (bawah).
  char.add(M(sphere(0.3 * s, 16, 12), skin, [-1.12 * s, 1.05 * s, 0.15 * s]));
  char.add(M(sphere(0.3 * s, 16, 12), skin, [1.12 * s, 1.05 * s, 0.15 * s]));
  char.add(M(sphere(0.32 * s, 16, 12), skin, [-0.5 * s, 0.3 * s, 0.15 * s]));
  char.add(M(sphere(0.32 * s, 16, 12), skin, [0.5 * s, 0.3 * s, 0.15 * s]));

  const norm = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const CHEEK_DIR = norm([-0.55, -0.05, 0.83]); // pipi kiri (dicubit)
  const BELLY_DIR = norm([0, 0.05, 1]);         // perut depan (ditekan)

  return {
    group,
    update(t) {
      const period = 2.0;
      const u = (((t % period) + period) % period) / period;
      // ── 1) Hop pelan + squash (0–0,6 dtk, sepanjang shot sebagai dasar).
      const h = preset.hop * s * 4 * u * (1 - u);
      const squash = preset.squish * (1 - h / Math.max(preset.hop * s, 0.001));
      // ── 2) DICUBIT di pipi kiri (0,6–1,2 dtk): dent pipi + pipi merona
      //    ikut masuk (supaya tidak melayang di atas permukaan yang penyok).
      const pinch = dentEnvelope(t, 0.6, 1.2);
      // ── 3) DITEKAN di perut (1,2–1,7 dtk): dent perut + gepeng.
      const press = dentEnvelope(t, 1.2, 1.7);
      // Goyangan (waddle) kiri-kanan.
      const wob = preset.waddle * Math.sin(t * Math.PI);
      // Dent kepala (pipi — radius kecil supaya lekukan fokus seperti
      // jepitan jari) + dent tubuh (perut).
      applyDents(headGeo, headBase, [
        { dir: CHEEK_DIR, radius: 0.38, depth: preset.pinchDepth * pinch },
      ]);
      applyDents(bodyGeo, bodyBase, [
        { dir: BELLY_DIR, radius: 0.55, depth: preset.pressDepth * press },
      ]);
      // Pipi merona kiri ikut masuk saat dicubit.
      blushL.position.z = blushLBaseZ - preset.pinchDepth * headR * 0.8 * pinch;
      // Skala keseluruhan: squash hop + gepeng saat ditekan — dikali
      // CHAR_SCALE 0,82 supaya karakter muat di frame (v3a sanggulnya
      // menabrak subtitle karena karakter terlalu tinggi).
      const sy = clamp(1 - squash - 0.10 * press, 0.8, 1.1) * 0.82;
      const sx = clamp(1 + squash * 0.6 + 0.07 * press + 0.04 * pinch, 0.9, 1.15) * 0.82;
      char.position.y = h;
      char.scale.set(sx, sy, sx);
      char.rotation.z = wob;
    },
  };
}
