import { createFileRoute } from "@tanstack/react-router";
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
        <button onClick={() => setAdding(true)} className="flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1">
        {(["all", "income", "expense"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl py-2 text-sm font-semibold capitalize ${filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
          >
            {f}
          </button>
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
            <button
              onClick={() => { setEditing(selected); setSelected(null); }}
              className="w-full rounded-2xl bg-secondary py-3 font-semibold text-secondary-foreground"
            >
              Edit
            </button>
            <button
              onClick={() => { deleteTransaction(selected.id); setSelected(null); }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-destructive py-3 font-semibold text-destructive-foreground"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </div>
        </div>
      )}

      {editing && <TransactionForm existing={editing} onClose={() => setEditing(null)} />}
      {adding && <TransactionForm onClose={() => setAdding(false)} />}
    </div>
  );
}
