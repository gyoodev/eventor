import React, { useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { User } from '../../types';
import { useToast } from '../../components/common/ToastContext';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>(storage.getUsers());
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const { showToast } = useToast();

  const filteredUsers = users.filter((u) => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (roleFilter && u.role !== roleFilter) return false;
    return true;
  });

  const handleToggleSuspend = (email: string) => {
    showToast(`Account status updated for ${email}`, 'info');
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
                <h2 className="fw-extrabold text-dark mb-1">User Directory & Permissions</h2>
                <p className="text-muted small mb-0">Manage customer and business accounts, roles, and suspension states.</p>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <div className="row g-2">
                <div className="col-md-8 col-12">
                  <input
                    type="text"
                    className="form-control rounded-pill"
                    placeholder="Search by name, email, or city..."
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
                    <option value="">All Account Types</option>
                    <option value="CUSTOMER">Customers Only</option>
                    <option value="BUSINESS_OWNER">Businesses Only</option>
                    <option value="ADMIN">Administrators</option>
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
                      <th>User</th>
                      <th>Type / Role</th>
                      <th>City</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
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
                          <span className={`badge rounded-pill px-2.5 py-1 ${
                            u.role === 'ADMIN' ? 'bg-danger' : u.role === 'BUSINESS_OWNER' ? 'bg-primary' : 'bg-secondary'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="text-secondary small">{u.city || 'Bulgaria'}</td>
                        <td>
                          <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1 small">
                            ACTIVE
                          </span>
                        </td>
                        <td>
                          <div className="dropdown">
                            <button className="btn btn-light btn-sm border rounded-pill px-3 dropdown-toggle" data-bs-toggle="dropdown">
                              Manage
                            </button>
                            <ul className="dropdown-menu border-0 shadow-lg rounded-3 p-1">
                              <li>
                                <button className="dropdown-item small" onClick={() => handleToggleSuspend(u.email)}>
                                  <i className="bi bi-pause-circle me-1"></i> Suspend Account
                                </button>
                              </li>
                              <li>
                                <button className="dropdown-item small text-primary" onClick={() => showToast(`Password reset link sent to ${u.email}`, 'success')}>
                                  <i className="bi bi-key me-1"></i> Send Password Reset
                                </button>
                              </li>
                            </ul>
                          </div>
                        </td>
                      </tr>
                    ))}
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
