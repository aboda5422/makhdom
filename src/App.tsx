import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/contexts/CartContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { BranchProvider } from "@/contexts/BranchContext";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import { AdminAuthedShell } from "@/components/admin/AdminLayout";
import Index from "./pages/Index";
import CategoriesPage from "./pages/CategoriesPage";
import CategoryPage from "./pages/CategoryPage";
import CartPage from "./pages/CartPage";
import ServiceCheckoutPage from "./pages/ServiceCheckoutPage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import NotFound from "./pages/NotFound";
import CustomerComplaintsPage from "./pages/CustomerComplaintsPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsPage from "./pages/TermsPage";
import PaymentPage from "./pages/PaymentPage";
import PaymentResultPage from "./pages/PaymentResultPage";
import UnsubscribePage from "./pages/UnsubscribePage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import RouteTracker from "./components/RouteTracker";
import ScrollToTop from "./components/ScrollToTop";
import MobileBottomNav from "./components/layout/MobileBottomNav";
import MobileSwipeNavigation from "./components/layout/MobileSwipeNavigation";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";
import AdminComplaintsPage from "./pages/admin/AdminComplaintsPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminDriversPage from "./pages/admin/AdminDriversPage";
import AdminBranchesPage from "./pages/admin/AdminBranchesPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import AdminDeliverySettingsPage from "./pages/admin/AdminDeliverySettingsPage";
import AdminSalesPage from "./pages/admin/AdminSalesPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminCustomersPage from "./pages/admin/AdminCustomersPage";
import AdminAnnouncementsPage from "./pages/admin/AdminAnnouncementsPage";
import AdminHeroSlidesPage from "./pages/admin/AdminHeroSlidesPage";
import AdminPaymentsPage from "./pages/admin/AdminPaymentsPage";
import AdminEmailLogsPage from "./pages/admin/AdminEmailLogsPage";
// Technician pages (was driver/courier)
import TechnicianLoginPage from "./pages/technician/TechnicianLoginPage";
import TechnicianDashboard from "./pages/technician/TechnicianDashboard";
import TechnicianOrdersPage from "./pages/technician/TechnicianOrdersPage";
import TechnicianOrderDetailPage from "./pages/technician/TechnicianOrderDetailPage";
import TechnicianHistoryPage from "./pages/technician/TechnicianHistoryPage";
import TechnicianEarningsPage from "./pages/technician/TechnicianEarningsPage";
import TechnicianProfilePage from "./pages/technician/TechnicianProfilePage";
// Subcontractor pages
import SubcontractorLoginPage from "./pages/subcontractor/SubcontractorLoginPage";
import SubcontractorDashboard from "./pages/subcontractor/SubcontractorDashboard";
import SubcontractorOrdersPage from "./pages/subcontractor/SubcontractorOrdersPage";
import SubcontractorTechniciansPage from "./pages/subcontractor/SubcontractorTechniciansPage";
import SubcontractorEarningsPage from "./pages/subcontractor/SubcontractorEarningsPage";
import SubcontractorProfilePage from "./pages/subcontractor/SubcontractorProfilePage";
import SubcontractorRegisterPage from "./pages/subcontractor/SubcontractorRegisterPage";
import RegionPickerDialog from "./components/branch/RegionPickerDialog";

const queryClient = new QueryClient();

const AdminAuthedLayout = () => (
  <AdminAuthProvider>
    <AdminAuthedShell>
      <Outlet />
    </AdminAuthedShell>
  </AdminAuthProvider>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <BranchProvider>
          <CartProvider>
          <ScrollToTop />
          <RouteTracker />
          <Routes>
            {/* Customer Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/category/:id" element={<CategoryPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<ServiceCheckoutPage />} />
            <Route path="/product/:id" element={<Navigate to="/categories" replace />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/order/:id" element={<OrderTrackingPage />} />
            <Route path="/complaints" element={<CustomerComplaintsPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/pay/:orderId" element={<PaymentPage />} />
            <Route path="/payment-result" element={<PaymentResultPage />} />
            <Route path="/unsubscribe" element={<UnsubscribePage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route element={<AdminAuthedLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
            <Route path="/admin/customers" element={<AdminCustomersPage />} />
            <Route path="/admin/announcements" element={<AdminAnnouncementsPage />} />
            <Route path="/admin/hero" element={<AdminHeroSlidesPage />} />
            <Route path="/admin/drivers" element={<AdminDriversPage />} />
            <Route path="/admin/branches" element={<AdminBranchesPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/delivery" element={<AdminDeliverySettingsPage />} />
            <Route path="/admin/sales" element={<AdminSalesPage />} />
            <Route path="/admin/payments" element={<AdminPaymentsPage />} />
            <Route path="/admin/email-logs" element={<AdminEmailLogsPage />} />
            <Route path="/admin/tracking" element={<Navigate to="/admin/drivers" replace />} />
            <Route path="/admin/wallets" element={<Navigate to="/admin/drivers" replace />} />
            </Route>

            {/* Technician Routes (field worker) */}
            <Route path="/technician/login" element={<TechnicianLoginPage />} />
            <Route path="/technician" element={<TechnicianDashboard />} />
            <Route path="/technician/orders" element={<TechnicianOrdersPage />} />
            <Route path="/technician/order/:id" element={<TechnicianOrderDetailPage />} />
            <Route path="/technician/history" element={<TechnicianHistoryPage />} />
            <Route path="/technician/earnings" element={<TechnicianEarningsPage />} />
            <Route path="/technician/profile" element={<TechnicianProfilePage />} />
            {/* Legacy driver routes → technician */}
            <Route path="/driver/login" element={<Navigate to="/technician/login" replace />} />
            <Route path="/driver/*" element={<Navigate to="/technician" replace />} />

            {/* Subcontractor Routes */}
            <Route path="/subcontractor/login" element={<SubcontractorLoginPage />} />
            <Route path="/subcontractor/register" element={<SubcontractorRegisterPage />} />
            <Route path="/subcontractor" element={<SubcontractorDashboard />} />
            <Route path="/subcontractor/orders" element={<SubcontractorOrdersPage />} />
            <Route path="/subcontractor/technicians" element={<SubcontractorTechniciansPage />} />
            <Route path="/subcontractor/earnings" element={<SubcontractorEarningsPage />} />
            <Route path="/subcontractor/profile" element={<SubcontractorProfilePage />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
          <MobileBottomNav />
          <MobileSwipeNavigation />
          <RegionPickerDialog />
          </CartProvider>
          </BranchProvider>
        </BrowserRouter>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
