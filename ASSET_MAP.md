# Peta Aset HyperMotion (ASSET_MAP)

> **Untuk agent baru: baca file ini DULU sebelum membongkar kode.**
> File ini menjawab tiga pertanyaan: (1) **apa yang ada**, (2) **di mana
> file-nya**, (3) **bagaimana cara pakainya**. Kalau kamu mencari sesuatu
> dan tidak menemukannya di sini, berarti belum ada — jangan ditebak,
> cek `README.md` §7 (yang masih mentok) atau tanya.
>
> **Aturan update (wajib):** setiap aset baru (bentuk/ekspresi/tekstur/
> efek/film/demo) HARUS dicatat di file ini + di `README.md` pada saat
> yang sama. File ini adalah sumber kebenaran tunggal untuk inventaris.
> Terakhir diperbarui: 8 Des 2026 (Fase 4: forms + ekspresi + tekstur,
> + audit menyeluruh aset bawaan — §2.9/§2.10; + perbaikan peta Fase 4
> oleh Dimas: koreksi contoh `smoothExpr`, `shockBig`, level
> `smileWide`, dan pembersihan bahasa di §2.1–§2.3).
> **Rescue 10 Des 2026 (Raka, disetujui Dayat):** pekerjaan 8 Des yang
> hidup hanya di salinan kerja `projects/robmotion/hyperframes/` kini
> masuk repo — forms v2/v3 (CAIR Fresnel, KENTAL v3, KENYAL v3 + dent,
> GEMOY v3 chibi + dent), peta ekspresi universal + renderer kartun/hewan
> + film exprmap, relief tekstur nyata + `TEKSTUR.md`, perbaikan
> deteksi waktu komposisi (t>0 / per-seek). Lihat §2.1–§2.3, §2.6–§2.7
> dan `README.md` §15.

---

## 1. Peta cepat — "Saya mau…"

| Saya mau… | Pakai ini | File | Cara (1 baris) |
|---|---|---|---|
| Pakai bentuk CAIR / KENTAL / KENYAL / GEMOY | `buildForm(nama)` | `forms/index.js` | `buildForm("liquid")` → `{ group, update(t) }` |
| Ubah parameter bentuk (warna, kecepatan, kekentalan) | `withPreset` / override | `forms/presets.js` | `buildForm("viscous", { color: 0x8b0000, flowSpeed: 0.15 })` |
| Skala bentuk (kecil ↔ besar) | `scaledPreset` | `forms/presets.js` | `buildForm("jelly", scaledPreset("jelly", 2))` |
| Pakai ekspresi (senyum, kaget, marah, …) | `resolveExpr(nama)` | `expressions/presets.js` | `resolveExpr("confused")` → `{ face, overrides, hp, hy, lean, arms }` (siap tampil) |
| Skala intensitas ekspresi (level 1–5) | `exprLevel(keluarga, level)` | `expressions/presets.js` | `exprLevel("surprise", 3)` → ekspresi siap tampil (= `resolveExpr("shockMed")`); `exprAtLevel` sendiri hanya mengembalikan nama |
| Transisi ekspresi yang halus (tidak kaku) | `smoothExpr(T, seq, opts)` | `expressions/transitions.js` | `smoothExpr(T, [[0,"confused"],[0.7,"curious"]], { micro: [[0.35,"glance",0.3]] })` |
| Replikasi ekspresi ke format lain (kartun/hewan, bukan Lego) | `universalOf(nama)` / `universalAtLevel` / `smoothUniversal` | `expressions/map.js` + `expressions/EXPRESSION_MAP.md` | `universalOf("rage")` → parameter universal (mata/alis/mulut/kepala) — bukan nama PNG; bukti: `films/exprmap.js` + `out/demo-exprmap.mp4` |
| Kepala kartun / hewan dari peta yang sama | `buildCartoonHead()` / `buildAnimalHead()` | `expressions/renderers.js` | `buildCartoonHead().apply(universalOf("smileWide"))` → kepala tersenyum |
| Lekukan lokal pada bola (dicubit/ditekan) | `dentEnvelope` / `applyDents` | `forms/dent.js` | Dipakai KENYAL v3 + GEMOY v3 (dent pipi/perut) — depresi Gaussian, deterministik |
| Relief permukaan nyata (bukan pola warna) | `reliefMaterial(nama, opts)` / `reliefMaps` | `textures/relief.js` + `textures/TEKSTUR.md` | Height field → normal + displacement + roughness map; `textureSegments(nama)` = segmen bola ([96,64] pola kasar) |
| Pakai tekstur (halus, kasar, licin, …) | `textureMaterial(nama)` | `textures/presets.js` | `textureMaterial("glossy")` → `THREE.Material` |
| Ubah parameter tekstur (roughness, kilap, pola) | override params | `textures/presets.js` | `textureMaterial("kasar", null, { rep: [4, 4] })` |
| Pakai wajah dari faces-pack (mata/mulut/decal) | `packFaceMaterial` / `preloadFacePack` | `engine/hypermotion.js` + `assets/faces-pack/` | Lihat §2.2 (daftar + peringatan bagian putih) |
| Pakai efek (asap, glow, cahaya, debu, ledakan) | builder efek | `engine/hypermotion.js` | `buildSoftSmoke()`, `buildGlow()`, `buildLightShaft()`, `buildDustMotes()`, `buildBlast()` |
| Render demo (video MP4) | `render -c <komposisi>` | `compositions/*.html` | Lihat §2.6 (perintah render + aturan waktu) |
| Lihat semua demo yang sudah jadi | `out/demo-v*.mp4` | `out/` | `demo-v3.mp4` (Fase 3), `demo-v4.mp4` (forms), `demo-v5.mp4` (ekspresi), `demo-v6.mp4` (tekstur), `demo-v6b.mp4` (relief), `demo-v8.mp4` (forms v3), `demo-exprmap.mp4` (peta universal) |
| Cari tahu kenapa render/snapshot salah | §2.6 (aturan waktu) + `README.md` §12.4 | — | `render -c` = waktu LOKAL; `snapshot`/`render` root = waktu GLOBAL |

