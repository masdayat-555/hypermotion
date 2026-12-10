// ── RELIEF permukaan NYATA — textures/relief.js ─────────────────────────────
// Koreksi Dayat (8 Des 2026, demo-v6): "Masih salah, itu bukan tekstur. Itu
// cuma pola mozaik. Kalo tekstur itu ada naik turun permukaan, bisa acak bisa
// pattern. Bisa keliatan kasar."
// demo-v6 HANYA memetakan WARNA (albedo) ke bola licin: siluet tetap bulat
// sempurna, tidak ada naik-turun permukaan sama sekali. Laporan Fase 4
// sendiri mengakuinya ("hanya map warna; normal/bump per pola belum ada").
// Modul ini memperbaikinya: tiap pola mendapat MEDAN KETINGGIAN (height
// field) prosedural, dan dari SATU medan itu diturunkan:
//   - normalMap       : turunan Sobel dari height → relief halus per-piksel
//                       (tonjolan menangkap cahaya, lekukan menahan bayangan)
//   - displacementMap : height itu sendiri → relief GEOMETRI sungguhan
//                       (siluet bola ikut bergelombang — bukan bulat sempurna)
//   - roughnessMap    : height yang dipetakan ulang → pantulan pecah
//                       (tonjolan lebih kasar dari lekukan)
//   - bumpMap         : TIDAK dipakai (di shader Three.js, bila normalMap
//                       ada, bumpMap diabaikan — normalMap yang menang).
//
// Dua sumbu dipisah tegas (lihat textures/TEKSTUR.md):
//   FINISH = kekilapan (roughness/metalness) — boleh tetap seperti v6.
//   TEKSTUR = relief permukaan — inilah yang diperbaiki modul ini.
// Pembagian kerja relief (praktik PBR):
//   displacement = MAKRO (tonjolan besar: batu, genteng, bata, ubin, alur)
//   normal map   = MIKRO (butir halus, serat, bulu, pori — terlalu rapat
//                  untuk diwakili geometri)
// Medan ketinggian bersifat:
//   - deterministik + seeded (hash posisi, bukan rng berurutan)
//   - tileable di sumbu U (bola membungkus; h(0,v) = h(1,v), tanpa seam)
//   - diredam ke netral (0,5) di dekat kutub v=0 (semua verteks kutub bola
//     berbagi satu posisi — bila height di sana bervariasi, kutubnya mekar
//     seperti mahkota; lihat poleFade di bawah)
//   - SELARAS dengan map warna: grid height = grid pelukis warna × rep,
//     jadi tonjolan duduk DI ATAS batunya, bukan di nat-nya.
// Tanda normal map (penting — diverifikasi dari snapshot, bukan dari teori):
//   normal tangent-space = (-dh/du, -dh/dv, 1). Canvas Y ke bawah + flipY
//   CanvasTexture membuat dv = -dy_canvas, sehingga:
//     R = 128 - gx * s   (gx = gradien height per texel, sumbu x canvas)
//     G = 128 + gy * s   (gy = gradien height per texel, sumbu y canvas)
//   Bila snapshot menunjukkan tonjolan terlihat seperti lubang (terbalik),
//   balik tanda keduanya (NORMAL_SIGN = -1).
import * as THREE from "../assets/vendor/three.module.min.js";
import { TEX } from "../engine/hypermotion.js";

export const HS = 256; // resolusi medan ketinggian (relief tidak butuh 512)
export const NORMAL_SIGN = 1; // +1 = turunan benar; -1 bila snapshot terbalik
// Kekuatan normal map (pengali gradien Sobel). Disetel dari snapshot:
// bila relief terlihat terlalu lemah -> naikkan; bila terlihat "berminyak"
// (noise) -> turunkan.
export let NORMAL_STRENGTH = 2.6;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

