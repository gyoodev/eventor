import React from 'react';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon: string;
  color?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  color = '#0D8DB8',
}) => {
  return (
    <div className="card border-0 rounded-4 shadow-sm p-4 bg-white h-100">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <span className="text-muted small fw-bold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
          {title}
        </span>
        <div
          className="rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: 42, height: 42, backgroundColor: `${color}15`, color }}
        >
          <i className={`bi ${icon} fs-5`}></i>
        </div>
      </div>

      <div className="d-flex align-items-baseline justify-content-between">
        <h3 className="fw-extrabold text-dark mb-0">{value}</h3>
        {change && (
          <span className={`small fw-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
            <i className={`bi bi-arrow-${isPositive ? 'up' : 'down'}-right me-0.5`}></i>
            {change}
          </span>
        )}
      </div>
    </div>
  );
};
