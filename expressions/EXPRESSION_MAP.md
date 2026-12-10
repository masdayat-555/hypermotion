# Peta Ekspresi Format-Agnostik (EXPRESSION_MAP)

> **Masalah:** preset ekspresi di `presets.js` TERIKAT ke faces-pack PNG
> proyek sumber (mata/bibir/decal + avatar balok/Lego). Tidak bisa dipakai
> langsung untuk karakter lain.
>
> **Solusi:** peta ini mendefinisikan TIAP ekspresi dalam parameter wajah
> UNIVERSAL — angka & bentuk, bukan nama file PNG. Satu peta, banyak wujud:
> kartun bukan Lego, hewan yang bicara, manusia realistis, robot.
>
> **File data:** `hyperframes/expressions/map.js` (`UNIVERSAL_EXPRS`,
> `universalOf()`, `universalAtLevel()`, `smoothUniversal()`).
> **Bukti:** `out/demo-exprmap.mp4` — kepala kartun + kepala kucing
> digerakkan oleh TIGA ekspresi yang sama dari peta ini.

---

## 1. Skema parameter universal

Semua nilai ternormalisasi. Satuan: derajat untuk sudut kepala; sisanya
0..1 atau -1..1. Renderer format apa pun menerjemahkan angka ini ke
geometrinya sendiri — tanpa tahu faces-pack.

### 1.1 Mata (`eyes`)

| Parameter | Rentang | Arti |
|---|---|---|
| `shape` | `round` \| `oval` \| `narrow` \| `squint` \| `closed` \| `wide` | Kontur kelopak: bulat / lonjong / menyipit senyum / menyipit marah / tertutup / melotot |
| `open` | 0–1 | Bukaan: 0 = tertutup, 1 = terbuka penuh |
| `gaze` | [x, y], masing-masing -1..1 | Arah pandang: x -1 = lirik kiri, +1 = lirik kanan; y -1 = ke bawah, +1 = ke atas |
| `pupil` | 0,5–1,5 | Ukuran pupil: 0,5 = mengecil (terkejut), 1,5 = membesar (takut/gelap), 1 = normal |

### 1.2 Alis (`brows`)

| Parameter | Rentang | Arti |
|---|---|---|
| `raise` | -1..1 | Tinggi alis bagian DALAM: -1 = tertekan ke bawah, 0 = netral, +1 = terangkat tinggi |
| `slant` | -1..1 | Kemiringan ujung DALAM: -1 = turun (marah), +1 = naik (sedih), 0 = datar |
| `asym` | -1..1 | Asimetri: + = alis kiri lebih tinggi, - = alis kanan lebih tinggi, 0 = simetris |

### 1.3 Mulut (`mouth`)

| Parameter | Rentang | Arti |
|---|---|---|
| `shape` | `closed` \| `smile` \| `openSmile` \| `grin` \| `o` \| `flat` \| `frown` \| `smirk` \| `shout` \| `pursed` | Bentuk dasar mulut |
| `open` | 0–1 | Bukaan rahang: 0 = rapat, 1 = menganga penuh |
| `width` | 0–1 | Lebar: 0 = menyempit/mengerucut, 1 = melebar penuh |
| `corner` | -1..1 | Sudut bibir: -1 = tertarik ke bawah, +1 = tertarik ke atas |
| `teeth` | boolean | Gigi terlihat |

### 1.4 Kepala (`head`)

| Parameter | Rentang | Arti |
|---|---|---|
| `pitch` | derajat | + = angguk ke bawah (dagu turun), - = dagu naik |
| `yaw` | derajat | + = menoleh ke kanan, - = menoleh ke kiri |
| `tilt` | derajat | Miring (roll): + = miring ke kiri, - = miring ke kanan |
| `lean` | -1..1 | Badan: -1 = condong ke belakang, +1 = condong ke depan |

> **Catatan Lego:** rig Lego TIDAK PUNYA sumbu roll — preset lama memakai
> `hy` (yaw) untuk "kepala miring" (mis. bingung hy 0,18). Di peta ini
> kemiringan dicatat semestinya di `tilt` (derajat roll). Renderer Lego
> memetakan `tilt` → `hy` (pendekatan yang sudah terbukti di demo-v5).
> Renderer yang punya roll sungguhan (kartun/hewan di demo-exprmap)
> memakai `tilt` sebagai roll — lebih benar secara visual.

### 1.5 Ekstra (`extras`) & lengan (`arms`)

