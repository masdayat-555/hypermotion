# HyperMotion — Animasi 3D Vertikal dari Kode (HyperFrames)

**Tanggal:** 7 Desember 2026 · **Status: JADI & TERVERIFIK** — demo 6 detik ter-render jadi video final. **Fase 2 (8 Des 2026):** demo v2 ter-render (`out/demo-v2.mp4`, 4,7 MB, 6,0 dtk) — efek non-padat + arah cahaya, lihat §10. **Fase 3 (8 Des 2026):** ekspresi wajah (timeline, kedip, mulut bicara, kerumunan menghadap kamera), lihat §11. **Fase 4 (8 Des 2026):** bentuk/material, ekspresi, tekstur — lihat §12–§14.

## 1. Apa itu HyperMotion

HyperMotion adalah framework animasi 3D berbasis kode untuk film pendek
vertikal 9:16 (Shorts/TikTok/Reels), dibangun di atas HyperFrames
(HTML di-render menjadi video lewat seek frame demi frame) + Three.js 0.186.1
imperatif (ES module, tanpa React, tanpa build step untuk kode 3D):

- **Stack:** HyperFrames + Three.js 0.186.1 imperatif (ES module).
- **Gaya:** avatar balok plastik ekspresif (wajah stiker), set 3D sinematik,
  potongan kamera keras (hard-cut) per frasa voice-over, punch-in zoom,
  handheld jitter, caption satu kata tersinkron audio, semua animasi
  deterministik (fungsi waktu `T`, `tl`, PRNG seed `mulberry32`).
- **Isi:** `engine/` (mesin 3D: avatar, wajah, kamera, cahaya, dunia),
  `films/` (film + shot), `compositions/` (komposisi render),
  `forms/` (preset bentuk/material), `expressions/` (preset ekspresi),
  `textures/` (preset tekstur), `assets/` (wajah, font, vendor).

**Kenapa HyperFrames:** HTML yang di-render menjadi video lewat seek yang dijeda
frame demi frame membuat setiap render identik dan deterministik — orang yang sama
mengedit file yang sama di pratinjau. Three.js imperatif (tanpa React) membuat mesin
3D menjadi satu ES module yang bisa dibaca, diubah, dan diuji langsung — tanpa
lapisan framework di antaranya.

## 2. Isi repo ini

```
hypermotion/
├── README.md                 ← file ini (dokumentasi)
├── SKILL.md                  ← skill: grammar editing Shorts + cara memakai HyperMotion
├── ASSET_MAP.md              ← peta + inventaris aset (baca dulu sebelum bongkar kode)
├── LICENSE                   ← MIT (kode HyperMotion; lihat §9 untuk lisensi komponen)
├── index.html                ← root showreel 1080×1920 @30fps, 35 dtk (demo + forms + ekspresi + tekstur + exprmap)
├── compositions/             ← demo.html, forms.html, expressions.html, textures.html, exprmap.html
├── engine/hypermotion.js     ← mesin (sumber) (~50 KB, ES module)
├── films/                    ← demo.js, forms.js, expressions.js, textures.js, exprmap.js
├── forms/                    ← preset bentuk/material Fase 4 (cair, kental, kenyal, gemoy) + dent.js (lekukan)
├── expressions/              ← preset ekspresi + transisi halus Fase 4 + map.js (peta universal) + renderers.js + EXPRESSION_MAP.md
├── textures/                 ← preset tekstur Fase 4 (halus, kasar, licin, …) + relief.js (relief nyata) + TEKSTUR.md
├── assets/
│   ├── vendor/               ← three.module.min.js + three.core.js (0.186.1),
│   │                           RoundedBoxGeometry.js, gsap.min.js
│   ├── faces/                ← 11 PNG ekspresi
│   ├── faces-pack/           ← paket sprite wajah modular (182 file, fase 2)
│   └── fonts/                ← jakarta-800.ttf + teks lisensi OFL
└── out/
    ├── demo-draft.mp4        ← VIDEO FINAL v1 (4.6 MB, 6.0 dtk)
    ├── demo-v2.mp4           ← VIDEO FINAL v2, fase 2 (efek non-padat + arah cahaya)
    ├── demo-v3.mp4           ← VIDEO FINAL v3, fase 3 (ekspresi)
    ├── demo-v4.mp4           ← VIDEO FINAL v4, fase 4 (forms v1/v2 — sebelum koreksi Dayat)
    ├── demo-v5.mp4           ← VIDEO FINAL v5, fase 4 (ekspresi)
    ├── demo-v6.mp4           ← VIDEO FINAL v6, fase 4 (tekstur pola warna — sebelum koreksi relief)
    ├── demo-v6b.mp4          ← tekstur RELIEF nyata (koreksi Dayat demo-v6)
    ├── demo-v8.mp4           ← forms v3 setelah koreksi Dayat (CAIR Fresnel, KENYAL dicubit/ditekan, GEMOY chibi)
    └── demo-exprmap.mp4      ← peta ekspresi universal (kartun + hewan, ekspresi sama)
```

## 3. Apa yang ada di repo ini (dan bukti jalannya)

| Aset / bagian | Dipakai di mana | Bukti jalan |
|---|---|---|
| Film demo (`films/demo.js`) — 3 shot, 6 detik | `films/demo.js` — nilai ShotDef, kamera, punch, shake, caption | Snapshot + video final: close-up Fatih, Army 3×8 cheer, Cannon + Blast + Ball + Impact |
| 11 PNG ekspresi (`assets/faces/`) | `assets/faces/` → dilukis ke tekstur kepala via `faceMaterial()` | Wajah senyum/tersenyum terlihat di frame 0,5 dtk |
| Font Plus Jakarta Sans 800 (`assets/fonts/`) | `assets/fonts/jakarta-800.ttf` → `@font-face RobCaption` | Caption kuning 92px tampil benar |
| Workflow ShotDef + kamera + caption | `shotAt` / `cameraFor` / `makeCaptions` di engine; caption di 69% tinggi, kuning `#ffd21f`, stroke `#1b1206`, pop 0,12 dtk | Caption Satu/tekad/besar/Semua/bersorak/BOOM di waktu yang benar |
| Paket sprite `faces/` (182 file) | `assets/faces-pack/` — dipakai Fase 3 (ekspresi, blink, mulut bicara); demo v3 pakai 11 PNG `assets/faces/` sebagai wajah dasar | `catalog.json` + `pack.json` utuh |
| Pipeline transkripsi (faster-whisper) | **Belum dijalankan** — demo tidak punya VO; faster-whisper sudah ditambal (PyAV `metadata_errors`, 7 Des 2026) jadi siap dipakai film ber-VO | — |

## 4. Keputusan arsitektur (dan alasannya)

1. **HyperFrames + Three.js imperatif (tanpa React).** Mesin ditulis sebagai
   satu ES module `engine/hypermotion.js` (util, geo, mats, face, poses, avatar,
   parts, fx, crowd, sky, film, stage) — langsung memanggil Three.js, tanpa
   lapisan deklaratif di antaranya. Alasan: satu file yang bisa dibaca dan diubah
   langsung; tidak ada build step untuk kode 3D.
2. **Tanpa rantai pasca-proses** (EffectComposer + GTAO + Bokeh DOF +
   UnrealBloom + OutputPass + Grade shader). Alasan: berat di software GPU dan
   tidak ada padanan satu-baris di HyperFrames. Pengganti:
   `renderer.render()` langsung + `NeutralToneMapping` + fog + vinyet CSS.
   Konsekuensi jujur: gambar lebih datar (tanpa bloom/DOF/grade). Vinyet CSS ada
   di komposisi.
3. **Shadow map 2048; anggota Army tidak cast shadow.** Alasan: render
   software (SwiftShader) — 4096 + 24 bayangan pasukan terlalu lambat.
4. **`PCFShadowMap`.** Three r186 menghapus PCFSoft
   (fallback otomatis + warning); dipakai yang eksplisit.
5. **`three.module.min.js` butuh saudara `three.core.js`.** Build three 0.186
   terpisah: file `.module.min.js` hanya me-re-export dari `./three.core.js`.
   Keduanya di-vendor ke `assets/vendor/` (versi sama 0.186.1).
6. **Bug nyata yang ketemu saat verifikasi: `G(null, …)` crash.**
   `buildCannon` memanggil `G(null, null, [scale, scale, scale])`; default
   parameter JS hanya berlaku untuk `undefined`, bukan `null` — `pos[0]`
   melempar `TypeError: Cannot read properties of null (reading '0')`.
   Perbaikan: `G()`/`M()` jadi null-safe (`if (pos) …`). Ditemukan lewat stack
   trace Chromium headless, lalu dibuktikan hilang dengan render ulang.
7. **Caption pindah dari overlay 3D ke `.clip` HyperFrames + GSAP.**
   6 div caption (jendela tampil dari logika hold `makeCaptions`), pop
   `fromTo` scale 0.82→1 `back.out(2)` 0,12 dtk di tiap awal kata; fade hitam
   0,15 dtk awal + 0,6 dtk akhir.
8. **Deterministik ala HyperFrames:** tidak ada `requestAnimationFrame`,
   timer, atau `Date.now()`. Scene dibangun sekali di `window.__hf.buildReady`
   (preload wajah + `renderer.compileAsync` + 1 frame percobaan + `readPixels`
   pemaksa GPU), lalu tiap frame digambar dari listener `hf-seek`
   (`renderAt(t)` murni fungsi waktu). GSAP timeline terdaftar sebagai
   `window.__timelines["demo"]`, root sebagai `"main"`.
9. **`RoundedBoxGeometry.js`:** import `from 'three'` ditulis ulang jadi
   `from './three.module.min.js'` (tidak ada import-map di komposisi).
10. **Izin sistem: `~/.cache` + `/home/hatch` di-`chmod go-w`.**
    HyperFrames menolak menjalankan kode kalau `~/.cache` group-writable
    (aturan runbook) — check pertama gagal karena ini.

