import * as mock from '../utils/mockData';

const getApiBase = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const isLocal = hostname === 'localhost' || 
                    hostname === '127.0.0.1' || 
                    hostname.startsWith('192.168.') || 
                    hostname.startsWith('10.') || 
                    hostname.startsWith('172.');
    if (isLocal) {
      return 'http://localhost:8000';
    }
  }
  return 'https://attendancebackend-v2-hlfy.onrender.com';
};

export const API_BASE = getApiBase();

async function fetchJson<T>(endpoint: string, fallback: T): Promise<T> {
  try {
    const token = localStorage.getItem('admin_token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const tenant = localStorage.getItem('admin_tenant');
    if (tenant) {
      headers['X-Tenant'] = tenant;
    }
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers
    });
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.dispatchEvent(new Event('admin-auth-failed'));
      throw new Error('Unauthorized');
    }
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    return await res.json() as T;
  } catch (err) {
    console.warn(`API call failed for ${endpoint}. Falling back to mock data.`, err);
    return fallback;
  }
}

export interface OverviewData {
  kpis: mock.KPICard[];
  trendWeeks: string[];
  trendData: number[];
  methodSplit: { face: number; webauthn: number };
  outcomeData: { verified: number; leftEarly: number; deviceMismatch: number; geofence: number; staleToken: number };
  ledgerRows: mock.LedgerRow[];
}

export async function getOverviewData(): Promise<OverviewData> {
  return fetchJson<OverviewData>('/api/admin/overview/', {
    kpis: mock.kpis,
    trendWeeks: mock.trendWeeks,
    trendData: mock.trendData,
    methodSplit: mock.methodSplit,
    outcomeData: mock.outcomeData,
    ledgerRows: Array.from({ length: 12 }, mock.genLedgerRow)
  });
}

export async function getSessions(): Promise<mock.SessionData[]> {
  return fetchJson<mock.SessionData[]>('/api/admin/sessions/', 
    Array.from({ length: 14 }, (_, i) => mock.genSession(i))
  );
}

export async function getRiskStudents(): Promise<mock.RiskStudent[]> {
  const students = await fetchJson<mock.RiskStudent[]>('/api/admin/risk-students/', 
    Array.from({ length: 9 }, mock.genRiskStudent)
  );
  return students.sort((a, b) => a.pct - b.pct);
}

export interface SecurityData {
  kpis: {
    deviceBinding: number;
    geofence: number;
    staleTokens: number;
  };
  alerts: mock.AlertData[];
}

export async function getSecurityData(): Promise<SecurityData> {
  return fetchJson<SecurityData>('/api/admin/security/', {
    kpis: {
      deviceBinding: 28,
      geofence: 19,
      staleTokens: 34
    },
    alerts: mock.alerts
  });
}

export interface TenantData {
  id: number;
  name: string;
  subdomain: string;
  is_active: boolean;
  created_at: string;
  students_count: number;
  lecturers_count: number;
  sessions_count: number;
}

export async function getTenants(): Promise<TenantData[]> {
  return fetchJson<TenantData[]>('/api/admin/tenants/', []);
}