| Parameter | Rentang | Arti |
|---|---|---|
| `blush` | 0–1 | Pipi merona |
| `tears` | 0–1 | Air mata (0,5 = satu tetes, 1 = bercucuran) |
| `sweat` | 0–1 | Keringat |
| `angerMark` | boolean | Tanda marah (decal 💢) |
| `arms` | `rest` \| `shocked` \| `hips` \| `think` | Petunjuk pose lengan/badan (bukan wajah, tapi bagian dari staging ekspresi) |

---

## 2. Daftar ekspresi (30 nama di peta)

17 preset baru Fase 4 + 12 wajah dasar Fase 3 (dipakai keluarga level) +
netral. Nilai lengkap di `map.js` (`UNIVERSAL_EXPRS`).

### 2.1 Senyum (keluarga `smile`)

| Nama | Level | Mata | Alis | Mulut | Kepala |
|---|---|---|---|---|---|
| `smileThin` | 1 | round, open 0,85 | netral | smile, open 0, width 0,35, corner +0,3 | — |
| `smileSoft` | 2 | narrow, open 0,7 | raise +0,1 | smile, open 0,1, width 0,55, corner +0,5 | — |
| `smileOpen` | 3 | narrow, open 0,7 | raise +0,1 | openSmile, open 0,45, width 0,65, corner +0,6 | pitch +3°, lean −0,3; blush 0,6 |
| `smileWide` | 5 | narrow, open 0,55 | raise +0,15 | openSmile, open 0,6, width 0,85, corner +0,8, gigi | pitch +3°, lean −0,3; blush 0,8 |
| `grin` (pack) | 5 | narrow, open 0,6 | raise +0,1 | grin, open 0,5, width 0,8, corner +0,7, gigi | pitch +3°, lean −0,3 |
| `happy` (pack) | 4 | narrow, open 0,7 | raise +0,1 | openSmile, open 0,5, width 0,7, corner +0,6 | pitch +3°, lean −0,3; blush 0,3 |
| `smile` (pack) | 3 | narrow, open 0,7 | raise +0,1 | smile, open 0,15, width 0,55, corner +0,5 | pitch +3°, lean −0,3 |

### 2.2 Kaget (keluarga `surprise`)

| Nama | Level | Mata | Alis | Mulut | Kepala |
|---|---|---|---|---|---|
| `surpriseMild` | 1 | wide, open 0,9, pupil 0,9 | raise +0,5 | o, open 0,25 | pitch +3° |
| `surpriseMed` | 2 | wide, open 0,95, pupil 0,85 | raise +0,6 | o, open 0,5 | pitch +3°, lean −0,3 |
| `shockMed` | 3 | wide, open 1, pupil 0,7 | raise +0,8 | o, open 0,65 | pitch −5°, lean −0,5; lengan shocked |
| `shockBig` | 5 | wide, open 1, pupil 0,6 | raise +1 | o, open 0,85 | pitch −6°, lean −0,7; lengan shocked |
| `scream` (pack) | 5 | wide, open 1, pupil 0,6 | raise +0,9 | shout, open 0,95, gigi | pitch −6°, lean −0,7; lengan shocked |
| `oh` (pack) | 2 | round, open 0,85 | raise +0,3 | o, open 0,4 | pitch +3° |
| `shock` (pack) | 4 | wide, open 1, pupil 0,7 | raise +0,8 | o, open 0,6 | pitch −5°, lean −0,5; lengan shocked |

### 2.3 Sedih (keluarga `sad`)

| Nama | Level | Mata | Alis | Mulut | Kepala | Ekstra |
|---|---|---|---|---|---|---|
| `sadHold` | 1 | oval, open 0,7, pandang ke bawah | slant +0,6, raise +0,2 | flat, corner −0,4 | pitch +9°, lean +0,5 | tears 0,5 |
| `sad` (pack) | 2 | oval, open 0,65, pandang ke bawah | slant +0,7 | frown, corner −0,6 | pitch +7°, lean +0,3 | — |
| `tear` (pack) | 3 | = sad | = sad | = sad | = sad | tears 0,7 |
| `cry` (pack) | 4 | squint, open 0,5, pandang ke bawah | slant +0,9 | shout, open 0,8, corner −0,8 | pitch +9°, lean +0,5 | tears 1 |

### 2.4 Marah (keluarga `angry`)

