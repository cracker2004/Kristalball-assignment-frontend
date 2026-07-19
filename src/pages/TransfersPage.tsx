import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useRefData } from '../hooks/useRefData';
import { createTransfer, fetchTransfers } from '../api/resources';
import type { Transfer } from '../types';
import { FilterBar } from '../components/FilterBar';
import type { FilterValues } from '../components/FilterBar';

const emptyFilters: FilterValues = { base: '', equipmentType: '', startDate: '', endDate: '' };

export function TransfersPage() {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useRefData();
  const [filters, setFilters] = useState<FilterValues>(emptyFilters);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const isAdmin = user?.role === 'admin';

  const [form, setForm] = useState({
    fromBase: isAdmin ? '' : user?.base || '',
    toBase: '',
    equipmentType: '',
    quantity: '',
    date: new Date().toISOString().slice(0, 10),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    setError(null);
    fetchTransfers(filters)
      .then(setTransfers)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load transfers'))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filters]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!form.fromBase || !form.toBase || !form.equipmentType || !form.quantity) {
      setFormError('Please fill in all fields');
      return;
    }
    if (form.fromBase === form.toBase) {
      setFormError('Origin and destination bases must be different');
      return;
    }
    setSubmitting(true);
    try {
      await createTransfer({
        fromBase: form.fromBase,
        toBase: form.toBase,
        equipmentType: form.equipmentType,
        quantity: Number(form.quantity),
        date: form.date,
      });
      setForm({ fromBase: isAdmin ? '' : user?.base || '', toBase: '', equipmentType: '', quantity: '', date: new Date().toISOString().slice(0, 10) });
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to record transfer');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Transfers</h1>
        <button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Cancel' : 'New Transfer'}</button>
      </div>

      {showForm && (
        <form className="inline-form" onSubmit={handleSubmit}>
          {formError && <div className="alert-error">{formError}</div>}
          <div className="form-grid">
            <label>
              From base
              <select value={form.fromBase} onChange={(e) => setForm({ ...form, fromBase: e.target.value })}>
                <option value="">Select base</option>
                {bases.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              To base
              <select value={form.toBase} onChange={(e) => setForm({ ...form, toBase: e.target.value })}>
                <option value="">Select base</option>
                {bases.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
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
              Date
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save Transfer'}
          </button>
        </form>
      )}

      <FilterBar values={filters} onChange={setFilters} bases={bases} equipmentTypes={equipmentTypes} showBaseFilter={isAdmin} />

      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="data-table-wrap"><table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>From</th>
              <th>To</th>
              <th>Equipment</th>
              <th>Quantity</th>
              <th>Recorded By</th>
            </tr>
          </thead>
          <tbody>
            {transfers.map((t) => (
              <tr key={t._id}>
                <td>{new Date(t.date).toLocaleDateString()}</td>
                <td>{t.fromBase.name}</td>
                <td>{t.toBase.name}</td>
                <td>{t.equipmentType.name}</td>
                <td>{t.quantity.toLocaleString()}</td>
                <td>{t.createdBy?.name}</td>
              </tr>
            ))}
            {transfers.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-row">
                  No transfers found.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
