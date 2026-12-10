# PETA 2D / 3D — cari jalur & gaya, jangan bingung waktu editing

Peta ini untuk agent yang mengerjakan editing video: mau 2D, mau 3D, atau mau
kombinasi 2D + 3D — jalurnya apa, gayanya yang mana, render-nya lewat mana.
Satu mesin di bawah semuanya: **HyperFrames** (HTML di-render jadi video
frame demi frame, deterministik). Bedanya ada di isi komposisinya.

**Pintu masuk:** skill induk `motion`
(`~/workspace/custom-skills/motion/SKILL.md`) — baca itu dulu; peta ini
adalah detailnya (jalur + gaya) yang dirujuk skill induk.

Acuan visual gaya: space **Katalog Gaya Motion-Craft** (sidebar) + kartu
per gaya di `~/workspace/projects/motion-craft/styles-catalog/cards/`.
Spesifikasi tiap gaya: `~/workspace/projects/motion-craft/hyperframes/references/styles/`.

## 0. Ringkasan satu baris

| Mau | Pakai | Render |
|---|---|---|
| 2D | Skill motion-craft (44 gaya) + komposisi HTML HyperFrames | `npx hyperframes render -c compositions/<id>.html -o out/v1.mp4` |
| 3D | HyperMotion (Three.js) + 4 gaya 3D motion-craft | `npx hyperframes snapshot --at ...` dulu, lalu `npx hyperframes render --quality draft --strict -o out/film.mp4` |
| Kombinasi | Satu komposisi HTML: scene 3D HyperMotion + overlay 2D motion-craft, atau sekuens shot 3D + shot 2D | Sama seperti di atas, per komposisi; gabung pakai FFmpeg bila beda komposisi |

## 1. Jalur 2D

