import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Receipt } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Expense } from '@/types';
import { ATELIER_EASE } from '@/components/shared/MotionPrimitives';
import { BUDGET_CATEGORIES } from './budgetCategories';
import { cn } from '@/lib/utils';

const schema = z.object({
  title: z.string().min(2, 'Title is required'),
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive('Amount must be positive'),
  category: z.enum(['transport', 'accommodation', 'activities', 'food', 'other']),
  date: z.string().min(1, 'Date is required'),
  notes: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

interface AddExpenseSheetProps {
  open: boolean;
  onClose: () => void;
  onSave: (expense: Omit<Expense, 'id'>) => void;
  editExpense?: Expense | null;
  tripId: string;
  paidBy: string;
}

export function AddExpenseSheet({
  open,
  onClose,
  onSave,
  editExpense,
  tripId,
  paidBy,
}: AddExpenseSheetProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'other', date: new Date().toISOString().slice(0, 10) },
  });

  const selectedCategory = watch('category');

  useEffect(() => {
    if (editExpense) {
      reset({
        title: editExpense.title,
        amount: editExpense.amount,
        category: editExpense.category,
        date: editExpense.date,
        notes: editExpense.notes ?? '',
      });
    } else {
      reset({ category: 'other', date: new Date().toISOString().slice(0, 10), title: '', notes: '' });
    }
  }, [editExpense, reset, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const onSubmit = (data: FormValues) => {
    onSave({
      tripId,
      title: data.title,
      amount: data.amount,
      currency: 'INR',
      category: data.category,
      date: data.date,
      paidBy,
      notes: data.notes,
      ...(editExpense ? { id: editExpense.id } : {}),
    } as Omit<Expense, 'id'>);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm z-40"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={editExpense ? 'Edit Expense' : 'Add Expense'}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.32, ease: ATELIER_EASE }}
            className="fixed bottom-0 left-0 right-0 md:inset-y-0 md:right-0 md:left-auto md:w-[420px] bg-background z-50 flex flex-col shadow-2xl rounded-t-3xl md:rounded-none md:rounded-l-3xl border-t md:border-l border-border/40 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border/40 bg-surface-container-low/60">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-heading font-semibold text-lg leading-tight">
                    {editExpense ? 'Edit Expense' : 'Log Expense'}
                  </h2>
                  <p className="text-xs text-muted-foreground">Record a trip transaction in INR</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close expense drawer"
                className="p-2 hover:bg-surface-container rounded-full transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Category Selector */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5 block">
                  Category
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {BUDGET_CATEGORIES.map((c) => {
                    const Icon = c.icon;
                    const active = selectedCategory === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setValue('category', c.value)}
                        className={cn(
                          'p-2.5 rounded-2xl border text-center transition-all flex flex-col items-center gap-1',
                          active
                            ? 'border-primary bg-primary/8 text-primary shadow-sm'
                            : 'border-border/50 bg-surface hover:border-primary/35 text-muted-foreground'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-[10px] font-medium truncate w-full">
                          {c.label.replace(' & Dining', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium block">Description</label>
                <Input {...register('title')} placeholder="e.g. Boutique Hotel Check-in" />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium block">Amount (₹)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-semibold">
                    ₹
                  </span>
                  <Input
                    {...register('amount', { valueAsNumber: true })}
                    type="number"
                    step="1"
                    className="pl-8 font-semibold tabular-nums"
                    placeholder="0"
                  />
                </div>
                {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium block">Date</label>
                <Input {...register('date')} type="date" />
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium block">Notes (optional)</label>
                <Input {...register('notes')} placeholder="e.g. Split between 2 travelers" />
              </div>

              <div className="pt-2">
                <Button type="submit" size="lg" className="w-full shadow-md">
                  {editExpense ? 'Update Expense' : 'Add Expense'}
                </Button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
