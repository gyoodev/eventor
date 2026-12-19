import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  PieChart,
  Clock,
  ArrowLeft,
  AlertTriangle,
  X,
  ListTodo,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { CustomerEvent } from '../../types';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';

export const MyEventsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [events, setEvents] = useState<CustomerEvent[]>(() => storage.getEvents());
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CustomerEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<CustomerEvent | null>(null);

  // Edit event form state
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editBudget, setEditBudget] = useState(5000);
  const [editGuestCount, setEditGuestCount] = useState(80);
  const [editEventType, setEditEventType] = useState<'Wedding' | 'Birthday' | 'Corporate' | 'Party' | 'Other'>('Wedding');

  useEffect(() => {
    return storage.subscribe(() => {
      setEvents(storage.getEvents());
    });
  }, []);

  const openEditModal = (evt: CustomerEvent) => {
    setEditingEvent(evt);
    setEditTitle(evt.title);
    setEditDate(evt.date);
    setEditCity(evt.city);
    setEditBudget(evt.budget);
    setEditGuestCount(evt.guestCount);
    setEditEventType((evt.eventType as any) || 'Wedding');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !editTitle.trim()) return;

    const updated: CustomerEvent = {
      ...editingEvent,
      title: editTitle.trim(),
      date: editDate,
      city: editCity.trim(),
      budget: Number(editBudget) || 0,
      guestCount: Number(editGuestCount) || 0,
      eventType: editEventType,
    };

    try { await storage.persistEvent(updated); }
    catch { showToast(isBg?'Неуспешен запис.':'Save failed.','danger');return; }
    showToast(
      isBg ? 'Промените по събитието са запазени.' : 'Event changes have been saved.',
      'success'
    );
    setEditingEvent(null);
  };

  const confirmDeleteEvent = () => {
    if (!deletingEvent) return;
    const title = deletingEvent.title;
    storage.deleteEvent(deletingEvent.id);
    showToast(
      isBg ? `Събитието "${title}" беше изтрито.` : `Event "${title}" has been deleted.`,
      'info'
    );
    setDeletingEvent(null);
  };

  const totalBudget = events.reduce((sum, e) => sum + (e.budget || 0), 0);
  const bookings = storage.getBookings();

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <EventWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onCreated={(newEvent) => {
          setIsWizardOpen(false);
          navigate(`/events/${newEvent.id}`);
        }}
      />

      {/* Delete Confirmation Modal */}
      {deletingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">
              {isBg ? 'Изтриване на събитие' : 'Delete Event'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
              {isBg
                ? `Сигурни ли сте, че искате да изтриете "${deletingEvent.title}"? Всички данни за бюджета, задачите и графика ще бъдат премахнати.`
                : `Are you sure you want to delete "${deletingEvent.title}"? All budget records, checklists, and timelines will be removed.`}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingEvent(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                {isBg ? 'Отказ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={confirmDeleteEvent}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition shadow-md shadow-rose-600/20 cursor-pointer"
              >
                {isBg ? 'Да, изтрий' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                {isBg ? 'Редактиране на събитие' : 'Edit Event Details'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {isBg ? 'Заглавие на събитието' : 'Event Title'}
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {isBg ? 'Тип събитие' : 'Event Type'}
                  </label>
                  <select
                    value={editEventType}
                    onChange={(e) => setEditEventType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="Wedding">{isBg ? 'Сватба' : 'Wedding'}</option>
                    <option value="Birthday">{isBg ? 'Рожден ден' : 'Birthday'}</option>
                    <option value="Corporate">{isBg ? 'Корпоративно' : 'Corporate'}</option>
                    <option value="Party">{isBg ? 'Парти' : 'Party'}</option>
                    <option value="Other">{isBg ? 'Друго' : 'Other'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {isBg ? 'Град' : 'City'}
                  </label>
                  <CitySelect
                    value={editCity}
                    onChange={(val) => setEditCity(val)}
                    language={language}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {isBg ? 'Дата на събитието' : 'Event Date'}
                  </label>
                  <input
                    type="date"
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {isBg ? 'Брой гости' : 'Guest Count'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editGuestCount}
                    onChange={(e) => setEditGuestCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  {isBg ? 'Бюджет (€)' : 'Budget (€)'}
                </label>
                <input
                  type="number"
                  min="100"
                  step="100"
                  required
                  value={editBudget}
                  onChange={(e) => setEditBudget(Number(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-700 shadow-sm"
                >
                  {isBg ? 'Запази' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN CONTENT                                                              */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="ep-panel-heading flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-700 mb-2 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBg ? 'Към Таблото' : 'To Dashboard'}</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-1">
              {isBg ? 'Моите Планирани Събития' : 'My Event Workspaces'}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm">
              {isBg
                ? 'Управлявайте всички ваши събития, бюджети, чек-листи и резервирани изпълнители.'
                : 'Manage all your event workspaces, budgets, checklists, and confirmed vendor bookings.'}
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 cursor-pointer"
            onClick={() => setIsWizardOpen(true)}
          >
            <Plus className="w-4 h-4" />
            <span>{isBg ? 'Ново събитие' : 'New Event'}</span>
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              {isBg ? 'Общо събития' : 'Total Events'}
            </span>
            <div className="text-2xl font-black text-slate-900">{events.length}</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              {isBg ? 'Общ бюджет' : 'Total Budget'}
            </span>
            <div className="text-2xl font-black text-cyan-600">€{totalBudget.toLocaleString()}</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              {isBg ? 'Резервирани изпълнители' : 'Booked Vendors'}
            </span>
            <div className="text-2xl font-black text-emerald-600">{bookings.length}</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              {isBg ? 'Следваща дата' : 'Next Event'}
            </span>
            <div className="text-lg font-black text-slate-900 truncate">
              {events[0]?.date || (isBg ? 'Няма насрочена' : 'None scheduled')}
            </div>
          </div>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {isBg ? 'Все още нямате създадени събития' : 'No Events Created Yet'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              {isBg
                ? 'Създайте събитие, за да започнете планиране с интелигентен чеклист и бюджетен планьор.'
                : 'Create an event workspace to begin planning with automated checklists and budget tracker.'}
            </p>
            <button
              type="button"
              onClick={() => setIsWizardOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-cyan-600 hover:bg-cyan-700 transition"
            >
              <Plus className="w-4 h-4" />
              <span>{isBg ? 'Създай събитие' : 'Create Event'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {events.map((evt) => {
              const eventBookings = bookings.filter((b) => b.eventId === evt.id || b.eventTitle === evt.title);
              return (
                <div
                  key={evt.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-slate-300 transition flex flex-col justify-between space-y-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-cyan-50 text-cyan-700 border border-cyan-200 mb-2">
                          {evt.eventType}
                        </span>
                        <h3 className="text-xl font-black text-slate-900">{evt.title}</h3>
                        <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 mt-1 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                            {evt.date}
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-500" />
                            {evt.city}
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-indigo-500" />
                            {evt.guestCount} {isBg ? 'гости' : 'guests'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xl font-black text-slate-900 block">€{evt.budget.toLocaleString()}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">{isBg ? 'бюджет' : 'budget'}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-500">{isBg ? 'Напредък' : 'Progress'}</span>
                        <span className="text-emerald-600">{evt.progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full"
                          style={{ width: `${evt.progressPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] font-medium text-slate-500 pt-1">
                        <span>
                          {evt.tasks.filter((t) => t.completed).length} / {evt.tasks.length} {isBg ? 'задачи' : 'tasks'}
                        </span>
                        <span>
                          {eventBookings.length} {isBg ? 'изпълнители' : 'vendors'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(evt)}
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingEvent(evt)}
                        className="p-2 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <Link
                      to={`/events/${evt.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-cyan-600 transition"
                    >
                      <span>{isBg ? 'Отвори събитие' : 'Open Workspace'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
