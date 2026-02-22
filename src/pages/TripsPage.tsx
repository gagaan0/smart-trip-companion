import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Calendar, Hotel, Plane, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type Trip = {
  id: string;
  type: "hotel" | "transport";
  title: string;
  date: string;
  status: string;
  cost: string;
};

const TripsPage = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchTrips = async () => {
      const [{ data: hotelBookings }, { data: travelBookings }] = await Promise.all([
        supabase
          .from("hotel_bookings")
          .select("id, status, check_in, check_out, total_price, hotels(name)")
          .eq("customer_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("travel_bookings")
          .select("id, status, total_price, created_at, travel_services(name, origin, destination, departure_date)")
          .eq("customer_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      const merged: Trip[] = [];

      hotelBookings?.forEach((b: any) => {
        merged.push({
          id: b.id,
          type: "hotel",
          title: `${b.hotels?.name ?? "Hotel"} (${b.check_in} → ${b.check_out})`,
          date: b.check_in,
          status: b.status,
          cost: `$${b.total_price}`,
        });
      });

      travelBookings?.forEach((b: any) => {
        const s = b.travel_services;
        merged.push({
          id: b.id,
          type: "transport",
          title: s ? `${s.origin ?? "?"} → ${s.destination ?? "?"}` : "Transport",
          date: s?.departure_date ?? b.created_at?.slice(0, 10),
          status: b.status,
          cost: `$${b.total_price}`,
        });
      });

      merged.sort((a, b) => (b.date > a.date ? 1 : -1));
      setTrips(merged);
      setLoading(false);
    };
    fetchTrips();
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">My Trips</h1>
        <p className="text-muted-foreground mb-8">Your booking history and past stays</p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-20">
            <Plane className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No trips yet. Start booking to see them here!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {trips.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    {t.type === "hotel" ? (
                      <Hotel className="h-5 w-5 text-primary" />
                    ) : (
                      <Plane className="h-5 w-5 text-primary" />
                    )}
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
                  <div className={`text-xs capitalize ${t.status === "confirmed" || t.status === "completed" ? "text-success" : "text-warning"}`}>{t.status}</div>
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
