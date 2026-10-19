import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Plus, Trash2, X, Target, Headphones, PartyPopper } from "lucide-react";
import { useBirrBuddy, addGoal, updateGoal, deleteGoal, formatBirr, type SavingsGoal } from "@/lib/store";
import { savingsPlan } from "@/lib/savings";

export const Route = createFileRoute("/goals")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Tiny Savings Challenge — BirrBuddy" },
      { name: "description", content: "Set a savings goal and get small daily and weekly amounts to put aside." },
      { property: "og:title", content: "Tiny Savings Challenge — BirrBuddy" },
      { property: "og:description", content: "Save toward headphones, school fees, or anything — one small step at a time." },
    ],
  }),
  component: GoalsPage,
});

function GoalsPage() {
  const { goals } = useBirrBuddy();
  const [creating, setCreating] = useState(false);

  return (
    <div className="px-4 pt-6">
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Savings goals</h1>
        <Button variant="ghost" onClick={() => setCreating(true)} size="icon" aria-label="New savings goal" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">Tiny Savings Challenge</p>

      {goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <Headphones aria-hidden="true" className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 font-semibold">Start your first challenge</p>
          
        </div>
      ) : (
        <div className="space-y-3">{goals.map((g) => <GoalCard key={g.id} goal={g} />)}</div>
      )}

      {creating && <GoalForm onClose={() => setCreating(false)} />}
    </div>
  );
}

function GoalCard({ goal }: { goal: SavingsGoal }) {
  const [amount, setAmount] = useState("");
  const pct = Math.min(100, (goal.savedAmount / goal.targetAmount) * 100);
  const plan = savingsPlan(goal.targetAmount, goal.savedAmount, goal.deadline);
  const done = goal.savedAmount >= goal.targetAmount;

  function deposit(sign: 1 | -1) {
    const v = Number(amount);
    if (!Number.isFinite(v) || v <= 0) return;
    updateGoal(goal.id, { savedAmount: Math.max(0, Math.round((goal.savedAmount + sign * v) * 100) / 100) });
    setAmount("");
  }

  return (
    <div className="border-b border-border pb-6">
      <div className="mb-3 flex items-center justify-between gap-2"><h2 className="min-w-0 break-words text-lg font-bold">{goal.title}</h2><Button variant="ghost" size="icon" onClick={() => deleteGoal(goal.id)} aria-label="Delete goal" className="shrink-0 text-muted-foreground"><Trash2 /></Button></div>
      <div className="mb-4 flex items-start gap-3 rounded-lg bg-savings p-4 text-savings-foreground">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-savings-foreground/85 text-savings"><Target className="h-8 w-8" /></span>
        <div className="min-w-0 flex-1"><p className="text-xs opacity-85">Saved so far</p><p className="mt-1 break-words text-2xl font-semibold tabular-nums">{formatBirr(goal.savedAmount)}</p>
          <div className="mt-3 flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-savings-foreground/25"><div className="h-full rounded-full bg-savings-foreground transition-all" style={{ width: `${pct}%` }} /></div><span className="text-xs tabular-nums">{Math.round(pct)}%</span></div>
          <p className="mt-3 text-xs opacity-90">Target {formatBirr(goal.targetAmount)}{goal.deadline ? ` · ${plan.daysLeft} days left` : ""}</p>
        </div>
      </div>
      {goal.deadline && <p className="mb-3 text-xs text-muted-foreground">Deadline · {new Date(goal.deadline + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>}

      {done ? (
        <p className="mb-3 flex items-center gap-2 rounded-xl bg-secondary p-3 text-sm font-semibold text-secondary-foreground"><PartyPopper aria-hidden="true" className="h-5 w-5 shrink-0" /> Goal reached! Well done.</p>
      ) : plan.perDay !== null ? (
        <div className="mb-3 grid grid-cols-3 gap-2 text-center">
          <Stat label="Per day" value={formatBirr(plan.perDay)} />
          <Stat label="Per week" value={formatBirr(plan.perWeek ?? 0)} />
          <Stat label="Days left" value={String(plan.daysLeft)} />
        </div>
      ) : (
        <p className="mb-3 text-sm text-muted-foreground">{formatBirr(plan.remaining)} to go. Add a deadline for a daily plan.</p>
      )}

      <div className="flex gap-2">
        <input
          type="number"
          inputMode="decimal"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          aria-label="Savings amount"
          className="min-w-0 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <Button variant="ghost" onClick={() => deposit(1)} className="h-auto rounded-md bg-savings px-3 text-savings-foreground hover:bg-savings/90 text-sm font-semibold">Save</Button>
        <Button variant="ghost" onClick={() => deposit(-1)} className="h-auto rounded-md bg-muted px-2 text-sm font-semibold text-muted-foreground">Withdraw</Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md bg-muted p-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-bold tabular-nums">{value}</p>
    </div>
  );
}

function GoalForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = Number(target);
    if (!title.trim()) return setError("Give your goal a name.");
    if (!Number.isFinite(v) || v <= 0) return setError("Target must be greater than 0.");
    addGoal({ title: title.trim(), targetAmount: v, ...(deadline ? { deadline } : {}) });
    onClose();
  }

  const field = "w-full rounded-xl border border-input bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-ring";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-3 rounded-t-3xl bg-card p-5 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">New savings goal</h2>
          <Button variant="ghost" type="button" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></Button>
        </div>
        <input className={field} placeholder="What are you saving for?" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        <input className={field} type="number" inputMode="decimal" placeholder="Target amount (Br)" value={target} onChange={(e) => setTarget(e.target.value)} />
        <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Deadline (optional)</label>
        <input className={field} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        <Button variant="ghost" type="submit" className="h-12 w-full rounded-lg bg-primary hover:bg-primary/90 py-3.5 font-bold text-primary-foreground">Start challenge</Button>
      </form>
    </div>
  );
}
