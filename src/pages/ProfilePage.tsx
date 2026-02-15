import Navbar from "@/components/Navbar";
import { User, Mail, Phone, Globe, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ProfilePage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-2xl">
        <h1 className="font-display text-3xl font-bold mb-2">Profile</h1>
        <p className="text-muted-foreground mb-8">Manage your account settings</p>

        <div className="rounded-xl bg-card border border-border p-6">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold">John Traveler</h2>
              <p className="text-sm text-muted-foreground">Customer account</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <Label className="text-sm font-medium">Full Name</Label>
              <div className="relative mt-1.5">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input defaultValue="John Traveler" className="pl-10" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Email</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input defaultValue="john@example.com" className="pl-10" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Phone</Label>
              <div className="relative mt-1.5">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input defaultValue="+1 234 567 890" className="pl-10" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Preferred Language</Label>
              <div className="relative mt-1.5">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input defaultValue="English" className="pl-10" />
              </div>
            </div>
            <Button variant="hero" className="mt-4">
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
