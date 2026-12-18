/**
 * SAMPLE DATA NOTICE:
 * The default clinic records loaded from `../data/clinics.json` are clearly labelled
 * SAMPLE entries for demonstration in Shimoga (Shivamogga), Karnataka.
 *
 * Backend Swappability:
 * Every function in this module returns a Promise so you can swap `localStorage`
 * + static JSON for Supabase / Firebase Firestore / REST endpoints without
 * modifying any React components.
 */

import sampleClinics from '../data/clinics.json';

const CLINICS_STORAGE_KEY = 'smilecare_clinics_override_v1';

/**
 * Parses a "HH:MM AM - HH:MM PM" string and checks whether the clinic is currently open.
 */
export function isClinicOpenNow(timingsStr, now = new Date()) {
  if (!timingsStr || typeof timingsStr !== 'string') return false;
  const upper = timingsStr.toUpperCase();
  if (upper.includes('24X7') || upper.includes('24/7') || upper.includes('00:00 AM - 11:59 PM')) {
    return true;
  }

  const parts = timingsStr.split('-').map((p) => p.trim());
  if (parts.length !== 2) return true;

  const toMinutes = (timeStr) => {
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const mins = parseInt(match[2], 10);
    const meridiem = match[3] ? match[3].toUpperCase() : null;
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return hours * 60 + mins;
  };

  const openMins = toMinutes(parts[0]);
  const closeMins = toMinutes(parts[1]);
  if (openMins === null || closeMins === null) return true;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  if (closeMins >= openMins) {
    return currentMins >= openMins && currentMins <= closeMins;
  }
  return currentMins >= openMins || currentMins <= closeMins;
}

function readClinicsSync() {
  try {
    const raw = localStorage.getItem(CLINICS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to static sample JSON
  }
  return sampleClinics;
}

function writeClinicsSync(clinics) {
  localStorage.setItem(CLINICS_STORAGE_KEY, JSON.stringify(clinics));
}

export async function getClinics() {
  return readClinicsSync();
}

export async function getClinicById(id) {
  const clinics = readClinicsSync();
  return clinics.find((c) => c.id === id) || null;
}

export async function saveClinic(clinicData) {
  const clinics = readClinicsSync();
  const existsIdx = clinics.findIndex((c) => c.id === clinicData.id);
  let nextClinics;
  if (existsIdx >= 0) {
    nextClinics = clinics.map((c, i) => (i === existsIdx ? clinicData : c));
  } else {
    nextClinics = [clinicData, ...clinics];
  }
  writeClinicsSync(nextClinics);
  return clinicData;
}

export async function deleteClinic(id) {
  const clinics = readClinicsSync();
  const nextClinics = clinics.filter((c) => c.id !== id);
  writeClinicsSync(nextClinics);
  return nextClinics;
}

export async function resetClinicsToSample() {
  localStorage.removeItem(CLINICS_STORAGE_KEY);
  return sampleClinics;
}

export function getUniqueAreas(clinics) {
  return Array.from(new Set(clinics.map((c) => c.area))).sort();
}
