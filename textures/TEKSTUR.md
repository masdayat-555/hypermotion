# TEKSTUR — Panduan Mendalam (Patokan Bikin Aset)

> Dokumen ini adalah patokan tekstur untuk semua aset HyperFrames.
> Ditulis setelah koreksi Dayat atas demo-v6 (8 Des 2026): "Masih salah, itu
> bukan tekstur. Itu cuma pola mozaik. Kalo tekstur itu ada naik turun
> permukaan, bisa acak bisa pattern. Bisa keliatan kasar."
> Semua klaim di sini DIVERIFIKASI dari frame render (bukan dari teori):
> demo-v6 (gagal — cuma pola warna) vs demo-v6b (lolos — relief nyata).

---

## 1. Apa itu tekstur (definisi kerja)

**Tekstur = variasi NAIK-TURUN permukaan (relief) yang berinteraksi dengan
cahaya.** Bukan warna, bukan gambar, bukan pola 2D yang ditempel.

- Pola warna (albedo) hanya memberi TAHU mata "ini batu / ini kayu" —
  ia bercerita lewat WARNA.
- Relief memberi TAHU mata "ini KASAR / ini HALUS" — ia bercerita lewat
  CAHAYA (tonjolan menangkap cahaya, lekukan menahan bayangan) dan lewat
  SILUET (permukaan kasar tidak lagi bulat sempurna).
- Sebuah bola yang dicat motif batu TETAP bola licin. Sebuah bola yang
  permukaannya bergelombang seperti batu ADALAH batu (secara visual).

**Rumus singkat:** tekstur = relief + cahaya + siluet. Hilang satu,
bukan tekstur.

---

## 2. Ciri-ciri tekstur (yang membedakan dari sekadar pola warna)

| # | Ciri | Tekstur BENAR | Pola PALSU (cuma warna) |
|---|------|---------------|--------------------------|
| 1 | **Relief naik-turun** | Ada variasi ketinggian permukaan yang nyata (bump/normal/displacement) | Permukaan datar, ketinggian nol di mana-mana |
| 2 | **Interaksi dengan cahaya** | Tonjolan terang di sisi cahaya, lekukan gelap (bayangan kecil); highlight pecah mengikuti relief | Pencahayaan seragam seperti bola licin; highlight utuh |
| 3 | **Siluet tidak mulus** | Tekstur kasar membuat tepi objek bergelombang (kasar, berpori, genteng) | Siluet bulat/licin sempurna walau motifnya "kasar" |
| 4 | **Terbaca dari berbagai sudut** | Diputar sedikit, relief ikut berubah (highlight bergeser, bayangan berpindah) | Diputar, motifnya ikut berputar seperti stiker — tidak ada perubahan cahaya |
| 5 | **Pantulan pecah** | Permukaan kasar memecah pantulan (roughness bervariasi mengikuti relief) | Pantulan utuh dan seragam |
| 6 | **Konsisten dengan material** | Relief-nya masuk akal untuk bahannya (bata = datar + nat; kayu = alur searah; pasir = butir rapat) | Motif acak yang tidak cocok dengan bahan yang diklaim |
| 7 | **Skala yang benar** | Ukuran tonjolan proporsional dengan objek (butir pasir kecil, batu besar) | Tonjolan terlalu besar/kecil sampai tidak masuk akal |

**Tes 1 detik:** tutup mata sejenak, buka, lihat SATU frame diam.
Kalau yang terbaca "bola licin bermotif" — itu pola, bukan tekstur.
Kalau yang terbaca "permukaan kasar/berlubang/beralur" — itu tekstur.

---

## 3. Syarat-syarat tekstur (supaya layak disebut bertekstur)

1. **Ada variasi ketinggian permukaan.** Minimal ada bump/normal map yang
   sesuai polanya; untuk tekstur kasar WAJIB ada displacement (geometri).
2. **Ada interaksi dengan cahaya.** Relief harus menghasilkan terang-gelap
   kecil (bayangan tonjolan/lekukan). Tanpa ini, relief tidak terlihat.
3. **Terbaca dalam satu frame diam.** Bukan cuma saat bergerak/animasi.
   (Animasi/rotasi BOLEH membantu, tapi tidak boleh jadi satu-satunya bukti.)
