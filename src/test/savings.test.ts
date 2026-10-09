import { describe, it, expect } from "vitest";
import { savingsPlan } from "@/lib/savings";

describe("savingsPlan", () => {
  it("splits 500 Br over 10 days into 50 Br/day", () => {
    const today = new Date("2026-10-01T09:00:00");
    const p = savingsPlan(500, 0, "2026-10-10", today);
    expect(p.daysLeft).toBe(10);
    expect(p.perDay).toBe(50);
    expect(p.perWeek).toBe(350);
  });

  it("returns no daily plan without a deadline", () => {
    expect(savingsPlan(500, 100, undefined).perDay).toBeNull();
  });
});
