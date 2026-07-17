export const Terminology = {
  CAMPUS: {
    attendee: "Student",
    attendeePlural: "Students",
    facilitator: "Lecturer",
    facilitatorPlural: "Lecturers",
    session: "Lecture Session",
    sessionPlural: "Lecture Sessions",
    course: "Course",
    location: "Hall / Venue",
    roster: "Enrolled",
    subOverview: "Semester 2 · Today",
    registrySubtitle: "Provision and audit rosters",
    ledgerTitle: "Live verification ledger",
    overviewTitle: "Attendance rate",
    outcomeTitle: "Verification outcomes",
    methodTitle: "Verification method"
  },
  ENTERPRISE: {
    attendee: "Employee",
    attendeePlural: "Employees",
    facilitator: "Supervisor",
    facilitatorPlural: "Supervisors",
    session: "Shift / Meeting",
    sessionPlural: "Shifts / Meetings",
    course: "Shift / Task",
    location: "Office / Room",
    roster: "Scheduled",
    subOverview: "Roster · Today",
    registrySubtitle: "Provision and audit personnel",
    ledgerTitle: "Live clock-in ledger",
    overviewTitle: "Shift compliance rate",
    outcomeTitle: "Clock-in outcomes",
    methodTitle: "Authentication method"
  }
};

export function getTerminology(user: any) {
  const type = user?.tenant_type || 'CAMPUS';
  return Terminology[type as 'CAMPUS' | 'ENTERPRISE'];
}