4. **Konsisten di seluruh permukaan.** Tidak ada area licin yang tidak
   disengaja (kecuali memang disengaja, mis. bagian yang aus/terpoles).
5. **Sesuai skala dan bahan.** Butir vs tonjolan proporsional dengan objek;
   arah relief sesuai bahannya (serat kayu searah, anyaman berselang-seling).
6. **Tidak merusak bentuk dasar.** Siluet dasar objek tetap terbaca
   (bola tetap bola, genteng tetap genteng) — relief menambah, bukan
   menghancurkan bentuk.
7. **Tidak ada artefak.** Tidak ada seam (sambungan yang terlihat),
   stretching di kutub, atau pola yang tiba-tiba terpotong.

---

## 4. SYARAT WAJIB (non-negotiable — checklist sebelum aset dinyatakan selesai)

> Checklist ini DIPAKAI untuk memverifikasi demo-v6b (lihat §8).
> Satu saja tidak tercentang = aset BELUM selesai, perbaiki dulu.

- [ ] **W1 — Relief nyata, bukan cuma warna.** Ada bump/normal/displacement
  map yang SESUAI polanya. Map warna saja = GAGAL (pelajaran demo-v6).
- [ ] **W2 — Kelihatan kasar/halusnya dalam satu frame diam.** Orang yang
  baru lihat sekali langsung bisa bilang "ini kasar" / "ini halus" /
  "ini berlubang" — tanpa penjelasan.
- [ ] **W3 — Siluet berubah untuk tekstur kasar.** Tekstur kasar (kasar,
  berpori, genteng, batu) HARUS membuat tepi objek bergelombang.
  (Pengecualian: tekstur yang memang datar — ubin, kayu, plester — siluet
  boleh tetap bulat, tapi W2 dan W4 harus lolos.)
- [ ] **W4 — Pantulan pecah untuk permukaan kasar.** Highlight tidak utuh;
  ada variasi terang-gelap kecil mengikuti relief (roughness map).
- [ ] **W5 — Konsisten di seluruh permukaan.** Relief merata; tidak ada
  bercak licin/datar yang tidak disengaja.
- [ ] **W6 — Lolos cek dari 2 arah cahaya.** Relief terlihat baik dengan
  cahaya depan (default) MAUPUN cahaya menyamping (raking). Cahaya
  menyamping adalah tes paling jujur: relief yang lemah hilang di cahaya
  depan, tapi ketahuan di cahaya menyamping — dan sebaliknya, relief yang
  benar terlihat di keduanya.
- [ ] **W7 — Tidak ada artefak.** Tidak ada seam, kutub yang mekar,
  stretching, atau pola terpotong.
- [ ] **W8 — Arah relief benar (tidak terbalik).** Tonjolan terlihat
  seperti tonjolan (terang di sisi cahaya), lubang terlihat seperti
  lubang (gelap). Kalau tonjolan terlihat seperti lubang, tanda normal
  map terbalik — balik tandanya, jangan lanjut.

---

## 5. Jenis-jenis tekstur + syarat masing-masing

> "Relief" di bawah ini = medan ketinggian (height field) yang dipakai
> `textures/relief.js`. `disp` = skala displacement (satuan dunia, R bola
> demo = 1,1). `seg` = segmen geometri bola (displacement butuh verteks).

