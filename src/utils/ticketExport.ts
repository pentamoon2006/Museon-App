import type { BookedTicket } from '../data/museums';
import {
  formatIndonesianDate,
  formatRupiah,
  generateBarcodeBars,
  generateQrMatrix,
} from './bookingLogic';

export function downloadETicketAsPng(ticket: BookedTicket): void {
  const width = 960;
  const height = 1360;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Archival warm paper background
  ctx.fillStyle = '#FBF9F5';
  ctx.fillRect(0, 0, width, height);

  // Outer card frame
  const pad = 48;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#D6CEBE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, cardH, 24);
  ctx.fill();
  ctx.stroke();

  // Header band
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, 180, [24, 24, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#FBF9F5';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('MUSEON', pad + 44, pad + 78);

  ctx.fillStyle = '#D6CEBE';
  ctx.font = '500 20px sans-serif';
  ctx.fillText('E-TIKET RESMI PENGUNJUNG MUSEUM', pad + 44, pad + 118);

  ctx.fillStyle = '#E5A97C';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(ticket.bookingId, width - pad - 44, pad + 78);
  ctx.fillStyle = '#D6CEBE';
  ctx.font = '500 18px sans-serif';
  ctx.fillText('STATUS: LUNAS', width - pad - 44, pad + 118);
  ctx.textAlign = 'left';

  // Museum Title
  let y = pad + 245;
  ctx.fillStyle = '#9A3412';
  ctx.font = '600 18px sans-serif';
  ctx.fillText(ticket.museumLocation.toUpperCase(), pad + 44, y);

  y += 44;
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(ticket.museumName, pad + 44, y);

  // Divider
  y += 34;
  ctx.strokeStyle = '#E5DDD0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 44, y);
  ctx.lineTo(width - pad - 44, y);
  ctx.stroke();

  // Metadata grid
  const drawField = (label: string, value: string, x: number, fy: number) => {
    ctx.fillStyle = '#78716C';
    ctx.font = '600 16px sans-serif';
    ctx.fillText(label, x, fy);
    ctx.fillStyle = '#1C1917';
    ctx.font = '600 23px sans-serif';
    ctx.fillText(value, x, fy + 32);
  };

  y += 48;
  drawField('TANGGAL KUNJUNGAN', formatIndonesianDate(ticket.date), pad + 44, y);
  drawField('SESI MASUK', `${ticket.sessionLabel} (${ticket.sessionTimeRange})`, width / 2 + 12, y);

  y += 96;
  drawField('NAMA PENGUNJUNG', ticket.visitor.fullName, pad + 44, y);
  drawField('JUMLAH TIKET', `${ticket.totalTickets} Pengunjung`, width / 2 + 12, y);

  y += 96;
  const breakdownParts: string[] = [];
  if (ticket.quantities.dewasa > 0) breakdownParts.push(`${ticket.quantities.dewasa} Dewasa`);
  if (ticket.quantities.pelajar > 0) breakdownParts.push(`${ticket.quantities.pelajar} Pelajar`);
  if (ticket.quantities.mancanegara > 0) {
    breakdownParts.push(`${ticket.quantities.mancanegara} Mancanegara`);
  }
  drawField('RINCIAN KATEGORI', breakdownParts.join(' · ') || '-', pad + 44, y);
  drawField('TOTAL PEMBAYARAN', formatRupiah(ticket.totalPaid), width / 2 + 12, y);

  // Perforation line
  y += 88;
  ctx.strokeStyle = '#D6CEBE';
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 24, y);
  ctx.lineTo(width - pad - 24, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // QR Code
  y += 48;
  const qrMatrix = generateQrMatrix(ticket.bookingId, 21);
  const qrSize = 280;
  const cellSize = qrSize / qrMatrix.length;
  const qrX = (width - qrSize) / 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E5DDD0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(qrX - 20, y - 20, qrSize + 40, qrSize + 40, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1C1917';
  qrMatrix.forEach((row, r) => {
    row.forEach((filled, c) => {
      if (filled) {
        ctx.fillRect(qrX + c * cellSize, y + r * cellSize, Math.ceil(cellSize), Math.ceil(cellSize));
      }
    });
  });

  // Barcode below QR
  y += qrSize + 56;
  const bars = generateBarcodeBars(ticket.bookingId);
  const totalBarUnits = bars.reduce((acc, w) => acc + w, 0);
  const barcodeW = 460;
  const unitW = barcodeW / totalBarUnits;
  let bx = (width - barcodeW) / 2;
  bars.forEach((barW, idx) => {
    if (idx % 2 === 0) {
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(bx, y, barW * unitW, 74);
    }
    bx += barW * unitW;
  });

  y += 108;
  ctx.fillStyle = '#57534E';
  ctx.font = '500 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(ticket.bookingId, width / 2, y);

  ctx.fillStyle = '#78716C';
  ctx.font = '400 17px sans-serif';
  ctx.fillText(
    'Tunjukkan QR Code atau Barcode ini kepada petugas di gerbang masuk museum.',
    width / 2,
    y + 42
  );

  const link = document.createElement('a');
  link.download = `e-tiket-${ticket.bookingId}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function printETicketAsPdf(): void {
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
}
