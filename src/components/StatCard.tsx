interface StatCardProps {
  label: string;
  value: number;
  accent?: 'default' | 'positive' | 'negative';
  onClick?: () => void;
}

export function StatCard({ label, value, accent = 'default', onClick }: StatCardProps) {
  return (
    <div
      className={`stat-card stat-${accent} ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value.toLocaleString()}</div>
    </div>
  );
}
