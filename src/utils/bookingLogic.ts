import type {
  MuseumData,
  MuseumId,
  TicketCategoryId,
  TicketQuantities,
  VisitorInfo,
} from '../data/museums';

export interface PriceLineItem {
  id: TicketCategoryId;
  label: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PriceCalculation {
  totalTickets: number;
  subtotal: number;
  serviceFee: number;
  totalPrice: number;
  items: PriceLineItem[];
}

export interface VisitorValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof VisitorInfo, string>>;
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}

export function calculatePricing(
  museum: MuseumData,
  quantities: TicketQuantities
): PriceCalculation {
  const items: PriceLineItem[] = [];
  let totalTickets = 0;
  let subtotal = 0;

  for (const cat of museum.categories) {
    const qty = Math.max(0, Math.floor(quantities[cat.id] ?? 0));
    const lineTotal = qty * cat.price;
    totalTickets += qty;
    subtotal += lineTotal;
    items.push({
      id: cat.id,
      label: cat.label,
      quantity: qty,
      unitPrice: cat.price,
      lineTotal,
    });
  }

  const serviceFee = totalTickets * museum.serviceFeePerTicket;
  const totalPrice = subtotal + serviceFee;

  return {
    totalTickets,
    subtotal,
    serviceFee,
    totalPrice,
    items,
  };
}

export function generateBookingId(
  museumId: MuseumId,
  dateStr: string,
  randomSeed?: number
): string {
  const prefix = museumId === 'perjuangan' ? 'PRJ' : 'NST';
  const compactDate = dateStr.replace(/-/g, '').slice(2, 8) || '261130';
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  let seed =
    typeof randomSeed === 'number'
      ? Math.abs(Math.floor(randomSeed))
      : Math.floor(Math.random() * 1679616);

  for (let i = 0; i < 4; i++) {
    suffix += alphabet[seed % alphabet.length];
    seed = Math.floor(seed / alphabet.length) + (i + 7) * 13;
  }

  return `MSN-${prefix}-${compactDate}-${suffix}`;
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isFinderCell(row: number, col: number, size: number): { inFinder: boolean; filled: boolean } {
  const checkCorner = (r0: number, c0: number) => {
    const dr = row - r0;
    const dc = col - c0;
    if (dr < 0 || dr >= 7 || dc < 0 || dc >= 7) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };

  const topLeft = checkCorner(0, 0);
  if (topLeft !== null) return { inFinder: true, filled: topLeft };

  const topRight = checkCorner(0, size - 7);
  if (topRight !== null) return { inFinder: true, filled: topRight };

  const bottomLeft = checkCorner(size - 7, 0);
  if (bottomLeft !== null) return { inFinder: true, filled: bottomLeft };

  // Separator rings around finders
  if (
    (row === 7 && col <= 7) ||
    (col === 7 && row <= 7) ||
    (row === 7 && col >= size - 8) ||
    (col === size - 8 && row <= 7) ||
    (row === size - 8 && col <= 7) ||
    (col === 7 && row >= size - 8)
  ) {
    return { inFinder: true, filled: false };
  }

  return { inFinder: false, filled: false };
}

export function generateQrMatrix(bookingId: string, size = 21): boolean[][] {
  const matrix: boolean[][] = [];
  const baseHash = hashString(bookingId);

  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      const finder = isFinderCell(r, c, size);
      if (finder.inFinder) {
        row.push(finder.filled);
        continue;
      }

      // Timing patterns
      if (r === 6 || c === 6) {
        row.push((r + c) % 2 === 0);
        continue;
      }

      // Deterministic payload bit derived from bookingId + coordinates
      const cellSeed = hashString(`${bookingId}:${r}:${c}:${baseHash}`);
      row.push((cellSeed & 1) === 1);
    }
    matrix.push(row);
  }

  return matrix;
}

export function generateBarcodeBars(bookingId: string): number[] {
  // Returns alternating bar widths (in SVG units) starting with dark bar
  // Guard bars at start & end + deterministic encoded bars from bookingId
  const bars: number[] = [2, 1, 2, 2];
  for (let i = 0; i < bookingId.length; i++) {
    const code = bookingId.charCodeAt(i);
    bars.push(((code >> 0) & 3) + 1);
    bars.push(((code >> 2) & 1) + 1);
    bars.push(((code >> 3) & 3) + 1);
    bars.push(((code >> 5) & 1) + 1);
  }
  bars.push(2, 1, 2, 1, 2);
  return bars;
}

export function validateVisitorInfo(visitor: VisitorInfo): VisitorValidationResult {
  const errors: Partial<Record<keyof VisitorInfo, string>> = {};
  const trimmedName = visitor.fullName.trim();
  const trimmedEmail = visitor.email.trim();
  const digitsPhone = visitor.phone.replace(/\D/g, '');

  if (trimmedName.length < 3) {
    errors.fullName = 'Nama lengkap minimal 3 karakter.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Masukkan alamat email yang valid.';
  }

  if (digitsPhone.length < 9 || digitsPhone.length > 15) {
    errors.phone = 'Masukkan nomor telepon aktif (9–15 digit).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatIndonesianDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getUpcomingDates(count = 5, baseDate = new Date()): Array<{
  iso: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
}> {
  const results = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    const dayShort = i === 0 ? 'Hari Ini' : d.toLocaleDateString('id-ID', { weekday: 'short' });
    const dayNum = String(d.getDate());
    const monthShort = d.toLocaleDateString('id-ID', { month: 'short' });
    results.push({ iso, dayShort, dayNum, monthShort });
  }
  return results;
}

export interface ScreenTransitionVariants {
  [key: string]:
    | ((direction: 1 | -1) => {
        x: number;
        opacity: number;
        transition?: { duration: number; ease: 'easeOut' };
      })
    | {
        x: number;
        opacity: number;
        transition: { duration: number; ease: 'easeOut' };
      };
  initial: (direction: 1 | -1) => { x: number; opacity: number };
  animate: {
    x: number;
    opacity: number;
    transition: { duration: number; ease: 'easeOut' };
  };
  exit: (direction: 1 | -1) => {
    x: number;
    opacity: number;
    transition: { duration: number; ease: 'easeOut' };
  };
}

export const SCREEN_TRANSITION_VARIANTS: ScreenTransitionVariants = {
  initial: (direction: 1 | -1) => ({
    x: direction === 1 ? 40 : -40,
    opacity: 0,
  }),
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: 'easeOut',
    },
  },
  exit: (direction: 1 | -1) => ({
    x: direction === 1 ? -40 : 40,
    opacity: 0,
    transition: {
      duration: 0.35,
      ease: 'easeOut',
    },
  }),
};
