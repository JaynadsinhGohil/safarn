import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { PageContainer } from '@/components/layout/PageContainer';
import { useTrip } from '@/context/TripContext';
import { budgetService } from '@/services/budgetService';
import { BudgetSummaryCards } from '@/components/features/budget/BudgetSummary';
import { BudgetCharts } from '@/components/features/budget/BudgetCharts';
import { ExpenseList } from '@/components/features/budget/ExpenseList';
import { AddExpenseSheet } from '@/components/features/budget/AddExpenseSheet';
import { CurrencyToggle } from '@/components/features/budget/CurrencyToggle';
import { BUDGET_CATEGORIES } from '@/components/features/budget/budgetCategories';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';
import { Button } from '@/components/ui/button';
import { Plus, Wallet, ChevronDown, Edit2, MapPin, Users, Calendar, ArrowRight, Sparkles, Check } from 'lucide-react';
import type { Expense } from '@/types';
import { useSettings } from '@/context/SettingsContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { format, parseISO, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';

export function Budget() {
  const { trips, activeTrip, setActiveTrip, addExpense, updateExpense, removeExpense, updateActiveTrip } = useTrip();
  const { profile } = useSettings();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedTripId, setSelectedTripId] = useState<string>('');
  const [tripDropOpen, setTripDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  // Edit budget dialog
  const [editBudgetOpen, setEditBudgetOpen] = useState(false);
  const [budgetForm, setBudgetForm] = useState({ total: 0, travel: 0, accommodation: 0, activities: 0, food: 0, other: 0 });

  const effectiveTripId = selectedTripId || activeTrip?.id || trips[0]?.id || '';

  // Sync context activeTrip when defaulting to first trip
  useEffect(() => {
    if (effectiveTripId && activeTrip?.id !== effectiveTripId) {
      setActiveTrip(effectiveTripId);
    }
  }, [effectiveTripId, activeTrip?.id, setActiveTrip]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setTripDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const currentTrip = trips.find((t) => t.id === effectiveTripId) ?? activeTrip;

  const summary = useMemo(() => {
    return currentTrip ? budgetService.getSummary(currentTrip) : null;
  }, [currentTrip]);

  const handleSelectTrip = (tripId: string) => {
    setSelectedTripId(tripId);
    setActiveTrip(tripId);
    setTripDropOpen(false);
  };

  const handleSaveExpense = (expense: Omit<Expense, 'id'>) => {
    if (editingExpense) {
      updateExpense({ ...expense, id: editingExpense.id } as Expense);
    } else {
      addExpense(expense);
    }
    setEditingExpense(null);
  };

  const openEditBudget = () => {
    if (!currentTrip) return;
    setBudgetForm({
      total: currentTrip.budget?.totalEstimated || 0,
      travel: currentTrip.budget?.categories?.travel || 0,
      accommodation: currentTrip.budget?.categories?.accommodation || 0,
      activities: currentTrip.budget?.categories?.activities || 0,
      food: currentTrip.budget?.categories?.food || 0,
      other: currentTrip.budget?.categories?.other || 0,
    });
    setEditBudgetOpen(true);
  };

  const handleSaveBudget = () => {
    if (!currentTrip) return;
    updateActiveTrip({
      budget: {
        ...currentTrip.budget,
        totalEstimated: budgetForm.total,
        categories: {
          travel: budgetForm.travel,
          accommodation: budgetForm.accommodation,
          activities: budgetForm.activities,
          food: budgetForm.food,
          other: budgetForm.other,
        },
      },
    });
    setEditBudgetOpen(false);
  };

  const expenses = currentTrip?.expenses ?? [];
  const tripNights = currentTrip ? Math.max(0, differenceInDays(parseISO(currentTrip.endDate), parseISO(currentTrip.startDate))) : 0;
  const tripDays = tripNights + 1;
  const hasNoBudget = currentTrip && (!currentTrip.budget?.totalEstimated || currentTrip.budget.totalEstimated === 0);
  const cityRoute = currentTrip?.cities.map((c) => c.name).join(' → ') || '';

  const categorySum =
    budgetForm.travel + budgetForm.accommodation + budgetForm.activities + budgetForm.food + budgetForm.other;

  return (
    <PageContainer maxWidth="wide" className="py-8 pb-24">
      {/* ==================== NO TRIPS STATE ==================== */}
      {trips.length === 0 && (
        <EditorialReveal className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-heading text-2xl font-bold mb-2">No trips to budget</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Create your first trip to start planning and tracking your travel budget.
          </p>
          <Button asChild size="lg">
            <Link to="/trips/new">
              Plan a New Trip <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </EditorialReveal>
      )}

      {trips.length > 0 && (
        <div className="space-y-8">
          {/* ==================== EDITORIAL LEDGER HEADER ==================== */}
          <EditorialReveal className="relative rounded-3xl bg-surface-container-low/80 border border-border/40 p-6 md:p-8 overflow-visible">
            <div className="absolute inset-0 bg-topo-pattern opacity-40 pointer-events-none rounded-3xl" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-primary text-xs font-semibold uppercase tracking-[0.18em] mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-secondary" />
                  <span>Financial Atelier</span>
                </div>
                <h1 className="font-heading text-3xl md:text-4xl font-bold leading-tight mb-1.5">
                  Trip Budget Ledger
                </h1>
                <p className="text-sm text-muted-foreground">
                  Track real-time spend, category allocations, and per-traveler pacing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
                <CurrencyToggle />
                <Button variant="outline" onClick={openEditBudget} disabled={!currentTrip} className="bg-background/80">
                  <Edit2 className="w-4 h-4 mr-2" />
                  {hasNoBudget ? 'Set Budget' : 'Edit Estimate'}
                </Button>
                <Button
                  onClick={() => {
                    setEditingExpense(null);
                    setSheetOpen(true);
                  }}
                  disabled={!currentTrip}
                  className="shadow-md"
                >
                  <Plus className="w-4 h-4 mr-2" /> Add Expense
                </Button>
              </div>
            </div>

            {/* Trip Switcher & Context Strip */}
            {currentTrip && (
              <div className="relative z-20 mt-6 pt-5 border-t border-border/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Trip Switcher Dropdown */}
                <div ref={dropRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setTripDropOpen(!tripDropOpen)}
                    className="flex items-center gap-3 pl-2 pr-4 py-1.5 bg-background/90 backdrop-blur-md border border-border/50 rounded-full text-sm font-medium hover:border-primary/50 transition-all shadow-sm"
                  >
                    <img
                      src={currentTrip.coverImage}
                      alt=""
                      className="w-7 h-7 rounded-full object-cover shrink-0"
                    />
                    <span className="font-semibold truncate max-w-[200px] sm:max-w-xs">{currentTrip.name}</span>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-muted-foreground transition-transform duration-200',
                        tripDropOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {tripDropOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: ATELIER_EASE }}
                        className="absolute top-full left-0 mt-2 bg-background border border-border/50 rounded-2xl shadow-2xl z-30 min-w-[290px] overflow-hidden"
                      >
                        {trips.map((t) => {
                          const isSelected = effectiveTripId === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => handleSelectTrip(t.id)}
                              className={cn(
                                'w-full text-left px-4 py-3 text-sm hover:bg-surface-container transition-colors border-b border-border/30 last:border-0 flex items-center gap-3',
                                isSelected && 'bg-primary/5 text-primary'
                              )}
                            >
                              <img
                                src={t.coverImage}
                                alt=""
                                className="w-9 h-9 rounded-xl object-cover shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <span className={cn('block truncate', isSelected ? 'font-semibold' : 'font-medium')}>
                                  {t.name}
                                </span>
                                <span className="text-xs text-muted-foreground block mt-0.5">
                                  {format(parseISO(t.startDate), 'dd MMM')} – {format(parseISO(t.endDate), 'dd MMM yyyy')}
                                </span>
                              </div>
                              {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Metadata Pills */}
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  {cityRoute && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/75 border border-border/40">
                      <MapPin className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span className="truncate max-w-[220px]">{cityRoute}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/75 border border-border/40">
                    <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                    {format(parseISO(currentTrip.startDate), 'dd MMM')} – {format(parseISO(currentTrip.endDate), 'dd MMM')} ({tripDays}d)
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/75 border border-border/40">
                    <Users className="w-3.5 h-3.5 text-primary shrink-0" />
                    {currentTrip.travelers} Traveler{currentTrip.travelers !== 1 ? 's' : ''}
                  </span>
                  <span
                    className={cn(
                      'font-semibold px-3 py-1.5 rounded-full capitalize',
                      currentTrip.status === 'ongoing'
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                        : currentTrip.status === 'completed'
                        ? 'bg-surface-container text-muted-foreground'
                        : 'bg-primary/10 text-primary'
                    )}
                  >
                    {currentTrip.status === 'ongoing'
                      ? 'In Progress'
                      : currentTrip.status === 'completed'
                      ? 'Completed'
                      : 'Upcoming'}
                  </span>
                </div>
              </div>
            )}
          </EditorialReveal>

          {/* ==================== ZERO BUDGET SETUP STATE ==================== */}
          {hasNoBudget && !sheetOpen && (
            <EditorialReveal className="bg-surface border border-primary/25 rounded-3xl p-8 text-center shadow-sm">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-xl mb-2">Plan your trip budget</h3>
              <p className="text-sm text-muted-foreground mb-5 max-w-sm mx-auto">
                Set an estimated budget to track your spending pace and unlock category insights.
              </p>
              <Button onClick={openEditBudget} className="shadow-md">
                Set Budget <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </EditorialReveal>
          )}

          {/* ==================== BUDGET SUMMARY & CHARTS ==================== */}
          {summary && (
            <>
              <BudgetSummaryCards
                summary={summary}
                travelers={currentTrip?.travelers ?? 1}
                tripDays={tripDays}
              />
              <BudgetCharts summary={summary} />
            </>
          )}

          {/* ==================== EXPENSES ==================== */}
          {currentTrip && (
            <EditorialReveal delay={0.1}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-heading font-semibold text-2xl">Expenses Ledger</h2>
                  {expenses.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      {expenses.length} recorded transaction{expenses.length !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                {expenses.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingExpense(null);
                      setSheetOpen(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add Expense
                  </Button>
                )}
              </div>
              <ExpenseList
                expenses={expenses}
                onEdit={(exp) => {
                  setEditingExpense(exp);
                  setSheetOpen(true);
                }}
                onDelete={removeExpense}
                onAdd={() => {
                  setEditingExpense(null);
                  setSheetOpen(true);
                }}
              />
            </EditorialReveal>
          )}
        </div>
      )}

      {/* ==================== ADD/EDIT EXPENSE SHEET ==================== */}
      <AddExpenseSheet
        open={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        editExpense={editingExpense}
        tripId={effectiveTripId}
        paidBy={profile.name}
      />

      {/* ==================== EDIT BUDGET DIALOG ==================== */}
      <Dialog open={editBudgetOpen} onOpenChange={setEditBudgetOpen}>
        <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden bg-background border-border/40 rounded-3xl">
          <DialogHeader className="px-6 py-5 border-b border-border/40 bg-surface-container-low/60">
            <DialogTitle className="font-heading text-xl">
              {hasNoBudget ? 'Set Your Budget' : 'Edit Budget Estimates'}
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {hasNoBudget
                ? 'Set an overall target and allocate estimates across categories.'
                : 'Refine your planned budget and category allocations.'}
            </p>
          </DialogHeader>

          <div className="p-6 space-y-5">
            {/* Total */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold">Total Estimated Budget</label>
                {categorySum > 0 && categorySum !== budgetForm.total && (
                  <button
                    type="button"
                    onClick={() => setBudgetForm((prev) => ({ ...prev, total: categorySum }))}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Match sum (₹{categorySum.toLocaleString('en-IN')})
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-semibold">
                  ₹
                </span>
                <Input
                  type="number"
                  value={budgetForm.total || ''}
                  onChange={(e) => setBudgetForm({ ...budgetForm, total: Number(e.target.value) })}
                  placeholder="e.g. 40000"
                  className="pl-8 font-semibold tabular-nums"
                />
              </div>
            </div>

            {/* Category estimates */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold text-muted-foreground uppercase tracking-[0.18em]">
                Category Allocations
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {BUDGET_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <div key={cat.value} className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-primary/75" />
                        {cat.label}
                      </label>
                      <Input
                        type="number"
                        value={budgetForm[cat.budgetKey] || ''}
                        onChange={(e) =>
                          setBudgetForm({ ...budgetForm, [cat.budgetKey]: Number(e.target.value) })
                        }
                        placeholder="0"
                        className="tabular-nums"
                      />
                    </div>
                  );
                })}
              </div>

              {categorySum > 0 && (
                <p className="text-xs text-muted-foreground pt-1">
                  Category total: ₹{categorySum.toLocaleString('en-IN')}
                  {budgetForm.total > 0 && categorySum > budgetForm.total && (
                    <span className="text-amber-600 dark:text-amber-400 ml-1">
                      · exceeds total budget
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="px-6 py-4 border-t border-border/40 bg-surface-container-low/60 gap-2">
            <Button variant="outline" onClick={() => setEditBudgetOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBudget}>Save Budget</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
