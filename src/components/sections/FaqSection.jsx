import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FAQ_ITEMS } from '../../data/translations';

export default function FaqSection() {
  const { t, lang } = useApp();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/30 bg-aqua/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-aqua">
            <HelpCircle className="h-3.5 w-3.5" />
            {t.faq.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.faq.title}
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="glass-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                    {lang === 'kn' ? item.qKn : item.qEn}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-aqua transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-slate-200/70 px-6 py-4 text-sm leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                        {lang === 'kn' ? item.aKn : item.aEn}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