| Nama | Level | Mata | Alis | Mulut | Kepala | Ekstra |
|---|---|---|---|---|---|---|
| `annoyed` | 1 | squint, open 0,45 | slant −0,6, raise −0,2 | flat, corner −0,5 | yaw +6°, lean +0,3 | — |
| `frown` (pack) | 2 | narrow, open 0,5 | slant −0,7 | frown, corner −0,6 | yaw +3°, lean +0,2 | — |
| `angry` (pack) | 3 | squint, open 0,4, pupil 0,9 | slant −0,85 | grin, open 0,3, corner −0,4, gigi | pitch +3°, lean +0,7 | — |
| `mad` (pack) | 4 | = angry | = angry | = angry | = angry | — |
| `rage` | 5 | squint, open 0,35, pupil 0,9 | slant −1, raise −0,4 | shout, open 0,9, corner −0,2, gigi | pitch +6°, lean +1 | angerMark |

### 2.5 Campuran / situasi

| Nama | Mata | Alis | Mulut | Kepala |
|---|---|---|---|---|
| `confused` (bingung) | oval, open 0,8, lirik +0,3 | asym +0,7, raise +0,3 | flat, open 0,1, corner −0,1 | tilt +10°, pitch +3° |
| `curious` (penasaran) | wide, open 0,9, pupil 1,1 | raise +0,7 | o, open 0,3 | tilt +7°, pitch +6°, lean +0,8 |
| `proud` (bangga) | narrow, open 0,7, pandang ke atas | raise +0,4 | smirk, corner +0,4 | pitch −7°, lean −0,7; lengan hips |
| `thinking` (berpikir) | oval, open 0,8, lirik kanan-atas | raise +0,2, asym +0,3 | closed | tilt +6°, pitch +5°; lengan think |
| `relieved` (lega) | narrow, open 0,6 | netral | smile, open 0,15, corner +0,4 | pitch +3°, lean −0,5 |
| `suspicious` (curiga) | oval, open 0,8, lirik kiri −0,8 | asym +0,8, slant −0,3 | smirk, corner +0,3 | tilt −9°, pitch +3° |

### 2.6 Level 1–5 (interpolasi, bukan daftar kaku)

Keluarga level (`UNIVERSAL_LEVELS`, sama dengan `EXPR_LEVELS`):

- `smile`: [smileThin, smileSoft, smileOpen, smileWide, grin]
- `surprise`: [surpriseMild, surpriseMed, shockMed, shockBig, scream]
- `sad`: [sadHold, sad, tear, cry, cry] (tangis mentok di "cry")
- `angry`: [annoyed, frown, angry, mad, rage]

`universalAtLevel(keluarga, level)` — level boleh PECAHAN (mis. 2,5):
jangkar bulat = nama di atas; pecahan = interpolasi antar jangkar tetangga
(angka di-lerp, bentuk kategorikal berganti di tengah). Jadi intensitas
adalah kontinum, bukan 5 langkah kaku.

### 2.7 Micro-expression (universal)

| Jenis | Efek (override sebagian) |
|---|---|
| `blink` | mata menutup sesaat (open → 0, 0,12 dtk) |
| `browRaise` | alis terangkat sesaat (raise +0,5) |
| `glance` | mata melirik (gaze.x → ±0,8) |
| `cheek` | pipi naik (blush +0,4, mata sedikit menyipit) |
| `wink` | satu mata menutup (`side: "left"` / `"right"`) |

### 2.8 Transisi halus (universal)

`smoothUniversal(T, seq, opts)` — cerminan `smoothExpr`, tiga lapis yang
sama, tanpa PNG:

1. **Kedip menutupi pergantian** — paruh pertama transisi (default 0,35 dtk):
   mata menutup (`eyes.open` → 0), paruh kedua: ekspresi baru.
2. **Semua angka di-lerp easeInOut** — mata, alis, mulut, kepala, ekstra.
   Bentuk kategorikal (mis. `mouth.shape`) berganti di tengah transisi.
3. **Micro-expression** dijadwalkan di atasnya (`micro: [[detik, jenis, durasi]]`).

---

## 3. Panduan replikasi ke format lain

Prinsip umum: **baca angka universal, gambar ulang dengan geometri format
itu**. Jangan menerjemahkan nama file PNG — terjemahkan PARAMETER.
Contoh: `mouth.shape = "o", open = 0,5` berarti "mulut bundar menganga
setengah" — di kartun 2D = elips gelap, di Lego = PNG `mouth-Oooh2.png`,
di hewan = lubang gelap di bawah moncong.