/** Hash deterministik dari koordinat sel (tileable, tanpa rng berurutan). */
const hash2 = (ix, iy, seed) => {
  let h = (ix * 374761393 + iy * 668265263 + seed * 974634) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
};
/** Value noise tileable (frekuensi bulat -> membungkus di U). */
const vnoise = (u, v, fx, fy, seed) => {
  const x = u * fx, y = v * fy;
  const ix = Math.floor(x), iy = Math.floor(y);
  const tx = sstep(0, 1, x - ix), ty = sstep(0, 1, y - iy);
  const c = (a, b) => hash2(((a % fx) + fx) % fx, b, seed);
  const h00 = c(ix, iy), h10 = c(ix + 1, iy);
  const h01 = c(ix, iy + 1), h11 = c(ix + 1, iy + 1);
  return lerp(lerp(h00, h10, tx), lerp(h01, h11, tx), ty);
};
const fbm = (u, v, fx, fy, seed, oct = 3) => {
  let s = 0, amp = 0.5, f = 1;
  for (let o = 0; o < oct; o++) {
    s += amp * vnoise(u, v, fx * f, fy * f, seed + o * 13);
    amp *= 0.5;
    f *= 2;
  }
  return s; // 0..~1
};

// ── Medan ketinggian per pola ────────────────────────────────────────────────
// Semua fn(u, v, seed) -> 0..1. u membungkus (0=1), v kutub-ke-kutub.
// `cols`/`rows` = grid pola; `rep` = pengulangan (sama dengan map warna).
//
// Grid kubah (dipakai kasar + berbutir): sel jitter, tiap sel satu kubah.
// Jarak dihitung dengan bungkus-U supaya kubah di tepi tidak terpotong.
const domeGrid = (u, v, cols, rows, radius, jitter, seed) => {
  const cu = u * cols, cv = v * rows;
  const ix0 = Math.floor(cu), iy0 = Math.floor(cv);
  let best = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const ix = ix0 + dx, iy = iy0 + dy;
      const jx = (hash2(ix, iy, seed) - 0.5) * jitter;
      const jy = (hash2(ix, iy, seed + 7) - 0.5) * jitter;
      const cx = (ix + 0.5 + jx) / cols;
      const cy = (iy + 0.5 + jy) / rows;
      let du = u - cx;
      du -= Math.round(du); // jarak terpendek (bungkus U)
      const dv = v - cy;
      const d = Math.hypot(du * cols, dv * rows) / radius;
      const h = sstep(1, 0.15, d);
      if (h > best) best = h;
    }
  }
  return best;
};

