import React, { useEffect, useState } from 'react';
import { getUsers, createUser, resetDevice, type StudentUser, type LecturerUser } from '../services/api';

export const Users: React.FC = () => {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [lecturers, setLecturers] = useState<LecturerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'students' | 'lecturers' | 'add'>('students');

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'LECTURER'>('STUDENT');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      setStudents(data.students || []);
      setLecturers(data.lecturers || []);
    } catch (err) {
      console.error("Failed to load user registry:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    try {
      const cleanUser = username.trim();
      const cleanEmail = email.trim();
      const cleanFirst = firstName.trim();
      const cleanLast = lastName.trim();

      if (!cleanUser || !cleanEmail || !cleanFirst || !cleanLast || !password) {
        throw new Error("All fields are required.");
      }

      await createUser({
        username: cleanUser,
        email: cleanEmail,
        first_name: cleanFirst,
        last_name: cleanLast,
        role,
        password
      });

      setFormSuccess(`Successfully provisioned account for ${cleanFirst} ${cleanLast} (${role})`);
      setUsername('');
      setEmail('');
      setFirstName('');
      setLastName('');
      setPassword('');
      
      // Reload lists
      loadUsers();
    } catch (err: any) {
      setFormError(err.message || "Failed to provision new account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetDevice = async (username: string) => {
    if (!window.confirm(`Are you sure you want to reset device bindings for student ${username}? They will be prompted to bind a new device on their next check-in.`)) {
      return;
    }
    try {
      await resetDevice(username);
      alert(`Successfully reset device bindings for ${username}.`);
      loadUsers();
    } catch (err: any) {
      alert(err.message || "Failed to reset device bindings.");
    }
  };

  if (loading) {
    return <div style={{ padding: '32px', fontFamily: 'monospace' }}>Loading User Registry...</div>;
  }

  return (
    <>
      <div className="section-title">User Registry</div>
      <div className="section-sub">
        Manage active institutional members. Register new students and lecturers, inspect device binding states, and trigger security resets.
      </div>

      {/* Tabs */}
      <div className="chips-row" style={{ marginBottom: '20px' }}>
        <div 
          className={`ex-chip ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
          style={{
            background: activeTab === 'students' ? 'var(--amber)' : 'var(--panel)',
            color: activeTab === 'students' ? '#1A1200' : 'var(--ink-dim)',
            borderColor: activeTab === 'students' ? 'var(--amber)' : 'var(--line)',
            fontWeight: activeTab === 'students' ? 600 : 400
          }}
        >
          🎓 Students Registry ({students.length})
        </div>
        <div 
          className={`ex-chip ${activeTab === 'lecturers' ? 'active' : ''}`}
          onClick={() => setActiveTab('lecturers')}
          style={{
            background: activeTab === 'lecturers' ? 'var(--amber)' : 'var(--panel)',
            color: activeTab === 'lecturers' ? '#1A1200' : 'var(--ink-dim)',
            borderColor: activeTab === 'lecturers' ? 'var(--amber)' : 'var(--line)',
            fontWeight: activeTab === 'lecturers' ? 600 : 400
          }}
        >
          🧑‍🏫 Lecturers Registry ({lecturers.length})
        </div>
        <div 
          className={`ex-chip ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
          style={{
            background: activeTab === 'add' ? 'var(--amber)' : 'var(--panel)',
            color: activeTab === 'add' ? '#1A1200' : 'var(--ink-dim)',
            borderColor: activeTab === 'add' ? 'var(--amber)' : 'var(--line)',
            fontWeight: activeTab === 'add' ? 600 : 400
          }}
        >
          ➕ Provision New User
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'students' && (
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Registered Students</div>
          </div>
          <div className="table-wrap">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Attendance Rate</th>
                  <th>Bound Device ID</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--amber)' }}>{s.username}</td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>{s.email}</td>
                    <td>
                      <span className={`badge ${s.attendance_rate >= 75 ? 'verified' : 'rejected'}`}>
                        {s.attendance_rate}%
                      </span>
                    </td>
                    <td style={{ fontSize: '11px', color: s.primary_device_id === 'Not Bound' ? 'var(--ink-faint)' : 'var(--ink-dim)' }}>
                      {s.primary_device_id}
                    </td>
                    <td>
                      {s.primary_device_id !== 'Not Bound' && (
                        <button 
                          onClick={() => handleResetDevice(s.username)}
                          style={{
                            background: 'var(--rust-dim)',
                            color: 'var(--rust)',
                            border: '1px solid var(--rust)',
                            fontSize: '10.5px',
                            fontFamily: 'var(--mono)',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Reset Device
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '24px' }}>
                      No students registered in this tenant roster.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'lecturers' && (
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Registered Lecturers</div>
          </div>
          <div className="table-wrap">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Total Active Sessions</th>
                </tr>
              </thead>
              <tbody>
                {lecturers.map((l) => (
                  <tr key={l.id}>
                    <td style={{ color: 'var(--amber)' }}>{l.username}</td>
                    <td>{l.first_name} {l.last_name}</td>
                    <td>{l.email}</td>
                    <td>{l.sessions_count} sessions</td>
                  </tr>
                ))}
                {lecturers.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '24px' }}>
                      No lecturers registered in this tenant roster.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'add' && (
        <div className="panel" style={{ maxWidth: '600px' }}>
          <div className="panel-head">
            <div className="panel-title">Provision New Institutional Account</div>
          </div>
          
          <form onSubmit={handleCreateUser}>
            {formError && (
              <div className="login-error" style={{ marginBottom: '14px' }}>
                <span style={{ marginRight: '6px' }}>✕</span> {formError}
              </div>
            )}
            {formSuccess && (
              <div style={{
                color: 'var(--teal)',
                background: 'var(--teal-dim)',
                border: '1px solid var(--teal)',
                fontFamily: 'var(--mono)',
                fontSize: '11px',
                padding: '10px 12px',
                borderRadius: 'var(--radius)',
                marginBottom: '14px'
              }}>
                <span style={{ marginRight: '6px' }}>✓</span> {formSuccess}
              </div>
            )}

            <div className="login-group">
              <label className="login-label">Role Definition</label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value as 'STUDENT' | 'LECTURER')}
                style={{
                  width: '100%',
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                  color: 'var(--ink)',
                  fontFamily: 'var(--mono)',
                  fontSize: '13px',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius)',
                  outline: 'none'
                }}
                disabled={submitting}
              >
                <option value="STUDENT">Student (Attendance Check-in Client)</option>
                <option value="LECTURER">Lecturer (Lecture Session host)</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '14px' }}>
              <div className="login-group" style={{ flex: 1 }}>
                <label className="login-label">First Name</label>
                <input
                  type="text"
                  className="login-field"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. John"
                  required
                  disabled={submitting}
                />
              </div>
              <div className="login-group" style={{ flex: 1 }}>
                <label className="login-label">Last Name</label>
                <input
                  type="text"
                  className="login-field"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Doe"
                  required
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="login-group">
              <label className="login-label">Email Address</label>
              <input
                type="email"
                className="login-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. student@college.edu"
                required
                disabled={submitting}
              />
            </div>

            <div className="login-group">
              <label className="login-label">Account Username</label>
              <input
                type="text"
                className="login-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. jdoe22"
                required
                disabled={submitting}
              />
            </div>

            <div className="login-group">
              <label className="login-label">Account Password</label>
              <input
                type="password"
                className="login-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={submitting}
              />
            </div>

            <button type="submit" className="login-button" disabled={submitting} style={{ marginTop: '10px' }}>
              {submitting ? 'Provisioning...' : 'Provision User'}
            </button>
          </form>
        </div>
      )}
    </>
  );
};
