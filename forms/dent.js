// forms/dent.js — lekukan lokal (dent) pada geometri bola.
// Dipakai KENYAL + GEMOY: kenyal = permukaan yang PENYOK saat dicubit /
// ditekan, lalu kembali ke bentuk. Dent = depresi Gaussian di sekitar satu
// arah (dari pusat bola); amplitudo mengikuti envelope waktu (masuk —
// tahan — kembali). Semua gerak fungsi murni dari t (deterministik,
// seek-based), sama seperti builder bentuk lainnya.
import { clamp } from "../engine/hypermotion.js";

const sstep = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

/** Envelope denyut untuk satu jendela [t0, t1] (detik lokal):
 *  naik (attack) → tahan → kembali (release). 0 di luar jendela. */
export function dentEnvelope(t, t0, t1, attack = 0.25, release = 0.3) {
  if (t < t0 || t > t1) return 0;
  const u = (t - t0) / (t1 - t0);
  if (u < attack) return sstep(0, 1, u / attack);
  if (u > 1 - release) return 1 - sstep(0, 1, (u - (1 - release)) / release);
  return 1;
}

/** Terapkan dents ke geometri bola.
 *  `geo` = BufferGeometry (bola, posisi lokal berpusat di 0,0,0),
 *  `base` = salinan Float32Array posisi awal geometri,
 *  `dents` = [{ dir: [x,y,z] (arah dari pusat, dinormalisasi di dalam),
 *               radius: lebar sudut (radian) lekukan,
 *               depth: kedalaman 0..~0,3 (fraksi jari-jari) }].
 *  Tiap vertex ditarik ke arah pusat sebanding Gaussian dari jarak sudutnya
 *  ke arah dent. Depth dijepit supaya permukaan tidak terbalik. */
export function applyDents(geo, base, dents) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2];
    const len = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
    const nx = bx / len, ny = by / len, nz = bz / len;
    let d = 0;
    for (const dent of dents) {
      const dot = nx * dent.dir[0] + ny * dent.dir[1] + nz * dent.dir[2];
      const ang = Math.acos(Math.min(1, Math.max(-1, dot)));
      const g = Math.exp(-(ang * ang) / (2 * dent.radius * dent.radius));
      d += dent.depth * g;
    }
    const k = Math.max(0.55, 1 - Math.min(d, 0.45));
    pos.setXYZ(i, bx * k, by * k, bz * k);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}
