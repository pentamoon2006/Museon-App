# MUSEON — Museum Ticketing & Interactive Gallery Map

**MUSEON** adalah aplikasi web pemesanan tiket museum, panduan denah galeri interaktif, dan penerbitan e-tiket digital kuratorial untuk **Museum Perjuangan** dan **Museum Nusantara**. Dibangun dengan arsitektur state terpusat, animasi transisi direksional berbasis Framer Motion (`motion/react`), perhitungan harga real-time, ekspor e-tiket PNG/PDF, serta penyimpanan riwayat tiket di `localStorage`.

---

## Fitur Utama

1. **Katalog Museum Kuratorial (`MuseumListScreen`)**
   - Menampilkan **Museum Perjuangan** dan **Museum Nusantara** lengkap dengan foto arsitektural, jam operasional, harga awal dinamis, dan lencana ketersediaan **`Sisa 7`** dengan animasi *shimmer* dan *pulse* halus.
   - Tombol cepat **Tiket Saya** di header atas untuk membuka riwayat tiket tersimpan.
2. **Peta Galeri Interaktif & Bottom Sheet (`MuseumMapScreen`)**
   - Denah lantai 1 dan lantai 2 dengan pin zona pameran interaktif dan perpindahan antar-museum.
   - *Bottom sheet* yang dapat ditarik (*drag-to-expand/collapse*) maupun ditekan untuk melihat detail artefak unggulan, aksesibilitas kursi roda, dan durasi audio guide.
3. **Pemilihan Jadwal & Kalkulasi Harga Real-Time (`TicketSelectionScreen`)**
   - Memilih **Museum Perjuangan** vs **Museum Nusantara** secara dinamis memperbarui judul header, tarif dasar kategori tiket (*Dewasa*, *Pelajar/Mahasiswa*, *Wisatawan Mancanegara*), dan daftar sesi kunjungan.
   - Kalkulasi otomatis subtotal, biaya layanan per tiket, dan total bayar secara real-time.
4. **Checkout & Validasi Pengunjung (`CheckoutScreen`)**
   - Validasi formulir nama lengkap, alamat email, dan nomor telepon serta pilihan metode pembayaran (*QRIS Instan*, *Virtual Account Bank*, *Dompet Digital*).
5. **E-Tiket Digital, QR/Barcode & Ekspor (`ETicketScreen`)**
   - Menerbitkan **Kode Booking Unik** (`MSN-PRJ-...` atau `MSN-NST-...`) yang langsung di-encode menjadi **QR Code SVG** dan **Barcode SVG** deterministik.
   - Tombol **Unduh E-Tiket (PNG/PDF)** untuk mengunduh kartu e-tiket beresolusi tinggi sebagai gambar `.png` maupun mencetak/menyimpan sebagai PDF.
6. **Riwayat Tiket Lokal (`MyTicketsScreen`)**
   - Setiap transaksi sukses otomatis tersimpan ke `localStorage` (`museon_saved_tickets_v1`) agar tetap tersedia setelah halaman dimuat ulang.

---

## Arsitektur Aplikasi

```text
src/
├── App.tsx                         # Root layout, MotionConfig & AnimatePresence directional router
├── index.css                       # Global Tailwind v4 import, CSS color tokens, shimmer & print CSS
├── context/
│   └── BookingContext.tsx          # Centralized React Context (state museum, sesi, harga, visitor, tiket)
├── data/
│   └── museums.ts                  # Katalog Museum Perjuangan & Museum Nusantara, sesi, kategori, zona peta
├── utils/
│   ├── bookingLogic.ts             # Pure functions: pricing, booking ID, QR/barcode matrix, validation, transitions
│   ├── bookingLogic.test.ts        # Unit tests (node:test) untuk logika pemesanan & transisi
│   ├── ticketStorage.ts            # Helper persistensi localStorage untuk riwayat Tiket Saya
│   └── ticketExport.ts             # Canvas PNG renderer & print-to-PDF exporter
└── components/
    ├── TopHeader.tsx               # Header 3-zona dengan judul museum dinamis & tombol Tiket Saya
    ├── MuseumListScreen.tsx        # Halaman beranda daftar museum
    ├── MuseumMapScreen.tsx         # Peta interaktif 2 lantai + draggable Framer Motion bottom sheet
    ├── TicketSelectionScreen.tsx   # Pemilih tanggal, sesi, dan stepper kategori tiket
    ├── CheckoutScreen.tsx          # Form data pengunjung & pilihan pembayaran
    ├── ETicketScreen.tsx           # Layar Pembayaran Berhasil, QR/Barcode, & Unduh PNG/PDF
    ├── MyTicketsScreen.tsx         # Daftar riwayat tiket dari localStorage
    ├── TicketCodes.tsx             # Komponen SVG QRCodeSvg & BarcodeSvg
    └── SisaBadge.tsx               # Komponen lencana "Sisa 7" dengan animasi shimmer/pulse
```

