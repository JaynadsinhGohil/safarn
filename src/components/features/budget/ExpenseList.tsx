import { useState } from 'react';
import { Pencil, Trash2, Plus, Receipt, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCurrency } from '@/hooks/useCurrency';
import type { Expense, ExpenseCategory } from '@/types';
import { format, parseISO } from 'date-fns';
import { ATELIER_EASE } from '@/components/shared/MotionPrimitives';
import { BUDGET_CATEGORIES, BUDGET_CATEGORY_MAP } from './budgetCategories';
import { cn } from '@/lib/utils';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

export function ExpenseList({ expenses, onEdit, onDelete, onAdd }: ExpenseListProps) {
  const { formatFromINR } = useCurrency();
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (expenses.length === 0) {
    return (
      <div className="bg-surface border border-dashed border-border/60 rounded-3xl p-10 text-center">
        <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Receipt className="w-7 h-7" />
        </div>
        <h4 className="font-heading font-semibold text-lg mb-1.5">No expenses yet</h4>
        <p className="text-sm text-muted-foreground mb-5 max-w-xs mx-auto">
          Start tracking your trip spending to see how your actual costs compare with your plan.
        </p>
        <Button onClick={onAdd} size="sm" className="rounded-full">
          <Plus className="w-4 h-4 mr-2" /> Add your first expense
        </Button>
      </div>
    );
  }

  const filteredExpenses = expenses.filter((e) => {
    const matchesCat = categoryFilter === 'all' || e.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      e.title.toLowerCase().includes(q) ||
      (e.notes && e.notes.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  // Group filtered expenses by date
  const grouped = filteredExpenses.reduce<Record<string, Expense[]>>((acc, e) => {
    const date = e.date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(e);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
  const filteredTotal = filteredExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-4">
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center bg-surface/80 p-2.5 rounded-2xl border border-border/40">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'relative px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors z-10',
              categoryFilter === 'all' ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {categoryFilter === 'all' && (
              <motion.span
                layoutId="expense-category-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
              />
            )}
            All ({expenses.length})
          </button>

          {BUDGET_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.value;
            const Icon = cat.icon;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategoryFilter(cat.value)}
                className={cn(
                  'relative px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors z-10 inline-flex items-center gap-1.5',
                  active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="expense-category-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-primary shadow-sm -z-10"
                  />
                )}
                <Icon className="w-3.5 h-3.5" />
                {cat.label.replace(' & Dining', '')}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-56 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search expenses..."
            className="h-9 pl-8 rounded-full text-xs bg-background border-border/50"
          />
        </div>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="bg-surface border border-border/40 rounded-2xl p-8 text-center">
          <p className="text-sm text-muted-foreground mb-3">No matching expenses found.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCategoryFilter('all');
              setSearchQuery('');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {sortedDates.map((date) => {
            const dayTotal = grouped[date].reduce((s, e) => s + e.amount, 0);
            return (
              <div key={date} className="space-y-2">
                {/* Date header */}
                <div className="flex items-center justify-between px-1">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.16em]">
                    {format(parseISO(date), 'EEE, dd MMM yyyy')}
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground tabular-nums">
                    {formatFromINR(dayTotal)}
                  </p>
                </div>

                <div className="space-y-2">
                  <AnimatePresence initial={false}>
                    {grouped[date].map((expense) => {
                      const meta = BUDGET_CATEGORY_MAP[expense.category] || BUDGET_CATEGORY_MAP.other;
                      const Icon = meta.icon;
                      return (
                        <motion.div
                          key={expense.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.25, ease: ATELIER_EASE }}
                          className="flex items-center gap-3.5 px-4 py-3.5 bg-surface rounded-2xl border border-border/40 hover:border-primary/35 hover:shadow-sm transition-all group"
                        >
                          {/* Category Icon */}
                          <div
                            className={cn(
                              'w-10 h-10 rounded-xl border flex items-center justify-center shrink-0',
                              meta.badgeClass
                            )}
                          >
                            <Icon className="w-4 h-4" />
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{expense.title}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                              <span>{meta.label}</span>
                              {expense.notes && (
                                <>
                                  <span>·</span>
                                  <span className="truncate">{expense.notes}</span>
                                </>
                              )}
                            </p>
                          </div>

                          {/* Amount */}
                          <p className="font-heading font-bold text-base shrink-0 tabular-nums">
                            {formatFromINR(expense.amount)}
                          </p>

                          {/* Actions (always accessible on mobile, reveal on desktop hover/focus) */}
                          <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => onEdit(expense)}
                              aria-label={`Edit ${expense.title}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => onDelete(expense.id)}
                              aria-label={`Delete ${expense.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}

          {/* Ledger Total Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-dashed border-border/70 px-1">
            <p className="text-sm text-muted-foreground">
              Showing {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
            </p>
            <div className="text-right">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground mr-2">Subtotal</span>
              <span className="font-heading font-bold text-lg text-primary tabular-nums">
                {formatFromINR(filteredTotal)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
