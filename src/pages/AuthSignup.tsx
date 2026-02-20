import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Compass, Mail, Lock, User, Phone, Building, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AuthSignup = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");
  const [role, setRole] = useState<"customer" | "vendor">(roleParam === "vendor" ? "vendor" : "customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone,
          role,
          business_name: role === "vendor" ? name : undefined,
        },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    if (data.user && !data.session) {
      toast.success("Check your email to confirm your account!");
      navigate("/auth/login");
    } else if (data.session) {
      toast.success("Account created successfully!");
      navigate(role === "vendor" ? "/vendor/dashboard" : "/customer/dashboard");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-hero items-center justify-center p-12">
        <div className="max-w-md text-center">
          <Compass className="h-16 w-16 text-secondary mx-auto mb-8" />
          <h1 className="font-display text-4xl font-bold text-primary-foreground mb-4">
            {role === "vendor" ? "Grow Your Business" : "Start Your Adventure"}
          </h1>
          <p className="text-primary-foreground/70 text-lg">
            {role === "vendor"
              ? "List your properties and reach thousands of travelers worldwide."
              : "Join millions of smart travelers exploring the world with AI."}
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <Compass className="h-7 w-7 text-primary" />
            <span className="font-display text-xl font-bold">Voyageur</span>
          </div>

          <h2 className="font-display text-3xl font-bold mb-2">Create Account</h2>
          <p className="text-muted-foreground mb-8">
            {role === "vendor" ? "Register your business" : "Join as a traveler"}
          </p>

          <div className="flex rounded-lg bg-muted p-1 mb-6">
            <button
              onClick={() => setRole("customer")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === "customer" ? "bg-background shadow-soft text-foreground" : "text-muted-foreground"}`}
            >
              Customer
            </button>
            <button
              onClick={() => setRole("vendor")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === "vendor" ? "bg-background shadow-soft text-foreground" : "text-muted-foreground"}`}
            >
              Vendor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium">
                {role === "vendor" ? "Business Name" : "Full Name"}
              </Label>
              <div className="relative mt-1.5">
                {role === "vendor" ? (
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                ) : (
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                )}
                <Input id="name" placeholder={role === "vendor" ? "Your Hotel / Business" : "John Doe"} className="pl-10" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>
            <div>
              <Label htmlFor="email" className="text-sm font-medium">Email</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="you@example.com" className="pl-10" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>
            <div>
              <Label htmlFor="phone" className="text-sm font-medium">Phone</Label>
              <div className="relative mt-1.5">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="phone" type="tel" placeholder="+1 234 567 890" className="pl-10" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" className="pl-10" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
            </div>
            <Button variant="hero" className="w-full py-5" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"} {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link to={`/auth/login?role=${role}`} className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthSignup;
