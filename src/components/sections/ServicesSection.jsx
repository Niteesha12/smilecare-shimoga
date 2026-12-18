import React from 'react';
import {
  Activity,
  Baby,
  Crown,
  HeartPulse,
  ShieldPlus,
  Smile,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SERVICES_LIST } from '../../data/translations';
import TiltCard from '../common/TiltCard';

const ICON_MAP = {
  'Root Canal': Activity,
  'Braces/Aligners': Smile,
  Implants: Wrench,
  'Teeth Whitening': Sun,
  Scaling: Sparkles,
  'Pediatric Dentistry': Baby,
  'Cosmetic Dentistry': Crown,
  Dentures: ShieldPlus,
  'Emergency Care': HeartPulse,
};

export default function ServicesSection() {
  const { t, lang, setDirectoryFilterPreset, scrollToSection } = useApp();

  const handleSelectService = (serviceId) => {
    setDirectoryFilterPreset({ area: 'All', service: serviceId, searchQuery: '' });
    scrollToSection('directory');
  };

  return (
    <section id="services" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/30 bg-aqua/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-aqua">
            {t.services.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.services.title}
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {t.services.subtitle}
          </p>
        </div>

        {/* Infinite Services Marquee */}
        <div className="relative mt-10 overflow-hidden rounded-2xl border border-aqua/20 bg-white/40 py-3 dark:bg-navy-800/40">
          <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
            {[...SERVICES_LIST, ...SERVICES_LIST].map((srv, idx) => (
              <div key={`${srv.id}-${idx}`} className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <span className="h-2 w-2 rounded-full bg-aqua" />
                <span>{srv.id}</span>
                <span className="text-xs text-gold">• {srv.tag}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 9 Service Glass Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES_LIST.map((srv) => {
            const Icon = ICON_MAP[srv.id] || Sparkles;
            return (
              <TiltCard key={srv.id} className="glass-card group rounded-3xl p-6 transition hover:border-aqua/50">
                <button
                  type="button"
                  onClick={() => handleSelectService(srv.id)}
                  className="relative z-20 flex h-full w-full flex-col text-left"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua/20 to-electric/20 text-aqua transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[11px] font-semibold text-gold-600 dark:text-gold">
                      {srv.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold text-slate-900 dark:text-white">
                    {srv.id}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {lang === 'kn' ? srv.descriptionKn : srv.descriptionEn}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-semibold dark:border-white/10">
                    <span className="text-slate-500 dark:text-slate-400">Est. {srv.duration}</span>
                    <span className="text-aqua group-hover:underline">{t.services.bookService} →</span>
                  </div>
                </button>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
