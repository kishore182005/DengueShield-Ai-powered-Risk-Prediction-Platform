import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from '../../api/axios';

const RouteOptimizer = () => {
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState(null);
  const { t } = useTranslation();
  
  const generateRoute = async () => {
    setLoading(true);
    try {
      // Mock data for officer routing
      const payload = {
        start_location: { lat: 11.0168, lng: 76.9558 },
        waypoints: [
          { id: 'CMP-101', lat: 11.0250, lng: 76.9600, priority: 'High', desc: 'Stagnant Water at School' },
          { id: 'CMP-102', lat: 11.0100, lng: 76.9400, priority: 'Low', desc: 'Garbage dump' },
          { id: 'CMP-103', lat: 11.0300, lng: 76.9700, priority: 'Medium', desc: 'Residential Area complaint' },
          { id: 'CMP-104', lat: 11.0150, lng: 76.9800, priority: 'High', desc: 'Fever Cluster reported' }
        ]
      };

      const res = await axios.post('/ai/optimize-route', payload);
      
      if (res.data.success) {
        setRoute(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="brand-text m-0"><i className="bi bi-signpost-split me-2"></i>{t('ai_route_optimizer')}</h2>
          <p className="text-muted mt-1 mb-0">{t('generate_shortest_path')}</p>
        </div>
        <button className="btn btn-brand rounded-pill px-4" onClick={generateRoute} disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-magic me-2"></i>}
          {t('optimize_route')}
        </button>
      </div>

      {route ? (
        <div className="row g-4 animate__animated animate__fadeIn">
          <div className="col-lg-4">
            <div className="card shadow-sm border-0 rounded-4 bg-brand text-white" style={{ backgroundColor: 'var(--brand-primary)' }}>
              <div className="card-body p-4">
                <h5 className="opacity-75">{t('total_estimated_distance')}</h5>
                <h1 className="display-4 fw-bold">{route.total_distance_km} <span className="fs-4">{t('km')}</span></h1>
                <p className="mb-0 mt-3"><i className="bi bi-info-circle me-2"></i>{t('ai_prioritizes_high_risk')}</p>
              </div>
            </div>
            
            <div className="mt-4">
              <button className="btn btn-outline-primary w-100 rounded-pill mb-2"><i className="bi bi-google me-2"></i>{t('open_in_maps')}</button>
              <button className="btn btn-outline-secondary w-100 rounded-pill"><i className="bi bi-download me-2"></i>{t('download_itinerary')}</button>
            </div>
          </div>
          
          <div className="col-lg-8">
            <div className="card shadow-sm border-0 rounded-4">
              <div className="card-header bg-white border-bottom p-3">
                <h5 className="mb-0 fw-bold">{t('optimized_sequence')}</h5>
              </div>
              <div className="card-body p-0">
                <ul className="list-group list-group-flush">
                  <li className="list-group-item p-4 bg-light">
                    <div className="d-flex align-items-center">
                      <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                        <i className="bi bi-geo-alt-fill"></i>
                      </div>
                      <div>
                        <h6 className="mb-0 fw-bold">{t('current_location_start')}</h6>
                      </div>
                    </div>
                  </li>
                  
                  {route.optimized_route.map((wp, idx) => (
                    <li key={idx} className="list-group-item p-4">
                      <div className="d-flex align-items-center">
                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3 fs-5 fw-bold" style={{width: '40px', height: '40px'}}>
                          {idx + 1}
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between">
                            <h6 className="mb-1 fw-bold">{wp.id} - {wp.desc}</h6>
                            <span className={`badge ${wp.priority === 'High' ? 'bg-danger' : (wp.priority === 'Medium' ? 'bg-warning text-dark' : 'bg-success')}`}>
                              {wp.priority}
                            </span>
                          </div>
                          <small className="text-muted"><i className="bi bi-geo me-1"></i>{wp.lat.toFixed(4)}, {wp.lng.toFixed(4)}</small>
                        </div>
                        <div className="ms-3">
                          <button className="btn btn-sm btn-outline-primary rounded-circle"><i className="bi bi-check-lg"></i></button>
                        </div>
                      </div>
                    </li>
                  ))}
                  
                  <li className="list-group-item p-4 bg-light text-center">
                    <span className="text-muted"><i className="bi bi-flag-fill me-2"></i>{t('end_of_route')}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card shadow-sm border-0 rounded-4 py-5 mt-4">
          <div className="text-center text-muted">
            <i className="bi bi-signpost-2 fs-1 mb-3"></i>
            <h4>{t('no_route_generated')}</h4>
            <p>{t('click_optimize_route')}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RouteOptimizer;
