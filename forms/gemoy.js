// GEMOY — mochi / plush (Fase 4, forms-pack).
// Sifat: lucu/gembul, lembut, bulat, empuk. Permukaan MATTE (roughness tinggi,
// plush — kebalikan jelly yang glossy). Badan bulat gembul + kaki/tangan kecil
// + wajah imut (mata, senyum, pipi merona) + jambul. Bergerak pelan: lompatan
// lembut + squish kecil saat mendarat + goyangan (waddle) kiri-kanan.
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, sphere, torus, plastic, clamp } from "../engine/hypermotion.js";

export function buildGemoy(preset, opts = {}) {
  const s = preset.scale;
  const R = preset.size * s; // jari-jari badan
  const mat = plastic(preset.color, preset.roughness); // matte, plush
  const group = G(opts.pos ?? [0, 0, 0]);
  const body = G([0, R * 1.03, 0]);
  // Badan bulat gembul (sedikit gepeng).
  body.add(M(sphere(R, 40, 28), mat, [0, 0, 0], { scale: [1, 0.95, 1] }));
  // Kaki kecil (di depan-bawah) + tangan kecil (di samping).
  body.add(M(sphere(0.34 * s, 16, 12), mat, [-0.55 * s, -R * 0.83, 0.3 * s]));
  body.add(M(sphere(0.34 * s, 16, 12), mat, [0.55 * s, -R * 0.83, 0.3 * s]));
  body.add(M(sphere(0.3 * s, 16, 12), mat, [-R * 0.95, -0.1 * s, 0.2 * s]));
  body.add(M(sphere(0.3 * s, 16, 12), mat, [R * 0.95, -0.1 * s, 0.2 * s]));
  // Jambul kecil di atas (imut).
  body.add(M(sphere(0.28 * s, 16, 12), mat, [0, R * 0.95, 0], { scale: [1, 0.7, 1] }));
  // Wajah: mata hitam, senyum (busur), pipi merona.
  // Posisi wajah dihitung dari permukaan bola supaya menempel (bukan di dalam).
  const faceZ = R * 0.96;
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#2b1a12" });
  const eyeY = R * 0.17, eyeX = R * 0.33;
  body.add(M(sphere(0.13 * s, 12, 8), eyeMat, [-eyeX, eyeY, faceZ], { cast: false }));
  body.add(M(sphere(0.13 * s, 12, 8), eyeMat, [eyeX, eyeY, faceZ], { cast: false }));
  // Senyum: busur torus setengah lingkaran, diputar jadi bentuk U.
  body.add(M(torus(0.22 * s, 0.05 * s, 8, 24, Math.PI), eyeMat,
    [0, R * 0.03, faceZ], { rot: [0, 0, Math.PI], cast: false }));
  // Pipi merona (flattened, menempel di permukaan).
  const blushMat = new THREE.MeshBasicMaterial({ color: "#ff9ebb", transparent: true, opacity: 0.75 * preset.cheek });
  body.add(M(sphere(0.2 * s, 12, 8), blushMat, [-R * 0.57, -R * 0.03, faceZ * 0.99], { scale: [1, 0.7, 0.4], cast: false }));
  body.add(M(sphere(0.2 * s, 12, 8), blushMat, [R * 0.57, -R * 0.03, faceZ * 0.99], { scale: [1, 0.7, 0.4], cast: false }));
  group.add(body);
  return {
    group,
    update(t) {
      const period = 2.0;
      const u = (((t % period) + period) % period) / period;
      // Lompatan pelan (satu lompatan lembut tiap 2 dtk).
      const h = preset.hop * s * 4 * u * (1 - u);
      // Squish: gepeng saat di tanah, kembali bulat saat di udara.
      const squash = preset.squish * (1 - h / Math.max(preset.hop * s, 0.001));
      const sy = clamp(1 - squash, 0.8, 1.1);
      const sx = clamp(1 + squash * 0.6, 0.9, 1.15);
      body.position.y = h + R * 1.03 * sy;
      body.scale.set(sx, sy, sx);
      // Goyangan (waddle) kiri-kanan saat bergerak.
      body.rotation.z = preset.waddle * Math.sin(t * Math.PI);
    },
  };
}
