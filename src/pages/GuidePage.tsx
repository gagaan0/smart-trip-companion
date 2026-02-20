import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Camera, Globe, Volume2, Star, MapPin, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type Monument = {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  description: string | null;
  rating?: number;
};

const GuidePage = () => {
  const [monuments, setMonuments] = useState<Monument[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchMonuments = async () => {
      const { data } = await supabase.from("monuments").select("*").limit(20);
      if (data) setMonuments(data);

      // Fetch average ratings
      const { data: ratingData } = await supabase
        .from("monument_ratings")
        .select("monument_id, rating");
      if (ratingData) {
        const avg: Record<string, number> = {};
        const counts: Record<string, number> = {};
        for (const r of ratingData) {
          avg[r.monument_id] = (avg[r.monument_id] ?? 0) + r.rating;
          counts[r.monument_id] = (counts[r.monument_id] ?? 0) + 1;
        }
        const averaged: Record<string, number> = {};
        for (const id in avg) {
          averaged[id] = Math.round((avg[id] / counts[id]) * 10) / 10;
        }
        setRatings(averaged);
      }
      setLoading(false);
    };
    fetchMonuments();
  }, []);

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
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : monuments.length === 0 ? (
          <p className="text-muted-foreground text-center py-12">No monuments found.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {monuments.map((m) => (
              <div key={m.id} className="p-5 rounded-xl bg-card border border-border hover:shadow-elevated transition-all duration-300">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{m.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {[m.city, m.country].filter(Boolean).join(", ")}
                    </div>
                  </div>
                  {ratings[m.id] && (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-secondary fill-secondary" />
                      <span className="text-sm font-medium">{ratings[m.id]}</span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{m.description}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><Camera className="h-3.5 w-3.5 mr-1" /> AR View</Button>
                  <Button variant="outline" size="sm"><Volume2 className="h-3.5 w-3.5 mr-1" /> Listen</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default GuidePage;