| Rute | Skill / proyek | Pakai untuk | Perintah / catatan |
|---|---|---|---|
| motion-craft HyperFrames | `~/workspace/projects/motion-craft/hyperframes/` (pasang: `./install.sh` → `~/workspace/custom-skills/`) | Motion graphics 2D: 44 gaya, 103 storyboard (T001–T103), 19 pola kartu/grid/3D, kamera spline, 65 SFX dasar (+12 Foley = 77), 64 musik (katalog) | Alur 5 langkah di `SKILL.md` §5: `lint.mjs` + `npx hyperframes check --json` → `snapshot` → `render -c` + gate `node "<skill>/scripts/inspect-motion.mjs" --video out/pilot-swiss-spotlight.mp4 --geometry research/geometry.json --comp <id> --frames <indeks-frame-dipisah-koma> --require-complete --allow-freeze` (Flag `--allow-freeze` dipakai karena video sengaja punya hold diam — tanpa hold disengaja, jalankan tanpa flag itu supaya freeze yang tidak disengaja tetap ketahuan. Lihat motion-craft §5 langkah 3.) → `evaluate-video.mjs` → serah. (Plan `plan-motion.mjs` itu §2 dan scaffold `scaffold-hyperframes.mjs` dirujuk di `references/BRIEF-INTAKE.md` — keduanya bukan §5.) Pilot "Swiss Spotlight" (#12 + T040) terverifikasi. |
| oxframe (scene prosedural Rust) | `~/.local/bin/oxframe` (butuh `export PATH="$HOME/.cargo/bin:$PATH"`) | Scene 2D prosedural — render 2D tercepat di VM (12 dtk 1080×1920 ≈ 25 dtk) | `oxframe render --scene <scene> --out out/v1.mp4`. **Bukan** untuk komposisi HTML — tidak kenal flag `-c`. |
| video_2d Route A | `~/workspace/custom-skills/video_2d/` | Video 2D dari kode, renderer Python lokal (default di VM) | `render_2d.py`. |
| video_2d Route B | EffectCraft | Motion graphics polished / profesional | EffectCraft CLI/MCP. |
| video_2d Route C | Blender | 2D flat JANGAN pakai Blender (Route A / EffectCraft lebih cepat) — Blender untuk 3D / SVG-extrude hero | Blender Python API. |
| video_2d Route D | Lottie | Ikon / loader / stiker TANPA teks (teks tanpa glyph di-embed ditolak) | `rasterlottie_cli`. Jangan `lottie-to-mp4` / `puppeteer-lottie`. |
| video_2d Route E/F | FilmCraft / HyperFrames | Route F = HyperFrames (lihat motion-craft di atas) | — |
| lyric_motion | `~/workspace/custom-skills/lyric_motion/` | Video lirik gaya IDE (lirik = kode yang diketik, kamera liar) — 2D | Proyek pilot: Bertaut (Nadin Amizah), golden moment 110.9–138.0 dtk. |
| motion_short / motion_polish | `~/workspace/custom-skills/motion_short/`, `motion_polish/` | Grammar editing Shorts + polish 2D (bukan renderer) | Dipakai bersama rute 2D mana pun. |

**Dilarang:** Remotion (ditolak Dayat 25 & 30 Nov 2026 — terjemahkan brief Remotion
ke Route F HyperFrames). Jangan render komposisi HTML pakai `oxframe render`.

## 2. Jalur 3D

| Rute | Skill / proyek | Pakai untuk | Perintah / catatan |
|---|---|---|---|
| HyperMotion (dari RobMotion) | Repo ini — `engine/hypermotion.js` (Three.js 0.186.1 imperatif, ES module, tanpa React) | **3D beneran:** geometri, cahaya, kamera, avatar balok plastik ekspresif, set 3D sinematik, hard-cut per frasa VO, punch-in zoom, handheld jitter | `forms/` (cair/kental/kenyal/gemoy), `expressions/`, `textures/`, `films/`, `compositions/`. Kontrak: semua animasi fungsi murni dari waktu `t` (tanpa `Date.now`/random tanpa seed, PRNG `mulberry32`); builder kembalikan `{ group, update(t) }`. Render: `npx hyperframes snapshot --at 0.5,2.5,4.5` → `npx hyperframes render --quality draft --strict -o out/film.mp4`. Demo v1–v6 di `out/` (demo-draft = v1, lalu demo-v2..v6). Batas: lihat `SKILL.md` §12. |
| Gaya 3D motion-craft | 4 gaya di §3 (tampilan 3D, render 2D — BUKAN geometri 3D) | Produk bervolume, teknologi futuristik, arsitektur/sistem | Dipakai lewat skill motion-craft seperti gaya lain (lihat §1). |
| semi_3d | `~/workspace/custom-skills/semi_3d/` | Ilusi 3D dari aset 2D — **TANPA generate 3D, TANPA model 3D** (aturan Dayat, harga mati) | Rute terbukti ($0): (1) **utama — 2.5D multiplane HyperFrames Route F:** aset 2D dipisah layer FAR/MID/NEAR + parallax GSAP (PoC terbukti); (2) code-extrude: prop ditumpuk 5–8 lapis offset; (3) EffectCraft 3D (kamera DOF, lampu, bayangan, `.glb` — `ec-3d-showcase.mp4` terbukti); (4) Blender SVG→extrude→Cycles CPU hanya untuk prop hero sekali-jadi. **Dicoret:** image-to-3D AI, depth-map AI, video generatif. |
| Blender (3D nyata) | video_2d Route C | 3D nyata bila HyperMotion belum bisa (Blender mencakup 3D lebih baik daripada Three.js, tanpa browser/WebGL) | Blender Python API; Grease Pencil native TIDAK jalan di VM ini. |

## 3. Gaya: mana 2D, mana 3D (44 gaya motion-craft)

### 3D — 4 gaya (tampilan 3D; render-nya tetap 2D, bukan geometri Three.js)

| # | Gaya | Untuk apa | Palet / font judul |
|---|---|---|---|
| 07 | Isometric | Arsitektur sistem, logistik, kota, SaaS | `#F4EFE6` / `#FF6B35`, IBM Plex Sans Condensed |
| 08 | Clay 3D | Produk ramah, anak, kesehatan, kuliner | `#F7EDE2` / `#FF8FA3`, Baloo 2 |
| 27 | Wireframe dan Low-Poly 3D | Teknologi, AI, data, game | `#0C1015` / `#FF7A1A`, Space Mono |
| 37 | Inflatable 3D | Produk konsumer, hiburan, anak muda, merek ceria | `#FFF4E6` / `#FF4D6D`, Fredoka |

### 2D dengan nuansa 3D — 2 gaya (tetap dihitung 2D)

| # | Gaya | Nuansa 3D-nya |
|---|---|---|
| 16 | Y2K Kromium | Objek krom bervolume dari gradien refleksi (tepi mengikuti volume) |
| 19 | Papercut Berlapis | Kedalaman dari jumlah lapisan kertas + bayangan kontak (2.5D) |

### 2D — 38 gaya sisanya

01 Cyberpunk · 02 Doodle · 03 Zine Fotokopi · 04 Grafiti · 05 Topografi ·
06 Memphis · 09 Comic Book · 10 Split Flap · 11 Neo-Brutalism ·
12 Swiss Internasional · 13 Bauhaus dan Konstruktivis · 14 Risograph ·
15 VHS Analog · 17 Pixel Art 8-Bit · 18 Blueprint · 20 Collage Scrapbook ·
21 Mid-Century 70-an · 22 Art Deco · 23 Ukiyo-e · 24 Nusantara (Batik, Wayang,
Arabesque) · 25 Koran Editorial · 26 Terminal CLI · 28 Glitch · 29 Neon Signage ·
30 Papan Tulis Kapur · 31 Film Noir · 32 Retro-Futurism · 33 Woodcut dan
Engraving · 34 Rubber Hose 1930-an · 35 Manga · 36 Data Editorial · 38 Peta
Transit · 39 HUD Game · 40 Siaran Olahraga · 41 Cat Air · 42 Krayon dan Pastel
Minyak · 43 Motion Reel Editorial · 44 Apple-Inspired Interactive Motion.

**Sumber klasifikasi:** klasifikasi 2D/3D di atas adalah penilaian dari isi tiap
file gaya, bukan dari sumber independen: #07 memakai proyeksi isometrik
(`x=(u−v)×cos(30°)`, `y=(u+v)×sin(30°)−z`); #08/#27/#37 bertajuk 3D (Clay 3D,
Wireframe dan Low-Poly 3D, Inflatable 3D); #16 "tepi yang mengikuti volume";
#19 "Kedalaman datang dari jumlah lapisan"; #23 menolak tampilan kartu 3D
("tidak berbayang seperti kartu 3D"); #36 menolak perspektif 3D
("Hilangkan perspektif 3D").

