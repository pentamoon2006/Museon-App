export type MuseumId = 'perjuangan' | 'nusantara';

export type TicketCategoryId = 'dewasa' | 'pelajar' | 'mancanegara';

export type PaymentMethodId = 'qris' | 'va_bca' | 'ewallet';

export interface TicketCategory {
  id: TicketCategoryId;
  label: string;
  description: string;
  price: number;
}

export interface SessionSlot {
  id: string;
  label: string;
  timeRange: string;
  remaining: number;
  highlightLowStock?: boolean;
}

export interface MapZone {
  id: string;
  code: string;
  name: string;
  floor: 1 | 2;
  xPercent: number;
  yPercent: number;
  category: string;
  durationMinutes: number;
  description: string;
  highlights: string[];
  wheelchairAccessible: boolean;
  audioGuideTrack: string;
}

export interface MuseumData {
  id: MuseumId;
  code: 'PRJ' | 'NST';
  name: string;
  subtitle: string;
  location: string;
  openingHours: string;
  heroImage: string;
  courtyardImage: string;
  editorialSummary: string;
  serviceFeePerTicket: number;
  hasLimitedBadge: boolean;
  limitedBadgeText?: string;
  categories: TicketCategory[];
  sessions: SessionSlot[];
  mapZones: MapZone[];
}

export type TicketQuantities = Record<TicketCategoryId, number>;

export interface VisitorInfo {
  fullName: string;
  email: string;
  phone: string;
}

export interface BookedTicket {
  bookingId: string;
  museumId: MuseumId;
  museumName: string;
  museumLocation: string;
  date: string;
  sessionId: string;
  sessionLabel: string;
  sessionTimeRange: string;
  quantities: TicketQuantities;
  totalTickets: number;
  subtotal: number;
  serviceFee: number;
  totalPaid: number;
  visitor: VisitorInfo;
  paymentMethod: PaymentMethodId;
  bookedAtIso: string;
}

export const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  name: string;
  subtitle: string;
}> = [
  {
    id: 'qris',
    name: 'QRIS Instan',
    subtitle: 'Semua aplikasi e-wallet & mobile banking',
  },
  {
    id: 'va_bca',
    name: 'Virtual Account Bank',
    subtitle: 'BCA, Mandiri, BNI, dan BRI',
  },
  {
    id: 'ewallet',
    name: 'Dompet Digital',
    subtitle: 'GoPay, OVO, Dana, dan ShopeePay',
  },
];

