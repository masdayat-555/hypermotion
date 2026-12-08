// CAIR — air yang mengalir (Fase 4, forms-pack).
// Bukan benda padat: genangan transparan + pancuran + tetesan jatuh + cincin
// percikan yang mengembang. Riak permukaan digerakkan lewat offset normalMap
// (material sendiri, supaya parameter ripple/flowSpeed preset benar-benar
// bekerja — bukan material air bawaan yang normalScale-nya terkunci).
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, cyl, sphere, torus, TEX, lerp } from "../engine/hypermotion.js";

export function buildLiquid(preset, opts = {}) {
  const s = preset.scale;
  // Material air sendiri: normalMap riak (TEX.ripple), offset dianimasikan.
  const n = TEX.ripple().clone();
  n.repeat.set(8, 8);
  n.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset.color),
    roughness: preset.roughness, metalness: 0.05,
    normalMap: n, transparent: true, opacity: preset.opacity,
  });
  mat.normalScale.set(preset.ripple, preset.ripple);

  const group = G(opts.pos ?? [0, 0, 0]);
  // Genangan (y=0 = permukaan alas; genangan tipis di atasnya).
  group.add(M(cyl(preset.poolRadius * s, preset.poolRadius * s, 0.25, 48), mat,
    [0, preset.poolY, 0], { cast: false, recv: true }));
  // Pancuran: silinder tipis dari keran (streamTop) ke genangan.
  const streamH = preset.streamTop - preset.poolY - 0.4;
  group.add(M(cyl(preset.streamWidth * s / 2, preset.streamWidth * s / 2, streamH, 20), mat,
    [0, preset.poolY + 0.2 + streamH / 2, 0], { cast: false }));
  // Tetesan jatuh + cincin percikan (satu cincin per tetesan).
  const drops = [];
  const rings = [];
  const ringMat0 = new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe3f5"), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < preset.dropletCount; i++) {
    drops.push(M(sphere(preset.dropletSize * s, 16, 12), mat, [0, 4, 0], { cast: false }));
    const rm = ringMat0.clone();
    rings.push(M(torus(1, 0.05, 8, 40), rm,
      [Math.sin(i * 2.3) * 0.5 * s, preset.poolY + 0.15, Math.cos(i * 1.7) * 0.5 * s],
      { rot: [Math.PI / 2, 0, 0], cast: false, recv: false }));
    group.add(drops[i], rings[i]);
  }
  return {
    group,
    update(t) {
      // Riak permukaan bergerak mengikuti flowSpeed.
      n.offset.set(t * 0.02 * preset.flowSpeed, t * 0.013 * preset.flowSpeed);
      const N = preset.dropletCount;
      for (let i = 0; i < N; i++) {
        const p = (((t * preset.flowSpeed * 0.9 + i / N) % 1) + 1) % 1;
        // Tetes jatuh dari keran ke genangan; sedikit offset x/z per tetesan.
        const y = lerp(preset.streamTop - 0.3, preset.poolY + 0.25, p);
        drops[i].position.set(Math.sin(i * 2.3) * 0.3 * s, y, Math.cos(i * 1.7) * 0.3 * s);
        drops[i].scale.set(1, 1 + p * 0.35, 1); // tetes memanjang saat jatuh
        // Cincin percikan: umur = p (0 = baru menyentuh air) -> mengembang & memudar.
        const ring = rings[i];
        const vis = p < 0.6;
        ring.visible = vis;
        if (vis) {
          const k = p / 0.6;
          const rf = (0.3 + k * 2.2) * preset.splash * s;
          ring.scale.set(rf, rf, 1);
          ring.material.opacity = (1 - k) * 0.6 * preset.splash;
        }
      }
    },
  };
}
