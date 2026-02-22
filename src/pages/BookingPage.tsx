import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Bot, Plane, MapPin, Sparkles, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const BookingPage = () => {
  const { user } = useAuth();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [generating, setGenerating] = useState(false);
  const [itinerary, setItinerary] = useState("");
  const [saving, setSaving] = useState(false);

  const handleGenerate = async () => {
    if (!from.trim() || !to.trim()) {
      toast.error("Please enter both origin and destination");
      return;
    }
    setGenerating(true);
    setItinerary("");

    try {
      const { data, error } = await supabase.functions.invoke("travel-assistant", {
        body: {
          messages: [
            {
              role: "user",
              content: `Generate a detailed 3-day travel itinerary from ${from} to ${to}. Include day-by-day plans with activities, estimated costs, and transport recommendations. Format it clearly with day headers.`,
            },
          ],
        },
      });
      if (error) throw error;
      setItinerary(data.reply);
    } catch {
      toast.error("Failed to generate itinerary. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!user || !itinerary) return;
    setSaving(true);
    const { error } = await supabase.from("itineraries").insert({
      customer_id: user.id,
      name: `${from} → ${to}`,
      description: itinerary,
      destinations: [{ from, to }],
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Itinerary saved! Find it in My Trips.");
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">Booking</h1>
        <p className="text-muted-foreground mb-8">Plan your trip with AI-powered itinerary generation</p>

        {/* AI Itinerary Generator */}
        <div className="rounded-xl bg-card border border-border p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">AI Itinerary Generator</h2>
              <p className="text-sm text-muted-foreground">Tell us where you want to go</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">From</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Current location" className="pl-10" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">To</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Destination" className="pl-10" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>
          </div>
          <Button variant="hero" onClick={handleGenerate} disabled={generating}>
            {generating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Bot className="h-4 w-4 mr-2" />}
            {generating ? "Generating..." : "Generate Itinerary"}
          </Button>
        </div>

        {/* Generated Itinerary */}
        {itinerary && (
          <div className="rounded-xl bg-card border border-border p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold">Your Itinerary: {from} → {to}</h2>
              <Button variant="outline" size="sm" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">{itinerary}</div>
          </div>
        )}

        {/* Sample Bookings */}
        <h2 className="font-display text-xl font-semibold mb-4">Your Bookings</h2>
        <div className="space-y-3">
          {[
            { route: "Paris → Rome", date: "Mar 5, 2026", mode: "Train", status: "Confirmed" },
            { route: "Rome → Barcelona", date: "Mar 10, 2026", mode: "Flight", status: "Pending" },
          ].map((b) => (
            <div key={b.route} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center gap-3">
                <Plane className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-sm">{b.route}</div>
                  <div className="text-xs text-muted-foreground">{b.mode} · {b.date}</div>
                </div>
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${b.status === "Confirmed" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                {b.status}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default BookingPage;
