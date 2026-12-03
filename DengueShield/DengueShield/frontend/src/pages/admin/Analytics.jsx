import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';
import Loader from '../../components/Loader';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    let active = true;

    const loadStats = async () => {
      try {
        const { data } = await api.get('/dashboard/admin');
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load analytics data.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStats();
    return () => { active = false; };
  }, []);

  if (loading) return <Loader />;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!stats) return null;

  const wardWise = stats.wardWise || stats.ward_wise || [];
  const officerPerf = stats.officerPerf || stats.officer_perf || [];

  const generatePDF = () => {
    try {
      if (!stats) {
        toast.warn('No statistics available to export.');
        return;
      }
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(14, 124, 102); // Brand primary
      doc.text('DengueShield Analytics Report', 14, 22);
      
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
      
      // Officer Performance Table
      doc.setFontSize(14);
      doc.setTextColor(40);
      doc.text(t('officer_performance') || 'Officer Performance', 14, 45);
      
      const tableData = officerPerf.length > 0
        ? officerPerf.map(o => [o.officer || o.name || 'Officer', o.assigned ?? 0, o.resolved ?? 0])
        : [['No officer data', 0, 0]];

      autoTable(doc, {
        startY: 50,
        head: [[t('officer_name_col') || 'Officer Name', t('assigned_complaints_col') || 'Assigned Complaints', t('resolved_complaints_col') || 'Resolved Complaints']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [14, 124, 102] }
      });
      
      // Ward Distribution
      const finalY = doc.lastAutoTable?.finalY || 50;
      doc.text(t('ward_wise_case_distribution') || 'Ward-wise Case Distribution', 14, finalY + 15);
      
      const wardData = wardWise.length > 0
        ? wardWise.map(w => [w.ward || w.name || 'Ward', w.cases ?? w.count ?? 0])
        : [['No ward data', 0]];

      autoTable(doc, {
        startY: finalY + 20,
        head: [[t('ward_location_col') || 'Ward Location', t('total_cases_reported_col') || 'Total Cases Reported']],
        body: wardData,
        theme: 'grid',
        headStyles: { fillColor: [14, 124, 102] }
      });

      doc.save('DengueShield_Report.pdf');
      toast.success('Report downloaded successfully!');
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to export PDF: ' + (err.message || 'Unknown error'));
    }
  };

  return (
    <div className="container-fluid px-0">
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h2 className="fw-bolder mb-1">{t('analytics_reports')}</h2>
          <p className="text-muted mb-0">{t('system_wide_stats')}</p>
        </div>
        <button className="btn btn-primary" onClick={generatePDF}>
          <i className="bi bi-file-earmark-pdf me-2"></i> {t('export_to_pdf')}
        </button>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card stat-card p-4 shadow-sm border-0 rounded-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">{t('ward_wise_case_distribution')}</h6>
              <span className="badge bg-light text-dark border">Bar Chart</span>
            </div>
            <div style={{ height: '280px', position: 'relative' }}>
              <Bar 
                data={{
                  labels: wardWise.map((w) => w.ward),
                  datasets: [{ 
                    label: 'Cases', 
                    data: wardWise.map((w) => w.cases), 
                    backgroundColor: '#0e7c66',
                    borderRadius: 6,
                    maxBarThickness: 45
                  }]
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: true,
                      position: 'top',
                      labels: {
                        boxWidth: 12,
                        font: { size: 12 }
                      }
                    },
                    tooltip: {
                      padding: 10,
                      cornerRadius: 8
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        stepSize: 2,
                        precision: 0
                      },
                      grid: {
                        color: 'rgba(0,0,0,0.05)'
                      }
                    },
                    x: {
                      grid: {
                        display: false
                      }
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card stat-card p-4 shadow-sm border-0 rounded-4 h-100">
            <h6 className="fw-bold mb-3">{t('officer_performance')}</h6>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>{t('officer_name_col')}</th>
                    <th className="text-center">{t('assigned_complaints_col')}</th>
                    <th className="text-center">{t('resolved_complaints_col')}</th>
                  </tr>
                </thead>
                <tbody>
                  {officerPerf.map((o, idx) => (
                    <tr key={idx}>
                      <td className="fw-medium">{o.officer}</td>
                      <td className="text-center">
                        <span className="badge bg-secondary-subtle text-secondary px-2.5 py-1.5 rounded-pill">
                          {o.assigned}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="badge bg-success-subtle text-success px-2.5 py-1.5 rounded-pill">
                          {o.resolved}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
