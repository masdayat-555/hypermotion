# HyperMotion — Animasi 3D Vertikal dari Kode + Grammar Editing Shorts

> ## Kreativitas dulu — baca ini sebelum aturan apa pun
>
> **AI agent yang memakai skill ini DIPERBOLEHKAN — bahkan DIDORONG — berinisiatif.**
> Buat aset baru, tambah shot, ubah contoh, susun ulang adegan, coba gaya yang tidak ada di
> sini, menyimpang dari pola di bawah — **selama kamu yakin itu membuat video jadi LEBIH BAGUS**.
> Skill ini adalah **panduan, bukan penghalang kreativitas**. Aturan-aturan di bawah adalah apa
> yang terbukti berhasil di video yang sudah tayang dan diukur — bukan pagar yang tidak boleh
> dilangkahi. Kalau kamu (Claude, Gemini, GPT, model berbayar apa pun) punya ide yang lebih baik
> dari contoh di sini, **pakai idemu dan buktikan di snapshot/render**. Kreativitas yang membuat
> video lebih bagus selalu menang atas kepatuhan buta pada contoh.
>
> Satu-satunya yang tidak boleh dilanggar adalah **kontrak render** (§10) dan **cek QA** (§11)
> — itu bukan soal gaya, itu soal video yang benar-benar jadi dan tidak ada blunder yang
> memalukan. Sisanya: berinisiatiflah.

Skill ini adalah **satu pintu masuk** untuk membuat film pendek vertikal 9:16
(Shorts/TikTok/Reels) dengan HyperMotion: **grammar editing** (apa yang membuat video terasa
standar pasar, dipetik dari studi video yang terbukti) memerintah, **mesin HyperMotion**
(framework animasi 3D dari kode) melaksanakan. Jangan balik: jangan biarkan keterbatasan
mesin memangkas grammar.

- **Grammar** (§3, §11): aturan editing Shorts — bahan, planting/payoff, ritme, hook,
  teks kinetik, audio, retensi, audit pra-render. Dipetik dari studi video pasar
  (lihat Lampiran D).
- **Mesin** (§4–§10): HyperMotion — engine Three.js imperatif, preset bentuk/ekspresi/
  tekstur, efek, dunia, render deterministik.
- **Inventaris** (Lampiran A): `ASSET_MAP.md` adalah sumber kebenaran tunggal untuk apa yang
  ada di repo ini. **Dokumentasi latihan** (narasi Fase 1–4 + verifikasi + kejujuran gap):
  `README.md`.

## 0. PETA — cari aturan per tahap kerja

| Tahap | Bab |
|---|---|
| Pintu masuk seluruh ekosistem video motion (skill induk) | Skill `motion` — `~/workspace/custom-skills/motion/SKILL.md` |
| Mau mulai / proyek baru | §2 Quickstart |
| Merencanakan video (bahan, cerita, hook) | §3.1–§3.4, §3.9 |
| Menulis shot / membangun film | §4 Film |
| Karakter & ekspresi | §5 Avatar & Ekspresi |
| Bentuk & material (cair/kental/kenyal/gemoy) | §6 Bentuk & Material |
| Tekstur permukaan | §7 Tekstur |
| Efek (asap/cahaya/debu) & arah cahaya | §8 Efek & Cahaya |
| Dunia & set | §9 Dunia & Set |
| Render & verifikasi | §10 Render & Verifikasi |
| Audit sebelum render (cek akal sehat) | §11 QA |
| Yang belum bisa / batas | §12 Batas |
| Cari aset yang ada | Lampiran A → `ASSET_MAP.md` |
| Mau 2D, 3D, atau kombinasi (jalur + gaya) | `PETA-2D-3D.md` |
| Bukti empiris (studi pasar) | Lampiran D Bank |
| Menambah pelajaran baru ke skill ini | Lampiran E Berkontribusi |

## 1. KONSEP — apa itu HyperMotion

HyperMotion adalah framework animasi 3D berbasis kode untuk film pendek vertikal 9:16,
dibangun di atas HyperFrames (tanpa React):

- **Stack:** HyperFrames + Three.js 0.186.1 imperatif (ES module).
- **Gaya:** avatar balok plastik ekspresif (wajah stiker), set 3D sinematik, potongan kamera
  keras (hard-cut) per frasa voice-over, punch-in zoom, handheld jitter, caption tersinkron
  audio.
- **Isi repo:** `engine/` (mesin 3D), `films/` (film + shot), `compositions/` (komposisi
  render), `forms/` (preset bentuk/material), `expressions/` (preset ekspresi),
  `textures/` (preset tekstur), `assets/` (wajah, font, vendor), `out/` (video demo).
- **Determinisme (wajib):** semua animasi adalah fungsi murni dari waktu `t` — tanpa
  `requestAnimationFrame`, `Date.now()`, timer, atau `Math.random()` tanpa seed (pakai
  PRNG seed `mulberry32`). Setiap render frame yang sama menghasilkan gambar yang sama.
  Ini yang membuat snapshot, render ulang, dan verifikasi bisa dipercaya.
- **Pola preset (berlaku untuk forms, expressions, textures):** preset = nilai default
  yang **langsung pakai** + parameter **terbuka** (bisa diubah) + bisa **di-skala**
  (kecil ↔ besar, level 1–5). Jangan bikin modul sekali pakai — bikin preset.
- **Pola builder:** setiap builder mengembalikan `{ group, update(t) }` — deterministik,
  murni fungsi `t`.

**Prinsip kerja skill ini:** grammar (§3) memutuskan APA yang dibuat; mesin (§4–§10)
menentukan BAGAIMANA membuatnya. Kalau grammar menuntut sesuatu yang mesin belum bisa,
catat sebagai batas (§12) — jangan diam-diam menurunkan standar grammar.

## 2. QUICKSTART — proyek baru / film baru

**Prasyarat:** Node.js 22+, FFmpeg, HyperFrames CLI (`npx hyperframes`).

```bash
cd hypermotion
npx hyperframes check --json            # gate: harus ok=true, 0 error
npx hyperframes snapshot --at 0.5,2.5,4.5   # lihat frame PNG sebelum render
npx hyperframes render --quality draft --strict -o out/film-baru.mp4
ffprobe out/film-baru.mp4               # verifikasi: 1080×1920, 30 fps, durasi
```

**Film baru = duplikasi film demo, bukan dari nol:**
1. Duplikasi `films/demo.js` → `films/<nama>.js` (tulis ShotDef + `buildWorld` sendiri,
   pakai helper engine yang sama).
2. Duplikasi `compositions/demo.html` → ganti import film + `buildReady` key + id caption.
3. Tambahkan host di `index.html` (showreel).
4. Ulangi langkah check → snapshot (dilihat) → render → decode frame → bandingkan
   dengan snapshot.

**Iterasi via snapshot dulu, render penuh hanya untuk final.** Render di software GPU
lambat (~2 menit per detik video). Jangan render penuh untuk mencoba-coba.

## 3. GRAMMAR EDITING — apa yang membuat video terasa standar pasar

Grammar ini dipetik dari studi video yang sudah terbukti (angka terukur, lihat Lampiran D),
bukan dari teori. Grammar memerintah; mesin melaksanakan.

### 3.1 Bahan dulu, motion belakangan

Motion bagus di atas bahan yang sedikit tetap kelihatan kosong. **Sebelum menulis kode
animasi, buat inventaris aset per film** (karakter + varian ekspresi, latar/lokasi,
properti, kartu UI/bukti, efek) dan hitung: target minimal **~50 elemen berbeda untuk
video ~2 menit** (referensi: ~70–85 elemen dalam 159 dtk, ~35–45 cut, teks kinetik
berganti tiap ~1 dtk). Aset boleh dipakai ulang — kekayaan datang dari **SATU dunia
visual yang konsisten** (lokasi sama, pencahayaan siang/senja/malam berbeda), bukan lokasi
baru tiap shot.

**Pengecualian format "cara kerja":** SATU diagram/model kelas atas + kamera kontinu
(push-in/dive/orbit/tracking, 1 hard cut dalam 29 dtk) bisa menggantikan banyak aset —
bahan = kedalaman eksploitasi satu objek, bukan hanya jumlah. Tapi format itu tanpa
planting/payoff/klimaks kuat — kalahkan dengan menambahkannya, jangan meniru mentah-mentah.

Bedakan dua inventaris: **inventaris per film** (aturan ini — apa yang ada di video ini)
vs **inventaris sistem** (`ASSET_MAP.md` — apa yang ada di framework). Keduanya perlu.

### 3.2 Planting & payoff, klimaks visual, struktur 3 babak

- **Planting & payoff:** tanam petunjuk visual SEBELUM dijelaskan — detail latar yang
  nantinya jadi bukti klimaks. Penonton harus bisa "menebak" sebelum jawaban dibuka.
  Tanpa planting, klimaks terasa datang tiba-tiba.
- **Klimaks harus VISUAL + resolusi simetris:** pembuktian lewat SATU gambar yang
  menyelesaikan konflik, bukan argumen panjang. Penutup simetris dengan pembuka: masalah
  yang sama dibuka dan ditutup (angka awal vs akhir berubah).
- **Struktur 3 babak (storytime):** tuduhan/konflik → penderitaan/isolasi → investigasi +
  pembalikan → resolusi. Tiap babak punya "bukti" visualnya sendiri. Untuk Shorts
  pengetahuan, struktur "3 fakta" tetap, dengan planting/payoff/klimaks diterapkan per fakta.
- **Struktur = janji → ketegangan → payoff:** hook = janji (0–3 dtk, spill fakta);
  badan = ketegangan yang naik; twist di ~70% durasi; penutup = payoff, bukan rangkuman
  panjang.

### 3.3 Ritme — jangan ada frame diam

