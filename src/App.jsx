/**
 * ShopSilo Customer Web Application Router
 * 
 * Performance Optimized with:
 * - Route-level Code Splitting (React.lazy + Suspense)
 * - ErrorBoundary protection
 * - Protected routes guard
 * - Fast external redirects
 */

import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { SavedProvider } from './context/SavedContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { sessionState } from './utils/sessionState';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutModal } from './components/cart/CheckoutModal';
import { FloatingCartBar } from './components/cart/FloatingCartBar';
import OfflineBanner from './components/common/OfflineBanner';
import PWAInstallBanner from './components/common/PWAInstallBanner';
import { CustomerSplashScreen, shouldShowCustomerSplash } from './components/common/CustomerSplashScreen';
import { preloadAllCustomerRoutes } from './utils/routePreloader';

import { ExploreShopsScreen } from './pages/customer/ExploreShopsScreen';

// Code-split / Lazy-loaded Secondary Customer Pages (Home loads eagerly for 0-waterfall startup)
const DealsScreen = lazy(() =>
  import('./pages/customer/DealsScreen').then((m) => ({ default: m.DealsScreen }))
);
const SavedScreen = lazy(() =>
  import('./pages/customer/SavedScreen').then((m) => ({ default: m.SavedScreen }))
);
const StorefrontScreen = lazy(() =>
  import('./pages/customer/StorefrontScreen').then((m) => ({ default: m.StorefrontScreen }))
);
const ProductDetailScreen = lazy(() =>
  import('./pages/customer/ProductDetailScreen').then((m) => ({ default: m.ProductDetailScreen }))
);
const ReservationsScreen = lazy(() =>
  import('./pages/customer/ReservationsScreen').then((m) => ({ default: m.ReservationsScreen }))
);
const CustomerKhataScreen = lazy(() =>
  import('./pages/customer/CustomerKhataScreen').then((m) => ({ default: m.CustomerKhataScreen }))
);
const CustomerProfileScreen = lazy(() =>
  import('./pages/customer/CustomerProfileScreen').then((m) => ({ default: m.CustomerProfileScreen }))
);
const NotFoundScreen = lazy(() =>
  import('./pages/customer/NotFoundScreen').then((m) => ({ default: m.NotFoundScreen }))
);

// Code-split Auth Pages
const LoginScreen = lazy(() =>
  import('./pages/auth/LoginScreen').then((m) => ({ default: m.LoginScreen }))
);
const RegisterScreen = lazy(() =>
  import('./pages/auth/RegisterScreen').then((m) => ({ default: m.RegisterScreen }))
);
const ResetPasswordScreen = lazy(() =>
  import('./pages/auth/ResetPasswordScreen').then((m) => ({ default: m.ResetPasswordScreen }))
);

// Protected Route Guard for Customer Profile / Orders / Khata

// Route Session & State Keeper: remembers active screen within tab session
function RouteSessionKeeper() {
  const location = useLocation();
  const navigate = useNavigate();
  const isInitialCheckDone = React.useRef(false);

  React.useEffect(() => {
    const fullPath = location.pathname + location.search + location.hash;

    // On initial session mount at '/', restore last active screen if present in session
    if (!isInitialCheckDone.current) {
      isInitialCheckDone.current = true;
      if (location.pathname === '/') {
        const savedRoute = sessionState.getActiveRoute();
        if (
          savedRoute &&
          savedRoute !== '/' &&
          !savedRoute.startsWith('/login') &&
          !savedRoute.startsWith('/register') &&
          !savedRoute.startsWith('/reset-password')
        ) {
          navigate(savedRoute, { replace: true });
          return;
        }
      }
    }

    sessionState.saveActiveRoute(fullPath);
  }, [location, navigate]);

  return null;
}

const ProtectedCustomerRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  const { isHindi } = useLanguage();

  if (loading) {
    return <LoadingSpinner message={isHindi ? "सत्र सत्यापित किया जा रहा है..." : "Verifying session..."} fullScreen />;
  }

  if (!isAuthenticated) {
    sessionState.saveRedirectAfterLogin(location.pathname + location.search + location.hash);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Direct URL Redirect Helper for Merchant OS & Admin
const ExternalRedirect = ({ url }) => {
  const { isHindi } = useLanguage();
  React.useEffect(() => {
    window.location.href = url;
  }, [url]);

  return (
    <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-primary)' }}>
      <LoadingSpinner message={isHindi ? "दुकानदार डैशबोर्ड पर भेजा जा रहा है..." : "Redirecting to ShopSilo Merchant OS..."} fullScreen />
      <p style={{ marginTop: '20px', color: 'var(--text-secondary)' }}>
        {isHindi ? 'यदि स्वतः रीडायरेक्ट नहीं होता है, तो ' : 'If not redirected automatically, '}
        <a href={url} style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>
          {isHindi ? 'यहाँ क्लिक करें' : 'click here'}
        </a>
      </p>
    </div>
  );
};

function App() {
  const [showSplash, setShowSplash] = React.useState(() => shouldShowCustomerSplash());

  React.useEffect(() => {
    preloadAllCustomerRoutes();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <LocationProvider>
              <SavedProvider>
                <CartProvider>
                  <BrowserRouter>
                    <RouteSessionKeeper />
                    <CartDrawer />
                    <CheckoutModal />
                    <OfflineBanner />
                    <FloatingCartBar />
                    <PWAInstallBanner />
                    {showSplash && <CustomerSplashScreen onComplete={() => setShowSplash(false)} />}
                    <Suspense fallback={<LoadingSpinner fullScreen />}>
                      <Routes>
                        {/* Public Store Discovery, Deals & Shopping */}
                        <Route path="/" element={<ExploreShopsScreen />} />
                        <Route path="/explore" element={<ExploreShopsScreen />} />
                        <Route path="/deals" element={<DealsScreen />} />
                        <Route path="/saved" element={<SavedScreen />} />
                        <Route path="/shop/:slug" element={<StorefrontScreen />} />
                        <Route path="/shop/:slug/product/:productId" element={<ProductDetailScreen />} />
                        <Route path="/product/:productId" element={<ProductDetailScreen />} />

                        {/* Customer Pickups & Orders */}
                        <Route
                          path="/reservations"
                          element={
                            <ProtectedCustomerRoute>
                              <ReservationsScreen />
                            </ProtectedCustomerRoute>
                          }
                        />

                        {/* Customer Khata Passbook & Udhar */}
                        <Route
                          path="/khata"
                          element={
                            <ProtectedCustomerRoute>
                              <CustomerKhataScreen />
                            </ProtectedCustomerRoute>
                          }
                        />

                        {/* Customer Profile */}
                        <Route
                          path="/profile"
                          element={
                            <ProtectedCustomerRoute>
                              <CustomerProfileScreen />
                            </ProtectedCustomerRoute>
                          }
                        />

                        {/* Auth Routes */}
                        <Route path="/login" element={<LoginScreen />} />
                        <Route path="/register" element={<RegisterScreen />} />
                        <Route path="/reset-password" element={<ResetPasswordScreen />} />

                        {/* Merchant OS & Dashboard Redirects */}
                        <Route path="/dashboard" element={<ExternalRedirect url="https://shop.shopsilo.in/merchant" />} />
                        <Route path="/merchant" element={<ExternalRedirect url="https://shop.shopsilo.in/merchant" />} />
                        <Route path="/merchant/*" element={<ExternalRedirect url="https://shop.shopsilo.in/merchant" />} />
                        <Route path="/seller" element={<ExternalRedirect url="https://shop.shopsilo.in/merchant" />} />
                        <Route path="/pos" element={<ExternalRedirect url="https://shop.shopsilo.in/pos" />} />
                        <Route path="/inventory" element={<ExternalRedirect url="https://shop.shopsilo.in/inventory" />} />
                        <Route path="/expenses" element={<ExternalRedirect url="https://shop.shopsilo.in/expenses" />} />

                        {/* Admin Portal Redirects */}
                        <Route path="/admin" element={<ExternalRedirect url="https://admin.shopsilo.in" />} />
                        <Route path="/admin/*" element={<ExternalRedirect url="https://admin.shopsilo.in" />} />

                        {/* 404 Dedicated Not Found Screen */}
                        <Route path="*" element={<NotFoundScreen />} />
                      </Routes>
                    </Suspense>
                  </BrowserRouter>
                </CartProvider>
              </SavedProvider>
            </LocationProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
