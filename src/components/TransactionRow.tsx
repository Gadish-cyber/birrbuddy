import { Button } from "@/components/ui/button";
import { formatBirr, type Transaction } from "@/lib/store";
import { CategoryIcon } from "@/components/CategoryIcon";

export function TransactionRow({ tx, onClick }: { tx: Transaction; onClick?: () => void }) {
  const isIncome = tx.type === "income";
  return (
    <Button variant="ghost"
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 h-auto rounded-none border-b border-border bg-card px-0 py-3 text-left transition-colors hover:bg-muted"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-xl">
        <CategoryIcon category={tx.category} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{tx.note || tx.category}</span>
        <span className="block text-xs text-muted-foreground">
          {tx.category} · {new Date(tx.date + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        </span>
      </span>
      <span className={`shrink-0 text-sm font-bold tabular-nums ${isIncome ? "text-income" : "text-expense"}`}>
        {isIncome ? "+" : "−"}
        {formatBirr(tx.amount)}
      </span>
    </Button>
  );
}
