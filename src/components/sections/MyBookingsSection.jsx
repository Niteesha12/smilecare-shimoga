import React, { useEffect, useState } from 'react';
import { CalendarClock, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useBooking } from '../../context/BookingContext';
import {
  cancelBooking,
  findBookingsByPhone,
  getAllBookings,
  getBookedSlots,
  rescheduleBooking,
  TIME_SLOTS,
} from '../../services/bookingService';

export default function MyBookingsSection() {
  const { t, addToast } = useApp();
  const { bookingRefreshTick, notifyBookingsChanged } = useBooking();

  const [phoneQuery, setPhoneQuery] = useState('');
  const [results, setResults] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Reschedule modal state
  const [reschedulingTarget, setReschedulingTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [takenSlots, setTakenSlots] = useState([]);

  useEffect(() => {
    getAllBookings().then((all) => {
      setRecentBookings(all.slice(0, 4));
      if (hasSearched && phoneQuery) {
        findBookingsByPhone(phoneQuery).then(setResults);
      }
    });
  }, [bookingRefreshTick, hasSearched, phoneQuery]);

  useEffect(() => {
    if (!reschedulingTarget || !newDate) return;
    getBookedSlots(reschedulingTarget.clinicId, newDate).then(setTakenSlots);
  }, [reschedulingTarget, newDate]);

  const handleLookup = async (e) => {
    e.preventDefault();
    const digits = phoneQuery.replace(/\D/g, '');
    if (digits.length < 10) {
      addToast('Please enter a 10-digit mobile number to look up bookings.', 'error');
      return;
    }
    const found = await findBookingsByPhone(digits);
    setResults(found);
    setHasSearched(true);
  };

  const handleCancel = async (bookingId) => {
    await cancelBooking(bookingId);
    notifyBookingsChanged();
    addToast(`Booking ${bookingId} cancelled and slot reopened.`, 'info');
  };

  const openReschedule = (booking) => {
    setReschedulingTarget(booking);
    setNewDate(booking.date);
    setNewSlot('');
  };

  const confirmReschedule = async () => {
    if (!reschedulingTarget || !newDate || !newSlot) return;
    try {
      await rescheduleBooking(reschedulingTarget.id, newDate, newSlot);
      notifyBookingsChanged();
      addToast(`Rescheduled ${reschedulingTarget.id} to ${newDate} at ${newSlot}.`, 'success');
      setReschedulingTarget(null);
    } catch (err) {
      addToast(err.message || 'Unable to reschedule slot.', 'error');
    }
  };

  const listToDisplay = hasSearched ? results : recentBookings;

  return (
    <section id="my-bookings" className="gradient-mesh slide-section py-24">
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/30 bg-electric/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-electric">
            {t.myBookings.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.myBookings.title}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {t.myBookings.subtitle}
          </p>
        </div>

        {/* Phone Lookup Form */}
        <form
          onSubmit={handleLookup}
          className="glass-card mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl p-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-aqua" />
            <input
              type="tel"
              maxLength={10}
              value={phoneQuery}
              onChange={(e) => {
                setPhoneQuery(e.target.value.replace(/\D/g, ''));
                if (!e.target.value) setHasSearched(false);
              }}
              placeholder={t.myBookings.phonePlaceholder}
              aria-label="Phone number for booking lookup"
              className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-white dark:placeholder:text-slate-400"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-aqua to-electric px-6 py-2.5 text-xs font-bold text-navy-950 transition hover:brightness-110"
          >
            {t.myBookings.searchBtn}
          </button>
        </form>

        {/* Results */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              {hasSearched ? `Search results for +91 ${phoneQuery}` : t.myBookings.recentTitle}
            </span>
            {hasSearched && (
              <button
                type="button"
                onClick={() => {
                  setHasSearched(false);
                  setPhoneQuery('');
                }}
                className="text-aqua hover:underline"
              >
                Show recent device bookings
              </button>
            )}
          </div>

          {listToDisplay.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.myBookings.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {listToDisplay.map((b) => {
                const isCancelled = b.status === 'cancelled';
                return (
                  <div
                    key={b.id}
                    className={`glass-card rounded-3xl p-5 transition ${
                      isCancelled ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sora text-xs font-bold text-gold">{b.id}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          isCancelled
                            ? 'bg-rose-500/20 text-rose-400'
                            : b.status === 'rescheduled'
                            ? 'bg-electric/20 text-electric'
                            : 'bg-emerald-500/20 text-emerald-500'
                        }`}
                      >
                        {isCancelled
                          ? t.myBookings.cancelledBadge
                          : b.status === 'rescheduled'
                          ? t.myBookings.rescheduledBadge
                          : t.myBookings.confirmedBadge}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {b.clinicName}
                    </h3>
                    <p className="text-xs text-aqua">
                      {b.doctorName} • {b.service}
                    </p>
                    <p className="mt-2 font-sora text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {b.date} at {b.slot}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Patient: {b.patientName} • +91 {b.phone}
                    </p>

                    {!isCancelled && (
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => openReschedule(b)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-aqua/40 bg-aqua/10 px-3 py-2 text-xs font-semibold text-aqua hover:bg-aqua/20"
                        >
                          <CalendarClock className="h-3.5 w-3.5" />
                          {t.myBookings.reschedule}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancel(b.id)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t.myBookings.cancel}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Reschedule Modal */}
        {reschedulingTarget && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Reschedule Appointment"
          >
            <div className="glass-card w-full max-w-md rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Reschedule {reschedulingTarget.id}
                </h3>
                <button
                  type="button"
                  onClick={() => setReschedulingTarget(null)}
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                  aria-label="Close reschedule modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-1 text-xs text-aqua">{reschedulingTarget.clinicName}</p>

              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  New Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={newDate}
                  onChange={(e) => {
                    setNewDate(e.target.value);
                    setNewSlot('');
                  }}
                  className="w-full rounded-xl border border-slate-300/70 bg-white/70 px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-navy-900/70 dark:text-white"
                />
              </div>

              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Pick New Time Slot
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const taken = takenSlots.includes(slot);
                    const picked = newSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => setNewSlot(slot)}
                        className={`rounded-xl border py-2 text-xs font-semibold ${
                          taken
                            ? 'cursor-not-allowed opacity-35 line-through'
                            : picked
                            ? 'border-aqua bg-aqua text-navy-950'
                            : 'border-slate-300/60 dark:border-white/15 dark:text-slate-200'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={!newSlot}
                onClick={confirmReschedule}
                className="mt-6 w-full rounded-xl bg-gradient-to-r from-aqua to-electric py-2.5 text-xs font-bold text-navy-950 disabled:opacity-45"
              >
                Save New Slot
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
