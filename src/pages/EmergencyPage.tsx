import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Shield, Phone, MapPin, AlertTriangle, Share2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const contacts = [
  { name: "Police", number: "112", icon: Shield },
  { name: "Ambulance", number: "115", icon: AlertTriangle },
  { name: "Fire Department", number: "118", icon: Phone },
  { name: "Tourist Police", number: "+33 1 82 71 25 25", icon: Shield },
];

const EmergencyPage = () => {
  const { user } = useAuth();
  const [sosLoading, setSosLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);

  const getLocation = (): Promise<{ lat: number; lng: number } | null> =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        toast.error("Geolocation is not supported by your browser");
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => { toast.error("Unable to get your location"); resolve(null); },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });

  const handleSOS = async () => {
    if (!user) return;
    setSosLoading(true);
    const loc = await getLocation();
    const { error } = await supabase.from("emergency_logs").insert({
      user_id: user.id,
      emergency_type: "SOS",
      description: "Emergency SOS triggered by user",
      latitude: loc?.lat ?? null,
      longitude: loc?.lng ?? null,
    });
    if (error) {
      toast.error("Failed to log emergency");
    } else {
      toast.success("Emergency SOS logged. Help is on the way!");
    }
    setSosLoading(false);
  };

  const handleShareLocation = async () => {
    setShareLoading(true);
    const loc = await getLocation();
    if (loc) {
      const url = `https://maps.google.com/?q=${loc.lat},${loc.lng}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: "My Location", text: "Here is my current location", url });
        } catch { /* user cancelled */ }
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Location link copied to clipboard!");
      }
    }
    setShareLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-2xl">
        <h1 className="font-display text-3xl font-bold mb-2">Emergency Help</h1>
        <p className="text-muted-foreground mb-8">Quick access to emergency services</p>

        {/* SOS Button */}
        <div className="rounded-xl bg-destructive/10 border border-destructive/30 p-8 text-center mb-8">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">Need Immediate Help?</h2>
          <p className="text-muted-foreground text-sm mb-6">Tap the button below to share your location and alert emergency services</p>
          <Button variant="destructive" size="lg" className="text-base px-10 py-6 font-bold" onClick={handleSOS} disabled={sosLoading}>
            {sosLoading ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <Phone className="h-5 w-5 mr-2" />}
            {sosLoading ? "Sending SOS..." : "SOS — Call Emergency"}
          </Button>
        </div>

        {/* Share Location */}
        <div className="rounded-xl bg-card border border-border p-5 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-info" />
            </div>
            <div>
              <div className="font-medium text-sm">Share My Location</div>
              <div className="text-xs text-muted-foreground">Send your GPS coordinates to a contact</div>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleShareLocation} disabled={shareLoading}>
            {shareLoading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Share2 className="h-4 w-4 mr-1" />}
            Share
          </Button>
        </div>

        {/* Emergency Contacts */}
        <h2 className="font-display text-xl font-semibold mb-4">Emergency Contacts</h2>
        <div className="space-y-3">
          {contacts.map((c) => (
            <div key={c.name} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-3">
                <c.icon className="h-5 w-5 text-destructive" />
                <div>
                  <div className="font-medium text-sm">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.number}</div>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={`tel:${c.number}`}>
                  <Phone className="h-3.5 w-3.5 mr-1" /> Call
                </a>
              </Button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default EmergencyPage;
