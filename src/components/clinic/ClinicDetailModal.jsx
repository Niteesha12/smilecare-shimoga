import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Award, CalendarCheck, Clock, Globe2, MapPin, Navigation, Phone, Star, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';

export default function ClinicDetailModal() {
  const { selectedClinicModal: clinic, setSelectedClinicModal } = useApp();
  const { startBookingFlow } = useBooking();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const miniMapRef = useRef(null);
  const mapObjRef = useRef(null);

  useEffect(() => {
    setActivePhotoIdx(0);
  }, [clinic?.id]);

  useEffect(() => {
    if (!clinic || !miniMapRef.current) return;
    if (mapObjRef.current) {
      mapObjRef.current.remove();
      mapObjRef.current = null;
    }

    const map = L.map(miniMapRef.current, {
      center: [clinic.lat, clinic.lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    L.circleMarker([clinic.lat, clinic.lng], {
      radius: 9,
      color: '#14E0C3',
      fillColor: '#14E0C3',
      fillOpacity: 0.85,
    }).addTo(map);

    mapObjRef.current = map;
    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapObjRef.current = null;
    };
  }, [clinic]);

  if (!clinic) return null;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}`;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-navy-950/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={clinic.clinicName}
    >
      <div className="glass-card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 sm:p-7">
        <button
          type="button"
          onClick={() => setSelectedClinicModal(null)}
          aria-label="Close clinic details"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/80 text-white hover:text-aqua"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Photo Gallery */}
        <div className="overflow-hidden rounded-2xl">
          <img
            src={clinic.photos[activePhotoIdx] || clinic.photos[0]}
            alt={clinic.clinicName}
            className="h-56 w-full object-cover sm:h-64"
          />
        </div>
        <div className="mt-2.5 flex gap-2">
          {clinic.photos.map((photo, idx) => (
            <button
              key={`${photo}-${idx}`}
              type="button"
              onClick={() => setActivePhotoIdx(idx)}
              className={`overflow-hidden rounded-xl border-2 transition ${
                idx === activePhotoIdx ? 'border-aqua' : 'border-transparent opacity-65'
              }`}
            >
              <img src={photo} alt="" className="h-12 w-20 object-cover" />
            </button>
          ))}
        </div>

        {/* Title & Rating */}
        <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-aqua/15 px-3 py-1 text-xs font-bold text-aqua">
              {clinic.area} • Sample Entry
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {clinic.clinicName}
            </h2>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-gold/15 px-3.5 py-1.5 text-sm font-bold text-gold-600 dark:text-gold">
            <Star className="h-4 w-4 fill-gold" />
            <span>{clinic.rating.toFixed(1)}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />
              <span>{clinic.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-electric" />
              <span>{clinic.timings}</span>
            </p>
            <a
              href={`tel:${clinic.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2 font-semibold text-aqua hover:underline"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>{clinic.phone}</span>
            </a>

            {/* Services */}
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Available Treatments
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {clinic.services.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSelectedClinicModal(null);
                      startBookingFlow({
                        clinicId: clinic.id,
                        doctorName: clinic.headDoctor.name,
                        service: s,
                        targetStep: 4,
                      });
                    }}
                    className="rounded-lg border border-aqua/30 bg-aqua/10 px-2.5 py-1 text-xs font-semibold text-aqua hover:bg-aqua/20"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mini Map */}
          <div className="overflow-hidden rounded-2xl border border-aqua/25">
            <div ref={miniMapRef} className="h-44 w-full" />
          </div>
        </div>

        {/* Head Doctor */}
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/50 p-4 dark:border-white/10 dark:bg-navy-900/50 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <img
              src={clinic.headDoctor.photo}
              alt={clinic.headDoctor.name}
              className="h-14 w-14 rounded-full border border-aqua/40 object-cover"
            />
            <div>
              <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {clinic.headDoctor.name}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {clinic.headDoctor.qualification} • {clinic.headDoctor.specialization}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gold">
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" />
                  {clinic.headDoctor.experienceYears} yrs experience
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Globe2 className="h-3.5 w-3.5" />
                  {clinic.headDoctor.languages.join(', ')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-electric/40 px-4 py-2.5 text-xs font-semibold text-electric hover:bg-electric/10"
            >
              <Navigation className="h-4 w-4" />
              Directions
            </a>
            <button
              type="button"
              onClick={() => {
                setSelectedClinicModal(null);
                startBookingFlow({
                  clinicId: clinic.id,
                  doctorName: clinic.headDoctor.name,
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-aqua to-electric px-5 py-2.5 text-xs font-bold text-navy-950"
            >
              <CalendarCheck className="h-4 w-4" />
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
