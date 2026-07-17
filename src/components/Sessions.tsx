import React, { useEffect, useState } from 'react';
import type { SessionData } from '../utils/mockData';
import { getSessions } from '../services/api';
import { getTerminology } from '../utils/terminology';

export const Sessions: React.FC = () => {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);

  const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
  const terms = getTerminology(adminUser);

  useEffect(() => {
    getSessions().then((res) => {
      setSessions(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div style={{ padding: '32px', fontFamily: 'monospace' }}>Loading Lecture Sessions...</div>;
  }

  return (
    <>
      <div className="section-title">{terms.sessionPlural}</div>
      <div className="section-sub">
        Every {terms.session.toLowerCase()} instance with BLE beacon lifecycle, verification counts, and presence continuity.
      </div>
      <div className="panel">
        <div className="table-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th>{terms.session}</th>
                <th>{terms.course}</th>
                <th>{terms.facilitator}</th>
                <th>{terms.location}</th>
                <th>{terms.roster}</th>
                <th>Verified</th>
                <th>Left early</th>
                <th>Avg. verify time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s, i) => {
                const verifiedPercentage = Math.round((s.verified / s.enrolled) * 100);
                const statusCls = s.status === 'Completed' ? 'verified' : (s.status === 'In progress' ? 'left' : 'rejected');
                return (
                  <tr key={i}>
                    <td>{s.id}</td>
                    <td>{s.course}</td>
                    <td>{s.lecturer}</td>
                    <td>{s.hall}</td>
                    <td>{s.enrolled}</td>
                    <td>
                      {s.verified} <span style={{ color: 'var(--ink-faint)' }}>({verifiedPercentage}%)</span>
                    </td>
                    <td>{s.leftEarly}</td>
                    <td>{s.avgVerify}</td>
                    <td>
                      <span className={`badge ${statusCls}`}>{s.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="subtle-table-note">
          Showing today's {sessions.length} {terms.sessionPlural.toLowerCase()}. BLE tokens rotate every 60s per {terms.session.toLowerCase()}; stale-token rejections are logged under Security &amp; Integrity.
        </div>
      </div>
    </>
  );
};