// Grid pelukis warna (rep [1,1]) — HARUS sama dengan engine/hypermotion.js:
// cobble 11x11, stone 8 baris (bata 4 kolom / bata-merah 10), planks 6 papan,
// tiles 4x4, grass/sand noise, roof 8 baris x 8 kolom, plaster noise, carpet.
const HEIGHT_FN = {
  // Kasar = batu bulat: kubah besar, nat rendah. (grid warna: 11x11)
  cobble: (u, v, s) => 0.12 + 0.88 * domeGrid(u, v, 11, 11, 0.72, 0.25, s),
  // Berbutir = pasir: banyak kubah kecil rapat. (noise 2000 titik di warna)
  sand: (u, v, s) => 0.3 + 0.7 * domeGrid(u, v, 44, 44, 0.62, 0.35, s),
  // Berserat = papan kayu: alur di batas papan (v) + serat memanjang (u).
  planks: (u, v, s) => {
    const row = Math.floor(v * 6);
    const dv = Math.abs(v * 6 - (row + 0.5)) * 2; // 0 di tengah papan, 1 di batas
    const groove = sstep(0.85, 1.0, dv); // alur DALAM di batas papan (lebar,
    // supaya terbaca sebagai relief, bukan garis warna)
    const grain =
      0.5 +
      0.5 * Math.sin((u * 3 + hash2(row, 0, s) * 6) * Math.PI * 2) * 0.6 +
      0.2 * Math.sin((u * 9 + hash2(row, 3, s) * 9) * Math.PI * 2);
    return clamp01(0.78 - 0.55 * groove + 0.12 * grain);
  },
  // Berbulu = rumput/serabut: noise rapat yang dipertajam (puncak mikro).
  grass: (u, v, s) => {
    const n = fbm(u, v, 24, 24, s, 3);
    return clamp01(Math.pow(n, 0.55));
  },
  // Berpori = batu bata: dataran bata + nat menjorok + lubang (pori).
  stone: (u, v, s) => {
    const rows = 8;
    const y = Math.floor(v * rows);
    const brick = y % 4 === 3;
    const bw = brick ? 1 / 10 : 1 / 4;
    const off = (y % 2) * bw * 0.5;
    const x = (((u - off) % 1) + 1) % 1;
    const fx = x / bw;
    const du = Math.min(fx - Math.floor(fx), Math.ceil(fx) - fx); // jarak ke nat (0..0.5)
    const dv = Math.abs(v * rows - (y + 0.5)) * 2;
    const mortar = sstep(0.12, 0.0, Math.min(du, dv * 0.5)); // nat = rendah
    const pits = domeGrid(u, v, 26, 26, 0.5, 0.4, s + 31);
    return clamp01(0.85 - 0.6 * mortar - 0.45 * (pits > 0.75 ? (pits - 0.75) * 4 : 0));
  },
  // Ubin = keramik: dataran ubin + nat sempit yang menjorok.
  tiles: (u, v, s) => {
    const fx = (u * 4) % 1, fy = (v * 4) % 1;
    const du = Math.min(fx, 1 - fx), dv = Math.min(fy, 1 - fy);
    const grout = sstep(0.09, 0.0, Math.min(du, dv));
    const per = 0.85 + 0.1 * hash2(Math.floor(u * 4), Math.floor(v * 4), s);
    return clamp01(per - 0.7 * grout);
  },
  // Genteng = susunan genteng: baris setengah-kubah yang tumpang tindih.
  roof: (u, v, s) => {
    const rows = 8;
    const y = Math.floor(v * rows);
    const off = (y % 2) * 0.5;
    const fx = ((((u - off / 8) * 8) % 1) + 1) % 1;
    const dome = Math.sin(fx * Math.PI); // setengah kubah per genteng
    const step = sstep(0.0, 0.25, (v * rows) % 1); // tumpang tindih antar baris
    return clamp01(0.25 + 0.75 * dome * (0.55 + 0.45 * step));
  },
  // Plester = dinding: noise halus amplitudo kecil (hampir rata, tapi hidup).
  plaster: (u, v, s) => 0.45 + 0.18 * fbm(u, v, 9, 9, s, 3),
  // Karpet = tenun: kotak berselang-seling (anyaman) + serat halus.
  carpet: (u, v, s) => {
    const c = (Math.floor(u * 10) + Math.floor(v * 10)) % 2 === 0 ? 1 : 0;
    const weave = c ? 0.85 : 0.45;
    return clamp01(weave + 0.12 * (fbm(u, v, 28, 28, s, 2) - 0.5));
  },
  // Riak air (dipakai basah): gelombang sinus tileable — sama seperti
  // pelukis `ripple` di engine, tapi sebagai height (bukan normal map).
  ripple: (u, v, s) => {
    let h = 0;
    for (let k = 0; k < 5; k++) {
      const ph = hash2(k, 0, s) * 6.28;
      const fx = 1 + Math.floor(hash2(k, 1, s) * 4);
      const fy = 1 + Math.floor(hash2(k, 2, s) * 4);
      h += Math.sin(((u * fx + v * fy) * Math.PI * 2 + ph)) / 5;
    }
    return clamp01(0.5 + h * 0.5);
  },
};

// Redam height ke netral (0,5) di dekat kutub v=0 — semua verteks kutub bola
// berbagi satu posisi; bila height di sana bervariasi, kutubnya mekar.
// Pita sempit (v < 0,05) supaya hanya kutubnya yang rata.
const poleFade = (v) => sstep(0.0, 0.05, v);

// ── Turunan peta dari medan ketinggian ──────────────────────────────────────
const heightCache = new Map(); // key -> { height, normal, rough } (canvas)
const toCanvas = (size, fill) => {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const img = g.createImageData(size, size);
  fill(img.data, size);
  g.putImageData(img, 0, 0);
  return c;
};

