import Navbar from "@/components/Navbar";
import { Bot, Plane, Hotel, MapPin, Calendar, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

const BookingPage = () => {
  const { user } = useAuth();

  const { data: hotelBookings = [] } = useQuery({
    queryKey: ["hotel-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hotel_bookings")
        .select("*, hotels(name)")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  const { data: travelBookings = [] } = useQuery({
    queryKey: ["travel-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("travel_bookings")
        .select("*, travel_services(name, origin, destination, transport_type)")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  const allBookings = [
    ...hotelBookings.map(b => ({
      id: b.id,
      title: (b as any).hotels?.name || "Hotel Stay",
      date: `${b.check_in} – ${b.check_out}`,
      mode: "Hotel",
      status: b.status,
      icon: Hotel,
    })),
    ...travelBookings.map(b => ({
      id: b.id,
      title: (b as any).travel_services
        ? `${(b as any).travel_services.origin} → ${(b as any).travel_services.destination}`
        : "Travel",
      date: new Date(b.created_at).toLocaleDateString(),
      mode: (b as any).travel_services?.transport_type || "Transport",
      status: b.status,
      icon: Plane,
    })),
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">Booking</h1>
        <p className="text-muted-foreground mb-8">Plan your trip with AI-powered itinerary generation</p>

        {/* AI Itinerary CTA */}
        <div className="rounded-xl bg-card border border-border p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">AI Itinerary Generator</h2>
              <p className="text-sm text-muted-foreground">Ask the AI assistant to plan your perfect trip</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="hero" asChild>
              <Link to="/customer/assistant"><Bot className="h-4 w-4 mr-2" /> Chat with AI</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/customer/hotels"><Hotel className="h-4 w-4 mr-2" /> Browse Hotels</Link>
            </Button>
          </div>
        </div>

        {/* Bookings List */}
        <h2 className="font-display text-xl font-semibold mb-4">Your Bookings</h2>
        {allBookings.length === 0 ? (
          <div className="text-center py-12">
            <Plane className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No bookings yet. Browse hotels to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {allBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
                <div className="flex items-center gap-3">
                  <b.icon className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium text-sm">{b.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {b.mode} · {b.date}
                    </div>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                  b.status === "confirmed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                }`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default BookingPage;
