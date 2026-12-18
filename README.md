# SmileCare Shimoga — Dental Clinic & Hospital Booking Platform

A modern, cinematic dental clinic discovery and appointment booking platform tailored for **Shimoga (Shivamogga), Karnataka, India**.

> **Important Sample Data Note:** All 12 clinics, head doctors, phone numbers, timings, and patient testimonials currently included in `src/data/clinics.json` and `src/data/translations.js` are clearly labelled **SAMPLE DATA** for demonstration. Replace `src/data/clinics.json` with verified clinic records before production launch.

## Tech Stack
- **React 18 + Vite**
- **Tailwind CSS** (Midnight Navy `#0A1128`, Aqua `#14E0C3`, Electric Blue `#3B82F6`, Gold `#F5C26B`, Dark & Light mode)
- **Framer Motion + GSAP (ScrollTrigger) + Lenis** smooth scroll & VFX
- **React Three Fiber + drei** for the 3D floating tooth in the Hero (with automatic CSS/SVG fallback on mobile/low-end/non-WebGL devices)
- **Leaflet + OpenStreetMap** interactive clinic locator with custom glowing tooth-shaped pins
- **localStorage** persistence (`src/services/clinicService.js` & `src/services/bookingService.js`) structured as async functions ready to swap with Supabase or Firebase

## Local Setup & Run
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

To create a production build:
```bash
npm run build
npm run preview
```

## Editing Clinic Data
Edit `src/data/clinics.json`. Each object follows this schema:
```json
{
  "id": "unique-clinic-id",
  "clinicName": "Clinic Name",
  "area": "Vidyanagar",
  "address": "Full street address, Shivamogga",
  "lat": 13.9388,
  "lng": 75.5762,
  "phone": "+91 8182 240101",
  "timings": "09:00 AM - 08:30 PM",
  "rating": 4.9,
  "services": ["Root Canal", "Implants"],
  "photos": ["/images/clinics/clinic-1.svg"],
  "headDoctor": {
    "name": "Dr. Name",
    "qualification": "MDS",
    "specialization": "Specialization",
    "experienceYears": 14,
    "photo": "/images/doctors/doc-1.svg",
    "languages": ["Kannada", "English"]
  }
}
```
You can also manage clinics and view all bookings interactively at `/admin` (demo passcode: `shimoga2026`).

## Deploying to Vercel or Netlify
- **Vercel**: Import the Git repository -> Framework Preset: **Vite** -> Build Command: `npm run build` -> Output Directory: `dist`. Add a `vercel.json` rewrite (`/(.*) -> /index.html`) for client-side routes (`/clinic/:id`, `/admin`).
- **Netlify**: Connect the repository -> Build Command: `npm run build` -> Publish Directory: `dist`. Add a `_redirects` file in `public/` (`/* /index.html 200`) for SPA routing.
