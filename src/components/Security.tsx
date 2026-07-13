import React, { useEffect, useState } from 'react';
import { getSecurityData, type SecurityData } from '../services/api';

export const Security: React.FC = () => {
  const [secData, setSecData] = useState<SecurityData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSecurityData().then((res) => {
      setSecData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !secData) {
    return <div style={{ padding: '32px', fontFamily: 'monospace' }}>Loading Security Registry...</div>;
  }

  return (
    <>
      <div className="section-title">Security &amp; integrity</div>
      <div className="section-sub">
        Everything the verification pipeline rejected or flagged, and why.
      </div>
      <div className="grid-3">
        <div className="panel">
          <div className="kpi-label">Device binding violations</div>
          <div className="kpi-value" style={{ color: 'var(--rust)' }}>
            {secData.kpis.deviceBinding}
          </div>
          <div className="kpi-delta down">↑ 4 vs last 30d</div>
        </div>
        <div className="panel">
          <div className="kpi-label">Geofence rejections</div>
          <div className="kpi-value" style={{ color: 'var(--amber)' }}>
            {secData.kpis.geofence}
          </div>
          <div className="kpi-delta flat">— unchanged</div>
        </div>
        <div className="panel">
          <div className="kpi-label">Stale / replayed BLE tokens</div>
          <div className="kpi-value" style={{ color: 'var(--amber)' }}>
            {secData.kpis.staleTokens}
          </div>
          <div className="kpi-delta up">↓ 11 vs last 30d</div>
        </div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">
            Flagged incidents<span className="n">/ most recent first</span>
          </div>
        </div>
        <div id="alertsList">
          {secData.alerts.map((a, i) => (
            <div className="alert-row" key={i}>
              <div className={`alert-sev ${a.sev}`}></div>
              <div>
                <div className="alert-text">{a.text}</div>
                <div className="alert-meta">{a.meta}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
