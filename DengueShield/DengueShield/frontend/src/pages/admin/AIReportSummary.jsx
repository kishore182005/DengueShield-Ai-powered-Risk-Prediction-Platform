import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from '../../api/axios';

const AIReportSummary = () => {
  const [wardData, setWardData] = useState({
    name: 'Ward 15 - Central',
    total_complaints: 45,
    unresolved_complaints: 12,
    breeding_spots_found: 8,
    risk_level: 'High'
  });
  
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const { t } = useTranslation();

  const generateSummary = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/ai/report-summary', { ward_data: wardData });
      if (res.data.success) {
        setSummary(res.data.summary);
      }
    } catch (err) {
      setSummary("Error generating summary. Please check AI service connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 brand-text"><i className="bi bi-file-earmark-text me-2"></i>{t('ai_report_generator')}</h2>
      
      <div className="row">
        <div className="col-md-5">
          <div className="card shadow-sm border-0 rounded-4 p-4">
            <h5 className="mb-4">{t('select_ward_data')}</h5>
            <div className="mb-3">
              <label className="form-label small text-muted">{t('ward_name_label')}</label>
              <input type="text" className="form-control" value={wardData.name} onChange={e => setWardData({...wardData, name: e.target.value})} />
            </div>
            <div className="mb-3">
              <label className="form-label small text-muted">{t('total_complaints_label')}</label>
              <input type="number" className="form-control" value={wardData.total_complaints} onChange={e => setWardData({...wardData, total_complaints: parseInt(e.target.value)})} />
            </div>
            <div className="mb-3">
              <label className="form-label small text-muted">{t('breeding_spots_found')}</label>
              <input type="number" className="form-control" value={wardData.breeding_spots_found} onChange={e => setWardData({...wardData, breeding_spots_found: parseInt(e.target.value)})} />
            </div>
            <div className="mb-4">
              <label className="form-label small text-muted">{t('current_risk_level')}</label>
              <select className="form-select" value={wardData.risk_level} onChange={e => setWardData({...wardData, risk_level: e.target.value})}>
                <option value="Low">{t('low_risk')}</option>
                <option value="Medium">{t('medium_risk')}</option>
                <option value="High">{t('high_risk')}</option>
              </select>
            </div>
            
            <button className="btn btn-brand w-100 py-2 rounded-pill" onClick={generateSummary} disabled={loading}>
              {loading ? (
                <><span className="spinner-border spinner-border-sm me-2"></span> {t('generating')}</>
              ) : (
                <><i className="bi bi-magic me-2"></i> {t('generate_ai_summary')}</>
              )}
            </button>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm border-0 rounded-4 p-4 h-100" style={{ backgroundColor: '#fdfdfd' }}>
            <h5 className="mb-4">{t('generated_report')}</h5>
            
            {summary ? (
              <div className="animate__animated animate__fadeIn">
                <div className="border-start border-4 border-brand ps-3 py-2 bg-light rounded-end">
                  <p className="mb-0 fs-5" style={{ lineHeight: '1.8' }}>
                    <i className="bi bi-quote fs-3 text-muted me-2"></i>
                    {summary}
                  </p>
                </div>
                
                <div className="mt-5 d-flex gap-2">
                  <button className="btn btn-outline-secondary rounded-pill px-4">
                    <i className="bi bi-printer me-2"></i>{t('print')}
                  </button>
                  <button className="btn btn-outline-primary rounded-pill px-4">
                    <i className="bi bi-send me-2"></i>{t('send_to_officers')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted py-5 my-auto">
                <i className="bi bi-file-text opacity-50 mb-3" style={{ fontSize: '3rem' }}></i>
                <p>{t('configure_data_generate')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIReportSummary;