/** Bangun ketiga peta relief untuk satu pola (sekali, lalu cache). */
export function reliefMaps(mapName, seed = 7) {
  const key = `${mapName}|${seed}`;
  const hit = heightCache.get(key);
  if (hit) return hit;
  const fn = HEIGHT_FN[mapName];
  if (!fn) throw new Error(`Medan ketinggian tidak dikenal: ${mapName}`);
  const S = HS;
  // 1) height mentah (0..1) — disimpan sebagai Float agar Sobel akurat.
  const H = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    const v = y / S;
    const fade = poleFade(v);
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const h = fn(u, v, seed);
      H[y * S + x] = 0.5 + (h - 0.5) * fade;
    }
  }
  const at = (x, y) => {
    const xx = ((x % S) + S) % S; // bungkus U
    const yy = Math.min(S - 1, Math.max(0, y)); // clamp V (kutub)
    return H[yy * S + xx];
  };
  // 2) height canvas (untuk displacementMap + roughnessMap).
  const heightCanvas = toCanvas(S, (d) => {
    for (let i = 0; i < S * S; i++) {
      const v = Math.round(H[i] * 255);
      d[i * 4] = v;
      d[i * 4 + 1] = v;
      d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    }
  });
  // 3) normal map dari Sobel (R = -gx, G = +gy — lihat catatan tanda di atas).
  const normalCanvas = toCanvas(S, (d) => {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const gx = (at(x + 1, y) - at(x - 1, y)) / 2;
        const gy = (at(x, y + 1) - at(x, y - 1)) / 2;
        const i = (y * S + x) * 4;
        d[i] = clamp01(0.5 - NORMAL_SIGN * gx * NORMAL_STRENGTH) * 255;
        d[i + 1] = clamp01(0.5 + NORMAL_SIGN * gy * NORMAL_STRENGTH) * 255;
        d[i + 2] = 255;
        d[i + 3] = 255;
      }
    }
  });
  // 4) roughness map: tonjolan = lebih kasar (0,62..1,0), lekukan = 0,62.
  const roughCanvas = toCanvas(S, (d) => {
    for (let i = 0; i < S * S; i++) {
      const v = Math.round((0.62 + 0.38 * H[i]) * 255);
      d[i * 4] = v;
      d[i * 4 + 1] = v;
      d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    }
  });
  const tex = (canvas, srgb = false) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const out = {
    height: tex(heightCanvas),
    normal: tex(normalCanvas),
    rough: tex(roughCanvas),
  };
  heightCache.set(key, out);
  return out;
}

/**
 * Material ber-relief untuk satu pola.
 *   reliefMaterial("cobble", { tint, rough, rep, disp, normal, seed })
 *   - map         : warna prosedural (TEX — sama seperti textured())
 *   - normalMap   : relief mikro (Sobel dari height)
 *   - displacementMap + displacementScale/Bias : relief makro (geometri)
 *   - roughnessMap: pantulan pecah mengikuti relief
 * Material BARU (tidak memakai cache `textured()` — supaya material
 * polos di ground/dinding tidak ikut berubah).
 * `rep` dipakai SAMA untuk map warna dan relief (selaras).
 */
const reliefMats = new Map();
export function reliefMaterial(mapName, opts = {}) {
  const {
    tint = "#ffffff",
    rough = 0.85,
    rep = [1, 1],
    disp = 0.08, // skala displacement (satuan dunia; R bola demo = 1,1)
    normal = 1.6, // normalScale (pengali normal map)
    seed = 7,
  } = opts;
  const k = `r|${mapName}|${rep}|${tint}|${rough}|${disp}|${normal}|${seed}`;
  let m = reliefMats.get(k);
  if (m) return m;
  const maps = reliefMaps(mapName, seed);
  const base = TEX[mapName]();
  const map = base.clone();
  map.repeat.set(rep[0], rep[1]);
  map.needsUpdate = true;
  const nMap = maps.normal.clone();
  nMap.repeat.set(rep[0], rep[1]);
  nMap.needsUpdate = true;
  const dMap = maps.height.clone();
  dMap.repeat.set(rep[0], rep[1]);
  dMap.needsUpdate = true;
  const rMap = maps.rough.clone();
  rMap.repeat.set(rep[0], rep[1]);
  rMap.needsUpdate = true;
  m = new THREE.MeshStandardMaterial({
    map,
    color: new THREE.Color(tint),
    roughness: rough,
    metalness: 0,
    normalMap: nMap,
    normalScale: new THREE.Vector2(normal, normal),
    displacementMap: dMap,
    displacementScale: disp,
    displacementBias: -disp / 2, // height 0,5 = tidak bergeser (tonjolan + lubang)
    roughnessMap: rMap,
  });
  reliefMats.set(k, m);
  return m;
}