Cut tiap ~4 dtk + teks kinetik tiap ~1 dtk + selalu ada elemen yang bergerak/berkedip.
Mata penonton tidak boleh diberi frame diam lebih dari 1–2 detik. **Yang wajib adalah
tidak ada frame diam >1–2 dtk — bukan jumlah cutnya.** Perubahan pose/ekspresi/skala shot
tiap ~1 dtk adalah cara lain yang sah (bukti: 0–15 dtk tanpa cut sama sekali, tapi pose
berubah tiap ~1 dtk + squash-stretch, tidak ada frame diam). **Audit ritme harus mengukur
PERUBAHAN VISUAL per detik, bukan hanya menghitung cut** (lihat §11, cek retensi).

**Mesin ritme HyperMotion** (apa yang bisa menggerakkan frame): pergantian pose
(`idle`/`cheer`/`think`/…), pergantian ekspresi (§5), kedip (`blinkOn`), punch-in kamera,
gerak kamera, teks kinetik, efek (asap/debu/kilau). Kalau tidak ada yang bergerak,
tambahkan salah satunya — jangan biarkan frame diam.

**Jeda hitam / dip-to-black butuh jembatan audio:** kalau pakai dip-to-black, jangan
matikan audio bersamaan — musik/SFX harus menjembatani, kalau tidak jedanya terasa mati.

### 3.4 Hook 3 detik pertama VISUAL, bukan janji

