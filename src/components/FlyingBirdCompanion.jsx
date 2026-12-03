import React, { useEffect, useRef } from 'react';

export const FlyingBirdCompanion = ({ currentLang = 'EN' }) => {
  const isAr = currentLang === 'AR';
  const birdRef = useRef(null);
  const innerRef = useRef(null);
  const currentLangRef = useRef(currentLang);
  currentLangRef.current = currentLang;
  const updateDOMRef = useRef(null);
  const wakeAnimationRef = useRef(null);
  const handleScrollRef = useRef(null);

  // Section IDs across the landing page in scroll order:
  // Group 0 (Sections 0, 1): hero, about
  // Group 1 (Sections 2, 3): tours, pharaohs
  // Group 2 (Sections 4, 5): gallery, camps
  // Group 3 (Sections 6, 7): reviews, contact
  const sectionIds = ['hero', 'about', 'tours', 'pharaohs', 'gallery', 'camps', 'reviews', 'contact'];

  const stateRef = useRef({
    targetY: 100,
    currentY: 100,
    targetX: 30,
    currentX: 30,
    facing: currentLang === 'AR' ? -1 : 1, // 1 = facing right, -1 = facing left
    rotation: 4,
    targetRotation: 4,
    lastScrollY: 0,
    lastTime: Date.now(),
    isDiving: false,
    activeSide: currentLang === 'AR' ? 'right' : 'left',
    isInitialized: false,
    isAnimating: false,
    scrollTimeout: null,
  });

  useEffect(() => {
    let animId = null;

    let cachedDocHeight = typeof document !== 'undefined' ? document.documentElement.scrollHeight : 3000;
    let cachedWinHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
    let cachedWinWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;

    const updateDOM = () => {
      const state = stateRef.current;
      if (birdRef.current) {
        birdRef.current.style.transform = `translate3d(${state.currentX}px, ${state.currentY}px, 0)`;
      }
      if (innerRef.current) {
        const rot = state.facing === 1 ? state.rotation : -state.rotation;
        innerRef.current.style.transform = `scaleX(${state.facing}) rotate(${rot}deg)`;
      }
    };
    updateDOMRef.current = updateDOM;

    const tick = () => {
      const state = stateRef.current;
      const xLerpFactor = 0.065;
      const yLerpFactor = 0.18;

      const dx = state.targetX - state.currentX;
      state.currentX += dx * xLerpFactor;

      const crossingDistance = Math.abs(dx);
      let flightArc = 0;

      if (crossingDistance > 35) {
        // Actively crossing the screen: face direction of flight!
        state.facing = dx > 0 ? 1 : -1;
        flightArc = Math.sin((crossingDistance / Math.max(cachedWinWidth * 0.5, 1)) * Math.PI) * 22;
        const bankTilt = dx > 0 ? 6 : -6;
        state.rotation += (bankTilt + state.targetRotation - state.rotation) * 0.14;
      } else {
        // At rest on the side: look inward towards website content!
        state.facing = state.activeSide === 'right' ? -1 : 1;
        state.rotation += (state.targetRotation - state.rotation) * 0.16;
      }

      const dyTarget = state.targetY + flightArc - state.currentY;
      state.currentY += dyTarget * yLerpFactor;

      // Direct GPU transform update - ZERO React re-render overhead!
      updateDOM();

      // Check if settled to stop running RAF continuously when idle
      const settledX = Math.abs(dx) < 0.2;
      const settledY = Math.abs(dyTarget) < 0.2;
      const settledRot = Math.abs(state.targetRotation - state.rotation) < 0.2;

      if (settledX && settledY && settledRot && !state.isDiving) {
        state.currentX = state.targetX;
        state.currentY = state.targetY;
        state.rotation = state.targetRotation;
        updateDOM();
        state.isAnimating = false;
        animId = null;
        return; // Sleep RAF to conserve 100% CPU!
      }

      animId = requestAnimationFrame(tick);
    };

    const wakeAnimation = () => {
      const state = stateRef.current;
      if (!state.isAnimating) {
        state.isAnimating = true;
        animId = requestAnimationFrame(tick);
      }
    };
    wakeAnimationRef.current = wakeAnimation;

    const updateDimensions = () => {
      cachedDocHeight = document.documentElement.scrollHeight;
      cachedWinHeight = window.innerHeight;
      cachedWinWidth = window.innerWidth;
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const winHeight = cachedWinHeight;
      const winWidth = cachedWinWidth;
      const maxScroll = Math.max(cachedDocHeight - winHeight, 1);
      const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      const state = stateRef.current;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const dt = Math.max(now - state.lastTime, 10);
      const dy = scrollY - state.lastScrollY;
      state.lastScrollY = scrollY;
      state.lastTime = now;

      const instantVelocity = dy / dt; // px per ms
      state.smoothVelocity = (state.smoothVelocity !== undefined ? state.smoothVelocity : 0) * 0.65 + instantVelocity * 0.35;
      const velocity = state.smoothVelocity;

      // 1. Detect active quadrant smoothly via scroll progress (Zero layout reflow!)
      const group = Math.min(Math.floor(progress * 4), 3);
      const isArabic = currentLangRef.current === 'AR';
      const targetSide = (group % 2 === 0)
        ? (isArabic ? 'right' : 'left')
        : (isArabic ? 'left' : 'right');
      state.activeSide = targetSide;

      // Responsive margin constants
      const birdWidth = cachedWinWidth < 640 ? 110 : cachedWinWidth < 1024 ? 140 : 160;
      const margin = cachedWinWidth < 640 ? 12 : cachedWinWidth < 1024 ? 24 : 36;

      // 3. Compute target horizontal position (Deterministic LTR coordinate system)
      state.targetX = targetSide === 'right' ? cachedWinWidth - birdWidth - margin : margin;

      // Initial placement on mount
      if (!state.isInitialized) {
        state.currentX = state.targetX;
        state.currentY = winHeight * 0.14;
        state.facing = state.activeSide === 'right' ? -1 : 1;
        state.isInitialized = true;
        updateDOM();
      }

      // 4. Vertical mapping: As user scrolls down, bird flies downwards
      const minY = winHeight * 0.12;
      const maxY = winHeight * 0.78;
      const baseProgressY = minY + progress * (maxY - minY);

      let diveOffset = 0;
      let diveRotation = 4;

      if (velocity > 0.12) {
        diveOffset = Math.min(velocity * 34, 45);
        diveRotation = Math.min(8 + velocity * 12, 18);
        state.isDiving = true;
      } else if (velocity < -0.12) {
        diveOffset = Math.max(velocity * 22, -28);
        diveRotation = Math.max(-8, velocity * 10);
        state.isDiving = true;
      } else {
        state.isDiving = false;
      }

      state.targetY = baseProgressY + diveOffset;
      state.targetRotation = diveRotation;

      if (state.scrollTimeout) clearTimeout(state.scrollTimeout);
      state.scrollTimeout = setTimeout(() => {
        state.isDiving = false;
        state.smoothVelocity = 0;
        state.targetRotation = 4;
        wakeAnimation();
      }, 100);

      // Wake the loop on scroll
      wakeAnimation();
    };
    handleScrollRef.current = handleScroll;

    let scrollRafId = null;
    const onScroll = () => {
      if (scrollRafId === null) {
        scrollRafId = requestAnimationFrame(() => {
          scrollRafId = null;
          handleScroll();
        });
      }
    };

    const onResize = () => {
      updateDimensions();
      onScroll();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (scrollRafId !== null) cancelAnimationFrame(scrollRafId);
      if (animId) cancelAnimationFrame(animId);
      if (stateRef.current.scrollTimeout) clearTimeout(stateRef.current.scrollTimeout);
    };
  }, []);

  // Seamlessly reposition and flip bird direction on language switch (EN <-> AR)
  useEffect(() => {
    currentLangRef.current = currentLang;
    if (handleScrollRef.current) {
      handleScrollRef.current();
    }
    if (wakeAnimationRef.current) {
      wakeAnimationRef.current();
    }
  }, [currentLang]);

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className="fixed inset-0 pointer-events-none z-40 select-none"
    >
      {/* Responsive Flying Bird: scaled for mobile, tablet, and desktop */}
      <div
        ref={birdRef}
        className="block absolute top-0 left-0 pointer-events-none sm:pointer-events-auto cursor-pointer will-change-transform group"
        style={{
          transform: `translate3d(${stateRef.current.currentX}px, ${stateRef.current.currentY}px, 0)`,
        }}
      >
        {/* Floating Bobbing Layer: 100% GPU-composited transform, zero CPU reflows */}
        <div className="animate-bird-float">
          {/* Animated Flying Bird Image with GPU-accelerated transform */}
          <div
            ref={innerRef}
            className="relative will-change-transform"
            style={{
              transform: `scaleX(${stateRef.current.facing}) rotate(${stateRef.current.rotation}deg)`,
            }}
          >
            <img
              src="/assets/flying-bird.webp"
              alt="Flying bird companion"
              className="w-20 sm:w-28 md:w-36 lg:w-44 h-auto hover:scale-105 transition-transform duration-200"
              draggable="false"
              loading="lazy"
              decoding="async"
              width="176"
              height="176"
            />

            {/* Interactive Tooltip on Hover (hidden on touch devices) */}
            <div
              className={`hidden sm:block opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none absolute -bottom-7 whitespace-nowrap bg-black/85 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-lg border border-white/10 ${
                isAr ? 'left-2' : 'right-2'
              }`}
            >
              <span>{isAr ? 'رفيق النيل الطائر 𓅃' : 'Nile Hummingbird ✦'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