---

## 2. Inventaris lengkap (dengan status)

### 2.1 Forms — bentuk/material (Fase 4, revisi v2/v3 8 Des — rescue 10 Des) — STATUS: JADI

Preset di `forms/presets.js`; builder di `forms/*.js`;
pabrik di `forms/index.js` (`buildForm`). Demo: `demo-v4.mp4` (v1/v2),
`demo-v8.mp4` (v3 — bentuk yang sudah dikoreksi Dayat).

**Revisi 8 Des 2026 (koreksi Dayat, diselamatkan dari salinan kerja):**
- **CAIR v2/v3:** air BENING Fresnel (ShaderMaterial Schlick F0 0,25 ^3 —
  tembus dari atas, memantulkan langit menyamping), kolom bergelombang +
  inti terang tipis, genangan LENSA (bukan piringan), mahkota percikan +
  jet Worthington + tetesan MIKRO di dekat mahkota. v1 (opacity 0,93,
  silinder polos, 10 bola pekat) DITOLAK Dayat ("bola-bola apaan").
- **KENTAL v3:** genangan lebih kecil + menggembung (meniskus), gundukan
  "plop" saat tetes mendarat, benang lengket lebih tebal + jendela lebih
  panjang, tetes lebih rendah (tidak kelihatan putus).
- **KENYAL v3:** EMPAT cara kenyal dalam 1 shot 2 dtk — jatuh-membal,
  DICUBIT (dent sisi), DITEKAN (dent puncak + gepeng), goyang sisa.
  Dent via `forms/dent.js`. Highlight "basah" v2 (bola putih r 0,28,
  terbaca lingkaran pink seperti stiker) DIHAPUS.
- **GEMOY v3:** dibangun ulang jadi karakter chibi cewek gemoy (kepala
  BESAR + sanggul dua + pipi TEMBEM + tubuh bulat + gaun) — v2 hanya bola
  polos berwajah. Kenyal lewat karakter: dicubit di pipi, ditekan di
  perut (dent), hop + squash + goyang.

| Preset | Nama | Sifat kunci | Parameter kunci | File builder |
|---|---|---|---|---|
| `liquid` | CAIR (air) | bening Fresnel, mengalir, mahkota percikan, genangan lensa | `color, skyColor, opacity, roughness, flowSpeed, ripple, poolRadius, poolDome, poolY, streamTop, streamWidth, coreAlpha, crownSpikes, crownHeight, crownRadius, microDropCount, microDropSize, splash, scale` | `forms/liquid.js` |
| `viscous` | KENTAL (pasta/sambal) | mengalir pelan, glossy, lengket, menahan bentuk, gundukan plop | `color, opacity, roughness, flowSpeed, thickness, stretch, dripRate, dripTop, poolRadius, poolDome, moundRadius, threadWidth, threadFrom, threadTo, poolY, scale` | `forms/viscous.js` |
| `jelly` | KENYAL (jelly) | elastis, membal, dicubit, ditekan, squash-and-stretch | `color, opacity, roughness, bounce, wobble, squash, pinchDepth, pressDepth, dropHeight, radius, scale` | `forms/jelly.js` + `forms/dent.js` |
| `gemoy` | GEMOY (cewek gemoy) | karakter gemuk chibi, matte, kenyal lewat karakter | `color, hairColor, dressColor, opacity, roughness, squish, hop, waddle, pinchDepth, pressDepth, size, cheek, scale` | `forms/gemoy.js` + `forms/dent.js` |

**Lekukan lokal — `forms/dent.js`:** `dentEnvelope(t, t0, t1)` (naik–
tahan–kembali) + `applyDents(geo, base, dents)` (depresi Gaussian di
sekitar satu arah, depth dijepit supaya permukaan tidak terbalik).
Semua gerak murni fungsi `t` (deterministik, seek-based), seperti
builder bentuk lainnya. Geometri yang di-dent HARUS segar (`new`,
bukan `sphere()` cache engine — vertex-nya diubah tiap frame).

Cara pakai: `buildForm("liquid")` (default) atau
`buildForm("viscous", { color: 0x8b0000, flowSpeed: 0.15 })` (override).
Argumen ke-2 `buildForm` = override preset (boleh objek dari
`withPreset`/`scaledPreset`); argumen ke-3 = opsi builder, saat ini hanya
`{ pos: [x, y, z] }` (posisi awal, default `[0, 0, 0]`).
Skala: `buildForm("jelly", scaledPreset("jelly", 2))`. Semua builder
mengembalikan `{ group, update(t) }` (deterministik, murni fungsi `t`).

### 2.2 Ekspresi (Fase 3 + Fase 4) — STATUS: JADI

**Faces-pack (Fase 3)** — `assets/faces-pack/` (180 file PNG):
90 mata (`eyes-*.png`), 83 mulut (`mouth-*.png`) — katalog (`catalog.json`)
mencantumkan 84 mulut, tapi hanya 83 file yang ada di disk (satu entri
katalog tanpa file; bukan masalah — preset tidak memakai yang hilang itu),
7 decal (`decal-*.png`), 47 ekspresi bernama (`pack.json` → `faces`),
5 mood bicara (`catalog.json` → `talk`). Katalog: `catalog.json`.
**PERINGATAN:** 6 bagian adalah bentuk PUTIH (RGB ~255) dan terlihat
seperti titik putih di kulit cokelat — JANGAN dipakai:
`eyes-Normal.png`, `eyes-Happy.png`, `mouth-Normal.png`,
`mouth-Happy.png`, `mouth-HappyOpened.png`, `mouth-Oooh.png`.
Pakai varian gelap: `eyes-Normal3.png`, `eyes-Happy2.png`,
`mouth-Happy2.png`, `mouth-HappyOpened2.png`, `mouth-Oooh2.png`.
Wajah dasar `"neutral"` juga putih (mata Normal + mulut Normal) — preset
baru meng-override ketiga slot jadi aman, tapi jangan pakai `"neutral"`
polos sebagai wajah akhir.

