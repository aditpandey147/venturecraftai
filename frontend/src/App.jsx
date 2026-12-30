// App.jsx
import React from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { AIProfitProvider } from "./context/AIProfitContext";
import PrivateRoute from "./components/features/PrivateRoute";
import FeatureRoute from "./components/features/FeatureRoute"; // 👈 NEW
import HomeNavbar from "./components/HomeNavbar";
import Footer from "./components/Footer";

import ImpersonationBanner from "./components/ImpersonationBanner";

// Auth
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Subscription from "./pages/auth/Subscription";

// Pages
import Dashboard from "./pages/Dashboard";
import NicheExplorer from "./pages/NicheExplorer";
import BusinessKitCreator from "./pages/BusinessKitCreator";
import AIDesignStudio from "./pages/AIDesignStudio";
import ProductStudio from "./pages/ProductStudio";
import TemplateLibrary from "./pages/TemplateLibrary";
import MyProjects from "./pages/MyProjects";
import ProductStudioCreate from "./pages/ProductStudioCreate";
import SellingHub from "./pages/SellingHub";

//oto
import Unlimited from "./pages/otos/Unlimited";
import MarketplaceMastery from "./pages/otos/MarketplaceMastery";

// Admin
import AdminDashboard from "./pages/admin/Dashboard";

// Agency
import Agency from "./pages/agency/Agency";

import VisualLibraryPage from "./components/dfy/VisualLibraryPage";
import VideoLibraryPage from "./components/dfy/VideoLibraryPage";

// OTOs
import ClientProfitFinder from "./pages/otos/ClientProfitFinder";
import TrafficMarketingSilver from "./pages/otos/TrafficMarketingSilver";
import SalesPageStudio from "./pages/otos/SalesPageStudio";
import DFYDigitalEmpireSilver from "./pages/otos/DFYDigitalEmpireSilver";
import Reseller from "./pages/otos/Reseller";
import AIRanker from "./pages/ranker/AIRanker";
import AIRankerChat from "./pages/ranker/AIRankerChat";

// Support
import Training from "./pages/support/Training";
import Support from "./pages/support/Support";
import Settings from "./pages/Settings";

// 👇 NEW
import UpgradeRequired from "./pages/features/UpgradeRequired";

// ================================================================
// Layout — unchanged
// ================================================================
const Layout = ({ children }) => {
  const location = useLocation();

  const dashboardPages = [
    "/dashboard",
    "/niche-explorer",
    "/admin/dashboard",
    "/business-kit-creator",
    "/design-studio",
    "/product-studio",
    "/template-library",
    "/selling-hub",
    "/my-projects",
    "/unlimited",
    "/marketplace-mastery",
    "/client-profit-finder",
    "/traffic-marketing",
    "/sales-page-studio",
    "/dfy-empire",
    "/training",
    "/support",
    "/ai-ranker",
    "/settings",
    "/subscription",
    "/reseller",
    "/agency",
    "/upgrade-required", // 👈 NEW — dashboard-style (has Sidebar)
  ];

  const isDashboardPage =
    dashboardPages.includes(location.pathname) ||
    location.pathname.startsWith("/ai-profit-machine/chat/") ||
    location.pathname.startsWith("/ai-ranker/chat/") ||
    location.pathname.startsWith("/products/") ||
    location.pathname.startsWith("/templates/") ||
    location.pathname.startsWith("/mystery/") ||
    location.pathname.startsWith("/create-mystery") ||
    location.pathname.startsWith("/product-studio/create/");

  const authPages = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ];
  const isAuthPage =
    authPages.includes(location.pathname) ||
    location.pathname.startsWith("/reset-password/");

  return (
    <>
      {!isDashboardPage && !isAuthPage && <HomeNavbar />}
      <div className={!isDashboardPage && !isAuthPage ? "pt-14" : ""}>
        {children}
      </div>
      {!isDashboardPage && !isAuthPage && <Footer />}
    </>
  );
};

