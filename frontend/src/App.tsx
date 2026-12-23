import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { BookingProvider, useBooking } from './context/BookingContext';
import { AuthPage } from './pages/AuthPage';
import { BookingFlowPage } from './pages/BookingFlowPage';
import QRTicketPage from './pages/QRTicketPage';
import PilgrimDashboardPage from './pages/PilgrimDashboardPage';
import { MobileBottomNav } from './components/MobileBottomNav';

function ProtectedDashboard() {
  const { user } = useBooking();
  return user ? <PilgrimDashboardPage /> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BookingProvider>
      <BrowserRouter>
        <div className="pb-20 md:pb-0">
          <Routes>
            <Route path="/" element={<AuthPage />} />
            <Route path="/book" element={<BookingFlowPage />} />
            <Route path="/ticket" element={<QRTicketPage />} />
            <Route path="/dashboard" element={<ProtectedDashboard />} />
          </Routes>
        </div>
        <MobileBottomNav />
      </BrowserRouter>
    </BookingProvider>
  );
}