## 5. Pipeline lengkap — langkah demi langkah

Semua perintah dari dalam folder repo ini, dengan env wajib:
`TMPDIR=/home/hatch/tmp-hf HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1`
(`/tmp` adalah tmpfs 512 MB — render gagal disk-full tanpa TMPDIR ini.)
CLI: `npx hyperframes`
(v0.10.20, Node v24.22.1, FFmpeg 8.1.2).

| # | Langkah | Tool / perintah | Input → Output | Hasil |
|---|---|---|---|---|
| 0 | Siapkan proyek | Clone repo ini ke folder kerja | repo → folder kerja | ✅ |
| 1 | Aset | Periksa `assets/`: 11 PNG wajah, font Plus Jakarta Sans, 4 file vendor (three 0.186.1 + RoundedBoxGeometry + gsap) | `assets/` sudah lengkap | ✅ 11 PNG, font, 4 file vendor |
| 2 | Scene | Tulis `engine/hypermotion.js` + `films/demo.js` | kode → ES module | ✅ `node --check` lolos keduanya |
| 3 | Komposisi | Tulis `index.html` + `compositions/demo.html` | scene + caption + fade → proyek HyperFrames | ✅ |
| 4 | Check | `npx hyperframes check --json` | proyek → laporan check | ✅ `ok = true`, **0 error** (lihat §6) |
| 5 | Snapshot | `npx hyperframes snapshot --at 0.5,2.5,4.5` | proyek → 4 PNG + contact-sheet | ✅ visual terverifikasi (§6) |
| 6 | Render | `HYPERFRAMES_RENDER_DETACHED=1 npx hyperframes render --quality draft --strict -o out/demo-draft.mp4` | proyek → MP4 | ✅ 4.6 MB, 6.0 dtk, 15 mnt 53 dtk |
| 7 | Verifikasi video | `ffprobe` + `ffmpeg … select eq(n,15)+eq(n,75)+eq(n,135)` | MP4 → frame cek | ✅ 1080×1920, 30fps, 180 frame, frame = snapshot |

## 6. Hasil verifikasi (apa yang terbukti jalan)

- **`check --json`: ok = true.** lint 0 error, runtime 0 error, layout 0 error,
  motion 0 error, contrast 0 error. Peringatan yang tersisa: 1 runtime
  (KHR_parallel_shader_compile tidak didukung SwiftShader — tidak berbahaya),
  5 layout `outside_safe_zone` (caption di 69% tinggi = posisi bawaan HyperMotion;
  sengaja dipertahankan, lihat §7), 2 info `container_overflow` (bleed stroke
  caption, tidak berbahaya), 1 info `audio_none` (demo memang tanpa suara).
- **Snapshot 0,5 / 2,5 / 4,5 / 5,82 dtk — dilihat langsung, semua benar:**
  close-up Fatih (turban putih, baju merah-emas, wajah senyum, tembok
  bata-merah) + caption "Satu"; Army 3×8 cheer (janissari merah-biru,
  bendera bulan sabit, look golden) + "Semua"; Cannon + asap blast + bola
  meriam + "BOOM"; frame 5,82 dtk menggelap (fade-out bekerja).
- **Video final `out/demo-draft.mp4`: H.264, 1080×1920, 30 fps, 180 frame,
  durasi 6,000 dtk, 4.866.449 byte.** Frame hasil decode (0,5 / 2,5 / 4,5 dtk)
  identik dengan snapshot — pipeline aset → scene → render → video **lengkap**.
- **Yang juga terbukti:** determinisme seek (render ulang frame sama),
  `buildReady` + `compileAsync` + `readPixels` pemaksa di SwiftShader,
  peralihan look day→golden antar shot, `setWaterTime`, update Army/Cannon/
  Blast/Ball/Impact per frame.

## 7. Yang masih mentok / belum (jujur, jangan dianggap selesai)

1. **Render SANGAT lambat di software GPU: 15 mnt 53 dtk untuk 6 detik draft**
   (~2,6 menit per detik film; `screenshot capture · software gpu`). Iterasi
   harus pakai snapshot dulu; render penuh hanya untuk final. Butuh GPU (atau
   resolusi lebih rendah) supaya cepat.
2. **Tanpa audio/VO.** Demo memang tanpa VO; pipeline transkripsi
   (faster-whisper) belum dijalankan end-to-end di sini. Film ber-VO
   berikutnya: tambah klip `<audio>` + jalankan loudnorm two-pass ke −14 LUFS
   (I=−14/TP=−1,5/LRA=11).
3. **Rantai pasca-proses belum ada** (butir 4.2) — gambar lebih datar. Fase 2
   (8 Des 2026) mengompensasi sebagian tanpa composer: kilau additive sebagai
   bloom palsu, berkas cahaya volumetrik palsu, kolam cahaya. Bloom/DOF/grade
   sungguhan tetap belum ada.
4. **Caption 69% memicu 5 warning safe-zone** TikTok/Reels/Shorts (tepi bawah).
   Itu posisi bawaan HyperMotion; kalau video ini mau tayang, pertimbangkan
   naikkan caption atau terima risiko tertutup UI aplikasi.
5. **Film kedua (Konstantinopel, narasi 92 dtk, 3 set) belum dibuat.**
   Itu latihan lanjutan yang natural — mesinnya sudah siap.
6. **Paket sprite `faces/` (182 file) SUDAH terhubung (fase 2, 8 Des 2026)** —
   komposer modular `packFaceMaterial` + `preloadFacePack`; dipakai Fatih
   (`determined`→`shout`) dan Army (`exprs` bervariasi). **Koreksi fase 3:**
   wajah Army kini TERLIHAT di shot 2 — fase 1–2 kerumunan membelakangi kamera
   (default `yaw = Math.PI` di modul crowd engine); fase 3 menambahkan override
   `yaw: 0` supaya kerumunan menghadap kamera (lihat §11.2).
7. **WebGL di Firefox headless VM gagal** (`AllowWebgl2:false`) — verifikasi
   visual WAJIB lewat Chromium/SwiftShader (yang dipakai HyperFrames),
   bukan Firefox.
8. **Check melambat setelah fase 2: ~66 dtk → ~7,4 menit** (kemungkinan 26
   tekstur wajah pack + efek baru di software GPU). Render video v2 juga
   diperkirakan lebih lambat dari v1 (15 mnt 53 dtk).

## 8. Cara menjalankan salinan ini

```bash
cd hypermotion
export TMPDIR=/home/hatch/tmp-hf HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1
CLI="npx hyperframes"

$CLI check --json            # gate: harus ok=true, 0 error
$CLI snapshot --at 0.5,2.5,4.5   # lihat frame PNG di .hyperframes/artifacts/snapshots/
HYPERFRAMES_RENDER_DETACHED=1 $CLI render --quality draft --strict -o out/demo-draft.mp4
# tunggu sampai log menulis 'Render complete'; lalu:
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames \
  -show_entries format=duration,size -of default=noprint_wrappers=1 out/demo-draft.mp4
```

**Film baru?** Duplikasi `films/demo.js` → `films/<nama>.js` (tulis ShotDef +
`buildWorld` sendiri, pakai helper engine yang sama), duplikasi
`compositions/demo.html` → ganti import film + `buildReady` key + id caption,
tambahkan host di `index.html`, lalu ulangi langkah 4–7 di atas. Referensi
ShotDef/kamera/caption: `SKILL.md` §4 dan `ASSET_MAP.md` §2.6.

## 9. Lisensi

**Kode HyperMotion** (mesin HyperFrames, preset forms/ekspresi/tekstur, film,
komposisi, dokumentasi) dilisensikan di bawah **MIT License** (lihat `LICENSE`).

**Lisensi komponen yang dipakai:**
- **Three.js** — MIT License.
- **Font Plus Jakarta Sans** — SIL Open Font License 1.1
  (teks lisensi di `assets/fonts/`).
- **Narrow Animation Face Pack** — "made for the owner by a friend
  (used with permission)" (kredit di `assets/faces-pack/pack.json`).