---

## Flowchart Mapping & Transisi Layar

Aplikasi menerapkan transisi direksional berbasis Framer Motion (`easeOut`, durasi `0.35s`):
- **Maju (Forward)**: `x: 40 -> 0` (masuk dari kanan ke kiri), keluar `x: 0 -> -40`.
- **Mundur (Backward)**: `x: -40 -> 0` (masuk dari kiri ke kanan), keluar `x: 0 -> 40`.

```mermaid
flowchart TD
    A[Museum List / Beranda] -->|Pilih Museum: Pesan Tiket| C[Ticket Selection]
    A -->|Buka Peta Galeri| B[Museum Map + Draggable Bottom Sheet]
    A -->|Klik 'Tiket Saya' di Header| F[My Tickets - localStorage]
    B -->|Pesan Tiket Museum| C
    C -->|Lanjut ke Data Pengunjung| D[Visitor & Payment Checkout]
    D -->|Bayar Sekarang - Generate Booking ID| E[Pembayaran Berhasil / E-Ticket]
    E -->|Unduh E-Tiket PNG / Simpan PDF| E
    E -->|Selesai - Reset Flow| A
    F -->|Buka E-Tiket Tersimpan| E
```

---

## Color Tokens

Desain visual mengusung palet **Archival Warm Paper** yang hangat, kuratorial, dan memiliki kontras tinggi (WCAG AA):

| Token CSS | Nilai Hex | Peran Visual |
| :--- | :--- | :--- |
| `--museon-canvas` | `#FBF9F5` | Latar kanvas utama (*Archival Warm Paper*) |
| `--museon-surface` | `#FFFFFF` | Permukaan kartu utama dan tiket |
| `--museon-limestone` | `#F2EDE4` | Latar sekunder (*Warm Limestone*), bilah info & tab |
| `--museon-border` | `#E5DDD0` | Garis batas hairline & pemisah kartu |
| `--museon-ink` | `#1C1917` | Teks utama & header e-tiket (*Antique Charcoal*) |
| `--museon-ink-muted` | `#57534E` | Metadata, subjudul, dan label sekunder |
| `--museon-accent` | `#9A3412` | Aksen utama kuratorial (*Terracotta*), CTA, harga total |
| `--museon-accent-hover` | `#7C2D12` | State hover tombol aksi utama |
| `--museon-bronze` | `#B45309` | Aksen hangat pelengkap |
| `--museon-forest` | `#14532D` | Indikator status terverifikasi / aksesibilitas |
| `--museon-lapis` | `#1E3A8A` | Aksen pendukung institusional |

---

## Panduan Instalasi & Pengembangan Lokal

### Prasyarat
- Node.js versi **18+** (disarankan Node 20/22)
- `npm`

### Langkah Menjalankan

1. **Instalasi dependensi**
   ```bash
   npm install
   ```

2. **Jalankan server pengembangan (Development)**
   ```bash
   npm run dev
   ```
   Aplikasi berjalan di `http://localhost:3000`.

3. **Jalankan Unit Test Logika Pemesanan**
   ```bash
   npx --yes tsx --test src/utils/bookingLogic.test.ts
   ```

4. **Pemeriksaan Tipe TypeScript & Build Produksi**
   ```bash
   npm run lint
   npm run build
   ```