| Jenis | Ciri khas | Relief | Syarat wajib khusus |
|-------|-----------|--------|---------------------|
| **Kasar** | Tonjolan BESAR acak (batu, karang) | Kubah besar acak, nat rendah; disp 0,14; seg 96×64 | Siluet HARUS bergelombang jelas (W3); tonjolan terbaca sebagai batu, bukan jerawat |
| **Halus** | Permukaan rata, nyaris tanpa relief | Tidak ada displacement; hanya roughness rendah | Siluet bulat sempurna; highlight lembut dan utuh; JANGAN beri relief (halus = tidak ada tonjolan) |
| **Berbutir** | Butiran kecil RAPAT (pasir, gula) | Kubah kecil rapat (44×44); disp 0,035; seg 96×64 | Butir terbaca satu per satu di jarak dekat; tidak boleh terlihat seperti pola titik datar (W1) |
| **Berserat** | Alur/garis MEMANJANG searah (kayu, serat) | Alur menjorok di batas papan + serat memanjang; disp 0,07; seg 96×64 | Alur HARUS searah dan kontinu (bukan acak); alur terbaca sebagai lekukan, bukan garis warna |
| **Berpori** | Lubang-lubang (batu bata, spons, karang) | Dataran + nat menjorok + lubang (pori); disp 0,07; seg 96×64 | Lubang terbaca sebagai CEKUNGAN (gelap, ke dalam), bukan bintik hitam datar |
| **Berbulu** | Serabut halus rapat (rumput, bulu, karpet) | Noise rapat dipertajam (puncak mikro); disp 0,045; seg 96×64 | Permukaan terlihat "fuzzy" — banyak variasi mikro; tidak boleh terlihat seperti noise warna |
| **Basah** | Mengkilap + riak (air, permukaan basah) | Riak (normal map bergerak); roughness 0,12; transparan | Harus MENGKILAP (roughness rendah) + riak terlihat bergerak; kering = gagal |
| **Licin** | Rata + memantul (keramik, kaca, logam poles) | Tidak ada displacement; roughness rendah | Highlight tajam dan utuh; siluet bulat sempurna; JANGAN beri relief |
| **Matte/doff** | Rata + tidak memantul (kertas, kain, dinding) | Tidak ada displacement; roughness ~1 | Tidak ada highlight tajam; permukaan "menyerap" cahaya |
| **Glossy** | Rata + sangat memantul (plastik kilap, pernis) | Tidak ada displacement; roughness ~0,15 | Highlight terang dan tajam; pantulan jelas |
| **Ubin** | Kotak beraturan + nat (keramik, lantai) | Dataran ubin + nat sempit menjorok; disp 0,06; seg 96×64 | Nat HARUS menjorok ke dalam (W1) — bukan cuma garis warna; tiap ubin terangkat dengan bevel |
| **Genteng** | Baris tumpang tindih (atap) | Setengah-kubah per genteng + tumpang tindih antar baris; disp 0,09; seg 96×64 | Tumpang tindih terbaca (baris atas menutupi bawah); siluet bergelombang di tepi |
| **Plester** | Hampir rata, noise halus (dinding) | Noise amplitudo kecil; disp 0,02; seg 64×48 | Relief SANGAT halus — terasa hidup tapi tidak kasar; jangan berlebihan |
| **Karpet** | Anyaman berselang-seling (tenun, permadani) | Kotak anyaman + serat halus; disp 0,04; seg 96×64 | Pola anyaman HARUS berselang-seling (bukan grid biasa); serat rapat |

**Dua sumbu (jangan dicampur):**
- **FINISH** = kekilapan (roughness/metalness): matte, halus, glossy,
  licin mengkilap. Soal KILAP — permukaan boleh tetap licin.
- **TEKSTUR** = relief permukaan (naik-turun): kasar, berbutir, berserat,
  berpori, berbulu, ubin, genteng, dll. Soal BENTUK permukaan.
- Klaim lama "roughness-lah yang paling menentukan kasar/halus" adalah
  SALAH dan dicabut (demo-v6 membuktikannya: roughness 0,85 + pola warna
  tetap terlihat LICIN). Roughness mengatur kilap; relief mengatur kasar.

---

## 6. Cara kerja relief di Three.js (yang dipakai proyek ini)

Satu **medan ketinggian** (height field, 0..1) per pola → tiga peta:

| Peta | Fungsi | Catatan |
|------|--------|---------|
| **normalMap** | Relief MIKRO (per-piksel): tonjolan menangkap cahaya, lekukan menahan bayangan | Diturunkan dari height via Sobel. Tanda HARUS diverifikasi dari frame (lihat W8): bila tonjolan terlihat seperti lubang, balik tanda (`NORMAL_SIGN`). Di proyek ini: R = 128 − gx·s, G = 128 + gy·s (sudah terverifikasi benar di demo-v6b). |
| **displacementMap** | Relief MAKRO (geometri): verteks digeser mengikuti height → SILUET ikut berubah | Butuh geometri ber-segmen tinggi (96×64 untuk pola kasar). `displacementBias = −scale/2` supaya height 0,5 = netral (tonjolan + lubang). |
| **roughnessMap** | Pantulan pecah: tonjolan lebih kasar dari lekukan | Height dipetakan ulang ke 0,62..1,0 (lekukan tetap cukup kasar, tidak jadi mengkilap). |
| **bumpMap** | — | TIDAK dipakai: bila normalMap ada, bumpMap diabaikan shader. |

