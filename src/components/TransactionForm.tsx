import { useState } from "react";
import { ChevronLeft, Delete, Check } from "lucide-react";
import {
  addTransaction,
  updateTransaction,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  CATEGORY_EMOJI,
  todayISO,
  type Transaction,
  type TransactionType,
} from "@/lib/store";

interface Props {
  existing?: Transaction;
  onClose: () => void;
}

type Step = "amount" | "category";

export function TransactionForm({ existing, onClose }: Props) {
  const [type, setType] = useState<TransactionType>(existing?.type ?? "expense");
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [category, setCategory] = useState(existing?.category ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [step, setStep] = useState<Step>("amount");
  const [error, setError] = useState("");

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  function switchType(next: TransactionType) {
    setType(next);
    setCategory("");
  }

  function pressKey(key: string) {
    setError("");
    setAmount((prev) => {
      if (key === "back") return prev.slice(0, -1);
      if (key === ".") return prev.includes(".") ? prev : prev + ".";
      const next = prev + key;
      const [, decimals] = next.split(".");
      if (decimals && decimals.length > 2) return prev;
      if (next.replace(".", "").length > 9) return prev;
      return next;
    });
  }

  function goToCategory() {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    setStep("category");
  }

  function save(cat?: string) {
    const chosen = cat ?? category;
    if (!chosen) return;
    const value = Math.round(Number(amount) * 100) / 100;
    const trimmed = note.trim();
    const payload = {
      amount: value,
      type,
      category: chosen,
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

  const displayDate = new Date(date + "T00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-card shadow-2xl animate-in slide-in-from-bottom-8 duration-300"
      >
        {/* Header bar — Monefy style */}
        <div className={`flex items-center justify-between px-4 py-3.5 text-primary-foreground ${type === "expense" ? "bg-expense" : "bg-income"}`}>
          <button type="button" onClick={step === "category" ? () => setStep("amount") : onClose} aria-label="Back" className="rounded-full p-1">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="flex rounded-full bg-primary-foreground/20 p-0.5 text-xs font-bold">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => switchType(t)}
                className={`rounded-full px-3 py-1 capitalize ${type === t ? "bg-primary-foreground text-foreground" : "opacity-80"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button type="button" onClick={onClose} className="text-sm font-semibold opacity-90">
            Cancel
          </button>
        </div>

        <div className="overflow-y-auto p-5 pb-8">
          {/* Date */}
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="sr-only"
            aria-label="Date"
          />
          <p className="mb-4 text-center text-sm font-semibold text-muted-foreground">📅 {displayDate}</p>

          {/* Big amount display */}
          <div className="mb-1 flex items-center justify-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
            <span className="text-xs font-bold text-muted-foreground">ETB</span>
            <span className={`min-w-0 flex-1 truncate text-center text-4xl font-extrabold tabular-nums ${type === "expense" ? "text-expense" : "text-income"}`}>
              {amount || "0"}
            </span>
            <button type="button" onClick={() => pressKey("back")} aria-label="Delete digit" className="rounded-full p-1.5 text-muted-foreground hover:bg-muted">
              <Delete className="h-5 w-5" />
            </button>
          </div>
          {error && <p className="mb-1 text-center text-sm font-medium text-destructive">{error}</p>}

          {/* Note */}
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)"
            className="mb-4 w-full border-b border-border bg-transparent py-2 text-center text-sm outline-none placeholder:text-muted-foreground focus:border-primary"
          />

          {step === "amount" ? (
            <>
              {/* Numeric keypad — Monefy style */}
              <div className="mb-4 grid grid-cols-3 gap-2">
                {keys.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => pressKey(k)}
                    className="flex h-14 items-center justify-center rounded-2xl bg-secondary text-2xl font-bold text-secondary-foreground transition-transform active:scale-95"
                  >
                    {k === "back" ? <Delete className="h-6 w-6" /> : k}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={goToCategory}
                className={`w-full rounded-full py-3.5 text-base font-bold text-primary-foreground transition-transform active:scale-95 ${type === "expense" ? "bg-expense" : "bg-income"}`}
              >
                Select Category
              </button>
            </>
          ) : (
            <>
              {/* Emoji category grid — Monefy style */}
              <div className="mb-4 grid grid-cols-4 gap-3">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    onDoubleClick={() => save(c)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl transition-all ${
                        category === c ? "ring-3 ring-primary bg-muted scale-105" : "bg-muted"
                      }`}
                    >
                      {CATEGORY_EMOJI[c] ?? "✨"}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">{c}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => save()}
                disabled={!category}
                className={`flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-base font-bold text-primary-foreground transition-transform active:scale-95 disabled:opacity-40 ${type === "expense" ? "bg-expense" : "bg-income"}`}
              >
                <Check className="h-5 w-5" /> Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
