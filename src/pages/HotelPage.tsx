import Navbar from "@/components/Navbar";
import { Hotel, Star, MapPin, Search, Calendar, Users, X, BedDouble } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const HotelPage = () => {
  const [search, setSearch] = useState("");
  const [selectedHotel, setSelectedHotel] = useState<string | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: hotels = [], isLoading } = useQuery({
    queryKey: ["hotels"],
    queryFn: async () => {
      const { data, error } = await supabase.from("hotels").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: rooms = [] } = useQuery({
    queryKey: ["rooms", selectedHotel],
    enabled: !!selectedHotel,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("hotel_id", selectedHotel!)
        .eq("is_available", true)
        .order("price_per_night");
      if (error) throw error;
      return data;
    },
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      if (!user || !selectedHotel || !selectedRoom || !checkIn || !checkOut) throw new Error("Missing fields");
      const room = rooms.find(r => r.id === selectedRoom);
      if (!room) throw new Error("Room not found");

      const nights = Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
      const totalPrice = nights * Number(room.price_per_night);

      const { data: booking, error: bookingError } = await supabase.from("hotel_bookings").insert({
        customer_id: user.id,
        hotel_id: selectedHotel,
        room_id: selectedRoom,
        check_in: checkIn,
        check_out: checkOut,
        total_price: totalPrice,
      }).select().single();
      if (bookingError) throw bookingError;

      const { error: billingError } = await supabase.from("billing").insert({
        customer_id: user.id,
        hotel_booking_id: booking.id,
        amount: totalPrice,
        status: "pending",
        invoice_number: `INV-${Date.now()}`,
      });
      if (billingError) throw billingError;

      return booking;
    },
    onSuccess: () => {
      toast({ title: "Booking confirmed! 🎉", description: "Check your Trips page for details." });
      setSelectedHotel(null);
      setSelectedRoom(null);
      setCheckIn("");
      setCheckOut("");
      queryClient.invalidateQueries({ queryKey: ["hotel-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["billing"] });
    },
    onError: (e: any) => {
      toast({ title: "Booking failed", description: e.message, variant: "destructive" });
    },
  });

  const filtered = hotels.filter(h =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    (h.city || "").toLowerCase().includes(search.toLowerCase())
  );

  const hotel = hotels.find(h => h.id === selectedHotel);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <h1 className="font-display text-3xl font-bold mb-2">Hotels</h1>
        <p className="text-muted-foreground mb-8">Discover and book the best hotels worldwide</p>

        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search hotels by name or location..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Loading hotels...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Hotel className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No hotels found. Vendors can add hotels from the vendor dashboard.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((h) => (
              <div key={h.id} className="rounded-xl bg-card border border-border overflow-hidden hover:shadow-elevated transition-all duration-300 group">
                <div className="h-40 bg-muted flex items-center justify-center">
                  {h.image_url ? (
                    <img src={h.image_url} alt={h.name} className="w-full h-full object-cover" />
                  ) : (
                    <Hotel className="h-12 w-12 text-muted-foreground" />
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-semibold mb-1">{h.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                    <MapPin className="h-3.5 w-3.5" /> {h.city}{h.country ? `, ${h.country}` : ""}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-secondary fill-secondary" />
                      <span className="text-sm font-medium">{Number(h.rating) || "New"}</span>
                    </div>
                  </div>
                  <Button
                    variant="hero"
                    size="sm"
                    className="w-full mt-4"
                    onClick={() => {
                      if (!user) {
                        toast({ title: "Please sign in", description: "You need an account to book.", variant: "destructive" });
                        return;
                      }
                      setSelectedHotel(h.id);
                    }}
                  >
                    Book Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Booking Modal */}
        {selectedHotel && hotel && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setSelectedHotel(null)}>
            <div className="bg-background rounded-2xl border border-border shadow-elevated max-w-lg w-full max-h-[85vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold">Book {hotel.name}</h2>
                <button onClick={() => setSelectedHotel(null)} className="p-1 rounded-lg hover:bg-muted transition-colors">
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Check-in</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="date" className="pl-10" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Check-out</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input type="date" className="pl-10" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} min={checkIn} />
                  </div>
                </div>
              </div>

              <h3 className="font-display text-lg font-semibold mb-3">Available Rooms</h3>
              {rooms.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4">No rooms available for this hotel.</p>
              ) : (
                <div className="space-y-2 mb-6">
                  {rooms.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedRoom(r.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        selectedRoom === r.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <BedDouble className="h-5 w-5 text-primary" />
                          <div>
                            <div className="font-medium text-sm capitalize">{r.room_type} {r.room_number ? `#${r.room_number}` : ""}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-2">
                              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {r.capacity} guests</span>
                              {r.description && <span>· {r.description}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-display font-bold text-primary">${Number(r.price_per_night)}</div>
                          <div className="text-xs text-muted-foreground">/ night</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {checkIn && checkOut && selectedRoom && (() => {
                const room = rooms.find(r => r.id === selectedRoom);
                const nights = Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
                const total = nights * Number(room?.price_per_night || 0);
                return (
                  <div className="rounded-xl bg-muted/50 p-4 mb-6">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">${Number(room?.price_per_night)} × {nights} nights</span>
                      <span className="font-semibold">${total.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })()}

              <Button
                variant="hero"
                className="w-full"
                disabled={!checkIn || !checkOut || !selectedRoom || bookMutation.isPending}
                onClick={() => bookMutation.mutate()}
              >
                {bookMutation.isPending ? "Booking..." : "Confirm Booking"}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default HotelPage;
