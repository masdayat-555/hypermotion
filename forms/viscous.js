// KENTAL — pasta / sambal (Fase 4, forms-pack).
// Beda dari cair: mengalir PELAN, lebih tebal, lebih glossy (roughness sangat
// kecil), pekat (tidak transparan), menahan bentuk (genangan kubah pipih, bukan
// menyebar), lengket (benang tipis saat tetes melar lalu putus), tetes jatuh
// pelan dan "plop" pelan ke genangan.
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, cyl, sphere, torus, buildGlow, lerp } from "../engine/hypermotion.js";

export function buildViscous(preset, opts = {}) {
  const s = preset.scale;
  // Material kental: sangat glossy (roughness kecil), pekat.
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset.color),
    roughness: preset.roughness, metalness: 0,
    transparent: preset.opacity < 1, opacity: preset.opacity,
  });
  const group = G(opts.pos ?? [0, 0, 0]);
  // Genangan kental: kubah MENGGEMBUNG — menahan bentuk, tidak menyebar
  // seperti air (v2: radius lebih kecil + poolDome 0,45 — di v1 genangan
  // terlalu lebar & datar sehingga terbaca piringan merah).
  const pool = M(sphere(preset.poolRadius * s, 40, 24), mat,
    [0, preset.poolY, 0], { scale: [1, preset.poolDome, 1] });
  group.add(pool);
  // Gundukan "plop": tonjolan kecil di tengah yang tumbuh saat tetes
  // mendarat, lalu perlahan mengempis — bukti tetes MENYATU ke genangan.
  const mound = M(sphere(preset.moundRadius * s, 24, 16), mat,
    [0, preset.poolY + 0.3 * s, 0], { scale: [0.25, 0.15, 0.25] });
  group.add(mound);
  // Kilau di permukaan genangan (jual kesan "mengkilap").
  const gloss = buildGlow({ pos: [-0.7 * s, preset.poolY + 0.9, 0.6 * s], color: "#ffffff", scale: 1.8, opacity: 0.3, seed: 4 });
  group.add(gloss.group);
  // Tetesan kental (gumpalan yang menggantung, melar, lalu jatuh pelan).
  const drip = M(sphere(preset.thickness * s, 24, 18), mat, [0, preset.dripTop, 0]);
  group.add(drip);
  // Benang lengket (penghubung tipis saat tetes melar / baru lepas) — v3:
  // LEBIH TEBAL (threadWidth 0,14, bukan 0,1) + jendela LEBIH PANJANG
  // (p [0,30, 0,75], bukan [0,45, 0,7]) — v2 benang hampir tidak kelihatan
  // dan hanya muncul di sebagian kecil siklus, sehingga di frame diam
  // tetes kelihatan putus dari genangan.
  const thread = M(cyl(preset.threadWidth * s, preset.threadWidth * s, 1, 12), mat, [0, preset.dripTop, 0], { cast: false });
  group.add(thread);
  // Cincin "plop" pelan saat tetes mendarat.
  const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(preset.color), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  const ring = M(torus(1, 0.06, 8, 40), ringMat,
    [0, preset.poolY + 0.3, 0], { rot: [Math.PI / 2, 0, 0], cast: false, recv: false });
  group.add(ring);
  return {
    group,
    update(t) {
      const cycle = 2.5 / preset.dripRate; // satu tetes tiap `cycle` detik
      const p = (((t / cycle) % 1) + 1) % 1;
      const top = preset.dripTop;
      const hangY = top - 0.6;          // posisi menggantung (tepat di bawah sumber)
      const floor = preset.poolY + 0.5; // posisi mendarat di genangan
      let y;
      if (p < 0.45) {
        // Fase 1: menggantung & membesar, melar ke bawah (stretch).
        const k = p / 0.45;
        y = hangY;
        const sy = 1 + k * (preset.stretch - 1);
        drip.scale.set(1 - k * 0.15, sy, 1 - k * 0.15);
      } else if (p < 0.75) {
        // Fase 2: lepas, jatuh PELAN (kental = lambat, bukan jatuh bebas).
        const k = (p - 0.45) / 0.3;
        y = lerp(hangY, floor, k * k * 0.6 + k * 0.4);
        drip.scale.set(1, preset.stretch * (1 - k * 0.4), 1);
      } else {
        // Fase 3: mendarat, menyatu ke genangan (mengecil).
        const k = (p - 0.75) / 0.25;
        y = floor;
        const sh = 1 - k;
        drip.scale.set(sh, sh * 0.6, sh);
      }
      drip.position.set(0, y, 0);
      // Benang lengket: muncul sejak tetes AKHIR menggantung (mulai melar,
      // p >= threadFrom) sampai selesai jatuh — menghubungkan tetes ke
      // sumber di atas selama tetes melar/jatuh, jadi hubungan tetes ↔
      // genangan terbaca di jauh lebih banyak frame diam. v3: jendela
      // [0,30, 0,75] (v2: [0,45, 0,7]).
      const threadOn = p >= preset.threadFrom && p < preset.threadTo;
      thread.visible = threadOn;
      if (threadOn) {
        const k = (p - preset.threadFrom) / (preset.threadTo - preset.threadFrom);
        const dripTop = y + preset.thickness * s * 0.5 * drip.scale.y;
        const len = Math.max(0.05, top - dripTop);
        thread.position.set(0, top - len / 2, 0);
        thread.scale.set(Math.max(0.3, 1 - k * 0.7), len, Math.max(0.3, 1 - k * 0.7));
      }
      // Genangan "bernapas" pelan (menyebar lambat, kental).
      const breathe = 1 + 0.03 * Math.sin(t * 0.5 * preset.flowSpeed * 4);
      pool.scale.set(breathe, preset.poolDome, breathe);
      gloss.update(t);
      // Cincin plop pelan setelah mendarat.
      const landAge = p >= 0.75 ? (p - 0.75) / 0.25 : -1;
      ring.visible = landAge >= 0;
      if (landAge >= 0) {
        const rf = 0.4 + landAge * 1.6;
        ring.scale.set(rf, rf, 1);
        ring.material.opacity = (1 - landAge) * 0.5;
      }
      // Gundukan plop: tumbuh cepat saat mendarat, lalu mengempis pelan.
      const mk = landAge < 0 ? 0.25
        : landAge < 0.5 ? 0.25 + landAge * 1.5
        : Math.max(0.25, 1.0 - (landAge - 0.5) * 1.2);
      mound.scale.set(mk, mk * 0.5, mk);
    },
  };
}
