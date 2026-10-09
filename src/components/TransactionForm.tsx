import { useState } from "react";
import { X } from "lucide-react";
import {
  addTransaction,
  updateTransaction,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  todayISO,
  type Transaction,
  type TransactionType,
} from "@/lib/store";

interface Props {
  existing?: Transaction;
  onClose: () => void;
}

export function TransactionForm({ existing, onClose }: Props) {
  const [type, setType] = useState<TransactionType>(existing?.type ?? "expense");
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [category, setCategory] = useState(existing?.category ?? "Food");
  const [note, setNote] = useState(existing?.note ?? "");
  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [error, setError] = useState("");

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function switchType(next: TransactionType) {
    setType(next);
    setCategory(next === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    const trimmed = note.trim();
    const payload = {
      amount: Math.round(value * 100) / 100,
      type,
      category,
      ...(trimmed ? { note: trimmed } : {}),
      date,
    };
    if (existing) {
      updateTransaction(existing.id, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-card p-5 pb-8 shadow-2xl animate-in slide-in-from-bottom-8 duration-300"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{existing ? "Edit transaction" : "Add transaction"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-muted-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => switchType(t)}
              className={`rounded-xl py-2 text-sm font-semibold capitalize transition-colors ${
                type === t
                  ? t === "expense"
                    ? "bg-expense text-primary-foreground"
                    : "bg-income text-primary-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Amount (Br)
        </label>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          autoFocus
          className="mb-3 w-full rounded-xl border border-input bg-background px-4 py-3 text-2xl font-bold outline-none focus:ring-2 focus:ring-ring"
        />
        {error && <p className="mb-3 text-sm font-medium text-destructive">{error}</p>}

        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Category
        </label>
        <div className="mb-3 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. lunch"
              className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-2xl bg-primary py-3.5 text-base font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {existing ? "Save changes" : "Add transaction"}
        </button>
      </form>
    </div>
  );
}
