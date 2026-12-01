/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { BookingProvider, useBooking } from './context/BookingContext';
import { SCREEN_TRANSITION_VARIANTS } from './utils/bookingLogic';
import { TopHeader } from './components/TopHeader';
import { MuseumListScreen } from './components/MuseumListScreen';
import { MuseumMapScreen } from './components/MuseumMapScreen';
import { TicketSelectionScreen } from './components/TicketSelectionScreen';
import { CheckoutScreen } from './components/CheckoutScreen';
import { ETicketScreen } from './components/ETicketScreen';
import { MyTicketsScreen } from './components/MyTicketsScreen';

function ScreenRouter() {
  const { screen, direction } = useBooking();

  const renderScreen = () => {
    switch (screen) {
      case 'museum-list':
        return <MuseumListScreen />;
      case 'museum-map':
        return <MuseumMapScreen />;
      case 'ticket-selection':
        return <TicketSelectionScreen />;
      case 'visitor-checkout':
        return <CheckoutScreen />;
      case 'e-ticket':
        return <ETicketScreen />;
      case 'my-tickets':
        return <MyTicketsScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <TopHeader />
      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={screen}
            custom={direction}
            variants={SCREEN_TRANSITION_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BookingProvider>
        <ScreenRouter />
      </BookingProvider>
    </MotionConfig>
  );
}
