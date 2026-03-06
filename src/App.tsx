import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Landing from "./pages/Landing";
import AuthLogin from "./pages/AuthLogin";
import AuthSignup from "./pages/AuthSignup";
import CustomerDashboard from "./pages/CustomerDashboard";
import VendorDashboard from "./pages/VendorDashboard";
import BookingPage from "./pages/BookingPage";
import HotelPage from "./pages/HotelPage";
import GuidePage from "./pages/GuidePage";
import BillingPage from "./pages/BillingPage";
import ProfilePage from "./pages/ProfilePage";
import TripsPage from "./pages/TripsPage";
import WeatherPage from "./pages/WeatherPage";
import EmergencyPage from "./pages/EmergencyPage";
import AssistantPage from "./pages/AssistantPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode; requiredRole?: "customer" | "vendor" }) => {
  const { user, loading, role } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;
  if (!user) return <Navigate to="/auth/login" replace />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === "vendor" ? "/vendor/dashboard" : "/customer/dashboard"} replace />;
  }
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth/login" element={<AuthLogin />} />
            <Route path="/auth/signup" element={<AuthSignup />} />
            <Route path="/customer/dashboard" element={<ProtectedRoute requiredRole="customer"><CustomerDashboard /></ProtectedRoute>} />
            <Route path="/customer/booking" element={<ProtectedRoute requiredRole="customer"><BookingPage /></ProtectedRoute>} />
            <Route path="/customer/hotels" element={<ProtectedRoute requiredRole="customer"><HotelPage /></ProtectedRoute>} />
            <Route path="/customer/guide" element={<ProtectedRoute requiredRole="customer"><GuidePage /></ProtectedRoute>} />
            <Route path="/customer/billing" element={<ProtectedRoute requiredRole="customer"><BillingPage /></ProtectedRoute>} />
            <Route path="/customer/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/customer/trips" element={<ProtectedRoute requiredRole="customer"><TripsPage /></ProtectedRoute>} />
            <Route path="/customer/weather" element={<WeatherPage />} />
            <Route path="/weather" element={<WeatherPage />} />
            <Route path="/customer/emergency" element={<ProtectedRoute requiredRole="customer"><EmergencyPage /></ProtectedRoute>} />
            <Route path="/customer/assistant" element={<ProtectedRoute requiredRole="customer"><AssistantPage /></ProtectedRoute>} />
            <Route path="/vendor/dashboard" element={<ProtectedRoute requiredRole="vendor"><VendorDashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
