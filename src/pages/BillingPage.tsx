import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { CreditCard, FileText, DollarSign, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type BillingRecord = {
  id: string;
  amount: number;
  status: string;
  invoice_number: string | null;
  payment_method: string | null;
  created_at: string;
};

const BillingPage = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState<BillingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchBilling = async () => {
      const { data } = await supabase
        .from("billing")
        .select("*")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });
      if (data) setRecords(data);
      setLoading(false);
    };
    fetchBilling();
  }, [user]);

  const totalSpent = records.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount, 0);
  const pending = records.filter((r) => r.status === "pending").reduce((s, r) => s + r.amount, 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4 max-w-4xl">
        <h1 className="font-display text-3xl font-bold mb-2">Billing</h1>
        <p className="text-muted-foreground mb-8">Payments, invoices & transaction history</p>

        {/* Summary */}
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <div className="p-5 rounded-xl bg-card border border-border">
            <DollarSign className="h-5 w-5 text-primary mb-2" />
            <div className="font-display text-2xl font-bold">${totalSpent.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Total Spent</div>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border">
            <FileText className="h-5 w-5 text-secondary mb-2" />
            <div className="font-display text-2xl font-bold">{records.length}</div>
            <div className="text-sm text-muted-foreground">Invoices</div>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border">
            <CreditCard className="h-5 w-5 text-info mb-2" />
            <div className="font-display text-2xl font-bold">${pending.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </div>
        </div>

        {/* Transaction List */}
        <h2 className="font-display text-xl font-semibold mb-4">Transaction History</h2>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-xl bg-card border border-border p-12 text-center">
            <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No billing records yet.</p>
          </div>
        ) : (
          <div className="rounded-xl bg-card border border-border overflow-hidden">
            {records.map((t, i) => (
              <div key={t.id} className={`flex items-center justify-between p-4 ${i < records.length - 1 ? "border-b border-border" : ""}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{t.invoice_number ?? "Invoice"}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.payment_method ?? "Card"} · {new Date(t.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold">${t.amount.toFixed(2)}</div>
                    <div className={`text-xs capitalize ${t.status === "paid" ? "text-success" : "text-warning"}`}>{t.status}</div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Download className="h-3.5 w-3.5" />
                  </Button>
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