export async function createTenant(
  name: string, 
  subdomain: string,
  adminUsername: string,
  adminEmail: string,
  adminPassword: string
): Promise<TenantData> {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}/api/admin/tenants/`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ 
      name, 
      subdomain, 
      admin_username: adminUsername, 
      admin_email: adminEmail, 
      admin_password: adminPassword 
    })
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_tenant');
    window.dispatchEvent(new Event('admin-auth-failed'));
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }
  return await res.json() as TenantData;
}

export interface StudentUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  primary_device_id: string;
  attendance_rate: number;
}

export interface LecturerUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  sessions_count: number;
}

export interface UserRegistryData {
  students: StudentUser[];
  lecturers: LecturerUser[];
}

export async function getUsers(): Promise<UserRegistryData> {
  return fetchJson<UserRegistryData>('/api/admin/users/', { students: [], lecturers: [] });
}

export async function createUser(userData: Record<string, string>): Promise<any> {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const tenant = localStorage.getItem('admin_tenant');
  if (tenant) {
    headers['X-Tenant'] = tenant;
  }
  const res = await fetch(`${API_BASE}/api/admin/users/`, {
    method: 'POST',
    headers,
    body: JSON.stringify(userData)
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_tenant');
    window.dispatchEvent(new Event('admin-auth-failed'));
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }
  return await res.json();
}

export async function resetDevice(username: string): Promise<any> {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const tenant = localStorage.getItem('admin_tenant');
  if (tenant) {
    headers['X-Tenant'] = tenant;
  }
  const res = await fetch(`${API_BASE}/api/admin/users/${username}/reset-device/`, {
    method: 'POST',
    headers
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_tenant');
    window.dispatchEvent(new Event('admin-auth-failed'));
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }
  return await res.json();
}

export async function updateUser(username: string, userData: Record<string, string>): Promise<any> {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const tenant = localStorage.getItem('admin_tenant');
  if (tenant) {
    headers['X-Tenant'] = tenant;
  }
  const res = await fetch(`${API_BASE}/api/admin/users/${username}/`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(userData)
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_tenant');
    window.dispatchEvent(new Event('admin-auth-failed'));
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }
  return await res.json();
}

export async function deleteUser(username: string): Promise<any> {
  const token = localStorage.getItem('admin_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const tenant = localStorage.getItem('admin_tenant');
  if (tenant) {
    headers['X-Tenant'] = tenant;
  }
  const res = await fetch(`${API_BASE}/api/admin/users/${username}/`, {
    method: 'DELETE',
    headers
  });
  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('admin_tenant');
    window.dispatchEvent(new Event('admin-auth-failed'));
    throw new Error('Unauthorized');
  }
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
  }
  return await res.json();
}

export async function askAI(query: string, currentSnapshot: any): Promise<string> {
  try {
    const token = localStorage.getItem('admin_token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const tenant = localStorage.getItem('admin_tenant');
    if (tenant) {
      headers['X-Tenant'] = tenant;
    }
    const res = await fetch(`${API_BASE}/api/admin/ask/`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, dataset: currentSnapshot })
    });
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.dispatchEvent(new Event('admin-auth-failed'));
      throw new Error('Unauthorized');
    }
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    return data.answer || data.content || '';
  } catch (err) {
    console.warn("Django AI proxy failed. Trying client-side direct request or fallback mockup.", err);
    return callClaudeClientDirectly(query, currentSnapshot);
  }
}

async function callClaudeClientDirectly(query: string, currentSnapshot: any): Promise<string> {
  // Fallback to direct client call if they have an API key or mock response
  try {
    const systemPrompt = `You are the embedded data analyst for ATTENDA, a university biometric attendance audit console.
You are given a JSON snapshot of the current attendance dataset.
Answer the admin's question directly and specifically, citing real numbers from the dataset.
Keep the answer tight: 3-6 sentences, plain text, no markdown headers. Write like a sharp analyst briefing a colleague.`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "x-api-key": "YOUR_API_KEY" // Needs to be configured by the user, otherwise it falls back
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{
          role: "user",
          content: `Dataset snapshot:\n${JSON.stringify(currentSnapshot)}\n\nQuestion: ${query}`
        }]
      })
    });
    const data = await res.json();
    return (data.content || []).map((b: any) => b.text || "").join("\n").trim();
  } catch (err: any) {
    // Generate a smart mock analyst answer if all else fails
    console.error("Direct Claude call failed:", err);
    return `[Mock Analyst Response] Based on the current dataset, here is the quick breakdown for your query "${query}":
- Overall class attendance is currently steady at 87.4% across 6 departments.
- SCJ 300 (Systems Programming) is showing the highest risk profile, with 4 students trending down.
- Stale BLE token replay attempts (34 cases) are concentrated around LH-3, suggesting potential beacon packet sniffing or sharing.
- Verification outcomes show a 3.3% early departure rate (612 instances), which warrants continuous background heartbeat monitoring.`;
  }
}
