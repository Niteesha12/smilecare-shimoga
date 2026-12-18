import React, { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { BookingProvider } from './context/BookingContext';
import ToothLoader from './components/common/ToothLoader';
import CustomCursor from './components/common/CustomCursor';
import ScrollProgress from './components/common/ScrollProgress';
import Navbar from './components/common/Navbar';
import ToastContainer from './components/common/ToastContainer';
import ClinicDetailModal from './components/clinic/ClinicDetailModal';
import HomePage from './pages/HomePage';
import ClinicDetailPage from './pages/ClinicDetailPage';
import NotFoundPage from './pages/NotFoundPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  const [loaderDone, setLoaderDone] = useState(false);

  return (
    <BrowserRouter>
      <AppProvider>
        <BookingProvider>
          {!loaderDone && <ToothLoader onComplete={() => setLoaderDone(true)} />}
          <CustomCursor />
          <ScrollProgress />
          <Navbar />
          <ClinicDetailModal />
          <ToastContainer />

          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center text-sm text-aqua">
                Loading view...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/clinic/:id" element={<ClinicDetailPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BookingProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
