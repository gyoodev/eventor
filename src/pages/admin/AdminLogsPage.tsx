import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { AuditLogItem } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  ShieldCheck, 
  FileText, 
  Download, 
  LogIn, 
  PlayCircle, 
  Trash2, 
  Search, 
  Filter, 
  Clock, 
  UserCheck, 
  Settings, 
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  AlertCircle
} from 'lucide-react';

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
    if (filter) {
      const q = filter.toLowerCase();
      const match =
        l.action.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        (l.details && l.details.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (actionCategory !== 'ALL') {
      if (actionCategory === 'ADMIN_LOGIN' && l.action !== 'ADMIN_LOGIN') return false;
      if (actionCategory === 'USER' && !l.action.startsWith('USER_')) return false;
      if (actionCategory === 'CATEGORY' && !l.action.startsWith('CATEGORY_')) return false;
      if (actionCategory === 'BUSINESS' && !l.action.startsWith('BUSINESS_')) return false;
      if (actionCategory === 'VERIFICATION' && !l.action.startsWith('VERIFICATION_')) return false;
      if (actionCategory === 'SETTINGS' && !l.action.startsWith('SETTINGS_') && !l.action.startsWith('EMAIL_')) return false;
      if (actionCategory === 'SYSTEM' && !l.action.includes('FIREBASE') && !l.action.includes('SYNC')) return false;
    }

    if (statusFilter !== 'ALL' && l.status !== statusFilter) {
      return false;
    }

    return true;
  });

  const getActionBadge = (action: string) => {
    if (action === 'ADMIN_LOGIN') {
      return { 
        classes: 'bg-cyan-50 text-cyan-700 border-cyan-200/70', 
        icon: LogIn, 
        label: isBg ? 'Вход в системата' : 'Admin Login' 
      };
    }
    if (action.startsWith('USER_')) {
      return { 
        classes: 'bg-blue-50 text-blue-700 border-blue-200/70', 
        icon: UserCheck, 
        label: action 
      };
    }
    if (action.startsWith('CATEGORY_')) {
      return { 
        classes: 'bg-amber-50 text-amber-700 border-amber-200/70', 
        icon: SlidersHorizontal, 
        label: action 
      };
    }
    if (action.startsWith('BUSINESS_')) {
      return { 
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', 
        icon: CheckCircle2, 
        label: action 
      };
    }
    if (action.startsWith('VERIFICATION_')) {
      return { 
        classes: 'bg-teal-50 text-teal-700 border-teal-200/70', 
        icon: ShieldCheck, 
        label: action 
      };
    }
    if (action.startsWith('SETTINGS_') || action.startsWith('EMAIL_')) {
      return { 
        classes: 'bg-purple-50 text-purple-700 border-purple-200/70', 
        icon: Settings, 
        label: action 
      };
    }
    return { 
      classes: 'bg-slate-100 text-slate-700 border-slate-200', 
      icon: FileText, 
      label: action 
    };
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
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Сигурност и Системни Логове' : 'Security & Audit Logs'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Одитен запис на входове на администратори, редакция на потребители, категории и настройки.'
                      : 'Compliance audit trail tracking admin logins, mutations, category changes, and permissions.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 text-xs font-semibold text-slate-700 hover:text-cyan-600 bg-white hover:bg-cyan-50/40 shadow-2xs transition-all"
                onClick={handleExportCSV}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isBg ? 'Експорт CSV' : 'Export CSV'}</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-xs transition-all active:scale-95"
                onClick={handleSimulateLogin}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isBg ? 'Тест вход' : 'Test Login'}</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 shadow-2xs transition-all"
                onClick={handleSimulateAction}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>{isBg ? 'Тест действие' : 'Test Action'}</span>
              </button>
            </div>
          </div>

          {/* KPI Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{totalLogs}</div>
                <div className="text-xs text-slate-500 font-medium">
                  {isBg ? 'Общо одитни записи' : 'Total Audit Logs'}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <LogIn className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{adminLogins}</div>
                <div className="text-xs text-slate-500 font-medium">
                  {isBg ? 'Входове на администратори' : 'Admin Login Sessions'}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{adminMutations}</div>
                <div className="text-xs text-slate-500 font-medium">
                  {isBg ? 'Административни промени' : 'Admin Mutations'}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200/80 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all placeholder:text-slate-400"
                  placeholder={
                    isBg
                      ? 'Търсене по действие, имейл на администратор, обект или детайл...'
                      : 'Search by action, email, target, or details...'
                  }
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>

              <div className="md:col-span-4 relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  className="w-full pl-10 pr-8 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all appearance-none cursor-pointer text-slate-700"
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

              <div className="md:col-span-2 relative">
                <select
                  className="w-full px-3.5 py-2 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all appearance-none cursor-pointer text-slate-700"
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
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4 sm:px-6">{isBg ? 'Време' : 'Timestamp'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Потребител' : 'Actor'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Действие' : 'Action'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Обект / Цел' : 'Target'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Детайли' : 'Details'}</th>
                    <th className="py-3.5 px-4 sm:px-6">{isBg ? 'Статус' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 px-4">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <ShieldCheck className="w-7 h-7" />
                        </div>
                        <p className="font-semibold text-slate-700 mb-1">
                          {isBg ? 'Няма намерени записи в системния лог.' : 'No audit log entries found.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      const actionInfo = getActionBadge(log.action);
                      const BadgeIcon = actionInfo.icon;
                      return (
                        <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-4 sm:px-6 font-mono text-2xs text-slate-500 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{log.timestamp}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-900 text-xs">{log.actor}</span>
                              <span className="px-1.5 py-0.5 rounded text-2xs font-mono font-medium bg-slate-100 text-slate-600">
                                {log.role || 'ADMIN'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${actionInfo.classes}`}>
                              <BadgeIcon className="w-3.5 h-3.5" />
                              <span>{actionInfo.label}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                            {log.target}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs truncate" title={log.details || ''}>
                            {log.details || '—'}
                          </td>
                          <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-semibold border ${
                                log.status === 'SUCCESS'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                  : log.status === 'WARNING'
                                  ? 'bg-amber-50 text-amber-700 border-amber-200/70'
                                  : 'bg-rose-50 text-rose-700 border-rose-200/70'
                              }`}
                            >
                              {log.status === 'SUCCESS' ? (
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              ) : log.status === 'WARNING' ? (
                                <AlertTriangle className="w-3 h-3 text-amber-600" />
                              ) : (
                                <AlertCircle className="w-3 h-3 text-rose-600" />
                              )}
                              <span>{log.status === 'SUCCESS' ? (isBg ? 'УСПЕШНО' : 'SUCCESS') : log.status}</span>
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
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {isBg
                    ? `Показани ${filteredLogs.length} от общо ${totalLogs} записа`
                    : `Showing ${filteredLogs.length} of ${totalLogs} entries`}
                </span>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                  onClick={handleClearLogs}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Изчисти журнал' : 'Clear Logs'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
