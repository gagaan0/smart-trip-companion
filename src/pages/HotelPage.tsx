import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Hotel, Star, MapPin, Search, Loader2, CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

type HotelType = {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  description: string | null;
  rating: number | null;
  image_url: string | null;
};

type Room = {
  id: string;
  room_type: string;
  price_per_night: number;
  capacity: number | null;
  is_available: boolean | null;
};

const HotelPage = () => {
  const { user } = useAuth();
  const [hotels, setHotels] = useState<HotelType[]>([]);
  const [filtered, setFiltered] = useState<HotelType[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Booking state
  const [bookingHotel, setBookingHotel] = useState<HotelType | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [roomsLoading, setRoomsLoading] = useState(false);

  useEffect(() => {
    const fetchHotels = async () => {
      const { data } = await supabase.from("hotels").select("*").order("rating", { ascending: false });
      if (data) {
        setHotels(data);
        setFiltered(data);
      }
      setLoading(false);
    };
    fetchHotels();
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(hotels.filter((h) =>
      h.name.toLowerCase().includes(q) ||
      h.city?.toLowerCase().includes(q) ||
      h.country?.toLowerCase().includes(q)
    ));
  }, [search, hotels]);

  const openBooking = async (hotel: HotelType) => {
    setBookingHotel(hotel);
    setSelectedRoom(null);
    setCheckIn("");
    setCheckOut("");
    setRoomsLoading(true);
    const { data } = await supabase
      .from("rooms")
      .select("*")
      .eq("hotel_id", hotel.id)
      .eq("is_available", true);
    setRooms(data ?? []);
    setRoomsLoading(false);
  };

  const nights = checkIn && checkOut
    ? Math.max(0, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 0;

  const totalPrice = selectedRoom ? nights * selectedRoom.price_per_night : 0;

  const handleBooking = async () => {
    if (!user || !bookingHotel || !selectedRoom || !checkIn || !checkOut || nights <= 0) {
      toast.error("Please fill in all fields");
      return;
    }
    setBookingLoading(true);
    const { error } = await supabase.from("hotel_bookings").insert({
      customer_id: user.id,
      hotel_id: bookingHotel.id,
      room_id: selectedRoom.id,
      check_in: checkIn,
      check_out: checkOut,
      total_price: totalPrice,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Booking confirmed! 🎉");
      setBookingHotel(null);
    }
    setBookingLoading(false);
  };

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

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Hotel className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No hotels found{search ? " for your search" : ""}.</p>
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
                    <MapPin className="h-3.5 w-3.5" /> {[h.city, h.country].filter(Boolean).join(", ") || "Location TBD"}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {h.rating ? (
                        <>
                          <Star className="h-4 w-4 text-secondary fill-secondary" />
                          <span className="text-sm font-medium">{h.rating}</span>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">No rating yet</span>
                      )}
                    </div>
                  </div>
                  <Button variant="hero" size="sm" className="w-full mt-4" onClick={() => openBooking(h)}>
                    <CalendarDays className="h-4 w-4 mr-2" /> Book Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Booking Dialog */}
      <Dialog open={!!bookingHotel} onOpenChange={(o) => !o && setBookingHotel(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Book {bookingHotel?.name}</DialogTitle>
            <DialogDescription>Select dates and a room type to complete your booking.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium">Check-in</Label>
                <Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} min={new Date().toISOString().slice(0, 10)} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm font-medium">Check-out</Label>
                <Input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().slice(0, 10)} className="mt-1" />
              </div>
            </div>

            {roomsLoading ? (
              <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
            ) : rooms.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No rooms available for this hotel.</p>
            ) : (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Select Room</Label>
                {rooms.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRoom(r)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                      selectedRoom?.id === r.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                    }`}
                  >
                    <div className="text-left">
                      <div className="text-sm font-medium capitalize">{r.room_type}</div>
                      <div className="text-xs text-muted-foreground">Up to {r.capacity ?? 2} guests</div>
                    </div>
                    <div className="text-sm font-semibold">${r.price_per_night}/night</div>
                  </button>
                ))}
              </div>
            )}

            {nights > 0 && selectedRoom && (
              <div className="rounded-lg bg-muted p-3 text-center">
                <span className="text-sm text-muted-foreground">{nights} night{nights > 1 ? "s" : ""} × ${selectedRoom.price_per_night} = </span>
                <span className="text-lg font-bold">${totalPrice}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingHotel(null)}>Cancel</Button>
            <Button variant="hero" onClick={handleBooking} disabled={bookingLoading || !selectedRoom || nights <= 0}>
              {bookingLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              {bookingLoading ? "Booking..." : "Confirm Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HotelPage;
