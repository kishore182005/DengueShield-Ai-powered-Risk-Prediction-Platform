import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function ManageOfficers() {
  const [officers, setOfficers] = useState(null);
  const [wards, setWards] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { t } = useTranslation();

  const load = () => api.get('/users?role=officer').then(({ data }) => setOfficers(data.users)).catch(() => {});

  useEffect(() => {
    load();
    api.get('/wards').then(({ data }) => setWards(data.wards)).catch(() => {});
  }, []);

  const onCreate = async (data) => {
    try {
      await api.post('/users/officer', data);
      toast.success(t('officer_created'));
      setShowModal(false);
      reset();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('creation_failed'));
    }
  };

  const handleDelete = async () => {
    await api.delete(`/users/${confirmId}`);
    toast.success(t('officer_deleted'));
    setConfirmId(null);
    load();
  };

  if (!officers) return <Loader />;

  return (
    <div className="container-fluid px-0 animate__animated animate__fadeIn">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">{t('manage_officers')}</h3>
        <button className="btn btn-brand rounded-pill px-4" onClick={() => setShowModal(true)}>+ {t('add_officer')}</button>
      </div>
      <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4">
        <div className="table-responsive">
          <table className="premium-table">
            <thead><tr><th>{t('name')}</th><th>{t('email')}</th><th>{t('phone')}</th><th>{t('ward')}</th><th></th></tr></thead>
          <tbody>
            {officers.map((o) => (
              <tr key={o.id}>
                <td>
                  <div className="d-flex align-items-center">
                    <div className="bg-info bg-opacity-10 text-info rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px', fontWeight: 'bold' }}>
                      {o.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="fw-bold">{o.name}</div>
                    </div>
                  </div>
                </td>
                <td>{o.email}</td><td>{o.phone || '-'}</td>
                <td><span className="badge bg-light text-dark border">{wards.find((w) => w.id === o.ward_id)?.name || '-'}</span></td>
                <td><button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmId(o.id)}>{t('delete')}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

      <Modal show={showModal} title={t('add_officer')} onClose={() => setShowModal(false)}>
        <form onSubmit={handleSubmit(onCreate)}>
          <div className="mb-2"><input className="form-control" placeholder={t('name')} {...register('name', { required: true })} /></div>
          <div className="mb-2"><input className="form-control" placeholder={t('email')} {...register('email', { required: true })} /></div>
          <div className="mb-2"><input className="form-control" placeholder={t('phone')} {...register('phone')} /></div>
          <div className="mb-2">
            <select className="form-select" {...register('ward_id')}>
              <option value="">{t('select_ward')}</option>
              {wards.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div className="mb-2"><input type="password" className="form-control" placeholder={t('password')} {...register('password', { required: true, minLength: 6 })} /></div>
          {errors.password && <small className="text-danger">{t('password_error')}</small>}
          <button className="btn btn-brand w-100 mt-2">{t('create_officer')}</button>
        </form>
      </Modal>
      <ConfirmDialog show={!!confirmId} message="Delete this officer account?" onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
    </div>
  );
}
