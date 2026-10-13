import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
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
        <button onClick={() => setCreating(true)} className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <Plus className="h-4 w-4" /> New
        </button>
      </div>
      <p className="mb-5 text-sm text-muted-foreground">Tiny Savings Challenge — small steps, big wins.</p>

      {goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="text-3xl">🎧</p>
          <p className="mt-2 font-semibold">Start your first challenge</p>
          <p className="text-sm text-muted-foreground">e.g. save 500 Br for headphones.</p>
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
    <div className="rounded-3xl border border-border bg-card p-4">
      <div className="mb-2 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold">{goal.title}</h3>
          <p className="text-sm text-muted-foreground">
            {formatBirr(goal.savedAmount)} of {formatBirr(goal.targetAmount)}
          </p>
        </div>
        <button onClick={() => deleteGoal(goal.id)} aria-label="Delete goal" className="rounded-full p-1.5 text-muted-foreground hover:bg-muted">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <div className="mb-3 h-3 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
      </div>

      {done ? (
        <p className="mb-3 rounded-xl bg-secondary p-3 text-sm font-semibold text-secondary-foreground">🎉 Goal reached! Well done.</p>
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
          className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button onClick={() => deposit(1)} className="rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground">Save</button>
        <button onClick={() => deposit(-1)} className="rounded-xl bg-muted px-3 text-sm font-semibold text-muted-foreground">Withdraw</button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted p-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="text-sm font-bold tabular-nums">{value}</p>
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
          <button type="button" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <input className={field} placeholder="What are you saving for?" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        <input className={field} type="number" inputMode="decimal" placeholder="Target amount (Br)" value={target} onChange={(e) => setTarget(e.target.value)} />
        <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Deadline (optional)</label>
        <input className={field} type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        <button type="submit" className="w-full rounded-2xl bg-primary py-3.5 font-bold text-primary-foreground">Start challenge</button>
      </form>
    </div>
  );
}
