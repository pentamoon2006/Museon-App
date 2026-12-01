import { useState } from 'react';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { formatIndonesianDate, formatRupiah } from '../utils/bookingLogic';
import { downloadETicketAsPng, printETicketAsPdf } from '../utils/ticketExport';
import { BarcodeSvg, QRCodeSvg } from './TicketCodes';

export function ETicketScreen() {
  const { activeTicket, resetFlow } = useBooking();
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloaded'>('idle');

  if (!activeTicket) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
          Belum Ada Tiket Aktif
        </h2>
        <p className="mt-2 text-sm text-[#57534E]">
          Silakan pilih museum untuk melakukan pemesanan tiket baru.
        </p>
        <button
          type="button"
          onClick={resetFlow}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const handleDownload = () => {
    downloadETicketAsPng(activeTicket);
    setDownloadStatus('downloaded');
  };

  const categorySummary = [
    activeTicket.quantities.dewasa > 0
      ? `${activeTicket.quantities.dewasa} Dewasa`
      : null,
    activeTicket.quantities.pelajar > 0
      ? `${activeTicket.quantities.pelajar} Pelajar`
      : null,
    activeTicket.quantities.mancanegara > 0
      ? `${activeTicket.quantities.mancanegara} Mancanegara`
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 pb-12 sm:px-6 sm:py-7">
      {/* Success Banner */}
      <div className="no-print mb-4 flex flex-col items-center text-center">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#14532D]/10 text-[#14532D]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display mt-2 text-2xl font-semibold text-[#1C1917] sm:text-3xl">
          Pembayaran Berhasil
        </h2>
        <p className="mt-1 text-sm text-[#57534E]">
          E-Tiket Anda telah diterbitkan dan disimpan di riwayat Tiket Saya.
        </p>
      </div>

      {/* Printable / Archival E-Ticket Card */}
      <article
        data-testid="e-ticket-card"
        className="print-ticket-only overflow-hidden rounded-3xl border border-[#D6CEBE] bg-white shadow-sm"
      >
        {/* Top Dark Ticket Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1C1917] px-6 py-4 text-[#FBF9F5]">
          <div>
            <span className="font-display text-xl font-bold tracking-tight">
              MUSEON
            </span>
            <span className="block text-xs text-[#D6CEBE]">
              E-Tiket Resmi Pengunjung Museum
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] tracking-wider uppercase text-[#D6CEBE]">
              Kode Booking
            </span>
            <span
              data-testid="eticket-booking-id"
              className="font-mono-tabular text-sm font-semibold text-[#FDE68A] sm:text-base"
            >
              {activeTicket.bookingId}
            </span>
          </div>
        </div>

        {/* Museum & Visit Details */}
        <div className="p-5 sm:p-6">
          <div className="border-b border-[#E5DDD0] pb-3.5">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#9A3412]">
              {activeTicket.museumLocation}
            </p>
            <h3 className="font-display mt-0.5 text-2xl font-semibold text-[#1C1917]">
              {activeTicket.museumName}
            </h3>
          </div>

          <dl className="mt-3.5 grid gap-3.5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                Tanggal Kunjungan
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1C1917]">
                {formatIndonesianDate(activeTicket.date)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                Sesi Masuk
              </dt>
              <dd className="font-mono-tabular mt-0.5 font-semibold text-[#1C1917]">
                {activeTicket.sessionLabel} ({activeTicket.sessionTimeRange})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                Nama Pengunjung
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1C1917]">
                {activeTicket.visitor.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                Kategori &amp; Jumlah
              </dt>
              <dd className="mt-0.5 font-semibold text-[#1C1917]">
                {activeTicket.totalTickets} Tiket ({categorySummary})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                Total Dibayar
              </dt>
              <dd className="font-mono-tabular mt-0.5 font-bold text-[#9A3412]">
                {formatRupiah(activeTicket.totalPaid)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-[#78716C]">
                Status Tiket
              </dt>
              <dd className="mt-0.5 font-semibold text-[#14532D]">
                Lunas · Terverifikasi
              </dd>
            </div>
          </dl>

          {/* Ticket Perforation Divider */}
          <div
            aria-hidden="true"
            className="relative my-5 border-t-2 border-dashed border-[#D6CEBE]"
          >
            <span className="absolute -left-9 -top-3 h-6 w-6 rounded-full border border-[#D6CEBE] bg-[#FBF9F5]" />
            <span className="absolute -right-9 -top-3 h-6 w-6 rounded-full border border-[#D6CEBE] bg-[#FBF9F5]" />
          </div>

          {/* QR Code & Barcode Section */}
          <div className="flex flex-col items-center gap-3 text-center">
            <QRCodeSvg bookingId={activeTicket.bookingId} size={144} />

            <div className="flex flex-col items-center gap-1">
              <BarcodeSvg bookingId={activeTicket.bookingId} width={220} height={38} />
              <span className="font-mono-tabular text-xs font-medium tracking-widest text-[#57534E]">
                {activeTicket.bookingId}
              </span>
            </div>

            <p className="max-w-sm text-xs text-[#78716C]">
              Pindai QR Code atau Barcode di gerbang masuk {activeTicket.museumName} minimal 15 menit sebelum sesi dimulai.
            </p>
          </div>
        </div>
      </article>

      {/* Action Buttons: Unduh E-Tiket (PNG/PDF) + Selesai */}
      <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#9A3412] bg-white px-5 py-3 text-sm font-semibold text-[#9A3412] transition-colors hover:bg-[#9A3412]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Unduh E-Tiket (PNG/PDF)</span>
          </button>

          <button
            type="button"
            onClick={printETicketAsPdf}
            aria-label="Cetak atau Simpan sebagai PDF"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E5DDD0] bg-[#F2EDE4]/80 px-4 py-3 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#E5DDD0]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Simpan PDF</span>
          </button>
        </div>

        <button
          type="button"
          onClick={resetFlow}
          className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1C1917] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#292524] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
        >
          Selesai
        </button>
      </div>

      {downloadStatus === 'downloaded' ? (
        <p
          role="status"
          className="no-print mt-3 text-center text-xs font-medium text-[#14532D] sm:text-left"
        >
          E-Tiket PNG ({activeTicket.bookingId}) telah diunduh. Gunakan tombol &ldquo;Simpan PDF&rdquo; bila ingin mencetak ke PDF.
        </p>
      ) : null}
    </div>
  );
}
