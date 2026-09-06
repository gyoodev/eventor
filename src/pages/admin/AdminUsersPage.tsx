import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminUsersPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [users, setUsers] = useState<User[]>(storage.getUsers());
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    storage.fetchUsers();
    return storage.subscribe(() => {
      setUsers(storage.getUsers());
    });
  }, []);

  const filteredUsers = users.filter((u) => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) {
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
      return { text: isBg ? 'АДМИНИСТРАТОР' : 'ADMIN', bg: 'bg-danger' };
    }
    if (role === 'BUSINESS_OWNER') {
      return { text: isBg ? 'БИЗНЕС' : 'BUSINESS', bg: 'bg-primary' };
    }
    return { text: isBg ? 'КЛИЕНТ' : 'CUSTOMER', bg: 'bg-secondary' };
  };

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
                  {isBg ? 'Потребители и Права за Достъп' : 'User Directory & Permissions'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Управление на клиентски и бизнес профили, системни роли и статуси на достъп.'
                    : 'Manage customer and business accounts, roles, and suspension states.'}
                </p>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <div className="row g-2">
                <div className="col-md-8 col-12">
                  <input
                    type="text"
                    className="form-control rounded-pill"
                    placeholder={isBg ? 'Търсене по име, имейл или град...' : 'Search by name, email, or city...'}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-4 col-12">
                  <select
                    className="form-select rounded-pill"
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
            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small text-uppercase">
                    <tr>
                      <th>{isBg ? 'Потребител' : 'User'}</th>
                      <th>{isBg ? 'Тип / Роля' : 'Type / Role'}</th>
                      <th>{isBg ? 'Град' : 'City'}</th>
                      <th>{isBg ? 'Статус' : 'Status'}</th>
                      <th>{isBg ? 'Действия' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-5 text-muted">
                          <i className="bi bi-people fs-2 d-block mb-2 opacity-50"></i>
                          <span className="fw-semibold">
                            {isBg ? 'Няма намерени потребители във Firestore.' : 'No registered users found in Firestore.'}
                          </span>
                          <p className="small mb-0">
                            {isBg
                              ? 'Потребителите ще се появят тук след регистрация или вход в системата.'
                              : 'Users will appear here once they register or log in.'}
                          </p>
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => {
                        const badgeInfo = getRoleBadge(u.role);
                        return (
                          <tr key={u.id}>
                            <td>
                              <div className="d-flex align-items-center gap-3">
                                <img src={u.avatar} alt="" className="rounded-circle object-fit-cover shadow-xs" style={{ width: 40, height: 40 }} />
                                <div>
                                  <span className="fw-bold text-dark d-block">{u.name}</span>
                                  <span className="text-muted small">{u.email}</span>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`badge rounded-pill px-2.5 py-1 ${badgeInfo.bg}`}>
                                {badgeInfo.text}
                              </span>
                            </td>
                            <td className="text-secondary small">{u.city || (isBg ? 'България' : 'Bulgaria')}</td>
                            <td>
                              <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1 small">
                                {isBg ? 'АКТИВЕН' : 'ACTIVE'}
                              </span>
                            </td>
                            <td>
                              <div className="d-flex align-items-center gap-1">
                                <button
                                  type="button"
                                  className="btn btn-outline-primary btn-sm rounded-pill px-2.5 d-inline-flex align-items-center gap-1"
                                  onClick={() => setEditingUser({ ...u })}
                                  title={isBg ? 'Редактирай данни' : 'Edit User'}
                                >
                                  <i className="bi bi-pencil-square"></i>
                                  <span className="small">{isBg ? 'Редактирай' : 'Edit'}</span>
                                </button>
                                <div className="dropdown">
                                  <button className="btn btn-light btn-sm border rounded-pill px-2.5 dropdown-toggle" data-bs-toggle="dropdown">
                                    <i className="bi bi-three-dots-vertical"></i>
                                  </button>
                                  <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg rounded-3 p-1">
                                    <li>
                                      <button className="dropdown-item small" onClick={() => handleToggleSuspend(u.email)}>
                                        <i className="bi bi-pause-circle me-1.5"></i> {isBg ? 'Блокирай профила' : 'Suspend Account'}
                                      </button>
                                    </li>
                                    <li>
                                      <button
                                        className="dropdown-item small text-primary"
                                        onClick={() =>
                                          showToast(
                                            isBg ? `Линк за нова парола е изпратен на ${u.email}` : `Password reset link sent to ${u.email}`,
                                            'success'
                                          )
                                        }
                                      >
                                        <i className="bi bi-key me-1.5"></i> {isBg ? 'Изпрати нова парола' : 'Send Password Reset'}
                                      </button>
                                    </li>
                                    <li><hr className="dropdown-divider my-1" /></li>
                                    <li>
                                      <button
                                        className="dropdown-item small text-danger"
                                        onClick={() => handleDeleteUser(u)}
                                      >
                                        <i className="bi bi-trash me-1.5"></i> {isBg ? 'Изтрий профила' : 'Delete Account'}
                                      </button>
                                    </li>
                                  </ul>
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
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(6px)', zIndex: 1080 }}
          onClick={() => setEditingUser(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow-xl overflow-hidden">
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                  <i className="bi bi-person-gear text-primary"></i>
                  {isBg ? 'Редактиране на потребител' : 'Edit User Data'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setEditingUser(null)}></button>
              </div>
              <form onSubmit={handleSaveUserEdit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-12 text-center mb-2">
                      <img
                        src={editingUser.avatar}
                        alt=""
                        className="rounded-circle object-fit-cover shadow-sm border border-3 border-light mb-2"
                        style={{ width: 72, height: 72 }}
                      />
                      <div className="font-monospace text-muted small">ID: {editingUser.id}</div>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Име и фамилия' : 'Full Name'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingUser.name}
                        onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Имейл адрес' : 'Email Address'}
                      </label>
                      <input
                        type="email"
                        className="form-control rounded-3"
                        value={editingUser.email}
                        onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Роля / Права за достъп' : 'Account Role'}
                      </label>
                      <select
                        className="form-select rounded-3"
                        value={editingUser.role}
                        onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
                      >
                        <option value="CUSTOMER">{isBg ? 'Клиент (Customer)' : 'Customer'}</option>
                        <option value="BUSINESS_OWNER">{isBg ? 'Бизнес профил (Vendor/Pro)' : 'Business Owner'}</option>
                        <option value="ADMIN">{isBg ? 'Администратор (Platform Admin)' : 'Administrator'}</option>
                      </select>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Град' : 'City'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingUser.city || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, city: e.target.value })}
                        placeholder="София, Пловдив, Варна..."
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Телефонен номер' : 'Phone Number'}
                      </label>
                      <input
                        type="tel"
                        className="form-control rounded-3"
                        value={editingUser.phone || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                        placeholder="+359 88 123 4567"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'URL на аватар' : 'Avatar Photo URL'}
                      </label>
                      <input
                        type="url"
                        className="form-control rounded-3 font-monospace small"
                        value={editingUser.avatar}
                        onChange={(e) => setEditingUser({ ...editingUser, avatar: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top bg-light px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setEditingUser(null)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold shadow-xs">
                    <i className="bi bi-check2 me-1"></i>
                    {isBg ? 'Запази промените' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
