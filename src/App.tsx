import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { WishlistProvider } from './context/WishlistContext';
import { NotificationProvider } from './context/NotificationContext';
import { initStorage } from './services/storage';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ListingDetailPage from './pages/ListingDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import ConfirmationPage from './pages/ConfirmationPage';
import LoginPage from './pages/LoginPage';
import {
  ProfilePage,
  MessagesPage,
  HostDashboardPage,
  CreateListingPage,
  KYCPage,
  AdminPage,
} from './pages/OtherPages';
const ExplorePage = lazy(() => import('./pages/ExplorePage'));

initStorage();

function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <WishlistProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/listing/:id" element={<ListingDetailPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/booking-confirmation" element={<ConfirmationPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/explore" element={<Suspense fallback={<div className="h-screen flex items-center justify-center text-[#888] text-sm">Loading map…</div>}><ExplorePage /></Suspense>} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/messages" element={<MessagesPage />} />
                <Route path="/wishlist" element={<ProfilePage />} />
                <Route path="/host/dashboard" element={<HostDashboardPage />} />
                <Route path="/host/create-listing" element={<CreateListingPage />} />
                <Route path="/verify" element={<KYCPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </BrowserRouter>
          </NotificationProvider>
        </WishlistProvider>
      </BookingProvider>
    </AuthProvider>
  );
}

export default App;
