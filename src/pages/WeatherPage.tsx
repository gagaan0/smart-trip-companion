import Navbar from "@/components/Navbar";
import { Cloud, Droplets, Wind, Sun, Thermometer, Eye, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const forecast = [
  { day: "Today", icon: Sun, temp: "28°C", desc: "Sunny", wind: "12 km/h", humidity: "45%" },
  { day: "Tue", icon: Cloud, temp: "24°C", desc: "Cloudy", wind: "18 km/h", humidity: "60%" },
  { day: "Wed", icon: Droplets, temp: "20°C", desc: "Rain", wind: "22 km/h", humidity: "80%" },
  { day: "Thu", icon: Sun, temp: "26°C", desc: "Sunny", wind: "10 km/h", humidity: "50%" },
  { day: "Fri", icon: Cloud, temp: "23°C", desc: "Partly Cloudy", wind: "15 km/h", humidity: "55%" },
];

const WeatherPage = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
      <h1 className="font-display text-3xl font-bold mb-2">Weather</h1>
      <p className="text-muted-foreground mb-8">Real-time weather for your destination</p>

      <div className="flex gap-3 mb-8 max-w-md">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Enter destination..." className="pl-10" defaultValue="Paris, France" />
        </div>
        <Button variant="hero">Search</Button>
      </div>

      {/* Current */}
      <div className="rounded-xl bg-gradient-hero p-8 mb-8 text-center">
        <Sun className="h-16 w-16 text-secondary mx-auto mb-3" />
        <div className="font-display text-6xl font-bold text-primary-foreground mb-1">28°C</div>
        <div className="text-primary-foreground/80 text-lg mb-4">Sunny · Paris, France</div>
        <div className="flex justify-center gap-8 text-primary-foreground/70 text-sm">
          <span className="flex items-center gap-1"><Wind className="h-4 w-4" /> 12 km/h</span>
          <span className="flex items-center gap-1"><Droplets className="h-4 w-4" /> 45%</span>
          <span className="flex items-center gap-1"><Eye className="h-4 w-4" /> 10 km</span>
        </div>
      </div>

      {/* Forecast */}
      <h2 className="font-display text-xl font-semibold mb-4">5-Day Forecast</h2>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {forecast.map((f) => (
          <div key={f.day} className="p-4 rounded-xl bg-card border border-border text-center">
            <div className="text-sm font-medium text-muted-foreground mb-2">{f.day}</div>
            <f.icon className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="font-display text-xl font-bold">{f.temp}</div>
            <div className="text-xs text-muted-foreground">{f.desc}</div>
          </div>
        ))}
      </div>
    </main>
  </div>
);

export default WeatherPage;
