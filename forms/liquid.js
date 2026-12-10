// CAIR — air yang mengalir (Fase 4, forms-pack) — REVISI v2 (8 Des 2026,
// koreksi Dayat: "Airnya masih blm air, itu bola² apaan. Yg dibawah juga
// apaan. Gajelas. Belajar lagi").
//
// RISET — apa yang membuat sesuatu TERBACA sebagai air (lihat README §12.6):
//  - Air TIDAK PUNYA warna sendiri. Yang membuatnya terbaca adalah FRESNEL:
//    dilihat dari atas dia BENING (alas terlihat menembus), dilihat
//    menyamping dia MEMANTULKAN langit (Schlick, F0 0,25, pangkat 3).
//    Opacity 0,93 = praktis benda padat. Air dangkal yang bening =
//    opacity dasar ~0,3, naik ke ~0,85 hanya di sudut menyamping.
//  - Aliran BUKAN silinder polos: kolom bergelombang (radius berubah di
//    sepanjang tinggi + gelombang bergerak KE BAWAH), inti dalam yang
//    lebih terang, melebar sedikit di bawah (flare ke mahkota).
//  - Tetesan besar yang pekat = "bola-bola". Tetesan hanya KECIL +
//    transparan, dan hanya di dekat mahkota percikan — bukan di sepanjang
//    aliran.
//  - Genangan BUKAN piringan bertepi keras: LENSA dangkal (bola gepeng)
//    yang tepinya melengkung ke bawah (meniskus), alas terlihat samar
//    menembus permukaan, riak mengembang dari titik tumbukan.
//  - Anatomi percikan: kawah -> MAHKOTA (crown) berjari-jari yang
//    melempar tetesan -> JET vertikal (Worthington) -> cincin riak.
// Semua gerak fungsi murni dari t (deterministik, seek-based).
import * as THREE from "../assets/vendor/three.module.min.js";
import { G, M, cyl, sphere, torus, TEX, lerp, clamp } from "../engine/hypermotion.js";

const sstep = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

