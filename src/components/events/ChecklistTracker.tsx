import React, { useState } from 'react';
import { CustomerEvent, EventTask } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { ListChecks, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { IconOrb } from '../ui/AnimatedIcon';

interface ChecklistTrackerProps {
  event: CustomerEvent;
}

export const ChecklistTracker: React.FC<ChecklistTrackerProps> = ({ event }) => {
  const { language } = useTranslation();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<EventTask[]>(event.tasks || []);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('General');

  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleToggle = (id: string) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    setTasks(updated);

    const newCompletedCount = updated.filter((t) => t.completed).length;
    const newProgress = Math.round((newCompletedCount / updated.length) * 100);

    storage.saveEvent({
      ...event,
      tasks: updated,
      progressPercent: newProgress,
    });
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: EventTask = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      completed: false,
    };

    const updated = [...tasks, newTask];
    setTasks(updated);
    storage.saveEvent({ ...event, tasks: updated });
    showToast(language === 'bg' ? `Добавена задача "${newTitle}"` : `Added task "${newTitle}"`, 'success');
    setNewTitle('');
  };

  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    storage.saveEvent({ ...event, tasks: updated });
  };

  const getCategoryName = (cat: string) => {
    if (language !== 'bg') return cat;
    const map: Record<string, string> = {
      General: 'Общи',
      Venue: 'Локация',
      Photo: 'Фото/Видео',
      Music: 'Музика/DJ',
      Catering: 'Кетъринг',
      Decor: 'Декорация',
      Guests: 'Гости',
    };
    return map[cat] || cat;
  };

  return (
    <div className="ep-card p-5 sm:p-6">
      {/* Header & Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <IconOrb icon={ListChecks} tone="cyan" size="md" animation="float" />
          <div className="min-w-0">
            <h5 className="font-black text-slate-900 text-base tracking-tight">
              {language === 'bg' ? 'Контролен списък за планиране' : 'Event Planning Checklist'}
            </h5>
            <span className="text-slate-500 text-xs font-medium">
              {language === 'bg'
                ? `${completedCount} от ${tasks.length} задачи изпълнени (${progressPercent}%)`
                : `${completedCount} of ${tasks.length} tasks completed (${progressPercent}%)`}
            </span>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-full text-[11px] font-extrabold border shrink-0 ${
            progressPercent === 100
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-gradient-to-r from-cyan-50 to-teal-50 text-cyan-800 border-cyan-200'
          }`}
        >
          {progressPercent === 100 && <CheckCircle2 className="w-3.5 h-3.5" />}
          {progressPercent === 100
            ? language === 'bg'
              ? 'Всички са изпълнени 🎉'
              : 'All Completed 🎉'
            : language === 'bg'
            ? 'В процес'
            : 'In Progress'}
        </span>
      </div>

      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Task List */}
      <div className="flex flex-col gap-2 mb-5">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
              task.completed
                ? 'bg-slate-50 border-slate-200/70 text-slate-400'
                : 'bg-white border-slate-200/80 hover:border-cyan-200 hover:shadow-sm'
            }`}
          >
            <label className="flex items-center gap-3 min-w-0 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded accent-cyan-600 cursor-pointer shrink-0"
                checked={task.completed}
                onChange={() => handleToggle(task.id)}
              />
              <span
                className={`text-sm font-semibold truncate ${
                  task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                }`}
              >
                {task.title}
              </span>
              {task.category && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-500 border border-slate-200 shrink-0">
                  {getCategoryName(task.category)}
                </span>
              )}
            </label>

            <input type="date" aria-label={`${language === 'bg' ? 'Срок' : 'Due date'}: ${task.title}`}
              className="w-28 shrink-0 ml-auto rounded-lg p-1 bg-slate-50 text-xs text-slate-600"
              value={task.dueDate || ''} onChange={e=>{
                const updated = tasks.map(t=>t.id===task.id ? {...t,dueDate:e.target.value} : t);
                setTasks(updated);
                storage.saveEvent({...event,tasks:updated});
              }} />
            <button
              type="button"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
              onClick={() => handleDeleteTask(task.id)}
              title={language === 'bg' ? 'Изтрий задача' : 'Delete task'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="py-8 text-center text-slate-400 text-xs font-medium rounded-2xl bg-slate-50 border border-dashed border-slate-200">
            {language === 'bg' ? 'Все още няма добавени задачи' : 'No tasks added yet'}
          </div>
        )}
      </div>

      {/* Add New Task Form */}
      <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-slate-100">
        <input
          type="text"
          className="ep-input flex-1 !text-xs"
          placeholder={
            language === 'bg'
              ? 'Добави нова задача (напр. Потвърди поръчката на тортата)...'
              : 'Add custom task (e.g. Confirm cake order)...'
          }
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select
          className="ep-input sm:w-36 !text-xs cursor-pointer"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        >
          <option value="General">{language === 'bg' ? 'Общи' : 'General'}</option>
          <option value="Venue">{language === 'bg' ? 'Локация' : 'Venue'}</option>
          <option value="Photo">{language === 'bg' ? 'Фото/Видео' : 'Photo'}</option>
          <option value="Music">{language === 'bg' ? 'Музика/DJ' : 'Music'}</option>
          <option value="Catering">{language === 'bg' ? 'Кетъринг' : 'Catering'}</option>
          <option value="Decor">{language === 'bg' ? 'Декорация' : 'Decor'}</option>
          <option value="Guests">{language === 'bg' ? 'Гости' : 'Guests'}</option>
        </select>
        <button
          type="submit"
          className="btn-primary-modern inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {language === 'bg' ? 'Добави' : 'Add Task'}
        </button>
      </form>
    </div>
  );
};
