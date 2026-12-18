import React, { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useReducedMotion } from '../hooks/useReducedMotion';
import HeroSection from '../components/hero/HeroSection';
import StatsSection from '../components/sections/StatsSection';
import ServicesSection from '../components/sections/ServicesSection';
import DirectorySection from '../components/sections/DirectorySection';
import DoctorsSection from '../components/sections/DoctorsSection';
import BookingWizard from '../components/sections/BookingWizard';
import MyBookingsSection from '../components/sections/MyBookingsSection';
import TestimonialsSection from '../components/sections/TestimonialsSection';
import FaqSection from '../components/sections/FaqSection';
import Footer from '../components/sections/Footer';

const MapSection = lazy(() => import('../components/sections/MapSection'));

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray('.slide-section');
      sections.forEach((sec, i) => {
        if (i === 0) return;
        gsap.fromTo(
          sec,
          { opacity: 0.72, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: sec,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return (
    <main ref={rootRef} className="relative overflow-x-hidden">
      <HeroSection />
      <StatsSection />
      <ServicesSection />
      <DirectorySection />
      <Suspense
        fallback={
          <section id="map" className="mx-auto max-w-7xl px-4 py-24">
            <div className="glass-card h-[480px] animate-pulse rounded-3xl" />
          </section>
        }
      >
        <MapSection />
      </Suspense>
      <DoctorsSection />
      <BookingWizard />
      <MyBookingsSection />
      <TestimonialsSection />
      <FaqSection />
      <Footer />
    </main>
  );
}
