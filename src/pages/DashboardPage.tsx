import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useRefData } from '../hooks/useRefData';
import { fetchDashboardMetrics } from '../api/resources';
import type { BalanceMetrics } from '../types';
import { FilterBar } from '../components/FilterBar';
import type { FilterValues } from '../components/FilterBar';
import { StatCard } from '../components/StatCard';
import { Modal } from '../components/Modal';

const emptyFilters: FilterValues = { base: '', equipmentType: '', startDate: '', endDate: '' };

export function DashboardPage() {
  const { user } = useAuth();
  const { bases, equipmentTypes } = useRefData();
  const [filters, setFilters] = useState<FilterValues>(emptyFilters);
  const [metrics, setMetrics] = useState<BalanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNetMovementModal, setShowNetMovementModal] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchDashboardMetrics(filters)
      .then(setMetrics)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard metrics'))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div>
      <h1>Dashboard</h1>
      <FilterBar
        values={filters}
        onChange={setFilters}
        bases={bases}
        equipmentTypes={equipmentTypes}
        showBaseFilter={user?.role === 'admin'}
      />

      {error && <div className="alert-error">{error}</div>}

      {loading && !metrics ? (
        <p>Loading…</p>
      ) : metrics ? (
        <>
          <div className="stat-grid">
            <StatCard label="Opening Balance" value={metrics.openingBalance} />
            <StatCard label="Closing Balance" value={metrics.closingBalance} />
            <StatCard
              label="Net Movement"
              value={metrics.netMovement}
              accent="positive"
              onClick={() => setShowNetMovementModal(true)}
            />
            <StatCard label="Assigned" value={metrics.assigned} />
            <StatCard label="Expended" value={metrics.expended} accent="negative" />
          </div>
          <p className="hint">Click "Net Movement" for a breakdown of purchases and transfers.</p>
        </>
      ) : null}

      {showNetMovementModal && metrics && (
        <Modal title="Net Movement Breakdown" onClose={() => setShowNetMovementModal(false)}>
          <div className="breakdown-row">
            <span>Purchases</span>
            <strong>{metrics.purchases.toLocaleString()}</strong>
          </div>
          <div className="breakdown-row">
            <span>Transfer In</span>
            <strong>{metrics.transferIn.toLocaleString()}</strong>
          </div>
          <div className="breakdown-row">
            <span>Transfer Out</span>
            <strong>-{metrics.transferOut.toLocaleString()}</strong>
          </div>
          <div className="breakdown-row breakdown-total">
            <span>Net Movement</span>
            <strong>{metrics.netMovement.toLocaleString()}</strong>
          </div>
        </Modal>
      )}
    </div>
  );
}
