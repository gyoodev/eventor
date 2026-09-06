import React, { useState } from 'react';
import { CustomerEvent, EventBudgetItem } from '../../types';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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

  return (
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
      {/* Overview Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="p-3 bg-light rounded-3 border">
            <span className="text-muted small fw-bold text-uppercase d-block mb-1">
              {language === 'bg' ? 'Общ Бюджет' : 'Total Budget'}
            </span>
            <h3 className="fw-extrabold text-dark mb-0">€{totalBudget.toLocaleString()}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="p-3 rounded-3 border bg-purple-light" style={{ backgroundColor: '#FAF5FF', borderColor: '#DDD6FE' }}>
            <span className="text-muted small fw-bold text-uppercase d-block mb-1">
              {language === 'bg' ? 'Капарирано / Изхарчено' : 'Booked / Spent'}
            </span>
            <h3 className="fw-extrabold text-primary mb-0">€{totalSpent.toLocaleString()}</h3>
            <span className="text-muted small">
              {language === 'bg' ? `${percentSpent}% от общо заделените` : `${percentSpent}% of total allocated`}
            </span>
          </div>
        </div>

        <div className="col-md-4">
          <div className="p-3 rounded-3 border" style={{ backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }}>
            <span className="text-muted small fw-bold text-uppercase d-block mb-1">
              {language === 'bg' ? 'Оставащи Средства' : 'Remaining Funds'}
            </span>
            <h3 className="fw-extrabold text-success mb-0">€{remaining.toLocaleString()}</h3>
            <span className="text-muted small">
              {language === 'bg' ? 'Свободни за разпределение' : 'Available to spend'}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="d-flex justify-content-between text-muted small fw-semibold mb-1">
          <span>{language === 'bg' ? 'Усвояване на бюджета' : 'Budget Utilization'}</span>
          <span>{percentSpent}%</span>
        </div>
        <div className="progress" style={{ height: '10px' }}>
          <div
            className={`progress-bar ${percentSpent > 90 ? 'bg-danger' : 'bg-primary'}`}
            style={{ width: `${percentSpent}%` }}
          ></div>
        </div>
      </div>

      {/* Recharts Donut & Breakdown Table */}
      <div className="row g-4 align-items-center">
        <div className="col-lg-5 col-12 text-center">
          <h6 className="fw-bold text-dark mb-3">
            {language === 'bg' ? 'Разходи по категории' : 'Expenses by Category'}
          </h6>
          {chartData.length > 0 ? (
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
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
            <div className="p-5 text-muted small">
              {language === 'bg' ? 'Все още няма записани разходи' : 'No expenses logged yet'}
            </div>
          )}
        </div>

        <div className="col-lg-7 col-12">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small text-uppercase">
                <tr>
                  <th>{language === 'bg' ? 'Категория' : 'Category'}</th>
                  <th>{language === 'bg' ? 'Планирани' : 'Allocated'}</th>
                  <th>{language === 'bg' ? 'Изхарчени' : 'Booked/Spent'}</th>
                  <th>{language === 'bg' ? 'Остатък' : 'Remaining'}</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((item) => {
                  const rem = item.allocated - item.spent;
                  return (
                    <tr key={item.id}>
                      <td className="fw-semibold text-dark">{item.category}</td>
                      <td>€{item.allocated.toLocaleString()}</td>
                      <td>
                        <input
                          type="number"
                          className="form-control form-control-sm"
                          style={{ width: 100 }}
                          value={item.spent}
                          onChange={(e) => handleUpdateSpent(item.id, Number(e.target.value))}
                        />
                      </td>
                      <td className={`fw-bold ${rem < 0 ? 'text-danger' : 'text-success'}`}>
                        €{rem.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Add Budget Category */}
          <form onSubmit={handleAddCategory} className="d-flex gap-2 mt-3 pt-3 border-top">
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder={language === 'bg' ? 'Име на категория (напр. Цветя, Транспорт)' : 'New category name (e.g. Florist, Transport)'}
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
            />
            <input
              type="number"
              className="form-control form-control-sm rounded-3"
              style={{ width: 110 }}
              placeholder={language === 'bg' ? 'Сума €' : 'Allocated €'}
              value={newAlloc}
              onChange={(e) => setNewAlloc(Number(e.target.value))}
            />
            <button type="submit" className="btn btn-outline-primary btn-sm rounded-3 text-nowrap">
              <i className="bi bi-plus"></i> {language === 'bg' ? 'Добави' : 'Add'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