**17 preset ekspresi baru (Fase 4)** — `expressions/presets.js`
(`EXPR_PRESETS`); mesin transisi di `expressions/transitions.js`
(`smoothExpr` + `MICRO`); re-export di `expressions/index.js`.
Demo: `demo-v5.mp4`.

| Preset | Keluarga / level | Bagian (mata / mulut / decal) | Pose (hp / hy / lean · lengan) |
|---|---|---|---|
| `smileThin` | senyum / 1 | Normal3 (gelap) / happyclosed | 0 / 0 / 0 · rest |
| `smileSoft` | senyum / 2 | Happy2 (gelap) / Happy2 (gelap) | 0 / 0 / 0 · rest |
| `smileOpen` | senyum / 3 | Happy2 / HappyOpened2 (gelap) + Blush | 0,05 / 0 / −0,05 · rest |
| `smileWide` | senyum / 4 | Excited / HappyOpened2 + Blush | 0,05 / 0 / −0,05 · rest |
| `surpriseMild` | kaget / 1 | wondering / o | 0,05 / 0 / 0 · rest |
| `surpriseMed` | kaget / 2 | wondering / Oooh2 (gelap) | 0,05 / 0 / −0,05 · rest |
| `shockMed` | kaget / 3 | Scared / Oooh2 | −0,08 / 0 / −0,08 · shocked |
| `shockBig` | kaget / 4 | devestoahh / Oooh2 (tanpa decal) | −0,1 / 0 / −0,1 · shocked |
| `sadHold` | sedih / 1 | worried_sad / sadclosed + TearDrop | 0,15 / 0 / 0,08 · rest |
| `annoyed` | marah / 1 | AngrySquint / SadHalf | 0 / 0,1 / 0,05 · rest |
| `rage` | marah / 5 | AngryEyesBEST / yellteeth + Angry | 0,1 / 0 / 0,15 · shocked |
| `confused` | — | confused / confusedmouth | 0,05 / 0,18 / 0 · rest |
| `curious` | — | wonderingraised / o | 0,1 / 0,12 / 0,12 · rest |
| `proud` | — | happyeyebrow / smirk | −0,12 / 0 / −0,1 · hips |
| `thinking` | — | thinking / neutral (mulut HITAM, aman) | 0,08 / 0,1 / 0 · think |
| `relieved` | — | relived / HappyHalf | 0,05 / 0 / −0,08 · rest |
| `suspicious` | — | sideeye_browroght / smirk | 0,05 / −0,15 / 0 · rest |

**Keluarga level 1–5** (`EXPR_LEVELS`, pakai `exprAtLevel`/`exprLevel`):
- `smile`: [smileThin, smileSoft, smileOpen, smileWide, grin]
- `surprise`: [surpriseMild, surpriseMed, shockMed, shockBig, scream]
- `sad`: [sadHold, sad, tear, cry, cry] (tangis mentok di "cry")
- `angry`: [annoyed, frown, angry, mad, rage]

**Cara pakai — empat fungsi ini BERBEDA, jangan tertukar:**
- `resolveExpr("confused")` → `{ face, overrides, hp, hy, lean, arms, label }`
  siap tampil: `rig.setPackExpr(face, overrides)` + pose `hp`/`hy`/`lean`
  ditambahkan ke pose dasar (pola lengkap yang jalan: `films/expressions.js`
  `buildExprShot`).
- `exprLevel("surprise", 3)` = jalan pintas `resolveExpr(exprAtLevel("surprise", 3))`.
- `exprPreset("confused")` hanya mengembalikan preset MENTAH
  (`{ label, family, level, eyes, mouth, decal, hp, hy, lean, arms }`) —
  belum siap tampil, harus lewat `resolveExpr`.
- `exprAtLevel("surprise", 3)` hanya mengembalikan NAMA preset (`"shockMed"`,
  string) — bukan objek.
- Preload: `EXPR_PRESET_FILES` = semua file bagian yang dipakai 17 preset +
  micro — berikan ke `preloadFacePack(nama, EXPR_PRESET_FILES)` sebagai
  `extraFiles` supaya tidak ada bagian wajah yang telat muncul.

**Catatan level (quirk kode, bukan salah peta):** anggota keluarga di posisi 5
(`grin`, `scream`) dan sebagian posisi lain (`sad`, `tear`, `cry`, `frown`,
`angry`, `mad`) adalah nama DASAR `pack.json` (Fase 3), bukan preset baru —
dipakai lewat `resolveExpr`/`exprLevel`, BUKAN `exprPreset` (itu hanya kenal
17 preset baru, selebihnya throw). Yang berlaku untuk `exprAtLevel` adalah
POSISI di array: `smileWide` dan `shockBig` ada di posisi 4 (bukan 5) —
field `level: 5` di dalam kedua preset itu tidak cocok dengan posisinya.

**Transisi tidak kaku** (`smoothExpr`): 3 lapis — (1) kedip menutupi
pergantian (blink mask: paruh pertama transisi mata tertutup,
paruh kedua ekspresi baru); (2) pose `hp`/`hy`/`lean` di-lerp dengan
`easeInOut`; (3) micro-expression (`blink`, `browRaise`, `glance`,
`cheek`, `wink`) + gerak sekunder (kepala miring/condong, pose lengan).
Detail: `README.md` §13.3; aturan skill: `motion_short` R12.

