import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useToast } from '../../components/common/ToastContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('customer@eventor.demo');
  const [password, setPassword] = useState('password123');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('admin')) {
      storage.switchRole('ADMIN');
      showToast('Logged in as Platform Administrator', 'success');
      navigate('/admin');
    } else if (email.includes('business')) {
      storage.switchRole('BUSINESS_OWNER');
      showToast('Logged in as Elegant Moments Photography', 'success');
      navigate('/business/dashboard');
    } else {
      storage.switchRole('CUSTOMER');
      showToast('Logged in as Maria Petrova', 'success');
      navigate('/dashboard');
    }
  };

  const handleQuickDemo = (role: 'CUSTOMER' | 'BUSINESS_OWNER' | 'ADMIN') => {
    if (role === 'CUSTOMER') {
      setEmail('customer@eventor.demo');
      storage.switchRole('CUSTOMER');
      showToast('Logged in as Customer (Maria Petrova)', 'success');
      navigate('/dashboard');
    } else if (role === 'BUSINESS_OWNER') {
      setEmail('business@eventor.demo');
      storage.switchRole('BUSINESS_OWNER');
      showToast('Logged in as Business Pro (Elegant Moments)', 'success');
      navigate('/business/dashboard');
    } else {
      setEmail('admin@eventor.demo');
      storage.switchRole('ADMIN');
      showToast('Logged in as Platform Admin', 'success');
      navigate('/admin');
    }
  };

  return (
    <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-8 col-12">
            <div className="bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
              <div className="text-center mb-4">
                <div
                  className="rounded-3 d-inline-flex align-items-center justify-content-center shadow-sm mb-3"
                  style={{
                    width: 46,
                    height: 46,
                    background: 'linear-gradient(135deg, #134576 0%, #0D8DB8 55%, #5CEADB 100%)',
                    color: 'white',
                  }}
                >
                  <i className="bi bi-stars fs-4"></i>
                </div>
                <h3 className="fw-extrabold text-dark mb-1">Welcome back</h3>
                <p className="text-muted small">Log in to manage your events or business requests.</p>
              </div>

              {/* Instant 1-Click Demo Logins */}
              <div className="p-3 bg-light rounded-3 mb-4 border">
                <span className="fw-bold small text-muted text-uppercase d-block mb-2" style={{ fontSize: '0.7rem' }}>
                  1-Click Instant Demo Login:
                </span>
                <div className="d-flex flex-column gap-1.5">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary rounded-pill text-start d-flex justify-content-between align-items-center px-3"
                    onClick={() => handleQuickDemo('CUSTOMER')}
                  >
                    <span><i className="bi bi-person-heart me-1.5"></i> Customer (Maria Petrova)</span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark rounded-pill text-start d-flex justify-content-between align-items-center px-3"
                    onClick={() => handleQuickDemo('BUSINESS_OWNER')}
                  >
                    <span><i className="bi bi-camera-fill text-primary me-1.5"></i> Business (Elegant Moments)</span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger rounded-pill text-start d-flex justify-content-between align-items-center px-3"
                    onClick={() => handleQuickDemo('ADMIN')}
                  >
                    <span><i className="bi bi-shield-lock-fill me-1.5"></i> Platform Admin</span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                </div>
              </div>

              {/* Standard Form */}
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small text-muted">Email address</label>
                  <input
                    type="email"
                    className="form-control rounded-3"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center">
                    <label className="form-label fw-semibold small text-muted mb-0">Password</label>
                    <a href="#" className="small text-decoration-none text-primary">Forgot?</a>
                  </div>
                  <input
                    type="password"
                    className="form-control rounded-3 mt-1"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold shadow-sm mb-3">
                  Sign In
                </button>

                <div className="text-center small text-muted">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-primary fw-semibold text-decoration-none">
                    Create account
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState<'creds' | 'onboarding'>('creds');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Onboarding answers
  const [planningType, setPlanningType] = useState('Wedding');
  const [city, setCity] = useState('Sofia');
  const [date, setDate] = useState('2027-06-18');
  const [guestCount, setGuestCount] = useState(100);
  const [budget, setBudget] = useState(8000);

  const handleCredsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('onboarding');
  };

  const handleCompleteRegistration = (skipOnboarding = false) => {
    storage.switchRole('CUSTOMER');
    showToast(`Welcome to Eventor, ${name || 'Friend'}!`, 'success');

    if (!skipOnboarding) {
      storage.saveEvent({
        id: `event-${Date.now()}`,
        customerId: 'user-customer',
        title: `${name || 'My'}'s ${planningType}`,
        eventType: planningType as any,
        date,
        city,
        guestCount,
        budget,
        progressPercent: 20,
        tasks: [
          { id: 't1', title: 'Find & confirm venue', category: 'Venue', completed: false },
          { id: 't2', title: 'Book professional photographer', category: 'Photo', completed: false },
        ],
        budgets: [
          { id: 'b1', category: 'Venue', allocated: Math.round(budget * 0.4), spent: 0 },
          { id: 'b2', category: 'Photo & Video', allocated: Math.round(budget * 0.2), spent: 0 },
        ],
        timeline: [
          { id: 'tl1', time: '16:00', title: 'Ceremony Start' },
        ],
      });
    }

    navigate('/dashboard');
  };

  return (
    <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8 col-12">
            <div className="bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
              {step === 'creds' ? (
                <>
                  <div className="text-center mb-4">
                    <h3 className="fw-extrabold text-dark mb-1">Create your Account</h3>
                    <p className="text-muted small">Join thousands of hosts and event professionals.</p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-dark w-100 rounded-pill py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2 mb-3"
                    onClick={() => handleCompleteRegistration(true)}
                  >
                    <i className="bi bi-google text-danger"></i>
                    <span>Continue with Google</span>
                  </button>

                  <div className="d-flex align-items-center my-3">
                    <hr className="flex-grow-1 border-light-subtle" />
                    <span className="px-3 small text-muted">or continue with email</span>
                    <hr className="flex-grow-1 border-light-subtle" />
                  </div>

                  <form onSubmit={handleCredsSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-muted">Your Full Name</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Maria Petrova"
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-muted">Email address</label>
                      <input
                        type="email"
                        className="form-control rounded-3"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold small text-muted">Create Password</label>
                      <input
                        type="password"
                        className="form-control rounded-3"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold shadow-sm mb-3">
                      Continue to Preferences
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="text-center mb-4">
                    <span className="badge bg-primary rounded-pill px-3 py-1 mb-2">Optional Onboarding</span>
                    <h3 className="fw-extrabold text-dark mb-1">What are you planning?</h3>
                    <p className="text-muted small">We'll set up your initial checklist and budget tracker.</p>
                  </div>

                  <div className="row g-2 mb-3">
                    {['Wedding', 'Birthday', 'Corporate Event', 'Party', 'Baptism', 'Anniversary'].map((type) => (
                      <div className="col-4" key={type}>
                        <button
                          type="button"
                          className={`btn btn-sm w-100 py-2 rounded-3 text-truncate ${
                            planningType === type ? 'btn-primary' : 'btn-light border'
                          }`}
                          onClick={() => setPlanningType(type)}
                        >
                          {type}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-6">
                      <label className="form-label small text-muted fw-bold">City</label>
                      <select className="form-select rounded-3" value={city} onChange={(e) => setCity(e.target.value)}>
                        <option value="Sofia">Sofia</option>
                        <option value="Plovdiv">Plovdiv</option>
                        <option value="Varna">Varna</option>
                        <option value="Burgas">Burgas</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small text-muted fw-bold">Target Date</label>
                      <input type="date" className="form-control rounded-3" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-pill w-50 py-2"
                      onClick={() => handleCompleteRegistration(true)}
                    >
                      Skip for Now
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary rounded-pill w-50 py-2 fw-bold"
                      onClick={() => handleCompleteRegistration(false)}
                    >
                      Finish & Go to Dashboard
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
