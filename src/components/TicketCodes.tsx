import { useMemo } from 'react';
import { generateBarcodeBars, generateQrMatrix } from '../utils/bookingLogic';

export function QRCodeSvg({
  bookingId,
  size = 176,
}: {
  bookingId: string;
  size?: number;
}) {
  const matrix = useMemo(() => generateQrMatrix(bookingId, 21), [bookingId]);
  const gridSize = matrix.length;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridSize} ${gridSize}`}
      role="img"
      aria-label={`QR Code tiket ${bookingId}`}
      className="block rounded-lg bg-white p-2 border border-[#E5DDD0]"
    >
      <rect width={gridSize} height={gridSize} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill="#1C1917"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function BarcodeSvg({
  bookingId,
  width = 240,
  height = 48,
}: {
  bookingId: string;
  width?: number;
  height?: number;
}) {
  const bars = useMemo(() => generateBarcodeBars(bookingId), [bookingId]);
  const totalUnits = useMemo(() => bars.reduce((acc, w) => acc + w, 0), [bars]);

  let cursor = 0;
  const rects: Array<{ x: number; w: number; key: string }> = [];
  bars.forEach((barWidth, idx) => {
    if (idx % 2 === 0) {
      rects.push({ x: cursor, w: barWidth, key: `${idx}-${cursor}` });
    }
    cursor += barWidth;
  });

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${totalUnits} 40`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Barcode tiket ${bookingId}`}
      className="block"
    >
      <rect width={totalUnits} height={40} fill="#FFFFFF" />
      {rects.map((bar) => (
        <rect
          key={bar.key}
          x={bar.x}
          y={0}
          width={bar.w}
          height={40}
          fill="#1C1917"
        />
      ))}
    </svg>
  );
}