Konfliknya **terlihat di frame pertama**, bukan diceritakan. Pola potongan 0–3 dtk:
- **0,0–0,3 dtk:** frame pertama = konflik/fakta TERLIHAT + musik 100% + SATU SFX
  riser/whoosh; kata pertama VO masuk paling lambat di 0,3 dtk (dead air di awal =
  kebocoran retensi #1). Jangan ada fade-in lambat, logo, atau intro.
- **0,3–1,0 dtk:** punch-in visual — subjek SUDAH close-up (CU/MS, 60–70% lebar frame)
  atau zoom-in cepat; teks kinetik kata pertama di 0,5 dtk.
- **1,0–3,0 dtk:** kalimat hook VO selesai (fakta paling mengejutkan di-spill, bukan
  janji); cut pertama di ~2–3 dtk (ganti ukuran shot/sudut).
- **Yang TIDAK BOLEH di 0–3 dtk:** sapaan ("Halo guys"), logo channel, musik tanpa gambar
  konflik, VO scene-setting tanpa fakta.

### 3.5 Teks kinetik & caption

**Default (aman tayang):** sans-serif tebal, **putih + outline hitam tebal**, huruf kecil,
**2–4 kata per kemunculan, tengah-bawah**. Fungsinya penekanan kata kunci (BUKAN transkrip
penuh) — video tetap bisa diikuti dalam keadaan mute. Kata/frasa berganti mengikuti VO,
tiap ~1 dtk.

**Gaya asli HyperMotion (alternatif):** caption satu kata, **kuning `#ffd21f` + stroke
gelap**, di **69% tinggi frame**, pop 0,12 dtk di tiap awal kata. Ini gaya asli film demo
HyperMotion — boleh dipakai, tapi perhatikan: posisi 69% memicu warning safe-zone
(caption bisa tertutup UI aplikasi di tepi bawah). Default tetap putih tengah-bawah
kecuali kamu sengaja memakai gaya asli.

**Pengecualian ekstrem:** rekap 100% visual + musik tanpa VO dan tanpa caption BISA viral
— syaratnya IP yang sudah dikenal penonton + musik memikul seluruh emosi + tiap beat
terbaca tanpa kata. Untuk Shorts pengetahuan umum (bukan IP terkenal) JANGAN tiru — tanpa
VO fakta tidak tersampaikan.

**Dua-nada (teks muncul sebelum kata):** teks kinetik yang tampil SEBELUM kata diucapkan
WAJIB dalam keadaan redup (preview) — abu-abu/redup = "belum", penuh = "sudah diucapkan".
Jangan biarkan kata menyala penuh sebelum diucapkan (lihat §11 cek (uu)).

### 3.6 Kartu UI sebagai bukti

Daftar, chat, layar pembayaran, struk, pengumuman — tampilkan sebagai **kartu layar
penuh**. Murah dibuat, sangat meyakinkan: membuat cerita terasa seperti kejadian nyata
(format "screenshot story"). **Setiap babak harus punya minimal satu kartu bukti.**

Di HyperMotion, kartu dibuat sebagai klip DOM `.clip` di komposisi (pola yang sama dengan
caption) — bukan objek 3D.

### 3.7 Audio — hierarki, musik, ducking, SFX, loudness

> **Status di HyperMotion:** grammar audio di sini lengkap; **pipeline VO/audio di
> HyperMotion belum di-port** (demo tanpa suara). Aturan di bawah berlaku untuk mix final
> video — alatnya (DAW / FFmpeg / tool loudness apa pun) pilihanmu.

- **Hierarki suara (tidak boleh dibalik):** (1) VO, (2) SFX yang membawa informasi,
  (3) musik, (4) ambience/room tone. Kalau dua lapis berebut frekuensi yang sama, yang
  kalah DITURUNKAN — jangan pernah menaikkan VO sampai clipping. Tes telinga: speaker HP
  volume sedang — kalau satu kata VO saja tidak jelas, musik masih terlalu keras.
- **Memilih musik (4 saringan, urut):** (1) lisensi — hanya stok bebas lisensi yang
  terverifikasi; jangan lagu trending berhak cipta. (2) tempo = mood: Shorts pengetahuan
  40–50 dtk → 100–130 BPM; edukasi anak → 80–100 BPM, beat jelas. (3) aransemen:
  instrumental TANPA melodi vokal/lead menonjol di 1–4 kHz (daerah konsonan VO).
  (4) struktur: ada intro tenang (untuk hook 0–3 dtk) + minimal satu "drop"/puncak untuk
  klimaks visual. **Satu lagu per video.**
- **Memotong musik di ketukan:** semua titik potong musik HARUS jatuh di kelipatan beat
  (1 beat = 60/BPM detik; idealnya di awal bar/downbeat). Kalau durasi video tidak
  kelipatan bar, potong musik LEBIH PANJANG lalu fade out 2 dtk.
- **Ducking:** musik turun di bawah VO — level statis musik ~15–25 dB di bawah VO;
  saat VO bicara, musik turun TAMBAHAN 6–10 dB; saat jeda VO (>0,5 dtk), musik naik
  kembali ke level statis (bukan 100% — 100% hanya 0,5 dtk pertama hook dan outro).
  Parameter dinamis: attack 10–30 ms, release 300–600 ms (terlalu cepat = "memompa"),
  ratio 3:1–6:1. Potong musik 2–4 dB di 2–3 kHz (Q lebar) — jangan EQ VO untuk
  mengalahkan musik.
- **SFX — hanya 4 momen, maks 5–7 per Shorts 40–50 dtk:** (1) hook 0–3 dtk: SATU SFX
  pembuka (riser/whoosh); (2) punchline/angka kunci: SFX pendek TEPAT di kata
  angka/fakta; (3) transisi babak: whoosh di cut antar babak; (4) aksi di layar yang
  butuh bunyi. Di luar 4 momen: JANGAN tambah SFX. Puncak SFX ≤ puncak VO. Setiap SFX
  harus bisa dijawab "momen apa yang diperkuatnya" — kalau jawabannya "biar ramai",
  hapus. **Dilarang: sorakan/tepuk tangan di akhir video** — akhiri dengan VO/musik
  fade-out saja.
- **Transisi audio:** fade in musik 0,3–0,5 dtk (kecuali hook butuh gebrakan 0 dtk);
  fade out 2 dtk di akhir. **J-cut:** audio babak berikut masuk 0,3–1,5 dtk SEBELUM
  gambar berganti — pakai di setiap pergantian babak. **L-cut:** audio babak lama lanjut
  0,3–1,5 dtk SETELAH gambar berganti (default untuk VO — VO jalan terus, gambar boleh
  ganti kapan saja). Jangan pernah memotong gambar DAN audio di frame yang sama persis
  (terasa "patah") — kecuali smash cut yang disengaja. Jangan biarkan "lubang sunyi"
  (0 absolut) di tengah video.
- **Loudness:** target final **−14 LUFS ±1, TP ≤ −1 dBTP** (standar platform). Rantai:
  VO mentah → gain ke −16 LUFS (tahap antara, headroom mix) → mix → loudnorm two-pass
  ke −14 LUFS, TP −1,5, LRA 11.
- **Cek audio pra-publish (2 menit, setelah render final):** (1) loudness final −14 ±1,
  TP ≤ −1 — gagal = normalisasi ulang. (2) Tidak ada detik hening (garis datar >0,5 dtk
  hanya bila jeda dramatis yang disengaja + dijembatani musik). (3) Uji HP: semua kata
  VO jelas? (4) Uji 3 dtk pertama tanpa suara — hook VISUAL tetap terbaca?
  (5) 0,3 dtk pertama tanpa "letupan", 2 dtk terakhir musik fade-out mulus, tidak ada
  applause setelah kata terakhir. (6) SFX dihitung: ≤7, masing-masing punya momen.
  (7) J/L-cut ada: minimal 1 di tiap pergantian babak.

### 3.8 Penjelasan divisualisasikan, bukan didikte — dan PERSISTEN

Cara kerja sesuatu dijelaskan **sambil kamera bergerak melintasi bendanya yang
sesungguhnya** — penonton "melihat" penjelasannya. **Visual penjelasan jangan hilang
saat masih diperlukan:** ilustrasi/animasi penjelas (balapan, slider, diagram) harus
PERSISTEN selama VO masih membahas topiknya; kalau animasinya lebih pendek dari cue,
freeze frame akhir / loop / jadikan inset sampai cue selesai. Boleh fullscreen. **Jangan
potong ke shot lain di tengah penjelasan.**

### 3.9 Resep format: Short 40–50 dtk

Pendalaman dari §3.2–§3.4 dan §3.10 untuk format 40–50 dtk (VO narasi + teks kinetik +
musik + SFX, 3 fakta/babak). Bukan aturan baru — ini resep operasional yang merujuk ke
aturan dasar.

- **Pattern interrupt (jadwal):** teks kinetik = interrupt kecil, tiap ~1 dtk (denyut
  dasar, jangan pernah berhenti). Interrupt SEDANG tiap 3–4 dtk: cut (ganti ukuran
  shot/sudut/posisi) ATAU perubahan pose/ekspresi/skala. ASL target: 2,5–4 dtk.
  Interrupt BESAR tiap 10–15 dtk (pergantian babak/fakta): ganti SEMUA — ukuran shot +
  sudut + lokasi/latar + musik naik (drop) + SFX transisi + J-cut audio. Total cut
  untuk 45 dtk: ~11–15 cut + 2 interrupt besar. <8 cut = terlalu lambat (swipe);
  >20 cut = terlalu gaduh (fakta tidak sempat terserap).
- **Menahan shot panjang — hanya 3 momen (5–8 dtk, tanpa cut):** (1) Penjelasan yang
  butuh dilihat (§3.8) — diagram/animasi penjelas PERSISTEN. (2) Klimaks visual (§3.2)
  — SATU gambar pembuktian ditahan 3–5 dtk. (3) Momen emosi — reaksi wajah (CU/ECU)
  ditahan 2–4 dtk setelah kalimat emosional. Di luar 3 momen: shot >5 dtk tanpa
  perubahan visual = pelanggaran §3.3. Rumus: 80% shot pendek (2–4 dtk) + 20% shot
  panjang (5–8 dtk, hanya di 3 momen ini).
- **Perangkap swipe (5):** (1) "Lembah" detik 4–8: hook selesai, fakta pertama belum
  panas — obat: fakta pertama = yang ke-2 paling mengejutkan, interrupt besar pertama
  datang LEBIH AWAL (±8–10 dtk). (2) VO tanpa visual baru: VO 5 dtk di atas gambar yang
  sama = swipe — obat: tiap kalimat VO = minimal 1 perubahan visual. (3) Audio mati
  sesaat: detik hening = penonton mengira video selesai — obat: cek RMS/detik + jembatan
  audio. (4) Twist terlalu akhir: twist di ~70%, BUKAN di detik 44 dari 45 — struktur
  45 dtk: hook 0–3, fakta 1 (3–15), fakta 2 (15–28), twist ~30 (±70%), fakta 3/payoff
  (30–42), penutup 1 kalimat kutipan (42–45). (5) Penutup mengulang: penutup = 1 kalimat
  kutipan + musik fade-out, BUKAN rangkuman 3 fakta + ajakan subscribe panjang (ajakan
  subscribe = 1 kalimat, maks 3 dtk).
- **Ritme audio = ritme visual — sinkronisasi 3 lapis:** cut jatuh DI ATAS beat musik +
  SFX punchline jatuh DI ATAS kata kunci VO + teks kinetik berganti MENGIKUTI VO. Tiga
  lapisan harus SATU ritme. Cek (30 dtk): tonton dengan SUARA SAJA (layar mati) — apakah
  ritmenya terasa? Lalu tonton TANPA SUARA (mute) — apakah ritme visualnya terasa? Kalau
  salah satu datar, lapisan itu yang diperbaiki — jangan tambah elemen baru.
- **Metrik cek retensi (sebelum publish):** freeze test per shot (§11) — apakah 1 frame
  itu saja sudah bercerita? Uji 3 detik: tonton hanya 0–3 dtk — apakah penonton baru mau
  lanjut? Kalau ragu, hook diganti, bukan "diperbaiki sedikit". Uji swipe: di detik
  berapa jempol gatal untuk swipe? Detik itu = tempat interrupt besar HARUS dipasang.
  Hitung perubahan visual per detik: total perubahan (cut + ganti teks + ganti
  pose/ekspresi + gerak kamera) ÷ durasi ≥ 1 perubahan/detik rata-rata.

### 3.10 Grammar cut — cut, ritme, continuity

- **Cut adalah default; transisi adalah pengecualian.** Hard cut (potong langsung) =
  bahasa normal video. Transisi (dissolve/wipe/dll.) hanya untuk menandai lompatan
  waktu, pergantian babak, atau flashback — bukan hiasan tiap cut.
- **Jenis cut dan kapan dipakai:** (a) **Jump cut** — potong di tengah shot yang sama,
  pasangkan punch-in 105–115%. (b) **Match on action** — potong di tengah gerakan.
  (c) **Cutaway/insert** — potong sebentar ke detail/bukti lalu kembali (kartu UI §3.6
  adalah cutaway). (d) **Smash cut** — potong mendadak ke kontras total, untuk
  punchline/twist. (e) **Cross-cut** — bolak-balik dua adegan paralel. (f) **J-cut** —
  audio shot berikut masuk DULU 0,3–1,5 dtk. (g) **L-cut** — audio shot lama berlanjut
  0,3–1,5 dtk setelah gambar berganti. J/L-cut = cara termurah membuat edit terasa
  profesional; pakai di tiap pergantian babak.
- **Aturan 180° (garis aksi):** bayangkan garis lurus antara dua subjek yang
  berinteraksi (atau arah gerak subjek). Kamera harus tetap di SATU sisi garis itu —
  kalau melompat ke sisi lain, arah hadap/gerak penonton terbalik dan membingungkan.
- **Ubah ≥2 hal di tiap cut, atau ubah sudut ≥30°.** Cut yang hanya mengubah satu hal
  (mis. zoom sedikit tanpa ganti sudut) terasa seperti glitch, bukan potongan.
- **Pacing = panjang shot rata-rata (ASL) + variasi.** Shorts cepat: ASL 0,8–2 dtk
  (potong tiap 1–2 dtk di adegan aksi/daftar). Storytime: ASL ~4 dtk. Variasi penting:
  shot pendek beruntun lalu satu shot panjang di momen yang tepat (§3.9) — ASL yang
  datar (semua shot sama panjang) terasa monoton walau cepat.
- **Murch Rule of Six — urutan prioritas saat memilih titik cut:** (1) Emosi 51% — cut
  yang paling jujur terhadap emosi momen itu; (2) Cerita 23% — cut yang memajukan cerita;
  (3) Ritme 10%; (4) Eye-trace 7%; (5) Bidang 2D 5%; (6) Ruang 3D 4%. Emosi dan cerita
  mengalahkan teknis — cut yang "benar" secara teknis tapi membunuh emosi adalah cut
  yang salah.
- **Eye-trace: jaga mata penonton di satu tempat.** Saat cut, letakkan focal point shot
  berikut di posisi yang DEKAT dengan focal point shot sebelumnya — mata penonton tidak
  perlu melompat jauh. Kalau focal point melompat ke sudut berlawanan, penonton
  kehilangan jejak.
- **Continuity checklist sebelum render final (versi ringkas — lengkapnya §11):**
  (a) arah cahaya sama antar shot; (b) arah hadap/gerak konsisten (aturan 180°);
  (c) posisi properti tidak melompat tanpa sebab; (d) warna/grade tidak lompat;
  (e) VO tidak terpotong di tengah kata; (f) musik tidak berhenti mendadak di cut
  (potong musik di ketukan, bukan di tengah bar).

## 4. FILM — ShotDef, kamera, caption, look & cahaya

### 4.1 Struktur film

Satu film = daftar **ShotDef** (shot) + `buildWorld` (dunia/set) + caption + VO.
Tiap shot: set, look cahaya, gerak kamera, caption, dan update per frame.
Pola: duplikasi `films/demo.js` (lihat §2), lalu tulis ShotDef sendiri.

**Aturan shot:** tokoh utama ≥ 1 perubahan pose atau ekspresi per shot. Ekspresi berganti
tepat di kata VO yang relevan (bukan di tengah kata); jeda antar pergantian ≥ 0,3 dtk
supaya tiap ekspresi sempat terbaca.

### 4.2 Kamera

- **Hard-cut per frasa VO** adalah bahasa default; **punch-in zoom** di kata kunci;
  **handheld jitter** pelan untuk rasa hidup (jangan berlebihan — jitter yang terlalu
  besar membuat penonton mabuk).
- **Kamera kontinu** (push-in/dive/orbit/tracking) untuk format "cara kerja": satu
  diagram/model dieksploitasi kamera, bukan banyak cut.
- **Jangan kehilangan objek di klimaks:** tracking objek utama diuji frame per frame;
  shot payoff tidak boleh jadi frame kosong.
- **Kamera tidak di bawah tanah; kepala tokoh utuh di frame 9:16** (kepala tidak
  terpotong); caption tidak menutupi wajah (wajah di atas 60% tinggi frame).

### 4.3 Caption

Caption = satu kata/kata kunci tersinkron audio (lihat §3.5 untuk gaya default vs gaya
asli). Caption dibuat sebagai klip DOM `.clip` di komposisi, pop 0,12 dtk di tiap awal
kata, fade hitam 0,15 dtk awal + 0,6 dtk akhir. **Caption tidak boleh menutupi wajah
atau objek kunci** — dan tidak boleh menutupi teks bukti (poster/papan/sign) di shot
(lihat §11 cek (d) dan (gg)).

### 4.4 Look & cahaya — sistem, bukan catatan satu film

**Look bawaan:** `day` (siang), `golden` (golden-hour). Tiap look = langit + kabut +
matahari + warna lingkungan. Override per shot lewat `shot.light` (matahari) dan
`shot.rim` (rim light).

**Sistem tiga cahaya (three-point):**
- **Key (matahari):** cahaya utama, directional + bayangan. Arah + warna + intensitas
  per shot.
- **Fill:** cahaya pengisi dari sisi berlawanan, tanpa bayangan, ~½ daya key — melembutkan
  bayangan tanpa menghilangkannya.
- **Rim:** dari belakang, memisahkan subjek dari latar (khususnya saat subjek membelakangi
  matahari — tanpa rim, subjek jadi siluet).

**Aturan konsistensi (wajib):** arah cahaya HARUS sama di semua shot satu adegan. Cahaya
yang pindah arah antar cut = penonton merasa ada yang salah walau tidak sadar kenapa.
Di 3D: tetapkan satu arah matahari per video dan patuhi di semua adegan — bayangan semua
objek jatuh ke arah yang sama.

**Cahaya = mood:** siang terang = netral/terbuka; golden-hour hangat = nostalgia/kemenangan;
malam/bayangan panjang = tegang/misteri. Pilih look sesuai beat cerita, bukan asal bagus.

**Cahaya & tekstur:** relief permukaan (tekstur §7) hanya terbaca dengan cahaya dari
samping (grazing, elevasi 10–15°). Kalau tekstur tidak kelihatan, cek dulu arah cahayanya
— jangan langsung menyalahkan teksturnya. Verifikasi tekstur = render dengan cahaya
samping.

**Cahaya & satu dunia (§3.1, §9):** variasi satu dunia yang sama datang dari pencahayaan
(siang/senja/malam) — bukan dari lokasi baru. Satu set, tiga look, tiga suasana.

## 5. AVATAR & EKSPRESI

### 5.1 Rig avatar

Avatar balok plastik 2×2×1 (kepala "kaleng", wajah stiker), outfit, pose, topi/rambut.
Pose: `idle`, `cheer`, `handsHips`, `think`, `shocked`, `laugh`, `point`, `explain`,
`armsCrossed`, `fire`, `run`, `after`, `ramp`, `glint`, `pop`, `mixPose`, `applyPose`.
Ekspresi selalu dipasangkan dengan perubahan pose — wajah + badan menceritakan beat yang
sama.

### 5.2 Faces-pack — inventaris wajah modular

- **90 mata, 83 mulut, 7 decal** (Blush, TearDrop, Angry, Bruise, dsb.), **47 ekspresi
  bernama** (neutral, smile, smirk, frown, sad, angry, determined, oh, talk, scream,
  shout, scared, cry, happy, grin, wink, love, cool, worried, dizzy, …).
- Tiap bagian adalah sprite seukuran wajah — komposisi digambar bertumpuk di rect yang
  sama: mata → mulut → decal (`packFaceMaterial`, `preloadFacePack`).
- Tiap mata punya pasangan "blink" (mata kedip); tiap mood punya siklus mulut bicara
  ("talk": calm `[s, a, eeee, o]`, happy `[s, a, e, oh]`, sad, angry, scared).

> **PERINGATAN — bagian wajah PUTIH (jangan dipakai):** beberapa bagian faces-pack
> adalah bentuk PUTIH yang terlihat seperti titik/blob putih di kulit gelap:
> `eyes-Normal`, `eyes-Happy`, `mouth-Normal`, `mouth-Happy`, `mouth-HappyOpened`,
> `mouth-Oooh`. Pakai varian GELAP: `eyes-Normal3`, `eyes-Happy2`, `mouth-Happy2`,
> `mouth-HappyOpened2`, `mouth-Oooh2`. Wajah dasar `"neutral"` (mata Normal + mulut
> Normal, keduanya putih) adalah wajah istirahat avatar — jangan pakai `"neutral"` polos
> sebagai wajah akhir; preset selalu meng-override ketiga slot.

### 5.3 Preset ekspresi (17) + keluarga level 1–5

File: `expressions/presets.js` (`EXPR_PRESETS`), re-export di `expressions/index.js`.

| Preset | Keluarga / level | Bagian (mata / mulut / decal) | Pose |
|---|---|---|---|
| `smileThin` / `smileSoft` / `smileOpen` / `smileWide` | senyum / 1–5 | Normal3/Happy2 + Blush (level tinggi) | kepala naik sedikit, condong (level tinggi) |
| `surpriseMild` / `surpriseMed` / `shockMed` / `shockBig` | kaget / 1–4 | wondering/Scared/devestoahh + Oooh2 | kepala mundur, condong (level tinggi) |
| `sadHold` | sedih / 1 | worried_sad / sadclosed + TearDrop | condong |
| `annoyed` / `rage` | marah / 1, 5 | AngrySquint/AngryEyesBEST + yellteeth + Angry | tangan di pinggang (rage) |
| `confused` | — | confused / confusedmouth | kepala miring |
| `curious` | — | wonderingraised / o | condong ke depan |
| `proud` | — | happyeyebrow / smirk | dagu naik |
| `thinking` | — | thinking / neutral | lengan berpikir |
| `relieved` / `suspicious` | — | relived/sideeye + HappyHalf/smirk | condong / miring |

**Keluarga level 1–5** (`EXPR_LEVELS`, pakai `exprAtLevel(keluarga, level)`):
- `smile`: [smileThin, smileSoft, smileOpen, smileWide, grin]
- `surprise`: [surpriseMild, surpriseMed, shockMed, shockBig, scream]
- `sad`: [sadHold, sad, tear, cry, cry]
- `angry`: [annoyed, frown, angry, mad, rage]

```js
import { exprPreset, exprAtLevel } from "./expressions/index.js";
const bingung = exprPreset("confused");
const kaget3 = exprAtLevel("surprise", 3); // = shockMed
```

### 5.4 Transisi ekspresi jangan kaku — SATU sumber kebenaran

> Aturan ini (dulu "R12a" di skill editing) dilebur ke sini — implementasi dan aturan
> adalah satu tempat yang sama. Jangan duplikasi di tempat lain.

Ganti ekspresi karakter jangan mendadak (swap gambar mata/mulut) — itu terlihat
kaku/robotik. **Tiga lapis supaya hidup** (`smoothExpr(T, seq, micros)` di
`expressions/transitions.js`):

1. **Kedip menutupi pergantian (blink mask).** Paruh pertama transisi menampilkan
   ekspresi LAMA dengan mata tertutup, paruh kedua menampilkan ekspresi BARU. Mata
   penonton tidak melihat "lompatan" gambar — yang terlihat hanya kedipan alami.
2. **Kepala/badan bergerak halus.** Pitch/yaw kepala + condong badan di-lerp dengan
   easeInOut sepanjang transisi — bukan lompat.
3. **Micro-expression + gerak sekunder.** Event `[waktu, jenis, durasi]` yang menimpa
   mata di atas keadaan saat ini: `blink` (kedip), `browRaise` (alis naik sesaat),
   `glance` (mata melirik), `cheek` (pipi naik saat senyum), `wink` (kedip sebelah).
   Pose lengan mengikuti petunjuk preset.

```js
import { smoothExpr } from "./expressions/transitions.js";
const s = smoothExpr(T,
  [[0, "confused"], [0.7, "curious"], [1.3, "smileWide"]],
  [[0.35, "glance", 0.3], [1.5, "cheek", 0.3]]);
// terapkan: setPackExpr(s.face, s.overrides) + pose dari s.hp/s.hy/s.lean
```

**Prinsip ekspresi kartun:** eksagerasi (mata + mulut bergerak bersama ke arah yang sama);
kontras (ekspresi sesudah BERBEDA JELAS dari sebelumnya); timing (ganti TEPAT di kata/beat,
bukan di tengah kata; jeda antar pergantian ≥ 0,3 dtk); intensitas menyesuaikan momen
(punch/klimaks = ekspresi paling besar); kedip 0,12 dtk tiap ~3,6 dtk, fase acak per avatar
(kedip serentak terlihat aneh).

**Pasangan ekspresi yang terbukti:** `determined → shout → grin` (fokus → teriak →
menang); `think → worried → determined` (ragu → cemas → putuskan); `smile → shock`
(kejutan); `calm → grin` (tenang → senang).

**Kedip & mulut bicara:** `blinkOn(t, seed)` + `blinkEyesFor(face)` (kedip deterministik,
seed beda per avatar); `talkMouthAt(t, face)` (siklus mulut bicara ~6 mulut/dtk dari set
"talk" per mood — dipakai saat avatar mengucapkan kata; mata tetap dari ekspresi).

**Kerumunan:** variasi acak per anggota (bukan pola grid), intensitas menurun dari baris
depan ke belakang — depan paling ekspresif karena paling dekat kamera. `exprs` boleh
array per baris. **Cek selalu: apakah kamera melihat WAJAH atau punggung** — default
yaw = π membelakangi kamera; pakai `yaw: 0` bila kamera di depan kerumunan.

**Batas jujur:** transisi masih face-swap yang disembunyikan kedipan — bukan morphing
fitur yang sesungguhnya. Kalau transisi lambat (>0,5 dtk), mata tertutup terlalu lama
bisa terasa aneh. Micro-expression masih event skrip (dijadwalkan manual), bukan otomatis
dari VO.

## 6. BENTUK & MATERIAL — forms

Preset di `forms/presets.js` (`FORM_PRESETS`), builder di `forms/*.js`, pabrik di
`forms/index.js` (`buildForm`). Demo: `out/demo-v4.mp4`.

| Bentuk | Sifat material | Perilaku gerak | Cara dibuat |
|---|---|---|---|
| **CAIR** (air) | transparan, kilap rendah, biru | mengalir terus, riak menyebar, tetesan jatuh, percikan | genangan + tekstur riak yang digeser `flowSpeed`; aliran + tetesan jatuh + cincin riak |
| **KENTAL** (pasta/sambal) | buram, SANGAT mengkilap, merah | mengalir PELAN, menahan bentuk, bisa ditarik/melar, menetes pelan | genangan elips pipih + tetesan tumbuh/meregang → lepas & jatuh pelan → mendarat & menyatu; benang lengket yang menipis lalu putus |
| **KENYAL** (jelly) | tembus pandang, kilap sedang, pink | elastis, membal, squash-and-stretch | kubah + highlight basah; loop pantul (jatuh → pantul 1 → pantul 2 → tenang) + denyut squash + goyangan sekunder |
| **GEMOY** (mochi) | matte/empuk, buram, pink muda | bulat menggemaskan, sedikit squishy | bola dipipihkan + kaki/tangan kecil + wajah geometris; lompatan lembut + squish saat mendarat + goyangan waddle |

```js
import { buildForm, withPreset, scaledPreset } from "./forms/index.js";
const air = buildForm("liquid"); // default langsung pakai
const sambal = buildForm("viscous", { color: 0x8b0000, flowSpeed: 0.15 });
const jellyBesar = buildForm("jelly", scaledPreset("jelly", 2));
```

Bedakan CAIR vs KENTAL: cair cepat + transparan + riak; kental lambat (flowSpeed 0,25 vs
1,0) + lebih tebal + lebih glossy + menahan bentuk + benang lengket.

**Batas jujur:** ini bukan simulasi fisika — cair bukan CFD, kental bukan viskositas
nyata, kenyal bukan pegas, gemoy bukan soft-body. Semuanya siklus skrip yang dibuat
terlihat seperti sifatnya (stylized/kartun). Untuk Shorts ini cukup; untuk simulasi
nyata perlu solver fluida.

## 7. TEKSTUR — taksonomi PBR + preset

Sebuah material PBR dijelaskan oleh peta-peta (map), bukan satu gambar. Yang menentukan
"rasa" permukaan ada dua sumbu:

**(1) FINISH — kekasaran/kilap (roughness + metalness).** Roughness 0–1: 0 = cermin
(pantulan tajam, glossy), 1 = matte (cahaya menyebar, doff). Glossiness = kebalikan
roughness. Metalness 0–1: 0 = non-logam (plastik, kayu, kain), 1 = logam (pantulan
berwarna). **Roughness-lah yang paling menentukan apakah permukaan terasa
halus/kasar/licin — bukan warnanya.**

**(2) POLA — tekstur permukaan (map).** Base color/albedo (warna + pola), normal map
(detail halus: pori, goresan, serat — tanpa menambah geometri), height/displacement
(kedalaman nyata), AO (bayangan kontak di celah), opacity, emissive.

> **Tekstur = ada naik-turun permukaan, bukan cuma pola warna.** Pola mozaik di atas bola
> licin BUKAN tekstur — itu pola warna. Tekstur yang benar punya relief (bump/normal/
> displacement) yang kelihatan: tonjolan menangkap bayangan, siluet tidak lagi bulat
> sempurna, pantulan pecah. Verifikasi tekstur = render dengan cahaya samping (§4.4).
> Pola saat ini hanya map warna (albedo); normal map/bump per pola masih backlog (§12).

**17 preset tekstur** (`textures/presets.js`, `textureMaterial(nama, warna, override)`):

| Preset | Jenis | Material | Kunci |
|---|---|---|---|
| `halus` / `matte` / `glossy` / `licin` / `licinMengkilap` / `logam` | finish | `plastic` / `metal` (roughness 0,1–0,95) | `roughness` |
| `kasar` / `berpori` / `berbutir` / `berserat` / `berbulu` / `genteng` / `plester` / `ubin` / `karpet` | pattern | `textured(...)` (cobble/stone/sand/planks/grass/roof/plaster/tiles/carpet) | `rep, tint, roughness` |
| `basah` | special | `water()` (roughness 0,12, transparan) + `setWaterTime(t)` | `color, rep` |
| `bercahaya` | special | `glow()` | `intensity` |

```js
import { textureMaterial, setWaterTime } from "./textures/index.js";
const glossy = textureMaterial("glossy");
const kasarRapat = textureMaterial("kasar", null, { rep: [4, 4] });
const air = textureMaterial("basah"); // di update(T): setWaterTime(T);
```

**Varian (bukan preset terpisah — pakai preset + override):** kering = `matte`/`plester`;
lengket = `glossy` tint hangat; berpasir = `berbutir` tint pasir; bata = `berpori` tint
bata; rumput = `berbulu` tint putih/hijau. Kalau sebuah varian dipakai berulang kali,
naikkan jadi preset sendiri.

## 8. EFEK NON-PADAT & CAHAYA

Semua efek deterministik (fungsi murni dari `t`, seeded) supaya cocok dengan model seek
HyperFrames. Prinsip umum: **sprite billboard + tekstur kanvas prosedural** — murah di
software GPU, tanpa rantai pasca-proses / bloom.

| Efek | Builder | Teknik |
|---|---|---|
| Asap lembut | `buildSoftSmoke()` | Sprite billboard + tekstur puff (gradien radial + gumpalan acak); naik + mengembang + memudar, berputar pelan; mode `loop` atau sekali jalan |
| Kilau cahaya | `buildGlow()` | Sprite additive (inti putih panas → halo → transparan); opsi `pulse` (denyut sinus) |
| Berkas cahaya | `buildLightShaft()` | Kerucut shader additive: terang di tengah siluet × terang di sumber; + kolam cahaya (cakram additive di lantai) |
| Debu beterbangan | `buildDustMotes()` | `THREE.Points` additive, drift sinus deterministik |
| Ledakan / benturan / kilau | `buildBlast()` / `buildImpact()` / `buildSparkles()` | Asap lembut + glow moncong; debu + pecahan; glow sprite additive |

**Arah cahaya per shot:** satu matahari directional (berbayangan) + satu rim light
directional tanpa bayangan (murah) + look. Override per shot lewat `shot.light`
(`{sun, sunColor, sunI}`) dan `shot.rim` (`{dir, color, intensity}`) — lihat §4.4
untuk sistemnya. Shot yang sama-sama look `day` bisa punya arah cahaya berbeda —
terapkan ulang saat shot berganti, bukan cuma saat look berganti.

## 9. DUNIA & SET — satu dunia visual konsisten

Builder dunia di engine: `buildGround`, `buildHouse`, `buildTower`, `buildTree`,
`buildWall`, `buildRoom`, `buildDistrict`, `buildDome`, `buildTent`, `buildShip`,
`buildMinaret`, `buildCannon`, `buildBook`, `buildShelf`, `buildFlag`, `buildCarpet`,
`buildAvatar`, `buildArmy`, `buildChain`.

**Aturan (§3.1): satu dunia visual konsisten.** Lokasi yang sama dipakai ulang di
puluhan shot; variasi datang dari pencahayaan (siang/senja/malam), sudut (wide →
medium → close-up → insert), ekspresi, dan properti — bukan dari lokasi baru yang mahal.
Satu set + tiga look = tiga suasana. Kalau inventaris per film di bawah target, tambah
varian (ekspresi, sudut, properti, kartu UI) — jangan tambah lokasi baru.

## 10. RENDER & VERIFIKASI

### 10.1 Alur verifikasi berlapis (wajib, urut)

1. **`check --json`** — gate: harus `ok=true`, 0 error. Perbaiki setiap error, timbang
   setiap warning. (Warning yang diketahui: caption di 69% memicu `outside_safe_zone`
   — lihat §3.5; `KHR_parallel_shader_compile` tidak didukung software GPU — tidak
   berbahaya.)
2. **Snapshot, DILIHAT** — `snapshot --at <waktu>` di tiap shot/beat penting. Lihat
   frame PNG-nya langsung (bukan cuma "render berhasil"). Snapshot adalah cara iterasi
   utama — murah dan cepat.
3. **Render** — hanya setelah snapshot lolos. Render penuh hanya untuk final.
4. **Decode frame dari MP4** — ambil frame dari video hasil render di waktu yang sama
   dengan snapshot, bandingkan: **frame render harus identik dengan snapshot**.
   Kalau beda, ada yang salah di basis waktu (§10.2) atau determinisme (§1).

### 10.2 ATURAN WAKTU — jebakan kritis (baca sebelum render apa pun)

Basis waktu **BERBEDA antar perintah CLI** — ini sumber bug nyata yang pernah merusak
render penuh (semua shot menampilkan bentuk/ekspresi yang sama):

- `snapshot --at` dan `render` (root, tanpa `-c`) memakai waktu **GLOBAL** root.
- `render -c <komposisi>` memakai waktu **LOKAL** komposisi (0..END).
- Tiap komposisi mendeteksi basis waktu dari seek pertama (`timeMode`, sticky): seek
  pertama `t >= START` → global (kurangi START); `t < START` → lokal (pakai `t` apa
  adanya).
- `START` hardcode per komposisi: forms `6`, expressions `14`, textures `20`.
  **Kalau urutan showreel di `index.html` berubah, `START` HARUS diperbarui mengikuti
  `data-start` barunya.**
- **BATAS:** jangan render segmen yang mulai di lokal >= START (mis. `-c forms --start 7`)
  — akan salah terdeteksi sebagai global. Render penuh (mulai 0) dan snapshot (t>=START)
  selalu benar.

### 10.3 Aturan render

- **Render lambat di software GPU** (~2 menit per detik video). Iterasi via snapshot
  dulu; render penuh hanya untuk final.
- **WebGL di Firefox headless gagal** — verifikasi visual WAJIB lewat Chromium/SwiftShader
  (yang dipakai HyperFrames), bukan Firefox.
- **Check melambat** setelah banyak tekstur wajah (66 dtk → ~7 menit) — normal, bukan
  error. Tunggu sampai selesai.

## 11. QA — audit akal sehat SEBELUM render

**Standar: TANPA BLUNDER VISUAL yang memalukan.** Setiap susunan shot WAJIB diaudit
masuk-akal dulu (freeze test — lihat 1 frame diam), baru render. Semua cek di bawah
TERUKUR (angka/rasio, bukan kira-kira) dan TIDAK ADA YANG AMBIGU.

**Prinsip proses:** setelah memperbaiki SATU instansi cacat, SAPU semua shot untuk pola
yang sama sebelum render (audit pasca-revisi harus mencakup SEMUA shot, bukan hanya yang
diubah). Klaim cacat wajib verifikasi full-res (contact sheet saja bisa menipu). Warna
teks wajib hitung piksel, bukan baca mata.

**Cara memakai tabel:** jalankan freeze test per shot (bekukan 1 frame) dan cek tiap
baris. Satu baris gagal = perbaiki dulu, baru render. Huruf (a)–(zz) adalah label
tetap — rujukan silang di skill ini dan di Bank (Lampiran D) memakai huruf ini.

| Cek | Aturan |
|---|---|
| (a) Gestur/panah tepat sasaran | Gestur menunjuk/panah berakhir TEPAT di objek yang dimaksud; **cek KEPALA panah, bukan ekornya** (kepala = ujung segitiga harus menyentuh objek; bila kepala menunjuk label/teks, panah TERBALIK). |
| (b) Garis mata + arah badan | Garis mata dan arah badan figur mengarah ke target yang sama dengan yang dibicarakan VO. |
| (c) Benda tersambung fisik | Kabel berakhir di perangkat (bukan di udara/kepala orang), panah berakhir di objek. |
| (d) Teks tidak menutupi objek kunci | Teks kinetik/karaoke di belakang figur atau di zona yang tidak dilewati figur; judul tidak tertutup elemen grafis; tiap ikon harus dikenali (beri label atau hapus). Uji di titik zoom MAKSIMUM + SELURUH badan figur + SEPANJANG LINTASAN gerak; verifikasi perbaikan di frame saat teks PERTAMA muncul; close-up subjek-penuh-frame + pita karaoke bawah = tabrakan pasti. |
| (e) Logika cerita dari gambar diam | Cerita terbaca dari gambar diam saja (tanpa VO). |
| (f) Logika cahaya | Lampu di dalam rumah harus konsisten terlihat dari luar: kaca jendela berubah warna/terang sesuai lampu nyala/mati, konsisten antar-shot. |
| (g) Logika jalan kaki | Orang berjalan bergerak sesuai langkah kakinya: kaki menapak (tidak meluncur), jumlah langkah sebanding jarak tempuh, badan mengayun mengikuti langkah. |
| (h) Skala + pijakan | Pintu/benda tegak menyentuh lantai/dinding yang menopangnya (tidak melayang); skala prop vs figur masuk akal (pintu ≈1,25× tinggi orang, gelas ≈1/8 tinggi orang); figur berdiri di lantai, bukan di atas furnitur. Baseline pijakan PER LATAR, bukan satu nilai global. |
| (i) Tidak ada ruang kosong mati | Tidak ada >25% frame kosong tanpa fungsi; lantai/bawah frame berisi prop atau bayangan, bukan void. |
| (j) Tidak ada label ganda | Tidak ada label/teks yang sama dua kali dalam satu shot kecuali disengaja dan terlihat berbeda. Pengecualian sah: kartu ANGKA vs karaoke kata; kartu JUDUL TOPIK (≤1/3 kata kalimat karaoke, posisi judul, awal babak) BUKAN (j). |
| (k) Angka/alat ukur terbaca | Jarum/angka pada alat ukur konsisten dengan VO dan bisa diverifikasi penonton; dial tanpa angka bukan bukti. |
| (l) Jarum/angka cocok di TIAP shot | Benda di atas alat ↔ jarum ↔ VO harus sama di semua shot, bukan cuma close-up; jangan reuse dial tanpa update jarum. |
| (m) Kalimat soal objek A tidak di atas shot objek B | Rekap multi-frasa harus mendarat di shot objek yang disebutnya; potong antar-shot rekap HARUS jatuh DI ANTARA frasa, bukan di tengah frasa. Babak bagian-tubuh butuh shot bagian-tubuh itu. |
| (n) Mulut terbuka = yang bicara | Atribusi pembicara visual harus cocok dengan kalimatnya. |
| (o) Prop tidak melayang / tidak bertengger di kepala | Prop harus dipegang/diletakkan dengan jelas, dan tidak sejajar kepala figur di belakangnya. |
| (p) Angka yang disebut harus divisualkan | Angka divisualkan + label menempel pada objeknya (bukan melayang di udara), dan pasangan visualnya harus ada DI DALAM cue yang menyebut angka itu (bukan kartu belasan detik lebih awal / babak lain). Kartu hook detik-0 TIDAK memenuhi (p) untuk angka yang disebut belasan detik kemudian. |
| (q) Klaim penutup butuh shot bukti | Objek yang disebut di judul layak satu close-up hero; klaim penutup butuh shot buktinya. |
| (r) Diagram teknis akurat + berlabel | Exploded view wajib berlabel + nama tiap bagian; mekanisme digambar dengan arah/skala benar; cek fakta teknis SEBELUM storyboard (video pengetahuan yang menyebar miskonsepsi lebih buruk daripada tidak menjelaskan). |
| (s) Kamera tidak kehilangan objek di klimaks | Tracking objek utama diuji frame per frame; shot payoff tidak boleh jadi frame kosong. |
| (t) Akhir ada dampak + tiap visual punya pasangan kata | Objek mencapai target / ada penutup + CTA; elemen visual tanpa penjelasan VO/teks = noise, hapus atau jelaskan. |
| (u) Skala grafis proporsional | Dua besaran yang dibandingkan jangan digambar sama panjang kecuali memang sama besar; perbandingan kuantitatif wajib diberi label angka. |
| (v) Kontras "dulu vs modern" terlihat di visual | Bab yang dikontraskan VO wajib memakai teknik/footage berbeda. |
| (w) Kata kerja proses divisualkan aksinya | Proses duratif ("tumbuh", "pulih") BOLEH divisualkan dengan shot HASIL/before-after; aksi punktual ("putus", "dipotong", "jatuh", "meledak") TETAP wajib ada shot aksinya 1–1,5 dtk tepat di kata kerjanya. |
| (x) Ekor klip mati | Freeze frame di 85% durasi tiap shot: subjek HARUS masih di frame; kalau sudah keluar, potong out-point di momen subjek keluar. |
| (y) Logika fisika objek | Benda berperilaku sesuai fisikanya sendiri (timbangan dengan koin di satu sisi HARUS miring, tidak boleh digambar datar). |
| (z) Konvensi zoom/callout wajib berlabel | Lingkaran pembesar/callout diberi label "diperbesar" / "ukuran sebenarnya". |
| (aa) Teks beranimasi terbaca di titik TEREDUP | Uji freeze di minimum opacity/besarnya, bukan di puncak: floor opacity denyut/fade ≥0,6 (jangan ke 0,3), kontras dasar teks besar ≥4,5:1. |
| (bb) Mata di satu garis horizon | Semua orang yang berdiri di tanah yang sama matanya HARUS di satu garis datar: residual maks ≤2% tinggi frame, slope ≤0,05. |
| (cc) Garis sejajar menjauh bertemu di SATU titik hilang | Di koridor/ruangan (1-point), semua tepi yang menjauh harus bertemu di satu titik di garis horizon; sebaran titik potong ≤30 px, butuh ≥3 garis. |
| (dd) Foreshortening terukur | Anggota/benda mengarah ke kamera HARUS lebih pendek dari panjang sejatinya: panjang tampak = sejati × sin(sudut terhadap garis pandang); lingkaran miring jadi elips sumbu-pendek/panjang = cos(sudut) (45°→0,71; 60°→0,50); benda dekat lebih besar dari benda jauh (~1/jarak). |
| (ee) Visual penutup konsisten dengan diagram sendiri | Shot yang menggambarkan tempat/objek yang sama dengan diagram harus memakai visual yang sama dengan diagram itu. |
| (ff) Teks/grafis tidak boleh terpotong tepi frame | Semua teks/grafis termasuk watermark utuh di dalam frame di SEMUA titik zoom. Verifikasi: teks terpotong di SATU frame bisa jadi animasi masuk (slide-in/drop-in/pan) — klaim (ff) WAJIB cek frame ±0,5 dtk. |
| (gg) Caption/karaoke tidak boleh menutupi teks diegetik | Saat shot menampilkan teks bukti (poster/papan/sign), caption yang menumpuk di atasnya membuat bukti tidak terbaca; geser caption atau reframe shot. |
| (hh) Keadaan visual cocok dengan kata yang diucapkan SAAT itu | Animasi loop yang sudah kembali ke posisi istirahat saat kata kuncinya disebut = payoff hilang. Freeze test harus dilakukan tepat di kata kunci TERAKHIR cue, bukan di tengah shot. Pengecualian: ketidakcocokan visual-vs-VO yang DISENGAJA sebagai lelucon BUKAN (hh) (narator tak bisa dipercaya). |
| (ii) Label/disclaimer statis terbaca | Setiap teks statis (label "Ilustrasi", disclaimer, kredit, sumber) wajib kontras ≥4,5:1 DIUKUR dari piksel frame render (bukan nilai di file). Jangan pakai merah gelap untuk label statis — ganti warna terang (kontras ≥4,5:1). Cek: crop area label, piksel teks vs latar, hitung kontras WCAG. |
| (jj) Anatomi salah | Anggota tubuh harus tersambung ke pemiliknya lewat sendi yang masuk akal. Batas: dalam gaya kartun rubber-hose/squash-stretch ekstrem, badan tertekuk/lengan memanjang/kepala membesar adalah bahasa yang sah — yang TETAP cacat di semua gaya: anggota tubuh yang tidak tersambung ke pemiliknya. |
| (kk) Lompatan waktu / flashback wajib ditandai visual | Beri penanda di shot pertama lompatan (perubahan palet/saturasi, kartu waktu, transisi khusus) dan kembalikan penanda saat kembali ke masa kini. |
| (ll) Tokoh/objek tidak boleh hilang mendadak di tengah shot kontinu | Kalau tokoh keluar dari adegan, harus ada exit-nya (jalan keluar frame, fade, poof, cut); uji dengan membandingkan 2 frame berselang 1 detik. |
| (mm) Label titik wajib bermarker | Label yang menamai titik/lokasi harus disertai penanda visual (titik/pin/lingkaran) TEPAT di titik itu. |
| (nn) Visual tidak boleh menampilkan objek yang VO-nya meniadakan | Kalau VO bilang "tanpa X"/"bukan X"/"tidak pakai X", frame tidak boleh menampilkan X secara mencolok. |
| (oo) Label objek harus padam saat objeknya hilang | Label tidak boleh melebihi momen objek hilang/keluar frame lebih dari ~0,2 dtk. Pengecualian: angka HASIL yang dinyatakan ulang sebagai penutup bukan label yatim. |
| (pp) Skenario alternatif wajib ditandai visual | Kalau VO menyajikan dua/lebih hasil alternatif, visual HARUS menandai pergantian skenario (reset ke model yang sama dari awal, kartu "Skenario 1/2", perubahan warna/model, cut jelas). Uji: tonton tanpa suara — kalau satu benda yang sama terlihat mengalami dua nasib yang saling meniadakan dalam satu shot kontinu, skenarionya tidak tertandai. |
| (qq) Tidak ada ekor bisu | Audio harus mengisi sampai akhir video: jarak akhir kata terakhir VO → akhir video >0,5 dtk tanpa suara = potong di kata terakhir ATAU isi musik/outro/CTA. |
| (rr) Kontras teks display utama diukur dari piksel | Lapis caption UTAMA (bar judul/teks kinetik) wajib kontras terukur dari piksel frame render: minimal 3:1 untuk teks besar tebal, 4,5:1 untuk teks kecil; bila teks memakai outline/shadow tebal, yang diukur adalah kontras efektif glyph terhadap latar. Jangan andalkan "hurufnya besar jadi terbaca". |
| (ss) Lateralitas | Kalau VO bilang "kidal"/"tangan kiri"/"sisi kiri", tangan yang MELAKUKAN gestur/aksi utama di frame harus tangan kiri (dan sebaliknya). |
| (tt) Elemen foreground besar harus bisa dinamai dalam 1 dtk | Gumpalan/blok foreground yang bentuknya tidak terbaca dan tidak pernah terungkap sebelum cut = void berdekorasi, bukan lapis kedalaman. Uji: freeze 1 frame — kalau penonton tidak bisa menjawab "ini apa?" dalam 1 dtk, buang atau beri bentuk terbaca. |
| (uu) Karaoke highlight tidak boleh mendahului suara | Highlight tiap kata harus menyala SAAT kata diucapkan: durasi highlight harus diturunkan dari start/end kata ABSOLUT (termasuk jeda antar-kata), BUKAN dari durasi kata saja. Cek: di awal kata terakhir tiap cue, kata itu HARUS masih putih (toleransi ≤0,15 dtk); di tengah cue, kata yang menyala = kata yang sedang diucapkan (toleransi ±1 kata). Teks yang tampil SEBELUM kata diucapkan WAJIB redup (preview) — lihat §3.5 dua-nada. |
| (vv) Diagram bernomor wajib punya legenda + nomor tidak boleh terpotong crop | Kalau diagram menampilkan marker bernomor, tiap nomor HARUS dijelaskan (legenda di layar atau VO menyebut artinya); saat crop diagram, cek SEMUA nomor sumber masih tampil. |
| (ww) Subjek utama harus terbaca dari gambarnya sendiri | Freeze 1 frame, tutup kartu + matikan VO — kalau tidak bisa menjawab "ini apa/siapa?" dalam 1 detik, ganti trim/crop/shot. WAJIB untuk tiap shot yang di-crop dari footage lanskap ke 9:16 atau di-zoom ketat. |
| (xx) Teks/angka diegetik jangan pseudo-teks | Rambu, papan, label, layar, dokumen, atau alat ukur yang digambar/ditampilkan UNTUK DIBACA harus berisi tulisan/angka beneran yang cocok dengan klaim VO; coretan/garis acak = penonton merasa dibohongi. |
| (yy) Tag metadata jangan menyisip di tengah kalimat caption | Tag sistem seperti "[music]", "[applause]" tidak boleh muncul di tengah frasa caption/karaoke; letakkan di baris/kartu sendiri atau buang. Hanya untuk teks yang DIBAKAR di video. |
| (zz) Recut Short: janji harus dicek ulang terhadap isi potongan | (a) Deskripsi TIDAK BOLEH disalin mentah dari video panjang: setiap klaim di deskripsi harus ada/dibuktikan DI DALAM potongan itu sendiri. (b) Teks display/grafis yang dibuat untuk lanskap WAJIB di-layout ulang untuk vertikal — jangan crop mentah. (c) Jawaban pertanyaan judul harus lengkap di dalam potongan. |

**Satu frame foto yang bagus dinilai dengan cek yang sama** — bedanya: foto = 1 frame
yang harus sempurna, video = 24 frame/detik yang harus konsisten. (Prinsip dari editing
foto — aturan foto lengkap tidak termasuk di skill ini karena skill ini tentang animasi.)

## 12. BATAS & YANG BELUM — jujur, jangan dianggap selesai

- **Post-processing (bloom / DOF / grade):** tidak di-port dari sumber. Gambar lebih
  datar dari aslinya. Kompensasi parsial: kilau additive sebagai bloom palsu, berkas
  cahaya volumetrik palsu, kolam cahaya. Bloom/DOF/grade sungguhan tetap belum ada.
- **Pipeline VO/audio:** belum ada di HyperMotion. Demo tanpa suara. Grammar audio
  (§3.7) berlaku untuk mix final; alatnya pilihanmu.
- **Simulasi fisika:** forms adalah siklus skrip stylized, bukan simulasi (cair bukan
  CFD, kental bukan viskositas nyata, kenyal bukan pegas, gemoy bukan soft-body).
- **Render lambat:** ~2 menit per detik video di software GPU. Iterasi via snapshot.
- **Ekspresi yang belum ada:** malu, takut murni, jijik, bangga lebih, sedih lebih
  dalam, campuran (senyum sambil sedih). Keluarga level baru mudah ditambah (ikuti pola
  `EXPR_LEVELS`).
- **Tekstur:** normal map/bump per pola belum ada (pola hanya albedo; satu-satunya
  normal map = `ripple` air). Relief harus dibuktikan lewat cahaya samping (§4.4).
- **Transisi ekspresi:** masih face-swap yang disembunyikan kedipan, bukan morphing.
  Micro-expression masih event skrip, bukan otomatis dari VO.
- **Film Konstantinopel** (713 baris shot) belum di-port — pekerjaan port terbesar.
- **Terrain organik, GLTFLoader (.glb/.gltf), FlameJet (semburan api):** disebut di
  panduan gaya sumber, tidak ada di engine.
- **Kedip kerumunan** tidak terlihat di stills (hanya di video).

## Lampiran A. Inventaris → `ASSET_MAP.md`

`ASSET_MAP.md` adalah **sumber kebenaran tunggal** untuk inventaris repo ini: peta cepat
"Saya mau…", inventaris lengkap (forms/ekspresi/tekstur/efek/engine/film), contoh
copy-paste, dan status JADI/BELUM. **Baca itu dulu sebelum membongkar kode.**

**Aturan update (wajib):** setiap aset baru (bentuk/ekspresi/tekstur/efek/film/demo)
HARUS dicatat di `ASSET_MAP.md` + di `README.md` pada saat yang sama. Inventaris yang
tertinggal = agent berikutnya membongkar kode lagi.

**Jangan rombak demo Fase 1–3** (`demo-draft.mp4`, `demo-v2.mp4`, `demo-v3.mp4`) — hanya
tambah, jangan ubah. `index.html` adalah satu-satunya pengecualian (showreel).

## Lampiran B. Referensi engine — export kunci

File: `engine/hypermotion.js` (~1.844 baris). Yang paling sering dipakai (bukan daftar
lengkap — lihat file untuk semua export):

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

Aturan engine (wajib): semua animasi deterministik, murni fungsi `t`. Builder
mengembalikan `{ group, update(t) }`.

## Lampiran C. Lisensi & kredit

- **Kode HyperMotion** (mesin, preset forms/ekspresi/tekstur, film, komposisi,
  dokumentasi): **MIT License** (lihat `LICENSE`, copyright 2026 masdayat-555).
- **Three.js** (vendor, `assets/vendor/`): MIT License.
- **Plus Jakarta Sans** (font caption, `assets/fonts/`): SIL Open Font License 1.1
  (teks lisensi di folder yang sama).
- **Narrow Animation Face Pack** (`assets/faces-pack/`, 182 file): kredit di
  `assets/faces-pack/pack.json` — "made for the owner by a friend (used with
  permission)".

