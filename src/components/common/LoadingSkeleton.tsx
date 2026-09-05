import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="card border-0 rounded-4 shadow-sm overflow-hidden h-100 placeholder-glow">
      <div className="placeholder bg-secondary bg-opacity-25" style={{ height: '220px', width: '100%' }}></div>
      <div className="card-body p-3">
        <div className="d-flex justify-content-between mb-2">
          <span className="placeholder col-4 bg-secondary bg-opacity-25 rounded"></span>
          <span className="placeholder col-3 bg-secondary bg-opacity-25 rounded"></span>
        </div>
        <h5 className="card-title placeholder-glow mb-2">
          <span className="placeholder col-8 bg-secondary bg-opacity-25 rounded"></span>
        </h5>
        <p className="placeholder col-6 bg-secondary bg-opacity-25 rounded mb-3"></p>
        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
          <span className="placeholder col-4 bg-secondary bg-opacity-25 rounded"></span>
          <span className="placeholder col-3 bg-secondary bg-opacity-25 rounded py-2"></span>
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="placeholder-glow">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="d-flex align-items-center gap-3 py-3 border-bottom">
          <div className="placeholder rounded-circle bg-secondary bg-opacity-25" style={{ width: 40, height: 40 }}></div>
          <div className="flex-grow-1">
            <div className="placeholder col-5 bg-secondary bg-opacity-25 rounded mb-1"></div>
            <div className="placeholder col-3 bg-secondary bg-opacity-25 rounded"></div>
          </div>
          <div className="placeholder col-2 bg-secondary bg-opacity-25 rounded"></div>
          <div className="placeholder col-1 bg-secondary bg-opacity-25 rounded py-2"></div>
        </div>
      ))}
    </div>
  );
};
