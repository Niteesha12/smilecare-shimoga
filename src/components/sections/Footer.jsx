import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Mail, MapPin, PhoneCall, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function Footer() {
  const { t, scrollToSection } = useApp();

  return (
    <footer className="relative border-t border-slate-200/80 bg-white/80 py-16 backdrop-blur dark:border-white/10 dark:bg-navy-950/90">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-aqua to-electric text-navy-950">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {t.brand} <span className="text-aqua">{t.city}</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-600 dark:text-slate-300">
              {t.footer.tagline}
            </p>
            <p className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-xs text-gold-600 dark:text-gold">
              {t.footer.sampleDisclaimer}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-aqua">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <button type="button" onClick={() => scrollToSection('services')} className="hover:text-aqua">
                  {t.nav.services}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('directory')} className="hover:text-aqua">
                  {t.nav.clinics}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('map')} className="hover:text-aqua">
                  {t.nav.map}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection('booking')} className="hover:text-aqua">
                  {t.nav.book}
                </button>
              </li>
              <li>
                <Link to="/admin" className="hover:text-gold">
                  {t.nav.admin} Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Emergency */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold">
              {t.footer.emergencyTitle}
            </h3>
            <div className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              <a
                href="tel:+918182299110"
                className="flex items-center gap-2 font-bold text-aqua hover:underline"
              >
                <PhoneCall className="h-4 w-4" />
                +91 8182 299 110
              </a>
              <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Mail className="h-4 w-4 text-electric" />
                care@smilecare-shimoga.example
              </p>
              <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 text-aqua" />
                B.H. Road & Vidyanagar, Shivamogga 577201
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} SmileCare Shimoga. All sample clinic data is placeholder.</p>
          <p className="inline-flex items-center gap-1.5 font-semibold text-aqua">
            <HeartHandshake className="h-4 w-4 text-gold" />
            {t.footer.madeIn}
          </p>
        </div>
      </div>
    </footer>
  );
}
