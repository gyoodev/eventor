import React, { useState } from 'react';
import { CustomerEvent, EventBudgetItem } from '../../types';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { Wallet, TrendingDown, PiggyBank, Plus } from 'lucide-react';
import { IconOrb } from '../ui/AnimatedIcon';

interface BudgetTrackerProps {
  event: CustomerEvent;
}

const COLORS = ['#0D8DB8', '#134576', '#5CEADB', '#F59E0B', '#10B981', '#0EA5E9', '#94A3B8'];

export const BudgetTracker: React.FC<BudgetTrackerProps> = ({ event }) => {
  const { language } = useTranslation();
  const { showToast } = useToast();
  const [budgets, setBudgets] = useState<EventBudgetItem[]>(event.budgets || []);
  const [newCat, setNewCat] = useState('');
  const [newAlloc, setNewAlloc] = useState(500);

  const totalBudget = event.budget;
  const totalSpent = budgets.reduce((acc, curr) => acc + curr.spent, 0);
  const remaining = Math.max(0, totalBudget - totalSpent);
  const percentSpent = Math.min(100, Math.round((totalSpent / totalBudget) * 100));

  const chartData = budgets
    .filter((b) => b.spent > 0)
    .map((b) => ({
      name: b.category,
      value: b.spent,
    }));

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) return;

    const updated: EventBudgetItem = {
      id: `bg-${Date.now()}`,
      category: newCat.trim(),
      allocated: newAlloc,
      spent: 0,
    };

    const nextBudgets = [...budgets, updated];
    setBudgets(nextBudgets);
    storage.saveEvent({ ...event, budgets: nextBudgets });
    showToast(language === 'bg' ? `Добавена ${newCat} към бюджета` : `Added ${newCat} to budget plan`, 'success');
    setNewCat('');
  };

  const handleUpdateSpent = (id: string, newSpent: number) => {
    const nextBudgets = budgets.map((b) => (b.id === id ? { ...b, spent: newSpent } : b));
    setBudgets(nextBudgets);
    storage.saveEvent({ ...event, budgets: nextBudgets });
  };

  const stats = [
    {
      label: language === 'bg' ? 'Общ Бюджет' : 'Total Budget',
      value: `€${totalBudget.toLocaleString()}`,
      tone: 'cyan' as const,
      icon: Wallet,
      sub: language === 'bg' ? 'Планирана рамка' : 'Planned envelope',
    },
    {
      label: language === 'bg' ? 'Капарирано / Изхарчено' : 'Booked / Spent',
      value: `€${totalSpent.toLocaleString()}`,
      tone: 'violet' as const,
      icon: TrendingDown,
      sub: language === 'bg' ? `${percentSpent}% от общо заделените` : `${percentSpent}% of total allocated`,
    },
    {
      label: language === 'bg' ? 'Оставащи Средства' : 'Remaining Funds',
      value: `€${remaining.toLocaleString()}`,
      tone: 'emerald' as const,
      icon: PiggyBank,
      sub: language === 'bg' ? 'Свободни за разпределение' : 'Available to spend',
    },
  ];

  return (
    <div className="ep-card p-5 sm:p-6">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-white p-4 flex items-start gap-3 hover:border-cyan-200 hover:shadow-md hover:shadow-cyan-900/5 transition-all"
          >
            <IconOrb icon={s.icon} tone={s.tone} size="md" animation="float" />
            <div className="min-w-0">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                {s.label}
              </span>
              <div className="text-xl font-black text-slate-900 font-mono tracking-tight">{s.value}</div>
              <span className="text-[11px] text-slate-500 font-medium">{s.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mb-5">
        <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
          <span>{language === 'bg' ? 'Усвояване на бюджета' : 'Budget Utilization'}</span>
          <span className="font-mono text-slate-800">{percentSpent}%</span>
        </div>
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              percentSpent > 90
                ? 'bg-gradient-to-r from-rose-500 to-orange-400'
                : 'bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400'
            }`}
            style={{ width: `${percentSpent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Donut chart */}
        <div className="lg:col-span-5 text-center">
          <h6 className="font-extrabold text-slate-900 text-sm mb-2">
            {language === 'bg' ? 'Разходи по категории' : 'Expenses by Category'}
          </h6>
          {chartData.length > 0 ? (
            <div style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`€${value}`, language === 'bg' ? 'Изхарчени' : 'Spent']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-400 text-xs font-medium">
              {language === 'bg' ? 'Все още няма записани разходи' : 'No expenses logged yet'}
            </div>
          )}
        </div>

        {/* Breakdown & add form */}
        <div className="lg:col-span-7">
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="text-left font-extrabold px-3 py-2.5">{language === 'bg' ? 'Категория' : 'Category'}</th>
                  <th className="text-left font-extrabold px-3 py-2.5">{language === 'bg' ? 'Планирани' : 'Allocated'}</th>
                  <th className="text-left font-extrabold px-3 py-2.5">{language === 'bg' ? 'Изхарчени' : 'Booked/Spent'}</th>
                  <th className="text-left font-extrabold px-3 py-2.5">{language === 'bg' ? 'Остатък' : 'Remaining'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {budgets.map((item) => {
                  const rem = item.allocated - item.spent;
                  return (
                    <tr key={item.id} className="hover:bg-cyan-50/30 transition-colors">
                      <td className="px-3 py-2.5 font-bold text-slate-800">{item.category}</td>
                      <td className="px-3 py-2.5 text-slate-600 font-semibold font-mono">€{item.allocated.toLocaleString()}</td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          className="w-24 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                          value={item.spent}
                          onChange={(e) => handleUpdateSpent(item.id, Number(e.target.value))}
                        />
                      </td>
                      <td className={`px-3 py-2.5 font-black font-mono ${rem < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        €{rem.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Add Budget Category */}
          <form onSubmit={handleAddCategory} className="flex flex-wrap sm:flex-nowrap gap-2 mt-3 pt-3 border-t border-slate-100">
            <input
              type="text"
              className="ep-input !py-2 !px-3 !text-xs flex-1 min-w-[140px]"
              placeholder={language === 'bg' ? 'Име на категория (напр. Цветя, Транспорт)' : 'New category name (e.g. Florist, Transport)'}
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <input
              type="number"
              className="ep-input !py-2 !px-3 !text-xs w-24"
              placeholder={language === 'bg' ? 'Сума €' : 'Allocated €'}
              value={newAlloc}
              onChange={(e) => setNewAlloc(Number(e.target.value))}
            />
            <button
              type="submit"
              className="btn-primary-modern inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {language === 'bg' ? 'Добави' : 'Add'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