### 3.1 Kartun bukan Lego (karakter kartun halus 2D/3D non-blok)

Kepala mulus (bola/lathe), mata besar, alis lentur, mulut fleksibel.
Ini format yang PALING mudah direplikasi — semua kanal ada 1:1.

| Kanal universal | Terjemahan kartun |
|---|---|
| Mata `shape` + `open` | Bola mata putih (elipsoid) — skala Y = bukaan; `narrow`/`squint` = skala Y lebih kecil + kelopak melengkung; `closed` = garis lengkung kelopak; `wide` = skala lebih besar |
| Mata `gaze` | Offset pupil (x = lirik, y = atas/bawah) |
| Mata `pupil` | Skala pupil (mengecil = terkejut, membesar = takut) |
| Alis `raise` | Posisi Y busur alis (naik/turun) |
| Alis `slant` | Rotasi busur: ujung dalam turun = marah, naik = sedih |
| Alis `asym` | Satu alis lebih tinggi (bingung/curiga/sinis) |
| Mulut `shape` | Busur (senyum/cemberut/sinis), elips gelap ("o"/teriak), garis (tutup/datar), cakram setengah (senyum terbuka), gigi = kotak putih |
| Mulut `open`/`width`/`corner` | Skala Y (bukaan), skala X (lebar), rotasi (sudut bibir) |
| Kepala `pitch`/`yaw`/`tilt` | Rotasi leher (angguk/menoleh/miring — roll sungguhan, bukan yaw seperti Lego) |
| Kepala `lean` | Condong badan |
| Ekstra | Pipi = lingkaran merah muda (opacity = `blush`); air mata = tetes biru (opacity = `tears`); tanda marah = silang merah di pelipis |

Penyesuaian yang dibutuhkan (vs Lego):
- Mulut "o" di kartun 2D = elips gelap (bukan PNG) — ukurannya dari `open`.
- Mata bahagia (`narrow`) = kelopak melengkung ke bawah (bukan mata menyipit
  marah) — bedakan lewat `brows.raise` (+ = senang) vs `slant` (− = marah).
- Kepala miring = roll (`tilt`), BUKAN yaw — di Lego ini pendekatan (hy).

**Bukti:** `demo-exprmap.mp4` shot 1 — kepala kartun (`renderers.js`
`buildCartoonHead`) dengan senang → kaget → marah dari peta yang sama.

### 3.2 Hewan yang bicara (talking animals)

Wajah hewan = moncong + telinga + mata hewan. TIDAK SEMUA kanal ada 1:1 —
ini pemetaan penggantinya:

| Kanal universal | Terjemahan hewan | Catatan |
|---|---|---|
| Mata `shape`/`open`/`gaze`/`pupil` | Sama seperti kartun (mata hewan besar, pupil vertikal untuk kucing) | 1:1 — kanal paling aman |
| Alis `raise` | **Telinga tegak ke depan** (waspada/penasaran) | Hewan TIDAK PUNYA alis — telinga menggantikannya |
| Alis `slant` − (marah) | **Telinga rebah ke belakang** (datar) | Semakin marah → semakin rebah |
| Alis `slant` + (sedih) | **Telinga terkulai ke samping** | Droop, bukan tegak |
| Alis `asym` | **Satu telinga miring** (bingung/curiga) | Satu tegak, satu miring |
| Mulut `shape` | Di bawah moncong (bukan di tengah wajah): busur kecil / elips gelap / garis | Mulut hewan lebih kecil & lebih rendah; moncong membatasi lebarnya — `width` dijepit (maks ~0,7) |
| Mulut `open` | Bukaan di bawah moncong (rahang bawah turun) | "o"/teriak = lubang gelap di bawah hidung |
| Kepala `pitch`/`yaw`/`tilt` | Sama (angguk/menoleh/miring) + telinga ikut kepala | 1:1 |
| Kepala `lean` | Condong badan | 1:1 |
| Ekstra `blush` | Pipi di samping moncong | 1:1 |
| Ekstra `tears` | Tetes di bawah mata | 1:1 |
| Ekstra `angerMark` | Tanda marah di pelipis / atas kepala | 1:1 |

Yang TIDAK bisa dipetakan 1:1:
- **Alis tidak ada** → diganti telinga (di atas). Ini pengganti yang
  paling penting — tanpa ini, marah/sedih/bingung hewan tidak terbaca.
