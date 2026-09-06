import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminLogsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [filter, setFilter] = useState('');
  const [auditLogs, setAuditLogs] = useState(() => storage.getAuditLogs());

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setAuditLogs(storage.getAuditLogs());
    });
    return unsub;
  }, []);

  const logs = auditLogs.filter((l) => {
    if (!filter) return true;
    return (
      l.action.toLowerCase().includes(filter.toLowerCase()) ||
      l.actor.toLowerCase().includes(filter.toLowerCase()) ||
      l.target.toLowerCase().includes(filter.toLowerCase())
    );
  });

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Сигурност и Системни Логове' : 'Security & System Logs'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Неизменим одитен лог на потребителски действия и автоматизирани плащания.'
                    : 'Immutable compliance audit log of user actions and automated payments.'}
                </p>
              </div>
            </div>

            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <input
                type="text"
                className="form-control rounded-pill"
                placeholder={
                  isBg
                    ? 'Филтриране на логове по действие, имейл на участник или ID на обект...'
                    : 'Filter logs by action, actor email, or target ID...'
                }
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>

            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 font-monospace small">
                  <thead className="table-light text-uppercase">
                    <tr>
                      <th>{isBg ? 'Време (UTC)' : 'Time (UTC)'}</th>
                      <th>{isBg ? 'Потребител' : 'Actor'}</th>
                      <th>{isBg ? 'Действие' : 'Action'}</th>
                      <th>{isBg ? 'Обект' : 'Target'}</th>
                      <th>{isBg ? 'Статус' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-4 text-muted font-sans-serif">
                          {isBg ? 'Няма намерени събития в системния лог.' : 'No audit log entries found.'}
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log.id}>
                          <td className="text-muted">{log.timestamp}</td>
                          <td className="fw-semibold text-dark">{log.actor}</td>
                          <td className="text-primary fw-bold">{log.action}</td>
                          <td className="text-secondary">{log.target}</td>
                          <td>
                            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1">
                              {log.status === 'SUCCESS' ? (isBg ? 'УСПЕШНО' : 'SUCCESS') : log.status}
                            </span>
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