- **Asal — RobMotion** (Ridwan Tamami, github.com/oneraid/robmotion):
  HyperMotion dikonversi dari satu-satunya commit upstream `4db47f7`
  (29 Nov 2026, "feat: initial release of RobMotion 3D blocky avatar
  animation engine"); konversi pertama commit `faa1ab5` (8 Des 2026).
  Yang di-port: mesin (Remotion + R3F → Three.js imperatif), faces-pack
  (byte-identik), font, panduan gaya. Yang sengaja tidak di-port: template
  Remotion (diganti HyperFrames — lihat §4) dan film Konstantinopel
  (lihat §7 butir 5). Cek upstream 10 Des 2026: tidak ada commit baru
  sejak `4db47f7`.

## 10. Fase 2 — efek non-padat & arah cahaya (8 Des 2026)

**Tujuan fase:** kembangkan asetnya, agar animasi makin keren. Belajar buat yang bukan
bentuk padat seperti asap, cahaya dll. — agar tampak lebih hidup. Arah cahaya juga.
Hasil: demo v2 (`out/demo-v2.mp4`), check lolos, snapshot terverifikasi di semua shot.

### 10.1 Teknik efek non-padat — yang dipakai

Semua efek deterministik (fungsi murni dari `t`, seeded) supaya cocok dengan
model seek HyperFrames. Prinsip umum: **sprite billboard + tekstur kanvas
prosedural** — murah di software GPU, tanpa rantai pasca-proses / bloom.

| Efek | Fungsi engine | Teknik | Di mana |
|---|---|---|---|
| Asap lembut | `buildSoftSmoke()` | Sprite billboard + tekstur puff (gradien radial + 16 gumpalan acak, bukan lingkaran sempurna); tiap puff naik + mengembang + memudar (`sin(πk)`), berputar pelan; mode `loop` (asap terus-menerus) atau sekali jalan; opsi `points` = posisi tiap puff (jejak) | Shot 1: asap tipis latar (loop); shot 3: jejak asap di busur bola meriam (10 titik, `stagger` 0,09 dtk) |
| Kilau cahaya | `buildGlow()` + `glowTexture()` | Sprite additive (inti putih panas → halo → transparan), `fog: false`; opsi `pulse` (denyut sinus) | Kilatan moncong (di `buildBlast`), kilau emas (di `buildSparkles`) |
| Berkas cahaya | `buildLightShaft()` | Kerucut `ShaderMaterial` additive, `DoubleSide`, `depthWrite: false`: alpha = `\|dot(N,V)\|` pangkat 1,2 (terang di tengah siluet) × `(0,3 + 0,7·vUv.y^1,4)` (terang di sumber, mendarat jadi kolam); + kolam cahaya (cakram additive di lantai, `poolY` 0,3 di atas batu) | Shot 1: 1 berkas ke bahu Fatih; shot 2: 2 berkas golden-hour menyilang kerumunan; shot 3: 1 berkas dari matahari rendah |
| Debu beterbangan | `buildDustMotes()` | `THREE.Points` additive (tekstur glow, `sizeAttenuation`), posisi = basis + sinus (drift lambat, deterministik) | Semua shot (70/90/60 titik, warna ikut look) |
| Kilatan + asap ledakan | `buildBlast()` (di-upgrade) | Asap kotak → sprite lembut (gerak sama, rupa jauh lebih hidup); + glow sprite moncong mengikuti amplop kilatan (`f = 1 − t/0,22`) | Shot 3 |
| Debu benturan | `buildImpact()` (di-upgrade) | Debu kotak → sprite lembut; pecahan batu tetap kotak (memang padat) | Shot 3 |
| Kilau emas | `buildSparkles()` (di-upgrade) | Kotak emissive → glow sprite additive (skala ×8 dari ukuran kotak lama, supaya terbaca) | Shot 2 (24 kilau di atas kerumunan) |

**Yang dicoba & gagal (jujur):**
- Kilau moncong skala 14 → **terlalu besar, menutupi setengah frame** (snapshot 4,35 dtk v2-ronde-1). Diturunkan ke skala 6, tumbuh ×1,6, opacity 0,75.
- Berkas cahaya awal **tidak kelihatan**: shader memudarkan ujung bawah ke 0, padahal di shot 1 justru ujung bawah yang masuk frame (ujung atas di luar frame close-up). Perbaikan: lantai vertikal `0,3 + 0,7·vUv.y^1,4` + exponent tepi 1,6→1,2 + opacity naik (0,10–0,16 → 0,16–0,22). Sesudah itu berkas terbaca jelas sebagai god-ray (snapshot 2,5 dtk).
- Asap latar shot 1 di x=±9 → **di luar frame close-up**. Dipindah ke x=±4,5 (tepi frame).
- Shot 3 **nyaris siluet** (matahari dari belakang, sisi kamera gelap): rim 0,9→1,5.
- Bug: `buildSoftSmoke({points: 10 titik})` tanpa `n` → `n` default 12 → `points[10][0]` = `TypeError: Cannot read properties of undefined (reading '0')` (check gagal). Perbaikan: `count = points ? points.length : n` + `n: 10` eksplisit di pemanggil.

### 10.2 Arah cahaya per shot

Satu matahari directional (berbayangan) + satu rim light directional tanpa
bayangan (murah) + look (sky/env/fog). Override per shot lewat `shot.light`
(`{sun, sunColor, sunI}`) dan `shot.rim` (`{dir, color, intensity}`) —
`applyLook(..., lightOverride)` + `createRimLight()`/`applyRimLight()` di engine;
`demo.html` menerapkan ulang saat shot berganti (bukan cuma saat look berganti
— shot 1 & 3 sama-sama look `day` tapi arah cahaya beda).

| Shot | Matahari (arah → warna, intensitas) | Rim light | Efek yang terlihat |
|---|---|---|---|
| 1 close-up Fatih (`day`) | `[0,45, 0,78, 0,55]` → `#fff3e0`, 3,4 (tetap) | dingin `#b9d2ff` 1,6 dari belakang-kiri `[-0,55, 0,45, -0,85]` | Fatih terpisah dari tembok bata; berkas hangat diagonal di tembok; sisi kiri turban lebih dingin |
| 2 kerumunan (`golden`) | `[-0,55, 0,32, 0,75]` → `#ffc98a`, 3,6 (look golden) | hangat `#ffd9a0` 1,0 dari kanan-depan `[0,7, 0,3, 0,6]` (pantulan) | Golden-hour: 2 god-ray menyilang, kolam cahaya di batu, kilau emas di atas kerumunan |
| 3 meriam (`day` + override) | `[0,78, 0,3, -0,5]` → `#ffab6e`, 3,4 — matahari rendah dari kanan-belakang | dingin `#7fa8ff` 1,5 dari depan-kiri `[-0,6, 0,5, 0,7]` | Bayangan panjang dramatis di atas batu; menara tersorot hangat di sisi kanan; meriam tidak lagi siluet |

### 10.3 Wajah modular (paket `faces/`) — kini terhubung

- Paket di `assets/faces-pack/` (182 file, 1,1 MB:
  `catalog.json` + `pack.json` + PNG).
- Cara kerja: tiap bagian adalah **sprite seukuran wajah** (420×420; mata di
  region atas, mulut di region bawah, decal di tengah — dicek bbox
  alpha-nya) — jadi komposisi cukup digambar bertumpuk di rect yang sama
  dengan PNG utuh: mata → mulut → decal (`packFaceMaterial(skin, faceName)`,
  `preloadFacePack(names)`, fallback ke PNG utuh bila pack belum siap).
- Dipakai: Fatih shot 1 `determined` → **`shout`** saat punch 0,9 dtk
  (mata `AngryEyesBEST` + mulut `yellteeth` — ekspresi baru yang tidak ada di
  11 PNG utuh; snapshot 1,2 dtk: alis miring + mulut menganga, posisi benar);
  Army shot 2 `exprs: ["shout", "happy", "grin", "smile"]` bervariasi per
  anggota (`buildArmy` + `buildAvatar({packExpr})` + `rig.setPackExpr()`).
- Jujur: **wajah Army tidak kelihatan di shot 2 fase 2** — kerumunan
  membelakangi kamera (default `yaw = Math.PI` di modul crowd engine).
  **Koreksi fase 3: kerumunan seharusnya menghadap kamera** — fase 3
  menambahkan override `yaw: 0`, wajah Army kini terlihat (lihat §11.5).

### 10.4 Hasil verifikasi fase 2

- **`check --json`: ok = true, 0 error** (lint/runtime/layout/motion/contrast
  0 error; warning sama seperti v1: 5 safe-zone caption — posisi bawaan
  HyperMotion; 1 runtime KHR_parallel_shader_compile — tidak berbahaya).
  Laporan: `.hyperframes/artifacts/checks/340dd921-6ed2-4b3f-877d-88af1177f43c.json`.
  **Catatan:** check melambat 66 dtk → ~6,8 menit — kemungkinan 26 tekstur
  wajah pack (kanvas 2048×~1100 per kulit×ekspresi) + efek baru di software
  GPU. Iterasi tetap lewat snapshot.
- **Snapshot terverifikasi (dilihat langsung):** 0,5 dtk (berkas diagonal di
  tembok, debu, asap tepi frame, wajah determined); 1,2 dtk (wajah shout
  modular benar); 2,5 dtk (god-ray + kolam cahaya + kilau emas + debu emas);
  4,35 dtk (kilatan moncong terkendali, bola meriam terlihat, asap mulai
  mengembang); 5,5 dtk (awan asap lembut di tembok, pecahan batu, meriam
  tersorot hangat — bukan siluet).
- **Video `out/demo-v2.mp4`:** H.264, 1080×1920, 30 fps, 180 frame, 6,000 dtk,
  4.903.801 byte (4,7 MB); render 19 mnt 6 dtk (v1: 15 mnt 53 dtk — efek
  baru menambah ~3 menit). Frame hasil render di-decode dan dilihat langsung
  (0,5 / 2,5 / 4,33 / 5,5 dtk) — **identik dengan snapshot**: kilatan moncong
  terkendali, bola meriam terlihat, asap lembut di tembok, meriam tersorot
  hangat. Catatan: render pertama sempat mati di tengah (runtime restart di
  ~13 menit — file parsial tanpa moov atom, tidak bisa dipakai) dan render
  ulang sempat gagal karena izin `chmod go-w /home/hatch ~/.cache` kembali
  ter-reset oleh restart — perbaikan izin itu harus diulang tiap ganti VM.

## 11. Fase 3 — belajar ekspresi (8 Des 2026)

**Tujuan fase:** belajar ekspresi — kelanjutan Fase 2. Hasil: demo v3
(`out/demo-v3.mp4`, 6,0 dtk) — timeline ekspresi, kedip, mulut bicara,
kerumunan menghadap kamera. Check lolos, snapshot terverifikasi di semua beat.

### 11.1 Inventaris faces-pack — apa yang tersedia

- **90 mata** (mood: tired 18, confused 18, scared 14, angry 10, happy 7,
  smug 6, crazy 5, calm 4, cute 4, dead 3, sad 1), **84 mulut** (happy 22,
  sad 17, angry 11, crazy 9, cute 8, calm 7, scared 4, love 4, smug 2),
  **7 decal** (Angry, Blush, Bruise, CartoonyTearDro, Normal, TearDrop,
  TearDrops) — `catalog.json`.
- **47 ekspresi bernama** di `pack.json` (mata + mulut + decal): neutral,
  smile, smirk, frown, sad, angry, determined, oh, talk, scream, shout,
  scared, freezing, cry, glasses, happy, sleep, grin, cute, wink, love,
  cool, worried, teeth, dizzy, epic, laugh, squint, bored, cat, tongue,
  stare, star, spiral, fang, lash, buck, shy, sharp, fangs, xd, shock,
  sweat, tear, shine, mad.
- **11 PNG utuh** (`assets/faces/`): angry, calm, cry, determined, grin,
  neutral, shock, smile, smug, think, worried.
- Dipakai demo sebelum fase 3: determined, shout, happy, grin, smile
  (5 dari 47). **Baru di fase 3: epic, laugh.**
- **Kapabilitas pack yang belum dipakai:** tiap mata punya pasangan
  "blink" di `catalog.json` (mis. Normal→ClosedEyes,
  focusedsquint→squintblink, AngryEyesBEST→AngryBlink,
  Excited→Happy); `catalog.json` "talk" berisi siklus mulut bicara per
  mood — calm `[s, a, eeee, o]`, happy `[s, a, e, oh]`, sad, angry,
  scared. Dua-duanya tidak pernah dipakai kode sebelumnya — fase 3 yang
  menghidupkannya.

### 11.2 Pola HyperMotion — yang dipakai

- `exprAt(T, [[detik, ekspresi], ...])`: pergantian **hard-cut** di detik VO
  — entri terakhir yang waktunya lewat yang berlaku. Tanpa blend.
- Aturan gaya visual: "Ekspresi berganti tepat di kata VO yang
  relevan"; "Tokoh utama ≥ 1 perubahan pose atau ekspresi per shot".
- Kosakata dasar film: **11 PNG utuh** (neutral, smile, grin, shock,
  determined, angry, cry, calm, worried, smug, think) — 47 ekspresi pack
  adalah perluasan di atasnya. Ekspresi selalu dipasangkan dengan
  perubahan pose (point / cheer / shocked / laugh / armsCrossed) — wajah +
  badan menceritakan beat yang sama.
- Contoh busur: Fatih think → worried → determined (3 langkah);
  anak smile → shock; bayi calm → grin; penjaga smug (arms crossed) /
  grin (laugh) / worried / shock.
- Crowd: mode cheer → variasi ekspresi per anggota; mode idle → satu expr.
- QA: tokoh utama utuh di frame 9:16, kepala tidak terpotong, caption
  tidak menutupi wajah (wajah di atas 60% tinggi); wajah tidak tertutup pose.
- **Koreksi fase 3:** kerumunan seharusnya menghadap kamera. Default
  Default modul crowd adalah `yaw = Math.PI` (membelakangi kamera); film demo
  meng-override ke 0 supaya kerumunan menghadap kamera. Fase 3 menambahkan
  override itu (`demo.js`: `yaw: 0`).

### 11.3 Prinsip ekspresi kartun yang dipakai

- **Eksagerasi:** mata + mulut bergerak bersama ke arah yang sama (shout =
  alis miring + mulut menganga; grin = mata "><" + senyum lebar). Satu
  fitur saja tidak cukup.
- **Kontras:** pergantian terbaca karena ekspresi sesudah BERBEDA JELAS dari
  sebelumnya (determined → shout → grin: fokus → teriak → lega; bukan
  determined → determined2).
- **Timing:** ganti TEPAT di kata/beat (punch 0,9 dtk = kata "besar!"),
  bukan di tengah kata; jeda antar pergantian ≥ 0,3 dtk supaya tiap
  ekspresi sempat terbaca (shot 1: 0,9 dtk determined → 0,7 dtk shout →
  0,4 dtk grin).
- **Intensitas menyesuaikan momen:** punch/klimaks = ekspresi paling besar
  (shout); dialog biasa = ekspresi tenang + mulut bicara; pelepasan =
  grin.
- **Kedip:** 0,12 dtk tiap ~3,6 dtk, fase acak per avatar — wajah terasa
  hidup tanpa mengubah ekspresi; kedip TIDAK mengganti mulut.
- **Kerumunan:** variasi acak (bukan pola grid), intensitas menurun dari
  baris depan ke belakang — depan paling ekspresif karena paling dekat
  kamera.

### 11.4 Yang diubah (engine + demo)

| Fungsi / tempat | Perubahan |
|---|---|
| `exprAt(T, seq)` (engine, baru) | Helper timeline ekspresi hard-cut `[[detik, nama], ...]` |
| `packFaceMaterial(skin, face, overrides)` | Terima `overrides` `{ eyes?, mouth?, decal? }` — ganti SATU slot saja; slot yang file-nya belum ter-load memakai bagian asli (wajah tidak pernah setengah jadi); cache key mencakup override |
| `preloadFacePack(names, extraFiles)` | Juga memuat `catalog.json` (peta kedip + set mulut bicara) + file ekstra (mata kedip, mulut bicara) |
| `blinkOn(t, seed)` + `blinkEyesFor(face)` (baru) | Kedip deterministik 0,12 dtk / 3,6 dtk, fase dari seed; mata ekspresi → mata kedip dari `catalog.json` |
| `talkMouthAt(t, face)` (baru) | Siklus mulut bicara ~6 mulut/dtk dari set "talk" per mood; dipakai saat avatar mengucapkan kata |
| `rig.setPackExpr(e, overrides)` | `exprKey` mencakup override supaya pergantian mata/mulut sesaat tetap jalan meski nama ekspresinya sama |
| `buildArmy` | `exprs` boleh array per baris (depan intens → belakang tenang); tiap baris diacak seeded (Fisher-Yates, PRNG sendiri) — tidak ada lagi pola grid; `update` menerapkan kedip per anggota (fase dari `ph`) |
| `demo.js` shot 1 | Timeline `[[0, determined], [0.9, shout], [1.6, grin]]`; mulut bicara saat kata "tekad" (0,6–0,9); kedip (seed 7, jendela 1,1–1,22 dtk) |
| `demo.js` shot 2 | **`yaw: 0`** + `exprs` per baris: depan `[shout, epic, laugh, grin]`, tengah `[shout, happy, grin, smile]`, belakang `[happy, smile, grin, smile]` |
| `demo.html` | Preload tambah `epic`, `laugh` + file kedip (`eyes-AngryBlink`, `eyes-squintblink`, `eyes-ClosedEyes`) + mulut bicara calm (`mouth-s/a/eeee/o`) |

**Catatan jujur — mulut "Normal" pack:** `mouth-Normal.png` ternyata
berupa garis putih bentuk "ω" (bukan garis lurus tipis). Jadi wajah
"determined" di shot 1 bermulut ω putih — itu definisi pack-nya sendiri
(`pack.json`), bukan bug komposer; mata squint yang membawa kesan
"determined". Kalau mau mulut netral yang lebih tegas untuk adegan serius,
pakai `mouth-neutral.png` atau `mouth-s.png` sebagai override.

### 11.5 Hasil verifikasi fase 3

- **`check --json`: ok = true, 0 error** (laporan:
  `.hyperframes/artifacts/checks/d4e03897-16e6-4b77-b1b6-a6a6783c7acd.json`;
  durasi check ~6 menit). Warning sama seperti v2 (5 safe-zone caption,
  1 KHR_parallel_shader_compile).
- **Snapshot terverifikasi (dilihat langsung, 7 waktu):**

| Waktu | Yang harus terlihat | Hasil |
|---|---|---|
| 0,3 dtk | Fatih determined (mata focusedsquint + mulut Normal) | ✅ mata squint + mulut ω putih, terbaca |
| 0,75 dtk | Mulut bicara saat "tekad" (mata tetap determined) | ✅ mulut `mouth-s` (oval terbuka), mata tidak berubah |
| 1,15 dtk | Kedip di tengah shout (mata tertutup, mulut tetap yellteeth) | ✅ mata AngryBlink (terpejam), mulut menganga tetap |
| 1,35 dtk | Shout mata terbuka (AngryEyesBEST + yellteeth) | ✅ alis miring + mata terbuka + mulut menganga — paling intens |
| 1,8 dtk | Grin lega (mata "><" + senyum lebar) | ✅ kontras jelas dengan shout — beat kemenangan terbaca |
| 2,5 dtk | Army menghadap kamera, wajah bervariasi | ✅ wajah depan terlihat: shout / epic / grin / happy — tanpa pola grid |
| 3,5 dtk | Army fase cheer berbeda, wajah konsisten | ✅ wajah anggota sama seperti 2,5 dtk (bukan acak per frame) |

- **Video `out/demo-v3.mp4`:** H.264, 1080×1920, 30 fps, 180 frame,
  6,000 dtk, 4.991.926 byte (4,8 MB); render 17 mnt 8 dtk (v2: 19 mnt
  6 dtk — sedikit lebih cepat meski tekstur wajah bertambah). Frame hasil
  render di-decode dan dilihat langsung (0,75 / 1,13 / 1,33 / 1,8 /
  2,5 dtk) — **identik dengan snapshot**: mulut bicara, kedip di tengah
  shout, shout mata terbuka, grin, Army menghadap kamera.
- **Yang tidak terbukti lewat snapshot:** kedip Army per anggota (jendela
  0,12 dtk, ~1 anggota berkedip pada satu waktu — tidak tertangkap di
  still; mekanismenya sama dengan kedip Fatih yang terbukti, fase dari `ph`
  per anggota). Dicatat sebagai terimplementasi + terbukti lewat jalur kode,
  bukan snapshot langsung.

### 11.6 Pola reuse untuk film berikutnya

- **Timeline per shot:** `exprAt(T, [[t, expr], ...])` di `update` —
  ganti di kata VO / punch, bukan di tengah kata. Tokoh utama ≥ 2
  pergantian per shot kalau shot-nya ≥ 2 dtk (fokus → aksi → lepas).
- **Pasangan ekspresi yang terbukti:** `determined → shout → grin`
  (fokus → teriak → menang); `think → worried → determined` (ragu →
  cemas → putuskan); `smile → shock` (kejutan);
  `calm → grin` (bayi/anak: tenang → senang).
- **Kedip:** `blinkOn(t, seed)` + `blinkEyesFor(face)` lewat override
  `setPackExpr(face, { eyes })` — seed beda per avatar (pakai `ph`
  untuk kerumunan). Jangan pakai seed sama untuk semua — kedip serentak
  terlihat aneh.
- **Mulut bicara:** `talkMouthAt(t, face)` saat kata diucapkan; mata
  tetap dari ekspresi. Untuk film ber-VO, ganti `tl` dengan waktu kata
  dari transkrip.
- **Kerumunan:** `exprs` array per baris (depan intens → belakang
  tenang) + `yaw: 0` bila kamera di depan kerumunan. Cek selalu: apakah
  kamera melihat WAJAH atau punggung — default `yaw = Math.PI` itu
  membelakangi kamera.
- **Ekspresi yang masih belum dipakai demo** (siap untuk film berikutnya):
  `worried`, `shock`, `smug`, `think`, `sad`, `cry`, `angry`, `oh`,
  `scream`, `scared`, `cute`, `wink`, `cool`, `dizzy`, `fang` + decal
  `Blush` / `TearDrop` / `Angry` / `Bruise` (belum ada pemakaian decal
  sama sekali di demo).

## 12. Fase 4 — belajar bentuk/material (8 Des 2026)

**Tujuan fase:** bentuk PADAT sudah, GAS lumayan (asap Fase 2) — sekarang belajar
bentuk CAIR, KENTAL, KENYAL, GEMOY, semuanya sebagai **preset** (bukan
modul sekali pakai): nilai default langsung pakai + parameter bisa diubah
+ bisa di-skala. Demo: `demo-v4.mp4` (forms, 8 dtk) + `demo-v5.mp4`
(ekspresi, 6 dtk). Keduanya masuk showreel `index.html` (total 20 dtk:
demo 0–6, forms 6–14, expressions 14–20).

### 12.1 Empat bentuk baru — sifat + cara dibuat

| Bentuk | Sifat material | Perilaku gerak | Cara dibuat (Three.js) |
|---|---|---|---|
| **CAIR** (air) | transparan (opacity 0,93), kilap rendah (roughness 0,12), biru #2a86c8 | mengalir terus, riak menyebar, tetesan jatuh, percikan | genangan cakram + tekstur riak (canvas, normalScale dari `ripple`) yang digeser oleh `flowSpeed`; aliran silinder + N tetesan jatuh (meregang saat jatuh) + cincin riak yang membesar & memudar per tetesan. Material air SENDIRI (bukan `water()` engine — normalScale-nya terkunci 0,35). |
| **KENTAL** (pasta/sambal) | buram (opacity 1,0), SANGAT mengkilap (roughness 0,08), merah sambal #c0392b | mengalir PELAN (flowSpeed 0,25), menahan bentuk, bisa ditarik/melar, menetes pelan | genangan elips pipih (menahan bentuk, "bernapas" pelan) + tetesan yang tumbuh/meregang (fase 1), lepas & jatuh PELAN (fase 2), mendarat & menyatu (fase 3); benang lengket silinder yang menipis lalu putus saat tetesan lepas; cincin "plop" pelan saat mendarat. Siklus 2,5/dripRate dtk. |
| **KENYAL** (jelly) | tembus pandang (opacity 0,85), kilap sedang (roughness 0,25), pink #e86a9e | elastis, membal, squash-and-stretch: jatuh → memantul → bergoyang → kembali ke bentuk | kubah (bola diskala [1,0,8,1]) + highlight putih basah; loop pantul 2 dtk (jatuh 0–0,25, pantul 1 ke 55% tinggi, pantul 2 ke 22%, tenang 0,7–1,0); denyut squash yang meluruh di tiap benturan + goyangan sekunder setelah benturan pertama + regangan antisipasi saat jatuh. Badan mengikuti squash supaya alas tetap di lantai. |
| **GEMOY** (mochi/plush) | matte/empuk (roughness 0,9), buram, pink muda #ffe3ec | bulat menggemaskan, permukaan lembut, sedikit squishy saat bergerak | bola yang sedikit dipipihkan + kaki/tangan kecil + jambul + wajah geometris (mata bola hitam, senyum busur torus, pipi merah); lompatan lembut 2 dtk + squish saat mendarat + goyangan waddle. Wajah dihitung dari permukaan bola (faceZ = R×0,96) supaya menempel. |

Bedakan CAIR vs KENTAL: cair cepat + transparan + riak; kental lambat
(flowSpeed 0,25 vs 1,0) + lebih tebal (thickness 0,6) + lebih glossy
(roughness 0,08 vs 0,12) + menahan bentuk + benang lengket.

### 12.2 Preset — struktur & cara pakai

Preset di `forms/presets.js` (`FORM_PRESETS` — satu objek
flat per bentuk, nilai default sudah bagus), builder per bentuk di
`forms/liquid.js`, `forms/viscous.js`, `forms/jelly.js`, `forms/gemoy.js`,
pabrik di `forms/index.js` (`buildForm(name, overrides, opts)`).

```js
import { buildForm, withPreset, scaledPreset } from "../forms/index.js";
// Default langsung pakai:
const air = buildForm("liquid");
// Modifikasi (parameter terbuka, bukan nilai mati):
const sambalPedas = buildForm("viscous", { color: 0x8b0000, flowSpeed: 0.15, dripRate: 0.7 });
// Skala (tetesan kecil vs genangan besar, jelly kecil vs besar):
const jellyBesar = buildForm("jelly", scaledPreset("jelly", 2));
```

Parameter utama per bentuk (semua di preset, semua bisa diubah):
- **liquid:** `color`, `opacity`, `roughness`, `flowSpeed`, `ripple`,
  `poolRadius`, `poolY`, `streamTop`, `streamWidth`, `dropletCount`,
  `dropletSize`, `splash`, `scale`.
- **viscous:** `color`, `opacity`, `roughness`, `flowSpeed`, `thickness`,
  `stretch`, `dripRate`, `poolRadius`, `poolY`, `dripTop`, `scale`.
- **jelly:** `color`, `opacity`, `roughness`, `bounce`, `wobble`, `squash`,
  `dropHeight`, `radius`, `scale`.
- **gemoy:** `color`, `roughness`, `opacity`, `squish`, `hop`, `waddle`,
  `size`, `cheek`, `scale`.

Semua builder mengembalikan `{ group, update(t) }` — deterministik, murni
fungsi `t` (pola engine Fase 1–3). Demo-v4 memakai preset ini (bukan kode
sekali pakai): `films/forms.js` memanggil `buildForm(name)` dengan
default untuk tiap shot.

### 12.3 Demo-v4 — verifikasi

- **File:** `out/demo-v4.mp4` (8 dtk, 1080×1920, 30 fps). 4 shot × 2 dtk,
  label di ATAS (top 150px, sub 290px) supaya tidak menutupi bentuk di
  tengah frame. Kamera close-up + sedikit push-in.
- **Snapshot** (sebelum render, global 7/9/11/13): keempat bentuk BERBEDA
  dan terbaca — CAIR = aliran biru + genangan beriak + tetesan + cincin
  riak; KENTAL = genangan merah sambal mengkilap + tetesan merah memanjang;
  KENYAL = kubah jelly pink yang pipih di benturan (di gerakan dia
  memantul kembali); GEMOY = mochi pink, wajah (mata/senyum/pipi) jelas.
- **Tes render 1 dtk** (segmen CAIR, `--start 0 --end 1`): frame-nya
  menunjukkan aliran air dengan benar — TAPI tes ini ambigu (CAIR tampil
  baik di waktu lokal maupun global). Bukti sebenarnya datang dari render
  penuh: `render -c` memakai waktu **LOKAL** (lihat §12.4) — render penuh
  pertama (dengan `START` hardcode) menampilkan CAIR di keempat shot
  (salah), dan render ulang setelah perbaikan deteksi mode menampilkan
  keempat bentuk dengan benar.
- **Frame render penuh:** dicek dari MP4 (tiap shot menunjukkan bentuk
  yang benar — lihat laporan Fase 4).

### 12.4 Pelajaran: basis waktu hf-seek TIDAK konsisten (koreksi)

**Temuan awal (salah):** snapshot forms di global 7/9/11/13 semua
menunjukkan GEMOY (shot terakhir) — disimpulkan hf-seek memakai waktu
GLOBAL root. Perbaikan pertama (kurangi `START` hardcode di `renderAt`)
membuat snapshot benar, TAPI render penuh `render -c` malah rusak:
demo-v4 menampilkan CAIR di keempat shot, demo-v5 menampilkan satu
ekspresi yang sama (surpriseMild) di ketiga shot. Label DOM berubah
dengan benar (klip DOM memakai waktu lokal), tapi 3D-nya salah.

**Kebenaran (terbukti):** basis waktu BERBEDA antar perintah CLI:
- `snapshot --at` dan `render` (root, tanpa `-c`) memakai waktu
  **GLOBAL** root. Bukti: snapshot global 7/9/11/13 (dengan START=6)
  menunjukkan 4 bentuk berbeda; render root `--start 8 --end 9`
  menunjukkan KENTAL (merah) — global 8–9 = lokal 2–3.
- `render -c <komposisi>` memakai waktu **LOKAL** komposisi (0..END).
  Bukti: render penuh `-c forms.html` (dengan START=6) menampilkan
  CAIR di semua shot (T = lokal − 6 = −6..2, selalu shot pertama);
  render penuh `-c expressions.html` menampilkan surpriseMild di semua
  shot (T = −14..−8, selalu ekspresi pertama). Tes 1 dtk (`--start 0
  --end 1`) TIDAK membedakan keduanya (CAIR benar di kedua basis).

**Perbaikan (deteksi mode):** tiap komposisi mendeteksi basis waktu dari
seek pertama yang sampai setelah build (`timeMode`, sticky):
seek pertama `t >= START` → global (kurangi START); `t < START` → lokal
(pakai `t` apa adanya). Render penuh `-c` mulai dari t=0 → lokal (benar);
snapshot global mulai dari t>=START → global (benar). **Terbukti:**
render segmen `-c forms.html --start 2 --end 3` setelah perbaikan
menunjukkan KENTAL (merah) — mode lokal bekerja. Render ulang demo-v4
dan demo-v5 setelah perbaikan menampilkan semua shot dengan benar.
`START` **hardcode** (forms `START = 6`, expressions `START = 14`,
textures `START = 20`) karena pencarian mount TIDAK jalan:
`canvas.closest("[data-composition-src]")` mengembalikan null baik saat
load modul maupun di dalam `renderAt` — CLI me-render tiap komposisi
terisolasi (canvas tidak pernah di dalam div mount saat renderAt).
Versi `mountStart()` yang malas (lazy) kembali ke semua-gemoy
(contact sheet byte-identik dengan run yang rusak).

**⚠️ Kalau urutan showreel di `index.html` berubah, `START` hardcode di
tiap komposisi HARUS diperbarui mengikuti `data-start` barunya.**
Tercatat juga sebagai komentar di tiap file komposisi.
**BATAS deteksi mode:** jangan render segmen yang mulai di lokal >= START
(mis. `-c forms --start 7`) — akan salah terdeteksi sebagai global.
Render penuh (mulai 0) dan snapshot (t>=START) selalu benar.

### 12.5 Yang masih mentok / jujur (bentuk)

- Ini **bukan simulasi fisika** — cair bukan CFD, kental bukan viskositas
  nyata, kenyal bukan pegas, gemoy bukan soft-body. Semuanya siklus
  skrip yang dibuat terlihat seperti sifatnya (stylized/kartun). Untuk
  video Shorts ini cukup; untuk simulasi nyata perlu solver fluida.
- Cair: tekstur riak-nya prosedural (canvas), bukan gelombang nyata;
  tetesan jatuh dalam pola tetap (seeded), bukan percikan acak.
- Kental: siklus tetesan-nya tetap (2,5/dripRate dtk) — tidak ada
  interaksi dengan permukaan lain.
- Kenyal: pantulan-nya kurva tetap, bukan respons terhadap benturan
  yang berbeda-beda.
- Gemoy: wajah-nya geometris (bukan faces-pack) — sengaja, supaya
  bentuk-nya yang bicara.

## 13. Fase 4 — belajar bentuk ekspresi (8 Des 2026)

Melengkapi Fase 3 (faces-pack 47 ekspresi bernama + blink + mulut bicara).
Yang baru: **17 preset gradasi/campuran** + **transisi halus (tidak kaku)**
+ semuanya sebagai preset (default langsung pakai + parameter bisa diubah
+ bisa di-skala level 1–5). Demo: `demo-v5.mp4` (6 dtk).

### 13.1 17 preset ekspresi baru

File: `expressions/presets.js` (`EXPR_PRESETS`), mesin
transisi di `expressions/transitions.js` (`smoothExpr` +
`MICRO`), re-export di `expressions/index.js`.

| Preset | Keluarga / level | Bagian (mata / mulut / decal) | Pose (hp/hy/lean) |
|---|---|---|---|
| `smileThin` | senyum / 1 | Normal3 (gelap) / happyclosed | — |
| `smileSoft` | senyum / 2 | Happy2 (gelap) / Happy2 (gelap) | — |
| `smileOpen` | senyum / 3 | Happy2 / HappyOpened2 (gelap) + Blush | hp 0,05, lean −0,05 |
| `smileWide` | senyum / 5 | Excited / HappyOpened2 + Blush | hp 0,05, lean −0,05 |
| `surpriseMild` | kaget / 1 | wondering / o | hp 0,05 |
| `surpriseMed` | kaget / 2 | wondering / Oooh2 (gelap) | hp 0,05, lean −0,05 |
| `shockMed` | kaget / 3 | Scared / Oooh2 | hp −0,08, lean −0,08, arms shocked |
| `shockBig` | kaget / 4 | devestoahh / Oooh2 + Blush | hp −0,1, lean −0,1, arms shocked |
| `sadHold` | sedih / 1 | worried_sad / sadclosed + TearDrop | lean −0,05 |
| `annoyed` | marah / 1 | AngrySquint / SadHalf | hp −0,05 |
| `rage` | marah / 5 | AngryEyesBEST / yellteeth + Angry | hp −0,1, lean 0,08, arms handsHips |
| `confused` | — | confused / confusedmouth | hy 0,18 (kepala miring) |
| `curious` | — | wonderingraised / o | lean 0,12 (condong ke depan) |
| `proud` | — | happyeyebrow / smirk | hp −0,12 (dagu naik), lean −0,1, arms hips |
| `thinking` | — | thinking / neutral | arms think |
| `relieved` | — | relived / HappyHalf | lean −0,08 |
| `suspicious` | — | sideeye_browroght / smirk | hy −0,15 |

**Keluarga level 1–5** (`EXPR_LEVELS`, pakai `exprAtLevel(family, level)`):
- `smile`: [smileThin, smileSoft, smileOpen, smileWide, grin]
- `surprise`: [surpriseMild, surpriseMed, shockMed, shockBig, scream]
- `sad`: [sadHold, sad, tear, cry, cry] (tangis mentok di "cry" — level 4 = 5)
- `angry`: [annoyed, frown, angry, mad, rage]

Preset baru resolve ke wajah dasar `"neutral"` + override **ketiga** slot
(mata/mulut/decal) lewat `setPackExpr("neutral", overrides)` — jadi
`pack.json` Fase 3 TIDAK diubah.

### 13.2 Cara pakai preset ekspresi

```js
import { exprPreset, exprAtLevel, resolveExpr } from "../expressions/index.js";
import { smoothExpr } from "../expressions/transitions.js";
// Satu ekspresi (default langsung pakai):
const p = exprPreset("confused");           // { label, eyes, mouth, decal, hp, hy, lean, arms }
// Skala intensitas (kaget level 1–5):
const kaget3 = exprAtLevel("surprise", 3);  // = shockMed
// Transisi halus antar ekspresi (lihat §13.3):
const s = smoothExpr(T, [[0, "confused"], [0.7, "curious"], [1.3, "smileWide"]],
  [[0.35, "glance", 0.3], [1.5, "cheek", 0.3]]);
```

Parameter preset ekspresi (bisa diubah): `level` (intensitas 1–5),
`transDur` (kecepatan transisi, default 0,35 dtk), `hold` (durasi tahan),
plus `hp`/`hy`/`lean` (pose) per preset.

### 13.3 Apa yang membuat transisi tidak kaku

`smoothExpr(T, seq, micros)` — tiga lapis, bukan cuma ganti gambar:

1. **Kedip menutupi pergantian (blink mask).** Paruh pertama transisi
   (0,35 dtk) menampilkan ekspresi LAMA dengan mata = `eyes-ClosedEyes.png`
   (mata tertutup), paruh kedua menampilkan ekspresi BARU. Mata penonton
   tidak melihat "lompatan" gambar — yang terlihat hanya kedipan alami.
   **Terbukti di snapshot:** frame di tengah transisi bingung→penasaran
   menunjukkan mata TERTUTUP (dua garis lengkung) + mulut bingung yang lama.
2. **Kepala/badan bergerak halus.** `hp` (pitch kepala), `hy` (yaw/
   miring kepala), `lean` (condong badan) di-lerp dengan `easeInOut`
   sepanjang transisi — bukan lompat. Contoh: bingung (hy 0,18, kepala
   miring) → penasaran (lean 0,12, condong ke depan) → senang.
3. **Micro-expression.** Event `[waktu, jenis, durasi]` yang menimpa mata
   (dan hy untuk melirik) di atas keadaan saat ini: `blink` (kedip),
   `browRaise` (alis naik sesaat), `glance` (mata melirik), `cheek`
   (pipi naik saat senyum), `wink` (kedip sebelah).
4. **Gerak sekunder.** Pose lengan mengikuti petunjuk preset (`arms`:
   `idle`/`shocked`/`handsHips`/`think`) + kepala miring/condong dari
   `hp`/`hy`/`lean` — ekspresi tidak cuma di wajah.

Demo-v5 menunjukkan ketiganya: Shot 1 gradasi kaget 1→5 (surpriseMild →
surpriseMed → shockMed → shockBig), Shot 2 bingung → paham → senang
(confused → curious → smileWide, contoh transisi halus yang diminta),
Shot 3 kesal → meledak → lega (annoyed → rage → relieved).

### 13.4 Temuan: bagian wajah PUTIH di faces-pack (penting, bukan bug kode)

Beberapa bagian faces-pack adalah **bentuk PUTIH** (RGB rata-rata ~255) yang
terlihat seperti titik/blob putih di kulit cokelat — BUKAN bug di kode baru,
melainkan keanehan seni sumber (Fase 3 tidak ketahuan karena wajah demo v3
yang memakai bagian ini jauh/kecil).

**Bagian PUTIH (hindari):** `eyes-Normal.png`, `eyes-Happy.png`,
`mouth-Normal.png`, `mouth-Happy.png`, `mouth-HappyOpened.png`,
`mouth-Oooh.png`. Bukti: snapshot ekspresi shot 1 awal menunjukkan dua
titik putih kecil (mata) + "o" putih (mulut) — padahal ekspresi yang
diminta "oh" (kaget).

**Pengganti GELAP (bentuk sama, warna gelap — terverifikasi PIL):**
`eyes-Normal` → `eyes-Normal3.png`; `eyes-Happy` → `eyes-Happy2.png`;
`mouth-Happy` → `mouth-Happy2.png`; `mouth-HappyOpened` →
`mouth-HappyOpened2.png`; `mouth-Oooh` → `mouth-Oooh2.png`. Semua preset
baru + keluarga level + `MICRO.cheek` sudah memakai varian gelap; tidak
ada lagi bagian putih yang dirujuk (`grep` = 0). Wajah dasar `"neutral"`
(eyes-Normal + mouth-Normal, keduanya putih) adalah wajah istirahat
avatar — preset baru meng-override ketiga slot jadi tidak terlihat, tapi
shot apa pun yang jatuh kembali ke `"neutral"` polos akan menampilkan
titik putih. Perhatikan ini kalau memakai wajah dasar langsung.

### 13.5 Demo-v5 — verifikasi

- **File:** `out/demo-v5.mp4` (6 dtk, 1080×1920, 30 fps). 3 shot × 2 dtk,
  close-up Fatih (kamera p [[0,4,6,7,5],[0,4,6,6,8]], fov [36,33]).
- **Snapshot** (global 15/17/19): Shot 1 (surpriseMed) = mata oval gelap +
  alis terangkat + mulut "o" gelap — kaget yang benar; Shot 2 (curious) =
  alis terangkat + mata lebar gelap + mulut "o" merah; Shot 3 (rage) =
  mata marah + mulut teriak besar + decal Angry merah di dahi, lengan
  terangkat. Semua GELAP dan terbaca.
- **Blink mask terbukti** (global 16,85, tengah transisi): mata TERTUTUP +
  mulut lama. **smileWide terbukti** (global 17,5): mata menyipit ^^ +
  pipi merah (blush) + mulut senyum lebar gelap.
- **Frame render penuh:** dicek dari MP4 (tiap shot menunjukkan ekspresi
  yang benar — lihat laporan Fase 4).

### 13.6 Yang masih mentok / jujur (ekspresi)

- Transisi masih **ganti gambar wajah** (face-swap) yang disembunyikan
  kedipan — bukan morphing fitur yang sesungguhnya. Kedip menutupi
  lompatan dengan baik, tapi kalau transisi-nya lambat (>0,5 dtk) mata
  yang tertutup terlalu lama bisa terasa aneh.
- Micro-expression adalah event skrip (dijadwalkan manual di timeline),
  bukan otomatis (mis. kedip acak / alis naik saat VO menekankan kata).
  Untuk film ber-VO, micro-event perlu dipetakan dari kata/transkrip.
- Gerak sekunder terbatas ke `hp`/`hy`/`lean` + pose lengan (hint) —
  belum ada animasi bahu/gerakan badan yang sesungguhnya.
- Ekspresi baru 17 — masih jauh dari "kaya" sepenuhnya; yang belum ada:
  malu (blush saja, tanpa menunduk), takut murni, jijik, bangga yang
  lebih, sedih yang lebih dalam, ekspresi campuran (mis. senyum sambil
  sedih). Keluarga level baru mudah ditambah (ikuti pola `EXPR_LEVELS`).

## 14. Fase 4 — belajar tekstur (8 Des 2026)

Sistem material sudah ada di engine (`plastic`, `metal`, `glow`, `TEX`,
`textured`, `water`, `setWaterTime`). Yang baru di fase ini adalah
**PRESET-nya**: memetakan nama-nama tekstur (halus, kasar, licin, licin
mengkilap, matte/doff, glossy, berpori, berbutir, berserat, berbulu,
basah, dll.) ke material + parameter yang sudah ada. Bukan sistem
tekstur baru, bukan duplikat. Peta lengkap: `ASSET_MAP.md`
§2.3 + §2.9.

### 14.1 Riset taksonomi — tekstur itu apa saja (PBR)

Riset (sumber: panduan PBR — metallic/roughness workflow, standar
Unreal/Unity/Blender/glTF): sebuah material PBR dijelaskan oleh peta-peta
(map), bukan satu gambar. Yang menentukan "rasa" permukaan ada dua sumbu:

**(1) FINISH — kekasaran/kilap (roughness + metalness).**
Roughness (0–1): 0 = cermin (pantulan tajam, glossy), 1 = matte (cahaya
menyebar, doff). Glossiness = kebalikan roughness. Metalness (0–1):
0 = non-logam (plastik, kayu, kain — pantulan netral), 1 = logam
(pantulan berwarna). Kebanyakan permukaan adalah 0 ATAU 1, bukan
di antaranya. **Roughness-lah yang paling menentukan apakah permukaan
terasa halus/kasar/licin — bukan warnanya.**

**(2) POLA — tekstur permukaan (map).** Base color/albedo (warna + pola),
normal map (detail halus: pori, goresan, serat — tanpa menambah geometri),
height/displacement (kedalaman nyata), AO (bayangan kontak di celah),
opacity (transparan), emissive (memancarkan cahaya sendiri).

> **Koreksi (rescue 10 Des 2026):** klaim "Roughness-lah yang paling
> menentukan apakah permukaan terasa halus/kasar/licin" di atas DICABUT —
> roughness hanya mengatur KILAP (finish); yang membuat permukaan terbaca
> KASAR adalah RELIEF (naik-turun). Sumbu (2) yang benar = TEKSTUR
> (relief via height field → normal/displacement/roughness map, lihat
> §15 + `textures/TEKSTUR.md`). Semua pola kini memakai
> `reliefMaterial`, bukan `textured()` warna-saja.

Taksonomi yang dipakai:
halus, kasar, licin, licin mengkilap, matte/doff, glossy, berpori,
berbutir, berserat, berbulu, basah, kering, lengket, berpasir.
Yang jadi preset (§14.2): 17. Yang jadi varian (bukan preset terpisah —
pakai preset + override): kering (= matte/plester), lengket (= glossy
tint hangat), berpasir (= berbutir tint pasir), bata (= berpori tint
bata), rumput (= berbulu tint putih/hijau).

### 14.2 Fondasi material di engine

| Builder engine | Nilai | Fungsi |
|---|---|---|
| `plastic(color, rough=0.5)` | metalness 0 | Plastik halus (dasar finish) |
| `metal(color, rough=0.32)` | metalness 0.85 | Logam |
| `glow(color, intensity=2)` | emissive | Memancarkan cahaya |
| `TEX` (10 tekstur prosedural kanvas) | — | `cobble`, `stone`, `planks`, `tiles`, `carpet`, `grass`, `sand`, `roof`, `plaster`, `ripple` |
| `textured(nama, rep, tint="#ffffff", rough=0.85)` | map + roughness | Material bertekstur |
| `water(color="#2a86c8", rep=8)` | roughness 0.12, transparan 0.93, normal map riak | Air (normalScale 0.35, digerakkan `setWaterTime`) |
| `setWaterTime(t)` | — | Menggerakkan offset normal map air |

### 14.3 17 preset tekstur baru

File: `textures/presets.js` (`TEXTURE_PRESETS`), re-export di
`textures/index.js`. Demo: `demo-v6.mp4`.

| Preset | Jenis | Material engine | Parameter kunci |
|---|---|---|---|
| `halus` | finish | `plastic`, roughness 0.5 | `roughness` |
| `matte` | finish | `plastic`, roughness 0.95 | `roughness` |
| `glossy` | finish | `plastic`, roughness 0.1 | `roughness` |
| `licin` | finish | `plastic`, roughness 0.25 | `roughness` |
| `licinMengkilap` | finish | `metal`, roughness 0.12 | `roughness` |
| `logam` | finish | `metal`, roughness 0.32 | `roughness` |
| `kasar` | pattern | `textured("cobble")`, 0.85 | `rep, tint, roughness` |
| `berpori` | pattern | `textured("stone")`, 0.85 | `rep, tint, roughness` |
| `berbutir` | pattern | `textured("sand")`, 0.85 | `rep, tint, roughness` |
| `berserat` | pattern | `textured("planks")`, 0.85 | `rep, tint, roughness` |
| `berbulu` | pattern | `textured("grass")`, 0.9 | `rep, tint, roughness` |
| `genteng` | pattern | `textured("roof")`, 0.85 | `rep, tint, roughness` |
| `plester` | pattern | `textured("plaster")`, 0.9 | `rep, tint, roughness` |
| `ubin` | pattern | `textured("tiles")`, 0.7 | `rep, tint, roughness` |
| `karpet` | pattern | `textured("carpet")`, 0.95 | `rep, tint, roughness` |
| `basah` | special | `water()`, 0.12 | `color, rep` (+ `setWaterTime(t)`) |
| `bercahaya` | special | `glow()`, intensity 2 | `intensity` |

### 14.4 Cara pakai preset tekstur

```js
import { textureMaterial, setWaterTime } from "./textures/index.js";
const glossy = textureMaterial("glossy"); // default, warna demo #d9a06a
const kasarRapat = textureMaterial("kasar", null, { rep: [4, 4] });
const air = textureMaterial("basah"); // biru #2a86c8
const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), glossy);
// di update(T): setWaterTime(T); // hanya bila ada "basah"
```

Untuk finish, semua bola memakai warna dasar SAMA (`#d9a06a`) supaya yang
berbeda hanya kilapnya (highlight) — bukan warnanya. Untuk pola, warna
dasar diabaikan (map yang bicara) kecuali `tint`. Untuk `basah`, warna air
dari `params.color`.

### 14.5 Demo-v6 — verifikasi

- **File:** `out/demo-v6.mp4` (9 dtk, 1080×1920, 30 fps). 3 shot × 3 dtk,
  4 bola per shot (grid 2×2, objek SAMA — bola radius sama — supaya yang
  berubah hanya materialnya):
  Shot 1 FINISH: matte → halus → glossy → licin mengkilap (makin ke kanan
  makin mengkilap); Shot 2 POLA: kasar → berbutir → berserat → berbulu;
  Shot 3 KHUSUS: basah → bercahaya → berpori → ubin.
- **Snapshot** (sebelum render, global 21.5/24.5/27.5): ketiga shot
  menunjukkan bola-bola yang BERBEDA — finish (highlight makin tajam ke
  kanan), pola (batu bulat / butir pasir / serat kayu / rumput), khusus
  (air biru transparan / bola bercahaya / bata / ubin). Label per bola
  (12) di bawah tiap bola, judul shot di atas.
- **Frame render penuh:** dicek dari MP4 (tiap shot menunjukkan tekstur
  yang benar — lihat laporan Fase 4).

### 14.6 Yang masih mentok / jujur (tekstur)

- ~~Pola saat ini hanya map warna (albedo) — detail halus (pori/goresan/
  serat) via normal map belum ada.~~ **SELESAI (rescue 10 Des 2026):**
  semua pola kini punya relief nyata (normal + displacement + roughness
  map via `textures/relief.js`, demo `demo-v6b.mp4`). Yang belum: relief
  untuk preset special `basah`/`bercahaya`. `ripple` bukan lagi
  satu-satunya normal map.
- `water()` adalah material air (permukaan), bukan simulasi fluida —
  riaknya normal map yang digeser, bukan gelombang nyata.
- Varian (kering/lengket/berpasir/bata/rumput) belum jadi preset sendiri
  — sengaja, supaya daftar preset tetap ringkas; naikkan jadi preset
  kalau dipakai berulang kali.

---

## 15. Rescue 10 Des 2026 — pekerjaan 8 Des masuk repo

Pekerjaan HyperMotion 8 Des 2026 hidup hanya di salinan kerja
`~/workspace/projects/robmotion/hyperframes/` (tidak pernah masuk git)
— berisiko hilang seperti folder `projects/hypermotion/` yang hilang
saat cleanup disk 10 Des. Atas persetujuan Dayat (10 Des 2026 12:08
WIB, "review per file lalu commit ke repo"), Raka (Lab 3D) me-review
tiap file, menolak yang rusak/usang, lalu mem-port yang asli ke repo
ini. Salinan kerja TIDAK dihapus (jadi redundan) dan
`robmotion-original/` TIDAK disentuh (klasik).

### 15.1 Yang diselamatkan (baru di repo)

| File | Isi | Bukti jalan |
|---|---|---|
| `expressions/map.js` | Peta ekspresi universal — 30 ekspresi, level 1–5, dalam parameter wajah universal (bukan nama PNG) | `out/demo-exprmap.mp4` |
| `expressions/renderers.js` | Kepala kartun + kepala hewan (kucing) dari satu peta yang sama, tanpa PNG faces-pack | `out/demo-exprmap.mp4` |
| `expressions/EXPRESSION_MAP.md` | Dokumentasi lengkap peta (skema parameter, pemetaan kanal, 30 ekspresi) | — |
| `forms/dent.js` | Lekukan lokal (dicubit/ditekan) — depresi Gaussian, deterministik | `out/demo-v8.mp4` (KENYAL + GEMOY v3) |
| `textures/relief.js` | Relief nyata: height field → normal + displacement + roughness map | `out/demo-v6b.mp4` |
| `textures/TEKSTUR.md` | Panduan tekstur (patokan bikin aset) — ditulis setelah koreksi Dayat demo-v6 | — |
| `films/exprmap.js` + `compositions/exprmap.html` | Film bukti 6 dtk: 3 ekspresi yang sama di kepala kartun lalu kepala hewan | `out/demo-exprmap.mp4` |

### 15.2 File bersama yang ternyata LEBIH BARU di salinan kerja (koreksi Dayat 8 Des, belum pernah di-commit)

Repo masih berisi versi LAMA; salinan kerja berisi versi yang sudah
dikoreksi Dayat. Yang di-port (menimpa repo):

- **CAIR v2/v3** (`forms/liquid.js`): air BENING Fresnel (Schlick F0
  0,25 ^3), kolom bergelombang + inti terang tipis, genangan LENSA,
  mahkota percikan + jet Worthington + tetesan MIKRO. v1 (opacity 0,93,
  10 bola pekat) DITOLAK Dayat ("bola-bola apaan").
- **KENTAL v3** (`forms/viscous.js`): genangan menggembung (meniskus),
  gundukan "plop", benang lebih tebal + jendela lebih panjang.
- **KENYAL v3** (`forms/jelly.js`): dicubit + ditekan (dent) +
  membal; highlight "basah" v2 (lingkaran pink seperti stiker) DIHAPUS.
- **GEMOY v3** (`forms/gemoy.js`): dibangun ulang jadi karakter chibi
  cewek gemoy (kepala besar + sanggul dua + pipi tembem + gaun); v2
  hanya bola polos berwajah.
- **Preset v3** (`forms/presets.js`): parameter baru
  (`poolDome`, `crownSpikes/Height/Radius`, `microDropCount/Size`,
  `pinchDepth`, `pressDepth`, `hairColor`, `dressColor`, …).
- **Tekstur relief** (`textures/presets.js`): semua pola kini via
  `reliefMaterial` (bukan `textured()` warna-saja); klaim lama
  "Roughness-lah yang paling menentukan apakah permukaan terasa
  halus/kasar" DICABUT (lihat §14.1) — roughness = KILAP, relief =
  KEKASARAN.
- **Film tekstur** (`films/textures.js`): rotasi pelan 0,25 rad/dtk +
  cahaya raking supaya relief tertangkap cahaya.
- **Showreel 29→35 dtk** (`index.html`): slot exprmap 29–35.

### 15.3 Perbaikan deteksi waktu komposisi (bug Fase 4)

Seek `t=0` adalah priming framework dan TIDAK BOLEH memutuskan mode
waktu — kalau tidak, snapshot global salah terkunci "lokal" dan semua
frame jadi shot terakhir. Perbaikan: keputusan dari seek pertama
dengan `t > 0` (`compositions/expressions.html`, `forms.html`,
`exprmap.html`); `textures.html` lebih jauh lagi: deteksi per seek +
`built=true` SEBELUM `renderAt(START)`. **Catatan:** guard di
`exprmap.html` TIDAK ada di salinan kerja — ditambahkan saat rescue
(pola sama seperti `expressions.html`/`forms.html`), karena tanpa itu
snapshot global slot 29–35 akan membeku di shot terakhir.
Detail: `ASSET_MAP.md` §2.6.

### 15.4 Yang sengaja TIDAK di-rescue

- `demo-v7.mp4` (forms film v2) — versi yang DITOLAK Dayat; tidak
  disalin ke `out/`.
- `engine/hypermotion.js` — repo sudah benar (logika identik dengan
  `robmotion.js` salinan kerja, beda branding saja).
- `films/demo.js`, `films/expressions.js`, `compositions/demo.html`,
  `expressions/transitions.js`, `expressions/presets.js`,
  `forms/index.js` — beda branding saja / identik; repo sudah benar.

### 15.5 Adaptasi penamaan

`engine/robmotion.js` → `engine/hypermotion.js`;
`robmotion-*` → `hypermotion-*` (buildReady key);
`__robmotionError` → `__hypermotionError`;
`gaya RobMotion` → `gaya HyperMotion`. Nol sisa `robmotion`/`RobMotion`
di file yang di-port (grep).

### 15.6 Verifikasi (10 Des 2026, Raka)

- `node --check`: lolos untuk 12 file JS yang di-port.
- `npx hyperframes lint` (seluruh proyek): **0 error, 4 warning**
  (`timeline_track_too_dense` — expressions 4, exprmap 9, forms 5,
  textures 16 timed elements; pola yang sudah ada di semua komposisi).
- `npx hyperframes check --json` (penuh, ±48 menit): **`ok = true`,
  0 error, 26 warning + 2 info** — 19 `outside_safe_zone` (penempatan
  caption, pola lama), 1 `console_warning` (KHR_parallel_shader_compile
  tidak didukung SwiftShader — lingkungan), `film_silent`/`audio_none`
  (demo memang tanpa VO), `line_unread` ("MARAH" 0,73 dtk).
  Catatan: check jalan dengan `exprmap.html` SEBELUM guard t>0
  ditambahkan (guard masuk saat check sudah berjalan); guard
  diverifikasi terpisah lewat snapshot global (di bawah).
- Render ulang bukti (TMPDIR=/var/tmp — `/tmp` tmpfs 512 MB penuh;
  `chmod go-w /home/hatch` dulu karena HyperFrames menolak Chrome
  cache kalau home group-writable, sesuai runbook §4.10):
  - `out/demo-exprmap.mp4` — 1080×1920 @30fps, **6,0 dtk**,
    3.243.325 byte. Frame 1,5 dtk: kepala kartun KAGET; frame 4,5 dtk:
    kepala kucing KAGET — ekspresi sama, dua kepala, peta terbukti.
  - `out/demo-v6b.mp4` — 1080×1920 @30fps, **9,0 dtk**, 6.787.107
    byte. Frame 4,0 dtk (shot POLA): relief NYATA — bola kasar
    siluetnya bergelombang (batu bulat), berbutir/berserat/berbulu
    bertekstur, bukan pola warna datar.
  - `out/demo-v8.mp4` — 1080×1920 @30fps, **8,0 dtk**, 4.185.385
    byte. Frame 7,0 dtk: GEMOY v3 — karakter chibi (sanggul dua +
    pipi tembem + gaun), bukan bola mochi v2.
- Guard t>0 di `exprmap.html` (ditambah saat rescue, tidak ada di
  salinan kerja) dibuktikan lewat snapshot GLOBAL root showreel
  (`snapshot --at 30,34`): t=30 dtk (lokal 1 dtk) = kepala KARTUN
  tersenyum; t=34 dtk (lokal 5 dtk) = kepala KUCING tersenyum — dua
  shot yang benar, bukan shot terakhir yang membeku (cacat yang
  terjadi tanpa guard). Frame tersimpan di `/tmp/rescue-snap/`.

### 15.7 Lisensi (catatan)

Kerja yang di-rescue ini buatan lab sendiri (8 Des 2026), bukan kode
upstream — tidak ada isu lisensi baru dari rescue ini. Risiko turunan
tetap dicatat: upstream RobMotion (oneraid/robmotion) TIDAK punya
LICENSE — lihat §9.
