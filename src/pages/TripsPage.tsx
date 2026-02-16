import Navbar from "@/components/Navbar";
import { Calendar, Hotel, Plane } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const TripsPage = () => {
  const { user } = useAuth();

  const { data: hotelBookings = [] } = useQuery({
    queryKey: ["hotel-bookings", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hotel_bookings")
        .select("*, hotels(name)")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false });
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
        .select("*, travel_services(name, origin, destination)")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const allTrips = [
    ...hotelBookings.map(b => ({
      type: "hotel" as const,
      icon: Hotel,
      title: (b as any).hotels?.name || "Hotel Stay",
      date: `${b.check_in} – ${b.check_out}`,
      status: b.status,
      cost: `$${b.total_price}`,
    })),
    ...travelBookings.map(b => ({
      type: "transport" as const,
      icon: Plane,
      title: (b as any).travel_services ? `${(b as any).travel_services.origin} → ${(b as any).travel_services.destination}` : "Travel",
      date: new Date(b.created_at).toLocaleDateString(),
      status: b.status,
      cost: `$${b.total_price}`,
    })),
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">My Trips</h1>
        <p className="text-muted-foreground mb-8">Your booking history and past stays</p>

        {allTrips.length === 0 ? (
          <div className="text-center py-16">
            <Plane className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No trips yet. Start by booking a hotel or transport!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {allTrips.map((t, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <t.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{t.title}</div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" /> {t.date}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{t.cost}</div>
                  <div className="text-xs text-success capitalize">{t.status}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default TripsPage;
