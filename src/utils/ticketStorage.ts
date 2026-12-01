import type { BookedTicket } from '../data/museums';

export const TICKET_STORAGE_KEY = 'museon_saved_tickets_v1';

export function loadSavedTickets(): BookedTicket[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(TICKET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BookedTicket =>
        Boolean(item) &&
        typeof item.bookingId === 'string' &&
        typeof item.museumName === 'string' &&
        typeof item.totalPaid === 'number'
    );
  } catch {
    return [];
  }
}

export function saveTicketToStorage(ticket: BookedTicket): BookedTicket[] {
  const existing = loadSavedTickets();
  const deduped = [ticket, ...existing.filter((t) => t.bookingId !== ticket.bookingId)];
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(TICKET_STORAGE_KEY, JSON.stringify(deduped));
    } catch {
      // Ignore quota errors gracefully
    }
  }
  return deduped;
}

export function deleteSavedTicket(bookingId: string): BookedTicket[] {
  const existing = loadSavedTickets();
  const next = existing.filter((t) => t.bookingId !== bookingId);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(TICKET_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors gracefully
    }
  }
  return next;
}
