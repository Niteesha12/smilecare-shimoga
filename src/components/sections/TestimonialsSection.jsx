import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SAMPLE_TESTIMONIALS } from '../../data/translations';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function TestimonialsSection() {
  const { t, lang } = useApp();
  const reducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % SAMPLE_TESTIMONIALS.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [reducedMotion, paused]);

  const prev = () =>
    setActiveIdx((i) => (i - 1 + SAMPLE_TESTIMONIALS.length) % SAMPLE_TESTIMONIALS.length);
  const next = () => setActiveIdx((i) => (i + 1) % SAMPLE_TESTIMONIALS.length);

  return (
    <section id="testimonials" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold">
            {t.testimonials.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.testimonials.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {t.testimonials.subtitle}
          </p>
        </div>

        {/* 3D Coverflow Stage */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative mt-12 flex h-[340px] items-center justify-center overflow-hidden"
        >
          {SAMPLE_TESTIMONIALS.map((item, idx) => {
            const total = SAMPLE_TESTIMONIALS.length;
            let offset = idx - activeIdx;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const isCenter = offset === 0;
            const visible = Math.abs(offset) <= 1;

            return (
              <article
                key={item.id}
                onClick={() => setActiveIdx(idx)}
                style={{
                  transform: `translateX(${offset * 62}%) scale(${isCenter ? 1 : 0.84}) rotateY(${
                    offset * -12
                  }deg)`,
                  opacity: isCenter ? 1 : visible ? 0.48 : 0,
                  zIndex: isCenter ? 20 : visible ? 10 : 0,
                  pointerEvents: visible ? 'auto' : 'none',
                }}
                className="glass-card absolute w-[88%] max-w-lg cursor-pointer rounded-3xl p-6 transition-all duration-500 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <Quote className="h-8 w-8 text-aqua/60" />
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: item.rating }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-gold" />
                    ))}
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
                  “{lang === 'kn' ? item.quoteKn : item.quoteEn}”
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200/70 pt-4 dark:border-white/10">
                  <div>
                    <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.area} • {item.clinic}
                    </p>
                  </div>
                  <span className="rounded-full bg-aqua/15 px-3 py-1 text-[11px] font-semibold text-aqua">
                    {item.treatment}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Carousel controls */}
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:border-aqua hover:text-aqua dark:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            {SAMPLE_TESTIMONIALS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`View testimonial ${idx + 1}`}
                onClick={() => setActiveIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === activeIdx ? 'w-7 bg-aqua' : 'w-2.5 bg-slate-400/40'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next testimonial"
            className="glass-card flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:border-aqua hover:text-aqua dark:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
