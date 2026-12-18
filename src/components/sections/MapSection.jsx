import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';

function createToothPinIcon(isFocused = false) {
  const glowColor = isFocused ? '#F5C26B' : '#14E0C3';
  const size = isFocused ? 44 : 36;
  return L.divIcon({
    className: 'custom-tooth-pin',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
    html: `
      <div class="tooth-pin-badge" style="width:${size}px;height:${size}px;border-radius:9999px;background:#0A1128;border:2px solid ${glowColor};display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px ${glowColor};">
        <svg width="${Math.round(size * 0.56)}" height="${Math.round(size * 0.56)}" viewBox="0 0 64 64" fill="none">
          <path d="M23 14C17.5 14 14 18.8 14 25C14 31.8 17.6 38.2 19.6 46.8C20.3 49.8 22.8 51 24.8 49.8C27 48.5 28.4 41.2 32 41.2C35.6 41.2 37 48.5 39.2 49.8C41.2 51 43.7 49.8 44.4 46.8C46.4 38.2 50 31.8 50 25C50 18.8 46.5 14 41 14C37.2 14 34.8 16.2 32 16.2C29.2 16.2 26.8 14 23 14Z" fill="${glowColor}" />
        </svg>
      </div>
    `,
  });
}

export default function MapSection() {
  const { t, clinics, focusedClinicId, setFocusedClinicId } = useApp();
  const { startBookingFlow } = useBooking();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [13.936, 75.566],
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // Render clinic markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    clinics.forEach((clinic) => {
      const marker = L.marker([clinic.lat, clinic.lng], {
        icon: createToothPinIcon(clinic.id === focusedClinicId),
      }).addTo(map);

      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${clinic.lat},${clinic.lng}`;
      const popupHtml = `
        <div style="min-width:220px;font-family:'Plus Jakarta Sans',sans-serif;">
          <div style="font-size:11px;font-weight:700;color:#14E0C3;text-transform:uppercase;letter-spacing:0.06em;">${clinic.area}</div>
          <div style="font-size:14px;font-weight:700;margin-top:2px;">${clinic.clinicName}</div>
          <div style="font-size:12px;opacity:0.8;margin-top:3px;">★ ${clinic.rating.toFixed(1)} • ${clinic.timings}</div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;padding:6px 8px;border-radius:8px;border:1px solid rgba(59,130,246,0.5);color:#3B82F6;font-size:12px;font-weight:600;text-decoration:none;">
              ${t.map.directions}
            </a>
            <button data-book-clinic="${clinic.id}" style="flex:1;padding:6px 8px;border-radius:8px;border:none;background:linear-gradient(90deg,#14E0C3,#3B82F6);color:#0A1128;font-size:12px;font-weight:700;cursor:pointer;">
              ${t.map.bookHere}
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        setFocusedClinicId(clinic.id);
      });
      marker.on('popupopen', (e) => {
        const popupEl = e.popup.getElement();
        const bookBtn = popupEl?.querySelector(`[data-book-clinic="${clinic.id}"]`);
        if (bookBtn) {
          bookBtn.onclick = () => {
            startBookingFlow({
              clinicId: clinic.id,
              doctorName: clinic.headDoctor.name,
            });
          };
        }
      });

      markersRef.current[clinic.id] = marker;
    });
  }, [clinics, focusedClinicId, setFocusedClinicId, startBookingFlow, t.map.bookHere, t.map.directions]);

  // Focus & fly to selected clinic
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !focusedClinicId) return;
    const clinic = clinics.find((c) => c.id === focusedClinicId);
    const marker = markersRef.current[focusedClinicId];
    if (clinic && marker) {
      map.flyTo([clinic.lat, clinic.lng], 15, { duration: 0.9 });
      setTimeout(() => {
        marker.openPopup();
      }, 450);
    }
  }, [focusedClinicId, clinics]);

  return (
    <section id="map" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/30 bg-aqua/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-aqua">
            <MapPin className="h-3.5 w-3.5" />
            {t.map.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.map.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {t.map.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Map Canvas */}
          <div className="glass-card overflow-hidden rounded-3xl p-2 lg:col-span-8">
            <div
              ref={mapContainerRef}
              aria-label="Interactive OpenStreetMap of dental clinics in Shimoga"
              className="h-[440px] w-full rounded-2xl sm:h-[520px]"
            />
          </div>

          {/* Quick Focus Sidebar */}
          <div className="glass-card flex h-[460px] flex-col rounded-3xl p-4 sm:h-[536px] lg:col-span-4">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Shimoga Clinics ({clinics.length})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Select a clinic to focus its pin on the map
            </p>
            <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {clinics.map((c) => {
                const active = c.id === focusedClinicId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFocusedClinicId(c.id)}
                    className={`w-full rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-aqua bg-aqua/15 shadow-glow-aqua'
                        : 'border-slate-200/70 bg-white/50 hover:border-aqua/50 dark:border-white/10 dark:bg-navy-900/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-aqua">{c.area}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-gold">
                        <Star className="h-3 w-3 fill-gold" />
                        {c.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                      {c.clinicName}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Navigation className="h-3 w-3 text-electric" />
                      {c.headDoctor.name} • {c.timings}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
