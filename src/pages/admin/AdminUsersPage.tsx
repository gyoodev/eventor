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
    showToast(
      isBg ? `Статусът на профила за ${email} беше обновен` : `Account status updated for ${email}`,
      'info'
    );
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
                              <div className="dropdown">
                                <button className="btn btn-light btn-sm border rounded-pill px-3 dropdown-toggle" data-bs-toggle="dropdown">
                                  {isBg ? 'Управление' : 'Manage'}
                                </button>
                                <ul className="dropdown-menu border-0 shadow-lg rounded-3 p-1">
                                  <li>
                                    <button className="dropdown-item small" onClick={() => handleToggleSuspend(u.email)}>
                                      <i className="bi bi-pause-circle me-1"></i> {isBg ? 'Блокирай профила' : 'Suspend Account'}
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
                                      <i className="bi bi-key me-1"></i> {isBg ? 'Изпрати нова парола' : 'Send Password Reset'}
                                    </button>
                                  </li>
                                </ul>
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
    </div>
  );
};
