import React from 'react';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Entry3DSection } from './components/Entry3DSection';
import { HeroSection } from './components/HeroSection';
import { CategoryTabsSection } from './components/CategoryTabsSection';
import { GearAndShowcaseSection } from './components/GearAndShowcaseSection';
import { BookingModal } from './components/BookingModal';
import { BookingLookupModal } from './components/BookingLookupModal';
import { BecomeCreatorModal } from './components/BecomeCreatorModal';
import { BrandPromotionModal } from './components/BrandPromotionModal';
import { AdminPortal } from './components/AdminPortal';
import { AdminPinModal } from './components/AdminPinModal';
import { Footer } from './components/Footer';

export default function App() {
  const handleScrollToHero = () => {
    const el = document.getElementById('hero');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToCategories = () => {
    const el = document.getElementById('categories');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AppProvider>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-400 selection:text-zinc-950">
        <Header onScrollToBook={handleScrollToCategories} />
        
        <main>
          <Entry3DSection
            onEnterSite={handleScrollToHero}
            onBookClick={handleScrollToCategories}
          />
          <HeroSection onExploreClick={handleScrollToCategories} />
          <CategoryTabsSection />
          <GearAndShowcaseSection />
        </main>

        <Footer />

        {/* Global Modals */}
        <BookingModal />
        <BookingLookupModal />
        <BecomeCreatorModal />
        <BrandPromotionModal />
        <AdminPortal />
        <AdminPinModal />
      </div>
    </AppProvider>
  );
}
