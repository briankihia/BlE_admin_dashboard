import React, { useEffect, useRef, useState } from 'react';
import { Chart } from 'chart.js/auto';
import { getOverviewData, type OverviewData } from '../services/api';
import { genLedgerRow, COURSES, type LedgerRow } from '../utils/mockData';
import { getTerminology } from '../utils/terminology';

interface OverviewProps {
  onDataSnapshot: (snapshot: any) => void;
}

export const Overview: React.FC<OverviewProps> = ({ onDataSnapshot }) => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [selectedCourse, setSelectedCourse] = useState('All courses');
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  
  const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
  const terms = getTerminology(adminUser);
  
  const trendChartRef = useRef<HTMLCanvasElement | null>(null);
  const methodChartRef = useRef<HTMLCanvasElement | null>(null);
  const outcomeChartRef = useRef<HTMLCanvasElement | null>(null);
  
  const trendChartInst = useRef<Chart | null>(null);
  const methodChartInst = useRef<Chart | null>(null);
  const outcomeChartInst = useRef<Chart | null>(null);

  useEffect(() => {
    getOverviewData().then((res) => {
      setData(res);
      setLedger(res.ledgerRows);
      onDataSnapshot(res);
    });
  }, []);

  // Live Ledger Simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLedger((prev) => {
        const next = [genLedgerRow(), ...prev];
        if (next.length > 12) next.pop();
        return next;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Render Charts
  useEffect(() => {
    if (!data) return;

    // Reset defaults for typography matching
    Chart.defaults.font.family = "'IBM Plex Mono', monospace";
    Chart.defaults.font.size = 10.5;
    Chart.defaults.color = "#8C9096";

    // 1. Trend Chart
    if (trendChartRef.current) {
      if (trendChartInst.current) trendChartInst.current.destroy();
      trendChartInst.current = new Chart(trendChartRef.current, {
        type: 'line',
        data: {
          labels: data.trendWeeks,
          datasets: [{
            data: data.trendData,
            borderColor: '#E3A008',
            backgroundColor: 'rgba(227,160,8,0.08)',
            borderWidth: 2,
            tension: 0.35,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { min: 70, max: 100, grid: { color: '#1C1F24' }, ticks: { callback: v => v + '%' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // 2. Method Chart
    if (methodChartRef.current) {
      if (methodChartInst.current) methodChartInst.current.destroy();
      methodChartInst.current = new Chart(methodChartRef.current, {
        type: 'doughnut',
        data: {
          labels: ['Face ID', 'WebAuthn'],
          datasets: [{
            data: [data.methodSplit.face, data.methodSplit.webauthn],
            backgroundColor: ['#E3A008', '#1FA98E'],
            borderColor: '#131519',
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 8, padding: 16 } } }
        }
      });
    }

    // 3. Outcome Chart
    if (outcomeChartRef.current) {
      if (outcomeChartInst.current) outcomeChartInst.current.destroy();
      outcomeChartInst.current = new Chart(outcomeChartRef.current, {
        type: 'bar',
        data: {
          labels: ['Verified', 'Left Early', 'Device\nmismatch', 'Geofence', 'Stale\ntoken'],
          datasets: [{
            data: [
              data.outcomeData.verified,
              data.outcomeData.leftEarly,
              data.outcomeData.deviceMismatch,
              data.outcomeData.geofence,
              data.outcomeData.staleToken
            ],
            backgroundColor: ['#1FA98E', '#E3A008', '#D6472B', '#D6472B', '#D6472B'],
            borderRadius: 2,
            barThickness: 24
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: 'y',
          plugins: { legend: { display: false } },
          scales: {
            x: { type: 'logarithmic', grid: { color: '#1C1F24' } },
            y: { grid: { display: false } }
          }
        }
      });
    }

    return () => {
      if (trendChartInst.current) trendChartInst.current.destroy();
      if (methodChartInst.current) methodChartInst.current.destroy();
      if (outcomeChartInst.current) outcomeChartInst.current.destroy();
    };
  }, [data]);

  if (!data) {
    return <div style={{ padding: '32px', fontFamily: 'monospace' }}>Loading Overview Console...</div>;
  }

  return (
    <>
      {/* KPI Grid */}
      <div className="kpi-grid">
        {data.kpis.map((k, i) => (
          <div className="kpi" key={i}>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{k.value}<span className="unit">{k.unit}</span></div>
            <div className={`kpi-delta ${k.trend}`}>{k.delta}</div>
          </div>
        ))}
      </div>

      {/* Grid 2 (Charts) */}
      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">
              {terms.overviewTitle}<span className="n">/ 12-week trend</span>
            </div>
            <div className="panel-actions">
              <select 
                id="courseFilter" 
                value={selectedCourse} 
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                <option>All {terms.sessionPlural.toLowerCase()}</option>
                {COURSES.map((c, i) => (
                  <option key={i}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="chart-wrap">
            <canvas ref={trendChartRef} id="trendChart"></canvas>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">
              {terms.methodTitle}<span className="n">/ 30d</span>
            </div>
          </div>
          <div className="chart-wrap">
            <canvas ref={methodChartRef} id="methodChart"></canvas>
          </div>
        </div>
      </div>

      {/* Grid 2 (Ledger & Outcomes) */}
      <div className="grid-2">
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">
              {terms.ledgerTitle}<span className="n">/ streaming</span>
            </div>
          </div>
          <div className="table-wrap">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>{terms.attendee}</th>
                  <th>{terms.course}</th>
                  <th>Method</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((r, i) => (
                  <tr key={i}>
                    <td>{r.time}</td>
                    <td>{r.student}</td>
                    <td>{r.course}</td>
                    <td>
                      <span className="method-icon">{r.method.icon}</span>
                      {r.method.name}
                    </td>
                    <td>
                      <span className={`badge ${r.outcome.cls}`}>{r.outcome.label}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">
              {terms.outcomeTitle}<span className="n">/ 30d</span>
            </div>
          </div>
          <div className="chart-wrap sm">
            <canvas ref={outcomeChartRef} id="outcomeChart"></canvas>
          </div>
        </div>
      </div>
    </>
  );
};
