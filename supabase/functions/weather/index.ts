import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface GeoResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { city } = await req.json();
    if (!city) {
      return new Response(JSON.stringify({ error: "city is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Geocode city name
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      return new Response(JSON.stringify({ error: "City not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const loc: GeoResult = geoData.results[0];

    // 2. Fetch weather (including hourly for today)
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,visibility&daily=temperature_2m_max,weather_code&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=5`
    );
    const weather = await weatherRes.json();

    // Extract today's hourly data (24 entries)
    const hourly = weather.hourly.time.slice(0, 24).map((time: string, i: number) => ({
      time: time.split("T")[1], // "HH:MM"
      temp: Math.round(weather.hourly.temperature_2m[i]),
      code: weather.hourly.weather_code[i],
    }));

    const result = {
      location: `${loc.name}, ${loc.country}`,
      current: {
        temp: Math.round(weather.current.temperature_2m),
        humidity: weather.current.relative_humidity_2m,
        wind: Math.round(weather.current.wind_speed_10m),
        visibility: weather.current.visibility ? Math.round(weather.current.visibility / 1000) : null,
        code: weather.current.weather_code,
      },
      hourly,
      daily: weather.daily.time.map((date: string, i: number) => ({
        date,
        tempMax: Math.round(weather.daily.temperature_2m_max[i]),
        code: weather.daily.weather_code[i],
      })),
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Weather error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
