import { useMemo } from 'react';
import { ArrowRight, Calendar, Clock, Minus, Plus } from 'lucide-react';
import { MUSEUM_LIST } from '../data/museums';
import { useBooking } from '../context/BookingContext';
import { formatRupiah, getUpcomingDates } from '../utils/bookingLogic';
import { SisaBadge } from './SisaBadge';

export function TicketSelectionScreen() {
  const {
    selectedMuseum,
    selectMuseum,
    selectedDate,
    setSelectedDate,
    selectedSessionId,
    setSelectedSessionId,
    quantities,
    updateQuantity,
    pricing,
    navigateTo,
  } = useBooking();

  const dates = useMemo(() => getUpcomingDates(5), []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:pb-12">
      {/* Quick Museum Switcher + Step Indicator */}
      <div className="mb-6 flex flex-col gap-3 border-b border-[#E5DDD0] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9A3412]">
            Langkah 1 dari 3 · Pilih Jadwal &amp; Tiket
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1917] sm:text-3xl">
            Tiket Masuk {selectedMuseum.name}
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            {selectedMuseum.location} · {selectedMuseum.openingHours}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Ganti Museum"
          className="inline-flex self-start rounded-xl border border-[#E5DDD0] bg-[#F2EDE4]/70 p-1"
        >
          {MUSEUM_LIST.map((m) => {
            const active = m.id === selectedMuseum.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectMuseum(m.id, 'ticket-selection')}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {m.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Date, Session, Ticket Categories */}
        <div className="space-y-8 lg:col-span-8">
          {/* Date Picker */}
          <section aria-labelledby="heading-tanggal">
            <div className="mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
              <h3 id="heading-tanggal" className="text-base font-semibold text-[#1C1917]">
                Pilih Tanggal Kunjungan
              </h3>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {dates.map((d) => {
                const isSelected = selectedDate === d.iso;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setSelectedDate(d.iso)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[68px] flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                      isSelected
                        ? 'border-[#9A3412] bg-[#9A3412] text-white'
                        : 'border-[#E5DDD0] bg-white text-[#1C1917] hover:bg-[#F2EDE4]'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-white/85' : 'text-[#57534E]'
                      }`}
                    >
                      {d.dayShort}
                    </span>
                    <span className="font-mono-tabular mt-0.5 text-lg font-bold">
                      {d.dayNum}
                    </span>
                    <span
                      className={`text-[11px] ${
                        isSelected ? 'text-white/85' : 'text-[#57534E]'
                      }`}
                    >
                      {d.monthShort}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Session Picker (Dynamically reflects chosen museum) */}
          <section aria-labelledby="heading-sesi">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
              <h3 id="heading-sesi" className="text-base font-semibold text-[#1C1917]">
                Pilih Sesi Masuk ({selectedMuseum.name})
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {selectedMuseum.sessions.map((session) => {
                const isSelected = selectedSessionId === session.id;
                return (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => setSelectedSessionId(session.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-start justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
                      isSelected
                        ? 'border-[#9A3412] bg-[#9A3412]/5 ring-1 ring-[#9A3412]'
                        : 'border-[#E5DDD0] bg-white hover:bg-[#F2EDE4]/60'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1C1917]">
                        {session.label}
                      </span>
                      {session.highlightLowStock ? (
                        <SisaBadge label={`Sisa ${session.remaining}`} />
                      ) : (
                        <span className="font-mono-tabular text-xs text-[#57534E]">
                          Sisa {session.remaining}
                        </span>
                      )}
                    </div>
                    <span className="font-mono-tabular mt-2 text-xs font-medium text-[#57534E]">
                      {session.timeRange}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Ticket Categories (Dynamic base prices per museum) */}
          <section aria-labelledby="heading-kategori">
            <h3 id="heading-kategori" className="mb-3 text-base font-semibold text-[#1C1917]">
              Jumlah &amp; Kategori Pengunjung
            </h3>
            <div className="divide-y divide-[#E5DDD0] rounded-2xl border border-[#E5DDD0] bg-white">
              {selectedMuseum.categories.map((cat) => {
                const qty = quantities[cat.id] ?? 0;
                return (
                  <div
                    key={cat.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-semibold text-[#1C1917]">
                          {cat.label}
                        </span>
                        <span className="font-mono-tabular text-sm font-semibold text-[#9A3412]">
                          {formatRupiah(cat.price)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#57534E]">
                        {cat.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => updateQuantity(cat.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Kurangi jumlah tiket ${cat.label}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] transition-colors hover:bg-[#F2EDE4] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <span
                        data-testid={`qty-${cat.id}`}
                        className="font-mono-tabular w-7 text-center text-base font-semibold text-[#1C1917]"
                      >
                        {qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(cat.id, 1)}
                        disabled={qty >= 10}
                        aria-label={`Tambah jumlah tiket ${cat.label}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5DDD0] bg-[#FBF9F5] text-[#1C1917] transition-colors hover:bg-[#F2EDE4] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Real-Time Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:p-6">
            <h3 className="font-display text-xl font-semibold text-[#1C1917]">
              Ringkasan Pemesanan
            </h3>
            <p className="mt-1 text-xs text-[#57534E]">
              {selectedMuseum.name} · {selectedMuseum.location}
            </p>

            <div className="mt-4 space-y-2.5 border-t border-[#E5DDD0] pt-4 text-sm">
              {pricing.items
                .filter((item) => item.quantity > 0)
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2">
                    <span className="text-[#57534E]">
                      {item.label} × {item.quantity}
                    </span>
                    <span className="font-mono-tabular font-medium text-[#1C1917]">
                      {formatRupiah(item.lineTotal)}
                    </span>
                  </div>
                ))}

              {pricing.totalTickets === 0 ? (
                <p className="text-xs italic text-[#78716C]">
                  Pilih minimal 1 tiket untuk melanjutkan.
                </p>
              ) : null}

              <div className="flex items-center justify-between border-t border-[#F2EDE4] pt-2.5 text-sm">
                <span className="text-[#57534E]">
                  Biaya Layanan ({pricing.totalTickets} tiket)
                </span>
                <span className="font-mono-tabular font-medium text-[#1C1917]">
                  {formatRupiah(pricing.serviceFee)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-[#E5DDD0] pt-3">
                <span className="text-base font-semibold text-[#1C1917]">
                  Total Bayar
                </span>
                <span
                  data-testid="ticket-total-price"
                  className="font-mono-tabular text-xl font-bold text-[#9A3412]"
                >
                  {formatRupiah(pricing.totalPrice)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={pricing.totalTickets === 0}
              onClick={() => navigateTo('visitor-checkout', 1)}
              className="mt-5 hidden min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12] disabled:cursor-not-allowed disabled:opacity-45 lg:inline-flex"
            >
              <span>Lanjut ke Data Pengunjung</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom CTA Bar (under 15% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E5DDD0] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#57534E]">
              Total ({pricing.totalTickets} tiket)
            </span>
            <span className="font-mono-tabular text-base font-bold text-[#9A3412]">
              {formatRupiah(pricing.totalPrice)}
            </span>
          </div>
          <button
            type="button"
            disabled={pricing.totalTickets === 0}
            onClick={() => navigateTo('visitor-checkout', 1)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <span>Lanjutkan</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
