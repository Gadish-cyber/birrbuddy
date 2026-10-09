import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download } from "lucide-react";
import { useBirrBuddy, formatBirr, CATEGORY_EMOJI, type Transaction } from "@/lib/store";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights — BirrBuddy" },
      { name: "description", content: "Weekly and monthly summaries, spending by category, and CSV export." },
      { property: "og:title", content: "Insights — BirrBuddy" },
      { property: "og:description", content: "See exactly where your birr goes." },
    ],
  }),
  component: InsightsPage,
});

type Period = "week" | "month" | "all";

function inPeriod(t: Transaction, period: Period) {
  if (period === "all") return true;
  const days = period === "week" ? 7 : 30;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - (days - 1));
  return new Date(t.date + "T00:00") >= cutoff;
}

function exportCsv(transactions: Transaction[]) {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [
    "date,type,category,amount,note",
    ...transactions.map((t) => [t.date, t.type, esc(t.category), t.amount.toFixed(2), esc(t.note ?? "")].join(",")),
  ];
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `birrbuddy-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function InsightsPage() {
  const { transactions } = useBirrBuddy();
  const [period, setPeriod] = useState<Period>("month");

  const list = transactions.filter((t) => inPeriod(t, period));
  const income = list.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = list.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const byCategory = new Map<string, number>();
  list.filter((t) => t.type === "expense").forEach((t) => byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount));
  const cats = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const max = cats[0]?.[1] ?? 1;

  return (
    <div className="px-4 pt-6">
      <h1 className="mb-4 text-2xl font-extrabold">Insights</h1>

      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1">
        {([["week", "7 days"], ["month", "30 days"], ["all", "All time"]] as const).map(([p, label]) => (
          <button key={p} onClick={() => setPeriod(p)} className={`rounded-xl py-2 text-sm font-semibold ${period === p ? "bg-card shadow-sm" : "text-muted-foreground"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-card p-4">
          <p className="text-xs text-muted-foreground">Money in</p>
          <p className="text-lg font-bold text-income tabular-nums">{formatBirr(income)}</p>
        </div>
        <div className="rounded-2xl bg-card p-4">
          <p className="text-xs text-muted-foreground">Money out</p>
          <p className="text-lg font-bold text-expense tabular-nums">{formatBirr(expense)}</p>
        </div>
      </div>

      <h2 className="mb-3 text-lg font-bold">Spending by category</h2>
      {cats.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No spending in this period.</p>
      ) : (
        <div className="space-y-3 rounded-3xl bg-card p-4">
          {cats.map(([cat, amt]) => (
            <div key={cat}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">{CATEGORY_EMOJI[cat] ?? "✨"} {cat}</span>
                <span className="tabular-nums text-muted-foreground">
                  {formatBirr(amt)} · {Math.round((amt / expense) * 100)}%
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(amt / max) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => exportCsv(transactions)}
        disabled={transactions.length === 0}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card py-3 font-semibold disabled:opacity-50"
      >
        <Download className="h-4 w-4" /> Export all to CSV
      </button>
    </div>
  );
}
