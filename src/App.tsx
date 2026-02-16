import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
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

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth/login" element={<AuthLogin />} />
            <Route path="/auth/signup" element={<AuthSignup />} />
            <Route path="/customer/dashboard" element={<CustomerDashboard />} />
            <Route path="/customer/booking" element={<BookingPage />} />
            <Route path="/customer/hotels" element={<HotelPage />} />
            <Route path="/customer/guide" element={<GuidePage />} />
            <Route path="/customer/billing" element={<BillingPage />} />
            <Route path="/customer/profile" element={<ProfilePage />} />
            <Route path="/customer/trips" element={<TripsPage />} />
            <Route path="/customer/weather" element={<WeatherPage />} />
            <Route path="/customer/emergency" element={<EmergencyPage />} />
            <Route path="/customer/assistant" element={<AssistantPage />} />
            <Route path="/vendor/dashboard" element={<VendorDashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
