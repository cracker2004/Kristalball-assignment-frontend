import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useRefData } from '../hooks/useRefData';
import {
  createAssignment,
  createExpenditure,
  fetchAssignments,
  fetchExpenditures,
  returnAssignment,
} from '../api/resources';
import type { Assignment, Expenditure } from '../types';
import { FilterBar } from '../components/FilterBar';
import type { FilterValues } from '../components/FilterBar';

const emptyFilters: FilterValues = { base: '', equipmentType: '', startDate: '', endDate: '' };

export function AssignmentsPage() {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useRefData();
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState<'assignments' | 'expenditures'>('assignments');
  const [filters, setFilters] = useState<FilterValues>(emptyFilters);

  return (
    <div>
      <h1>Assignments &amp; Expenditures</h1>
      <div className="tabs">
        <button className={tab === 'assignments' ? 'tab active' : 'tab'} onClick={() => setTab('assignments')}>
          Assignments
        </button>
        <button className={tab === 'expenditures' ? 'tab active' : 'tab'} onClick={() => setTab('expenditures')}>
          Expenditures
        </button>
      </div>

      <FilterBar values={filters} onChange={setFilters} bases={bases} equipmentTypes={equipmentTypes} showBaseFilter={isAdmin} />

      {tab === 'assignments' ? <AssignmentsTab filters={filters} /> : <ExpendituresTab filters={filters} />}
    </div>
  );
}

function AssignmentsTab({ filters }: { filters: FilterValues }) {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useRefData();
  const isAdmin = user?.role === 'admin';
  const [items, setItems] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    base: '',
    equipmentType: '',
    quantity: '',
    assignedTo: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    setError(null);
    fetchAssignments(filters)
      .then(setItems)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load assignments'))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filters]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!form.equipmentType || !form.quantity || !form.assignedTo || (isAdmin && !form.base)) {
      setFormError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await createAssignment({
        base: isAdmin ? form.base : user!.base!,
        equipmentType: form.equipmentType,
        quantity: Number(form.quantity),
        assignedTo: form.assignedTo,
        date: form.date,
      });
      setForm({ base: '', equipmentType: '', quantity: '', assignedTo: '', date: new Date().toISOString().slice(0, 10) });
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to record assignment');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturn(id: string) {
    await returnAssignment(id);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <h2>Assignments</h2>
        <button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Cancel' : 'New Assignment'}</button>
      </div>

      {showForm && (
        <form className="inline-form" onSubmit={handleSubmit}>
          {formError && <div className="alert-error">{formError}</div>}
          <div className="form-grid">
            {isAdmin && (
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
            <label>
              Equipment type
              <select value={form.equipmentType} onChange={(e) => setForm({ ...form, equipmentType: e.target.value })}>
                <option value="">Select type</option>
                {equipmentTypes.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </label>
            <label>
              Assigned to (personnel)
              <input type="text" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} />
            </label>
            <label>
              Date
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save Assignment'}
          </button>
        </form>
      )}

      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="data-table-wrap"><table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Base</th>
              <th>Equipment</th>
              <th>Quantity</th>
              <th>Assigned To</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id}>
                <td>{new Date(a.date).toLocaleDateString()}</td>
                <td>{a.base.name}</td>
                <td>{a.equipmentType.name}</td>
                <td>{a.quantity.toLocaleString()}</td>
                <td>{a.assignedTo}</td>
                <td>
                  <span className={a.status === 'assigned' ? 'badge badge-active' : 'badge badge-neutral'}>{a.status}</span>
                </td>
                <td>
                  {a.status === 'assigned' && (
                    <button className="btn-link" onClick={() => handleReturn(a._id)}>
                      Mark returned
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="empty-row">
                  No assignments found.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
    </div>
  );
}

function ExpendituresTab({ filters }: { filters: FilterValues }) {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useRefData();
  const isAdmin = user?.role === 'admin';
  const [items, setItems] = useState<Expenditure[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    base: '',
    equipmentType: '',
    quantity: '',
    reason: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    setError(null);
    fetchExpenditures(filters)
      .then(setItems)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load expenditures'))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filters]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!form.equipmentType || !form.quantity || !form.reason || (isAdmin && !form.base)) {
      setFormError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await createExpenditure({
        base: isAdmin ? form.base : user!.base!,
        equipmentType: form.equipmentType,
        quantity: Number(form.quantity),
        reason: form.reason,
        date: form.date,
      });
      setForm({ base: '', equipmentType: '', quantity: '', reason: '', date: new Date().toISOString().slice(0, 10) });
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to record expenditure');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Expenditures</h2>
        <button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Cancel' : 'New Expenditure'}</button>
      </div>

      {showForm && (
        <form className="inline-form" onSubmit={handleSubmit}>
          {formError && <div className="alert-error">{formError}</div>}
          <div className="form-grid">
            {isAdmin && (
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
            <label>
              Equipment type
              <select value={form.equipmentType} onChange={(e) => setForm({ ...form, equipmentType: e.target.value })}>
                <option value="">Select type</option>
                {equipmentTypes.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </label>
            <label>
              Reason
              <input type="text" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </label>
            <label>
              Date
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save Expenditure'}
          </button>
        </form>
      )}

      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="data-table-wrap"><table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Base</th>
              <th>Equipment</th>
              <th>Quantity</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {items.map((x) => (
              <tr key={x._id}>
                <td>{new Date(x.date).toLocaleDateString()}</td>
                <td>{x.base.name}</td>
                <td>{x.equipmentType.name}</td>
                <td>{x.quantity.toLocaleString()}</td>
                <td>{x.reason}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="empty-row">
                  No expenditures found.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
