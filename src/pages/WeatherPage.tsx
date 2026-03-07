import { useState, useMemo, useCallback, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Cloud, Droplets, Wind, Sun, Thermometer, Eye, MapPin, CloudRain, CloudSnow, CloudFog, CloudLightning, Loader2, Backpack, Umbrella, Shirt, Snowflake, Glasses, ShieldAlert, Printer, Download, Heart, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

// WMO weather codes to icon + description
const weatherMap: Record<number, { icon: React.ElementType; desc: string }> = {
  0: { icon: Sun, desc: "Clear sky" },
  1: { icon: Sun, desc: "Mainly clear" },
  2: { icon: Cloud, desc: "Partly cloudy" },
  3: { icon: Cloud, desc: "Overcast" },
  45: { icon: CloudFog, desc: "Foggy" },
  48: { icon: CloudFog, desc: "Rime fog" },
  51: { icon: Droplets, desc: "Light drizzle" },
  53: { icon: Droplets, desc: "Drizzle" },
  55: { icon: Droplets, desc: "Dense drizzle" },
  61: { icon: CloudRain, desc: "Light rain" },
  63: { icon: CloudRain, desc: "Rain" },
  65: { icon: CloudRain, desc: "Heavy rain" },
  71: { icon: CloudSnow, desc: "Light snow" },
  73: { icon: CloudSnow, desc: "Snow" },
  75: { icon: CloudSnow, desc: "Heavy snow" },
  80: { icon: CloudRain, desc: "Rain showers" },
  81: { icon: CloudRain, desc: "Moderate showers" },
  82: { icon: CloudRain, desc: "Violent showers" },
  95: { icon: CloudLightning, desc: "Thunderstorm" },
  96: { icon: CloudLightning, desc: "Thunderstorm + hail" },
  99: { icon: CloudLightning, desc: "Severe thunderstorm" },
};

const getWeather = (code: number) => weatherMap[code] ?? { icon: Cloud, desc: "Cloudy" };

const dayLabel = (dateStr: string, idx: number) => {
  if (idx === 0) return "Today";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en", { weekday: "short" });
};

interface HourlyEntry { time: string; temp: number; code: number }

interface WeatherData {
  location: string;
  current: { temp: number; humidity: number; wind: number; visibility: number | null; code: number };
  hourly: HourlyEntry[];
  daily: { date: string; tempMax: number; code: number }[];
}

interface PackingTip {
  icon: React.ElementType;
  title: string;
  items: string[];
  color: string;
}

const getPackingTips = (data: WeatherData): PackingTip[] => {
  const tips: PackingTip[] = [];
  const temps = data.daily.map(d => d.tempMax);
  const codes = data.daily.map(d => d.code);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const hasRain = codes.some(c => [51,53,55,61,63,65,80,81,82].includes(c));
  const hasSnow = codes.some(c => [71,73,75].includes(c));
  const hasStorm = codes.some(c => [95,96,99].includes(c));
  const hasSun = codes.some(c => [0,1].includes(c));
  const isWindy = data.current.wind > 30;

  // Clothing based on temperature
  if (minTemp <= 5) {
    tips.push({
      icon: Snowflake,
      title: "Cold Weather Gear",
      items: ["Heavy winter coat", "Thermal layers & fleece", "Warm hat, gloves & scarf", "Insulated waterproof boots"],
      color: "text-blue-500",
    });
  } else if (minTemp <= 15) {
    tips.push({
      icon: Shirt,
      title: "Layered Clothing",
      items: ["Light jacket or sweater", "Long pants & closed shoes", "A warm layer for evenings", "Light scarf for wind"],
      color: "text-amber-500",
    });
  } else {
    tips.push({
      icon: Shirt,
      title: "Warm Weather Essentials",
      items: ["Light breathable fabrics", "Shorts & sandals", "Comfortable walking shoes", "Light cardigan for AC"],
      color: "text-emerald-500",
    });
  }

  // Rain gear
  if (hasRain || hasStorm) {
    tips.push({
      icon: Umbrella,
      title: "Rain Protection",
      items: [
        "Compact travel umbrella",
        "Waterproof jacket or poncho",
        "Water-resistant bag cover",
        ...(hasStorm ? ["Avoid outdoor plans during storms"] : []),
      ],
      color: "text-sky-500",
    });
  }

  // Snow gear
  if (hasSnow) {
    tips.push({
      icon: Snowflake,
      title: "Snow Preparedness",
      items: ["Waterproof snow boots", "Hand & toe warmers", "Anti-slip shoe grips", "Moisture-wicking base layers"],
      color: "text-indigo-400",
    });
  }

  // Sun protection
  if (hasSun && maxTemp > 20) {
    tips.push({
      icon: Glasses,
      title: "Sun Protection",
      items: ["Sunscreen SPF 50+", "UV-blocking sunglasses", "Wide-brim hat", "Reusable water bottle"],
      color: "text-yellow-500",
    });
  }

  // Wind advisory
  if (isWindy) {
    tips.push({
      icon: Wind,
      title: "Wind Advisory",
      items: ["Windbreaker jacket", "Secure loose items", "Avoid lightweight umbrellas", "Hair ties & clips"],
      color: "text-slate-500",
    });
  }

  // General travel tips always
  tips.push({
    icon: Backpack,
    title: "Travel Essentials",
    items: [
      "Travel documents & copies",
      "Phone charger & power bank",
      "Basic first aid kit",
      maxTemp > 25 ? "Electrolyte packets for heat" : "Hot drink thermos",
    ],
    color: "text-primary",
  });

  return tips;
};

const WeatherPage = () => {
  const [city, setCity] = useState("Paris");
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<{ id: string; city_name: string }[]>([]);
  const [favLoading, setFavLoading] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const toggleChecked = (key: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  // Reset checks when destination changes
  useEffect(() => { setCheckedItems(new Set()); }, [data?.location]);

  // Load favorites
  useEffect(() => {
    if (!user) { setFavorites([]); return; }
    const load = async () => {
      const { data: rows } = await supabase
        .from("favorite_destinations")
        .select("id, city_name")
        .order("created_at", { ascending: false });
      if (rows) setFavorites(rows);
    };
    load();
  }, [user]);

  const isFavorite = useMemo(
    () => data ? favorites.some(f => f.city_name.toLowerCase() === data.location.toLowerCase()) : false,
    [favorites, data]
  );

  const toggleFavorite = async () => {
    if (!user || !data) return;
    setFavLoading(true);
    try {
      if (isFavorite) {
        const fav = favorites.find(f => f.city_name.toLowerCase() === data.location.toLowerCase());
        if (fav) {
          await supabase.from("favorite_destinations").delete().eq("id", fav.id);
          setFavorites(prev => prev.filter(f => f.id !== fav.id));
          toast({ title: "Removed from favorites" });
        }
      } else {
        const { data: row, error } = await supabase
          .from("favorite_destinations")
          .insert({ user_id: user.id, city_name: data.location })
          .select("id, city_name")
          .single();
        if (error) throw error;
        setFavorites(prev => [row, ...prev]);
        toast({ title: "Added to favorites!" });
      }
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setFavLoading(false);
    }
  };

  const searchFavorite = (cityName: string) => {
    setCity(cityName);
    // Trigger search immediately
    setTimeout(async () => {
      setLoading(true);
      try {
        const { data: res, error } = await supabase.functions.invoke("weather", {
          body: { city: cityName },
        });
        if (error) throw error;
        if (res.error) throw new Error(res.error);
        setData(res);
      } catch (e: any) {
        toast({ title: "Weather lookup failed", description: e.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    }, 0);
  };

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setLoading(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("weather", {
        body: { city: city.trim() },
      });
      if (error) throw error;
      if (res.error) throw new Error(res.error);
      setData(res);
    } catch (e: any) {
      toast({ title: "Weather lookup failed", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const current = data ? getWeather(data.current.code) : null;
  const CurrentIcon = current?.icon ?? Sun;
  const packingTips = useMemo(() => data ? getPackingTips(data) : [], [data]);

  const buildChecklistHtml = useCallback((wd: WeatherData, tips: PackingTip[], checked: Set<string>) => {
    const date = new Date().toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
    const total = tips.reduce((n, t) => n + t.items.length, 0);
    const done = checked.size;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Packing Checklist - ${wd.location}</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:700px;margin:40px auto;padding:0 20px;color:#1a1a1a}
  h1{font-size:24px;margin-bottom:4px}
  .sub{color:#666;font-size:14px;margin-bottom:8px}
  .progress{color:#888;font-size:13px;margin-bottom:24px}
  h2{font-size:16px;margin:20px 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px}
  ul{list-style:none;padding:0;margin:0}
  li{padding:6px 0;font-size:14px;display:flex;align-items:center;gap:8px}
  li .box{display:inline-block;width:14px;height:14px;border:1.5px solid #999;border-radius:3px;flex-shrink:0;text-align:center;line-height:14px;font-size:11px}
  li.done{color:#999;text-decoration:line-through}
  li.done .box{background:#22c55e;border-color:#22c55e;color:white}
  .footer{margin-top:32px;font-size:12px;color:#999;border-top:1px solid #eee;padding-top:12px}
  @media print{body{margin:20px}}
</style></head><body>
<h1>✈️ Packing Checklist</h1>
<p class="sub">${wd.location} · ${wd.current.temp}°C ${getWeather(wd.current.code).desc} · ${date}</p>
<p class="progress">${done}/${total} items packed</p>
${tips.map(t => `<h2>${t.title}</h2><ul>${t.items.map(item => {
  const key = `${t.title}-${item}`;
  const isDone = checked.has(key);
  return `<li class="${isDone ? 'done' : ''}"><span class="box">${isDone ? '✓' : ''}</span>${item}</li>`;
}).join("")}</ul>`).join("")}
<div class="footer">Generated by Voyageur Weather</div>
</body></html>`;
  }, []);

  const handlePrint = useCallback(() => {
    if (!data) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(buildChecklistHtml(data, packingTips, checkedItems));
    w.document.close();
    setTimeout(() => w.print(), 300);
  }, [buildChecklistHtml, data, packingTips, checkedItems]);

  const handleDownload = useCallback(() => {
    if (!data) return;
    const blob = new Blob([buildChecklistHtml(data, packingTips, checkedItems)], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `packing-checklist-${data.location.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }, [buildChecklistHtml, data, packingTips, checkedItems]);
  

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">Weather</h1>
        <p className="text-muted-foreground mb-8">Real-time weather for your destination</p>

        <form
          onSubmit={(e) => { e.preventDefault(); fetchWeather(); }}
          className="flex gap-3 mb-8 max-w-md"
        >
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Enter destination..."
              className="pl-10"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <Button variant="hero" type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </form>

        {/* Favorite destinations */}
        {user && favorites.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5" /> Saved Destinations
            </h2>
            <div className="flex flex-wrap gap-2">
              {favorites.map((f) => (
                <button
                  key={f.id}
                  onClick={() => searchFavorite(f.city_name)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
                >
                  <MapPin className="h-3 w-3" />
                  {f.city_name}
                </button>
              ))}
            </div>
          </div>
        )}

        {!data && !loading && (
          <div className="text-center py-16 text-muted-foreground">
            Search for a city to see real-time weather data.
          </div>
        )}

        {data && (
          <>
            {/* Current */}
            <div className="rounded-xl bg-gradient-hero p-8 mb-8 text-center relative">
              {user && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-4 right-4 text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/10"
                  onClick={toggleFavorite}
                  disabled={favLoading}
                >
                  <Heart className={`h-5 w-5 ${isFavorite ? "fill-current text-red-400" : ""}`} />
                </Button>
              )}
              <CurrentIcon className="h-16 w-16 text-secondary mx-auto mb-3" />
              <div className="font-display text-6xl font-bold text-primary-foreground mb-1">
                {data.current.temp}°C
              </div>
              <div className="text-primary-foreground/80 text-lg mb-4">
                {current?.desc} · {data.location}
              </div>
              <div className="flex justify-center gap-8 text-primary-foreground/70 text-sm">
                <span className="flex items-center gap-1"><Wind className="h-4 w-4" /> {data.current.wind} km/h</span>
                <span className="flex items-center gap-1"><Droplets className="h-4 w-4" /> {data.current.humidity}%</span>
                {data.current.visibility != null && (
                  <span className="flex items-center gap-1"><Eye className="h-4 w-4" /> {data.current.visibility} km</span>
                )}
              </div>
            </div>

            {/* Hourly */}
            <h2 className="font-display text-xl font-semibold mb-4">Today's Hourly Breakdown</h2>
            <div className="overflow-x-auto mb-8 -mx-4 px-4">
              <div className="flex gap-2 pb-2" style={{ minWidth: "max-content" }}>
                {data.hourly.map((h) => {
                  const hw = getWeather(h.code);
                  const HourIcon = hw.icon;
                  return (
                    <div key={h.time} className="flex flex-col items-center p-3 rounded-lg bg-card border border-border min-w-[4.5rem]">
                      <span className="text-xs text-muted-foreground mb-1">{h.time}</span>
                      <HourIcon className="h-5 w-5 text-primary mb-1" />
                      <span className="font-display text-sm font-bold">{h.temp}°</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Forecast */}
            <h2 className="font-display text-xl font-semibold mb-4">5-Day Forecast</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
              {data.daily.map((d, i) => {
                const w = getWeather(d.code);
                const DayIcon = w.icon;
                return (
                  <div key={d.date} className="p-4 rounded-xl bg-card border border-border text-center">
                    <div className="text-sm font-medium text-muted-foreground mb-2">{dayLabel(d.date, i)}</div>
                    <DayIcon className="h-8 w-8 text-primary mx-auto mb-2" />
                    <div className="font-display text-xl font-bold">{d.tempMax}°C</div>
                    <div className="text-xs text-muted-foreground">{w.desc}</div>
                  </div>
                );
              })}
            </div>

            {/* Packing Tips */}
            {/* Progress */}
            {(() => {
              const total = packingTips.reduce((n, t) => n + t.items.length, 0);
              const done = checkedItems.size;
              const pct = total ? Math.round((done / total) * 100) : 0;
              return (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                      <Backpack className="h-5 w-5 text-primary" />
                      Packing Checklist
                      <span className="text-sm font-normal text-muted-foreground ml-1">{done}/{total}</span>
                    </h2>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={handlePrint}>
                        <Printer className="h-4 w-4 mr-1.5" /> Print
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleDownload}>
                        <Download className="h-4 w-4 mr-1.5" /> Download
                      </Button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })()}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {packingTips.map((tip) => {
                const TipIcon = tip.icon;
                return (
                  <div key={tip.title} className="rounded-xl bg-card border border-border p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <TipIcon className={`h-5 w-5 ${tip.color}`} />
                      <h3 className="font-display font-semibold text-sm">{tip.title}</h3>
                    </div>
                    <ul className="space-y-1.5">
                      {tip.items.map((item) => {
                        const key = `${tip.title}-${item}`;
                        const checked = checkedItems.has(key);
                        return (
                          <li
                            key={key}
                            onClick={() => toggleChecked(key)}
                            className={`text-sm flex items-center gap-2 cursor-pointer select-none rounded px-1 py-0.5 hover:bg-muted/50 transition-colors ${checked ? "text-muted-foreground line-through" : "text-foreground"}`}
                          >
                            <span className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors ${checked ? "bg-primary border-primary text-primary-foreground" : "border-border"}`}>
                              {checked && <span className="text-[10px]">✓</span>}
                            </span>
                            {item}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default WeatherPage;
