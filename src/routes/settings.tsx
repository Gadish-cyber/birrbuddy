import { createFileRoute } from "@tanstack/react-router";
import { Check, Landmark } from "lucide-react";
import { useBirrBuddy, setBank, BANKS, type BankId } from "@/lib/store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Settings — BirrBuddy" },
      { name: "description", content: "Pick your bank and your balance card takes on its colors." },
      { property: "og:title", content: "Settings — BirrBuddy" },
      { property: "og:description", content: "Choose CBE, Coop, Awash, Abyssinia or Amhara Bank for your card design." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { bank } = useBirrBuddy();

  return (
    <div className="px-4 pt-6">
      <h1 className="mb-1 text-2xl font-extrabold">Settings</h1>
      <p className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Landmark className="h-4 w-4" /> Choose your bank — your balance card takes on its colors.
      </p>

      <div className="space-y-3" role="radiogroup" aria-label="Bank card design">
        {BANKS.map((b) => {
          const active = bank === b.id;
          return (
            <button
              key={b.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setBank(b.id as BankId)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                active ? "border-primary bg-secondary" : "border-border bg-card"
              }`}
            >
              <span data-bank={b.id} className="balance-hero flex h-12 w-20 shrink-0 items-center justify-center rounded-md">
                <span className="text-[10px] font-extrabold uppercase tracking-wide">{b.short}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{b.name}</span>
                <span className="text-xs text-muted-foreground">{active ? "Current card design" : "Tap to use this design"}</span>
              </span>
              {active && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-4 w-4" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
