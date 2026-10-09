import { CATEGORY_EMOJI, formatBirr, type Transaction } from "@/lib/store";

export function TransactionRow({ tx, onClick }: { tx: Transaction; onClick?: () => void }) {
  const isIncome = tx.type === "income";
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl bg-card px-3 py-3 text-left transition-colors hover:bg-muted"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-xl">
        {CATEGORY_EMOJI[tx.category] ?? "✨"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{tx.note || tx.category}</span>
        <span className="block text-xs text-muted-foreground">
          {tx.category} · {new Date(tx.date + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        </span>
      </span>
      <span className={`font-bold tabular-nums ${isIncome ? "text-income" : "text-expense"}`}>
        {isIncome ? "+" : "−"}
        {formatBirr(tx.amount)}
      </span>
    </button>
  );
}
