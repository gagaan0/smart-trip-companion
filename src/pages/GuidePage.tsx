import Navbar from "@/components/Navbar";
import { Camera, Globe, Volume2, Star, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const monuments = [
  { name: "Eiffel Tower", location: "Paris, France", rating: 4.9, desc: "Iconic iron lattice tower on the Champ de Mars" },
  { name: "Colosseum", location: "Rome, Italy", rating: 4.8, desc: "Ancient amphitheatre and symbol of Imperial Rome" },
  { name: "Taj Mahal", location: "Agra, India", rating: 4.9, desc: "Ivory-white marble mausoleum on the Yamuna river" },
  { name: "Machu Picchu", location: "Cusco, Peru", rating: 4.8, desc: "15th-century Inca citadel in the Andes" },
];

const GuidePage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-5xl">
        <h1 className="font-display text-3xl font-bold mb-2">Interactive Guide</h1>
        <p className="text-muted-foreground mb-8">Explore monuments with AR, audio guides, and AI assistance</p>

        {/* AR Scanner Card */}
        <div className="rounded-xl bg-gradient-hero p-6 mb-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-secondary/20 flex items-center justify-center flex-shrink-0">
            <Camera className="h-10 w-10 text-secondary" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-display text-xl font-semibold text-primary-foreground mb-1">AR Monument Scanner</h2>
            <p className="text-primary-foreground/70 text-sm mb-3">Point your camera at any monument to unlock its history with AR overlays</p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Button variant="warm" size="sm">
                <Camera className="h-4 w-4 mr-2" /> Open Camera
              </Button>
              <Button variant="glass" size="sm" className="text-primary-foreground">
                <Globe className="h-4 w-4 mr-2" /> Change Language
              </Button>
              <Button variant="glass" size="sm" className="text-primary-foreground">
                <Volume2 className="h-4 w-4 mr-2" /> Audio Guide
              </Button>
            </div>
          </div>
        </div>

        {/* Monuments */}
        <h2 className="font-display text-xl font-semibold mb-4">Popular Monuments</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {monuments.map((m) => (
            <div key={m.name} className="p-5 rounded-xl bg-card border border-border hover:shadow-elevated transition-all duration-300">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-lg font-semibold">{m.name}</h3>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> {m.location}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-secondary fill-secondary" />
                  <span className="text-sm font-medium">{m.rating}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{m.desc}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm"><Camera className="h-3.5 w-3.5 mr-1" /> AR View</Button>
                <Button variant="outline" size="sm"><Volume2 className="h-3.5 w-3.5 mr-1" /> Listen</Button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default GuidePage;