// ================================================================
// App
// ================================================================
function App() {
  return (
    <AuthProvider>
      <AIProfitProvider>
        <Toaster position="top-right" />
        <ImpersonationBanner />
        <Layout>
          <Routes>
            {/* Root redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* ==================== Auth Routes ==================== */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/support" element={<Support />} />

            {/* ==================== Admin ==================== */}
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />

            {/* ==================== Free Routes (auth only) ==================== */}
            {/* ─── Baseline routes (Free / FE — always available) ─── */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/niche-explorer"
              element={
                <PrivateRoute>
                  <NicheExplorer />
                </PrivateRoute>
              }
            />

            <Route
              path="/design-studio"
              element={
                <PrivateRoute>
                  <AIDesignStudio />
                </PrivateRoute>
              }
            />

            <Route
              path="/business-kit-creator"
              element={
                <PrivateRoute>
                  <BusinessKitCreator />
                </PrivateRoute>
              }
            />

            <Route
              path="/product-studio"
              element={
                <PrivateRoute>
                  <ProductStudio />
                </PrivateRoute>
              }
            />

            <Route
              path="/template-library"
              element={
                <PrivateRoute>
                  <TemplateLibrary />
                </PrivateRoute>
              }
            />

            <Route
              path="/my-projects"
              element={
                <PrivateRoute>
                  <MyProjects />
                </PrivateRoute>
              }
            />

            <Route
              path="/product-studio/create/:type"
              element={
                <PrivateRoute>
                  <ProductStudioCreate />
                </PrivateRoute>
              }
            />

            <Route
              path="/selling-hub"
              element={
                <PrivateRoute>
                  <SellingHub />
                </PrivateRoute>
              }
            />

            {/* ─── OTO 1 & 2 — Unlimited Silver & Gold ─── */}
            <Route
              path="/unlimited"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="Unlimited">
                    <Unlimited />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 3 & 4 — AI Marketplace Mastery ─── */}
            <Route
              path="/marketplace-mastery"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="MarketplaceMastery">
                    <MarketplaceMastery />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 5 — AI Client Profit Finder ─── */}
            <Route
              path="/client-profit-finder"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="ClientProfitFinder">
                    <ClientProfitFinder />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 6 — AI Traffic & Marketing ─── */}
            <Route
              path="/traffic-marketing"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="TrafficMarketingSilver">
                    <TrafficMarketingSilver />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 7 & 8 — AI Sales Page Studio ─── */}
            <Route
              path="/sales-page-studio"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="SalesPageStudio">
                    <SalesPageStudio />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 9 & 10 — DFY Digital Empire ─── */}
            <Route
              path="/dfy-empire"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="DFYDigitalEmpireSilver">
                    <DFYDigitalEmpireSilver />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 11 — Agency License ─── */}
            <Route
              path="/agency"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="agencyLicense">
                    <Agency />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ─── OTO 12 — Reseller License ─── */}
            <Route
              path="/reseller"
              element={
                <PrivateRoute>
                  <FeatureRoute feature="resellerLicense">
                    <Reseller />
                  </FeatureRoute>
                </PrivateRoute>
              }
            />

            {/* ==================== Other Protected ==================== */}
            <Route
              path="/subscription"
              element={
                <PrivateRoute>
                  <Subscription />
                </PrivateRoute>
              }
            />

            <Route
              path="/training"
              element={
                <PrivateRoute>
                  <Training />
                </PrivateRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <PrivateRoute>
                  <Settings />
                </PrivateRoute>
              }
            />

            {/* ==================== Upgrade Required Fallback ==================== */}
            <Route
              path="/upgrade-required"
              element={
                <PrivateRoute>
                  <UpgradeRequired />
                </PrivateRoute>
              }
            />
          </Routes>
        </Layout>
      </AIProfitProvider>
    </AuthProvider>
  );
}

export default App;
