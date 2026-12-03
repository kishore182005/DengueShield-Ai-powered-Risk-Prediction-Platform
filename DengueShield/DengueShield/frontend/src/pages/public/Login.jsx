import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    api.get('/auth/demo-accounts')
      .then(({ data }) => {
        if (data.success) {
          setDemoAccounts(data);
        }
      })
      .catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    const res = await login(data.email, data.password);
    setSubmitting(false);
    if (res.success && res.user && res.user.role) {
      toast.success('Welcome back!');
      navigate(`/${res.user.role}`, { replace: true });
    } else {
      toast.error(res.message || 'Login failed. Please check credentials.');
    }
  };

  return (
    <div className="container py-5 animate__animated animate__fadeInUp" style={{ maxWidth: 420 }}>
      <h2 className="brand-text fw-bold mb-4 text-center">{t('login')}</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="mb-3">
          <label className="form-label fw-semibold">Email or Unique ID</label>
          <input
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            placeholder="e.g. citizen@example.com or OFF-002"
            {...register('email', { required: 'Email or Unique ID is required' })}
          />
          {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label">{t('password')}</label>
          <input
            type="password"
            className={`form-control ${errors.password ? 'is-invalid' : ''}`}
            {...register('password', { required: 'Password is required' })}
          />
          {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
        </div>
        <div className="d-flex justify-content-between mb-3">
          <Link to="/forgot-password" className="small">{t('forgot_password')}</Link>
        </div>
        <button className="btn btn-brand w-100" disabled={submitting}>
          {submitting ? t('logging_in') : t('login')}
        </button>
      </form>
      <p className="text-center mt-3 small">
        {t('dont_have_account')} <Link to="/register">{t('register_here')}</Link>
      </p>

      <div className="text-center mt-5 position-relative">
        <button 
          type="button" 
          className="btn btn-light border rounded-pill px-4 shadow-sm" 
          onClick={() => setShowDropdown(!showDropdown)}
        >
          <i className="bi bi-lightning-charge-fill text-warning me-2"></i>
          Quick Demo Logins <i className={`bi bi-chevron-${showDropdown ? 'up' : 'down'} ms-2 text-muted`}></i>
        </button>
        
        {showDropdown && (
          <div className="card shadow-lg border-0 animate__animated animate__fadeIn animate__faster position-absolute start-0 w-100" style={{ zIndex: 100, borderRadius: '1rem', overflow: 'hidden', bottom: '100%', marginBottom: '15px' }}>
            <div className="list-group list-group-flush text-start" style={{ maxHeight: '280px', overflowY: 'auto' }}>
              <button type="button" className="list-group-item list-group-item-action p-3" onClick={() => onSubmit({ email: demoAccounts?.admin?.email || 'admin@dengueshield.com', password: demoAccounts?.admin?.password || 'password123' })}>
                <div className="d-flex align-items-center">
                  <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-2 me-3"><i className="bi bi-shield-lock"></i></div>
                  <div>
                    <div className="fw-bold">Admin Dashboard</div>
                    <small className="text-muted">Full system access & analytics ({demoAccounts?.admin?.email || 'admin@dengueshield.com'})</small>
                  </div>
                </div>
              </button>
              <button type="button" className="list-group-item list-group-item-action p-3" onClick={() => onSubmit({ email: demoAccounts?.officer?.email || 'officer1@dengueshield.com', password: demoAccounts?.officer?.password || 'password123' })}>
                <div className="d-flex align-items-center">
                  <div className="bg-success bg-opacity-10 text-success rounded-circle p-2 me-3"><i className="bi bi-person-badge"></i></div>
                  <div>
                    <div className="fw-bold">Health Officer</div>
                    <small className="text-muted">Manage inspections & hotspots ({demoAccounts?.officer?.email || 'officer1@dengueshield.com'})</small>
                  </div>
                </div>
              </button>
              <button type="button" className="list-group-item list-group-item-action p-3" onClick={() => onSubmit({ email: demoAccounts?.citizen?.email || 'citizen1@dengueshield.com', password: demoAccounts?.citizen?.password || 'password123' })}>
                <div className="d-flex align-items-center">
                  <div className="bg-warning bg-opacity-10 text-warning rounded-circle p-2 me-3"><i className="bi bi-person"></i></div>
                  <div>
                    <div className="fw-bold">Citizen Account</div>
                    <small className="text-muted">Report hazards & view alerts ({demoAccounts?.citizen?.email || 'citizen1@dengueshield.com'})</small>
                  </div>
                </div>
              </button>
              <button type="button" className="list-group-item list-group-item-action p-3" onClick={() => onSubmit({ email: demoAccounts?.manager?.email || 'manager@dengueshield.com', password: demoAccounts?.manager?.password || 'password123' })}>
                <div className="d-flex align-items-center">
                  <div className="bg-info bg-opacity-10 text-info rounded-circle p-2 me-3"><i className="bi bi-briefcase"></i></div>
                  <div>
                    <div className="fw-bold">Manager Center</div>
                    <small className="text-muted">Route reports & oversee coverage ({demoAccounts?.manager?.email || 'manager@dengueshield.com'})</small>
                  </div>
                </div>
              </button>
              <button type="button" className="list-group-item list-group-item-action p-3" onClick={() => onSubmit({ email: demoAccounts?.employee?.email || 'employee.chennai.01@dengueshield.com', password: demoAccounts?.employee?.password || 'password123' })}>
                <div className="d-flex align-items-center">
                  <div className="bg-danger bg-opacity-10 text-danger rounded-circle p-2 me-3"><i className="bi bi-tools"></i></div>
                  <div>
                    <div className="fw-bold">Field Employee</div>
                    <small className="text-muted">Receive assignments & resolve issues ({demoAccounts?.employee?.email || 'employee.chennai.01@dengueshield.com'})</small>
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
