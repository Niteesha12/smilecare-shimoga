import React, { createContext, useCallback, useContext, useState } from 'react';
import { useApp } from './AppContext';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const { scrollToSection } = useApp();
  const [step, setStep] = useState(1);
  const [selectedClinicId, setSelectedClinicId] = useState('');
  const [selectedDoctorName, setSelectedDoctorName] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [bookingRefreshTick, setBookingRefreshTick] = useState(0);

  const startBookingFlow = useCallback(
    ({ clinicId = '', doctorName = '', service = '', targetStep } = {}) => {
      setConfirmedBooking(null);
      if (clinicId) setSelectedClinicId(clinicId);
      if (doctorName) setSelectedDoctorName(doctorName);
      if (service) setSelectedService(service);
      setSelectedSlot('');

      if (targetStep) {
        setStep(targetStep);
      } else if (clinicId && doctorName && service) {
        setStep(4);
      } else if (clinicId && doctorName) {
        setStep(3);
      } else if (clinicId) {
        setStep(2);
      } else {
        setStep(1);
      }

      scrollToSection('booking');
    },
    [scrollToSection]
  );

  const resetWizard = useCallback(() => {
    setStep(1);
    setSelectedClinicId('');
    setSelectedDoctorName('');
    setSelectedService('');
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setSelectedSlot('');
    setConfirmedBooking(null);
  }, []);

  const notifyBookingsChanged = useCallback(() => {
    setBookingRefreshTick((t) => t + 1);
  }, []);

  return (
    <BookingContext.Provider
      value={{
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
        startBookingFlow,
        resetWizard,
        bookingRefreshTick,
        notifyBookingsChanged,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