**Jangan ketukar:** 19 pola **Card/Grid/3D** (`CARD-GRID-3D-PATTERNS.md`:
Coverflow, Ferris Wheel, Cube Roll, Cylinder, Helix, Sphere, …) adalah pola
gerak kartu 3D yang bisa dipakai di gaya **apa pun** — pola 3D ≠ gaya 3D.
Pakai `Card3DItem.stylePreset` untuk mewarnai pola dengan palet gaya yang dipilih.

## 3.5 Inventaris gaya visual — TERPUSAT (perintah Dayat 10 Des 2026)

**Satu-satunya daftar gaya visual yang resmi ada DI SINI.** Jangan bikin daftar gaya di sub-skill lain — sub-skill hanya menunjuk ke sini. Total **56 gaya visual bernama** + inventaris 3D HyperMotion + 19 pola gerak. Kalau ada gaya baru yang terbukti jalan, daftarkan di sini dulu, baru dipakai.

| Keluarga | Jumlah | Isi | Pemilik (sub-skill) | Masuk lewat |
|---|---|---|---|---|
| motion-craft | 44 | Daftar lengkap di §3 di atas (3D 4, nuansa-3D 2, 2D 38) | motion-craft skill | `~/workspace/projects/motion-craft/hyperframes/SKILL.md` §2, kartu di `styles-catalog/cards/` |
| animation-styles (ex-Remotion) | 8 | whiteboard, papercut, flat vector, crayon book, watercolour, ukiyo-e, claymation, sticker explainer | motion_polish §17 (aturan pakai) | Pilih 1 gaya/video, catat di storyboard; gaya aman edukasi anak: flat vector, crayon book, sticker explainer, papercut |
| video_2d bernama | 1 | gaya1 — kota mini 2.5D isometrik soft pastel malam mati listrik | video_2d | `~/workspace/custom-skills/video_2d/styles/gaya1-kota-mini-mati-listrik.md` |
| youtube-shorts | 3 | Keluarga gaya visual Shorts 3 channel: "Fakta Rantai Penasaran" (Kaca Pembesar), "Laut Dalam Teal" (Hewan Unik), "Amazing Facts Profesor" (Mr John) — resep as-built per channel, BUKAN template untuk diulang; §7.O (Gate Unik) berlaku penuh | youtube (induk) + channel skill pemilik | Kaca: `~/workspace/custom-skills/youtube/channels/kaca-pembesar/SKILL.md` § Desain visual; HU: `~/workspace/custom-skills/youtube/channels/hewan-unik/SKILL.md` sub-§ Laut Dalam Teal; MJ: `~/workspace/custom-skills/youtube/channels/english-test/SETUP.md` § Desain visual |
| HyperMotion 3D | — | Bukan gaya gambar: avatar balok plastik, `forms/` (cair/kental/kenyal/gemoy), `expressions/`, `textures/`, `films/`, `compositions/`, set 3D sinematik | HyperMotion skill | `~/workspace/custom-skills/hypermotion/SKILL.md` §2–§12; inventaris kanonik `ASSET_MAP.md` |
| Pola gerak (bukan gaya) | 19 | Card/Grid/3D: Coverflow, Ferris Wheel, Cube Roll, Cylinder, Helix, Sphere, … — bisa dipakai di gaya apa pun | motion-craft | `CARD-GRID-3D-PATTERNS.md`, `Card3DItem.stylePreset` |

