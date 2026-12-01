import { Calendar, Download, Eye, Ticket, Trash2 } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { formatIndonesianDate, formatRupiah } from '../utils/bookingLogic';
import { downloadETicketAsPng } from '../utils/ticketExport';

export function MyTicketsScreen() {
  const { savedTickets, openSavedTicket, removeSavedTicket, navigateTo } =
    useBooking();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 pb-16 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-3 border-b border-[#E5DDD0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-[#9A3412]">
            Riwayat Pemesanan
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#1C1917] sm:text-3xl">
            Tiket Saya
          </h2>
          <p className="mt-1 text-sm text-[#57534E]">
            Semua e-tiket yang telah Anda pesan tersimpan aman di perangkat ini.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('museum-list', -1)}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#9A3412] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7C2D12] whitespace-nowrap shrink-0"
        >
          Pesan Tiket Baru
        </button>
      </div>

      {savedTickets.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DDD0] bg-white px-6 py-14 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F2EDE4] text-[#9A3412]">
            <Ticket className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display mt-4 text-xl font-semibold text-[#1C1917]">
            Belum Ada Tiket Tersimpan
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E]">
            Pesan tiket Museum Perjuangan atau Museum Nusantara untuk melihat kode QR dan riwayat kunjungan Anda di sini.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('museum-list', -1)}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#292524]"
          >
            Jelajahi Museum
          </button>
        </div>
      ) : (
        <ul className="space-y-4" aria-label="Daftar tiket tersimpan">
          {savedTickets.map((ticket) => (
            <li
              key={ticket.bookingId}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-mono-tabular font-semibold text-[#9A3412]">
                    {ticket.bookingId}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{ticket.museumLocation}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#14532D]">Lunas</span>
                </div>

                <h3 className="font-display mt-1 text-xl font-semibold text-[#1C1917]">
                  {ticket.museumName}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#9A3412]" aria-hidden="true" />
                    {formatIndonesianDate(ticket.date)}
                  </span>
                  <span className="font-mono-tabular">
                    {ticket.sessionLabel} ({ticket.sessionTimeRange})
                  </span>
                  <span>
                    {ticket.totalTickets} Tiket · {formatRupiah(ticket.totalPaid)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openSavedTicket(ticket)}
                  aria-label={`Lihat E-Tiket ${ticket.bookingId}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#292524]"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Buka E-Tiket</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadETicketAsPng(ticket)}
                  aria-label={`Unduh PNG E-Tiket ${ticket.bookingId}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E5DDD0] bg-[#FBF9F5] px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#F2EDE4]"
                >
                  <Download className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
                  <span>Unduh PNG</span>
                </button>

                <button
                  type="button"
                  onClick={() => removeSavedTicket(ticket.bookingId)}
                  aria-label={`Hapus tiket ${ticket.bookingId}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E5DDD0] bg-white text-[#78716C] transition-colors hover:border-[#B91C1C]/40 hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
