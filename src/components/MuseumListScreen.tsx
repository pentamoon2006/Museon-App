import { ArrowRight, MapPin, Compass } from 'lucide-react';
import { MUSEUM_LIST, type MuseumData } from '../data/museums';
import { useBooking } from '../context/BookingContext';
import { formatRupiah } from '../utils/bookingLogic';
import { SisaBadge } from './SisaBadge';

function MuseumCard({ museum }: { museum: MuseumData }) {
  const { selectMuseum } = useBooking();
  const lowestPrice = Math.min(...museum.categories.map((c) => c.price));
  const lowStockSession = museum.sessions.find((s) => s.highlightLowStock);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white transition-colors hover:border-[#9A3412]/40">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EBE6DF]">
        <img
          src={museum.heroImage}
          alt={`${museum.name} — ${museum.subtitle}`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
        />
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
          <div className="min-w-0 text-white">
            <p className="text-xs font-medium tracking-wide text-white/85">
              {museum.location} · {museum.openingHours}
            </p>
          </div>
          {museum.hasLimitedBadge ? (
            <SisaBadge label={museum.limitedBadgeText ?? 'Sisa 7'} />
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1917]">
              {museum.name}
            </h2>
          </div>

          <p className="mt-1 text-sm font-medium text-[#9A3412]">
            {museum.subtitle}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
            {museum.editorialSummary}
          </p>

          {/* Clean unboxed operational metadata */}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#F2EDE4] pt-4 text-xs text-[#57534E]">
            <span>{museum.sessions.length} Sesi Kunjungan</span>
            <span aria-hidden="true">·</span>
            <span>{museum.mapZones.length} Zona Pameran</span>
            {lowStockSession ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#9A3412]">
                  {lowStockSession.label} Sisa {lowStockSession.remaining}
                </span>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-[#E5DDD0] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="block text-xs text-[#57534E]">Mulai dari</span>
            <span className="font-mono-tabular text-lg font-semibold text-[#1C1917]">
              {formatRupiah(lowestPrice)}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => selectMuseum(museum.id, 'museum-map')}
              aria-label={`Lihat Peta Museum ${museum.name}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E5DDD0] bg-[#FBF9F5] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
            >
              <Compass className="h-4 w-4 text-[#57534E]" aria-hidden="true" />
              <span>Peta Galeri</span>
            </button>

            <button
              type="button"
              onClick={() => selectMuseum(museum.id, 'ticket-selection')}
              aria-label={`Pesan Tiket ${museum.name}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#9A3412] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
            >
              <span>Pesan Tiket</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function MuseumListScreen() {
  const { navigateTo, selectMuseum } = useBooking();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Editorial Intro Section */}
      <section className="mb-8 grid gap-6 border-b border-[#E5DDD0] pb-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9A3412]">
            Kurasi Koleksi &amp; Tiket Masuk Resmi
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#1C1917] text-balance sm:text-5xl">
            Jelajahi Warisan Sejarah &amp; Budaya Nusantara
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#57534E]">
            Pilih destinasi museum, tinjau peta galeri dua lantai secara interaktif, dan dapatkan e-tiket digital ber-QR dalam hitungan detik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
          <button
            type="button"
            onClick={() => navigateTo('museum-map', 1)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5DDD0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#F2EDE4] whitespace-nowrap shrink-0"
          >
            <MapPin className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
            <span>Buka Peta Museum</span>
          </button>
          <button
            type="button"
            onClick={() => selectMuseum('perjuangan', 'ticket-selection')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C1917] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#292524] whitespace-nowrap shrink-0"
          >
            <span>Pesan Sekarang</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Operational Info Strip */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5DDD0] bg-[#F2EDE4]/60 px-4 py-3 text-xs text-[#57534E] sm:px-5 sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-[#1C1917]">Info Layanan Pengunjung</span>
          <span aria-hidden="true">·</span>
          <span>Masuk dengan QR Code di Gerbang Utama</span>
          <span aria-hidden="true">·</span>
          <span>Pembatalan Gratis hingga H-1</span>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-[#1C1917]">
          2 Museum Terkurasi
        </span>
      </div>

      {/* Museum Catalog Grid */}
      <section aria-label="Daftar Museum">
        <div className="grid gap-6 md:grid-cols-2">
          {MUSEUM_LIST.map((museum) => (
            <MuseumCard key={museum.id} museum={museum} />
          ))}
        </div>
      </section>
    </div>
  );
}
