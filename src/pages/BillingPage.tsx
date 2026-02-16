import Navbar from "@/components/Navbar";
import { CreditCard, FileText, DollarSign, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const BillingPage = () => {
  const { user } = useAuth();

  const { data: billing = [] } = useQuery({
    queryKey: ["billing", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("billing")
        .select("*")
        .eq("customer_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const totalSpent = billing.filter(b => b.status === "paid").reduce((sum, b) => sum + Number(b.amount), 0);
  const pending = billing.filter(b => b.status === "pending").reduce((sum, b) => sum + Number(b.amount), 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">Billing</h1>
        <p className="text-muted-foreground mb-8">Payments, invoices & transaction history</p>

        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <div className="p-5 rounded-xl bg-card border border-border">
            <DollarSign className="h-5 w-5 text-primary mb-2" />
            <div className="font-display text-2xl font-bold">${totalSpent.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Total Spent</div>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border">
            <FileText className="h-5 w-5 text-secondary mb-2" />
            <div className="font-display text-2xl font-bold">{billing.length}</div>
            <div className="text-sm text-muted-foreground">Invoices</div>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border">
            <CreditCard className="h-5 w-5 text-info mb-2" />
            <div className="font-display text-2xl font-bold">${pending.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </div>
        </div>

        <h2 className="font-display text-xl font-semibold mb-4">Transaction History</h2>
        {billing.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No transactions yet.</p>
        ) : (
          <div className="rounded-xl bg-card border border-border overflow-hidden">
            {billing.map((t, i) => (
              <div key={t.id} className={`flex items-center justify-between p-4 ${i < billing.length - 1 ? "border-b border-border" : ""}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{t.invoice_number || "Invoice"}</div>
                    <div className="text-xs text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold">${Number(t.amount).toFixed(2)}</div>
                    <div className={`text-xs capitalize ${t.status === "paid" ? "text-success" : "text-warning"}`}>{t.status}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default BillingPage;
