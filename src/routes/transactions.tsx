import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useBirrBuddy, deleteTransaction, type Transaction } from "@/lib/store";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionRow } from "@/components/TransactionRow";

export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Activity — BirrBuddy" },
      { name: "description", content: "All your income and expenses in one list. Edit or delete any entry." },
      { property: "og:title", content: "Activity — BirrBuddy" },
      { property: "og:description", content: "Every birr in and out, tracked offline." },
    ],
  }),
  component: TransactionsPage,
});

type Filter = "all" | "income" | "expense";

function TransactionsPage() {
  const { transactions } = useBirrBuddy();
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<Transaction | null>(null);

  const list = [...transactions]
    .filter((t) => filter === "all" || t.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">Activity</h1>
        <Button variant="ghost" onClick={() => setAdding(true)} size="icon" aria-label="Add transaction" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-1 border-b border-border pb-2">
        {(["all", "income", "expense"] as const).map((f) => (
          <Button variant="ghost"
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md py-2 text-sm font-semibold capitalize ${filter === f ? "bg-secondary text-secondary-foreground" : "text-muted-foreground"}`}
          >
            {f}
          </Button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Nothing here yet.</p>
      ) : (
        <div className="space-y-2">
          {list.map((t) => <TransactionRow key={t.id} tx={t} onClick={() => setSelected(t)} />)}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md space-y-2 rounded-t-3xl bg-card p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <p className="mb-2 font-bold">{selected.note || selected.category}</p>
            <Button variant="ghost"
              onClick={() => { setEditing(selected); setSelected(null); }}
              className="h-11 w-full rounded-lg bg-secondary py-3 font-semibold text-secondary-foreground"
            >
              Edit
            </Button>
            <Button variant="ghost"
              onClick={() => { deleteTransaction(selected.id); setSelected(null); }}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-destructive py-3 font-semibold text-destructive-foreground"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </div>
        </div>
      )}

      {editing && <TransactionForm existing={editing} onClose={() => setEditing(null)} />}
      {adding && <TransactionForm onClose={() => setAdding(false)} />}
    </div>
  );
}
