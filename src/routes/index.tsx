import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, TrendingUp, TrendingDown, Wallet, CalendarDays, Hand, Target, Coins, Settings } from "lucide-react";
import { useBirrBuddy, formatBirr, BANKS } from "@/lib/store";
import { TransactionForm } from "@/components/TransactionForm";
import { Button } from "@/components/ui/button";
import { TransactionRow } from "@/components/TransactionRow";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "BirrBuddy — Your balance at a glance" },
      { name: "description", content: "See your balance, income and expenses, and add a transaction in seconds — even offline." },
      { property: "og:title", content: "BirrBuddy — Your balance at a glance" },
      { property: "og:description", content: "Offline-first money tracking for Ethiopia." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { transactions, goals, bank } = useBirrBuddy();
  const [open, setOpen] = useState(false);

  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const topGoal = goals[0];
  const latestDate = [...transactions].sort((a, b) => b.date.localeCompare(a.date))[0]?.date;
  const [editing, setEditing] = useState<(typeof transactions)[number] | undefined>();
  const bankName = BANKS.find((b) => b.id === bank)?.name ?? "My wallet";

  return (
    <div className="px-4 pt-6">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">Selam <Hand aria-hidden="true" className="h-4 w-4" /></p>
          <h1 className="text-2xl font-extrabold tracking-normal">BirrBuddy</h1>
        </div>
        <Link
          to="/settings"
          aria-label="Settings"
          className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground"
        >
          <Settings className="h-3.5 w-3.5" /> Card
        </Link>
      </header>

      <section aria-label="Wallet balance" data-bank={bank} className="balance-hero mb-5 rounded-xl">
        <div className="flex min-h-[165px] flex-col items-center justify-center px-4 py-5 text-center">
          <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-primary-foreground text-primary"><Wallet className="h-6 w-6" /></span>
          <p className="text-xs opacity-90">Current balance</p>
          <p className="mt-1 w-full break-words font-display text-3xl font-extrabold tabular-nums">{formatBirr(balance)}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 bg-primary-foreground/15 px-4 py-3 text-[10px]">
          <div className="flex items-center gap-2"><Wallet className="h-7 w-7 shrink-0 rounded-md bg-primary-foreground/15 p-1.5" /><div><p className="opacity-80">Wallet</p><p className="font-semibold">{bankName} · ETB</p></div></div>
          <div className="flex items-center gap-2"><CalendarDays className="h-7 w-7 shrink-0 rounded-md bg-primary-foreground/15 p-1.5" /><div><p className="opacity-80">Last transaction</p><p className="font-semibold">{latestDate ? new Date(latestDate + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "No transactions"}</p></div></div>
        </div>
      </section>
      <div className="mb-6 grid grid-cols-2 divide-x divide-border border-b border-border pb-5">
        <div className="pr-3"><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingUp className="h-4 w-4 text-income" /> Total income</p><p className="mt-1 break-words text-lg font-bold tabular-nums text-income">{formatBirr(income)}</p></div>
        <div className="pl-4"><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><TrendingDown className="h-4 w-4 text-expense" /> Total expenses</p><p className="mt-1 break-words text-lg font-bold tabular-nums text-expense">{formatBirr(expense)}</p></div>
      </div>

      {topGoal && (
        <Link to="/goals" className="mb-5 block rounded-lg bg-savings p-4 text-savings-foreground">
          <div className="mb-2 flex justify-between text-sm">
            <span className="flex min-w-0 items-center gap-2 font-semibold"><Target aria-hidden="true" className="h-4 w-4 shrink-0" /> {topGoal.title}</span>
            <span className="text-muted-foreground">
              {Math.min(100, Math.round((topGoal.savedAmount / topGoal.targetAmount) * 100))}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-savings-foreground" style={{ width: `${Math.min(100, (topGoal.savedAmount / topGoal.targetAmount) * 100)}%` }} />
          </div>
        </Link>
      )}

      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-lg font-bold">Recent transactions</h2>
        <Link to="/transactions" className="text-sm font-semibold text-primary">See all</Link>
      </div>
      {transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <Coins aria-hidden="true" className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 font-semibold">No transactions yet</p>
          
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.slice(0, 5).map((t) => <TransactionRow key={t.id} tx={t} onClick={() => setEditing(t)} />)}
        </div>
      )}

      <Button
        type="button"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Add transaction"
        className="fixed bottom-20 right-[max(1rem,calc(50%-14rem+1rem))] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95"
      >
        <Plus className="h-7 w-7" />
      </Button>

      {editing && <TransactionForm existing={editing} onClose={() => setEditing(undefined)} />}
      {open && <TransactionForm onClose={() => setOpen(false)} />}
    </div>
  );
}
