import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Eye,
  Heart,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';
import { SERVICES_LIST } from '../../data/translations';
import { getUniqueAreas, isClinicOpenNow } from '../../services/clinicService';
import SkeletonCard from '../common/SkeletonCard';
import TiltCard from '../common/TiltCard';

export default function DirectorySection() {
  const {
    t,
    clinics,
    clinicsLoading,
    favorites,
    toggleFavorite,
    focusClinicOnMap,
    setSelectedClinicModal,
    directoryFilterPreset,
    setDirectoryFilterPreset,
  } = useApp();
  const { startBookingFlow } = useBooking();

  const [area, setArea] = useState('All');
  const [service, setService] = useState('All');
  const [minRating, setMinRating] = useState('0');
  const [openOnly, setOpenOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [searchText, setSearchText] = useState('');

  // Sync preset triggered from Hero search or Services cards
  useEffect(() => {
    if (directoryFilterPreset) {
      if (directoryFilterPreset.area) setArea(directoryFilterPreset.area);
      if (directoryFilterPreset.service) setService(directoryFilterPreset.service);
      if (typeof directoryFilterPreset.searchQuery === 'string') {
        setSearchText(directoryFilterPreset.searchQuery);
      }
    }
  }, [directoryFilterPreset]);

  const areas = useMemo(() => getUniqueAreas(clinics), [clinics]);

  const filteredClinics = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const minR = parseFloat(minRating) || 0;

    return clinics
      .filter((c) => {
        if (area !== 'All' && c.area !== area) return false;
        if (service !== 'All' && !c.services.includes(service)) return false;
        if (c.rating < minR) return false;
        if (openOnly && !isClinicOpenNow(c.timings)) return false;
        if (favoritesOnly && !favorites.includes(c.id)) return false;
        if (q) {
          const hay = `${c.clinicName} ${c.area} ${c.address} ${c.headDoctor.name} ${c.services.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'experience') return b.headDoctor.experienceYears - a.headDoctor.experienceYears;
        return a.clinicName.localeCompare(b.clinicName);
      });
  }, [clinics, area, service, minRating, openOnly, favoritesOnly, sortBy, searchText, favorites]);

  const resetAll = () => {
    setArea('All');
    setService('All');
    setMinRating('0');
    setOpenOnly(false);
    setFavoritesOnly(false);
    setSortBy('rating');
    setSearchText('');
    setDirectoryFilterPreset({ area: 'All', service: 'All', searchQuery: '' });
  };

  return (
    <section id="directory" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-electric">
              {t.directory.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              {t.directory.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              {t.directory.subtitle}
            </p>
          </div>
          <div className="text-xs font-semibold text-aqua">
            Showing {filteredClinics.length} of {clinics.length} clinics
          </div>
        </div>

        {/* Filter Bar */}
        <div className="glass-card mt-8 rounded-3xl p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {/* Search input */}
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Filter by name, doctor, street..."
                aria-label="Filter clinics by keyword"
                className="w-full rounded-xl border border-slate-300/70 bg-white/70 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/10 dark:bg-navy-900/70 dark:text-white"
              />
            </div>

            {/* Area */}
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              aria-label="Filter by Shimoga area"
              className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/10 dark:bg-navy-900/70 dark:text-white"
            >
              <option value="All">{t.directory.areaFilter}</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            {/* Service */}
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              aria-label="Filter by dental service"
              className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/10 dark:bg-navy-900/70 dark:text-white"
            >
              <option value="All">{t.directory.serviceFilter}</option>
              {SERVICES_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}
                </option>
              ))}
            </select>

            {/* Rating */}
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              aria-label="Filter by minimum rating"
              className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/10 dark:bg-navy-900/70 dark:text-white"
            >
              <option value="0">{t.directory.ratingFilter}</option>
              <option value="4.5">4.5★ & above</option>
              <option value="4.8">4.8★ & above</option>
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort clinics"
              className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/10 dark:bg-navy-900/70 dark:text-white"
            >
              <option value="rating">{t.directory.sortRating}</option>
              <option value="experience">{t.directory.sortExp}</option>
              <option value="name">{t.directory.sortName}</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOpenOnly((v) => !v)}
              aria-pressed={openOnly}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                openOnly
                  ? 'border-aqua bg-aqua/20 text-aqua'
                  : 'border-slate-300/70 bg-white/40 text-slate-700 dark:border-white/15 dark:bg-navy-900/40 dark:text-slate-300'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {t.directory.openNow}
            </button>

            <button
              type="button"
              onClick={() => setFavoritesOnly((v) => !v)}
              aria-pressed={favoritesOnly}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                favoritesOnly
                  ? 'border-rose-400 bg-rose-500/20 text-rose-400'
                  : 'border-slate-300/70 bg-white/40 text-slate-700 dark:border-white/15 dark:bg-navy-900/40 dark:text-slate-300'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${favoritesOnly ? 'fill-rose-400' : ''}`} />
              {t.directory.favoritesOnly} ({favorites.length})
            </button>

            {(area !== 'All' || service !== 'All' || minRating !== '0' || openOnly || favoritesOnly || searchText) && (
              <button
                type="button"
                onClick={resetAll}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-gold hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.directory.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Clinics Grid */}
        {clinicsLoading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : filteredClinics.length === 0 ? (
          <div className="glass-card mt-10 rounded-3xl p-10 text-center">
            <p className="text-base font-medium text-slate-700 dark:text-slate-200">
              {t.directory.noResults}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-4 rounded-xl bg-aqua px-5 py-2.5 text-sm font-bold text-navy-950"
            >
              {t.directory.resetFilters}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredClinics.map((clinic) => {
              const isOpen = isClinicOpenNow(clinic.timings);
              const isFav = favorites.includes(clinic.id);
              return (
                <TiltCard
                  key={clinic.id}
                  className="glass-card flex flex-col rounded-3xl p-5 transition hover:border-aqua/50"
                >
                  <div className="relative z-20 flex h-full flex-col">
                    {/* Clinic Photo */}
                    <div className="relative overflow-hidden rounded-2xl">
                      <img
                        src={clinic.photos[0]}
                        alt={clinic.clinicName}
                        loading="lazy"
                        className="h-44 w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur ${
                            isOpen
                              ? 'bg-emerald-500/85 text-white'
                              : 'bg-slate-900/80 text-slate-200'
                          }`}
                        >
                          {isOpen ? t.directory.openStatus : t.directory.closedStatus}
                        </span>
                        <span className="rounded-full bg-navy-950/80 px-2.5 py-1 text-[11px] font-semibold text-aqua backdrop-blur">
                          {clinic.area}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(clinic.id, clinic.clinicName)}
                        aria-label={isFav ? `Remove ${clinic.clinicName} from favorites` : `Save ${clinic.clinicName} to favorites`}
                        className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/70 text-white backdrop-blur transition hover:scale-110"
                      >
                        <Heart
                          className={`h-4 w-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-white'}`}
                        />
                      </button>

                      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full bg-navy-950/85 px-2.5 py-1 text-xs font-bold text-gold backdrop-blur">
                        <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                        <span>{clinic.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    {/* Clinic Info */}
                    <div className="mt-4 flex-1">
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {clinic.clinicName}
                      </h3>
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqua" />
                        <span>{clinic.address}</span>
                      </p>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-electric" />
                        <span>{clinic.timings}</span>
                      </p>

                      {/* Services chips */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {clinic.services.slice(0, 4).map((srv) => (
                          <span
                            key={srv}
                            className="rounded-lg border border-aqua/20 bg-aqua/10 px-2 py-0.5 text-[11px] font-medium text-aqua-600 dark:text-aqua"
                          >
                            {srv}
                          </span>
                        ))}
                        {clinic.services.length > 4 && (
                          <span className="rounded-lg bg-slate-200/70 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-navy-700/70 dark:text-slate-300">
                            +{clinic.services.length - 4}
                          </span>
                        )}
                      </div>

                      {/* Head Doctor Mini Card */}
                      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/50 p-2.5 dark:border-white/10 dark:bg-navy-900/50">
                        <img
                          src={clinic.headDoctor.photo}
                          alt={clinic.headDoctor.name}
                          loading="lazy"
                          className="h-11 w-11 rounded-full border border-aqua/40 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {clinic.headDoctor.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                            {clinic.headDoctor.qualification}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-gold/15 px-2 py-1 text-[11px] font-bold text-gold-600 dark:text-gold">
                          {clinic.headDoctor.experienceYears} {t.directory.expYears}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <a
                        href={`tel:${clinic.phone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300/70 bg-white/60 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-aqua hover:text-aqua dark:border-white/15 dark:bg-navy-900/60 dark:text-slate-100"
                      >
                        <Phone className="h-3.5 w-3.5 text-aqua" />
                        {t.directory.callNow}
                      </a>
                      <button
                        type="button"
                        onClick={() => focusClinicOnMap(clinic.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300/70 bg-white/60 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-electric hover:text-electric dark:border-white/15 dark:bg-navy-900/60 dark:text-slate-100"
                      >
                        <Navigation className="h-3.5 w-3.5 text-electric" />
                        {t.directory.focusMap}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedClinicModal(clinic)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-aqua/30 bg-aqua/10 px-3 py-2 text-xs font-semibold text-aqua-600 transition hover:bg-aqua/20 dark:text-aqua"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t.directory.viewDetails}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          startBookingFlow({
                            clinicId: clinic.id,
                            doctorName: clinic.headDoctor.name,
                          })
                        }
                        className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-aqua to-electric px-3 py-2 text-xs font-bold text-navy-950 shadow-sm transition hover:brightness-110"
                      >
                        {t.directory.bookNow}
                      </button>
                    </div>

                    <div className="mt-2 text-right">
                      <Link
                        to={`/clinic/${clinic.id}`}
                        className="text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-aqua hover:underline dark:text-slate-400"
                      >
                        Open full clinic page →
                      </Link>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
