import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Clock,
  Globe2,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBooking } from '../context/BookingContext';
import { isClinicOpenNow } from '../services/clinicService';
import Footer from '../components/sections/Footer';

export default function ClinicDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { clinics, favorites, toggleFavorite } = useApp();
  const { startBookingFlow } = useBooking();
  const [photoIdx, setPhotoIdx] = useState(0);
  const mapRef = useRef(null);
  const mapInst = useRef(null);

  const clinic = clinics.find((c) => c.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!clinic || !mapRef.current) return;
    if (mapInst.current) {
      mapInst.current.remove();
      mapInst.current = null;
    }
    const map = L.map(mapRef.current, {
      center: [clinic.lat, clinic.lng],
      zoom: 15,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    L.circleMarker([clinic.lat, clinic.lng], {
      radius: 10,
      color: '#14E0C3',
      fillColor: '#14E0C3',
      fillOpacity: 0.9,
    })
      .addTo(map)
      .bindPopup(clinic.clinicName)
      .openPopup();
    mapInst.current = map;

    return () => {
      map.remove();
      mapInst.current = null;
    };
  }, [clinic]);

  if (!clinic) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 pt-24 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
          Clinic Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The requested dental clinic could not be found in Shimoga.
        </p>
        <Link
          to="/"
          className="mt-5 rounded-xl bg-gradient-to-r from-aqua to-electric px-5 py-2.5 text-sm font-bold text-navy-950"
        >
          Back to Directory
        </Link>
      </div>
    );
  }

  const isOpen = isClinicOpenNow(clinic.timings);
  const isFav = favorites.includes(clinic.id);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}`;

  const handleBook = (service = '') => {
    navigate('/');
    setTimeout(() => {
      startBookingFlow({
        clinicId: clinic.id,
        doctorName: clinic.headDoctor.name,
        service,
      });
    }, 160);
  };

  return (
    <div className="gradient-mesh min-h-screen pt-24">
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-aqua hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to SmileCare Shimoga
        </Link>

        <div className="glass-card mt-5 rounded-3xl p-5 sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Gallery */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={clinic.photos[photoIdx] || clinic.photos[0]}
                  alt={clinic.clinicName}
                  className="h-72 w-full object-cover sm:h-96"
                />
              </div>
              <div className="mt-3 flex gap-3">
                {clinic.photos.map((p, idx) => (
                  <button
                    key={`${p}-${idx}`}
                    type="button"
                    onClick={() => setPhotoIdx(idx)}
                    className={`overflow-hidden rounded-xl border-2 transition ${
                      photoIdx === idx ? 'border-aqua' : 'border-transparent opacity-60'
                    }`}
                  >
                    <img src={p} alt="" className="h-16 w-24 object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-aqua/15 px-3 py-1 text-xs font-bold text-aqua">
                    {clinic.area}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      isOpen ? 'bg-emerald-500/20 text-emerald-500' : 'bg-slate-500/20 text-slate-400'
                    }`}
                  >
                    {isOpen ? 'Open Now' : 'Closed Now'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold-600 dark:text-gold">
                    <Star className="h-3.5 w-3.5 fill-gold" />
                    {clinic.rating.toFixed(1)}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
                  {clinic.clinicName}
                </h1>

                <div className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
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
                    className="flex items-center gap-2 font-bold text-aqua hover:underline"
                  >
                    <Phone className="h-4 w-4 shrink-0" />
                    <span>{clinic.phone}</span>
                  </a>
                </div>

                <div className="mt-6">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Services Offered (Click to Book)
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {clinic.services.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleBook(s)}
                        className="rounded-xl border border-aqua/30 bg-aqua/10 px-3 py-1.5 text-xs font-semibold text-aqua hover:bg-aqua/20"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleBook()}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-aqua to-electric px-5 py-3 text-sm font-bold text-navy-950"
                >
                  <CalendarCheck className="h-4 w-4" />
                  Book Appointment
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorite(clinic.id, clinic.clinicName)}
                  aria-label="Toggle favorite clinic"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300/70 px-4 py-3 text-slate-700 dark:border-white/15 dark:text-white"
                >
                  <Heart className={`h-5 w-5 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Head Doctor + Mini Map */}
          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200/70 pt-8 dark:border-white/10 lg:grid-cols-12">
            <div className="flex flex-col justify-center rounded-2xl border border-slate-200/80 bg-white/50 p-5 dark:border-white/10 dark:bg-navy-900/50 lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-gold">Head Doctor</span>
              <div className="mt-3 flex items-center gap-4">
                <img
                  src={clinic.headDoctor.photo}
                  alt={clinic.headDoctor.name}
                  className="h-20 w-20 rounded-2xl border border-aqua/40 object-cover"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {clinic.headDoctor.name}
                  </h2>
                  <p className="text-xs font-semibold text-aqua">{clinic.headDoctor.specialization}</p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {clinic.headDoctor.qualification}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-gold">
                      <Award className="h-3.5 w-3.5" />
                      {clinic.headDoctor.experienceYears} years experience
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <Globe2 className="h-3.5 w-3.5" />
                      {clinic.headDoctor.languages.join(', ')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-aqua">
                  Location Map
                </span>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-electric hover:underline"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Google Maps Directions
                </a>
              </div>
              <div ref={mapRef} className="h-52 w-full overflow-hidden rounded-2xl border border-aqua/30" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
