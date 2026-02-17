import Navbar from "@/components/Navbar";
import {
  Hotel, Plus, BarChart3, CalendarCheck, DollarSign,
  Star, ArrowRight, TrendingUp, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";

const stats = [
  { icon: Hotel, label: "Active Listings", value: "12", trend: "+2 this month" },
  { icon: CalendarCheck, label: "Total Bookings", value: "248", trend: "+18 this week" },
  { icon: DollarSign, label: "Revenue", value: "$42,580", trend: "+12% vs last month" },
  { icon: Star, label: "Avg Rating", value: "4.7", trend: "Based on 180 reviews" },
];

const recentBookings = [
  { guest: "Alice Johnson", room: "Deluxe Suite", checkin: "Feb 18", status: "Confirmed" },
  { guest: "Carlos Rivera", room: "Standard Double", checkin: "Feb 20", status: "Pending" },
  { guest: "Yuki Tanaka", room: "Ocean View", checkin: "Feb 22", status: "Confirmed" },
];

const VendorDashboard = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
              Vendor Dashboard
            </h1>
            <p className="text-muted-foreground text-lg">Manage your properties and bookings</p>
          </div>
          <Button variant="hero">
            <Plus className="h-4 w-4 mr-2" /> Add Listing
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {stats.map((s) => (
            <div key={s.label} className="p-5 rounded-xl bg-card border border-border">
              <div className="flex items-center justify-between mb-3">
                <s.icon className="h-5 w-5 text-primary" />
                <TrendingUp className="h-4 w-4 text-success" />
              </div>
              <div className="font-display text-2xl font-bold mb-1">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="text-xs text-success mt-1">{s.trend}</div>
            </div>
          ))}
        </div>

        {/* Recent Bookings */}
        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-semibold">Recent Bookings</h2>
            <Button variant="ghost" size="sm">View All <ArrowRight className="h-3 w-3 ml-1" /></Button>
          </div>
          <div className="space-y-3">
            {recentBookings.map((b) => (
              <div key={b.guest} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{b.guest}</div>
                    <div className="text-xs text-muted-foreground">{b.room}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">{b.checkin}</div>
                  <div className={`text-xs font-medium ${b.status === "Confirmed" ? "text-success" : "text-warning"}`}>
                    {b.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default VendorDashboard;