// ── Material air Fresnel (ShaderMaterial) ────────────────────────────────────
// Schlick art-directed (F0 0,25, pangkat 3): warna = campuran warna dalam
// (deep, terlihat menembus) dengan warna langit (sky, pantulan), ditambah
// specular tajam dari arah matahari. Riak normal-map digeser dua arah
// (permukaan hidup, bukan tekstur diam) — dipakai sebagai wobble pada
// dot(N,V) supaya tidak butuh ruang tangen (aman untuk semua orientasi).
function makeWaterMaterial({ deep, sky, baseAlpha, normalTex, sunDir, repeat }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(deep) },
      uSky: { value: new THREE.Color(sky) },
      uSun: { value: new THREE.Vector3(sunDir[0], sunDir[1], sunDir[2]).normalize() },
      uBaseAlpha: { value: baseAlpha },
      uNormalScale: { value: 0.6 },
      uRepeat: { value: new THREE.Vector2(repeat[0], repeat[1]) },
      uNormalMap: { value: normalTex },
    },
    vertexShader: /* glsl */`
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uSky;
      uniform vec3 uSun;
      uniform float uBaseAlpha;
      uniform float uNormalScale;
      uniform vec2 uRepeat;
      uniform sampler2D uNormalMap;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying vec2 vUv;
      void main() {
        vec2 uv1 = vUv * uRepeat + vec2(uTime * 0.05, -uTime * 0.30);
        vec2 uv2 = vUv * uRepeat * 2.3 + vec2(-uTime * 0.11, -uTime * 0.18);
        float w1 = texture2D(uNormalMap, uv1).r * 2.0 - 1.0;
        float w2 = texture2D(uNormalMap, uv2).g * 2.0 - 1.0;
        float wob = (w1 + w2) * 0.5 * uNormalScale;
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndv = clamp(dot(N, V) + wob * 0.30, 0.0, 1.0);
        float fres = mix(0.25, 1.0, pow(1.0 - ndv, 3.0));
        vec3 R = reflect(-V, N);
        vec3 skyCol = mix(uSky * 0.9, vec3(1.0), clamp(R.y * 0.7, 0.0, 1.0) * 0.4);
        vec3 H = normalize(V + uSun);
        float spec = pow(max(dot(N, H), 0.0), 160.0) * 1.4;
        vec3 col = mix(uDeep, skyCol, fres) + spec;
        float alpha = clamp(mix(uBaseAlpha, 0.85, fres) + spec * 0.25, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

// Geometri segar (BUKAN dari cache engine) — vertex-nya diubah tiap frame.
function freshCyl(rt, rb, h, rs, hs) {
  return new THREE.CylinderGeometry(rt, rb, h, rs, hs, true);
}

export function buildLiquid(preset, opts = {}) {
  const s = preset.scale;
  const sunDir = [0.5, 0.8, 0.35];
  const nTex = TEX.ripple().clone();
  nTex.needsUpdate = true;

  const poolMat = makeWaterMaterial({
    deep: preset.color, sky: preset.skyColor, baseAlpha: preset.opacity,
    normalTex: nTex, sunDir, repeat: [6, 6],
  });
  const streamMat = makeWaterMaterial({
    deep: preset.color, sky: preset.skyColor, baseAlpha: preset.opacity - 0.02,
    normalTex: nTex, sunDir, repeat: [2, 8],
  });
  // Inti terang v3: JAUH lebih tipis + lebih bening (coreAlpha 0,22, bukan
  // 0,5) + warna dalam lebih biru (#8fd4f2, bukan #cfeeff yang hampir
  // putih) — v2 intinya terlalu dominan sehingga aliran terbaca seperti
  // "pita putih" di tengahnya, bukan air jernih.
  const coreMat = makeWaterMaterial({
    deep: "#8fd4f2", sky: "#ffffff", baseAlpha: preset.coreAlpha,
    normalTex: nTex, sunDir, repeat: [2, 8],
  });

  const group = G(opts.pos ?? [0, 0, 0]);
  const poolR = preset.poolRadius * s;
  const poolTop = 0.55; // puncak lensa genangan (lokal) — = 0,10 + poolR*poolDome

  // ── Genangan: LENSA dangkal (bola gepeng), bukan piringan ────────────────
  // v3: jari-jari 2,2 -> 1,5 (v2 genangan terlalu lebar, memenuhi frame dan
  // terbaca seperti piringan raksasa) + kubah lebih tinggi (poolDome 0,30,
  // bukan 0,18 — lebih berkubah, tepi melengkung ke bawah). Alas krem
  // terlihat samar menembus.
  const poolGeo = new THREE.SphereGeometry(poolR, 48, 24);
  const poolBase = poolGeo.attributes.position.array.slice();
  const pool = M(poolGeo, poolMat, [0, 0.10, 0], { scale: [1, preset.poolDome, 1], cast: false, recv: false });
  pool.renderOrder = 1;
  group.add(pool);

  // Cincin meniskus: garis terang di tepi genangan (air bertemu alas).
  const rimMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#eaf7ff"), transparent: true, opacity: 0.4, depthWrite: false,
  });
  const rim = M(torus(poolR * 0.96, 0.045, 8, 64), rimMat,
    [0, 0.14, 0], { rot: [Math.PI / 2, 0, 0], cast: false, recv: false });
  rim.renderOrder = 3;
  group.add(rim);

  // ── Aliran: kolom BERGELOMBANG + inti terang ──────────────────────────────
  // Bukan silinder polos: radius dimodulasi gelombang berjalan ke bawah +
  // flare di bawah (melebar ke mahkota). Inti dalam lebih terang = air yang
  // bergerak cepat di tengah.
  const streamH = preset.streamTop - 0.45;
  const streamGeo = freshCyl(preset.streamWidth * s * 0.5, preset.streamWidth * s * 0.62, streamH, 24, 24);
  const streamBase = streamGeo.attributes.position.array.slice();
  const stream = M(streamGeo, streamMat, [0, 0.45 + streamH / 2, 0], { cast: false, recv: false });
  stream.renderOrder = 2;
  group.add(stream);
  // Inti v3: lebih tipis (0,18/0,22 dari streamWidth, bukan 0,28/0,34).
  const coreGeo = freshCyl(preset.streamWidth * s * 0.18, preset.streamWidth * s * 0.22, streamH, 16, 16);
  const coreBase = coreGeo.attributes.position.array.slice();
  const core = M(coreGeo, coreMat, [0, 0.45 + streamH / 2, 0], { cast: false, recv: false });
  core.renderOrder = 3;
  group.add(core);

  // ── Mahkota percikan (crown): 8 jari kerucut di titik tumbukan ───────────
  // v3: DIPERBESAR + DIPERTEGAS — v2 mahkota terlalu kecil, hampir tidak
  // kelihatan di frame diam. Jari lebih tinggi (crownHeight 0,8), lebih
  // jauh dari sumbu (crownRadius 0,5), lebih tebal (0,15), opacity naik.
  const crownMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#dff3ff"), transparent: true, opacity: 0.7, depthWrite: false,
  });
  const spikes = [];
  const tilt = 0.5; // ~28 derajat ke luar
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < preset.crownSpikes; i++) {
    const a = (i / preset.crownSpikes) * Math.PI * 2;
    // Material di-clone per jari (opacity dianimasikan per jari).
    const spike = M(cyl(0.005, 0.15 * s, preset.crownHeight * s, 10), crownMat.clone(),
      [Math.cos(a) * preset.crownRadius * s, poolTop + 0.12 * s, Math.sin(a) * preset.crownRadius * s],
      { cast: false, recv: false });
    const dir = new THREE.Vector3(
      Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
    spike.quaternion.setFromUnitVectors(up, dir);
    spike.renderOrder = 4;
    spikes.push(spike);
    group.add(spike);
  }
  // Jet Worthington: pancaran di tengah yang naik-turun berkala — v3 lebih
  // tebal + lebih tinggi + lebih terang supaya terbaca sebagai elemen
  // sendiri, bukan menyatu dengan aliran (cacat v2).
  const jet = M(cyl(0.005, 0.10 * s, 0.9 * s, 10), crownMat.clone(),
    [0, poolTop + 0.3 * s, 0], { cast: false, recv: false });
  jet.renderOrder = 4;
  group.add(jet);

  // Tetesan MIKRO: kecil + transparan, hanya di dekat mahkota (bukan di
  // sepanjang aliran). 5 butir yang melengkung naik lalu jatuh kembali.
  const dropMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#dff3ff"), transparent: true, opacity: 0.5, depthWrite: false,
  });
  const microDrops = [];
  for (let i = 0; i < preset.microDropCount; i++) {
    // Material di-clone per tetes (opacity dianimasikan per tetes).
    const d = M(sphere(preset.microDropSize * s, 12, 10), dropMat.clone(),
      [0, poolTop, 0], { cast: false, recv: false });
    d.renderOrder = 4;
    microDrops.push(d);
    group.add(d);
  }

  // Cincin riak: mengembang DARI titik tumbukan (tengah), bukan acak — v3
  // lebih tebal + lebih terang supaya terbaca di frame diam.
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#cfeeff"), transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false,
    });
    const ring = M(torus(1, 0.05, 8, 48), rm,
      [0, poolTop + 0.02, 0], { rot: [Math.PI / 2, 0, 0], cast: false, recv: false });
    ring.renderOrder = 2;
    rings.push(ring);
    group.add(ring);
  }

  // Gelombang berjalan ke bawah pada kolom (displacement CPU, deterministik).
  const waveColumn = (geo, base, h, t, phase, amp) => {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2];
      const v = (by + h / 2) / h; // 0 bawah, 1 atas
      const wob = 1 + amp * Math.sin(v * 14 + t * 7 + phase)
        + amp * 0.6 * Math.sin(v * 23 - t * 9.1 + 1.3 + phase);
      const flare = 1 + 0.55 * sstep(0.18, 0.0, v); // melebar di bawah
      const wx = 0.02 * Math.sin(v * 6 + t * 4 + phase);
      pos.setXYZ(i, bx * wob * flare + wx, by, bz * wob * flare);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };

  return {
    group,
    update(t) {
      const tt = t * preset.flowSpeed;
      poolMat.uniforms.uTime.value = tt;
      streamMat.uniforms.uTime.value = tt * 2.0; // permukaan aliran lebih cepat
      coreMat.uniforms.uTime.value = tt * 2.0;
      // Kolom bergelombang (aliran ke bawah).
      waveColumn(streamGeo, streamBase, streamH, tt, 0, 0.10);
      waveColumn(coreGeo, coreBase, streamH, tt, 1.9, 0.12);
      // Riak permukaan genangan: gelombang radial dari titik tumbukan.
      const pp = poolGeo.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const bx = poolBase[i * 3], by = poolBase[i * 3 + 1], bz = poolBase[i * 3 + 2];
        if (by <= 0) { pp.setXYZ(i, bx, by, bz); continue; }
        const r = Math.sqrt(bx * bx + bz * bz) / poolR;
        const dy = 0.15 * Math.sin(r * 9 - tt * 4) * (1 - r) * Math.max(0, by / poolR);
        pp.setXYZ(i, bx, by + dy, bz);
      }
      pp.needsUpdate = true;
      poolGeo.computeVertexNormals();
      // Mahkota: jari-jari berdenyut (tumbuh-menyusut bergantian).
      for (let i = 0; i < spikes.length; i++) {
        const k = 0.6 + 0.5 * Math.sin(tt * 9 + i * 0.8);
        spikes[i].scale.set(1, Math.max(0.25, k), 1);
        spikes[i].material.opacity = 0.45 + 0.4 * Math.max(0, Math.sin(tt * 9 + i * 0.8));
      }
      // Jet Worthington: naik berkala (periode ~2,4 dtk) — v3 lebih terang.
      const jk = Math.pow(Math.max(0, Math.sin(tt * 2.6)), 2);
      jet.scale.set(1, 0.15 + jk * 0.9, 1);
      jet.material.opacity = 0.3 + jk * 0.5;
      // Tetesan mikro: busur kecil di sekitar mahkota, lalu jatuh kembali.
      for (let i = 0; i < microDrops.length; i++) {
        const p = (((tt * 0.9 + i / microDrops.length) % 1) + 1) % 1;
        const a = i * 2.4 + 0.6;
        const rad = (0.35 + p * 0.5) * s;
        microDrops[i].position.set(
          Math.cos(a) * rad,
          poolTop + 0.55 * s * 4 * p * (1 - p),
          Math.sin(a) * rad);
        microDrops[i].material.opacity = 0.55 * (1 - p * 0.6);
      }
      // Cincin riak mengembang dari tengah, memudar — v3 lebih terang;
      // jangkauan disesuaikan genangan baru (poolR 1,5: maks skala 1,5).
      for (let i = 0; i < rings.length; i++) {
        const age = (((tt * 0.8 + i / 3) % 1) + 1) % 1;
        rings[i].scale.set(0.3 + age * 1.2, 0.3 + age * 1.2, 1);
        rings[i].material.opacity = (1 - age) * 0.65 * preset.splash;
      }
    },
  };
}
