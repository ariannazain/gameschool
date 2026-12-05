# RinjaniPixel

**Platform pembuat dan pemain game platformer 2D pixel art berbasis web.** RinjaniPixel memadukan etalase bermain (*Mode Gamer*) dan studio perancangan level lengkap (*Workspace Developer*) dalam satu aplikasi web responsif yang otomatis menyesuaikan layar penuh (`100dvh`) baik dalam orientasi **Landscape** maupun **Portrait**.

---

## Daftar Isi

1. [Fitur Utama](#fitur-utama)
2. [Alur Ruang Kerja: Mode Gamer vs Workspace Developer](#alur-ruang-kerja-mode-gamer-vs-workspace-developer)
3. [Kontrol Bermain & Pintasan Studio](#kontrol-bermain--pintasan-studio)
4. [Sistem Aset Hidup & Audio Chiptune](#sistem-aset-hidup--audio-chiptune)
5. [Arsitektur Sistem & Struktur Proyek](#arsitektur-sistem--struktur-proyek)
6. [Penyimpanan Data Lokal (`localStorage`)](#penyimpanan-data-lokal-localstorage)
7. [Cara Menjalankan Proyek](#cara-menjalankan-proyek)
8. [Laporan Temuan Review Kode & Rekomendasi](#laporan-temuan-review-kode--rekomendasi)

---

## Fitur Utama

### 1. Untuk Pemain (Mode Gamer)
- **Etalase Arcade & Speedrun Timer**: Menjelajahi dan memainkan game demo maupun game buatan kreator dalam mode *Pure Arcade* (HUD bersih dengan timer milidetik, rekor waktu terbaik per stage/kampanye, dan skor bintang).
- **Sampul Game & Daftar Stage**: Setiap proyek kampanye memiliki halaman sampul bertema (*Sakura Ceria*, *Rimba Tropis*, *Senja Candi*, *Arena Siber*) lengkap dengan pratinjau karakter utama, rekor speedrun, dan pemilihan stage.
- **Demo Cerita Sekolah Sakura**: 4 stage cerita klasik (*Kelas*, *Lapangan*, *Kantin*, dan *Lab TIK*) yang dapat dimainkan lewat peta dunia interaktif, lengkap dengan dialog NPC, misi sampingan, skill tree, pakaian adat, meracik pusaka, dan mode foto.
- **Layar Penuh Adaptif (`100dvh`) & Kontrol Sentuh**: Kanvas otomatis meluas mengisi layar tanpa celah kosong (*edge-to-edge*), mendukung mode orientasi **AUTO** (mengikuti layar perangkat), **LAND** (Landscape), dan **PORT** (Portrait dengan bingkai simulasi di desktop).

### 2. Untuk Pembuat Game (Workspace Developer)
- **Studio Editor Level 2D**:
  - **Multi-Layer**: Penempatan objek di lapisan `bg` (latar), `mid` (utama), dan `fg` (depan).
  - **Alat Kanvas Lengkap**: Mode Pilih/Geser/Marquee, Tempatkan objek, Kuas Bioma (`Rumput`, `Tanah`, `Keramik`, `Gurun`, `Hutan`, `Kayu`, `Batu Mario`, `Air Terjun`, `Kolam Air`, `Jalur Api`, `Jurang`), Salin-Tempel Area, Penghapus, serta **Undo/Redo** hingga 40 langkah.
  - **Presisi & Navigasi**: *Snap-to-Grid* (`Bebas` / `12px` / `24px` / `48px`), Zoom (`0.5x` – `1.25x`), Minimap navigasi cepat, dukungan dunia terbatas maupun *Unlimited World* / *Unlimited Space*.
  - **Mekanik Platformer & Logika**: Blok tanda tanya, blok pecah, platform satu arah, platform rapuh, platform es licin, pegas & pegas super, platform bergerak, ranjau bergerak, **Sakelar (Tuas/Pelat)**, **Pintu Terkunci** (saluran logika `A–D` atau kunci Emas/Rubi/Zamrud), **Pipa Warp**, **Checkpoint**, dan **Zona Pemicu** (dialog, geser cuaca, fokus kamera).
  - **Template Level Pemula**: 8 template siap pakai (*Lembah Ceria*, *Sakelar Kunci & Pintu*, *Parkour Pipa Warp*, *Arena Pegas & Boss*, *Open World Survival*, dan lainnya).
  - **Validator Level Otomatis (`CEK`)**: Memeriksa spawn yang tertimbun blok, ketersediaan bintang/boss sesuai kondisi menang, pasangan warp, kecocokan sakelar/kunci pintu, dan isi pesan zona dialog sebelum diterbitkan.
  - **Tes Instan & Debug Hitbox (`TES`)**: Uji coba langsung dari titik Spawn atau posisi Kamera aktif lengkap dengan sakelar overlay **Debug Hitbox**.
- **Editor Pixel Art `16×16`**: Menggambar sprite kustom (1–2 frame animasi) dengan 20 pilihan warna pastel/retro dan menetapkannya sebagai blok solid, platform satu arah, dekorasi, item koleksi, atau musuh patroli.
- **Pembuat Kampanye Multi-Stage**: Menggabungkan beberapa dunia buatan menjadi satu proyek game dengan judul, penulis, nama hero & pendamping, kostum adat, dan tema sampul.
- **Ekspor & Impor Kartrid**: Membagikan proyek game lengkap beserta dunia dan sprite kustomnya dalam format berkas `.kira-game.json` atau kode teks ringkas berawalan `KIRA1:...`.
- **Galeri Aset**: Menjelajahi dan mengunduh seluruh aset piksel bawaan sebagai gambar PNG transparan.

---

## Alur Ruang Kerja: Mode Gamer vs Workspace Developer

Secara bawaan saat aplikasi pertama kali dibuka, aplikasi berjalan dalam **Mode Gamer** agar pemain umum tidak terganggu oleh tombol atau alat pembuat level.

```
┌──────────────────────────────────────────────────────────────────────┐
│                        RINJANIPIXEL DIBUKA                           │
│                  Status Bawaan: MODE GAMER (Aman)                    │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
        ┌───────────────────────┴───────────────────────┐
        ▼                                               ▼
┌───────────────────────┐                     ┌────────────────────────┐
│      MODE GAMER       │                     │   GERBANG PIN STUDIO   │
│ • Main Game (Arcade)  │  Klik ikon "STUDIO" │   PIN Standar: 1234    │
│ • Demo Cerita (Peta)  │ ──────────────────► │  (Dapat diubah di tab  │
│ • Cari Fitur (Terbatas│                     │   Aturan Studio)       │
│   pada menu bermain)  │ ◄────────────────── └───────────┬────────────┘
│ • Tanpa akses Edit /  │  Klik tombol "GAMER"            │ PIN Benar
│   Debug Hitbox        │  di Studio / Beranda            ▼
└───────────────────────┘                     ┌────────────────────────┐
                                              │  WORKSPACE DEVELOPER   │
                                              │ • Studio Editor Level  │
                                              │ • Pixel Art Editor     │
                                              │ • Impor/Ekspor Kartrid │
                                              │ • Galeri Aset & Debug  │
                                              │ • Info Pendamping      │
                                              └────────────────────────┘
```

> [!NOTE]
> PIN standar untuk membuka **Workspace Developer** adalah `1234`. Setelah masuk ke Studio, PIN dapat diubah (4–6 digit angka) melalui tab **Aturan → PIN Workspace Developer**.

---

## Kontrol Bermain & Pintasan Studio

### Kontrol Bermain (`PlatformerCanvas`)

| Aksi | Keyboard (Desktop) | Layar Sentuh (Mobile / Portrait) |
| :--- | :--- | :--- |
| Gerak Kiri / Kanan | `Arrow Left` / `Arrow Right` atau `A` / `D` | Tombol panah kiri / kanan di kiri bawah |
| Lompat / Lompat Ganda / Melayang | `Arrow Up`, `W`, atau `Spasi` | Tombol **LOMPAT** di kanan bawah |
| Interaksi (NPC, Sakelar, Warp, Pintu) | `E` atau `Enter` | Tombol kontekstual **AKSI** saat berada di dekat objek |
| Jeda Permainan (*Pause*) | `Esc` atau `P` | Tombol ikon jeda di bilah atas |
| Cari Fitur Cepat | `/` (di luar kolom input) | Tombol ikon kaca pembesar (**CARI**) |
| Jurus Tari (Mode Cerita RPG) | `F` | Tombol skill di dok bawah |
| Meditasi / Fast Travel / Misi / Skill / Tas | `C` / `M` / `Q` / `K` / `B` | Tombol menu pada bilah atas Peta / Gameplay RPG |

### Pintasan Keyboard Studio (`EnvironmentEditor`)

| Pintasan | Fungsi |
| :--- | :--- |
| `Ctrl/Cmd + Z` | Undo langkah terakhir |
| `Ctrl/Cmd + Y` atau `Ctrl/Cmd + Shift + Z` | Redo langkah |
| `Ctrl/Cmd + C` / `Ctrl/Cmd + V` | Salin & tempel objek terpilih |
| `Ctrl/Cmd + D` | Duplikat objek terpilih |
| `Ctrl/Cmd + G` | Gabungkan objek terpilih menjadi grup |
| `Delete` / `Backspace` | Hapus objek terpilih (kecuali titik Spawn/Finish) |
| `Esc` | Batalkan seleksi atau keluar dari mode Tes Studio |

---

## Sistem Aset Hidup & Audio Chiptune

### 1. Katalog Aset Piksel (154 Aset Bawaan)
Seluruh **154 aset bawaan** berformat grid `16×16` (skala rendering dasar `PIXEL_SCALE = 3`, yaitu `48×48` piksel per blok grid) dan **100% telah memiliki animasi minimal 2 frame** ditambah efek gerak hidup berkala (*sway* dedaunan, *bob* item melayang, dan *breathe* karakter/properti):

| Kategori | Jumlah Aset | Beranimasi | Contoh Aset |
| :--- | :---: | :---: | :--- |
| **Platformer** | 49 | 49/49 | Blok tanya, pegas, sakelar, pintu terkunci, pipa warp, ranjau, boss |
| **Karakter** | 25 | 25/25 | Kira, Ren, Guru Hana, Perawat Sari, Pustakawan Tama, Keluarga |
| **Kerajinan** | 13 | 13/13 | Selendang, kipas tradisi, kris, bahan kerajinan & pusaka tari |
| **Bioma** | 13 | 13/13 | Tile rumput, tanah, gurun, hutan, kayu, batu, air terjun, api |
| **Kelas** | 11 | 11/11 | Papan tulis, meja belajar, rak buku, globe, loker, jam dinding |
| **Lapangan** | 11 | 11/11 | Pohon sakura, gerbang sekolah, ring basket, bangku, tiang bendera |
| **Kantin** | 10 | 10/10 | Konter kantin, meja makan, bento, susu, jus, kulkas, kompor |
| **Lab** | 10 | 10/10 | Monitor PC, server, papan sirkuit, proyektor, meja lab, robot |
| **Hewan** | 7 | 7/7 | Mochi si kucing, kelinci pastel, panda bambu, monyet jahil, burung |
| **Candi** | 5 | 5/5 | Relief candi, batu padma meditasi, lentera taman, gerbang candi |
| **Total** | **154** | **154/154** | **Seluruh aset memiliki motion aktif di kanvas & galeri** |

### 2. Synthesizer Audio Chiptune (`src/audio/chiptune.ts`)
Audio dihasilkan langsung di browser menggunakan **Web Audio API** tanpa berkas audio eksternal, terdiri dari efek suara (`jump`, `coin`, `bump`, `stomp`, `interact`, `switchToggle`, `doorUnlock`, `correct`, `wrong`, `stageClear`) serta **6 preset BGM per stage**:
1. `none` — *Hening (Tanpa Musik)*
2. `ceria_sakura` — *Ceria Sakura* (132 BPM, Triangle)
3. `ekspedisi_rimba` — *Ekspedisi Rimba* (118 BPM, Sine)
4. `misteri_candi` — *Misteri Candi* (104 BPM, Triangle)
5. `aksi_siber` — *Aksi Siber* (146 BPM, Square)
6. `pertarungan_boss` — *Pertarungan Boss* (152 BPM, Sawtooth)

---

## Arsitektur Sistem & Struktur Proyek

Aplikasi dibangun sebagai **Single-Page Application (SPA)** menggunakan **React 19**, **TypeScript**, **Tailwind CSS v4**, **Lucide React**, dan **HTML5 Canvas 2D**.

```text
rinjanipixel/
├── index.html                        # Entry HTML, metadata RinjaniPixel & Google Fonts
├── metadata.json                     # Metadata manifest AI Studio
├── package.json                      # Konfigurasi skrip & dependensi
├── vite.config.ts                    # Konfigurasi Vite + Tailwind CSS plugin
└── src/
    ├── App.tsx                       # Pengelola state global, routing tampilan & gerbang peran
    ├── index.css                     # Utilitas piksel, @keyframes pixel-motion-live & font
    ├── main.tsx                      # Mount React root
    ├── audio/
    │   └── chiptune.ts               # Synthesizer SFX & BGM loop Web Audio API
    ├── assets/
    │   ├── pixelPalette.ts           # Palet warna piksel & renderer grid ke HTMLCanvasElement
    │   ├── spriteMotionGen.ts        # Generator frame animasi deterministik (15 gaya gerak)
    │   ├── characterSprites.ts       # Sprite karakter utama & NPC
    │   ├── biomeSprites.ts           # Sprite ubin bioma & platform mekanik
    │   └── schoolSprites.ts          # Katalog terpadu 154 sprite + prop sekolah/candi/hewan
    ├── game/
    │   ├── levels.ts                 # Definisi tipe LevelConfig, konstanta dunia & 4 stage cerita
    │   ├── customLevels.ts           # Palet editor, kuas bioma, tema langit & 8 template level
    │   ├── customSprites.ts          # Model & cache sprite piksel kustom 16x16
    │   ├── gameProjects.ts           # Model proyek kampanye, tema sampul & rekor speedrun Arcade
    │   ├── demoCampaigns.ts          # Seeder 2 game demo Arcade bawaan
    │   ├── cartridge.ts              # Builder, encoder/decoder KIRA1:... & ekspor/impor JSON
    │   ├── levelValidator.ts         # Validator kelayakan level sebelum dimainkan
    │   └── rpgTypes.ts               # State RPG Demo Cerita (quest, skill, pakaian, crafting)
    ├── utils/
    │   ├── studioNavigation.ts       # Registri fitur, peran Gamer/Dev, PIN & orientasi layar
    │   ├── editorEntities.ts         # Manipulasi entitas editor (marquee, grup, copy-paste, Z-order)
    │   ├── seasonMotion.ts           # Engine gerak hidup sprite & renderer grid bioma
    │   ├── backdropRenderer.ts       # Renderer latar belakang outdoor/indoor edge-to-edge
    │   └── kiraOverlayRenderer.ts    # Renderer kostum & aksesori Kira di kanvas
    └── components/
        ├── MarioTitleScreen.tsx      # Layar beranda interaktif RinjaniPixel
        ├── ArcadeHubScreen.tsx       # Etalase game buatan kreator & demo
        ├── GameCoverScreen.tsx       # Halaman sampul game & pemilih stage kampanye
        ├── MarioWorldMap.tsx         # Peta dunia Demo Cerita (4 stage)
        ├── PlatformerCanvas.tsx      # Mesin permainan 60 FPS + HUD + kontrol sentuh
        ├── EnvironmentEditor.tsx     # Studio Editor Level 2D & manajemen proyek
        ├── PixelArtEditorModal.tsx   # Studio lukis sprite piksel 16x16
        ├── CartridgeModal.tsx        # Modal ekspor & impor kartrid JSON / kode teks
        ├── AssetGallery.tsx          # Galeri penelusuran & unduh aset PNG
        ├── DeveloperGateModal.tsx    # Modal verifikasi PIN Workspace Developer
        ├── FeatureSearchModal.tsx    # Pencarian cepat fitur dengan filter peran
        └── ...                       # Modal RPG (Quest, FastTravel, Skill, Wardrobe, Craft, Photo)
```

---

## Penyimpanan Data Lokal (`localStorage`)

Seluruh progres pemain, level buatan, sprite kustom, dan preferensi studio disimpan secara lokal di peramban pengguna:

| Kunci `localStorage` | Fungsi |
| :--- | :--- |
| `rinjani_workspace_role_v1` | Peran aktif (`gamer` atau `developer`) |
| `rinjani_dev_pin_v1` | PIN akses Workspace Developer (standar: `1234`) |
| `rinjani_orientation_mode_v1` | Preferensi orientasi layar (`auto` / `landscape` / `portrait`) |
| `kira_game_projects_v1` | Daftar proyek kampanye game buatan kreator & demo |
| `kira_created_worlds_v1` | Daftar dunia kustom yang dibuat di Studio Editor |
| `kira_custom_levels_v1` | Modifikasi kustom terhadap 4 stage cerita bawaan |
| `kira_custom_sprites_v1` | Daftar sprite pixel art 16×16 buatan pengguna |
| `kira_arcade_records_v1` | Rekor skor tertinggi & waktu speedrun terbaik per proyek/stage |
| `kira_rpg_state_v2` | Progres RPG Demo Cerita (level, bintang, skill, inventori, misi) |
| `kira_demo_seeded_v1` | Penanda bahwa 2 kampanye demo Arcade bawaan sudah diinisialisasi |

---

## Cara Menjalankan Proyek

### Prasyarat
- **Node.js** versi 18 atau lebih baru
- **npm**

### Langkah Menjalankan

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan di port 3000
npm run dev

# 3. Verifikasi pengecekan tipe TypeScript
npm run lint

# 4. Bangun bundel produksi ke folder dist/
npm run build
```

Aplikasi berjalan secara penuh di sisi klien (*client-side SPA*) tanpa memerlukan database eksternal atau kunci API untuk seluruh fitur editor dan permainannya.

---

## Laporan Temuan Review Kode & Rekomendasi

Berdasarkan audit langsung terhadap seluruh `38.789` baris kode TypeScript/TSX dan konfigurasi proyek, berikut ringkasan kekuatan dan temuan yang perlu diperhatikan pada iterasi berikutnya:

### Kekuatan Utama
1. **Verifikasi Build & Tipe Bersih**: Kompilasi `vite build` dan pemeriksaan `tsc --noEmit` berjalan sukses tanpa error.
2. **Pemisahan Peran Jelas & Aman untuk Pengguna Awam**: Default ke Mode Gamer menyembunyikan tombol edit/debug dari UI, sementara akses Studio terjaga oleh gerbang PIN dengan navigasi ikon yang unik (tanpa ikon ganda per bilah menu).
3. **Pipa Aset & Audio Mandiri**: 154/154 aset piksel sudah terverifikasi memiliki animasi dan gerak hidup, dipadukan dengan audio Web Audio API sehingga aplikasi ringan tanpa ketergantungan aset media eksternal.
4. **Kesesuaian Layar Penuh**: Penggunaan `ResizeObserver` dengan kamera logis `800×450` yang diperluas otomatis memastikan tidak ada ruang kosong di layar Landscape maupun Portrait.

### Temuan Audit & Rekomendasi Tindak Lanjut

| Prioritas | Kategori | Temuan Aktual di Kode | Rekomendasi |
| :---: | :--- | :--- | :--- |
| **Tinggi** | **Konfigurasi & Branding** | `index.html` sudah bernama **RinjaniPixel**, namun `metadata.json` masih bernama `"Kira: Penjelajah Siber"` dan `package.json` masih memakai `"name": "react-example"`, `"version": "0.0.0"`. | Sinkronkan `name`/`description` di `metadata.json` dan `package.json` agar konsisten dengan merek **RinjaniPixel**. |
| **Tinggi** | **Kebersihan Dependensi** | Paket `@google/genai`, `express`, `@types/express`, `dotenv`, dan `motion` terpasang di `package.json`, tetapi tidak ada satu pun yang diimpor di `src/` atau `index.html`. `vite.config.ts` dan `.env.example` juga masih menyertakan `GEMINI_API_KEY` yang tidak dipakai. | Hapus paket yang tidak digunakan dan bersihkan definisi `GEMINI_API_KEY` di `vite.config.ts` agar ukuran instalasi lebih ramping. |
| **Sedang** | **Modularitas Kode** | `src/components/EnvironmentEditor.tsx` (**8.460 baris**) dan `src/components/PlatformerCanvas.tsx` (**5.768 baris**) berukuran sangat besar karena menggabungkan logika fisika/canvas loop, state form, dan UI modal dalam satu berkas. | Pecah menjadi hook dan sub-komponen terpisah (mis. panel properti editor, modul fisika tabrakan, dan renderer HUD) agar pemeliharaan lebih cepat. |
| **Sedang** | **Persistensi & Keamanan PIN** | Seluruh data tersimpan di `localStorage` (kunci masih campuran awalan `kira_*` dan `rinjani_*`) dan PIN Developer (`rinjani_dev_pin_v1`) diverifikasi di sisi klien. | Edukasikan pengguna untuk rutin **Ekspor Kartrid JSON** sebagai cadangan data; jika kelak butuh akun multi-perangkat atau proteksi studio ketat, pindahkan autentikasi ke server. |
| **Sedang** | **Estetika Medan / Jalan** | Ubin bioma saat ini dirender berbasis grid persegi `48×48px` (`TILE_GRID_SIZE = 48`) sehingga tepi antara tanah dan rumput masih terlihat kotak tegas. | Terapkan sistem *auto-tiling* (Wang / Blob 47-tile) atau overlay tepi lembut (*dithering* piksel) untuk membuat transisi jalan dan medan lebih organik. |
| **Rendah** | **Pengujian Otomatis** | Belum tersedia skrip unit test (`vitest`/`jest`) untuk menguji logika kritis seperti `validateLevelConfig`, `cartridge.ts`, dan `editorEntities.ts`. | Tambahkan unit test otomatis minimal untuk validator level, serializer kartrid `KIRA1:`, dan utilitas manipulasi entitas editor. |
