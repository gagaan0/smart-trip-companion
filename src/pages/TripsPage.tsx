import Navbar from "@/components/Navbar";
import { Calendar, Hotel, Plane, MapPin, Star } from "lucide-react";

const trips = [
  { type: "transport", icon: Plane, title: "Paris → Rome", date: "Jan 15–16, 2026", status: "Completed", cost: "$120" },
  { type: "hotel", icon: Hotel, title: "Grand Palace Hotel (3 nights)", date: "Jan 16–19, 2026", status: "Completed", cost: "$540" },
  { type: "transport", icon: Plane, title: "Rome → Barcelona", date: "Jan 19–20, 2026", status: "Completed", cost: "$280" },
  { type: "hotel", icon: Hotel, title: "Marina Bay Suites (2 nights)", date: "Dec 5–7, 2025", status: "Completed", cost: "$500" },
  { type: "transport", icon: Plane, title: "NYC → Singapore", date: "Dec 4, 2025", status: "Completed", cost: "$680" },
];

const TripsPage = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
      <h1 className="font-display text-3xl font-bold mb-2">My Trips</h1>
      <p className="text-muted-foreground mb-8">Your booking history and past stays</p>

      <div className="space-y-3">
        {trips.map((t, i) => (
          <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <t.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-medium text-sm">{t.title}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" /> {t.date}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold">{t.cost}</div>
              <div className="text-xs text-success">{t.status}</div>
            </div>
          </div>
        ))}
      </div>
    </main>
  </div>
);

export default TripsPage;
