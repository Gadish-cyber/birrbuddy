import { Banknote, BookOpen, BriefcaseBusiness, Bus, Clapperboard, Gift, Pill, Shirt, Smartphone, Sparkles, Utensils, Wrench, type LucideIcon, type LucideProps } from "lucide-react";

const categoryIcons: Record<string, LucideIcon> = {
  Food: Utensils,
  Transport: Bus,
  School: BookOpen,
  Entertainment: Clapperboard,
  "Airtime & Data": Smartphone,
  Health: Pill,
  Clothing: Shirt,
  Allowance: Banknote,
  Salary: BriefcaseBusiness,
  "Side hustle": Wrench,
  Gift,
  Other: Sparkles,
};

export function CategoryIcon({ category, ...props }: LucideProps & { category: string }) {
  const Icon = categoryIcons[category] ?? Sparkles;
  return <Icon aria-hidden="true" {...props} />;
}