**Alur pakai (biar agent tidak nyasar):** 1. Baca skill induk `motion` §1 (indeks katalog). 2. Pilih keluarga + gaya di tabel di atas. 3. Masuk ke sub-skill pemiliknya (kolom "Masuk lewat") dan ikuti alurnya. 4. Jangan pilih gaya dari daftar di sub-skill — kalau sub-skill masih memegang daftar sendiri, itu pecahan yang harus dihapus dan diganti penunjuk ke sini.

(Catatan: repo `animation-styles` dihapus dari VM 10 Des 2026 — Remotion dihapus atas perintah Dayat. 8 gayanya selamat di tabel ini; jangan install ulang Remotion untuk mengakses repo itu.)

## 4. Kombinasi 2D + 3D

Satu mesin (HyperFrames HTML → video), jadi kombinasi tinggal soal susunan
di dalam komposisi. Empat pola yang sudah jelas jalannya:

- **Pola A — sekuens:** shot 3D HyperMotion (hero / establishing: avatar + set)
  lalu shot 2D motion-craft (penjelasan / kartu / data) dalam satu film.
  Render per komposisi, gabung pakai FFmpeg — atau satu root `index.html`
  dengan beberapa sub-komposisi.
- **Pola B — satu frame:** scene 3D HyperMotion sebagai panggung + overlay 2D
  di screen-space (judul kinetik, kartu, HUD, caption). Komponen motion-craft
  seperti `BottomSubtitleBar` / `KineticWords` memang hidup di luar kamera.
- **Pola C — 2.5D multiplane:** aset 2D dipisah layer FAR/MID/NEAR + parallax
  beda kecepatan (rute utama semi_3d, PoC terbukti) — jalan tengah saat
  butuh kedalaman tanpa mesin 3D.
- **Pola D — gaya 3D sebagai bingkai:** gaya 3D motion-craft (#07 Isometric, #08 Clay 3D, #27 Wireframe, #37 Inflatable 3D) dipakai sebagai HUD / bingkai / kartu di atas render 3D HyperMotion.

**Aturan kombinasi:** satu kontrak render HyperFrames (§0 skill motion-craft:
`.clip` + `data-start`/`data-duration`, `window.__timelines`, deterministik,
tanpa `Date.now` / random tanpa seed / fetch jaringan). Snapshot dulu sebelum
render penuh. Jangan campur scene Rust oxframe dengan komposisi HTML dalam
satu render — render terpisah lalu gabung.

## 5. Keputusan cepat

| Mau… | Pakai | Jangan pakai |
|---|---|---|
| Video penjelasan 2D cepat | motion-craft + gaya 2D (§3) | Remotion |
| Karakter / avatar 3D | HyperMotion (§2) | Generate 3D / model 3D |
| Produk bervolume / material | Gaya 3D #08 / #37, atau `forms/` HyperMotion | — |
| Teknologi / data futuristik | Gaya 3D #27 Wireframe | — |
| Arsitektur / sistem | Gaya 3D #07 Isometric | — |
| Kedalaman tanpa mesin 3D | semi_3d Pola C (2.5D multiplane) | Image-to-3D AI, depth-map AI |
| 2D + 3D sekaligus | Pola A–D (§4) | oxframe untuk komposisi HTML |
| Kartu bergerak 3D di gaya apa pun | 19 pola Card/Grid/3D | Mengira pola = gaya 3D |
