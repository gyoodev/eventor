import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { AuditLogItem } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminLogsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [filter, setFilter] = useState('');
  const [actionCategory, setActionCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => storage.getAuditLogs());

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setAuditLogs(storage.getAuditLogs());
    });
    return unsub;
  }, []);

  const filteredLogs = auditLogs.filter((l) => {
    // Search text filter
    if (filter) {
      const q = filter.toLowerCase();
      const match =
        l.action.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        (l.details && l.details.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Category filter
    if (actionCategory !== 'ALL') {
      if (actionCategory === 'ADMIN_LOGIN' && l.action !== 'ADMIN_LOGIN') return false;
      if (actionCategory === 'USER' && !l.action.startsWith('USER_')) return false;
      if (actionCategory === 'CATEGORY' && !l.action.startsWith('CATEGORY_')) return false;
      if (actionCategory === 'BUSINESS' && !l.action.startsWith('BUSINESS_')) return false;
      if (actionCategory === 'VERIFICATION' && !l.action.startsWith('VERIFICATION_')) return false;
      if (actionCategory === 'SETTINGS' && !l.action.startsWith('SETTINGS_') && !l.action.startsWith('EMAIL_')) return false;
      if (actionCategory === 'SYSTEM' && !l.action.includes('FIREBASE') && !l.action.includes('SYNC')) return false;
    }

    // Status filter
    if (statusFilter !== 'ALL' && l.status !== statusFilter) {
      return false;
    }

    return true;
  });

  const getActionBadge = (action: string) => {
    if (action === 'ADMIN_LOGIN') {
      return { bg: 'bg-primary text-white', icon: 'bi-box-arrow-in-right', label: isBg ? 'Вход в системата' : 'Admin Login' };
    }
    if (action.startsWith('USER_')) {
      return { bg: 'bg-info bg-opacity-10 text-info-emphasis border border-info border-opacity-25', icon: 'bi-person-gear', label: action };
    }
    if (action.startsWith('CATEGORY_')) {
      return { bg: 'bg-warning bg-opacity-10 text-warning-emphasis border border-warning border-opacity-25', icon: 'bi-tags', label: action };
    }
    if (action.startsWith('BUSINESS_')) {
      return { bg: 'bg-success bg-opacity-10 text-success border border-success border-opacity-25', icon: 'bi-building-check', label: action };
    }
    if (action.startsWith('VERIFICATION_')) {
      return { bg: 'bg-success text-white', icon: 'bi-patch-check-fill', label: action };
    }
    if (action.startsWith('SETTINGS_') || action.startsWith('EMAIL_')) {
      return { bg: 'bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25', icon: 'bi-sliders', label: action };
    }
    return { bg: 'bg-secondary bg-opacity-10 text-secondary border', icon: 'bi-terminal', label: action };
  };

  const handleSimulateLogin = () => {
    const adminUser = storage.getCurrentUser();
    storage.logAdminAction(
      'ADMIN_LOGIN',
      'Security Portal',
      'SUCCESS',
      `Manual test authentication from ${adminUser?.email || 'admin@eventor.bg'}`
    );
    showToast(isBg ? 'Записан е успешен вход на администратор в журнала!' : 'Admin login logged to audit trail!', 'success');
  };

  const handleSimulateAction = () => {
    storage.logAdminAction(
      'SETTINGS_UPDATE',
      'Platform Commission & Security Policy',
      'SUCCESS',
      'Simulated admin configuration audit event'
    );
    showToast(isBg ? 'Записано е административно действие в журнала!' : 'Admin action logged to audit trail!', 'info');
  };

  const handleClearLogs = () => {
    if (window.confirm(isBg ? 'Сигурни ли сте, че искате да изчистите журнала с логове?' : 'Are you sure you want to clear the audit logs?')) {
      localStorage.setItem('ep_audit_logs', JSON.stringify([]));
      setAuditLogs([]);
      showToast(isBg ? 'Журналът беше изчистен.' : 'Audit logs cleared.', 'info');
    }
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Target', 'Status', 'Details'];
    const rows = filteredLogs.map((l) => [
      `"${l.id}"`,
      `"${l.timestamp}"`,
      `"${l.actor}"`,
      `"${l.role || 'ADMIN'}"`,
      `"${l.action}"`,
      `"${l.target}"`,
      `"${l.status}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eventor_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(isBg ? 'CSV файлът беше генериран успешно!' : 'CSV exported successfully!', 'success');
  };

  // KPIs
  const totalLogs = auditLogs.length;
  const adminLogins = auditLogs.filter((l) => l.action === 'ADMIN_LOGIN').length;
  const adminMutations = auditLogs.filter((l) =>
    l.action.includes('UPDATE') ||
    l.action.includes('EDIT') ||
    l.action.includes('DELETE') ||
    l.action.includes('CREATE') ||
    l.action.includes('VERIFY')
  ).length;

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
                  {isBg ? 'Сигурност и Системни Логове' : 'Security & Audit Logs'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Одитен запис на входове на администратори, редакция на потребители, категории и настройки.'
                    : 'Compliance audit trail tracking admin logins, mutations, category changes, and permissions.'}
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1.5"
                  onClick={handleExportCSV}
                >
                  <i className="bi bi-download"></i>
                  <span>{isBg ? 'Експорт CSV' : 'Export CSV'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold shadow-xs d-flex align-items-center gap-1.5"
                  onClick={handleSimulateLogin}
                >
                  <i className="bi bi-box-arrow-in-right"></i>
                  <span>{isBg ? 'Тест вход' : 'Test Login'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm rounded-pill px-3 fw-semibold d-flex align-items-center gap-1.5"
                  onClick={handleSimulateAction}
                >
                  <i className="bi bi-play-circle"></i>
                  <span>{isBg ? 'Тест действие' : 'Test Action'}</span>
                </button>
              </div>
            </div>

            {/* KPI Stat Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-4 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle bg-primary bg-opacity-10 text-primary p-3 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48 }}>
                      <i className="bi bi-journal-text fs-4"></i>
                    </div>
                    <div>
                      <div className="display-6 fw-bold text-dark">{totalLogs}</div>
                      <small className="text-muted fw-semibold">
                        {isBg ? 'Общо одитни записи' : 'Total Audit Logs'}
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle bg-success bg-opacity-10 text-success p-3 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48 }}>
                      <i className="bi bi-shield-lock-fill fs-4"></i>
                    </div>
                    <div>
                      <div className="display-6 fw-bold text-dark">{adminLogins}</div>
                      <small className="text-muted fw-semibold">
                        {isBg ? 'Входове на администратори' : 'Admin Login Sessions'}
                      </small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="rounded-circle bg-warning bg-opacity-10 text-warning p-3 d-flex align-items-center justify-content-center" style={{ width: 48, height: 48 }}>
                      <i className="bi bi-pencil-square fs-4"></i>
                    </div>
                    <div>
                      <div className="display-6 fw-bold text-dark">{adminMutations}</div>
                      <small className="text-muted fw-semibold">
                        {isBg ? 'Административни промени' : 'Admin Mutations'}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <div className="row g-2">
                <div className="col-md-6 col-12">
                  <div className="input-group">
                    <span className="input-group-text bg-light text-muted border-end-0">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-pill border-start-0"
                      placeholder={
                        isBg
                          ? 'Търсене по действие, имейл на администратор, обект или детайл...'
                          : 'Search by action, email, target, or details...'
                      }
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    />
                  </div>
                </div>

                <div className="col-md-4 col-6">
                  <select
                    className="form-select rounded-pill"
                    value={actionCategory}
                    onChange={(e) => setActionCategory(e.target.value)}
                  >
                    <option value="ALL">{isBg ? 'Всички категории действия' : 'All Action Categories'}</option>
                    <option value="ADMIN_LOGIN">{isBg ? '🔐 Входове на администратори' : '🔐 Admin Logins'}</option>
                    <option value="USER">{isBg ? '👤 Потребители (Редакция/Изтриване)' : '👤 Users (Edit/Delete)'}</option>
                    <option value="CATEGORY">{isBg ? '🏷️ Категории CMS' : '🏷️ Categories CMS'}</option>
                    <option value="BUSINESS">{isBg ? '🏢 Бизнес профили & Промо' : '🏢 Businesses & Promos'}</option>
                    <option value="VERIFICATION">{isBg ? '✓ Верификации' : '✓ Verifications'}</option>
                    <option value="SETTINGS">{isBg ? '⚙️ Настройки & Имейл шаблони' : '⚙️ Settings & Email Templates'}</option>
                    <option value="SYSTEM">{isBg ? '☁️ Системни & Firestore' : '☁️ System & Firestore'}</option>
                  </select>
                </div>

                <div className="col-md-2 col-6">
                  <select
                    className="form-select rounded-pill"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="ALL">{isBg ? 'Всички статуси' : 'All Statuses'}</option>
                    <option value="SUCCESS">{isBg ? 'Успешни' : 'SUCCESS'}</option>
                    <option value="WARNING">{isBg ? 'Внимание' : 'WARNING'}</option>
                    <option value="ERROR">{isBg ? 'Грешки' : 'ERROR'}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Audit Logs Table */}
            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th style={{ width: '160px' }}>{isBg ? 'Време' : 'Timestamp'}</th>
                      <th>{isBg ? 'Потребител' : 'Actor'}</th>
                      <th>{isBg ? 'Действие' : 'Action'}</th>
                      <th>{isBg ? 'Обект / Цел' : 'Target'}</th>
                      <th>{isBg ? 'Детайли' : 'Details'}</th>
                      <th>{isBg ? 'Статус' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-5 text-muted">
                          <i className="bi bi-shield-check fs-2 d-block mb-2 opacity-50"></i>
                          <span className="fw-semibold">
                            {isBg ? 'Няма намерени записи в системния лог.' : 'No audit log entries found.'}
                          </span>
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((log) => {
                        const actionInfo = getActionBadge(log.action);
                        return (
                          <tr key={log.id}>
                            <td className="text-muted font-monospace small">
                              <i className="bi bi-clock me-1 opacity-75"></i>
                              {log.timestamp}
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-1.5">
                                <span className="fw-semibold text-dark small">{log.actor}</span>
                                <span className="badge bg-dark bg-opacity-10 text-dark rounded-pill px-1.5 py-0.5" style={{ fontSize: '0.65rem' }}>
                                  {log.role || 'ADMIN'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <span className={`badge rounded-pill px-2.5 py-1 small d-inline-flex align-items-center gap-1 ${actionInfo.bg}`}>
                                <i className={`bi ${actionInfo.icon}`}></i>
                                <span>{actionInfo.label}</span>
                              </span>
                            </td>
                            <td className="text-secondary small fw-medium">
                              {log.target}
                            </td>
                            <td className="small text-muted" style={{ maxWidth: '280px' }}>
                              <span className="text-truncate d-inline-block w-100" title={log.details || ''}>
                                {log.details || '—'}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`badge rounded-pill px-2.5 py-1 small ${
                                  log.status === 'SUCCESS'
                                    ? 'bg-success bg-opacity-10 text-success'
                                    : log.status === 'WARNING'
                                    ? 'bg-warning bg-opacity-10 text-warning-emphasis'
                                    : 'bg-danger bg-opacity-10 text-danger'
                                }`}
                              >
                                {log.status === 'SUCCESS' ? (isBg ? 'УСПЕШНО' : 'SUCCESS') : log.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {filteredLogs.length > 0 && (
                <div className="p-3 border-top bg-light bg-opacity-50 d-flex justify-content-between align-items-center small text-muted">
                  <span>
                    {isBg
                      ? `Показани ${filteredLogs.length} от общо ${totalLogs} записа`
                      : `Showing ${filteredLogs.length} of ${totalLogs} entries`}
                  </span>
                  <button
                    type="button"
                    className="btn btn-link p-0 text-danger text-decoration-none small"
                    onClick={handleClearLogs}
                  >
                    <i className="bi bi-trash me-1"></i> {isBg ? 'Изчисти журнал' : 'Clear Logs'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
