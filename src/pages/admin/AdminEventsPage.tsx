import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { CustomerEvent } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Активни Събития в Платформата' : 'Platform Events Directory'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Преглед на планираните сватби, рождени дни, корпоративни тържества и бюджети.'
                    : 'Monitor all customer celebrations, guest counts, allocations, and planning schedules.'}
                </p>
              </div>

              <div className="d-flex gap-2">
                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 fw-semibold">
                  {events.length} {isBg ? 'планирани събития' : 'total events'}
                </span>
                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-semibold">
                  {totalBudget.toLocaleString()} EUR {isBg ? 'общ бюджет' : 'combined GMV'}
                </span>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <div className="row g-2">
                <div className="col-md-8 col-12">
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-pill border-start-0"
                      placeholder={isBg ? 'Търсене по заглавие или град...' : 'Search by event title or city...'}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-4 col-12">
                  <select
                    className="form-select rounded-pill"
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
            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>{isBg ? 'Събитие' : 'Event'}</th>
                      <th>{isBg ? 'Тип' : 'Type'}</th>
                      <th>{isBg ? 'Дата' : 'Date'}</th>
                      <th>{isBg ? 'Локация' : 'Location'}</th>
                      <th>{isBg ? 'Гости' : 'Guests'}</th>
                      <th>{isBg ? 'Бюджет' : 'Budget'}</th>
                      <th>{isBg ? 'Действия' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-5 text-muted">
                          <i className="bi bi-calendar-x fs-2 d-block mb-2 opacity-50"></i>
                          <span className="fw-semibold">
                            {isBg ? 'Няма намерени събития.' : 'No events found.'}
                          </span>
                        </td>
                      </tr>
                    ) : (
                      filteredEvents.map((e) => (
                        <tr key={e.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div className="rounded-circle bg-primary bg-opacity-10 text-primary p-2 d-flex align-items-center justify-content-center" style={{ width: 36, height: 36 }}>
                                <i className="bi bi-calendar-heart"></i>
                              </div>
                              <div>
                                <span className="fw-bold text-dark d-block">{e.title}</span>
                                <span className="text-muted small font-monospace">ID: {e.id.slice(0, 10)}...</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2.5 py-1 small">
                              {e.type || e.eventType}
                            </span>
                          </td>
                          <td className="text-dark small fw-semibold">
                            <i className="bi bi-calendar3 me-1 text-muted"></i>
                            {e.date}
                          </td>
                          <td className="text-secondary small">
                            <i className="bi bi-geo-alt me-1 text-danger"></i>
                            {e.location || e.city || (isBg ? 'България' : 'Bulgaria')}
                          </td>
                          <td className="text-dark small fw-semibold">
                            {e.guestCount} {isBg ? 'гости' : 'guests'}
                          </td>
                          <td>
                            <span className="fw-bold text-success">
                              {e.budget.toLocaleString()} {e.currency || 'EUR'}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-1">
                              <Link
                                to={`/events/${e.id}`}
                                className="btn btn-outline-primary btn-sm rounded-pill px-2.5"
                                title={isBg ? 'Отвори табло' : 'Open Workspace'}
                              >
                                <i className="bi bi-kanban"></i>
                              </Link>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm rounded-pill px-2.5"
                                title={isBg ? 'Изтрий събитие' : 'Delete Event'}
                                onClick={() => handleDeleteEvent(e)}
                              >
                                <i className="bi bi-trash"></i>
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
    </div>
  );
};