> **PERINGATAN — status faces-pack belum beres untuk redistribusi publik:** izin
> faces-pack adalah izin **personal** ("used with permission"), bukan lisensi publik
> (bukan MIT/CC0/OFL). Repo ini sudah memuatnya, tapi sebelum memakai repo ini untuk
> distribusi ulang komersial/publik, **minta izin tertulis dari pembuat paket** atau
> ganti dengan paket wajah berlisensi terbuka. Jangan publikasi ulang diam-diam dengan
> kredit saja. Keputusan ini masih menunggu pemilik repo.

- **Lisensi komponen pihak ketiga:** Three.js (MIT), Plus Jakarta Sans
  (SIL OFL 1.1), faces-pack (izin personal — lihat peringatan di atas).
  Periksa dan cantumkan sebelum redistribusi.

## Lampiran D. Bank — studi pasar (bukti empiris di balik grammar)

Tiap entri: sumber (judul + channel + angka), apa yang diukur, pelajaran (1–2 kalimat).
Aturan di §3 dan §11 lahir dari studi-studi ini. Tanpa bukti ini, aturan jadi klaim
tanpa dasar.

| # | Studi (channel — judul) | Angka kunci | Pelajaran utama |
|---|---|---|---|
| 1 | Wait, Really!? — "Dituduh maling listrik di kontrakan sendiri?" | 2:39, 5,7 jt views; ~70–85 elemen, ~35–45 cut, teks kinetik ~1 dtk | Bahan dulu, motion belakangan (R1); planting & payoff; kartu UI bukti; klimaks visual; resolusi simetris |
| 2 | Wait, Really!? — "Jangan nimbang di pasar kalo ga ada tanda ini!?" | 2:12, 15,6 jt views; ~40–45 elemen, ~13–15 hard cut, VO 150 wpm | Label angka menempel di objek; bukti pembanding berwujud objek; satu jenis objek tiga peran |
| 3 | Zack D. Films — "How A Bullet Works" | 29 dtk, 79,5 jt views; HANYA 1 hard cut; ~10–12 elemen | Satu diagram bagus + kamera kontinu > banyak aset diam; rantai sebab-akibat per kalimat VO; x-ray/exploded view |
| 4 | Kurzgesagt — "The Deadly Power of a Coin-Sized Black Hole" | 55,5 dtk, 20,3 jt views; ~7 transisi nyata; ~25–30 elemen; 11 label pil warna | Struktur cabang biner "Option 1/2"; gaya tak terlihat divisualkan pola berarah; split-screen diagonal; sistem label pil warna; karakter jangkar + objek ditanam frame 0, payoff frame akhir |
| 5 | Half as Interesting — "Why there are Zero Bridges Over the Amazon" | 53 dtk, ~1 jt views; HANYA 2 hard cut; ~15 elemen | Satu take panjang + overlay = pacing termurah; peta rute sebagai bukti; kartu foto/video kecil meluncur; hewan hidup sebagai pattern-interrupt |
| 6 | Nabel @voynann — "Tutorial buat animasi 3d hanya menggunakan hp aja" | 2:51 | Workflow pihak ketiga: prompt → cek preset → Q&A → 5 ide → naskah → VO → render cloud → MP4 1080×1920 60 fps |
| 7 | Rizky kartun-3d — skill 3D dari kode | Satu HTML + Three.js + KONFIG per video + `seek(t)` deterministik | Arsitektur kode → frame → MP4 sama dengan HyperMotion; kamus kamera (push mendarat di kata kunci, reaksi +0,35 dtk, garis mata 33–40%, klimaks = lebar) |
| 8 | Angelo Motion — "What If You Dig A Hole Through Earth and jump in?" | 33 dtk, 171 jt views; ~4 hard cut; VO ~169 wpm | Mega-viral tapi clipping: clipping TIDAK menghambat views; standar −14/TP≤−1 adalah pilihan kualitas |
| 9 | Gneef — "You Teleport Every Hour" | 2:16, 22 jt views; ~90 hard cut (≈1 cut/1,5 dtk — tercepat); VO ~252 wpm (tercepat) | Satu dunia dipakai empat fungsi; satu dunia kota + kereta dipakai ulang siang/malam |
| 10 | Zelva — "Why Millions Cheer A Real Killer" | 105,6 dtk, 2,9 jt views; like rate 6,77% (tertinggi); ~9 cut efektif | Hitung mundur sebagai mesin struktur; pacing dari kamera + caption, bukan cut; foreground blur sebagai lapis kedalaman termurah; cahaya sebagai pemisah lapis |
| 11 | TheOdd1sOut — "Urns For True Love" | 68,5 dtk, 41,8 jt views; 5 hard cut; ~12 elemen (termurah); VO ~124 wpm (paling lambat) | Satu latar + 3 karakter + UI diegetik (search bar, kartu shopping) = 41,7 jt views — format "berdialog dengan aplikasi" |
| 12 | Atomic Channel "Tanpa Sengaja Pria Ini Memelihara Ayam Unik" + KEMPUR VIRAL "5 Jalan Paling Ekstrem Di China!" | 26,5 jt views / 279 rb views | Formula "Cerita Rantai" (satu tokoh, satu benang pertanyaan, rantai sebab→akibat, micro-twist tiap 5–10 dtk) + "Listrik Bernomor" (listicle 1–5, fakta + analogi + konsekuensi) |
| 13 | The Infographics Show — "What Happens When You Are Shot" | 29 dtk, 3 jt views; 4 hard cut; ~17–19 elemen dari SATU model anatomi 3D | Orbit kamera 180° mengelilingi SATU model = 8–9 dtk konten tanpa cut |
| 14 | Yakinaja — "Kuda Ini Naik Pesawat Kelas Satu, Kok Bisa?" | 76 dtk, 9,5 rb views; channel baru 197 subs | Caption kata-per-kata ALL CAPS 2–4 kata, satu kata informasi baru KUNING per kemunculan; gambar hook kembali di penutup sebagai segel visual simetris |
| 15 | AsapSCIENCE — "5 signs you're smarter than average" | 40,6 dtk, 14 jt views; 5 hard cut; NOL caption kata-per-kata; VO ~212 wpm | Pelajaran + cacat → cek (qq)(rr)(ss) |
| 16 | Metaforest — "Seberapa Besar Koloni Semut Bisa Membangun Sarang?" | 49 dtk, 2,7 jt views; 53 temuan bernomor + 14 cacat | Formula "Jangkar Viral" (gambar viral familiar + VO menamai ingatan → pivot "Namun" ke kasus nyata); dip-to-black ~1,5–2 dtk sebagai jeda babak |
| 17 | Kok Bisa? — "Gimana Cara Biar Matematika Gak 'Serem'?" | 114 dtk, 405 rb views; hybrid talking-head + animasi 2D; ~100 kemunculan teks kinetik | Hook kuis eskalasi; kuis tanpa jawaban sebagai umpan komentar/loop; sitasi penelitian tampil di layar; diagram game-level sebagai payoff metafora |
| 18 | SomeThingElseYT — "Morning Coffee" | 26,5 dtk, 3,1 jt views; 1 lokasi + 1 karakter + 1 prop; 0 cut di 0–15 dtk | Color ramp sebagai payoff; eskalasi semua parameter serentak ke klimaks; ritme dari pose, bukan hanya cut (rafinasi §3.3) |
| 19 | MinuteEarth — "Why Don't Birds Cause MORE Crashes?" | 2:42, 441 rb views; lanskap 16:9 sebagai Short; ±12–14 set-up | Kata bab RAKSASA sebagai latar panggung — penonton selalu tahu babnya, murah, tiru |
| 20 | Veritasium — "Can you swim in shade balls?" | 2:28, 64,6 jt views; RECUT dari video panjang; 102 hard cut (≈1 cut/1,44 dtk); VO ~125 wpm + 3 jeda tanpa VO total ~47 dtk (32% durasi) | Jeda tanpa VO bisa 32% durasi asal diisi musik + progres visual |
| 21 | JaidenAnimations — "A fan stopped me in public" | 57,6 dtk, 28,2 jt views; like rate 8,65% (TERTINGGI); ~20 hard cut; VO ~246 wpm | Ritme dari pose/ekspresi, bukan cut; VO sangat cepat tetap laku bila visual mengikuti |
| 22 | Domics — "Nguyen" | 38 dtk, 1 jt views; 4 hard cut; VO ~185 wpm; teks kinetik bakar di ATAS | Teks kinetik dua-nada — chunk muncul ~0,5 dtk sebelum kata dalam keadaan ABU-ABU, tiap kata menghitam saat diucapkan |
| 23 | Haminations — "Can I pet that dog?" | 13,9 dtk, 55,9 jt views; ~4–6 hard cut; NOL hening ≥0,3 dtk; ~20 kemunculan caption/14 dtk | Kode warna caption; caption bakar adalah ground truth, bukan transkrip otomatis |
| 24 | Cas van de Pol — "The Ultimate 'The Lion King' Recap Cartoon" | 120 dtk, 67,9 jt views; ≈27 setup, 20 hard cut; NOL narasi + NOL caption | Rekap 100% visual + musik tanpa VO bisa 67,8 jt views — ujung ekstrem pengecualian §3.5 (syarat: IP dikenal + musik memikul emosi + tiap beat terbaca tanpa kata); black gap 3,13 dtk tidak terasa mati karena tepuk tangan menjembatani |
| 25 | Alan Becker — "Cave Spider Roller Coaster - Animation vs. Minecraft Shorts Ep. 14" | 455 dtk, 548 jt views; 4 hard cut (PALING SEDIKIT); ≈40 elemen; NOL narasi + NOL caption | Satu dunia kontinu + kamera virtual = pacing tanpa cut — long take 7,5 menit; ritme dari kamera, bukan potongan |
| 26 | TimTom — "Dumb Lies I Told as a Kid" | 323 dtk, 24,4 jt views; 62 hard cut ≈ 1 cut/5,2 dtk; NOL teks kinetik/caption (VO + visual saja, 1.100 kata, 204 wpm) | Visual = kebenaran, VO = kebohongan — celahnya adalah lelucon (narator tak bisa dipercaya) |

