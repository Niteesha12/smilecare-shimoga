import React, { lazy, Suspense, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  MapPin,
  PhoneCall,
  Search,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';
import { SERVICES_LIST } from '../../data/translations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import MagneticButton from '../common/MagneticButton';

const ToothScene3D = lazy(() => import('./ToothScene3D'));

export default function HeroSection() {
  const {
    t,
    clinics,
    scrollToSection,
    setDirectoryFilterPreset,
    setSelectedClinicModal,
  } = useApp();
  const { startBookingFlow } = useBooking();
  const reducedMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    setMouseOffset({ x, y });
  };

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { areas: [], services: [], clinics: [] };

    const areas = Array.from(new Set(clinics.map((c) => c.area)))
      .filter((a) => a.toLowerCase().includes(q))
      .slice(0, 3);

    const services = SERVICES_LIST.map((s) => s.id)
      .filter((s) => s.toLowerCase().includes(q))
      .slice(0, 3);

    const matchedClinics = clinics
      .filter(
        (c) =>
          c.clinicName.toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q) ||
          c.headDoctor.name.toLowerCase().includes(q)
      )
      .slice(0, 4);

    return { areas, services, clinics: matchedClinics };
  }, [query, clinics]);

  const hasAnySuggestion =
    suggestions.areas.length > 0 ||
    suggestions.services.length > 0 ||
    suggestions.clinics.length > 0;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    setDirectoryFilterPreset({ area: 'All', service: 'All', searchQuery: query.trim() });
    scrollToSection('directory');
  };

  const pickArea = (area) => {
    setQuery(area);
    setShowSuggestions(false);
    setDirectoryFilterPreset({ area, service: 'All', searchQuery: '' });
    scrollToSection('directory');
  };

  const pickService = (service) => {
    setQuery(service);
    setShowSuggestions(false);
    setDirectoryFilterPreset({ area: 'All', service, searchQuery: '' });
    scrollToSection('directory');
  };

  const pickClinic = (clinic) => {
    setQuery(clinic.clinicName);
    setShowSuggestions(false);
    setSelectedClinicModal(clinic);
  };

  // Floating decorative bubbles
  const bubbles = [
    { size: 'h-3 w-3', left: '8%', top: '24%', delay: '0s' },
    { size: 'h-5 w-5', left: '16%', top: '72%', delay: '1.2s' },
    { size: 'h-2.5 w-2.5', left: '46%', top: '18%', delay: '0.7s' },
    { size: 'h-4 w-4', left: '78%', top: '22%', delay: '1.8s' },
    { size: 'h-3 w-3', left: '88%', top: '68%', delay: '0.4s' },
  ];

  return (
    <section
      id="hero"
      onMouseMove={handleMouseMove}
      className="gradient-mesh slide-section relative min-h-screen pt-24 pb-16 sm:pt-28"
    >
      {/* Floating particle bubbles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {bubbles.map((b, i) => (
          <span
            key={i}
            style={{ left: b.left, top: b.top, animationDelay: b.delay }}
            className={`animate-float absolute rounded-full bg-gradient-to-br from-aqua/40 to-electric/30 blur-[0.5px] ${b.size}`}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left column */}
        <div
          className="lg:col-span-7"
          style={{
            transform: reducedMotion
              ? 'none'
              : `translate3d(${mouseOffset.x * -6}px, ${mouseOffset.y * -6}px, 0)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full border border-aqua/30 bg-aqua/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-aqua backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            <span>{t.hero.eyebrow}</span>
          </motion.div>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl"
          >
            <span className="headline-gradient">{t.hero.headline.split(',')[0]},</span>{' '}
            <span className="shimmer-text">{t.hero.headline.split(',')[1] || 'Shimoga.'}</span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg"
          >
            {t.hero.subtext}
          </motion.p>

          {/* Search Bar with Instant Suggestions */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28 }}
            className="relative mt-7 max-w-2xl"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="glass-card flex items-center gap-2 rounded-2xl p-2 pr-2.5 focus-within:border-aqua/70"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-aqua" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={t.hero.searchPlaceholder}
                aria-label="Search clinics, areas, or dental services in Shimoga"
                className="w-full bg-transparent px-2 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400 sm:text-base"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-gradient-to-r from-aqua to-electric px-4 py-2.5 text-xs font-bold text-navy-950 transition hover:brightness-110 sm:px-5 sm:text-sm"
              >
                Search
              </button>
            </form>

            {/* Dropdown Suggestions */}
            {showSuggestions && query.trim().length > 0 && hasAnySuggestion && (
              <div
                role="listbox"
                aria-label="Instant search suggestions"
                className="glass-card absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-2xl p-3 shadow-2xl"
              >
                {suggestions.areas.length > 0 && (
                  <div className="mb-2">
                    <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-aqua">
                      Shimoga Areas
                    </p>
                    {suggestions.areas.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onMouseDown={() => pickArea(area)}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-800 hover:bg-aqua/15 dark:text-slate-100"
                      >
                        <MapPin className="h-4 w-4 text-aqua" />
                        <span>{area}</span>
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.services.length > 0 && (
                  <div className="mb-2">
                    <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-electric">
                      Treatments
                    </p>
                    {suggestions.services.map((srv) => (
                      <button
                        key={srv}
                        type="button"
                        onMouseDown={() => pickService(srv)}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-slate-800 hover:bg-electric/15 dark:text-slate-100"
                      >
                        <Stethoscope className="h-4 w-4 text-electric" />
                        <span>{srv}</span>
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.clinics.length > 0 && (
                  <div>
                    <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-gold">
                      Clinics & Hospitals
                    </p>
                    {suggestions.clinics.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseDown={() => pickClinic(c)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-800 hover:bg-gold/15 dark:text-slate-100"
                      >
                        <span className="font-medium">{c.clinicName}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{c.area}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Primary Actions */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36 }}
            className="mt-7 flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              onClick={() => startBookingFlow({ targetStep: 1 })}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-aqua via-aqua-400 to-electric px-7 py-3.5 text-sm font-bold text-navy-950 shadow-glow-aqua transition hover:brightness-110 sm:text-base"
            >
              <CalendarCheck className="h-5 w-5" />
              <span>{t.hero.ctaPrimary}</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => scrollToSection('directory')}
              className="glass-card inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-aqua/60 dark:text-white sm:text-base"
            >
              {t.hero.ctaSecondary}
            </button>

            <a
              href="tel:+918182299110"
              className="inline-flex items-center gap-2 rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs font-semibold text-gold-600 transition hover:bg-gold/20 dark:text-gold"
            >
              <PhoneCall className="h-4 w-4" />
              <span>{t.hero.emergencyLabel}</span>
            </a>
          </motion.div>

          {/* Quick area chips */}
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold">Popular areas:</span>
            {['Vidyanagar', 'BH Road', 'Gopala', 'Durgigudi', 'Kuvempu Nagar'].map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => pickArea(area)}
                className="rounded-full border border-slate-300/60 bg-white/40 px-3 py-1 font-medium text-slate-700 transition hover:border-aqua hover:text-aqua dark:border-white/10 dark:bg-navy-800/60 dark:text-slate-300"
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        {/* Right column: 3D Floating Tooth */}
        <div className="flex flex-col items-center justify-center lg:col-span-5">
          <Suspense
            fallback={
              <div className="flex h-[340px] w-[340px] items-center justify-center rounded-full border border-aqua/20 bg-navy-800/40" />
            }
          >
            <ToothScene3D mouseOffset={mouseOffset} />
          </Suspense>
          <div className="glass-card -mt-4 inline-flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-aqua" />
            <span className="font-medium text-slate-700 dark:text-slate-200">
              12 Sample Clinics Across Shivamogga • Live Local Booking
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
