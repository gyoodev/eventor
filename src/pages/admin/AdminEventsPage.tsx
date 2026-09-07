import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { CustomerEvent } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Calendar, 
  Search, 
  Filter, 
  CalendarDays, 
  MapPin, 
  Users, 
  Trash2, 
  LayoutDashboard,
  Coins
} from 'lucide-react';

export const AdminEventsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [events, setEvents] = useState<CustomerEvent[]>(() => storage.getEvents());
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    storage.fetchEvents();
    const unsub = storage.subscribe(() => {
      setEvents(storage.getEvents());
    });
    return unsub;
  }, []);

  const filteredEvents = events.filter((e) => {
    const loc = e.location || e.city || '';
    if (
      search &&
      !e.title.toLowerCase().includes(search.toLowerCase()) &&
      !loc.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    const currentType = e.type || e.eventType;
    if (typeFilter && currentType !== typeFilter) return false;
    return true;
  });

  const handleDeleteEvent = (e: CustomerEvent) => {
    if (
      window.confirm(
        isBg
          ? `Сигурни ли сте, че искате да изтриете събитието "${e.title}"?`
          : `Are you sure you want to delete event "${e.title}"?`
      )
    ) {
      storage.deleteEvent(e.id);
      storage.logAdminAction('EVENT_DELETE', e.title, 'SUCCESS', { eventId: e.id, type: e.type });
      showToast(isBg ? `Събитието "${e.title}" беше изтрито.` : `Event "${e.title}" was deleted.`, 'info');
    }
  };

  const totalBudget = events.reduce((sum, e) => sum + (e.budget || 0), 0);

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Активни Събития в Платформата' : 'Platform Events Directory'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Преглед на планираните сватби, рождени дни, корпоративни тържества и бюджети.'
                      : 'Monitor all customer celebrations, guest counts, allocations, and planning schedules.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-700">
                <CalendarDays className="w-3.5 h-3.5 text-cyan-600" />
                <span>{events.length} {isBg ? 'планирани' : 'events'}</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 shadow-2xs text-xs font-semibold text-emerald-700">
                <Coins className="w-3.5 h-3.5 text-emerald-600" />
                <span>{totalBudget.toLocaleString()} EUR {isBg ? 'бюджет' : 'GMV'}</span>
              </div>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200/80 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all placeholder:text-slate-400"
                  placeholder={isBg ? 'Търсене по заглавие или град...' : 'Search by event title or city...'}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="md:col-span-4 relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  className="w-full pl-10 pr-8 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all appearance-none cursor-pointer text-slate-700"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">{isBg ? 'Всички видове събития' : 'All Event Types'}</option>
                  <option value="Wedding">{isBg ? 'Сватба' : 'Wedding'}</option>
                  <option value="Birthday">{isBg ? 'Рожден ден' : 'Birthday'}</option>
                  <option value="Corporate Event">{isBg ? 'Корпоративно събитие' : 'Corporate Event'}</option>
                  <option value="Party">{isBg ? 'Парти' : 'Party'}</option>
                  <option value="Baptism">{isBg ? 'Кръщене' : 'Baptism'}</option>
                  <option value="Anniversary">{isBg ? 'Юбилей' : 'Anniversary'}</option>
                  <option value="Conference">{isBg ? 'Конференция' : 'Conference'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Events Table */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4 sm:px-6">{isBg ? 'Събитие' : 'Event'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Тип' : 'Type'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Дата' : 'Date'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Локация' : 'Location'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Гости' : 'Guests'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Бюджет' : 'Budget'}</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">{isBg ? 'Действия' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredEvents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16 px-4">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <Calendar className="w-7 h-7" />
                        </div>
                        <p className="font-semibold text-slate-700 mb-1">
                          {isBg ? 'Няма намерени събития.' : 'No events found.'}
                        </p>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          {isBg
                            ? 'Проверете зададените филтри или добавете нови събития.'
                            : 'Adjust your search parameters or check other event categories.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredEvents.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 shrink-0">
                              <Calendar className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <span className="font-semibold text-slate-900 block truncate">{e.title}</span>
                              <span className="font-mono text-2xs text-slate-400">ID: {e.id.slice(0, 10)}...</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/70">
                            {e.type || e.eventType}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                          <div className="flex items-center gap-1.5">
                            <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                            <span>{e.date}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-rose-500" />
                            <span>{e.location || e.city || (isBg ? 'България' : 'Bulgaria')}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-700 font-semibold">
                          <div className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            <span>{e.guestCount} {isBg ? 'гости' : 'guests'}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-bold text-teal-600 text-xs">
                            {e.budget.toLocaleString()} {e.currency || 'EUR'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/events/${e.id}`}
                              className="p-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50/40 transition-all inline-flex items-center justify-center"
                              title={isBg ? 'Отвори табло' : 'Open Workspace'}
                            >
                              <LayoutDashboard className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              className="p-1.5 rounded-xl border border-slate-200 hover:border-rose-500 text-slate-400 hover:text-rose-600 hover:bg-rose-50/40 transition-all inline-flex items-center justify-center"
                              title={isBg ? 'Изтрий събитие' : 'Delete Event'}
                              onClick={() => handleDeleteEvent(e)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
