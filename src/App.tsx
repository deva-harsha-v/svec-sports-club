import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { AuthProvider } from './context/AuthContext';
import { SportsClubProvider } from './context/SportsClubContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { ErrorBoundary } from './components/common/ErrorBoundary';

// Lazy-loaded heavy modals & pages for route-based code splitting
const LiveMatchModal = lazy(() =>
  import('./components/tournaments/LiveMatchModal').then((m) => ({ default: m.LiveMatchModal }))
);
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const SportsPage = lazy(() => import('./pages/SportsPage').then((m) => ({ default: m.SportsPage })));
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })));
const TournamentsPage = lazy(() =>
  import('./pages/TournamentsPage').then((m) => ({ default: m.TournamentsPage }))
);
const LiveScoresPage = lazy(() =>
  import('./pages/LiveScoresPage').then((m) => ({ default: m.LiveScoresPage }))
);
const TournamentDetailPage = lazy(() =>
  import('./pages/TournamentDetailPage').then((m) => ({ default: m.TournamentDetailPage }))
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const SelectionTrialsPage = lazy(() =>
  import('./pages/SelectionTrialsPage').then((m) => ({ default: m.SelectionTrialsPage }))
);
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const QrScannerPage = lazy(() => import('./pages/QrScannerPage').then((m) => ({ default: m.QrScannerPage })));
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfServicePage = lazy(() =>
  import('./pages/TermsOfServicePage').then((m) => ({ default: m.TermsOfServicePage }))
);
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#B8FF3D] border-t-transparent" />
  </div>
);

// Helper to scroll window to top on route navigation
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Public Student / Campus Layout
const PublicLayout: React.FC = () => {
  const [activeMatchModalId, setActiveMatchModalId] = useState<string | null>(null);
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const isHome = pathname === '/';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${
      isLight ? 'bg-[#F1F5F9] text-[#0F172A]' : 'bg-[#070A0F] text-[#F5F7FA]'
    }`}>
      <ScrollToTop />

      {/* Main Floating Rounded Header */}
      <Navbar />

      {/* Routes Viewport */}
      <main className={`flex-grow ${isHome ? 'pt-0' : 'pt-20 sm:pt-24'}`}>
        <ErrorBoundary fallbackTitle="Unable to display this page">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/sports" element={<SportsPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/tournaments" element={<TournamentsPage />} />
          <Route path="/live-scores" element={<LiveScoresPage />} />
          <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/trials" element={<SelectionTrialsPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />

          {/* 404 Catch-All Route */}
          <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      {/* Public Footer */}
      <Footer />

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav />

      {/* Match Center Modal */}
      {activeMatchModalId && (
        <Suspense fallback={null}>
          <LiveMatchModal
            matchId={activeMatchModalId}
            onClose={() => setActiveMatchModalId(null)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeProvider>
            <AuthProvider>
              <SportsClubProvider>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                {/* Dedicated Login Portal */}
                <Route path="/login" element={<LoginPage />} />

                {/* Dedicated Student Portal (No Public Header) */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute requiredRole="member">
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student"
                  element={
                    <ProtectedRoute requiredRole="member">
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Dedicated Live QR Scanner Route */}
                <Route
                  path="/admin/scan"
                  element={
                    <ProtectedRoute requiredRole={['admin', 'coach']}>
                      <QrScannerPage />
                    </ProtectedRoute>
                  }
                />

                {/* Dedicated Admin Portal - completely isolated from PublicLayout */}
                <Route
                  path="/admin/*"
                  element={
                    <ProtectedRoute requiredRole={['admin', 'coach']}>
                      <AdminPage />
                    </ProtectedRoute>
                  }
                />

                {/* Public Student & Athletic Portal */}
                <Route path="/*" element={<PublicLayout />} />
                  </Routes>
                </Suspense>
              </SportsClubProvider>
            </AuthProvider>
          </ThemeProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
