import { useSyncExternalStore } from "react";

export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  note?: string;
  date: string; // ISO date string (yyyy-mm-dd)
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline?: string;
}

export type BankId = "cbe" | "coop" | "awash" | "abyssinia" | "amhara";

export const BANKS: { id: BankId; name: string; short: string }[] = [
  { id: "cbe", name: "Commercial Bank of Ethiopia", short: "CBE" },
  { id: "coop", name: "Cooperative Bank of Oromia", short: "Coop" },
  { id: "awash", name: "Awash Bank", short: "Awash" },
  { id: "abyssinia", name: "Bank of Abyssinia", short: "Abyssinia" },
  { id: "amhara", name: "Amhara Bank", short: "Amhara" },
];

const DEFAULT_BANK: BankId = "cbe";

interface BirrBuddyData {
  transactions: Transaction[];
  goals: SavingsGoal[];
  bank: BankId;
}

const STORAGE_KEY = "birrbuddy-data-v1";

const EMPTY_DATA: BirrBuddyData = { transactions: [], goals: [], bank: DEFAULT_BANK };

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "School",
  "Entertainment",
  "Airtime & Data",
  "Health",
  "Clothing",
  "Other",
] as const;

export const INCOME_CATEGORIES = [
  "Allowance",
  "Salary",
  "Side hustle",
  "Gift",
  "Other",
] as const;

let data: BirrBuddyData = EMPTY_DATA;
let hydrated = false;
const listeners = new Set<() => void>();

function load(): BirrBuddyData {
  if (typeof window === "undefined") return EMPTY_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DATA;
    const parsed = JSON.parse(raw) as BirrBuddyData;
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      bank: BANKS.some((b) => b.id === parsed.bank) ? parsed.bank : DEFAULT_BANK,
    };
  } catch {
    return EMPTY_DATA;
  }
}

function ensureHydrated() {
  if (!hydrated) {
    data = load();
    hydrated = true;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  ensureHydrated();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): BirrBuddyData {
  ensureHydrated();
  return data;
}

function getServerSnapshot(): BirrBuddyData {
  return EMPTY_DATA;
}

export function useBirrBuddy(): BirrBuddyData {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function addTransaction(tx: Omit<Transaction, "id">) {
  ensureHydrated();
  data = { ...data, transactions: [{ ...tx, id: uid() }, ...data.transactions] };
  emit();
}

export function updateTransaction(id: string, patch: Partial<Omit<Transaction, "id">>) {
  ensureHydrated();
  data = {
    ...data,
    transactions: data.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
  };
  emit();
}

export function deleteTransaction(id: string) {
  ensureHydrated();
  data = { ...data, transactions: data.transactions.filter((t) => t.id !== id) };
  emit();
}

export function addGoal(goal: Omit<SavingsGoal, "id" | "savedAmount">) {
  ensureHydrated();
  data = { ...data, goals: [...data.goals, { ...goal, savedAmount: 0, id: uid() }] };
  emit();
}

export function updateGoal(id: string, patch: Partial<Omit<SavingsGoal, "id">>) {
  ensureHydrated();
  data = {
    ...data,
    goals: data.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
  };
  emit();
}

export function deleteGoal(id: string) {
  ensureHydrated();
  data = { ...data, goals: data.goals.filter((g) => g.id !== id) };
  emit();
}

export function setBank(bank: BankId) {
  ensureHydrated();
  data = { ...data, bank };
  emit();
}

export function formatBirr(amount: number): string {
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Br`;
}

export function todayISO(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
