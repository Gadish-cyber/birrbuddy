import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, TrendingUp, TrendingDown, WifiOff } from "lucide-react";
import { useBirrBuddy, formatBirr } from "@/lib/store";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionRow } from "@/components/TransactionRow";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BirrBuddy — Your balance at a glance" },
      { name: "description", content: "See your balance, income and expenses, and add a transaction in seconds — even offline." },
      { property: "og:title", content: "BirrBuddy — Your balance at a glance" },
      { property: "og:description", content: "Offline-first money tracking for Ethiopia." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { transactions, goals } = useBirrBuddy();
  const [open, setOpen] = useState(false);

  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const topGoal = goals[0];

  return (
    <div className="px-4 pt-6">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Selam 👋</p>
          <h1 className="text-2xl font-extrabold tracking-tight">BirrBuddy</h1>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          <WifiOff className="h-3.5 w-3.5" /> Works offline
        </span>
      </header>

      <section className="balance-hero mb-5 rounded-3xl p-5">
        <p className="text-sm opacity-80">Current balance</p>
        <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums" style={{ fontFamily: "var(--font-display)" }}>
          {formatBirr(balance)}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-primary-foreground/10 p-3">
            <p className="flex items-center gap-1 text-xs opacity-80"><TrendingUp className="h-3.5 w-3.5" /> Income</p>
            <p className="mt-0.5 font-bold tabular-nums">{formatBirr(income)}</p>
          </div>
          <div className="rounded-2xl bg-primary-foreground/10 p-3">
            <p className="flex items-center gap-1 text-xs opacity-80"><TrendingDown className="h-3.5 w-3.5" /> Expenses</p>
            <p className="mt-0.5 font-bold tabular-nums">{formatBirr(expense)}</p>
          </div>
        </div>
      </section>

      {topGoal && (
        <Link to="/goals" className="mb-5 block rounded-2xl border border-border bg-card p-4">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-semibold">🎯 {topGoal.title}</span>
            <span className="text-muted-foreground">
              {Math.min(100, Math.round((topGoal.savedAmount / topGoal.targetAmount) * 100))}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, (topGoal.savedAmount / topGoal.targetAmount) * 100)}%` }} />
          </div>
        </Link>
      )}

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">Recent</h2>
        <Link to="/transactions" className="text-sm font-semibold text-primary">See all</Link>
      </div>
      {transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-3xl">🪙</p>
          <p className="mt-2 font-semibold">No transactions yet</p>
          <p className="text-sm text-muted-foreground">Tap + to record your first birr.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.slice(0, 5).map((t) => <TransactionRow key={t.id} tx={t} />)}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Add transaction"
        className="fixed bottom-20 right-[max(1rem,calc(50%-14rem+1rem))] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-gold-foreground shadow-lg transition-transform active:scale-95"
      >
        <Plus className="h-7 w-7" />
      </button>

      {open && <TransactionForm onClose={() => setOpen(false)} />}
    </div>
  );
}