**Pembagian kerja (praktik PBR):**
- displacement = MAKRO (tonjolan besar: batu, genteng, bata, ubin, alur).
- normal map = MIKRO (butir halus, serat, bulu, pori — terlalu rapat
  untuk diwakili geometri).

**Syarat teknis medan ketinggian:**
- Deterministik + seeded (hash posisi, bukan rng berurutan) — hasil sama
  setiap render.
- Tileable di sumbu U (h(0,v) = h(1,v)) — tanpa seam di sambungan bola.
- Diredam ke netral (0,5) di dekat kutub v=0 — semua verteks kutub bola
  berbagi satu posisi; bila height di sana bervariasi, kutubnya mekar
  seperti mahkota.
- Selaras dengan map warna: grid height = grid pelukis warna × rep,
  supaya tonjolan duduk DI ATAS batunya (bukan di nat-nya).
- Warna + relief memakai `rep` yang SAMA (di demo: [1,1] supaya pola
  BESAR dan relief terbaca).

---

## 7. Cara verifikasi (cek tekstur sudah benar atau belum)

> Urutan cek: murah → mahal. Jangan render penuh sebelum snapshot lolos.

1. **Cek frame diam (snapshot).** Satu frame per shot. Terapkan W2:
   sekali lihat, langsung terbaca kasar/halus/berlubang/beralur atau tidak?
   Kalau perlu penjelasan panjang, GAGAL.
2. **Cek siluet.** Lihat tepi objek: tekstur kasar HARUS membuat tepi
   bergelombang (W3). Perbesar frame bila perlu.
3. **Cek dari 2 arah cahaya.** Cahaya depan (default) + cahaya menyamping
   (raking, matahari rendah dari samping). Relief yang benar terlihat di
   keduanya (W6). Di demo: shot POLA/KHUSUS memakai matahari rendah dari
   kiri-depan `[-1, 0.22, 0.45]` supaya tonjolan menimbulkan bayangan kecil.
4. **Cek putaran.** Putar objek pelan (di demo: 0,25 rad/dtk): relief yang
   nyata ikut berubah (highlight bergeser, bayangan berpindah); pola datar
   hanya berputar seperti stiker.
5. **Cek pantulan.** Highlight harus pecah mengikuti relief (W4), bukan
   utuh seperti bola licin.
6. **Cek arah relief (W8).** Tonjolan terang di sisi cahaya = benar.
   Tonjolan gelap di sisi cahaya (terlihat seperti lubang) = tanda normal
   map terbalik — balik `NORMAL_SIGN`.
7. **Cek konsistensi + artefak.** Seluruh permukaan merata (W5); tidak ada
   seam/kutub mekar/stretching (W7).
8. **Bandingkan dengan referensi nyata.** Foto batu/kayu/kain asli:
   apakah relief kita punya karakter yang sama (ukuran tonjolan, arah
   serat, kedalaman lubang)?

**Jebakan yang sudah terjadi (jangan diulang):**
- Hanya cek dari kode ("sudah ada map-nya") tanpa cek frame → demo-v6.
- Cek dengan cahaya depan saja → relief lemah lolos, ketahuan di video.
- Percaya caption/label, bukan bola yang terlihat → bug shot-switching
  (semua frame menampilkan bola KHUSUS; lihat §9).

---

## 8. Verifikasi demo-v6b (checklist syarat wajib, 8 Des 2026)

> Frame: snapshot `--at 21.5,24.5,27.5` (FINISH/POLA/KHUSUS).
> Perbandingan v6 → v6b ada di laporan perbaikan.

