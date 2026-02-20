import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Hotel, Star, MapPin, Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type Hotel = {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  description: string | null;
  rating: number | null;
  image_url: string | null;
};

const HotelPage = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [filtered, setFiltered] = useState<Hotel[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <h1 className="font-display text-3xl font-bold mb-2">Hotels</h1>
        <p className="text-muted-foreground mb-8">Discover and book the best hotels worldwide</p>

        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search hotels by name or location..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
                  <Button variant="hero" size="sm" className="w-full mt-4">
                    Book Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default HotelPage;
