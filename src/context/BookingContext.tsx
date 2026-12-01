import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  MUSEUMS,
  type BookedTicket,
  type MuseumData,
  type MuseumId,
  type PaymentMethodId,
  type TicketCategoryId,
  type TicketQuantities,
  type VisitorInfo,
} from '../data/museums';
import {
  calculatePricing,
  generateBookingId,
  getUpcomingDates,
  type PriceCalculation,
} from '../utils/bookingLogic';
import {
  deleteSavedTicket,
  loadSavedTickets,
  saveTicketToStorage,
} from '../utils/ticketStorage';

export type AppScreen =
  | 'museum-list'
  | 'museum-map'
  | 'ticket-selection'
  | 'visitor-checkout'
  | 'e-ticket'
  | 'my-tickets';

export type TransitionDirection = 1 | -1;

interface BookingContextValue {
  screen: AppScreen;
  direction: TransitionDirection;
  selectedMuseumId: MuseumId;
  selectedMuseum: MuseumData;
  selectedDate: string;
  selectedSessionId: string;
  quantities: TicketQuantities;
  pricing: PriceCalculation;
  visitor: VisitorInfo;
  paymentMethod: PaymentMethodId;
  activeTicket: BookedTicket | null;
  savedTickets: BookedTicket[];
  selectMuseum: (museumId: MuseumId, nextScreen?: AppScreen) => void;
  navigateTo: (nextScreen: AppScreen, dir?: TransitionDirection) => void;
  goBack: () => void;
  setSelectedDate: (date: string) => void;
  setSelectedSessionId: (sessionId: string) => void;
  updateQuantity: (category: TicketCategoryId, delta: number) => void;
  setVisitorField: (field: keyof VisitorInfo, value: string) => void;
  setPaymentMethod: (method: PaymentMethodId) => void;
  completeBooking: () => BookedTicket;
  openSavedTicket: (ticket: BookedTicket) => void;
  removeSavedTicket: (bookingId: string) => void;
  resetFlow: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

const STEP_ORDER: Record<AppScreen, number> = {
  'museum-list': 0,
  'museum-map': 1,
  'my-tickets': 1,
  'ticket-selection': 2,
  'visitor-checkout': 3,
  'e-ticket': 4,
};

const DEFAULT_QUANTITIES: TicketQuantities = {
  dewasa: 1,
  pelajar: 0,
  mancanegara: 0,
};

const DEFAULT_VISITOR: VisitorInfo = {
  fullName: '',
  email: '',
  phone: '',
};

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const defaultDate = useMemo(() => {
    const dates = getUpcomingDates(2);
    return dates[0]?.iso ?? '2026-12-01';
  }, []);