| # | Syarat | Hasil v6b | Bukti |
|---|--------|-----------|-------|
| W1 | Relief nyata, bukan cuma warna | ✅ LOLOS | `textures/relief.js`: height field → normal + displacement + roughness map per pola |
| W2 | Terbaca dalam satu frame diam | ✅ LOLOS | kasar = gumpalan batu besar; berbutir = butir rapat; berpori = lubang; ubin = nat menjorok — semua terbaca sekali lihat |
| W3 | Siluet berubah (tekstur kasar) | ✅ LOLOS | kasar: siluet sangat bergelombang; berpori: tepi bergelombang; berbutir/berbulu: tepi sedikit kasar. (ubin/berserat: siluet tetap bulat — BENAR untuk jenisnya, W2+W4 lolos) |
| W4 | Pantulan pecah | ✅ LOLOS | kasar/berbutir/berpori: highlight pecah mengikuti tonjolan; ubin: highlight per ubin |
| W5 | Konsisten di seluruh permukaan | ✅ LOLOS | Relief merata di semua bola; tidak ada bercak licin |
| W6 | Lolos 2 arah cahaya | ✅ LOLOS | Cahaya depan (FINISH) + raking kiri-depan (POLA/KHUSUS): relief terlihat di keduanya |
| W7 | Tidak ada artefak | ✅ LOLOS | Tidak ada seam; kutub rata (poleFade); tidak ada stretching |
| W8 | Arah relief benar | ✅ LOLOS | Tonjolan terang di sisi cahaya (kiri), gelap di sisi jauh — tanda normal map BENAR (R = 128 − gx·s, G = 128 + gy·s) |

**Catatan jujur (yang masih sulit):**
- **berserat** — relief paling lemah dari semua pola: alur terbaca sebagai
  lekukan (garis gelap + highlight di tepi atas papan), tapi siluet tetap
  bulat sempurna dan serat halusnya hampir tidak terlihat. Sudah diperkuat
  (alur dilebarkan, disp 0,05 → 0,07) dan lolos W2, tapi tetap yang
  paling tipis. Sebab: alur kayu memang relief DANGKAL dan SEARAH — tidak
  bisa dibuat sedramatis batu tanpa terlihat salah. Diterima apa adanya.
- **berbutir** — butirnya membentuk grid yang cukup teratur (kolom
  vertikal terlihat). Masih terbaca sebagai butir, tapi butir pasir asli
  lebih acak. Peningkatan ke depan: jitter posisi butir lebih besar.
- **plester / karpet / genteng** — TIDAK tampil di demo (hanya 12 dari 17
  preset yang masuk 3 shot). Relief-nya sudah dibangun (height field +
  material), tapi BELUM diverifikasi dari frame. Jangan klaim lolos
  sebelum masuk demo dan dicek seperti di atas.

---

## 9. Bug yang ditemukan saat perbaikan ini (di luar tekstur)

**Bug shot-switching di snapshot (komposisi textures):** semua frame
snapshot menampilkan bola shot TERAKHIR (KHUSUS) padahal caption-nya
FINISH/POLA/KHUSUS. Penyebab: (1) mode waktu diputuskan STICKY dari seek
pertama, dan (2) `renderAt(START)` di akhir `build()` TIDAK PERNAH jalan
karena guard `if (!built) return` (built baru true SESUDAH renderAt
dipanggil) — jadi seek "priming" kecil (t=0) mengunci mode ke "local",
lalu semua seek global dibaca sebagai waktu lokal → `shotAt` selalu
mengembalikan shot terakhir. Perbaikan (`compositions/textures.html`):
deteksi waktu dilakukan PER SEEK (`t >= START` → global, `t < START` →
lokal — benar karena START=20 > END=9, rentang tidak tumpang tindih) dan
`built = true` dipindah SEBELUM `renderAt(START)`. Kemungkinan bug yang
sama ada di komposisi lain (forms/expressions memakai pola sticky yang
sama) — itu di luar scope perbaikan ini, dicatat di sini supaya tidak
lupa. **Pelajaran:** jangan percaya label/caption — cek BOLA yang
terlihat di frame; dan jangan percaya "sudah di-render" dari kode —
cek frame-nya.
