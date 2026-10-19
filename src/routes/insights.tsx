import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SpendingChart } from "@/components/SpendingChart";
import { Download } from "lucide-react";
import { useBirrBuddy, formatBirr, type Transaction } from "@/lib/store";
import { CategoryIcon } from "@/components/CategoryIcon";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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


  return (
    <div>
      <header className="bg-report px-5 py-6 text-report-foreground"><h1 className="text-2xl font-bold">Spendings</h1></header>
      <div className="px-5 pt-5">
        <p className="text-xs font-medium uppercase text-muted-foreground">Total spendings · {formatBirr(expense)}</p>
        <p className="mt-1 text-xs text-muted-foreground">{period === "week" ? "Last 7 days" : period === "month" ? "Last 30 days" : "All transactions"}</p>
        <ClientOnly fallback={<div className="h-[230px]" />}><SpendingChart categories={cats} total={formatBirr(expense)} /></ClientOnly>
        <div className="mb-5 flex items-center justify-center gap-1" aria-label="Report period">
          {([["week", "Weekly"], ["month", "Monthly"], ["all", "All time"]] as const).map(([p, label]) => (
            <Button key={p} variant="ghost" onClick={() => setPeriod(p)} aria-pressed={period === p} className={`rounded-full px-4 text-xs uppercase ${period === p ? "bg-report text-report-foreground hover:bg-report" : "text-muted-foreground"}`}>{label}</Button>
          ))}
        </div>
        <div className="mb-5 grid grid-cols-2 gap-3 border-y border-border py-4">
          <div><p className="text-xs text-muted-foreground">Money in</p><p className="mt-1 break-words text-lg font-bold text-income tabular-nums">{formatBirr(income)}</p></div>
          <div><p className="text-xs text-muted-foreground">Money out</p><p className="mt-1 break-words text-lg font-bold text-expense tabular-nums">{formatBirr(expense)}</p></div>
        </div>
        <h2 className="mb-3 text-base font-bold">Spending by category</h2>
        {cats.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No spending in this period.</p> : (
          <div className="grid grid-cols-2 gap-3">
            {cats.map(([cat, amt]) => (
              <div key={cat} className="category-tile flex min-h-[118px] min-w-0 flex-col justify-between rounded-md p-3 text-category-foreground">
                <div className="flex items-start gap-2"><CategoryIcon category={cat} className="h-6 w-6 shrink-0" /><div className="min-w-0"><p className="break-words text-base font-semibold tabular-nums">{amt.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p><p className="text-[10px]">ETB</p></div></div>
                <div className="mt-3 flex items-end justify-between gap-2"><span className="text-xs font-medium">{cat}</span><span className="shrink-0 rounded-sm bg-foreground/15 px-2 py-1 text-[10px]">{Math.round(amt / expense * 100)}%</span></div>
              </div>
            ))}
          </div>
        )}
        <Button variant="outline" onClick={() => exportCsv(transactions)} disabled={transactions.length === 0} className="mt-6 h-11 w-full"><Download /> Export all to CSV</Button>
      </div>
    </div>
  );
}
