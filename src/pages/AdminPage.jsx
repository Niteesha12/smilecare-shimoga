import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Edit3,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICES_LIST } from '../data/translations';
import { deleteClinic, resetClinicsToSample, saveClinic } from '../services/clinicService';
import { cancelBooking, getAllBookings } from '../services/bookingService';

const DEMO_PASSCODE = 'shimoga2026';

const EMPTY_FORM = {
  id: '',
  clinicName: '',
  area: 'Vidyanagar',
  address: '',
  lat: '13.9360',
  lng: '75.5680',
  phone: '+91 8182 240000',
  timings: '09:00 AM - 08:30 PM',
  rating: '4.8',
  services: ['Root Canal', 'Scaling'],
  doctorName: '',
  qualification: 'MDS',
  specialization: 'General & Cosmetic Dentistry',
  experienceYears: '10',
  languages: 'Kannada, English',
};

export default function AdminPage() {
  const { clinics, refreshClinics, addToast } = useApp();
  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [tab, setTab] = useState('clinics'); // 'clinics' | 'bookings'
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const loadBookings = async () => {
    const all = await getAllBookings();
    setBookings(all);
  };

  useEffect(() => {
    if (unlocked) {
      loadBookings();
    }
  }, [unlocked]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (passInput.trim() === DEMO_PASSCODE) {
      setUnlocked(true);
      addToast('Admin console unlocked.', 'success');
    } else {
      addToast('Invalid passcode. Use demo passcode: shimoga2026', 'error');
    }
  };

  const handleToggleService = (srv) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.includes(srv)
        ? prev.services.filter((s) => s !== srv)
        : [...prev.services, srv],
    }));
  };

  const handleEditClinic = (clinic) => {
    setEditingId(clinic.id);
    setForm({
      id: clinic.id,
      clinicName: clinic.clinicName,
      area: clinic.area,
      address: clinic.address,
      lat: String(clinic.lat),
      lng: String(clinic.lng),
      phone: clinic.phone,
      timings: clinic.timings,
      rating: String(clinic.rating),
      services: clinic.services,
      doctorName: clinic.headDoctor.name,
      qualification: clinic.headDoctor.qualification,
      specialization: clinic.headDoctor.specialization,
      experienceYears: String(clinic.headDoctor.experienceYears),
      languages: clinic.headDoctor.languages.join(', '),
    });
  };

  const handleSaveClinic = async (e) => {
    e.preventDefault();
    if (!form.clinicName.trim() || !form.doctorName.trim()) {
      addToast('Clinic Name and Head Doctor Name are required.', 'error');
      return;
    }

    const id = editingId || `sc-custom-${Date.now().toString(36)}`;
    const existing = clinics.find((c) => c.id === id);

    const payload = {
      id,
      clinicName: form.clinicName.trim(),
      area: form.area.trim(),
      address: form.address.trim() || `${form.area}, Shivamogga`,
      lat: parseFloat(form.lat) || 13.936,
      lng: parseFloat(form.lng) || 75.568,
      phone: form.phone.trim(),
      timings: form.timings.trim(),
      rating: Math.min(5, Math.max(1, parseFloat(form.rating) || 4.7)),
      services: form.services.length > 0 ? form.services : ['Scaling'],
      photos: existing?.photos || ['/images/clinics/clinic-1.svg', '/images/clinics/clinic-2.svg'],
      headDoctor: {
        name: form.doctorName.trim(),
        qualification: form.qualification.trim(),
        specialization: form.specialization.trim(),
        experienceYears: parseInt(form.experienceYears, 10) || 5,
        photo: existing?.headDoctor?.photo || '/images/doctors/doc-1.svg',
        languages: form.languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
    };

    await saveClinic(payload);
    await refreshClinics();
    setForm(EMPTY_FORM);
    setEditingId(null);
    addToast(editingId ? 'Clinic updated.' : 'New clinic added!', 'success');
  };

  const handleDelete = async (id, name) => {
    await deleteClinic(id);
    await refreshClinics();
    addToast(`Deleted ${name}`, 'info');
  };

  const handleResetSample = async () => {
    await resetClinicsToSample();
    await refreshClinics();
    setForm(EMPTY_FORM);
    setEditingId(null);
    addToast('Restored default 12 sample Shimoga clinics.', 'success');
  };

  const handleAdminCancelBooking = async (bookingId) => {
    await cancelBooking(bookingId);
    await loadBookings();
    addToast(`Booking ${bookingId} cancelled.`, 'info');
  };

  return (
    <div className="gradient-mesh min-h-screen px-4 pt-24 pb-20 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-aqua hover:underline">
            <ArrowLeft className="h-4 w-4" />
            Back to SmileCare Shimoga
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-bold text-gold">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </span>
        </div>

        {!unlocked ? (
          <form
            onSubmit={handleLogin}
            className="glass-card mx-auto mt-16 max-w-md rounded-3xl p-8 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-aqua/15 text-aqua">
              <Lock className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Admin Console Login
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Demo passcode: <code className="font-bold text-aqua">{DEMO_PASSCODE}</code>
            </p>
            <input
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Enter admin passcode"
              aria-label="Admin passcode"
              className="mt-5 w-full rounded-xl border border-slate-300/70 bg-white/70 px-4 py-3 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
            />
            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-aqua to-electric py-3 text-sm font-bold text-navy-950"
            >
              Unlock Console
            </button>
          </form>
        ) : (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab('clinics')}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    tab === 'clinics'
                      ? 'bg-aqua text-navy-950'
                      : 'glass-card text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Clinics ({clinics.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('bookings');
                    loadBookings();
                  }}
                  className={`rounded-xl px-4 py-2 text-xs font-bold ${
                    tab === 'bookings'
                      ? 'bg-aqua text-navy-950'
                      : 'glass-card text-slate-700 dark:text-slate-200'
                  }`}
                >
                  All Bookings ({bookings.length})
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetSample}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2 text-xs font-semibold text-gold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Sample Clinics
              </button>
            </div>

            {tab === 'clinics' ? (
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Add / Edit Clinic Form */}
                <form onSubmit={handleSaveClinic} className="glass-card space-y-3 rounded-3xl p-5 lg:col-span-5">
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {editingId ? 'Edit Clinic' : 'Add New Clinic'}
                  </h2>

                  <input
                    type="text"
                    placeholder="Clinic Name *"
                    value={form.clinicName}
                    onChange={(e) => setForm({ ...form, clinicName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Area (e.g. Vidyanagar)"
                      value={form.area}
                      onChange={(e) => setForm({ ...form, area: e.target.value })}
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Rating (e.g. 4.8)"
                      value={form.rating}
                      onChange={(e) => setForm({ ...form, rating: e.target.value })}
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Phone"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Timings"
                      value={form.timings}
                      onChange={(e) => setForm({ ...form, timings: e.target.value })}
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Head Doctor Name *"
                      value={form.doctorName}
                      onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                    <input
                      type="number"
                      placeholder="Exp (yrs)"
                      value={form.experienceYears}
                      onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                  </div>

                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Services
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SERVICES_LIST.map((s) => {
                        const active = form.services.includes(s.id);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleToggleService(s.id)}
                            className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                              active
                                ? 'bg-aqua text-navy-950'
                                : 'bg-slate-200/70 text-slate-600 dark:bg-navy-900/70 dark:text-slate-300'
                            }`}
                          >
                            {s.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-aqua to-electric py-2.5 text-xs font-bold text-navy-950"
                    >
                      <Plus className="h-4 w-4" />
                      {editingId ? 'Save Changes' : 'Add Clinic'}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setForm(EMPTY_FORM);
                        }}
                        className="rounded-xl border border-slate-300/70 px-4 py-2 text-xs font-semibold dark:border-white/15 dark:text-white"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                {/* Clinics Table/List */}
                <div className="space-y-3 lg:col-span-7">
                  {clinics.map((c) => (
                    <div key={c.id} className="glass-card flex items-center justify-between gap-3 rounded-2xl p-4">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-aqua">
                          {c.area} • ★ {c.rating.toFixed(1)}
                        </p>
                        <p className="truncate font-display text-base font-bold text-slate-900 dark:text-white">
                          {c.clinicName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {c.headDoctor.name} • {c.phone}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditClinic(c)}
                          aria-label={`Edit ${c.clinicName}`}
                          className="rounded-xl border border-aqua/40 p-2 text-aqua hover:bg-aqua/15"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id, c.clinicName)}
                          aria-label={`Delete ${c.clinicName}`}
                          className="rounded-xl border border-rose-400/40 p-2 text-rose-400 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {bookings.length === 0 ? (
                  <div className="glass-card col-span-full rounded-3xl p-8 text-center text-sm text-slate-400">
                    No bookings recorded yet.
                  </div>
                ) : (
                  bookings.map((b) => (
                    <div key={b.id} className="glass-card rounded-2xl p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-sora text-xs font-bold text-gold">{b.id}</span>
                        <span className="text-xs font-bold uppercase text-aqua">{b.status}</span>
                      </div>
                      <p className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                        {b.clinicName}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {b.patientName} (+91 {b.phone}) • {b.service}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-aqua" />
                        {b.date} at {b.slot}
                      </p>
                      {b.status !== 'cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleAdminCancelBooking(b.id)}
                          className="mt-3 rounded-xl border border-rose-400/40 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/15"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