**Peta ekspresi universal — format-agnostik (rescue 10 Des 2026, kerja
8 Des, terbukti di `demo-exprmap.mp4`):** preset di `presets.js`
TERIKAT ke faces-pack PNG (mata/bibir/decal + avatar balok) — tidak
bisa dipakai langsung untuk karakter lain. `expressions/map.js`
mendefinisikan TIAP ekspresi (30 ekspresi, level 1–5) dalam parameter
wajah UNIVERSAL — angka & bentuk, bukan nama file PNG — supaya renderer
format apa pun bisa menerjemahkannya. Satu peta, banyak wujud.
- `universalOf("rage")` → spesifikasi abstrak; `universalAtLevel("surprise", 2.5)` → antar-level; `smoothUniversal(T, seq, opts)` → seperti `smoothExpr` tapi di ruang parameter universal (kedip menutupi pergantian + lerp easeInOut + micro). Modul murni data + matematika; pemetaan balik ke Lego (PNG mana) TIDAK ada di sini — itu urusan renderer Lego (`presets.js` + `resolveExpr`).
- **Bukti peta bisa dipakai — `expressions/renderers.js`:** dua kepala geometris sederhana digerakkan SATU spesifikasi universal yang sama, tanpa PNG faces-pack: `buildCartoonHead()` (kartun halus non-Lego: kepala bola mulus, mata oval, alis busur) dan `buildAnimalHead()` (hewan bicara/kucing: kepala + moncong + telinga — TIDAK PUNYA ALIS, kanal alis diganti TELINGA). Tiap builder mengembalikan `{ group, apply(spec) }`.
- **Film bukti — `films/exprmap.js` (6 dtk, tanpa VO) + `compositions/exprmap.html`:** shot 1 kartun (senang → kaget → marah), shot 2 hewan (TIGA ekspresi YANG SAMA dari peta yang sama). Kalau ekspresinya terbaca di kedua kepala, peta terbukti bisa direplikasi ke format lain. Demo: `out/demo-exprmap.mp4`.
- Dokumen lengkap (skema parameter, pemetaan kanal, daftar 30 ekspresi): `expressions/EXPRESSION_MAP.md`. Re-export: `expressions/index.js`.

### 2.3 Tekstur (Fase 4) — STATUS: JADI

**Sistem material (di `engine/hypermotion.js`, dipakai semua preset di
bawah):**
- `plastic(color, rough=0.5)` — plastik halus, metalness 0.
- `metal(color, rough=0.32)` — metalness 0.85.
- `glow(color, intensity=2)` — emissive.
- `TEX` — 10 tekstur prosedural kanvas: `cobble`, `stone`, `planks`,
  `tiles`, `carpet`, `grass`, `sand`, `roof`, `plaster`, `ripple`.
- `textured(nama, rep, tint="#ffffff", rough=0.85)` — material bertekstur.
- `water(color="#2a86c8", rep=8)` — roughness 0.12, transparan 0.93,
  normal map riak; `setWaterTime(t)` menggerakkan riaknya.

**17 preset tekstur baru (Fase 4)** — `textures/presets.js`
(`TEXTURE_PRESETS`); re-export di `textures/index.js`.
Demo: `demo-v6.mp4` (bola yang sama, tekstur berbeda — 3 shot × 4 bola).

