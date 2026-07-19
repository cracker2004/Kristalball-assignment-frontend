import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useRefData } from '../hooks/useRefData';
import { createPurchase, fetchPurchases } from '../api/resources';
import type { Purchase } from '../types';
import { FilterBar } from '../components/FilterBar';
import type { FilterValues } from '../components/FilterBar';

const emptyFilters: FilterValues = { base: '', equipmentType: '', startDate: '', endDate: '' };

export function PurchasesPage() {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useRefData();
  const [filters, setFilters] = useState<FilterValues>(emptyFilters);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const isAdmin = user?.role === 'admin';

  const [form, setForm] = useState({
    base: '',
    equipmentType: '',
    quantity: '',
    date: new Date().toISOString().slice(0, 10),
    purchaseOrderNumber: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    setError(null);
    fetchPurchases(filters)
      .then(setPurchases)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load purchases'))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filters]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!form.equipmentType || !form.quantity || !form.purchaseOrderNumber || (isAdmin && !form.base)) {
      setFormError('Please fill in all fields');
      return;
    }
    setSubmitting(true);
    try {
      await createPurchase({
        base: isAdmin ? form.base : user!.base!,
        equipmentType: form.equipmentType,
        quantity: Number(form.quantity),
        date: form.date,
        purchaseOrderNumber: form.purchaseOrderNumber,
      });
      setForm({ base: '', equipmentType: '', quantity: '', date: new Date().toISOString().slice(0, 10), purchaseOrderNumber: '' });
      setShowForm(false);
      load();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to record purchase');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Purchases</h1>
        <button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Cancel' : 'New Purchase'}</button>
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
              Date
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
            <label>
              Purchase order #
              <input
                type="text"
                value={form.purchaseOrderNumber}
                onChange={(e) => setForm({ ...form, purchaseOrderNumber: e.target.value })}
              />
            </label>
          </div>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save Purchase'}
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
              <th>Base</th>
              <th>Equipment</th>
              <th>Quantity</th>
              <th>PO #</th>
              <th>Recorded By</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((p) => (
              <tr key={p._id}>
                <td>{new Date(p.date).toLocaleDateString()}</td>
                <td>{p.base.name}</td>
                <td>{p.equipmentType.name}</td>
                <td>{p.quantity.toLocaleString()}</td>
                <td>{p.purchaseOrderNumber}</td>
                <td>{p.createdBy?.name}</td>
              </tr>
            ))}
            {purchases.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-row">
                  No purchases found.
                </td>
              </tr>
            )}
          </tbody>
        </table></div>
      )}
    </div>
  );
}
