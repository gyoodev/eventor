import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Users, 
  Search, 
  Filter, 
  Pencil, 
  Trash2, 
  KeyRound, 
  PauseCircle, 
  MoreVertical, 
  Check, 
  X, 
  UserCheck, 
  ShieldCheck, 
  Briefcase, 
  User as UserIcon,
  MapPin
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [users, setUsers] = useState<User[]>(storage.getUsers());
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    storage.fetchUsers();
    return storage.subscribe(() => {
      setUsers(storage.getUsers());
    });
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleDocumentClick = () => setOpenDropdownId(null);
    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  const filteredUsers = users.filter((u) => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase()) && !(u.city && u.city.toLowerCase().includes(search.toLowerCase()))) {
      return false;
    }
    if (roleFilter && u.role !== roleFilter) return false;
    return true;
  });

  const handleToggleSuspend = (email: string) => {
    storage.logAdminAction('USER_SUSPEND_TOGGLE', email, 'SUCCESS');
    showToast(
      isBg ? `Статусът на профила за ${email} беше обновен` : `Account status updated for ${email}`,
      'info'
    );
    setOpenDropdownId(null);
  };

  const handleDeleteUser = (u: User) => {
    if (
      window.confirm(
        isBg
          ? `Сигурни ли сте, че искате да изтриете потребителя "${u.name}" (${u.email})?`
          : `Are you sure you want to permanently delete user "${u.name}" (${u.email})?`
      )
    ) {
      storage.deleteUser(u.id);
      storage.logAdminAction('USER_DELETE', u.email, 'SUCCESS', { userId: u.id, role: u.role });
      showToast(isBg ? `Потребителят ${u.email} беше изтрит.` : `User ${u.email} was deleted.`, 'info');
      setOpenDropdownId(null);
    }
  };

  const handleSaveUserEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editingUser.name.trim() || !editingUser.email.trim()) {
      showToast(isBg ? 'Името и имейлът са задължителни.' : 'Name and email are required.', 'danger');
      return;
    }

    storage.updateUser(editingUser);
    storage.logAdminAction(
      'USER_EDIT',
      editingUser.email,
      'SUCCESS',
      { name: editingUser.name, role: editingUser.role, city: editingUser.city, phone: editingUser.phone }
    );
    showToast(
      isBg
        ? `Профилът на ${editingUser.name} беше успешно обновен!`
        : `User profile for ${editingUser.name} updated successfully!`,
      'success'
    );
    setEditingUser(null);
  };

  const getRoleBadge = (role: string) => {
    if (role === 'ADMIN') {
      return { 
        text: isBg ? 'АДМИНИСТРАТОР' : 'ADMIN', 
        classes: 'bg-rose-50 text-rose-700 border border-rose-200/70',
        icon: ShieldCheck
      };
    }
    if (role === 'BUSINESS_OWNER') {
      return { 
        text: isBg ? 'БИЗНЕС' : 'BUSINESS', 
        classes: 'bg-cyan-50 text-cyan-700 border border-cyan-200/70',
        icon: Briefcase
      };
    }
    return { 
      text: isBg ? 'КЛИЕНТ' : 'CUSTOMER', 
      classes: 'bg-slate-100 text-slate-700 border border-slate-200/70',
      icon: UserIcon
    };
  };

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
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Потребители и Права за Достъп' : 'User Directory & Permissions'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Управление на клиентски и бизнес профили, системни роли и статуси на достъп.'
                      : 'Manage customer and business accounts, roles, and suspension states.'}
                  </p>
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-600 self-start sm:self-auto">
              <UserCheck className="w-4 h-4 text-teal-600" />
              <span>{users.length} {isBg ? 'регистрирани потребители' : 'total registered users'}</span>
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
                  placeholder={isBg ? 'Търсене по име, имейл или град...' : 'Search by name, email, or city...'}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="md:col-span-4 relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  className="w-full pl-10 pr-8 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all appearance-none cursor-pointer text-slate-700"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="">{isBg ? 'Всички типове профили' : 'All Account Types'}</option>
                  <option value="CUSTOMER">{isBg ? 'Само клиенти' : 'Customers Only'}</option>
                  <option value="BUSINESS_OWNER">{isBg ? 'Само бизнес профили' : 'Businesses Only'}</option>
                  <option value="ADMIN">{isBg ? 'Администратори' : 'Administrators'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4 sm:px-6">{isBg ? 'Потребител' : 'User'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Тип / Роля' : 'Type / Role'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Град' : 'City'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Статус' : 'Status'}</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">{isBg ? 'Действия' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-16 px-4">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <Users className="w-7 h-7" />
                        </div>
                        <p className="font-semibold text-slate-700 mb-1">
                          {isBg ? 'Няма намерени потребители.' : 'No users found.'}
                        </p>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          {isBg
                            ? 'Проверете зададените филтри или добавете нови профили.'
                            : 'Adjust your search parameters or register a new user.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const badgeInfo = getRoleBadge(u.role);
                      const BadgeIcon = badgeInfo.icon;
                      const isMenuOpen = openDropdownId === u.id;

                      return (
                        <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <img
                                src={u.avatar}
                                alt={u.name}
                                className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100 shrink-0"
                              />
                              <div className="min-w-0">
                                <span className="font-semibold text-slate-900 block truncate">{u.name}</span>
                                <span className="text-xs text-slate-400 block truncate">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${badgeInfo.classes}`}>
                              <BadgeIcon className="w-3.5 h-3.5" />
                              {badgeInfo.text}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>{u.city || (isBg ? 'България' : 'Bulgaria')}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              {isBg ? 'АКТИВЕН' : 'ACTIVE'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5 relative">
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 hover:text-cyan-600 text-xs font-medium text-slate-700 bg-white hover:bg-cyan-50/40 transition-all"
                                onClick={() => setEditingUser({ ...u })}
                                title={isBg ? 'Редактирай данни' : 'Edit User'}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>{isBg ? 'Редактирай' : 'Edit'}</span>
                              </button>

                              <div className="relative">
                                <button
                                  type="button"
                                  className={`p-1.5 rounded-xl border transition-all ${
                                    isMenuOpen
                                      ? 'border-cyan-500 bg-cyan-50/50 text-cyan-600'
                                      : 'border-slate-200 hover:border-slate-300 text-slate-500 hover:bg-slate-50'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(isMenuOpen ? null : u.id);
                                  }}
                                  title={isBg ? 'Още опции' : 'More actions'}
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>

                                {isMenuOpen && (
                                  <div
                                    className="absolute right-0 top-full mt-1.5 w-52 bg-white rounded-xl shadow-lg border border-slate-200/80 py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5 transition-colors"
                                      onClick={() => {
                                        storage.setCurrentUser(u);
                                        showToast(
                                          isBg ? `Влязохте като ${u.name}` : `Switched session to ${u.name}`,
                                          'success'
                                        );
                                        setOpenDropdownId(null);
                                        navigate('/profile');
                                      }}
                                    >
                                      <UserCheck className="w-4 h-4 text-emerald-600" />
                                      <span>{isBg ? 'Влез като този профил' : 'Login As This User'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                                      onClick={() => handleToggleSuspend(u.email)}
                                    >
                                      <PauseCircle className="w-4 h-4 text-slate-400" />
                                      <span>{isBg ? 'Блокирай профила' : 'Suspend Account'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-cyan-700 hover:bg-cyan-50 flex items-center gap-2.5 transition-colors"
                                      onClick={() => {
                                        showToast(
                                          isBg ? `Линк за нова парола е изпратен на ${u.email}` : `Password reset link sent to ${u.email}`,
                                          'success'
                                        );
                                        setOpenDropdownId(null);
                                      }}
                                    >
                                      <KeyRound className="w-4 h-4 text-cyan-600" />
                                      <span>{isBg ? 'Изпрати нова парола' : 'Send Password Reset'}</span>
                                    </button>
                                    <div className="my-1 border-t border-slate-100" />
                                    <button
                                      type="button"
                                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 transition-colors"
                                      onClick={() => handleDeleteUser(u)}
                                    >
                                      <Trash2 className="w-4 h-4 text-rose-500" />
                                      <span>{isBg ? 'Изтрий профила' : 'Delete Account'}</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setEditingUser(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  {isBg ? 'Редактиране на потребител' : 'Edit User Data'}
                </h3>
              </div>
              <button
                type="button"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                onClick={() => setEditingUser(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveUserEdit}>
              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="flex flex-col items-center justify-center text-center pb-2">
                  <img
                    src={editingUser.avatar}
                    alt={editingUser.name}
                    className="w-18 h-18 rounded-full object-cover ring-4 ring-slate-100 shadow-sm mb-2"
                  />
                  <span className="font-mono text-xs text-slate-400">ID: {editingUser.id}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Име и фамилия' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingUser.name}
                      onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Имейл адрес' : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingUser.email}
                      onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Роля / Права за достъп' : 'Account Role'}
                    </label>
                    <select
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingUser.role}
                      onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                    >
                      <option value="CUSTOMER">{isBg ? 'Клиент (Customer)' : 'Customer'}</option>
                      <option value="BUSINESS_OWNER">{isBg ? 'Бизнес профил (Vendor/Pro)' : 'Business Owner'}</option>
                      <option value="ADMIN">{isBg ? 'Администратор (Platform Admin)' : 'Administrator'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Град' : 'City'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingUser.city || ''}
                      onChange={(e) => setEditingUser({ ...editingUser, city: e.target.value })}
                      placeholder="София, Пловдив, Варна..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Телефонен номер' : 'Phone Number'}
                  </label>
                  <input
                    type="tel"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                    value={editingUser.phone || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    placeholder="+359 88 123 4567"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'URL на аватар' : 'Avatar Photo URL'}
                  </label>
                  <input
                    type="url"
                    className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                    value={editingUser.avatar}
                    onChange={(e) => setEditingUser({ ...editingUser, avatar: e.target.value })}
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                <button
                  type="button"
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                  onClick={() => setEditingUser(null)}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 rounded-xl shadow-xs transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>{isBg ? 'Запази промените' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
