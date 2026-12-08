// Transisi ekspresi halus (Fase 4) — yang membuat ekspresi TIDAK KAKU.
// Masalah Fase 3: exprAt = hard-cut (ganti gambar mata/mulut mendadak).
// Solusi di sini (tiga lapis):
//  1. Kedip menutupi pergantian — saat ekspresi berganti, mata menutup
//     (blink) di paruh pertama transisi, lalu terbuka dengan mata baru.
//     Trik animasi klasik: perubahan wajah disembunyikan di balik kedip.
//  2. Kepala/badan bergerak halus — hp/hy/lean di-lerp dengan easing
//     (easeInOut) sepanjang transisi, jadi kepala miring/angguk pelan,
//     bukan pindah mendadak.
//  3. Micro-expression — kedipan, alis naik sesaat, lirik samping, pipi
//     naik — dijadwalkan di tengah ekspresi supaya wajah terasa hidup.
// Semua fungsi murni dari t (deterministik, seek-based).
import { easeInOut, lerp } from "../engine/hypermotion.js";
import { resolveExpr } from "./presets.js";

// Micro-expression: override mata (dan kadang hy) sesaat di tengah ekspresi.
export const MICRO = {
  blink: { eyes: "eyes-ClosedEyes.png" },
  browRaise: { eyes: "eyes-RaisedEyebrow.png" }, // alis naik sesaat
  glance: { eyes: "eyes-blockysideeye.png", hy: 0.12 }, // mata melirik
  cheek: { eyes: "eyes-Happy2.png" }, // pipi naik (senyum) sesaat (versi gelap)
  wink: { eyes: "eyes-wink_left.png" },
};

/** Ekspresi halus di detik T untuk timeline seq = [[detik, nama], ...].
 *  opts: { transDur (default 0,35 dtk), blinkMask (default true),
 *          micro: [[detik, kind, dur], ...] }.
 *  Kembalikan { face, overrides, hp, hy, lean, arms, label, inTransition }.
 *  - Di luar transisi: ekspresi penuh + pose penuh.
 *  - Di dalam transisi: paruh pertama = ekspresi LAMA dengan mata tertutup
 *    (kedip menutupi pergantian), paruh kedua = ekspresi BARU; pose
 *    (hp/hy/lean) di-lerp halus sepanjang transisi. */
export function smoothExpr(T, seq, opts = {}) {
  const transDur = opts.transDur ?? 0.35;
  const blinkMask = opts.blinkMask ?? true;
  let i = 0;
  for (let j = 0; j < seq.length; j++) if (T >= seq[j][0]) i = j;
  const cur = resolveExpr(seq[i][1]);
  const prev = i > 0 ? resolveExpr(seq[i - 1][1]) : cur;
  const dt = T - seq[i][0];
  const inTransition = i > 0 && dt < transDur;
  let face, overrides, hp, hy, lean, arms;
  if (!inTransition) {
    ({ face, overrides, hp, hy, lean, arms } = cur);
  } else {
    const k = easeInOut(dt / transDur);
    hp = lerp(prev.hp, cur.hp, k);
    hy = lerp(prev.hy, cur.hy, k);
    lean = lerp(prev.lean, cur.lean, k);
    arms = dt < transDur / 2 ? prev.arms : cur.arms;
    if (blinkMask && dt < transDur / 2) {
      // Paruh pertama: wajah lama, mata tertutup (kedip).
      face = prev.face;
      overrides = { ...(prev.overrides ?? {}), eyes: "eyes-ClosedEyes.png" };
    } else {
      face = cur.face;
      overrides = cur.overrides;
    }
  }
  // Micro-expression: override sesaat di atas keadaan sekarang.
  let microHy = 0;
  for (const [t0, kind, dur] of opts.micro ?? []) {
    if (T >= t0 && T < t0 + dur) {
      const m = MICRO[kind];
      if (!m) continue;
      overrides = { ...(overrides ?? {}), eyes: m.eyes };
      microHy = m.hy ?? 0;
    }
  }
  return { face, overrides, hp, hy: hy + microHy, lean, arms, label: cur.label, inTransition };
}
