import Navbar from "@/components/Navbar";
import { Bot, Plane, MapPin, Clock, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const BookingPage = () => {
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
                <Input placeholder="Current location" className="pl-10" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">To</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Destination" className="pl-10" />
              </div>
            </div>
          </div>
          <Button variant="hero">
            <Bot className="h-4 w-4 mr-2" /> Generate Itinerary
          </Button>
        </div>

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
