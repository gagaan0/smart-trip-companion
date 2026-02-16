import Navbar from "@/components/Navbar";
import { Camera, Globe, Volume2, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const GuidePage = () => {
  const { data: monuments = [], isLoading } = useQuery({
    queryKey: ["monuments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("monuments").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-5xl">
        <h1 className="font-display text-3xl font-bold mb-2">Interactive Guide</h1>
        <p className="text-muted-foreground mb-8">Explore monuments with AR, audio guides, and AI assistance</p>

        <div className="rounded-xl bg-gradient-hero p-6 mb-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-secondary/20 flex items-center justify-center flex-shrink-0">
            <Camera className="h-10 w-10 text-secondary" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-display text-xl font-semibold text-primary-foreground mb-1">AR Monument Scanner</h2>
            <p className="text-primary-foreground/70 text-sm mb-3">Point your camera at any monument to unlock its history with AR overlays</p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Button variant="warm" size="sm"><Camera className="h-4 w-4 mr-2" /> Open Camera</Button>
              <Button variant="glass" size="sm" className="text-primary-foreground"><Globe className="h-4 w-4 mr-2" /> Change Language</Button>
              <Button variant="glass" size="sm" className="text-primary-foreground"><Volume2 className="h-4 w-4 mr-2" /> Audio Guide</Button>
            </div>
          </div>
        </div>

        <h2 className="font-display text-xl font-semibold mb-4">Popular Monuments</h2>
        {isLoading ? (
          <p className="text-muted-foreground">Loading monuments...</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {monuments.map((m) => (
              <div key={m.id} className="p-5 rounded-xl bg-card border border-border hover:shadow-elevated transition-all duration-300">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{m.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {m.city}{m.country ? `, ${m.country}` : ""}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{m.description}</p>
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
