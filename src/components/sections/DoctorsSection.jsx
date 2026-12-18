import React, { useRef } from 'react';
import { Award, ChevronLeft, ChevronRight, Globe2, MapPin, CalendarCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';
import TiltCard from '../common/TiltCard';

export default function DoctorsSection() {
  const { t, clinics } = useApp();
  const { startBookingFlow } = useBooking();
  const trackRef = useRef(null);

  const scrollTrack = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section id="doctors" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold">
              {t.doctors.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              {t.doctors.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              {t.doctors.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Scroll doctors left"
              className="glass-card flex h-11 w-11 items-center justify-center rounded-2xl text-slate-800 transition hover:border-aqua hover:text-aqua dark:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Scroll doctors right"
              className="glass-card flex h-11 w-11 items-center justify-center rounded-2xl text-slate-800 transition hover:border-aqua hover:text-aqua dark:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Cinematic Carousel */}
        <div
          ref={trackRef}
          className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
        >
          {clinics.map((clinic) => {
            const doc = clinic.headDoctor;
            const shortName = doc.name.replace(/^Dr\.\s*/i, '');
            return (
              <TiltCard
                key={clinic.id}
                className="glass-card w-[300px] shrink-0 snap-start rounded-3xl p-5 sm:w-[340px]"
              >
                <div className="relative z-20 flex h-full flex-col">
                  <div className="relative overflow-hidden rounded-2xl">
                    <img
                      src={doc.photo}
                      alt={doc.name}
                      loading="lazy"
                      className="h-56 w-full object-cover"
                    />
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-navy-950/85 px-3 py-1 text-xs font-bold text-gold backdrop-blur">
                      <Award className="h-3.5 w-3.5" />
                      {doc.experienceYears} yrs
                    </span>
                  </div>

                  <div className="mt-4 flex-1">
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {doc.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-aqua">{doc.specialization}</p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {doc.qualification}
                    </p>

                    <div className="mt-3 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" />
                      <span>
                        {clinic.clinicName} ({clinic.area})
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <Globe2 className="h-3.5 w-3.5 text-gold" />
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {t.doctors.languages}:
                      </span>
                      {doc.languages.map((l) => (
                        <span
                          key={l}
                          className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-navy-700/70 dark:text-slate-200"
                        >
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      startBookingFlow({
                        clinicId: clinic.id,
                        doctorName: doc.name,
                        targetStep: 3,
                      })
                    }
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-aqua to-electric px-4 py-2.5 text-xs font-bold text-navy-950 transition hover:brightness-110"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    {t.doctors.bookWith} Dr. {shortName.split(' ')[0]}
                  </button>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