**Koreksi relief (Dayat, demo-v6, 8 Des 2026 — rescue 10 Des):** pola
WARNA saja BUKAN tekstur ("itu cuma pola mozaik... tekstur itu ada naik
turun permukaan"). Sejak perbaikan ini, SEMUA pola memakai RELIEF NYATA
(`textures/relief.js`): medan ketinggian prosedural (deterministik +
seeded, tileable di sumbu U, diredam ke netral di kutub) → normal map
(Sobel) + displacement map (geometri sungguhan, siluet ikut
bergelombang) + roughness map. Klaim lama "Roughness-lah yang paling
menentukan apakah permukaan terasa halus/kasar" DICABUT: roughness hanya
mengatur KILAP (finish); yang membuat permukaan terbaca KASAR adalah
RELIEF (naik-turun). Dua sumbu yang benar: (1) FINISH = kekilapan
(roughness/metalness); (2) TEKSTUR = relief permukaan. Detail lengkap +
ciri/syarat/cara verifikasi: `textures/TEKSTUR.md` (patokan bikin aset).
`reliefMaterial(nama, opts)` / `reliefMaps(nama, seed)` — re-export di
`textures/index.js`; `textureSegments(nama)` = segmen geometri bola
([96,64] pola kasar supaya displacement terbaca, [48,32] finish/special).
Film tekstur kini memutar tiap bola pelan (0,25 rad/dtk) + cahaya RAKING
(matahari rendah) supaya relief tertangkap cahaya — tanpa itu relief
hampir tidak terlihat. Demo relief: `out/demo-v6b.mp4`.

| Preset | Jenis | Material engine | Parameter kunci |
|---|---|---|---|
| `halus` | finish | `plastic`, roughness 0.5 | `roughness` |
| `matte` | finish | `plastic`, roughness 0.95 | `roughness` |
| `glossy` | finish | `plastic`, roughness 0.1 | `roughness` |
| `licin` | finish | `plastic`, roughness 0.25 | `roughness` |
| `licinMengkilap` | finish | `metal`, roughness 0.12 | `roughness` |
| `logam` | finish | `metal`, roughness 0.32 | `roughness` |
| `kasar` | pattern + relief | `reliefMaterial("cobble")`, disp 0.14, normal 1.8 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `berpori` | pattern + relief | `reliefMaterial("stone")`, disp 0.07, normal 2.0 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `berbutir` | pattern + relief | `reliefMaterial("sand")`, disp 0.035, normal 1.8 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `berserat` | pattern + relief | `reliefMaterial("planks")`, disp 0.07, normal 2.0 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `berbulu` | pattern + relief | `reliefMaterial("grass")`, disp 0.045, normal 1.8 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `genteng` | pattern + relief | `reliefMaterial("roof")`, disp 0.09, normal 1.8 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `plester` | pattern + relief | `reliefMaterial("plaster")`, disp 0.02, normal 1.2 | `rep, tint, roughness, disp, normal, seed, seg [64,48]` |
| `ubin` | pattern + relief | `reliefMaterial("tiles")`, disp 0.06, normal 2.0 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `karpet` | pattern + relief | `reliefMaterial("carpet")`, disp 0.04, normal 1.8 | `rep, tint, roughness, disp, normal, seed, seg [96,64]` |
| `basah` | special | `water()`, roughness 0.12 | `color, rep` (+ `setWaterTime(t)`) |
| `bercahaya` | special | `glow()`, intensity 2 | `intensity` |

Cara pakai: `textureMaterial("glossy")` (default, warna demo `#d9a06a`)
atau `textureMaterial("kasar", null, { rep: [4, 4] })` (override kerapatan
pola). `withTexturePreset("kasar", { rep: [4, 4] })` = preset + override
sebagai objek (seperti `withPreset` di forms). Untuk pola, warna dasar
diabaikan (map yang bicara) kecuali `tint`; untuk `basah`, warna dasar juga
diabaikan — warna air dari `params.color` (default `#2a86c8`), ubah lewat
override `{ color: "#..." }`. Untuk `basah`, panggil `setWaterTime(T)` di
`update` supaya riak bergerak.
Riset taksonomi (PBR): dua sumbu — (1) FINISH = roughness (0 = cermin/
glossy, 1 = matte; glossiness = kebalikan roughness) + metalness (0 =
non-logam, 1 = logam); (2) TEKSTUR = relief permukaan (naik-turun:
acak/noise atau pattern; diwujudkan via height field → normal/
displacement/roughness map — lihat `textures/relief.js` +
`textures/TEKSTUR.md`).
Detail: `README.md` §14 + §15.

**Varian (bukan preset terpisah — pakai preset yang ada + override):**
- `kering` (dry) = `matte` atau `plester` (roughness 0,9–0,95, tanpa kilap).
- `lengket` (sticky) = `glossy` dengan warna hangat + roughness 0,15
  (kilap basah-lengket; warna via argumen ke-2 `textureMaterial`, BUKAN
  `tint` — `tint` hanya berpengaruh di preset pola. Bentuk KENTAL di §2.1
  juga "lengket" — itu bentuk, bukan tekstur).
- `berpasir` (sandy) = `berbutir` dengan `tint` pasir (`#d6c294`).
- `bata` (brick) = `berpori` dengan `tint` bata (`#9b4a33`).
- `rumput` (grass) = `berbulu` dengan `tint: "#ffffff"` (hijau alami map).
Kalau sebuah varian dipakai berulang kali, naikkan jadi preset sendiri
(tambah satu baris di `TEXTURE_PRESETS` + satu baris di tabel di atas).

### 2.4 Efek non-padat (Fase 2) — STATUS: JADI

Builder di `engine/hypermotion.js` (semua mengembalikan
`{ group, update(t) }` atau sejenisnya — deterministik, murni fungsi `t`):

| Efek | Builder | Kegunaan |
|---|---|---|
| Asap lembut | `buildSoftSmoke()` | gas/asap lembut |
| Glow | `buildGlow()` | cahaya bersinar |
| Light shaft | `buildLightShaft()` | berkas cahaya |
| Debu | `buildDustMotes()` | partikel debu melayang |
| Ledakan / blast | `buildBlast()` | ledakan + impact |
| Impact | `buildImpact()` | benturan |
| Sparkles | `buildSparkles()` | percikan berkilau |
| Splash (air) | `buildSplash()` | percikan air |
| Bola meriam | `buildBall(a, b, dur, arc)` | Proyektil bola logam melengkung dari titik A ke B |
| Air (genangan) | `buildWater()` | permukaan air |

Arah cahaya per shot: `createSun`, `createRimLight`, `applyLook`,
`LOOKS` (day/golden). Detail: `README.md` §10.

### 2.5 Engine — fondasi (Fase 1) — STATUS: JADI

File: `engine/hypermotion.js` (~1844 baris). Yang paling sering
dipakai (bukan daftar lengkap — lihat file untuk semua export):

| Kelompok | Export kunci |
|---|---|
| Geometri | `box`, `sphere`, `cyl`, `torus`, `planeGeo`, `G` (group), `M` (mesh) |
| Material | `plastic`, `metal`, `glow`, `TEX`, `textured`, `water`, `setWaterTime` |
| Wajah | `packFaceMaterial`, `preloadFaces`, `preloadFacePack`, `blinkOn`, `blinkEyesFor`, `exprAt`, `talkMouthAt`, `faceMaterial` |
| Pose | `idle`, `cheer`, `handsHips`, `think`, `shocked`, `laugh`, `baby`, `armsCrossed`, `fire`, `run`, `point`, `pointUp`, `explain`, `pull`, `holdFlag`, `raiseFlag`, `after`, `ramp`, `glint`, `pop`, `mixPose`, `applyPose`, `REST`, `HEAD`, `CAST`, `ALL` |
| Kamera | `shotAt`, `cameraFor`, `applyShotToCamera` |
| Cahaya/langit | `createSun`, `createRimLight`, `applyLook`, `applyRimLight`, `buildSkyDome`, `skyEnvironment`, `LOOKS` |
| Dunia | `buildGround`, `buildHouse`, `buildTower`, `buildTree`, `buildWall`, `buildRoom`, `buildDistrict`, `buildDome`, `buildTent`, `buildShip`, `buildMinaret`, `buildCannon`, `buildBook`, `buildShelf`, `buildFlag`, `buildFlagCloth`, `buildChain`, `buildCarpet`, `buildAvatar`, `buildArmy` |
| Util | `mulberry32` (PRNG seed), `easeInOut`, `easeOut`, `lerp`, `clamp`, `makeCaptions` |

Aturan engine (wajib): semua animasi deterministik, murni fungsi `t`
(tidak ada `requestAnimationFrame`/`Date.now`/timer). Builder mengembalikan
`{ group, update(t) }`. `glowTexture` dan `canvasTex` bersifat internal
(tidak di-export) — modul baru pakai helper kanvas sendiri atau builder
yang sudah di-export.

### 2.6 Film + komposisi + showreel — STATUS: JADI

| Film | Komposisi | Durasi | Isi | Demo |
|---|---|---|---|---|
| `films/demo.js` | `compositions/demo.html` | 6 dtk | Demo asli HyperMotion (Fase 1–3) | `out/demo-v3.mp4` |
| `films/forms.js` | `compositions/forms.html` | 8 dtk | 4 bentuk v3 (CAIR/KENTAL/KENYAL/GEMOY) | `out/demo-v8.mp4` |
| `films/expressions.js` | `compositions/expressions.html` | 6 dtk | 3 shot ekspresi + transisi halus | `out/demo-v5.mp4` |
| `films/textures.js` | `compositions/textures.html` | 9 dtk | 12 tekstur relief (3 shot × 4 bola) | `out/demo-v6b.mp4` |
| `films/exprmap.js` | `compositions/exprmap.html` | 6 dtk | Peta ekspresi universal: kepala kartun + kepala hewan, ekspresi sama | `out/demo-exprmap.mp4` |
| — (showreel) | `index.html` | 35 dtk | demo 0–6 + forms 6–14 + expressions 14–20 + textures 20–29 + exprmap 29–35 | — (render root, lalu potong bila perlu) |

**Aturan waktu (PENTING — sumber bug Fase 4, diperbaiki 8 Des, rescue 10 Des):**
- `render -c <komposisi>` memakai waktu **LOKAL** komposisi (0..END).
- `snapshot --at` dan `render` (root) memakai waktu **GLOBAL** root.
- Tiap komposisi mendeteksi basis waktu dari seek pertama (`timeMode`).
  Perbaikan 8 Des (dulu sticky dari seek PERTAMA, termasuk priming
  `t=0`): seek `t=0` TIDAK memutuskan mode — itu seek priming framework
  (`renderAt(0)` di load); keputusan diambil dari seek pertama dengan
  `t > 0` (`t >= START` → global, kurangi START; `t < START` → lokal).
  Kalau `t=0` yang memutuskan, snapshot global salah terkunci "lokal"
  dan semua frame jadi shot terakhir. `textures.html` lebih jauh lagi:
  deteksi dilakukan PER SEEK (bukan sticky) + `built=true` SEBELUM
  `renderAt(START)` (dulu guard `if (!built) return` membuat
  `renderAt(START)` di akhir `build()` tidak pernah jalan).
- `START` hardcode per komposisi: forms `6`, expressions `14`,
  textures `20`, exprmap `29`. **Kalau urutan showreel di `index.html`
  berubah, `START` HARUS diperbarui mengikuti `data-start` baru.**
- BATAS: jangan render segmen yang mulai di lokal >= START
  (mis. `-c forms --start 7`) — akan salah terdeteksi sebagai global.
  Render penuh (mulai 0) dan snapshot (t>=START) selalu benar.
- Detail + bukti: `README.md` §12.4.

### 2.7 Demo yang sudah jadi — STATUS: JADI

| File | Durasi | Isi | Catatan |
|---|---|---|---|
| `out/demo-draft.mp4` | 6 dtk | Fase 1 (dasar) | Tanpa post-processing (bloom/DOF/grade) |
| `out/demo-v2.mp4` | 6 dtk | Fase 2 (efek non-padat) | Asap/glow/light shaft/debu/blast |
| `out/demo-v3.mp4` | 6 dtk | Fase 3 (ekspresi) | faces-pack, blink, mulut bicara |
| `out/demo-v4.mp4` | 8 dtk | Fase 4 — forms | 4 bentuk, preset default (v1/v2 — versi sebelum koreksi Dayat) |
| `out/demo-v5.mp4` | 6 dtk | Fase 4 — ekspresi | 17 preset baru + transisi halus |
| `out/demo-v6.mp4` | 9 dtk | Fase 4 — tekstur | 12 tekstur, bola yang sama (pola WARNA saja — sebelum koreksi relief) |
| `out/demo-v6b.mp4` | 9 dtk | Fase 4 — tekstur relief | 12 tekstur dengan relief nyata (normal + displacement + roughness) — koreksi Dayat demo-v6 |
| `out/demo-v8.mp4` | 8 dtk | Fase 4 — forms v3 | 4 bentuk setelah koreksi Dayat (CAIR Fresnel, KENTAL v3, KENYAL v3 dicubit/ditekan, GEMOY v3 chibi) |
| `out/demo-exprmap.mp4` | 6 dtk | Peta ekspresi universal | Kepala kartun + kepala hewan, 3 ekspresi sama dari satu peta |

JANGAN ubah `demo-v3.mp4` atau file Fase 1–3 (hanya tambah, jangan rombak).
`index.html` adalah satu-satunya pengecualian (ditulis ulang jadi showreel
karena lint melarang beberapa root).

### 2.8 Yang BELUM jadi / masih mentok — STATUS: BELUM

| Aset / pekerjaan | Status | Catatan |
|---|---|---|
| Post-processing (bloom / DOF / grade) | BELUM | Belum ada di engine (Fase 1). Gambar lebih datar tanpa rantai warna akhir (`PostProcess` = 0 di engine). |
| VO / audio pipeline | BELUM | Belum ada pipeline VO di HyperMotion. (Rencana: VO diletakkan `offset` detik setelah film mulai, file audio di `assets/`.) |
| Konstantinopel (film kedua) | BELUM | Film Konstantinopel belum dibuat. Rencana: narasi 92.48 dtk + 3 set (lihat §2.9). |
| HeightGround (terrain organik) | BELUM | Disebut di `references/gaya-visual.md` (bukit bergelombang, jalan berkelok) — tidak ada di engine (`HeightGround` = 0). |
| GLTFLoader (model .glb/.gltf) | BELUM | Disebut di `references/gaya-visual.md` (boleh memuat model .glb/.gltf) — tidak ada di engine. |
| FlameJet (semburan api) | BELUM | Disebut di `references/qa-dan-masalah.md` (semburan api) — tidak ada di engine (`FlameJet` = 0). |
| Blink Army di stills | BELUM | Kedip Army tidak terlihat di stills (hanya di video). |
| Render cepat (software GPU) | BELUM | ~1.75 menit per detik video (software GL). Iterasi via snapshot dulu. |
| Ekspresi: malu, takut murni, jijik, bangga lebih, sedih lebih dalam, campuran (senyum sambil sedih) | BELUM | Keluarga level baru mudah ditambah (ikuti pola `EXPR_LEVELS`). |
| Tekstur: relief untuk preset `basah`/`bercahaya` (special) | BELUM | Relief baru untuk 9 pola; `basah` (air) + `bercahaya` (glow) masih tanpa relief. |
| Simulasi fisika (cair/kental/kenyal) | BELUM | Forms saat ini siklus skrip (stylized), bukan simulasi fisika nyata. |

### 2.9 Aset bawaan proyek sumber (SUMBER, bukan bagian repo ini)

Bagian ini mendata file-file di proyek sumber (framework animasi 3D berbasis
kode yang menjadi dasar HyperMotion) — ditulis sebagai path `sumber/...`.
Proyek sumber TIDAK termasuk di repo HyperMotion ini.
Yang sudah di-port ke HyperFrames dicatat; yang belum dicatat di §2.8.

**`sumber/faces/`** — 180 PNG + `catalog.json` (sumber
faces-pack). Identik dengan `assets/faces-pack/` (tidak ada
beda file). Kredit: `pack.json` → "Narrow Animation Face Pack, made for
the owner by a friend (used with permission)".

**`sumber/references/`** — 3 dokumen panduan (167 baris),
BELUM pernah didata sebelum audit ini:
| File | Isi |
|---|---|
| `gaya-visual.md` (58 baris) | Gaya visual: avatar balok 2×2×1, ekspresi berganti di kata VO, pakaian/topi (turbanBig, turban, turbanKid, turbanUlama, bork, helmet, fez, hair, beard, cape), pose hidup, dunia semi-organik (HeightGround, GLTFLoader, FlameJet), material plastik + tekstur prosedural. |
| `membangun-film.md` (72 baris) | Cara membangun film: struktur proyek (`src/engine/` + `src/films/<id>/`), pola shot/set/caption/VO. |
| `qa-dan-masalah.md` (37 baris) | Daftar periksa QA per shot (kepala utuh, caption tidak menutupi wajah, kamera tidak di bawah tanah, kerumunan di belakang, interior tidak terlalu terang, dll.) + sinkron VO + masalah umum (api, makhluk raksasa, gerbang, dll.). |

**`sumber/template/src/engine/`** — 14 file, 1864 baris (sumber
`engine/hypermotion.js`). Yang di-port (digabung jadi satu file
`hypermotion.js`): Avatar, Film, Langit, Panggung (sebagian — tanpa rantai
warna akhir), face, fx, geo, mats, parts, poses, crowd, captions, util.
Yang TIDAK di-port: `Voiceover.tsx` (VO pipeline — lihat §2.8).

| File asli | Baris | Fungsi | Status port |
|---|---|---|---|
| `Avatar.tsx` | 232 | Rig avatar balok (2×2×1, kepala "kaleng", wajah stiker), Outfit, Pose, Flag, FlagCloth, CAST | JADI (di `hypermotion.js`) |
| `Film.tsx` | 257 | Penggerak shot (set, look cahaya, gerak kamera, caption, VO) | JADI |
| `Langit.tsx` | 75 | Kubah langit gradasi + cahaya lingkungan | JADI |
| `Panggung.tsx` | 207 | Lensa kamera, matahari + bayangan, rantai warna akhir | JADI (sebagian — rantai warna akhir TIDAK ikut) |
| `Voiceover.tsx` | 15 | VO diletakkan `offset` detik setelah film mulai (file di `public/`) | BELUM |
| `captions.ts` | 36 | Caption per kata dari `words.json` (hasil `scripts/transcribe.py`) | JADI |
| `crowd.tsx` | 42 | Army — kerumunan berbaris (variasi deterministik per anggota) | JADI |
| `face.ts` | 103 | Geometri kepala + wajah stiker (Expr) | JADI |
| `fx.tsx` | 131 | Efek game (muzzle flash + asap, cannonball, impact, sparkles, splash) | JADI |
| `geo.ts` | 33 | Geometri bersama (box, cyl, sphere, torus — cached) | JADI |
| `mats.ts` | 287 | Material (plastic, metal, glow, textured, water) + 10 tekstur prosedural | JADI (fondasi tekstur §2.3) |
| `parts.tsx` | 360 | Komponen set (ground, water, walls, towers, domes, minarets, …) | JADI |
| `poses.ts` | 55 | Pustaka pose + `mixPose`/`after` | JADI |
| `util.ts` | 31 | Helper deterministik kecil | JADI |

**`sumber/template/src/films/demo/`** — `film.tsx` (79 baris):
film demo asli (sumber `films/demo.js` + `compositions/demo.html`).
**`sumber/template/src/films/konstantinopel/`** — film yang
BELUM di-port (lihat §2.8):
| File | Baris | Isi |
|---|---|---|
| `film.ts` | 14 | Definisi film Konstantinopel |
| `captions.ts` | 15 | Caption film |
| `shots.tsx` | 713 | Semua shot film (pekerjaan port terbesar) |
| `words.json` | 915 | Narasi VO (durasi 92,48 dtk — kisah Muhammad al-Fatih, 21 tahun, menaklukkan Konstantinopel) |
| `sets/Interiors.tsx` | 124 | Set interior |
| `sets/Outdoors.tsx` | 254 | Set luar ruang |
| `sets/WallsSet.tsx` | 147 | Set tembok/gerbang |

**`sumber/template/public/faces/`** — 11 PNG wajah UTUH
(angry, calm, cry, determined, grin, neutral, shock, smile, smug, think,
worried) — sumber `assets/faces/` (identik).
**`sumber/template/public/fonts/`** — `jakarta-800.ttf`
(Plus Jakarta Sans, SIL OFL 1.1) + teks lisensi — sumber
`assets/fonts/`.
**`sumber/template/scripts/`** — skrip Remotion ASLI (TIDAK
di-port — Remotion DITOLAK Dayat, jangan dipakai):
`check-env.mjs` (20 baris), `render-final.mjs` (96),
`stills.mjs` (41), `transcribe.py` (29 — menghasilkan `words.json`).
**`sumber/template/`** — `package.json`, `remotion.config.ts`,
`tsconfig.json`, `.gitignore`, `src/Root.tsx` (26 baris, daftar film →
komposisi Preview & Final), `src/index.ts` (4 baris).

### 2.10 File pendukung HyperFrames — STATUS: JADI

| File / folder | Isi | Catatan |
|---|---|---|
| `assets/faces/` | 11 PNG wajah UTUH (angry, calm, cry, determined, grin, neutral, shock, smile, smug, think, worried) | Salinan `template/public/faces/`. Dipakai `preloadFaces()` (wajah dasar). Beda dengan faces-pack (bagian mata/mulut/decal terpisah). |
| `assets/fonts/` | `jakarta-800.ttf` + `OFL-plus-jakarta-sans.txt` | Font caption (Plus Jakarta Sans, SIL OFL 1.1). |
| `assets/vendor/` | `three.module.min.js` (0.186.1), `three.core.js`, `RoundedBoxGeometry.js`, `gsap.min.js` | Vendor — jangan diubah. Three.js 0.186.1. |
| `assets/faces-pack/catalog.json` | Katalog faces-pack (90 mata, 84 mulut, 7 decal, 5 mood bicara) | Catatan: katalog bilang 84 mulut, disk ada 83 (lihat §2.2). |
| `assets/faces-pack/pack.json` | 47 ekspresi bernama + 3 talk + kredit | Kredit: Narrow Animation Face Pack (used with permission). |
| `.` | State CLI (19 file): `video-state.json`, `cache/check.json`, `render-outputs.json`, `artifacts/checks/` (laporan lint), `artifacts/snapshots/`, `preview/` | File kerja CLI — JANGAN diedit manual; boleh dihapus (dibuat ulang CLI). |
| `out/work-*/` + `.hf-transaction-*/` | Folder kerja sementara render (compiled HTML, owner.json) | Sisa render — boleh dihapus setelah render selesai. |
| `ASSET_MAP.md` | File ini (peta + inventaris) | Sumber kebenaran tunggal inventaris. |
| `README.md` (§1–§14) | Dokumentasi proyek (Fase 1–4) | §12 forms, §13 ekspresi, §14 tekstur. |
| `ruang-otak-note-fase4.md` | Draf catatan Ruang Otak Fase 4 (tidak termasuk di repo ini) | Untuk diimpor ke Ruang Otak (Space). |

**Yang belum jelas (jangan ditebak, jangan dihapus):**
- (Tidak ada saat ini — semua aset di atas sudah teridentifikasi
  fungsinya. Kalau menemukan file yang tidak jelas, catat di sini
  dengan status "belum jelas — perlu ditelusuri".)

---

## 3. Cara pakai — contoh kode (copy-paste)

### Bentuk (forms)
```js
import { buildForm, withPreset, scaledPreset } from "./forms/index.js";
const air = buildForm("liquid"); // default langsung pakai
const sambal = buildForm("viscous", { color: 0x8b0000, flowSpeed: 0.15 });
const deras = withPreset("liquid", { flowSpeed: 2 }); // preset object, bisa dipakai ulang
const airDeras = buildForm("liquid", deras);
const jellyBesar = buildForm("jelly", scaledPreset("jelly", 2));
const mochiKiri = buildForm("gemoy", {}, { pos: [-2, 0, 0] }); // posisi awal
group.add(air.group);
// di update(tl): air.update(tl);
```

### Ekspresi
```js
import { resolveExpr, exprLevel } from "./expressions/index.js";
import { smoothExpr } from "./expressions/transitions.js";
// Satu ekspresi, siap tampil:
const bingung = resolveExpr("confused"); // { face, overrides, hp, hy, lean, arms, label }
const kaget3 = exprLevel("surprise", 3); // = resolveExpr("shockMed")
// (exprPreset("confused") hanya mengembalikan preset mentah;
//  exprAtLevel("surprise", 3) hanya mengembalikan nama "shockMed".)
// Transisi halus (di update). Contoh lengkap yang JALAN ada di
// films/expressions.js (buildExprShot) — tiru pola itu, jangan karang sendiri.
const s = smoothExpr(T,
  [[0, "confused"], [0.7, "curious"], [1.3, "smileWide"]],
  { micro: [[0.35, "glance", 0.3], [1.5, "cheek", 0.3]] });
// s = { face, overrides, hp, hy, lean, arms, label, inTransition }
// lalu terapkan: rig.setPackExpr(s.face, s.overrides) + pose dari s.hp/s.hy/s.lean
// (setPackExpr = method rig avatar dari buildAvatar; applyPose ada di engine;
//  lihat films/expressions.js).
```

### Tekstur
```js
import { textureMaterial, setWaterTime } from "./textures/index.js";
const glossy = textureMaterial("glossy"); // warna demo #d9a06a
const kasarRapat = textureMaterial("kasar", null, { rep: [4, 4] });
const air = textureMaterial("basah"); // biru #2a86c8
const airHijau = textureMaterial("basah", null, { color: "#1a7a4a" }); // warna air via override, bukan argumen ke-2
const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), glossy);
// di update(T): setWaterTime(T); // hanya bila ada "basah"
```

---

## 4. Aturan update file ini

1. **Aset baru → catat di sini + di README.md pada saat yang sama.**
   Jangan menunda — inventaris yang tertinggal = agent berikutnya
   membongkar kode lagi (itulah yang file ini cegah).
2. **Satu baris per preset/aset** di tabel (nama, jenis, file, parameter
   kunci, status). Jangan menulis paragraf panjang di tabel.
3. **Status hanya tiga nilai:** JADI / BELUM / DIKERJAKAN. Kalau status
   berubah, ubah di sini (bukan hanya di chat).
4. **Kalau ada yang membingungkan** saat membaca file ini sebagai agent
   baru, PERBAIKI file ini (bukan hanya menghafal) — itu perintah Dayat.