  const [screen, setScreen] = useState<AppScreen>('museum-list');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('museum-list');
  const [direction, setDirection] = useState<TransitionDirection>(1);
  const [selectedMuseumId, setSelectedMuseumId] = useState<MuseumId>('perjuangan');
  const [selectedDate, setSelectedDate] = useState<string>(defaultDate);
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    MUSEUMS.perjuangan.sessions[0].id
  );
  const [quantities, setQuantities] = useState<TicketQuantities>(DEFAULT_QUANTITIES);
  const [visitor, setVisitor] = useState<VisitorInfo>(DEFAULT_VISITOR);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('qris');
  const [activeTicket, setActiveTicket] = useState<BookedTicket | null>(null);
  const [savedTickets, setSavedTickets] = useState<BookedTicket[]>(() => loadSavedTickets());

  const selectedMuseum = MUSEUMS[selectedMuseumId];

  const pricing = useMemo(
    () => calculatePricing(selectedMuseum, quantities),
    [selectedMuseum, quantities]
  );

  const navigateTo = (nextScreen: AppScreen, explicitDir?: TransitionDirection) => {
    if (nextScreen === screen) return;
    const computedDir: TransitionDirection =
      explicitDir ?? (STEP_ORDER[nextScreen] >= STEP_ORDER[screen] ? 1 : -1);
    setDirection(computedDir);
    setPreviousScreen(screen);
    setScreen(nextScreen);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const selectMuseum = (museumId: MuseumId, nextScreen: AppScreen = 'ticket-selection') => {
    const nextMuseum = MUSEUMS[museumId];
    setSelectedMuseumId(museumId);
    // Ensure session resets cleanly to a valid session for the chosen museum
    setSelectedSessionId(nextMuseum.sessions[0].id);
    navigateTo(nextScreen, 1);
  };

  const goBack = () => {
    switch (screen) {
      case 'museum-map':
      case 'my-tickets':
        navigateTo('museum-list', -1);
        break;
      case 'ticket-selection':
        navigateTo(previousScreen === 'museum-map' ? 'museum-map' : 'museum-list', -1);
        break;
      case 'visitor-checkout':
        navigateTo('ticket-selection', -1);
        break;
      case 'e-ticket':
        navigateTo(previousScreen === 'my-tickets' ? 'my-tickets' : 'museum-list', -1);
        break;
      default:
        navigateTo('museum-list', -1);
    }
  };

  const updateQuantity = (category: TicketCategoryId, delta: number) => {
    setQuantities((prev) => {
      const nextVal = Math.max(0, Math.min(10, (prev[category] ?? 0) + delta));
      return { ...prev, [category]: nextVal };
    });
  };

  const setVisitorField = (field: keyof VisitorInfo, value: string) => {
    setVisitor((prev) => ({ ...prev, [field]: value }));
  };

  const completeBooking = (): BookedTicket => {
    const session =
      selectedMuseum.sessions.find((s) => s.id === selectedSessionId) ??
      selectedMuseum.sessions[0];
    const uniqueSeed = Date.now() + Math.floor(Math.random() * 10000);
    const bookingId = generateBookingId(selectedMuseumId, selectedDate, uniqueSeed);

    const bookedTicket: BookedTicket = {
      bookingId,
      museumId: selectedMuseumId,
      museumName: selectedMuseum.name,
      museumLocation: selectedMuseum.location,
      date: selectedDate,
      sessionId: session.id,
      sessionLabel: session.label,
      sessionTimeRange: session.timeRange,
      quantities: { ...quantities },
      totalTickets: pricing.totalTickets,
      subtotal: pricing.subtotal,
      serviceFee: pricing.serviceFee,
      totalPaid: pricing.totalPrice,
      visitor: {
        fullName: visitor.fullName.trim(),
        email: visitor.email.trim(),
        phone: visitor.phone.trim(),
      },
      paymentMethod,
      bookedAtIso: new Date().toISOString(),
    };

    const updated = saveTicketToStorage(bookedTicket);
    setSavedTickets(updated);
    setActiveTicket(bookedTicket);
    navigateTo('e-ticket', 1);
    return bookedTicket;
  };

  const openSavedTicket = (ticket: BookedTicket) => {
    setSelectedMuseumId(ticket.museumId);
    setActiveTicket(ticket);
    navigateTo('e-ticket', 1);
  };

  const removeSavedTicket = (bookingId: string) => {
    const updated = deleteSavedTicket(bookingId);
    setSavedTickets(updated);
  };

  const resetFlow = () => {
    setQuantities(DEFAULT_QUANTITIES);
    setVisitor(DEFAULT_VISITOR);
    setPaymentMethod('qris');
    setActiveTicket(null);
    navigateTo('museum-list', -1);
  };

  return (
    <BookingContext.Provider
      value={{
        screen,
        direction,
        selectedMuseumId,
        selectedMuseum,
        selectedDate,
        selectedSessionId,
        quantities,
        pricing,
        visitor,
        paymentMethod,
        activeTicket,
        savedTickets,
        selectMuseum,
        navigateTo,
        goBack,
        setSelectedDate,
        setSelectedSessionId,
        updateQuantity,
        setVisitorField,
        setPaymentMethod,
        completeBooking,
        openSavedTicket,
        removeSavedTicket,
        resetFlow,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return ctx;
}
