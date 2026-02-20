import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import {
  Plane, Hotel, Compass, CreditCard, Map, User, Shield, Bot,
  ArrowRight, Cloud, Calendar
} from "lucide-react";
import { Link } from "react-router-dom";

const modules = [
  { icon: Plane, title: "Booking", desc: "AI itineraries, transport booking & cost estimation", to: "/customer/booking", color: "text-primary" },
  { icon: Hotel, title: "Hotels", desc: "Discover, book & rate nearby hotels", to: "/customer/hotels", color: "text-secondary" },
  { icon: Compass, title: "Guide", desc: "AR monument explorer & multilingual audio guides", to: "/customer/guide", color: "text-primary" },
  { icon: CreditCard, title: "Billing", desc: "Payments, invoices & transaction history", to: "/customer/billing", color: "text-secondary" },
  { icon: Calendar, title: "My Trips", desc: "Booking history & past hotel stays", to: "/customer/trips", color: "text-primary" },
  { icon: User, title: "Profile", desc: "Manage your account & preferences", to: "/customer/profile", color: "text-secondary" },
  { icon: Cloud, title: "Weather", desc: "Real-time weather for your destination", to: "/customer/weather", color: "text-info" },
  { icon: Shield, title: "Emergency", desc: "Share location & contact emergency services", to: "/customer/emergency", color: "text-destructive" },
];

const CustomerDashboard = () => {
  const { user } = useAuth();
  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "Traveler";

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <div className="mb-10">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-muted-foreground text-lg">
            What would you like to explore today?
          </p>
        </div>

        {/* Quick action */}
        <div className="rounded-xl bg-gradient-hero p-6 mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-secondary/20 flex items-center justify-center">
              <Bot className="h-6 w-6 text-secondary" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-primary-foreground">AI Travel Assistant</h3>
              <p className="text-primary-foreground/70 text-sm">Ask anything about your next destination</p>
            </div>
          </div>
          <Link
            to="/customer/assistant"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary text-secondary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Chat Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Module Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((m) => (
            <Link
              key={m.title}
              to={m.to}
              className="group p-5 rounded-xl bg-card border border-border hover:shadow-elevated hover:border-primary/30 transition-all duration-300"
            >
              <m.icon className={`h-8 w-8 ${m.color} mb-3`} />
              <h3 className="font-display text-lg font-semibold mb-1">{m.title}</h3>
              <p className="text-muted-foreground text-sm">{m.desc}</p>
              <div className="mt-3 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                Open <ArrowRight className="h-3 w-3" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};

export default CustomerDashboard;
