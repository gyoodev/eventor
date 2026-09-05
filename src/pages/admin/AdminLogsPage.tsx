import React, { useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { INITIAL_AUDIT_LOGS } from '../../services/mockData';

export const AdminLogsPage: React.FC = () => {
  const [filter, setFilter] = useState('');

  const logs = INITIAL_AUDIT_LOGS.filter((l) => {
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
                <h2 className="fw-extrabold text-dark mb-1">Security & System Logs</h2>
                <p className="text-muted small mb-0">Immutable compliance audit log of user actions and automated payments.</p>
              </div>
            </div>

            <div className="bg-white p-3 rounded-4 shadow-sm border mb-4">
              <input
                type="text"
                className="form-control rounded-pill"
                placeholder="Filter logs by action, actor email, or target ID..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>

            <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 font-monospace small">
                  <thead className="table-light text-uppercase">
                    <tr>
                      <th>Time (UTC)</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Target</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td className="text-muted">{log.timestamp}</td>
                        <td className="fw-semibold text-dark">{log.actor}</td>
                        <td className="text-primary fw-bold">{log.action}</td>
                        <td className="text-secondary">{log.target}</td>
                        <td>
                          <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1">
                            {log.status}
                          </span>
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
