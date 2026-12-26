import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { applyThemeToDocument, useThemeStore } from "./store/themeStore";

const LandingPage = lazy(() =>
  import("./pages/LandingPage").then((m) => ({ default: m.LandingPage }))
);
const MarketplacePage = lazy(() =>
  import("./pages/MarketplacePage").then((m) => ({ default: m.MarketplacePage }))
);
const ListingDetailPage = lazy(() =>
  import("./pages/ListingDetailPage").then((m) => ({ default: m.ListingDetailPage }))
);
const PropertiesPage = lazy(() =>
  import("./pages/PropertiesPage").then((m) => ({ default: m.PropertiesPage }))
);
const LandlordProfilePage = lazy(() =>
  import("./pages/LandlordProfilePage").then((m) => ({ default: m.LandlordProfilePage }))
);
const LandlordTenantsPage = lazy(() =>
  import("./pages/LandlordTenantsPage").then((m) => ({ default: m.LandlordTenantsPage }))
);
const MessagesPage = lazy(() =>
  import("./pages/MessagesPage").then((m) => ({ default: m.MessagesPage }))
);
const VisitsPage = lazy(() =>
  import("./pages/VisitsPage").then((m) => ({ default: m.VisitsPage }))
);
const ApplicationsPage = lazy(() =>
  import("./pages/ApplicationsPage").then((m) => ({ default: m.ApplicationsPage }))
);
const AgreementsPage = lazy(() =>
  import("./pages/AgreementsPage").then((m) => ({ default: m.AgreementsPage }))
);
const TenancyOpsPage = lazy(() =>
  import("./pages/TenancyOpsPage").then((m) => ({ default: m.TenancyOpsPage }))
);
const MaintenancePage = lazy(() =>
  import("./pages/MaintenancePage").then((m) => ({ default: m.MaintenancePage }))
);
const AIAssistantPage = lazy(() =>
  import("./pages/AIAssistantPage").then((m) => ({ default: m.AIAssistantPage }))
);
const NotificationsPage = lazy(() =>
  import("./pages/NotificationsPage").then((m) => ({ default: m.NotificationsPage }))
);
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import("./pages/RegisterPage").then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import("./pages/ForgotPasswordPage").then((m) => ({ default: m.ForgotPasswordPage }))
);
const SavedPropertiesPage = lazy(() =>
  import("./pages/SavedPropertiesPage").then((m) => ({ default: m.SavedPropertiesPage }))
);
const TenantProfilePage = lazy(() =>
  import("./pages/TenantProfilePage").then((m) => ({ default: m.TenantProfilePage }))
);

const queryClient = new QueryClient();

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#243B64] border-t-[#10B981]" />
    </div>
  );
}

export function App() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/discover" element={<MarketplacePage />} />
              <Route path="/listings/:listingId" element={<ListingDetailPage />} />

              {/* Auth */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ForgotPasswordPage />} />

              {/* Tenant Saved Properties & Profile */}
              <Route path="/saved-properties" element={<SavedPropertiesPage />} />
              <Route path="/tenant/saved-properties" element={<SavedPropertiesPage />} />
              <Route path="/tenant/profile" element={<TenantProfilePage />} />
              <Route path="/tenant/settings" element={<TenantProfilePage />} />

              {/* Redirect legacy dashboard/overview routes */}
              <Route path="/dashboard" element={<Navigate to="/marketplace" replace />} />
              <Route path="/tenant/dashboard" element={<Navigate to="/marketplace" replace />} />
              <Route path="/landlord/dashboard" element={<Navigate to="/properties" replace />} />
              <Route path="/broker/dashboard" element={<Navigate to="/properties" replace />} />

              {/* Landlord */}
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/landlord/properties" element={<PropertiesPage />} />
              <Route path="/landlord/properties/new" element={<PropertiesPage />} />
              <Route path="/landlord/profile" element={<LandlordProfilePage />} />
              <Route path="/landlord/tenants" element={<LandlordTenantsPage />} />

              {/* Lifecycle Operations */}
              <Route path="/applications" element={<ApplicationsPage />} />
              <Route path="/tenant/applications" element={<ApplicationsPage />} />
              <Route path="/landlord/applications" element={<ApplicationsPage />} />

              <Route path="/agreements" element={<AgreementsPage />} />
              <Route path="/tenant/agreements" element={<AgreementsPage />} />
              <Route path="/landlord/agreements" element={<AgreementsPage />} />

              <Route path="/tenancy" element={<TenancyOpsPage />} />
              <Route path="/tenant/rental" element={<TenancyOpsPage />} />
              <Route path="/tenant/payments" element={<TenancyOpsPage />} />
              <Route path="/landlord/finances" element={<TenancyOpsPage />} />

              <Route path="/maintenance" element={<MaintenancePage />} />
              <Route path="/tenant/maintenance" element={<MaintenancePage />} />
              <Route path="/landlord/maintenance" element={<MaintenancePage />} />

              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/tenant/messages" element={<MessagesPage />} />
              <Route path="/landlord/messages" element={<MessagesPage />} />
              <Route path="/broker/messages" element={<MessagesPage />} />

              <Route path="/visits" element={<VisitsPage />} />
              <Route path="/broker/visits" element={<VisitsPage />} />

              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/tenant/notifications" element={<NotificationsPage />} />
              <Route path="/landlord/notifications" element={<NotificationsPage />} />

              <Route path="/ai" element={<AIAssistantPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QueryClientProvider>
    </MotionConfig>
  );
}

export default App;
