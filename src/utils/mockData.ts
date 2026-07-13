export const COURSES = [
  "SCJ 300 — Systems Programming",
  "SIT 401 — Distributed Systems",
  "SMA 210 — Linear Algebra",
  "BBM 220 — Financial Accounting",
  "SPH 201 — Applied Physics",
  "SCS 305 — Database Systems"
];

export const HALLS = ["LH-1", "LH-3", "LH-5", "ENG-A", "ENG-C", "BLOCK D-2"];
export const LECTURERS = ["Dr. Wanjiru", "Prof. Otieno", "Dr. Mutiso", "Eng. Karanja", "Dr. Achieng", "Mr. Kiptoo"];

export function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function choice<T>(arr: T[]): T {
  return arr[rand(0, arr.length - 1)];
}

export const trendWeeks = Array.from({ length: 12 }, (_, i) => `W${i + 1}`);
export const trendData = [82, 85, 84, 88, 86, 90, 87, 89, 91, 88, 86, 89].map(v => v + rand(-1, 1));

export const methodSplit = { face: 64, webauthn: 36 };
export const outcomeData = { verified: 18420, leftEarly: 612, deviceMismatch: 28, geofence: 19, staleToken: 34 };

export const ledgerMethods = [
  { name: "Face ID", icon: "◐" },
  { name: "WebAuthn", icon: "◇" }
];

export const outcomes = [
  { label: "Verified", cls: "verified" },
  { label: "Left Early", cls: "left" },
  { label: "Rejected", cls: "rejected" }
];

export interface LedgerRow {
  time: string;
  student: string;
  course: string;
  method: { name: string; icon: string };
  outcome: { label: string; cls: string };
}

export function genLedgerRow(): LedgerRow {
  const t = new Date(Date.now() - rand(0, 900) * 1000);
  const method = choice(ledgerMethods);
  const outcome = Math.random() < 0.85 ? outcomes[0] : (Math.random() < 0.6 ? outcomes[1] : outcomes[2]);
  return {
    time: t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    student: "STU-" + rand(1000, 4999),
    course: choice(COURSES).split(" — ")[0],
    method,
    outcome
  };
}

export interface SessionData {
  id: string;
  course: string;
  lecturer: string;
  hall: string;
  enrolled: number;
  verified: number;
  leftEarly: number;
  avgVerify: string;
  status: string;
}

export function genSession(i: number): SessionData {
  const enrolled = rand(45, 180);
  const verified = Math.floor(enrolled * (rand(78, 98) / 100));
  const leftEarly = rand(0, Math.floor(verified * 0.08));
  const statusPool = ["In progress", "Completed", "Completed", "Completed", "Scheduled"];
  return {
    id: "SES-" + (2200 + i),
    course: choice(COURSES),
    lecturer: choice(LECTURERS),
    hall: choice(HALLS),
    enrolled,
    verified,
    leftEarly,
    avgVerify: (rand(48, 92) / 10).toFixed(1) + "s",
    status: statusPool[rand(0, statusPool.length - 1)]
  };
}

export interface RiskStudent {
  id: string;
  course: string;
  pct: number;
  missed: number;
  leftEarlyRate: string;
  trend: "down" | "flat" | "up";
}

export function genRiskStudent(): RiskStudent {
  const pct = rand(52, 74);
  return {
    id: "STU-" + (1000 + rand(0, 3999)),
    course: choice(COURSES).split(" — ")[0],
    pct,
    missed: rand(4, 11),
    leftEarlyRate: rand(2, 22) + "%",
    trend: choice(["down", "down", "flat", "up"]) as "down" | "flat" | "up"
  };
}

export interface AlertData {
  sev: "high" | "med" | "low";
  text: string;
  meta: string;
}

export const alerts: AlertData[] = [
  { sev: "high", text: "Device binding violation — STU-1187 attempted verification from a secondary device (2nd occurrence this week).", meta: "LH-3 · SCJ 300 · 09:14" },
  { sev: "high", text: "Device binding violation — STU-2933 rejected: device fingerprint does not match primary_device_id on file.", meta: "ENG-A · SIT 401 · 08:52" },
  { sev: "med", text: "Geofence mismatch — STU-2044 check-in recorded 340m from lecture hall coordinates.", meta: "BLOCK D-2 · BBM 220 · 08:31" },
  { sev: "med", text: "Stale BLE token replay detected — token issued 96s prior to submission, exceeds 60s validity window.", meta: "LH-1 · SMA 210 · 08:10" },
  { sev: "low", text: "Facial encoding confidence below threshold (0.71) — student re-prompted and verified on second attempt.", meta: "LH-5 · SCS 305 · 07:58" },
  { sev: "med", text: "Stale BLE token replay detected — cluster of 3 attempts from same access point within 4 minutes.", meta: "LH-3 · SCJ 300 · 07:40" },
];

export interface KPICard {
  label: string;
  value: string;
  unit: string;
  delta: string;
  trend: "up" | "down" | "flat";
}

export const kpis: KPICard[] = [
  { label: "Overall attendance", value: "87.4", unit: "%", delta: "↑ 1.2 pts vs last month", trend: "up" },
  { label: "Sessions today", value: "14", unit: "", delta: "3 in progress now", trend: "flat" },
  { label: "Students tracked", value: "1,842", unit: "", delta: "across 6 depts", trend: "flat" },
  { label: "Avg. verify time", value: "6.8", unit: "s", delta: "↓ 0.4s vs last month", trend: "up" },
  { label: "Spoof attempts blocked", value: "42", unit: "", delta: "↑ 6 vs last 30d", trend: "down" },
  { label: "Below 75% threshold", value: "23", unit: "students", delta: "1.2% of cohort", trend: "down" },
];
