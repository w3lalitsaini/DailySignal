import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Navbar } from "@/components/layout/Navbar";
import { PopupVideoAd } from "@/components/ads/PopupVideoAd";
import { ReaderControlsModal } from "@/components/reader/ReaderControlsModal";
import { ToastContainer } from "@/components/ui/Toast";
import { AuthProvider } from "@/context/AuthContext";
import { BookmarkProvider } from "@/context/BookmarkContext";
import { ConsentProvider } from "@/context/ConsentContext";
import { ReaderPreferencesProvider } from "@/context/ReaderPreferencesContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { ThemeProvider } from "@/context/ThemeContext";

const HomePage = lazy(() => import("@/pages/HomePage"));
const ArticlesPage = lazy(() => import("@/pages/ArticlesPage"));
const ArticleDetailPage = lazy(() => import("@/pages/ArticleDetailPage"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const TagPage = lazy(() => import("@/pages/TagPage"));
const TrendingPage = lazy(() => import("@/pages/TrendingPage"));
const SearchPage = lazy(() => import("@/pages/SearchPage"));
const BookmarksPage = lazy(() => import("@/pages/BookmarksPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const AccountPage = lazy(() => import("@/pages/AccountPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));

const PrivacyPage = lazy(() => import("@/pages/LegalPages").then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import("@/pages/LegalPages").then((m) => ({ default: m.TermsPage })));
const DisclaimerPage = lazy(() => import("@/pages/LegalPages").then((m) => ({ default: m.DisclaimerPage })));
const CookiesPage = lazy(() => import("@/pages/LegalPages").then((m) => ({ default: m.CookiesPage })));
const NotFoundPage = lazy(() => import("@/pages/LegalPages").then((m) => ({ default: m.NotFoundPage })));

const NewsletterConfirmPage = lazy(() =>
  import("@/pages/NewsletterPages").then((m) => ({ default: m.NewsletterConfirmPage }))
);
const NewsletterUnsubscribePage = lazy(() =>
  import("@/pages/NewsletterPages").then((m) => ({ default: m.NewsletterUnsubscribePage }))
);

const LoginPage = lazy(() => import("@/pages/AuthPages").then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import("@/pages/AuthPages").then((m) => ({ default: m.RegisterPage })));
const VerifyEmailPage = lazy(() => import("@/pages/AuthPages").then((m) => ({ default: m.VerifyEmailPage })));
const ForgotPasswordPage = lazy(() =>
  import("@/pages/AuthPages").then((m) => ({ default: m.ForgotPasswordPage }))
);
const ResetPasswordPage = lazy(() =>
  import("@/pages/AuthPages").then((m) => ({ default: m.ResetPasswordPage }))
);

function RouteFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-[#57534e] dark:text-[#8b949e]">
      Loading...
    </div>
  );
}

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, search]);
  return null;
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0">
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
      <CookieBanner />
      <PopupVideoAd />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ConsentProvider>
        <SettingsProvider>
          <AuthProvider>
            <BookmarkProvider>
              <ReaderPreferencesProvider>
                <BrowserRouter>
                  <ScrollToTop />
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      {/* Separate Distraction-Free Auth System (No Header or Footer) */}
                      <Route element={<AuthLayout />}>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/verify-email" element={<VerifyEmailPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                      </Route>

                      {/* Dedicated Admin CMS Shell */}
                      <Route path="/admin" element={<AdminPage />} />

                      {/* Public Editorial & Reader Routes */}
                      <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/articles" element={<ArticlesPage />} />
                        <Route path="/article/:slug" element={<ArticleDetailPage />} />
                        <Route path="/category/:slug" element={<CategoryPage />} />
                        <Route path="/tag/:tag" element={<TagPage />} />
                        <Route path="/search" element={<SearchPage />} />
                        <Route path="/trending" element={<TrendingPage />} />
                        <Route path="/bookmarks" element={<BookmarksPage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/privacy" element={<PrivacyPage />} />
                        <Route path="/terms" element={<TermsPage />} />
                        <Route path="/disclaimer" element={<DisclaimerPage />} />
                        <Route path="/cookies" element={<CookiesPage />} />
                        <Route path="/newsletter/confirm" element={<NewsletterConfirmPage />} />
                        <Route path="/newsletter/unsubscribe" element={<NewsletterUnsubscribePage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>
                    </Routes>
                  </Suspense>
                  <ReaderControlsModal />
                  <ToastContainer />
                </BrowserRouter>
              </ReaderPreferencesProvider>
            </BookmarkProvider>
          </AuthProvider>
        </SettingsProvider>
      </ConsentProvider>
    </ThemeProvider>
  );
}