export const MUSEUMS: Record<MuseumId, MuseumData> = {
  perjuangan: {
    id: 'perjuangan',
    code: 'PRJ',
    name: 'Museum Perjuangan',
    subtitle: 'Diorama Kemerdekaan & Arsip Sejarah Nasional',
    location: 'Jakarta Pusat',
    openingHours: 'Selasa – Minggu · 09:00 – 17:00 WIB',
    heroImage: '/src/assets/images/museum_perjuangan_hero_1796107224080.jpg',
    courtyardImage: '/src/assets/images/museum_courtyard_detail_1796107224962.jpg',
    editorialSummary:
      'Menghadirkan koleksi relief monumental, naskah proklamasi otentik, dan 32 diorama sejarah pergerakan bangsa dari era pra-kemerdekaan hingga kedaulatan.',
    serviceFeePerTicket: 2500,
    hasLimitedBadge: true,
    limitedBadgeText: 'Sisa 7',
    categories: [
      {
        id: 'dewasa',
        label: 'Dewasa / Umum',
        description: 'Warga Negara Indonesia berusia di atas 17 tahun',
        price: 25000,
      },
      {
        id: 'pelajar',
        label: 'Pelajar / Mahasiswa',
        description: 'Menunjukkan kartu pelajar atau KTM aktif di loket',
        price: 15000,
      },
      {
        id: 'mancanegara',
        label: 'Wisatawan Mancanegara',
        description: 'Termasuk panduan audio multi-bahasa (ID/EN/JP)',
        price: 50000,
      },
    ],
    sessions: [
      {
        id: 'prj-s1',
        label: 'Sesi Pagi',
        timeRange: '09:00 – 11:00 WIB',
        remaining: 24,
      },
      {
        id: 'prj-s2',
        label: 'Sesi Siang',
        timeRange: '11:30 – 13:30 WIB',
        remaining: 7,
        highlightLowStock: true,
      },
      {
        id: 'prj-s3',
        label: 'Sesi Sore',
        timeRange: '14:00 – 16:30 WIB',
        remaining: 18,
      },
    ],
    mapZones: [
      {
        id: 'prj-z1',
        code: 'G-01',
        name: 'Rotunda Proklamasi',
        floor: 1,
        xPercent: 27,
        yPercent: 30,
        category: 'Galeri Utama',
        durationMinutes: 30,
        description:
          'Ruang pembuka berkubah batu kapur yang memamerkan salinan naskah Proklamasi, mikrofon penyiaran perdana, serta rekaman suara bersejarah tahun 1945.',
        highlights: ['Naskah Ketikan Sayuti Melik', 'Rekaman Orasi 1945', 'Bendera Duplikat Pusaka'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 01 · 12 mnt',
      },
      {
        id: 'prj-z2',
        code: 'G-02',
        name: 'Paviliun Diorama Perjuangan',
        floor: 1,
        xPercent: 68,
        yPercent: 45,
        category: 'Diorama Skala',
        durationMinutes: 45,
        description:
          'Enam belas diorama tematik dengan tata cahaya dramatis yang merekonstruksi peristiwa Sumpah Pemuda, Rengasdengklok, hingga Pertempuran Surabaya.',
        highlights: ['Diorama Kongres Pemuda II', 'Peta Rute Gerilya Sudirman', 'Artefak Radio RRI'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 04 · 18 mnt',
      },
      {
        id: 'prj-z3',
        code: 'G-03',
        name: 'Taman Relief & Kolam Refleksi',
        floor: 1,
        xPercent: 50,
        yPercent: 68,
        category: 'Ruang Terbuka',
        durationMinutes: 25,
        description:
          'Pelataran luar ruangan dengan panel relief batu andesit sepanjang 40 meter yang mengisahkan diplomasi kemerdekaan di panggung internasional.',
        highlights: ['Panel Relief KAA Bandung', 'Kolam Refleksi Barat', 'Bangku Kontemplasi'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 07 · 9 mnt',
      },
      {
        id: 'prj-z4',
        code: 'L2-01',
        name: 'Arsip Pers & Fotografi',
        floor: 2,
        xPercent: 45,
        yPercent: 44,
        category: 'Arsip Kertas',
        durationMinutes: 35,
        description:
          'Koleksi surat kabar era 1945–1949, kamera peliput perang milik fotografer kemerdekaan, serta ruang baca mikrofilm interaktif.',
        highlights: ['Kamera Rolleiflex 1946', 'Edisi Perdana Merdeka', 'Ruang Baca Digital'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 10 · 14 mnt',
      },
      {
        id: 'prj-z5',
        code: 'L2-02',
        name: 'Balkon Diplomasi & Peta',
        floor: 2,
        xPercent: 76,
        yPercent: 58,
        category: 'Kartografi',
        durationMinutes: 20,
        description:
          'Peta-peta batas wilayah Republik dari perundingan Linggarjati, Renville, hingga Konferensi Meja Bundar beserta surat korespondensi diplomatik.',
        highlights: ['Peta Asli KMB Den Haag', 'Tinta & Pena Delegasi', 'Garis Waktu Diplomasi'],
        wheelchairAccessible: false,
        audioGuideTrack: 'Trek 12 · 11 mnt',
      },
    ],
  },
  nusantara: {
    id: 'nusantara',
    code: 'NST',
    name: 'Museum Nusantara',
    subtitle: 'Wastra Tradisional, Kriya Kayu & Peradaban Bahari',
    location: 'Kota Tua Jakarta',
    openingHours: 'Setiap Hari · 10:00 – 18:00 WIB',
    heroImage: '/src/assets/images/museum_nusantara_hero_1796107224898.jpg',
    courtyardImage: '/src/assets/images/museum_courtyard_detail_1796107224962.jpg',
    editorialSummary:
      'Merayakan kekayaan budaya kepulauan Indonesia melalui pameran kain tenun ikat langka, topeng ritual kayu jati, perunggu klasik, dan sejarah jalur rempah.',
    serviceFeePerTicket: 2500,
    hasLimitedBadge: false,
    categories: [
      {
        id: 'dewasa',
        label: 'Dewasa / Umum',
        description: 'Akses seluruh galeri tetap dan pameran temporer Wastra',
        price: 35000,
      },
      {
        id: 'pelajar',
        label: 'Pelajar / Mahasiswa',
        description: 'Tarif khusus pelajar dengan kartu identitas pendidikan',
        price: 20000,
      },
      {
        id: 'mancanegara',
        label: 'Wisatawan Mancanegara',
        description: 'Akses penuh + buklet kuratorial berbahasa Inggris',
        price: 75000,
      },
    ],
    sessions: [
      {
        id: 'nst-s1',
        label: 'Sesi Kuratorial Pagi',
        timeRange: '10:00 – 12:00 WIB',
        remaining: 19,
      },
      {
        id: 'nst-s2',
        label: 'Sesi Tengah Hari',
        timeRange: '12:30 – 14:30 WIB',
        remaining: 31,
      },
      {
        id: 'nst-s3',
        label: 'Sesi Senja Galeri',
        timeRange: '15:00 – 17:30 WIB',
        remaining: 7,
        highlightLowStock: true,
      },
    ],
    mapZones: [
      {
        id: 'nst-z1',
        code: 'W-01',
        name: 'Galeri Wastra & Tenun Ikat',
        floor: 1,
        xPercent: 32,
        yPercent: 38,
        category: 'Tekstil Nusantara',
        durationMinutes: 40,
        description:
          'Ruang berkonstruksi kayu jati dengan vitrin pengendali kelembapan yang memamerkan batik pesisir abad ke-19, songket Minang, dan ikat Sumba.',
        highlights: ['Batik Tiga Negeri 1890', 'Tenun Ikat Kaliuda', 'Alat Tenun Gedogan'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 02 · 16 mnt',
      },
      {
        id: 'nst-z2',
        code: 'W-02',
        name: 'Atrium Bahari & Jalur Rempah',
        floor: 1,
        xPercent: 68,
        yPercent: 52,
        category: 'Maritim & Rempah',
        durationMinutes: 35,
        description:
          'Menelusuri jaringan pelayaran niaga Nusantara dengan replika kapal pinisi skala 1:4, kompas kuningan kuno, serta koleksi keramik dagang.',
        highlights: ['Model Kapal Pinisi Lambo', 'Peta Angin Muson', 'Guci Dinasti Ming'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 05 · 15 mnt',
      },
      {
        id: 'nst-z3',
        code: 'W-03',
        name: 'Taman Arca & Halaman Tengah',
        floor: 1,
        xPercent: 48,
        yPercent: 74,
        category: 'Atrium Taman',
        durationMinutes: 20,
        description:
          'Atrium beratap kaca yang memadukan taman botani tropis dengan arca perunggu dan batu vulkanik klasik dari berbagai kerajaan Nusantara.',
        highlights: ['Arca Perunggu Klasik', 'Taman Tanaman Rempah', 'Area Istirahat Kurasi'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 08 · 8 mnt',
      },
      {
        id: 'nst-z4',
        code: 'L2-01',
        name: 'Kriya Topeng & Wayang',
        floor: 2,
        xPercent: 36,
        yPercent: 46,
        category: 'Seni Pertunjukan',
        durationMinutes: 30,
        description:
          'Koleksi topeng Panji dari Cirebon dan Malang, wayang kulit purwa berukir halus, serta instalasi akustik gamelan pelog.',
        highlights: ['Topeng Klana Cirebon', 'Wayang Kulit Abad ke-18', 'Stasiun Audio Gamelan'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 11 · 13 mnt',
      },
      {
        id: 'nst-z5',
        code: 'L2-02',
        name: 'Ruang Perunggu & Keris Pusaka',
        floor: 2,
        xPercent: 72,
        yPercent: 38,
        category: 'Metalurgi Kuno',
        durationMinutes: 25,
        description:
          'Mempelajari seni tempa pamor meteorit, nekara perunggu Dong Son, dan ornamentasi bilah keris dari berbagai daerah.',
        highlights: ['Nekara Pejeng Mini', 'Koleksi Keris Pamor Beras Wutah', 'Diagram Proses Tempa'],
        wheelchairAccessible: true,
        audioGuideTrack: 'Trek 14 · 12 mnt',
      },
    ],
  },
};

export const MUSEUM_LIST: MuseumData[] = [MUSEUMS.perjuangan, MUSEUMS.nusantara];
