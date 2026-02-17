import Navbar from "@/components/Navbar";
import { Hotel, Star, MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const hotels = [
  { name: "Grand Palace Hotel", location: "Paris, France", rating: 4.8, price: "$180/night", image: "🏨" },
  { name: "Colosseum View Inn", location: "Rome, Italy", rating: 4.6, price: "$140/night", image: "🏛️" },
  { name: "Marina Bay Suites", location: "Singapore", rating: 4.9, price: "$250/night", image: "🌆" },
  { name: "Sahara Desert Lodge", location: "Morocco", rating: 4.5, price: "$120/night", image: "🏜️" },
  { name: "Mountain Retreat", location: "Swiss Alps", rating: 4.7, price: "$200/night", image: "🏔️" },
  { name: "Tropical Paradise Resort", location: "Bali, Indonesia", rating: 4.8, price: "$160/night", image: "🌴" },
];

const HotelPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <h1 className="font-display text-3xl font-bold mb-2">Hotels</h1>
        <p className="text-muted-foreground mb-8">Discover and book the best hotels worldwide</p>

        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search hotels by name or location..." className="pl-10" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotels.map((h) => (
            <div key={h.name} className="rounded-xl bg-card border border-border overflow-hidden hover:shadow-elevated transition-all duration-300 group">
              <div className="h-40 bg-muted flex items-center justify-center text-5xl">
                {h.image}
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-semibold mb-1">{h.name}</h3>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                  <MapPin className="h-3.5 w-3.5" /> {h.location}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-secondary fill-secondary" />
                    <span className="text-sm font-medium">{h.rating}</span>
                  </div>
                  <span className="text-sm font-semibold text-primary">{h.price}</span>
                </div>
                <Button variant="hero" size="sm" className="w-full mt-4">
                  Book Now
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default HotelPage;