## Lampiran E. Berkontribusi — skill ini terus bertumbuh

Skill ini tidak beku. Mekanisme pertumbuhannya (prinsip dari proses riset aslinya):

1. **Riset pasar terus-menerus:** pelajari video Shorts/animasi/storytime yang sedang
   bagus di pasar — pilih yang rame DAN keren. Ukur (cut/aset/teks/VO/loudness), bukan
   kira-kira.
2. **Audit hasil sendiri:** cek video yang sedang dikerjakan dengan §11. Cari cacat
   baru di luar yang sudah diketahui.
3. **Setiap cacat baru → cek audit baru:** kalau menemukan kelas cacat yang belum ada
   di §11, tambahkan sebagai cek baru (huruf berikutnya) — dengan bukti (frame + angka)
   dan nama yang jelas. Jangan tambah cek tanpa bukti sekuat cek yang sudah ada.
4. **Setiap studi kasus → entri Bank baru:** format entri: sumber (judul + channel +
   angka), apa yang diukur, pelajaran (1–2 kalimat). Jangan hapus entri lama; kalau ada
   pelajaran baru yang bertentangan dengan yang lama, tulis keduanya + mana yang menang
   dan kenapa.
5. **Aturan sapu:** setelah memperbaiki SATU instansi cacat, sapu semua shot untuk pola
   yang sama. Setiap cek baru langsung diujikan ulang ke video terakhir yang sudah
   disetujui (retro-audit).
6. **Batasan alat:** tanpa generate video lewat prompt AI; maksimalkan tool gratis/
   yang sudah dimiliki; hormati lisensi (jangan pakai aset berhak cipta tanpa izin).