- **Mulut dibatasi moncong** → `mouth.width` efektif maks ~0,7; senyum
  lebar hewan = busur pendek + moncong terangkat, bukan mulut selebar wajah.
- **Gigi** → hewan bertaring: `teeth = true` = taring kecil (bukan gigi
  rata) untuk karnivora; herbivora = gigi rata seperti kartun.
- **Hidung hewan ikut ekspresi**: hidung mengerut saat marah (tambah
  kerutan di moncong), hidung basah berkilau saat sedih — opsional,
  bukan bagian peta inti.

**Bukti:** `demo-exprmap.mp4` shot 2 — kepala kucing (`renderers.js`
`buildAnimalHead`) dengan TIGA ekspresi yang sama (senang → kaget →
marah) dari peta yang sama dengan shot 1.

### 3.3 Format lain (singkat)

| Format | Yang 1:1 | Yang diganti |
|---|---|---|
| Manusia realistis | Semua kanal (mata/alis/mulut/kepala) | Alis & mulut = blendshape, bukan geometri; `open`/`width`/`corner` = bobot blendshape; kedip = blendshape kelopak |
| Robot / mecha | Mata = panel/lampu (bukaan = tinggi celah, pupil = titik cahaya); mulut = display/lubang | Alis = antena/sirip (naik/turun = raise, miring = slant); blush/tears TIDAK ADA (ganti lampu status / uap) |
| Boneka / maskot kain | Mata = kancing/manik; mulut = jahitan | Alis = jahitan alis; `open` = jahitan membuka (resleting mulut); tilt/lean tetap |
| 2D flat (storytime) | Semua kanal = bentuk 2D (elips/busur/garis) | Sama seperti kartun 3D, tanpa dimensi Z — `gaze` = posisi pupil 2D |

---

## 4. Cara pakai peta (kode)

```js
import { universalOf, universalAtLevel, smoothUniversal } from "./expressions/map.js";
import { buildCartoonHead, buildAnimalHead } from "./expressions/renderers.js";

// Satu ekspresi (spesifikasi abstrak):
const marah = universalOf("rage");
//   -> { eyes: { shape: "squint", open: 0.35, ... }, brows: { slant: -1, ... },
//        mouth: { shape: "shout", open: 0.9, teeth: true }, ... }

// Intensitas (level pecahan):
const kaget25 = universalAtLevel("surprise", 2.5); // antara level 2 dan 3

// Timeline halus (seperti smoothExpr, tanpa PNG):
const s = smoothUniversal(T, [[0, "smileWide"], [1, "shockBig"], [2, "rage"]],
  { micro: [[0.5, "blink", 0.12]] });

// Terapkan ke kepala format apa pun (kepala yang sama API-nya):
const kartun = buildCartoonHead();
const kucing = buildAnimalHead();
kartun.apply(s);
kucing.apply(s); // ekspresi yang sama, wujud berbeda
```

**Membuat renderer format baru:** buat builder yang mengembalikan
`{ group, apply(spec) }` — `apply` membaca `spec.eyes/brows/mouth/head/
extras` (lihat `renderers.js` sebagai contoh — `applyEyes`/`applyMouth`/
`applyExtras`/`applyHeadPose`). Jangan membaca nama file PNG.

---

## 5. Yang masih belum bisa direplikasi (jujur)

- **Morphing wajah** — peta ini mendefinisikan POSE ekspresi, bukan
  bagaimana daging wajah berdeformasi. Transisi masih lerp angka +
  kedip menutupi pergantian (seperti `smoothExpr`), bukan morphing
  geometri sesungguhnya.
- **Suara / mulut bicara** — peta ini untuk ekspresi diam. Mulut bicara
  (siklus mulut "talk" Fase 3) belum dipetakan ke parameter universal
  (bentuk mulut per fonem) — itu pekerjaan lanjutan.
- **Alis hewan non-telinga** — hewan tanpa telinga menonjol (mis. ikan,
  burung berparuh) tidak punya pengganti alis yang jelas; butuh
  pemetaan khusus per spesies (mis. jambul, sirip).
- **Kulit/tekstur ekspresi** — kerutan dahi, urat, dan perubahan warna
  kulit saat marah/malu belum jadi parameter (baru `blush`/`angerMark`).
- **Lengan `arms`** — baru petunjuk kasar (`rest`/`shocked`/`hips`/
  `think`); pose lengan lengkap belum dipetakan.
