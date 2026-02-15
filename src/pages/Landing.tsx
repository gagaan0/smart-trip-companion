import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-tourism.jpg";
import {
  MapPin, Hotel, Compass, CreditCard, Bot, Camera,
  Globe, Shield, Star, ArrowRight, Plane
} from "lucide-react";

const features = [
  { icon: Bot, title: "AI Travel Assistant", desc: "Get personalized recommendations and plan trips effortlessly with our intelligent assistant." },
  { icon: Camera, title: "AR Monument Explorer", desc: "Point your camera at monuments to unlock rich history and immersive AR overlays." },
  { icon: Globe, title: "Multilingual Guide", desc: "Audio guides in 50+ languages with real-time translation and text-to-speech." },
  { icon: Hotel, title: "Smart Hotel Booking", desc: "Discover and book nearby hotels with real reviews and instant confirmation." },
  { icon: Plane, title: "Transport Booking", desc: "Book flights, trains, and local transport with AI-optimized itineraries." },
  { icon: CreditCard, title: "Unified Billing", desc: "One dashboard for all payments, invoices, and transaction history." },
];

const stats = [
  { value: "10K+", label: "Monuments" },
  { value: "5K+", label: "Hotels" },
  { value: "50+", label: "Languages" },
  { value: "99%", label: "Uptime" },
];

const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Ancient monuments at golden hour"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/40 to-background" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center max-w-4xl">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 text-primary-foreground text-sm font-medium mb-6 backdrop-blur-sm border border-primary/30">
              <Compass className="h-4 w-4" />
              Smart Tourism Platform
            </span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold text-primary-foreground mb-6 animate-fade-in-up animation-delay-100 leading-tight">
            Explore the World,{" "}
            <span className="text-secondary">Intelligently</span>
          </h1>

          <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 max-w-2xl mx-auto animate-fade-in-up animation-delay-200 font-body">
            AI-powered trip planning, AR monument exploration, multilingual guides, and seamless booking — all in one platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-300">
            <Button variant="warm" size="lg" className="text-base px-8 py-6" asChild>
              <Link to="/auth/signup">
                Start Your Journey <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button variant="glass" size="lg" className="text-base px-8 py-6 text-primary-foreground" asChild>
              <Link to="/vendor/dashboard">
                List Your Property
              </Link>
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-primary-foreground/40 flex items-start justify-center pt-2">
            <div className="w-1.5 h-3 rounded-full bg-primary-foreground/60" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-card border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-4xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="text-primary">Travel Smart</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From planning to exploring, our platform integrates every service a modern traveler needs.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="group p-6 rounded-xl bg-card border border-border hover:shadow-elevated hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vendor CTA */}
      <section className="py-24 bg-gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <Star className="h-10 w-10 text-secondary mx-auto mb-6" />
            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-6">
              Are You a Hotel Owner or Travel Provider?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-10">
              List your properties and services on our platform. Reach thousands of travelers, manage bookings, and grow your revenue — all from one dashboard.
            </p>
            <Button variant="warm" size="lg" className="text-base px-8 py-6" asChild>
              <Link to="/auth/signup?role=vendor">
                Join as Vendor <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-primary" />
              <span className="font-display font-bold text-foreground">Voyageur</span>
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <Link to="/customer/dashboard" className="hover:text-primary transition-colors">Explore</Link>
              <Link to="/vendor/dashboard" className="hover:text-primary transition-colors">Vendors</Link>
            </div>
            <p className="text-xs text-muted-foreground">
              © 2026 Voyageur. Smart Tourism Platform.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
