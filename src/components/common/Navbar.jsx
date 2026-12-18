import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  Languages,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useScrollDirection } from '../../hooks/useScrollDirection';
import MagneticButton from './MagneticButton';

export default function Navbar() {
  const { theme, toggleTheme, lang, toggleLang, t, favorites, scrollToSection } = useApp();
  const { scrollDirection, isScrolled } = useScrollDirection();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    if (isHome) {
      scrollToSection(sectionId);
    } else {
      navigate('/');
      setTimeout(() => scrollToSection(sectionId), 140);
    }
  };

  const navLinks = [
    { id: 'services', label: t.nav.services },
    { id: 'directory', label: t.nav.clinics },
    { id: 'map', label: t.nav.map },
    { id: 'doctors', label: t.nav.doctors },
    { id: 'my-bookings', label: t.nav.bookings },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
        scrollDirection === 'down' && !mobileOpen ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className={`mx-auto transition-all duration-300 ${
          isScrolled ? 'glass-nav shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-aqua to-electric text-navy-950 shadow-glow-aqua transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {t.brand}{' '}
                <span className="text-aqua">{t.city}</span>
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-gold">
                {t.sampleBadge}
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden items-center gap-6 lg:flex">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="text-sm font-medium text-slate-700 transition-colors hover:text-aqua dark:text-slate-200 dark:hover:text-aqua"
              >
                {item.label}
              </button>
            ))}
            <Link
              to="/admin"
              className="flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-gold dark:text-slate-400"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Favorites quick counter */}
            <button
              type="button"
              onClick={() => handleNavClick('directory')}
              aria-label={`Saved clinics (${favorites.length})`}
              className="relative hidden h-9 items-center gap-1.5 rounded-xl border border-slate-300/60 bg-white/60 px-2.5 text-xs font-semibold text-slate-700 backdrop-blur transition hover:border-aqua dark:border-white/15 dark:bg-navy-800/60 dark:text-slate-200 sm:flex"
            >
              <Heart className={`h-3.5 w-3.5 ${favorites.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{favorites.length}</span>
            </button>

            {/* EN / KN Toggle */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle English or Kannada language"
              className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-300/60 bg-white/60 px-2.5 text-xs font-semibold text-slate-800 backdrop-blur transition hover:border-aqua dark:border-white/15 dark:bg-navy-800/60 dark:text-slate-100"
            >
              <Languages className="h-3.5 w-3.5 text-aqua" />
              <span>{lang === 'en' ? 'EN / ಕ' : 'ಕನ್ನಡ / EN'}</span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/60 bg-white/60 text-slate-800 backdrop-blur transition hover:border-aqua dark:border-white/15 dark:bg-navy-800/60 dark:text-gold"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Primary CTA */}
            <MagneticButton
              onClick={() => handleNavClick('booking')}
              className="hidden rounded-xl bg-gradient-to-r from-aqua to-electric px-4 py-2 text-xs font-bold text-navy-950 shadow-glow-aqua transition hover:brightness-110 sm:inline-flex"
            >
              {t.nav.book}
            </MagneticButton>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/60 bg-white/60 text-slate-800 dark:border-white/15 dark:bg-navy-800/60 dark:text-white lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="glass-card mx-4 mb-3 rounded-2xl p-4 lg:hidden">
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-aqua/10 hover:text-aqua dark:text-slate-100"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-gold hover:bg-gold/10"
              >
                <ShieldCheck className="h-4 w-4" />
                {t.nav.admin}
              </Link>
              <button
                type="button"
                onClick={() => handleNavClick('booking')}
                className="mt-2 rounded-xl bg-gradient-to-r from-aqua to-electric px-4 py-3 text-center text-sm font-bold text-navy-950"
              >
                {t.nav.book}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
