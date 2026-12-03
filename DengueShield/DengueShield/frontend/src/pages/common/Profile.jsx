import React, { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { register, handleSubmit, reset } = useForm();
  const [userProfile, setUserProfile] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const { t } = useTranslation();
  const { user, login } = useAuth(); // We might need to update AuthContext user if we change name
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => {
        setUserProfile(data.user);
        reset(data.user);
        // Load avatar from localStorage if available (simulation for missing backend column)
        const savedAvatar = localStorage.getItem(`avatar_${data.user.id}`);
        if (savedAvatar) setAvatar(savedAvatar);
      })
      .catch(() => {});

    api.get('/wards/districts')
      .then(({ data }) => setDistricts(data.districts || []))
      .catch(() => {});
    api.get('/wards')
      .then(({ data }) => setWards(data.wards || []))
      .catch(() => {});
  }, [reset]);

  const onSubmit = async (data) => {
    try {
      await api.put(`/users/${userProfile.id}`, data);
      toast.success(t('profile_update_success'));
      // Update local state to reflect changes instantly
      setUserProfile(prev => ({ ...prev, ...data }));
    } catch (err) {
      toast.error(err.response?.data?.message || t('update_failed'));
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
        localStorage.setItem(`avatar_${userProfile.id}`, reader.result);
        toast.success(t('avatar_updated') || 'Profile picture updated successfully!');
        window.dispatchEvent(new Event('avatar-updated'));
      };
      reader.readAsDataURL(file);
    }
  };

  if (!userProfile) return <Loader />;

  return (
    <div className="container py-4 animate__animated animate__fadeIn" style={{ maxWidth: '1000px' }}>
      <h3 className="fw-bold mb-4">
        <i className="bi bi-person-badge-fill me-2 text-primary"></i>
        {t('my_profile')}
      </h3>

      <div className="row g-4">
        {/* Left Column: Avatar & Quick Info */}
        <div className="col-12 col-md-4 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
            <div className="card-body p-4 text-center d-flex flex-column align-items-center justify-content-center">
              <div className="position-relative mb-3 mx-auto" style={{ width: '120px', height: '120px' }}>
                <div 
                  className="rounded-circle bg-light d-flex align-items-center justify-content-center border shadow-sm w-100 h-100"
                  style={{ overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {avatar ? (
                    <img src={avatar} alt="Profile" className="w-100 h-100 object-fit-cover" />
                  ) : (
                    <i className="bi bi-person-fill text-secondary" style={{ fontSize: '4rem' }}></i>
                  )}
                </div>
                <button 
                  className="btn btn-sm btn-primary rounded-circle position-absolute bottom-0 end-0 shadow d-flex align-items-center justify-content-center"
                  style={{ width: '36px', height: '36px' }}
                  onClick={() => fileInputRef.current?.click()}
                  title="Change Picture"
                >
                  <i className="bi bi-camera-fill"></i>
                </button>
                {avatar && (
                  <button 
                    className="btn btn-sm btn-danger rounded-circle position-absolute bottom-0 start-0 shadow d-flex align-items-center justify-content-center"
                    style={{ width: '36px', height: '36px' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setAvatar(null);
                      localStorage.removeItem(`avatar_${userProfile.id}`);
                      window.dispatchEvent(new Event('avatar-updated'));
                      toast.info('Profile picture removed');
                    }}
                    title="Remove Picture"
                  >
                    <i className="bi bi-trash3-fill"></i>
                  </button>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="d-none" 
                  accept="image/*" 
                  onChange={handleAvatarChange} 
                />
              </div>
              <h5 className="fw-bold mb-1">{userProfile.name}</h5>
              {userProfile.role !== 'citizen' && (
                <div className="text-primary small fw-bold mb-2">
                  ID: {userProfile.role === 'manager' ? 'MGR-' : userProfile.role === 'officer' ? 'OFF-' : userProfile.role === 'employee' ? 'EMP-' : 'ADM-'}{String(userProfile.id).padStart(3, '0')}
                </div>
              )}
              <p className="text-muted small text-capitalize mb-3 px-3 py-1 bg-light rounded-pill d-inline-block">
                {userProfile.role}
              </p>
              <div className="w-100 text-start mt-3">
                <div className="d-flex align-items-center mb-2 text-muted small">
                  <i className="bi bi-envelope me-2"></i>
                  <span className="text-truncate">{userProfile.email}</span>
                </div>
                {userProfile.phone && (
                  <div className="d-flex align-items-center mb-2 text-muted small">
                    <i className="bi bi-telephone me-2"></i>
                    <span>{userProfile.phone}</span>
                  </div>
                )}
                {userProfile.role === 'officer' && (
                  <div className="d-flex align-items-center mb-2 text-muted small">
                    <i className="bi bi-geo-alt-fill me-2 text-primary"></i>
                    <span>{districts.find(d => String(d.id) === String(userProfile.district_id))?.name || 'Unassigned District'}</span>
                  </div>
                )}
                {userProfile.ward_name && (
                  <div className="d-flex align-items-center text-muted small">
                    <i className="bi bi-geo-alt me-2"></i>
                    <span>{userProfile.ward_name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Profile Form */}
        <div className="col-12 col-md-8 col-lg-9">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white border-bottom p-4">
              <h5 className="mb-0 fw-bold">{t('edit_profile') || 'Edit Profile'}</h5>
              <p className="text-muted small mb-0 mt-1">{t('update_personal_info') || 'Update your personal information below.'}</p>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">{t('name_label')}</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-person text-muted"></i></span>
                      <input className="form-control border-start-0 ps-0" placeholder="John Doe" {...register('name', { required: true })} />
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">{t('email_label')}</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-muted"></i></span>
                      <input className="form-control border-start-0 ps-0" type="email" placeholder="john@example.com" {...register('email', { required: true })} />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-medium text-dark">{t('phone_label')}</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-telephone text-muted"></i></span>
                      <input className="form-control border-start-0 ps-0" placeholder="+1 234 567 890" {...register('phone')} />
                    </div>
                  </div>

                  {/* Address or District assignments */}
                  {userProfile.role === 'officer' ? (
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-medium text-dark">Assigned District</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0"><i className="bi bi-geo-alt text-muted"></i></span>
                        <input 
                          className="form-control border-start-0 ps-0 bg-light" 
                          style={{ cursor: 'not-allowed' }}
                          value={districts.find(d => String(d.id) === String(userProfile.district_id))?.name || 'Unassigned'} 
                          disabled 
                          readOnly
                        />
                      </div>
                    </div>
                  ) : userProfile.role === 'employee' ? (
                    <>
                      <div className="col-md-6">
                        <label className="form-label fw-medium text-dark">Assigned District</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0"><i className="bi bi-geo-alt text-muted"></i></span>
                          <input 
                            className="form-control border-start-0 ps-0 bg-light" 
                            style={{ cursor: 'not-allowed' }}
                            value={(() => {
                              const w = wards.find(ward => ward.id === userProfile.ward_id);
                              const d = w ? districts.find(dist => dist.id === w.district_id) : null;
                              return d ? d.name : 'Unassigned';
                            })()} 
                            disabled 
                            readOnly
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-medium text-dark">Assigned Ward / Taluk</label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0"><i className="bi bi-house text-muted"></i></span>
                          <input 
                            className="form-control border-start-0 ps-0 bg-light" 
                            style={{ cursor: 'not-allowed' }}
                            value={wards.find(w => w.id === userProfile.ward_id)?.name || 'Unassigned'} 
                            disabled 
                            readOnly
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="col-md-12">
                      <label className="form-label fw-medium text-dark">{t('address_label')}</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0"><i className="bi bi-house text-muted"></i></span>
                        <input className="form-control border-start-0 ps-0" placeholder="123 Main St, City" {...register('address')} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-top d-flex justify-content-end">
                  <button type="submit" className="btn btn-brand px-4 py-2 fw-medium rounded-pill shadow-sm">
                    <i className="bi bi-check2-circle me-2"></i>{t('save_changes')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
