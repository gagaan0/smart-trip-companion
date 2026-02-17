import Navbar from "@/components/Navbar";
import { CreditCard, FileText, DollarSign, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const transactions = [
  { id: "INV-001", desc: "Train Paris → Rome", amount: "$120.00", date: "Feb 14, 2026", status: "Paid" },
  { id: "INV-002", desc: "Grand Palace Hotel (3 nights)", amount: "$540.00", date: "Feb 12, 2026", status: "Paid" },
  { id: "INV-003", desc: "Flight Rome → Barcelona", amount: "$280.00", date: "Feb 10, 2026", status: "Pending" },
  { id: "INV-004", desc: "City Tour Guide", amount: "$45.00", date: "Feb 8, 2026", status: "Paid" },
];

const BillingPage = () => {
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
            <div className="font-display text-2xl font-bold">$985.00</div>
            <div className="text-sm text-muted-foreground">Total Spent</div>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border">
            <FileText className="h-5 w-5 text-secondary mb-2" />
            <div className="font-display text-2xl font-bold">4</div>
            <div className="text-sm text-muted-foreground">Invoices</div>
          </div>
          <div className="p-5 rounded-xl bg-card border border-border">
            <CreditCard className="h-5 w-5 text-info mb-2" />
            <div className="font-display text-2xl font-bold">$280.00</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </div>
        </div>

        {/* Transaction List */}
        <h2 className="font-display text-xl font-semibold mb-4">Transaction History</h2>
        <div className="rounded-xl bg-card border border-border overflow-hidden">
          {transactions.map((t, i) => (
            <div key={t.id} className={`flex items-center justify-between p-4 ${i < transactions.length - 1 ? "border-b border-border" : ""}`}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-sm">{t.desc}</div>
                  <div className="text-xs text-muted-foreground">{t.id} · {t.date}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-semibold">{t.amount}</div>
                  <div className={`text-xs ${t.status === "Paid" ? "text-success" : "text-warning"}`}>{t.status}</div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default BillingPage;
