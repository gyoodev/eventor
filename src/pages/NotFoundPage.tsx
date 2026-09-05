import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="py-6 d-flex align-items-center justify-content-center bg-light" style={{ minHeight: '80vh' }}>
      <div className="text-center p-5 bg-white rounded-4 shadow-sm border" style={{ maxWidth: 520 }}>
        <div
          className="display-1 fw-extrabold text-primary mb-2"
          style={{ letterSpacing: '-0.05em' }}
        >
          404
        </div>
        <h3 className="fw-extrabold text-dark mb-2">Page Not Found</h3>
        <p className="text-muted mb-4 small">
          The milestone or page you are looking for might have moved, expired, or doesn't exist.
        </p>

        <div className="d-flex justify-content-center gap-3">
          <Link to="/" className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm">
            <i className="bi bi-house-door-fill me-1"></i> Back Home
          </Link>
          <Link to="/businesses" className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold">
            Explore Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
};
