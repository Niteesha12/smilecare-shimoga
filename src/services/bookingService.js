/**
 * Booking & Favorites Storage Service
 * Currently backed by localStorage; structured as async functions so it can be
 * swapped for Supabase, Firebase, or a REST API without UI changes.
 */

const BOOKINGS_STORAGE_KEY = 'smilecare_bookings_v1';
const FAVORITES_STORAGE_KEY = 'smilecare_favorites_v1';

export const TIME_SLOTS = [
  '09:30 AM',
  '10:15 AM',
  '11:00 AM',
  '11:45 AM',
  '12:30 PM',
  '02:30 PM',
  '03:30 PM',
  '04:30 PM',
  '05:30 PM',
  '06:30 PM',
  '07:30 PM',
];

function readBookingsSync() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return seedInitialDemoBookings();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Seeds two clearly marked sample pre-booked slots for today so the calendar
 * demonstrates disabled "Booked" slots right away while keeping most slots open.
 */
function seedInitialDemoBookings() {
  const today = new Date().toISOString().split('T')[0];
  const initial = [
    {
      id: 'SCS-DEMO01',
      clinicId: 'sc-vidyanagar-01',
      clinicName: '[Sample] Malnad Apex Dental Hospital',
      clinicArea: 'Vidyanagar',
      clinicAddress: '2nd Cross, Near Sahyadri College Road, Vidyanagar, Shivamogga 577203',
      clinicPhone: '+91 8182 240101',
      doctorName: 'Dr. Ananya Rao',
      service: 'Root Canal',
      date: today,
      slot: '11:00 AM',
      patientName: 'Demo Patient',
      phone: '9845012345',
      age: 34,
      notes: 'Sample pre-seeded booking for demonstration',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'SCS-DEMO02',
      clinicId: 'sc-gopala-03',
      clinicName: '[Sample] Gopala Orthodontic & Align Studio',
      clinicArea: 'Gopala',
      clinicAddress: '100 Feet Road, Gopala Gowda Extension, Shivamogga 577205',
      clinicPhone: '+91 8182 251703',
      doctorName: 'Dr. Meghana Hegde',
      service: 'Braces/Aligners',
      date: today,
      slot: '04:30 PM',
      patientName: 'Demo Patient 2',
      phone: '9845012345',
      age: 26,
      notes: 'Sample alignment check',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
  ];
  try {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore storage quota errors
  }
  return initial;
}

function writeBookingsSync(list) {
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(list));
}

export async function getAllBookings() {
  return readBookingsSync();
}

export async function getBookedSlots(clinicId, date) {
  const all = readBookingsSync();
  return all
    .filter(
      (b) =>
        b.clinicId === clinicId &&
        b.date === date &&
        b.status !== 'cancelled'
    )
    .map((b) => b.slot);
}

export async function createBooking(payload) {
  const all = readBookingsSync();
  const conflict = all.some(
    (b) =>
      b.clinicId === payload.clinicId &&
      b.date === payload.date &&
      b.slot === payload.slot &&
      b.status !== 'cancelled'
  );

  if (conflict) {
    throw new Error('This slot was just booked. Please pick another time.');
  }

  const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  const booking = {
    ...payload,
    id: `SCS-${randomSuffix}`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  writeBookingsSync([booking, ...all]);
  return booking;
}

export async function findBookingsByPhone(phoneDigits) {
  const normalized = phoneDigits.replace(/\D/g, '').slice(-10);
  if (!normalized) return [];
  const all = readBookingsSync();
  return all.filter((b) => b.phone.replace(/\D/g, '').slice(-10) === normalized);
}

export async function cancelBooking(bookingId) {
  const all = readBookingsSync();
  const next = all.map((b) =>
    b.id === bookingId ? { ...b, status: 'cancelled', updatedAt: new Date().toISOString() } : b
  );
  writeBookingsSync(next);
  return next.find((b) => b.id === bookingId) || null;
}

export async function rescheduleBooking(bookingId, newDate, newSlot) {
  const all = readBookingsSync();
  const target = all.find((b) => b.id === bookingId);
  if (!target) throw new Error('Booking not found');

  const conflict = all.some(
    (b) =>
      b.id !== bookingId &&
      b.clinicId === target.clinicId &&
      b.date === newDate &&
      b.slot === newSlot &&
      b.status !== 'cancelled'
  );
  if (conflict) {
    throw new Error('Selected slot is already booked. Choose another time.');
  }

  const next = all.map((b) =>
    b.id === bookingId
      ? {
          ...b,
          date: newDate,
          slot: newSlot,
          status: 'rescheduled',
          updatedAt: new Date().toISOString(),
        }
      : b
  );
  writeBookingsSync(next);
  return next.find((b) => b.id === bookingId);
}

export function getFavoritesSync() {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavoritesSync(ids) {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}
