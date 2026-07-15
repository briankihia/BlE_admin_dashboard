import React, { useEffect, useState } from 'react';
import type { RiskStudent } from '../utils/mockData';
import { getRiskStudents } from '../services/api';

export const StudentsRisk: React.FC = () => {
  const [students, setStudents] = useState<RiskStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRiskStudents().then((res) => {
      setStudents(res);
      setLoading(false);
    });
  }, []);

  const trendArrow = {
    down: "↓ declining",
    up: "↑ improving",
    flat: "→ steady"
  };

  const trendColor = {
    down: "var(--rust)",
    up: "var(--teal)",
    flat: "var(--ink-faint)"
  };

  if (loading) {
    return <div style={{ padding: '32px', fontFamily: 'monospace' }}>Loading At-Risk Students Registry...</div>;
  }

  return (
    <>
      <div className="section-title">Students at risk</div>
      <div className="section-sub">
        Below JKUAT's 75% minimum attendance threshold, ranked by severity. IDs shown in place of names to limit exposure on this view.
      </div>
      <div className="panel">
        <div className="table-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Attendance</th>
                <th>Sessions missed</th>
                <th>Left-early rate</th>
                <th>Trend (6w)</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={i}>
                  <td>
                    <span className="risk-name">{s.id}</span>
                  </td>
                  <td>{s.course}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="bar" style={{ width: '70px' }}>
                        <div
                          className="bar-fill"
                          style={{
                            width: `${s.pct}%`,
                            backgroundColor: s.pct < 65 ? 'var(--rust)' : 'var(--amber)'
                          }}
                        ></div>
                      </div>
                      {s.pct}%
                    </div>
                  </td>
                  <td>{s.missed}</td>
                  <td>{s.leftEarlyRate}</td>
                  <td style={{ color: trendColor[s.trend] }}>{trendArrow[s.trend]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
