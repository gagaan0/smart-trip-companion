import Navbar from "@/components/Navbar";
import {
  Hotel, Plus, CalendarCheck, DollarSign,
  Star, ArrowRight, TrendingUp, Users, X, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

const VendorDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [hotelName, setHotelName] = useState("");
  const [hotelCity, setHotelCity] = useState("");
  const [hotelCountry, setHotelCountry] = useState("");
  const [hotelDesc, setHotelDesc] = useState("");
  const [showAddRoom, setShowAddRoom] = useState<string | null>(null);
  const [roomType, setRoomType] = useState("standard");
  const [roomPrice, setRoomPrice] = useState("");
  const [roomCapacity, setRoomCapacity] = useState("2");
  const [roomNumber, setRoomNumber] = useState("");

  // Get vendor record
  const { data: vendor } = useQuery({
    queryKey: ["vendor", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("vendors").select("*").eq("profile_id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  // Get vendor's hotels
  const { data: hotels = [] } = useQuery({
    queryKey: ["vendor-hotels", vendor?.id],
    enabled: !!vendor,
    queryFn: async () => {
      const { data, error } = await supabase.from("hotels").select("*").eq("vendor_id", vendor!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Get bookings for vendor's hotels
  const { data: bookings = [] } = useQuery({
    queryKey: ["vendor-bookings", hotels.map(h => h.id)],
    enabled: hotels.length > 0,
    queryFn: async () => {
      const hotelIds = hotels.map(h => h.id);
      const { data, error } = await supabase
        .from("hotel_bookings")
        .select("*, hotels(name), profiles:customer_id(full_name)")
        .in("hotel_id", hotelIds)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
  });

  // Get billing for vendor bookings
  const { data: billingRecords = [] } = useQuery({
    queryKey: ["vendor-billing", bookings.map(b => b.id)],
    enabled: bookings.length > 0,
    queryFn: async () => {
      const bookingIds = bookings.map(b => b.id);
      const { data, error } = await supabase
        .from("billing")
        .select("*")
        .in("hotel_booking_id", bookingIds);
      if (error) throw error;
      return data;
    },
  });

  const revenue = billingRecords.filter(b => b.status === "paid").reduce((s, b) => s + Number(b.amount), 0);
  const pendingRevenue = billingRecords.filter(b => b.status === "pending").reduce((s, b) => s + Number(b.amount), 0);

  const addHotelMutation = useMutation({
    mutationFn: async () => {
      if (!vendor) throw new Error("Vendor profile not found");
      const { error } = await supabase.from("hotels").insert({
        vendor_id: vendor.id,
        name: hotelName,
        city: hotelCity || null,
        country: hotelCountry || null,
        description: hotelDesc || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Hotel added!" });
      setShowAdd(false);
      setHotelName(""); setHotelCity(""); setHotelCountry(""); setHotelDesc("");
      queryClient.invalidateQueries({ queryKey: ["vendor-hotels"] });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const addRoomMutation = useMutation({
    mutationFn: async () => {
      if (!showAddRoom) throw new Error("No hotel selected");
      const { error } = await supabase.from("rooms").insert({
        hotel_id: showAddRoom,
        room_type: roomType,
        price_per_night: Number(roomPrice),
        capacity: Number(roomCapacity),
        room_number: roomNumber || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Room added!" });
      setShowAddRoom(null);
      setRoomType("standard"); setRoomPrice(""); setRoomCapacity("2"); setRoomNumber("");
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteHotelMutation = useMutation({
    mutationFn: async (hotelId: string) => {
      const { error } = await supabase.from("hotels").delete().eq("id", hotelId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Hotel deleted" });
      queryClient.invalidateQueries({ queryKey: ["vendor-hotels"] });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (!vendor) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-24 pb-16 container mx-auto px-4 text-center">
          <Hotel className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold mb-2">Vendor Dashboard</h1>
          <p className="text-muted-foreground">Sign in as a vendor to manage your properties.</p>
        </main>
      </div>
    );
  }

  const stats = [
    { icon: Hotel, label: "Active Listings", value: String(hotels.length), trend: "" },
    { icon: CalendarCheck, label: "Total Bookings", value: String(bookings.length), trend: "" },
    { icon: DollarSign, label: "Revenue", value: `$${revenue.toFixed(0)}`, trend: pendingRevenue > 0 ? `$${pendingRevenue.toFixed(0)} pending` : "" },
    { icon: Star, label: "Avg Rating", value: hotels.length > 0 ? (hotels.reduce((s, h) => s + Number(h.rating || 0), 0) / hotels.length).toFixed(1) : "—", trend: "" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Vendor Dashboard</h1>
            <p className="text-muted-foreground text-lg">Manage your properties and bookings</p>
          </div>
          <Button variant="hero" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Hotel
          </Button>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((s) => (
            <div key={s.label} className="p-5 rounded-xl bg-card border border-border">
              <div className="flex items-center justify-between mb-3">
                <s.icon className="h-5 w-5 text-primary" />
                <TrendingUp className="h-4 w-4 text-success" />
              </div>
              <div className="font-display text-2xl font-bold mb-1">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
              {s.trend && <div className="text-xs text-warning mt-1">{s.trend}</div>}
            </div>
          ))}
        </div>

        {/* Hotels List */}
        <div className="mb-10">
          <h2 className="font-display text-xl font-semibold mb-4">Your Hotels</h2>
          {hotels.length === 0 ? (
            <p className="text-muted-foreground text-sm">No hotels yet. Add your first property!</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {hotels.map((h) => (
                <div key={h.id} className="p-5 rounded-xl bg-card border border-border">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-display text-lg font-semibold">{h.name}</h3>
                    <button onClick={() => deleteHotelMutation.mutate(h.id)} className="p-1 text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{h.city}{h.country ? `, ${h.country}` : ""}</p>
                  <Button variant="outline" size="sm" onClick={() => setShowAddRoom(h.id)}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Room
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold">Recent Bookings</h2>
          </div>
          {bookings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 10).map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{(b as any).profiles?.full_name || "Guest"}</div>
                      <div className="text-xs text-muted-foreground">{(b as any).hotels?.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">${Number(b.total_price).toFixed(0)}</div>
                    <div className={`text-xs font-medium capitalize ${b.status === "confirmed" ? "text-success" : "text-warning"}`}>
                      {b.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add Hotel Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="bg-background rounded-2xl border border-border shadow-elevated max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold">Add Hotel</h2>
              <button onClick={() => setShowAdd(false)}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><Label>Hotel Name *</Label><Input className="mt-1.5" value={hotelName} onChange={(e) => setHotelName(e.target.value)} placeholder="Grand Palace Hotel" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>City</Label><Input className="mt-1.5" value={hotelCity} onChange={(e) => setHotelCity(e.target.value)} placeholder="Paris" /></div>
                <div><Label>Country</Label><Input className="mt-1.5" value={hotelCountry} onChange={(e) => setHotelCountry(e.target.value)} placeholder="France" /></div>
              </div>
              <div><Label>Description</Label><Input className="mt-1.5" value={hotelDesc} onChange={(e) => setHotelDesc(e.target.value)} placeholder="A luxury hotel in the heart of..." /></div>
              <Button variant="hero" className="w-full" onClick={() => addHotelMutation.mutate()} disabled={!hotelName || addHotelMutation.isPending}>
                {addHotelMutation.isPending ? "Adding..." : "Add Hotel"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {showAddRoom && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setShowAddRoom(null)}>
          <div className="bg-background rounded-2xl border border-border shadow-elevated max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold">Add Room</h2>
              <button onClick={() => setShowAddRoom(null)}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <div><Label>Room Type</Label><Input className="mt-1.5" value={roomType} onChange={(e) => setRoomType(e.target.value)} placeholder="standard, deluxe, suite" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Price / Night ($) *</Label><Input className="mt-1.5" type="number" value={roomPrice} onChange={(e) => setRoomPrice(e.target.value)} placeholder="120" /></div>
                <div><Label>Capacity</Label><Input className="mt-1.5" type="number" value={roomCapacity} onChange={(e) => setRoomCapacity(e.target.value)} /></div>
              </div>
              <div><Label>Room Number</Label><Input className="mt-1.5" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} placeholder="101" /></div>
              <Button variant="hero" className="w-full" onClick={() => addRoomMutation.mutate()} disabled={!roomPrice || addRoomMutation.isPending}>
                {addRoomMutation.isPending ? "Adding..." : "Add Room"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;
