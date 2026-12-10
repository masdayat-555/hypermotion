// KENYAL — jelly (Fase 4, forms-pack) — REVISI v3 (8 Des 2026, arahan Dayat:
// "Masih kurang kenyal nya... kenyalnya harus beragam. Kayak kenyal dicubit
// misalnya, kenyal kesentuh dll").
//
// v2 hanya menunjukkan SATU perilaku (jatuh -> membal -> goyang). v3
// menunjukkan kenyal dalam EMPAT cara dalam satu shot 2 detik:
//   0,00–0,50 dtk: jatuh -> membal (squash-and-stretch + pantulan meluruh)
//   0,45–1,25 dtk: DICUBIT di sisi kiri (lekukan/dent yang masuk lalu
//                   kembali — seperti jari mencubit jelly)
//   1,25–1,75 dtk: DITEKAN dari atas (penyok di puncak + gepeng, lalu
//                   memantul kembali)
//   1,75–2,00 dtk: diam + goyangan sisa (wobble meluruh)
// Lekukan memakai forms/dent.js (depresi Gaussian pada geometri bola).
//
// CACAT v2 yang diperbaiki: highlight "basah" adalah bola putih terpisah
// (r 0,28, opacity 0,55) yang menempel di permukaan kubah — di frame diam
// terbaca sebagai LINGKARAN PINK PUCAT bertepi keras seperti stiker
// tempelan, bukan highlight. DIHAPUS. Highlight sekarang hanya specular
// alami dari material (roughness 0,25) + rim light — tidak ada lagi
// lingkaran palsu di permukaan.
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, sphere, clamp } from "../engine/hypermotion.js";
import { dentEnvelope, applyDents } from "./dent.js";

export function buildJelly(preset, opts = {}) {
  const s = preset.scale;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset.color),
    roughness: preset.roughness, metalness: 0,
    transparent: preset.opacity < 1, opacity: preset.opacity,
  });
  const group = G(opts.pos ?? [0, 0, 0]);
  const body = G([0, preset.radius * 0.8 * s, 0]);
  // Kubah jelly (bola gepeng). Geometri SEGAR (new, BUKAN sphere() cache
  // engine — vertex-nya diubah tiap frame; geometri cache dipakai bersama
  // mesh lain dan tidak boleh dideformasi). Base disalin untuk dent.
  const domeGeo = new THREE.SphereGeometry(preset.radius * s, 40, 28);
  const domeBase = domeGeo.attributes.position.array.slice();
  const dome = M(domeGeo, mat, [0, 0, 0], { scale: [1, 0.8, 1] });
  body.add(dome);
  group.add(body);

  // Arah dent (ruang lokal geometri, sebelum scale mesh):
  // v3b: cubit digeser ke SAMPING ([-0,95, 0,1, 0,3]) supaya lekukan
  // memotong SILUET kiri — di v3a arahnya terlalu ke depan sehingga dent
  // hanya mengubah shading permukaan dan hampir tidak terbaca di frame diam.
  const PINCH_DIR = [-0.95, 0.1, 0.3]; // sisi kiri (dicubit)
  const PRESS_DIR = [0, 1, 0];           // puncak (ditekan dari atas)
  const norm = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };

  return {
    group,
    update(t) {
      const H = preset.dropHeight * preset.bounce * s;
      // ── 1) Jatuh + membal (0–0,5 dtk): pantulan pertama besar, meluruh.
      let h = 0, squash = 0;
      if (t < 0.5) {
        const u = t / 0.5;
        if (u < 0.5) { const k = u / 0.5; h = H * (1 - k * k); }
        else { const v = (u - 0.5) / 0.5; h = H * 0.5 * 4 * v * (1 - v); }
        squash = preset.squash * Math.exp(-Math.max(0, t - 0.25) * 9);
      }
      // ── 2) DICUBIT (0,45–1,25 dtk): dent sisi kiri + sedikit menggelembung
      //    ke arah berlawanan (isi jelly "pindah" saat dicubit). Jendela
      //    diatur supaya di t=1,0 (frame verifikasi) dent masih PENUH.
      const pinch = dentEnvelope(t, 0.45, 1.25);
      // ── 3) DITEKAN (1,25–1,75 dtk): dent puncak + gepeng keseluruhan.
      const press = dentEnvelope(t, 1.25, 1.75);
      // ── 4) Goyangan sekunder setelah semua sentuhan, meluruh.
      const wob = t >= 0.25
        ? preset.wobble * 0.08 * Math.sin((t - 0.25) * Math.PI * 6) * Math.exp(-(t - 0.25) * 2.2)
        : 0;
      // Regangan antisipasi saat jatuh (sedikit memanjang).
      const stretch = t < 0.25 ? 0.05 * (1 - t / 0.25) : 0;
      // Dent: cubit (sisi — radius kecil supaya lekukan fokus seperti
      // jepitan jari, bukan cekungan lebar) + tekan (puncak).
      applyDents(domeGeo, domeBase, [
        { dir: norm(PINCH_DIR), radius: 0.45, depth: preset.pinchDepth * pinch },
        { dir: norm(PRESS_DIR), radius: 0.6, depth: preset.pressDepth * press },
      ]);
      // Skala: squash hantaman + gepeng saat ditekan + goyang + regang.
      const sy = clamp(1 - squash - 0.16 * press + wob + stretch, 0.5, 1.3);
      const sx = clamp(1 + squash * 0.7 + 0.10 * press + 0.06 * pinch - wob * 0.5 - stretch * 0.5, 0.7, 1.4);
      body.scale.set(sx, sy, sx);
      // Alas kubah tetap menyentuh lantai saat squash (posisi ikut sy).
      body.position.y = h + preset.radius * 0.8 * s * sy;
    },
  };
}
