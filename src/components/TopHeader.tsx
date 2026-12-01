import { ArrowLeft, Ticket } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export function TopHeader() {
  const {
    screen,
    selectedMuseum,
    savedTickets,
    goBack,
    navigateTo,
    selectMuseum,
  } = useBooking();

  const isHome = screen === 'museum-list';
  const showMuseumTitleInHeader =
    screen === 'ticket-selection' ||
    screen === 'visitor-checkout' ||
    screen === 'museum-map';

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E5DDD0] bg-[#FBF9F5]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        {/* Zone 1: Brand wordmark or Back + Dynamic Museum Title */}
        <div className="flex min-w-0 items-center gap-3">
          {!isHome ? (
            <button
              type="button"
              onClick={goBack}
              aria-label="Kembali ke halaman sebelumnya"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#E5DDD0] bg-white text-[#1C1917] transition-colors hover:bg-[#F2EDE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          {showMuseumTitleInHeader ? (
            <h1
              data-testid="dynamic-header-title"
              className="font-display truncate text-sm font-semibold tracking-tight text-[#1C1917] sm:text-xl"
            >
              {selectedMuseum.name}
            </h1>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo('museum-list', -1)}
              className="font-display text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
            >
              MUSEON
            </button>
          )}
        </div>

        {/* Zone 2: Concise single-line desktop navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
        >
          <button
            type="button"
            onClick={() => navigateTo('museum-list', -1)}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              screen === 'museum-list' ? 'text-[#9A3412] underline underline-offset-4' : ''
            }`}
          >
            Katalog Museum
          </button>
          <button
            type="button"
            onClick={() => selectMuseum('perjuangan', 'ticket-selection')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              selectedMuseum.id === 'perjuangan' && showMuseumTitleInHeader
                ? 'text-[#9A3412] underline underline-offset-4'
                : ''
            }`}
          >
            Museum Perjuangan
          </button>
          <button
            type="button"
            onClick={() => selectMuseum('nusantara', 'ticket-selection')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              selectedMuseum.id === 'nusantara' && showMuseumTitleInHeader
                ? 'text-[#9A3412] underline underline-offset-4'
                : ''
            }`}
          >
            Museum Nusantara
          </button>
          <button
            type="button"
            onClick={() => navigateTo('museum-map', 1)}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#1C1917] ${
              screen === 'museum-map' ? 'text-[#9A3412] underline underline-offset-4' : ''
            }`}
          >
            Peta Galeri
          </button>
        </nav>

        {/* Zone 3: Primary action — Tiket Saya */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('my-tickets', 1)}
            aria-label={`Tiket Saya (${savedTickets.length} tiket tersimpan)`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-white px-2.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#9A3412]/40 hover:bg-[#F2EDE4] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <Ticket className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
            <span>Tiket Saya</span>
            {savedTickets.length > 0 ? (
              <span className="font-mono-tabular inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-[#9A3412] px-1.5 text-[11px] font-semibold text-white">
                {savedTickets.length}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
