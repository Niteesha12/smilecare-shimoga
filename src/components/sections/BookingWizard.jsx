import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  Printer,
  Share2,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';
import { SERVICES_LIST } from '../../data/translations';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createBooking, getBookedSlots, TIME_SLOTS } from '../../services/bookingService';
import MagneticButton from '../common/MagneticButton';

export default function BookingWizard() {
  const { t, clinics, addToast } = useApp();
  const {
    step,
    setStep,
    selectedClinicId,
    setSelectedClinicId,
    selectedDoctorName,
    setSelectedDoctorName,
    selectedService,
    setSelectedService,
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    confirmedBooking,
    setConfirmedBooking,
    resetWizard,
    bookingRefreshTick,
    notifyBookingsChanged,
  } = useBooking();

  const reducedMotion = useReducedMotion();
  const [clinicQuery, setClinicQuery] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [patient, setPatient] = useState({
    name: '',
    phone: '',
    age: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const selectedClinic = useMemo(
    () => clinics.find((c) => c.id === selectedClinicId) || null,
    [clinics, selectedClinicId]
  );

  // Available doctors for selected clinic (Head Doctor + Associate Dental Surgeon)
  const clinicDoctors = useMemo(() => {
    if (!selectedClinic) return [];
    return [
      {
        ...selectedClinic.headDoctor,
        role: 'Head Doctor',
      },
      {
        name: `Dr. Kavitha Rao (Associate)`,
        qualification: 'BDS, Aesthetic & Preventive Dentistry',
        specialization: 'General & Preventive Care',
        experienceYears: 6,
        photo: selectedClinic.headDoctor.photo,
        languages: ['Kannada', 'English'],
        role: 'Associate Dentist',
      },
    ];
  }, [selectedClinic]);

  // Fetch booked slots whenever clinic, date, or bookings change
  useEffect(() => {
    let active = true;
    if (!selectedClinicId || !selectedDate) {
      setBookedSlots([]);
      return;
    }
    getBookedSlots(selectedClinicId, selectedDate).then((slots) => {
      if (active) setBookedSlots(slots);
    });
    return () => {
      active = false;
    };
  }, [selectedClinicId, selectedDate, bookingRefreshTick]);

  // Quick 7-day calendar strip
  const upcomingDays = useMemo(() => {
    const arr = [];
    const base = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      arr.push({
        iso: d.toISOString().split('T')[0],
        weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        dayNum: d.getDate(),
        month: d.toLocaleDateString('en-IN', { month: 'short' }),
      });
    }
    return arr;
  }, []);

  const filteredClinics = useMemo(() => {
    const q = clinicQuery.trim().toLowerCase();
    if (!q) return clinics;
    return clinics.filter(
      (c) =>
        c.clinicName.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.headDoctor.name.toLowerCase().includes(q)
    );
  }, [clinics, clinicQuery]);

  const validatePatient = () => {
    const nextErr = {};
    if (patient.name.trim().length < 2) nextErr.name = t.booking.patientForm.nameErr;
    const cleanPhone = patient.phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) nextErr.phone = t.booking.patientForm.phoneErr;
    const ageNum = parseInt(patient.age, 10);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 110) nextErr.age = t.booking.patientForm.ageErr;
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!validatePatient()) return;
    if (!selectedClinic || !selectedDoctorName || !selectedService || !selectedDate || !selectedSlot) {
      addToast('Please complete all booking steps before confirming.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        clinicId: selectedClinic.id,
        clinicName: selectedClinic.clinicName,
        clinicArea: selectedClinic.area,
        clinicAddress: selectedClinic.address,
        clinicPhone: selectedClinic.phone,
        doctorName: selectedDoctorName,
        service: selectedService,
        date: selectedDate,
        slot: selectedSlot,
        patientName: patient.name.trim(),
        phone: patient.phone.replace(/\D/g, '').slice(-10),
        age: parseInt(patient.age, 10),
        notes: patient.notes.trim(),
      });

      setConfirmedBooking(booking);
      notifyBookingsChanged();
      setStep(6);
      addToast(`Appointment ${booking.id} confirmed!`, 'success');

      if (!reducedMotion) {
        confetti({
          particleCount: 85,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#14E0C3', '#3B82F6', '#F5C26B', '#FFFFFF'],
        });
      }
    } catch (err) {
      addToast(err.message || 'Slot unavailable. Please pick another time.', 'error');
      setStep(4);
    } finally {
      setSubmitting(false);
    }
  };

  const downloadAppointmentPass = () => {
    if (!confirmedBooking) return;
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>SmileCare Shimoga Pass - ${confirmedBooking.id}</title>
<style>
  body { font-family: system-ui, sans-serif; background: #0A1128; color: #F8FAFC; padding: 32px; }
  .card { max-width: 540px; margin: 0 auto; background: #111B3A; border: 2px solid #14E0C3; border-radius: 20px; padding: 28px; }
  .id { color: #F5C26B; font-size: 20px; font-weight: 800; }
  .row { margin: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 8px; }
  .label { font-size: 12px; color: #94A3B8; text-transform: uppercase; }
  .val { font-size: 16px; font-weight: 600; margin-top: 2px; }
</style></head>
<body><div class="card">
  <h2>SmileCare Shimoga — Appointment Pass</h2>
  <p class="id">Booking ID: ${confirmedBooking.id}</p>
  <div class="row"><div class="label">Clinic</div><div class="val">${confirmedBooking.clinicName} (${confirmedBooking.clinicArea})</div></div>
  <div class="row"><div class="label">Address</div><div class="val">${confirmedBooking.clinicAddress}</div></div>
  <div class="row"><div class="label">Doctor</div><div class="val">${confirmedBooking.doctorName}</div></div>
  <div class="row"><div class="label">Treatment</div><div class="val">${confirmedBooking.service}</div></div>
  <div class="row"><div class="label">Date & Time</div><div class="val">${confirmedBooking.date} at ${confirmedBooking.slot}</div></div>
  <div class="row"><div class="label">Patient</div><div class="val">${confirmedBooking.patientName} (Age ${confirmedBooking.age}) • ${confirmedBooking.phone}</div></div>
</div></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmileCare-Pass-${confirmedBooking.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = confirmedBooking
    ? `https://wa.me/?text=${encodeURIComponent(
        `SmileCare Shimoga Appointment Confirmed!\nBooking ID: ${confirmedBooking.id}\nClinic: ${confirmedBooking.clinicName} (${confirmedBooking.clinicArea})\nDoctor: ${confirmedBooking.doctorName}\nService: ${confirmedBooking.service}\nDate & Time: ${confirmedBooking.date} at ${confirmedBooking.slot}\nPatient: ${confirmedBooking.patientName}`
      )}`
    : '#';

  const canGoNext = () => {
    if (step === 1) return Boolean(selectedClinicId);
    if (step === 2) return Boolean(selectedDoctorName);
    if (step === 3) return Boolean(selectedService);
    if (step === 4) return Boolean(selectedDate && selectedSlot);
    return true;
  };

  return (
    <section id="booking" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/30 bg-aqua/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-aqua">
            <Sparkles className="h-3.5 w-3.5" />
            {t.booking.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.booking.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {t.booking.subtitle}
          </p>
        </div>

        {/* Stepper */}
        <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {t.booking.steps.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                disabled={num > step && !confirmedBooking}
                onClick={() => {
                  if (num < step && step !== 6) setStep(num);
                }}
                className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-semibold transition ${
                  active
                    ? 'border-aqua bg-aqua/20 text-aqua shadow-glow-aqua'
                    : done
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-500'
                    : 'border-slate-300/60 bg-white/40 text-slate-500 dark:border-white/10 dark:bg-navy-800/40 dark:text-slate-400'
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-950 text-[11px] font-bold text-white">
                  {done ? <Check className="h-3 w-3 text-aqua" /> : num}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Wizard Body */}
        <div className="glass-card mt-6 rounded-3xl p-5 sm:p-8">
          <AnimatePresence mode="wait">
            {/* STEP 1: Choose Clinic */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t.booking.selectClinic}
                  </h3>
                  <input
                    type="text"
                    value={clinicQuery}
                    onChange={(e) => setClinicQuery(e.target.value)}
                    placeholder="Filter clinic or area..."
                    aria-label="Filter clinics in booking wizard"
                    className="rounded-xl border border-slate-300/70 bg-white/70 px-3.5 py-2 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                  />
                </div>

                <div className="mt-5 grid max-h-[360px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                  {filteredClinics.map((c) => {
                    const selected = selectedClinicId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedClinicId(c.id);
                          setSelectedDoctorName(c.headDoctor.name);
                          setSelectedService('');
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-aqua bg-aqua/15 shadow-glow-aqua'
                            : 'border-slate-200/80 bg-white/50 hover:border-aqua/50 dark:border-white/10 dark:bg-navy-900/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-aqua">{c.area}</span>
                          <span className="text-xs font-bold text-gold">★ {c.rating.toFixed(1)}</span>
                        </div>
                        <p className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                          {c.clinicName}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{c.address}</span>
                        </p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 2: Choose Doctor */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
              >
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {t.booking.selectDoctor}
                </h3>
                {selectedClinic && (
                  <p className="mt-1 text-xs text-aqua">
                    {selectedClinic.clinicName} • {selectedClinic.area}
                  </p>
                )}

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {clinicDoctors.map((doc) => {
                    const selected = selectedDoctorName === doc.name;
                    return (
                      <button
                        key={doc.name}
                        type="button"
                        onClick={() => setSelectedDoctorName(doc.name)}
                        className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-aqua bg-aqua/15 shadow-glow-aqua'
                            : 'border-slate-200/80 bg-white/50 hover:border-aqua/50 dark:border-white/10 dark:bg-navy-900/50'
                        }`}
                      >
                        <img
                          src={doc.photo}
                          alt={doc.name}
                          className="h-16 w-16 rounded-2xl border border-aqua/40 object-cover"
                        />
                        <div>
                          <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold">
                            {doc.role} • {doc.experienceYears} yrs
                          </span>
                          <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                            {doc.name}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {doc.qualification}
                          </p>
                          <p className="mt-0.5 text-[11px] text-aqua">{doc.specialization}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 3: Choose Service */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
              >
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {t.booking.selectService}
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {(selectedClinic?.services || SERVICES_LIST.map((s) => s.id)).map((srvName) => {
                    const meta = SERVICES_LIST.find((s) => s.id === srvName);
                    const selected = selectedService === srvName;
                    return (
                      <button
                        key={srvName}
                        type="button"
                        onClick={() => setSelectedService(srvName)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-aqua bg-aqua/15 shadow-glow-aqua'
                            : 'border-slate-200/80 bg-white/50 hover:border-aqua/50 dark:border-white/10 dark:bg-navy-900/50'
                        }`}
                      >
                        <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {srvName}
                        </p>
                        {meta && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {meta.tag} • {meta.duration}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* STEP 4: Pick Date & Time Slot */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t.booking.selectDateTime}
                  </h3>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-aqua" />
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setSelectedSlot('');
                      }}
                      aria-label="Pick appointment date"
                      className="rounded-xl border border-slate-300/70 bg-white/70 px-3 py-1.5 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                  </div>
                </div>

                {/* Quick 7-day strip */}
                <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {upcomingDays.map((d) => {
                    const active = selectedDate === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => {
                          setSelectedDate(d.iso);
                          setSelectedSlot('');
                        }}
                        className={`rounded-2xl border py-2.5 text-center transition ${
                          active
                            ? 'border-aqua bg-aqua/20 text-aqua shadow-glow-aqua'
                            : 'border-slate-200/80 bg-white/50 text-slate-700 hover:border-aqua/40 dark:border-white/10 dark:bg-navy-900/50 dark:text-slate-300'
                        }`}
                      >
                        <div className="text-[11px] uppercase">{d.weekday}</div>
                        <div className="font-sora text-lg font-bold">{d.dayNum}</div>
                        <div className="text-[10px] opacity-75">{d.month}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Time Slots */}
                <div className="mt-6">
                  <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-aqua" />
                    Available Slots on {selectedDate}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                            isBooked
                              ? 'cursor-not-allowed border-slate-300/40 bg-slate-200/40 text-slate-400 line-through dark:border-white/5 dark:bg-navy-950/50 dark:text-slate-600'
                              : isSelected
                              ? 'border-aqua bg-gradient-to-r from-aqua to-electric text-navy-950 shadow-glow-aqua'
                              : 'border-slate-300/70 bg-white/60 text-slate-800 hover:border-aqua dark:border-white/15 dark:bg-navy-900/60 dark:text-slate-100'
                          }`}
                        >
                          {slot} {isBooked ? `(${t.booking.bookedTag})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 5: Patient Details */}
            {step === 5 && (
              <motion.form
                key="step5"
                id="patient-details-form"
                onSubmit={handleConfirm}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    Patient Details
                  </h3>
                  <span className="rounded-full bg-aqua/15 px-3 py-1 text-xs font-semibold text-aqua">
                    {selectedClinic?.clinicName} • {selectedDate} @ {selectedSlot}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.booking.patientForm.name} *
                    </label>
                    <input
                      type="text"
                      value={patient.name}
                      onChange={(e) => setPatient({ ...patient, name: e.target.value })}
                      placeholder="e.g. Karthik Rao"
                      className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.booking.patientForm.phone} *
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={patient.phone}
                      onChange={(e) =>
                        setPatient({ ...patient, phone: e.target.value.replace(/\D/g, '') })
                      }
                      placeholder="e.g. 9845012345"
                      className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-rose-400">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.booking.patientForm.age} *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={110}
                      value={patient.age}
                      onChange={(e) => setPatient({ ...patient, age: e.target.value })}
                      placeholder="e.g. 29"
                      className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                    {errors.age && <p className="mt-1 text-xs text-rose-400">{errors.age}</p>}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.booking.patientForm.notes}
                    </label>
                    <input
                      type="text"
                      value={patient.notes}
                      onChange={(e) => setPatient({ ...patient, notes: e.target.value })}
                      placeholder="Tooth sensitivity, swelling, etc."
                      className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua focus:outline-none dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                    />
                  </div>
                </div>
              </motion.form>
            )}

            {/* STEP 6: Confirmation */}
            {step === 6 && confirmedBooking && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="text-center"
              >
                {/* Animated SVG Checkmark */}
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-aqua/20 text-aqua shadow-glow-aqua">
                  <svg viewBox="0 0 52 52" className="h-10 w-10" fill="none">
                    <motion.path
                      d="M14 27L22 35L38 18"
                      stroke="#14E0C3"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                    />
                  </svg>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                  {t.booking.confirmedTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {t.booking.confirmedSub}
                </p>

                {/* Printable / Downloadable Appointment Card */}
                <div
                  id="printable-appointment-card"
                  className="mx-auto mt-6 max-w-xl rounded-3xl border border-aqua/40 bg-white/75 p-6 text-left shadow-xl dark:bg-navy-950/80"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3 dark:border-white/10">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-aqua">
                        SmileCare Shimoga Pass
                      </span>
                      <p className="font-sora text-lg font-bold text-gold-600 dark:text-gold">
                        {t.booking.bookingId}: {confirmedBooking.id}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-500">
                      CONFIRMED
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-[11px] uppercase text-slate-500 dark:text-slate-400">Clinic</p>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {confirmedBooking.clinicName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {confirmedBooking.clinicArea}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase text-slate-500 dark:text-slate-400">Doctor</p>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {confirmedBooking.doctorName}
                      </p>
                      <p className="text-xs text-aqua">{confirmedBooking.service}</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase text-slate-500 dark:text-slate-400">
                        Date & Time
                      </p>
                      <p className="font-sora font-bold text-slate-900 dark:text-white">
                        {confirmedBooking.date} • {confirmedBooking.slot}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase text-slate-500 dark:text-slate-400">
                        Patient
                      </p>
                      <p className="flex items-center gap-1 font-bold text-slate-900 dark:text-white">
                        <User className="h-3.5 w-3.5 text-aqua" />
                        {confirmedBooking.patientName} ({confirmedBooking.age} yrs)
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        +91 {confirmedBooking.phone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300/70 bg-white/70 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-aqua dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                  >
                    <Printer className="h-4 w-4 text-aqua" />
                    {t.booking.printPass}
                  </button>
                  <button
                    type="button"
                    onClick={downloadAppointmentPass}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300/70 bg-white/70 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-electric dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                  >
                    <Download className="h-4 w-4 text-electric" />
                    {t.booking.downloadPass}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-emerald-600"
                  >
                    <Share2 className="h-4 w-4" />
                    {t.booking.shareWhatsapp}
                  </a>
                  <button
                    type="button"
                    onClick={resetWizard}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-aqua to-electric px-5 py-2.5 text-xs font-bold text-navy-950"
                  >
                    {t.booking.bookAnother}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Footer */}
          {step < 6 && (
            <div className="mt-8 flex items-center justify-between border-t border-slate-200/70 pt-5 dark:border-white/10">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/70 px-4 py-2.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-white/15 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
                {t.booking.back}
              </button>

              {step < 5 ? (
                <MagneticButton
                  disabled={!canGoNext()}
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-aqua to-electric px-6 py-2.5 text-xs font-bold text-navy-950 shadow-glow-aqua disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>{t.booking.next}</span>
                  <ChevronRight className="h-4 w-4" />
                </MagneticButton>
              ) : (
                <MagneticButton
                  type="submit"
                  form="patient-details-form"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-aqua to-gold px-6 py-2.5 text-xs font-bold text-navy-950 shadow-glow-aqua disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                  <span>{submitting ? 'Booking...' : t.booking.confirm}</span>
                </MagneticButton>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
