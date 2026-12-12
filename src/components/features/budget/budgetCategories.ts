import { Plane, BedDouble, Compass, Utensils, Package, type LucideIcon } from 'lucide-react';
import type { ExpenseCategory } from '@/types';

export interface BudgetCategoryMeta {
  value: ExpenseCategory;
  budgetKey: 'travel' | 'accommodation' | 'activities' | 'food' | 'other';
  label: string;
  icon: LucideIcon;
  badgeClass: string;
  chartColor: string;
}

export const BUDGET_CATEGORIES: BudgetCategoryMeta[] = [
  {
    value: 'transport',
    budgetKey: 'travel',
    label: 'Transport',
    icon: Plane,
    badgeClass: 'bg-primary/10 text-primary border-primary/20',
    chartColor: 'hsl(var(--primary))',
  },
  {
    value: 'accommodation',
    budgetKey: 'accommodation',
    label: 'Accommodation',
    icon: BedDouble,
    badgeClass: 'bg-secondary/12 text-secondary border-secondary/20',
    chartColor: 'hsl(var(--secondary))',
  },
  {
    value: 'activities',
    budgetKey: 'activities',
    label: 'Activities',
    icon: Compass,
    badgeClass: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
    chartColor: 'hsl(168 62% 38%)',
  },
  {
    value: 'food',
    budgetKey: 'food',
    label: 'Food & Dining',
    icon: Utensils,
    badgeClass: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20',
    chartColor: 'hsl(34 78% 52%)',
  },
  {
    value: 'other',
    budgetKey: 'other',
    label: 'Other',
    icon: Package,
    badgeClass: 'bg-muted text-muted-foreground border-border/50',
    chartColor: 'hsl(185 18% 58%)',
  },
];

export const BUDGET_CATEGORY_MAP: Record<ExpenseCategory, BudgetCategoryMeta> =
  BUDGET_CATEGORIES.reduce((acc, item) => {
    acc[item.value] = item;
    return acc;
  }, {} as Record<ExpenseCategory, BudgetCategoryMeta>);
