import React, { useEffect, useState } from 'react';
import { getUsers, createUser, resetDevice, updateUser, deleteUser, type StudentUser, type LecturerUser } from '../services/api';
import { getTerminology } from '../utils/terminology';

export const Users: React.FC = () => {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [lecturers, setLecturers] = useState<LecturerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'students' | 'lecturers' | 'add'>('students');

  const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
  const terms = getTerminology(adminUser);

  // Form states (Add User)
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'LECTURER'>('STUDENT');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Edit Modal states
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'STUDENT' | 'LECTURER'>('STUDENT');
  const [editPassword, setEditPassword] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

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

  const handleOpenEdit = (user: any, userRole: 'STUDENT' | 'LECTURER') => {
    setEditingUser(user);
    setEditFirstName(user.first_name);
    setEditLastName(user.last_name);
    setEditEmail(user.email);
    setEditRole(userRole);
    setEditPassword('');
    setEditError(null);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditError(null);
    setEditSubmitting(true);

    try {
      const cleanFirst = editFirstName.trim();
      const cleanLast = editLastName.trim();
      const cleanEmail = editEmail.trim();

      if (!cleanFirst || !cleanLast || !cleanEmail) {
        throw new Error("All fields are required.");
      }

      const payload: Record<string, string> = {
        first_name: cleanFirst,
        last_name: cleanLast,
        email: cleanEmail,
        role: editRole
      };
      if (editPassword) {
        payload.password = editPassword;
      }

      await updateUser(editingUser.username, payload);
      setEditingUser(null);
      loadUsers();
    } catch (err: any) {
      setEditError(err.message || "Failed to update user profile.");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteUser = async (user: any) => {
    const isSelf = localStorage.getItem('admin_user') && JSON.parse(localStorage.getItem('admin_user')!).username === user.username;
    if (isSelf) {
      alert("You cannot delete your own administrative account.");
      return;
    }

    if (!window.confirm(`CRITICAL WARNING: Are you sure you want to delete user ${user.username} (${user.first_name} ${user.last_name})? This action is permanent and deletes all logs associated with this user.`)) {
      return;
    }

    try {
      await deleteUser(user.username);
      alert("User account successfully deleted.");
      loadUsers();
    } catch (err: any) {
      alert(err.message || "Failed to delete user account.");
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
          🎓 {terms.attendeePlural} Registry ({students.length})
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
          🧑‍💼 {terms.facilitatorPlural} Registry ({lecturers.length})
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
            <div className="panel-title">Registered {terms.attendeePlural}</div>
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
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => handleOpenEdit(s, 'STUDENT')}
                          style={{
                            background: 'var(--panel-2)',
                            color: 'var(--ink)',
                            border: '1px solid var(--line)',
                            fontSize: '10.5px',
                            fontFamily: 'var(--mono)',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Edit
                        </button>
                        {s.primary_device_id !== 'Not Bound' && (
                          <button 
                            onClick={() => handleResetDevice(s.username)}
                            style={{
                              background: 'var(--amber-dim)',
                              color: 'var(--amber)',
                              border: '1px solid var(--amber)',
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
                        <button 
                          onClick={() => handleDeleteUser(s)}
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
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '24px' }}>
                      No {terms.attendeePlural.toLowerCase()} registered in this tenant roster.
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
            <div className="panel-title">Registered {terms.facilitatorPlural}</div>
          </div>
          <div className="table-wrap">
            <table className="ledger">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Total Active Sessions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {lecturers.map((l) => (
                  <tr key={l.id}>
                    <td style={{ color: 'var(--amber)' }}>{l.username}</td>
                    <td>{l.first_name} {l.last_name}</td>
                    <td>{l.email}</td>
                    <td>{l.sessions_count} sessions</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => handleOpenEdit(l, 'LECTURER')}
                          style={{
                            background: 'var(--panel-2)',
                            color: 'var(--ink)',
                            border: '1px solid var(--line)',
                            fontSize: '10.5px',
                            fontFamily: 'var(--mono)',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(l)}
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
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {lecturers.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '24px' }}>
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

      {/* Edit User Modal Overlay */}
      {editingUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div className="panel" style={{ width: '100%', maxWidth: '500px', background: 'var(--panel)' }}>
            <div className="panel-head" style={{ borderBottom: '1px solid var(--line-soft)', paddingBottom: '10px' }}>
              <div className="panel-title">Edit User Profile: <span style={{ color: 'var(--amber)', fontFamily: 'var(--mono)' }}>{editingUser.username}</span></div>
              <button 
                onClick={() => setEditingUser(null)} 
                style={{ background: 'none', border: 'none', color: 'var(--ink-faint)', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateUser} style={{ marginTop: '16px' }}>
              {editError && (
                <div className="login-error" style={{ marginBottom: '14px' }}>
                  <span style={{ marginRight: '6px' }}>✕</span> {editError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '14px' }}>
                <div className="login-group" style={{ flex: 1 }}>
                  <label className="login-label">First Name</label>
                  <input
                    type="text"
                    className="login-field"
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    required
                    disabled={editSubmitting}
                  />
                </div>
                <div className="login-group" style={{ flex: 1 }}>
                  <label className="login-label">Last Name</label>
                  <input
                    type="text"
                    className="login-field"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    required
                    disabled={editSubmitting}
                  />
                </div>
              </div>

              <div className="login-group">
                <label className="login-label">Email Address</label>
                <input
                  type="email"
                  className="login-field"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                  disabled={editSubmitting}
                />
              </div>

              <div className="login-group">
                <label className="login-label">Role Definition</label>
                <select 
                  value={editRole} 
                  onChange={(e) => setEditRole(e.target.value as 'STUDENT' | 'LECTURER')}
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
                  disabled={editSubmitting}
                >
                  <option value="STUDENT">Student (Attendance Check-in Client)</option>
                  <option value="LECTURER">Lecturer (Lecture Session host)</option>
                </select>
              </div>

              <div className="login-group" style={{ borderTop: '1px solid var(--line-soft)', paddingTop: '14px', marginTop: '16px' }}>
                <label className="login-label">Change Password <span style={{ color: 'var(--ink-faint)', textTransform: 'none' }}>(leave blank to keep current)</span></label>
                <input
                  type="password"
                  className="login-field"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={editSubmitting}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button 
                  type="button" 
                  onClick={() => setEditingUser(null)} 
                  style={{ 
                    background: 'none', 
                    color: 'var(--ink-dim)', 
                    border: '1px solid var(--line)', 
                    fontFamily: 'var(--mono)',
                    fontSize: '12.5px',
                    padding: '8px 18px',
                    borderRadius: 'var(--radius)',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={editSubmitting} 
                  style={{ 
                    background: 'var(--amber)', 
                    color: '#1A1200', 
                    border: 'none', 
                    fontFamily: 'var(--mono)',
                    fontWeight: 600,
                    fontSize: '12.5px',
                    padding: '8px 22px',
                    borderRadius: 'var(--radius)',
                    cursor: 'pointer',
                    opacity: editSubmitting ? 0.5 : 1
                  }}
                >
                  {editSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
