import React from 'react';
import { Award, Building2, ShieldCheck, Smile, Star, Stethoscope } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';
import TiltCard from '../common/TiltCard';

function StatBox({ icon: Icon, target, suffix = '', decimals = 0, label, accent }) {
  const { ref, value } = useAnimatedCounter(target, 1400, decimals);

  return (
    <TiltCard className="glass-card rounded-3xl p-6 sm:p-7">
      <div ref={ref} className="relative z-20">
        <div
          className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${accent}`}
        >
          <Icon className="h-6 w-6" />
        </div>
        <div className="font-sora text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {value}
          <span className="text-aqua">{suffix}</span>
        </div>
        <p className="mt-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
      </div>
    </TiltCard>
  );
}

export default function StatsSection() {
  const { t, clinics } = useApp();

  const avgRating =
    clinics.length > 0
      ? Number((clinics.reduce((acc, c) => acc + c.rating, 0) / clinics.length).toFixed(1))
      : 4.8;

  return (
    <section id="stats" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold-600 dark:text-gold">
            <Award className="h-3.5 w-3.5" />
            {t.stats.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.stats.title}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatBox
            icon={Building2}
            target={clinics.length || 12}
            suffix="+"
            label={t.stats.clinicsLabel}
            accent="bg-aqua/15 text-aqua"
          />
          <StatBox
            icon={Stethoscope}
            target={28}
            suffix="+"
            label={t.stats.doctorsLabel}
            accent="bg-electric/15 text-electric"
          />
          <StatBox
            icon={Smile}
            target={14500}
            suffix="+"
            label={t.stats.patientsLabel}
            accent="bg-gold/15 text-gold"
          />
          <StatBox
            icon={Star}
            target={avgRating}
            decimals={1}
            suffix="★"
            label={t.stats.ratingLabel}
            accent="bg-aqua/15 text-gold"
          />
        </div>

        {/* Trust Badges */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {t.stats.badges.map((badge) => (
            <div
              key={badge}
              className="glass-card flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-center text-xs font-semibold text-slate-700 dark:text-slate-200 sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-aqua" />
              <span>{badge}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
