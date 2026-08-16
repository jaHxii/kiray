import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Toaster } from 'react-hot-toast';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import ListingDetailsPage from './pages/ListingDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboardPage from './pages/UserDashboardPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import ContactPage from './pages/ContactPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import NotificationsPage from './pages/NotificationsPage.tsx';
import ChatPage from './pages/ChatPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/router/ProtectedRoute';
import UnauthorizedPage from './pages/UnauthorizedPage';
import CreateListingPage from './pages/CreateListingPage';
import OwnerProfilePage from './pages/OwnerProfilePage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Toaster position="top-center" reverseOrder={false} />
          <Router>
            <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
              <Header />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/listings/:id" element={<ListingDetailsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/messages/:ownerId" element={<ChatPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/payment/success" element={<PaymentSuccessPage />} />
                  <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard/user" element={<UserDashboardPage />} />
                    <Route path="/dashboard/owner" element={<OwnerDashboardPage />} />
                    <Route path="/dashboard/owner/listings/new" element={<CreateListingPage />} />
                    <Route path="/dashboard/owner/listings/edit/:id" element={<CreateListingPage />} />
                    <Route path="/dashboard/owner/profile" element={<OwnerProfilePage />} />
                  </Route>
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/unauthorized" element={<UnauthorizedPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;