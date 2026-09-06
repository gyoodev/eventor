import React, { useState } from 'react';
import { CustomerEvent, EventTask } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
      {/* Header & Progress */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold text-dark mb-0">
            {language === 'bg' ? 'Контролен списък за планиране' : 'Event Planning Checklist'}
          </h5>
          <span className="text-muted small">
            {language === 'bg'
              ? `${completedCount} от ${tasks.length} задачи изпълнени (${progressPercent}%)`
              : `${completedCount} of ${tasks.length} tasks completed (${progressPercent}%)`}
          </span>
        </div>
        <span className="badge bg-primary px-3 py-2 rounded-pill fs-7">
          {progressPercent === 100
            ? (language === 'bg' ? 'Всички са изпълнени 🎉' : 'All Completed 🎉')
            : (language === 'bg' ? 'В процес' : 'In Progress')}
        </span>
      </div>

      <div className="progress mb-4" style={{ height: '8px' }}>
        <div
          className="progress-bar bg-success"
          role="progressbar"
          style={{ width: `${progressPercent}%`, transition: 'width 0.25s ease' }}
        ></div>
      </div>

      {/* Task List */}
      <div className="d-flex flex-column gap-2 mb-4">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`p-3 rounded-3 border d-flex align-items-center justify-content-between transition-all ${
              task.completed ? 'bg-light border-light-subtle text-muted' : 'bg-white border-light shadow-xs'
            }`}
          >
            <div className="d-flex align-items-center gap-3">
              <input
                type="checkbox"
                className="form-check-input mt-0 fs-5 cursor-pointer"
                checked={task.completed}
                onChange={() => handleToggle(task.id)}
              />
              <div>
                <span className={`fw-medium ${task.completed ? 'text-decoration-line-through text-muted' : 'text-dark'}`}>
                  {task.title}
                </span>
                {task.category && (
                  <span className="badge bg-secondary bg-opacity-10 text-secondary ms-2 small" style={{ fontSize: '0.7rem' }}>
                    {getCategoryName(task.category)}
                  </span>
                )}
              </div>
            </div>

            <button
              className="btn btn-sm btn-link text-muted p-0"
              onClick={() => handleDeleteTask(task.id)}
              title={language === 'bg' ? 'Изтрий задача' : 'Delete task'}
            >
              <i className="bi bi-trash"></i>
            </button>
          </div>
        ))}
      </div>

      {/* Add New Task Form */}
      <form onSubmit={handleAddTask} className="d-flex gap-2 pt-3 border-top">
        <input
          type="text"
          className="form-control rounded-3"
          placeholder={language === 'bg' ? 'Добави нова задача (напр. Потвърди поръчката на торта)...' : 'Add custom task (e.g. Confirm wine delivery)...'}
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <select
          className="form-select rounded-3"
          style={{ width: 140 }}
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
        <button type="submit" className="btn btn-primary rounded-pill px-4 text-nowrap">
          <i className="bi bi-plus-lg me-1"></i> {language === 'bg' ? 'Добави' : 'Add Task'}
        </button>
      </form>
    </div>
  );
};
