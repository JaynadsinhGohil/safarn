import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { motion } from 'framer-motion';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { useCurrency } from '@/hooks/useCurrency';
import type { BudgetSummary } from '@/services/budgetService';
import { ATELIER_EASE, EditorialReveal } from '@/components/shared/MotionPrimitives';
import { BUDGET_CATEGORY_MAP } from './budgetCategories';
import { cn } from '@/lib/utils';

interface BudgetChartsProps {
  summary: BudgetSummary;
}

function CustomBarTooltip({
  active,
  payload,
  label,
  formatFromINR,
}: {
  active?: boolean;
  payload?: { name: string; value: number }[];
  label?: string;
  formatFromINR: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-background/95 backdrop-blur-md border border-border/50 rounded-xl shadow-xl p-3 min-w-[155px]">
      <p className="font-heading font-semibold text-sm mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center justify-between gap-4 text-xs py-0.5">
          <span className="text-muted-foreground">{p.name}</span>
          <span className="font-semibold tabular-nums">{formatFromINR(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function CustomPieTooltip({
  active,
  payload,
  formatFromINR,
}: {
  active?: boolean;
  payload?: { name: string; value: number }[];
  formatFromINR: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-background/95 backdrop-blur-md border border-border/50 rounded-xl shadow-xl p-3 text-sm">
      <p className="font-heading font-semibold">{p.name}</p>
      <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">{formatFromINR(p.value)}</p>
    </div>
  );
}

export function BudgetCharts({ summary }: BudgetChartsProps) {
  const { formatFromINR } = useCurrency();

  const activeCategories = summary.categoryBreakdown.filter((c) => c.estimated > 0 || c.actual > 0);

  const barData = activeCategories.map((c) => {
    const meta = BUDGET_CATEGORY_MAP[c.category];
    return {
      name: meta.label.replace(' & Dining', ''),
      Estimated: c.estimated,
      Actual: c.actual,
      over: c.actual > c.estimated && c.estimated > 0,
    };
  });

  const pieData = summary.categoryBreakdown
    .filter((c) => c.actual > 0)
    .map((c) => {
      const meta = BUDGET_CATEGORY_MAP[c.category];
      return {
        category: c.category,
        name: meta.label,
        value: c.actual,
        color: meta.chartColor,
      };
    });

  const hasData = summary.actual > 0 || summary.estimated > 0;

  if (!hasData) {
    return (
      <EditorialReveal className="bg-surface border border-border/40 rounded-3xl p-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
          <BarChart3 className="w-7 h-7" />
        </div>
        <p className="font-heading font-semibold text-base mb-1">No data to chart yet</p>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          Set your budget estimate and log expenses to unlock visual category breakdowns.
        </p>
      </EditorialReveal>
    );
  }

  return (
    <div className="space-y-5">
      {/* === SIDE-BY-SIDE ANALYTICS DECK === */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bar Chart */}
        {barData.length > 0 && (
          <EditorialReveal
            className={cn(
              'bg-surface border border-border/40 rounded-3xl p-5 md:p-6 shadow-sm',
              pieData.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  Estimated vs Actual
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">Category pacing comparison</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary/25 inline-block" /> Estimated
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" /> Actual
                </span>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={235}>
              <BarChart data={barData} margin={{ top: 6, right: 6, left: -12, bottom: 0 }} barGap={5} barCategoryGap="26%">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.35} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
                />
                <Tooltip
                  content={<CustomBarTooltip formatFromINR={formatFromINR} />}
                  cursor={{ fill: 'hsl(var(--muted) / 0.45)', radius: 8 }}
                />
                <Bar dataKey="Estimated" fill="hsl(var(--primary) / 0.22)" radius={[6, 6, 0, 0]} name="Estimated" />
                <Bar dataKey="Actual" radius={[6, 6, 0, 0]} name="Actual">
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={entry.over ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </EditorialReveal>
        )}

        {/* Donut Breakdown Chart */}
        {pieData.length > 0 && (
          <EditorialReveal
            delay={0.08}
            className={cn(
              'bg-surface border border-border/40 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col justify-between',
              barData.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
            )}
          >
            <div className="mb-3">
              <h3 className="font-heading text-lg font-semibold flex items-center gap-2">
                <PieChartIcon className="w-4 h-4 text-secondary" />
                Spending Mix
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">Share of actual expenditure</p>
            </div>

            <div className="relative w-full h-[185px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height={185}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip formatFromINR={formatFromINR} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Spent</span>
                <span className="font-heading text-sm font-bold text-foreground">
                  {formatFromINR(summary.actual)}
                </span>
              </div>
            </div>

            <div className="space-y-2 mt-2">
              {pieData.map((d) => {
                const pct = summary.actual > 0 ? Math.round((d.value / summary.actual) * 100) : 0;
                const meta = BUDGET_CATEGORY_MAP[d.category];
                const Icon = meta.icon;
                return (
                  <div key={d.name} className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                      <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="text-muted-foreground truncate">{d.name}</span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                      <span className="text-muted-foreground">{pct}%</span>
                      <span className="font-semibold text-foreground">{formatFromINR(d.value)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </EditorialReveal>
        )}
      </div>

      {/* === CATEGORY CARDS ROW === */}
      {activeCategories.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {activeCategories.map((c, idx) => {
            const pct = c.estimated > 0 ? Math.min((c.actual / c.estimated) * 100, 100) : 0;
            const over = c.estimated > 0 && c.actual > c.estimated;
            const meta = BUDGET_CATEGORY_MAP[c.category];
            const Icon = meta.icon;

            return (
              <motion.div
                key={c.category}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: ATELIER_EASE }}
                whileHover={{ y: -3, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
                className="bg-surface border border-border/40 hover:border-primary/35 rounded-2xl p-4 shadow-sm transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={cn('w-8 h-8 rounded-xl border flex items-center justify-center', meta.badgeClass)}>
                    <Icon className="w-4 h-4" />
                  </span>
                  {over && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                      Over
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-muted-foreground mb-0.5 truncate">{meta.label}</p>
                <p className="font-heading font-bold text-base tabular-nums">{formatFromINR(c.actual)}</p>
                {c.estimated > 0 && (
                  <>
                    <div className="h-1.5 bg-surface-container rounded-full mt-2.5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.1 + idx * 0.05, ease: ATELIER_EASE }}
                        className={cn('h-full rounded-full', over ? 'bg-destructive' : 'bg-primary')}
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 tabular-nums">
                      of {formatFromINR(c.estimated)}
                    </p>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
