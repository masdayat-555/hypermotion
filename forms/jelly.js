// KENYAL — jelly (Fase 4, forms-pack).
// Sifat: elastis, membal, squash-and-stretch. Dijatuhkan -> memantul
// (pantulan meluruh), bergoyang (wobble sekunder), lalu kembali ke bentuk.
// Kubah jelly translucent + highlight basah. Siklus 2 detik (sepanjang shot):
// jatuh -> pantul 1 -> pantul 2 -> diam + goyangan sisa.
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, sphere, clamp } from "../engine/hypermotion.js";

export function buildJelly(preset, opts = {}) {
  const s = preset.scale;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset.color),
    roughness: preset.roughness, metalness: 0,
    transparent: preset.opacity < 1, opacity: preset.opacity,
  });
  const group = G(opts.pos ?? [0, 0, 0]);
  const body = G([0, preset.radius * 0.8 * s, 0]);
  // Kubah jelly (bola gepeng).
  body.add(M(sphere(preset.radius * s, 40, 28), mat, [0, 0, 0], { scale: [1, 0.8, 1] }));
  // Highlight basah di kiri-atas (jual kesan licin / translucent).
  body.add(M(sphere(0.28 * s, 16, 12),
    new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 }),
    [-0.6 * s, 0.55 * s, preset.radius * 0.72 * s], { cast: false, recv: false }));
  group.add(body);
  return {
    group,
    update(t) {
      const period = 2.0;
      const u = (((t % period) + period) % period) / period; // 0..1
      const H = preset.dropHeight * preset.bounce * s;
      // Tinggi: jatuh (0-0,25), pantul 1 (0,25-0,5), pantul 2 (0,5-0,7), diam (0,7-1).
      let h;
      if (u < 0.25) { const k = u / 0.25; h = H * (1 - k * k); }
      else if (u < 0.5) { const v = (u - 0.25) / 0.25; h = H * 0.55 * 4 * v * (1 - v); }
      else if (u < 0.7) { const v = (u - 0.5) / 0.2; h = H * 0.22 * 4 * v * (1 - v); }
      else { h = 0; }
      // Squash: denyut di tiap hantaman (u=0,25 / 0,5 / 0,7), meluruh.
      let squash = 0;
      for (const ti of [0.25, 0.5, 0.7]) {
        if (u >= ti) squash = Math.max(squash, preset.squash * Math.exp(-(u - ti) * 9));
      }
      // Goyangan sekunder setelah hantaman pertama, meluruh.
      const wob = u >= 0.25
        ? preset.wobble * 0.08 * Math.sin((u - 0.25) * Math.PI * 6) * Math.exp(-(u - 0.25) * 4)
        : 0;
      // Regangan antisipasi saat jatuh (sedikit memanjang).
      const stretch = u < 0.25 ? 0.05 * (1 - u / 0.25) : 0;
      const sy = clamp(1 - squash + wob + stretch, 0.5, 1.3);
      const sx = clamp(1 + squash * 0.7 - wob * 0.5 - stretch * 0.5, 0.7, 1.4);
      body.scale.set(sx, sy, sx);
      // Alas kubah tetap menyentuh lantai saat squash (posisi ikut sy).
      body.position.y = h + preset.radius * 0.8 * s * sy;
    },
  };
}
