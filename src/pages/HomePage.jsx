import React, { Suspense, lazy } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { QuickBooking } from '../components/QuickBooking';
import { NotYourUsualAswan } from '../components/NotYourUsualAswan';
import { ToursSection } from '../components/ToursSection';

// Lazy-load below-the-fold sections to optimize initial JS evaluation on mobile
const PharaohsSection = lazy(() => import('../components/PharaohsSection').then(m => ({ default: m.PharaohsSection })));
const GallerySection = lazy(() => import('../components/GallerySection').then(m => ({ default: m.GallerySection })));
const LearningCampsSection = lazy(() => import('../components/LearningCampsSection').then(m => ({ default: m.LearningCampsSection })));
const ReviewsSection = lazy(() => import('../components/ReviewsSection').then(m => ({ default: m.ReviewsSection })));
const CtaBanner = lazy(() => import('../components/CtaBanner').then(m => ({ default: m.CtaBanner })));

export const HomePage = () => {
  const {
    currentLang,
    handleOpenBooking,
    handleQuickBookingSubmit,
    setEgyptianRatesOpen,
    setPartnersOpen
  } = useOutletContext();

  const navigate = useNavigate();

  const handleScrollToTours = () => {
    const el = document.getElementById('tours');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/tours');
    }
  };

  return (
    <>
      {/* Hero Section */}
      <Hero
        onExploreTours={handleScrollToTours}
        currentLang={currentLang}
      />

      {/* Floating Quick Booking Widget */}
      <QuickBooking
        onCheckAvailability={handleQuickBookingSubmit}
        onOpenEgyptianRates={() => setEgyptianRatesOpen(true)}
        currentLang={currentLang}
      />

      {/* 4 Pillars Section */}
      <NotYourUsualAswan currentLang={currentLang} />

      {/* Tours Showcase */}
      <ToursSection
        onSelectTour={() => navigate('/tours')}
        onExploreTourDetails={() => navigate('/tours')}
        currentLang={currentLang}
      />

      {/* Below-the-fold sections deferred for sub-second initial paint */}
      <Suspense fallback={null}>
        {/* Signature Pharaohs Section */}
        <PharaohsSection
          onDiscoverClick={() => navigate('/pharaohs')}
          currentLang={currentLang}
        />

        {/* Photo Gallery */}
        <GallerySection currentLang={currentLang} />

        {/* Learning Camps Banner */}
        <LearningCampsSection
          onExploreCamps={() => navigate('/camps')}
          currentLang={currentLang}
        />

        {/* Reviews & Partners */}
        <ReviewsSection
          onOpenPartners={() => setPartnersOpen(true)}
          currentLang={currentLang}
        />

        {/* Pre-footer Call to Action */}
        <CtaBanner
          onBookClick={() => handleOpenBooking('General Trip')}
          onExploreClick={() => navigate('/tours')}
          currentLang={currentLang}
        />
      </Suspense>
    </>
  );
};
