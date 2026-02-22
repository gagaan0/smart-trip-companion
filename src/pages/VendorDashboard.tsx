import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import {
  Hotel, Plus, CalendarCheck, DollarSign,
  Star, ArrowRight, TrendingUp, Users, Loader2, Building
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

type Stats = {
  listings: number;
  bookings: number;
  revenue: number;
  avgRating: number;
};

type Booking = {
  id: string;
  status: string;
  check_in: string;
  total_price: number;
  profiles?: { full_name: string | null };
  rooms?: { room_type: string };
};

const VendorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ listings: 0, bookings: 0, revenue: 0, avgRating: 0 });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [vendorName, setVendorName] = useState("Vendor");
  const [vendorId, setVendorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Add listing form
  const [showAddForm, setShowAddForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formCountry, setFormCountry] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSaving, setFormSaving] = useState(false);

  const fetchData = async () => {
    if (!user) return;
    const { data: vendor } = await supabase
      .from("vendors")
      .select("id, business_name")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!vendor) { setLoading(false); return; }
    setVendorName(vendor.business_name);
    setVendorId(vendor.id);

    const { data: hotelsData } = await supabase
      .from("hotels")
      .select("id, rating")
      .eq("vendor_id", vendor.id);

    const hotelIds = hotelsData?.map((h) => h.id) ?? [];
    const ratings = hotelsData?.map((h) => h.rating).filter(Boolean) as number[];
    const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    let bookings: Booking[] = [];
    let revenue = 0;
    if (hotelIds.length > 0) {
      const { data: bookingData } = await supabase
        .from("hotel_bookings")
        .select("id, status, check_in, total_price, profiles(full_name), rooms(room_type)")
        .in("hotel_id", hotelIds)
        .order("created_at", { ascending: false })
        .limit(5);
      bookings = (bookingData as Booking[]) ?? [];
      revenue = bookings.reduce((s, b) => s + b.total_price, 0);
    }

    setStats({ listings: hotelIds.length, bookings: bookings.length, revenue, avgRating: Math.round(avgRating * 10) / 10 });
    setRecentBookings(bookings);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [user]);

  const handleAddListing = async () => {
    if (!vendorId || !formName.trim()) {
      toast.error("Hotel name is required");
      return;
    }
    setFormSaving(true);
    const { error } = await supabase.from("hotels").insert({
      vendor_id: vendorId,
      name: formName,
      city: formCity || null,
      country: formCountry || null,
      description: formDescription || null,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Hotel listing added! 🏨");
      setShowAddForm(false);
      setFormName(""); setFormCity(""); setFormCountry(""); setFormDescription("");
      setLoading(true);
      await fetchData();
    }
    setFormSaving(false);
  };

  const statCards = [
    { icon: Hotel, label: "Active Listings", value: stats.listings.toString() },
    { icon: CalendarCheck, label: "Recent Bookings", value: stats.bookings.toString() },
    { icon: DollarSign, label: "Revenue", value: `$${stats.revenue.toFixed(0)}` },
    { icon: Star, label: "Avg Rating", value: stats.avgRating ? stats.avgRating.toString() : "—" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">{vendorName}</h1>
            <p className="text-muted-foreground text-lg">Manage your properties and bookings</p>
          </div>
          <Button variant="hero" onClick={() => setShowAddForm(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Listing
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {statCards.map((s) => (
                <div key={s.label} className="p-5 rounded-xl bg-card border border-border">
                  <div className="flex items-center justify-between mb-3">
                    <s.icon className="h-5 w-5 text-primary" />
                    <TrendingUp className="h-4 w-4 text-success" />
                  </div>
                  <div className="font-display text-2xl font-bold mb-1">{s.value}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-card border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-semibold">Recent Bookings</h2>
                <Button variant="ghost" size="sm">View All <ArrowRight className="h-3 w-3 ml-1" /></Button>
              </div>
              {recentBookings.length === 0 ? (
                <div className="text-center py-10">
                  <Building className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No bookings yet. Add a hotel listing to get started.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{b.profiles?.full_name ?? "Guest"}</div>
                          <div className="text-xs text-muted-foreground capitalize">{b.rooms?.room_type ?? "Room"}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">{b.check_in}</div>
                        <div className={`text-xs font-medium capitalize ${b.status === "confirmed" ? "text-success" : "text-warning"}`}>{b.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Add Listing Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Hotel</DialogTitle>
            <DialogDescription>Enter the details for your new property listing.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-sm font-medium">Hotel Name *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Grand Palace Hotel" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium">City</Label>
                <Input value={formCity} onChange={(e) => setFormCity(e.target.value)} placeholder="Paris" className="mt-1" />
              </div>
              <div>
                <Label className="text-sm font-medium">Country</Label>
                <Input value={formCountry} onChange={(e) => setFormCountry(e.target.value)} placeholder="France" className="mt-1" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Description</Label>
              <Textarea value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Describe your property..." className="mt-1" rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
            <Button variant="hero" onClick={handleAddListing} disabled={formSaving}>
              {formSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
              {formSaving ? "Adding..." : "Add Hotel"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VendorDashboard;
