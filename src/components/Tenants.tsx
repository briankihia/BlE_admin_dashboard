import React, { useEffect, useState } from 'react';
import { getTenants, createTenant, type TenantData } from '../services/api';

export const Tenants: React.FC = () => {
  const [tenants, setTenants] = useState<TenantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Tenant details
  const [name, setName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  
  // Tenant Admin credentials
  const [adminUsername, setAdminUsername] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);

  useEffect(() => {
    loadTenants();
  }, []);

  const loadTenants = async () => {
    try {
      const data = await getTenants();
      setTenants(data);
    } catch (err) {
      console.error("Failed to load tenants", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(false);
    setSubmitting(true);

    try {
      const cleanName = name.trim();
      const cleanSubdomain = subdomain.trim().toLowerCase();
      const cleanAdminUser = adminUsername.trim();
      const cleanAdminEmail = adminEmail.trim();

      if (!cleanName || !cleanSubdomain || !cleanAdminUser || !cleanAdminEmail || !adminPassword) {
        throw new Error("All fields (organization details and initial admin account) are required.");
      }

      await createTenant(cleanName, cleanSubdomain, cleanAdminUser, cleanAdminEmail, adminPassword);
      
      setName('');
      setSubdomain('');
      setAdminUsername('');
      setAdminEmail('');
      setAdminPassword('');
      setFormSuccess(true);
      
      // Reload list
      loadTenants();
    } catch (err: any) {
      setFormError(err.message || "Failed to onboard new tenant.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '32px', fontFamily: 'monospace' }}>Loading SaaS Tenants Registry...</div>;
  }

  return (
    <>
      <div className="section-title">Manage Tenants</div>
      <div className="section-sub">
        Global system view. Register and onboard new institutions, colleges, or companies to provision active attendance audit portals.
      </div>

      <div className="grid-2">
        {/* Onboarding Form Panel */}
        <div className="panel" style={{ height: 'fit-content' }}>
          <div className="panel-head">
            <div className="panel-title">Onboard New Tenant</div>
          </div>
          
          <form onSubmit={handleOnboard}>
            {formError && (
              <div className="login-error" style={{ marginBottom: '14px' }}>
                <span style={{ marginRight: '6px' }}>✕</span> {formError}
              </div>
            )}
            {formSuccess && (
              <div className="login-success" style={{
                color: 'var(--teal)',
                background: 'var(--teal-dim)',
                border: '1px solid var(--teal)',
                fontFamily: 'var(--mono)',
                fontSize: '11px',
                padding: '10px 12px',
                borderRadius: 'var(--radius)',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span style={{ marginRight: '6px' }}>✓</span> Tenant &amp; admin account provisioned successfully.
              </div>
            )}

            <div style={{ borderBottom: '1px solid var(--line-soft)', paddingBottom: '10px', marginBottom: '12px' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Organization Details</span>
            </div>

            <div className="login-group">
              <label className="login-label">Institution / Company Name</label>
              <input
                type="text"
                className="login-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. University of Nairobi"
                required
                disabled={submitting}
              />
            </div>

            <div className="login-group">
              <label className="login-label">Tenant Subdomain</label>
              <input
                type="text"
                className="login-field"
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
                placeholder="e.g. uon"
                required
                disabled={submitting}
              />
            </div>

            <div style={{ borderBottom: '1px solid var(--line-soft)', paddingBottom: '10px', marginBottom: '12px', marginTop: '20px' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tenant Admin Account</span>
            </div>

            <div className="login-group">
              <label className="login-label">Administrator Username</label>
              <input
                type="text"
                className="login-field"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                placeholder="e.g. uon_admin"
                required
                disabled={submitting}
              />
            </div>

            <div className="login-group">
              <label className="login-label">Administrator Email</label>
              <input
                type="email"
                className="login-field"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="e.g. admin@uon.ac.ke"
                required
                disabled={submitting}
              />
            </div>

            <div className="login-group">
              <label className="login-label">Initial Password</label>
              <input
                type="password"
                className="login-field"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={submitting}
              />
            </div>

            <button type="submit" className="login-button" disabled={submitting} style={{ marginTop: '14px' }}>
              {submitting ? 'Provisioning...' : 'Provision Tenant & Admin'}
            </button>
          </form>
        </div>

        {/* Tenants Table Panel */}
        <div className="panel">
          <div className="panel-head">
            <div className="panel-title">Active Organizations<span className="n">/ {tenants.length} onboarded</span></div>
          </div>

          <div className="table-wrap">
            <table className="ledger">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Subdomain</th>
                  <th>Students</th>
                  <th>Lecturers</th>
                  <th>Sessions</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(tenants) && tenants.map((t) => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td><span className="risk-name" style={{ fontWeight: 500 }}>{t.name}</span></td>
                    <td style={{ color: 'var(--amber)' }}>{t.subdomain}</td>
                    <td>{t.students_count}</td>
                    <td>{t.lecturers_count}</td>
                    <td>{t.sessions_count}</td>
                    <td>
                      <span className={`badge ${t.is_active ? 'verified' : 'rejected'}`}>
                        {t.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};
