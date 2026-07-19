import { Fragment, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useRefData } from '../hooks/useRefData';
import { createUser, fetchAuditLogs, fetchUsers } from '../api/resources';
import type { AuditLogFilters } from '../api/resources';
import type { AuditLog, ManagedUser, Role } from '../types';

export function AdminPage() {
  const [tab, setTab] = useState<'users' | 'audit-logs'>('audit-logs');

  return (
    <div>
      <h1>Admin</h1>
      <div className="tabs">
        <button className={tab === 'audit-logs' ? 'tab active' : 'tab'} onClick={() => setTab('audit-logs')}>
          Audit Logs
        </button>
        <button className={tab === 'users' ? 'tab active' : 'tab'} onClick={() => setTab('users')}>
          Users
        </button>
      </div>

      {tab === 'audit-logs' ? <AuditLogsTab /> : <UsersTab />}
    </div>
  );
}

function AuditLogsTab() {
  const [items, setItems] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<AuditLogFilters>({ method: '', role: '', startDate: '', endDate: '' });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    fetchAuditLogs(filters)
      .then(setItems)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load audit logs'))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filters]);

  return (
    <div>
      <div className="filter-bar">
        <label className="filter-field">
          Method
          <select value={filters.method} onChange={(e) => setFilters({ ...filters, method: e.target.value })}>
            <option value="">All methods</option>
            <option value="POST">POST</option>
            <option value="PATCH">PATCH</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
        </label>
        <label className="filter-field">
          Role
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
            <option value="">All roles</option>
            <option value="admin">admin</option>
            <option value="base_commander">base_commander</option>
            <option value="logistics_officer">logistics_officer</option>
          </select>
        </label>
        <label className="filter-field">
          From
          <input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        </label>
        <label className="filter-field">
          To
          <input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
        </label>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Role</th>
                <th>Method</th>
                <th>Path</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((log) => (
                <Fragment key={log._id}>
                  <tr
                    className="clickable-row"
                    onClick={() => setExpandedId(expandedId === log._id ? null : log._id)}
                  >
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                    <td>{log.userEmail || '—'}</td>
                    <td>{log.role || '—'}</td>
                    <td>{log.method}</td>
                    <td>{log.path}</td>
                    <td>
                      <span className={log.statusCode < 400 ? 'badge badge-active' : 'badge badge-danger'}>
                        {log.statusCode}
                      </span>
                    </td>
                  </tr>
                  {expandedId === log._id && (
                    <tr>
                      <td colSpan={6}>
                        <pre className="payload-preview">{JSON.stringify(log.payload, null, 2)}</pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No audit log entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function UsersTab() {
  const { bases } = useRefData();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'base_commander' as Role, base: '' });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    setError(null);
    fetchUsers()
      .then(setUsers)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load users'))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!form.name || !form.email || !form.password || (form.role !== 'admin' && !form.base)) {
      setFormError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        base: form.role === 'admin' ? undefined : form.base,
      });
      setForm({ name: '', email: '', password: '', role: 'base_commander', base: '' });
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Users</h2>
        <button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Cancel' : 'New User'}</button>
      </div>

      {showForm && (
        <form className="inline-form" onSubmit={handleSubmit}>
          {formError && <div className="alert-error">{formError}</div>}
          <div className="form-grid">
            <label>
              Name
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label>
              Password
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
            <label>
              Role
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                <option value="admin">admin</option>
                <option value="base_commander">base_commander</option>
                <option value="logistics_officer">logistics_officer</option>
              </select>
            </label>
            {form.role !== 'admin' && (
              <label>
                Base
                <select value={form.base} onChange={(e) => setForm({ ...form, base: e.target.value })}>
                  <option value="">Select base</option>
                  {bases.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save User'}
          </button>
        </form>
      )}

      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Base</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.base?.name || '—'}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty-row">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
