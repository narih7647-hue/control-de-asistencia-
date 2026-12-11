export type AttendanceStatus = 'present' | 'tardy' | 'absent' | 'excused';

export type AssignmentCategory = 'Tarea' | 'Práctica' | 'Proyecto' | 'Examen';

export type SubmissionStatus = 'submitted' | 'late' | 'pending' | 'missing';

export type ParticipationType =
  | 'Intervención'
  | 'Resolución en pizarra'
  | 'Debate / Exposición'
  | 'Aporte destacado';

export type RiskLevel = 'critical' | 'warning' | 'ok';

export type FollowUpActionType =
  | 'Aviso a alumno'
  | 'Contacto con tutor'
  | 'Canalización académica'
  | 'Acuerdo de recuperación';

export interface RiskConfig {
  minAttendancePct: number;
  tardiesPerAbsence: number;
  consecutiveAbsencesCritical: number;
  countExcusedAsPresent: boolean;
  minAssignmentsPct: number;
  minPassingGradePct: number;
  minParticipationPoints: number;
}

export interface CourseGroup {
  id: string;
  name: string;
  code: string;
  term: string;
  schedule: string;
  riskConfig: RiskConfig;
}

export interface Student {
  id: string;
  groupId: string;
  matricula: string;
  fullName: string;
  email: string;
  guardianContact?: string;
  notes?: string;
  active: boolean;
}

export interface AttendanceRecord {
  status: AttendanceStatus;
  note?: string;
}

export interface AttendanceSession {
  id: string;
  groupId: string;
  date: string; // YYYY-MM-DD
  topic: string;
  records: Record<string, AttendanceRecord>;
}

export interface AssignmentSubmission {
  status: SubmissionStatus;
  score: number | null;
  feedback?: string;
}

export interface Assignment {
  id: string;
  groupId: string;
  title: string;
  category: AssignmentCategory;
  dueDate: string; // YYYY-MM-DD
  maxScore: number;
  submissions: Record<string, AssignmentSubmission>;
}

export interface ParticipationEntry {
  id: string;
  groupId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  points: 1 | 2 | 3;
  type: ParticipationType;
  note?: string;
}

export interface FollowUpNote {
  id: string;
  groupId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  actionType: FollowUpActionType;
  summary: string;
}

export interface StudentMetrics {
  student: Student;
  totalSessions: number;
  presentCount: number;
  tardyCount: number;
  absentCount: number;
  excusedCount: number;
  convertedTardyAbsences: number;
  effectiveAbsences: number;
  attendancePct: number;
  consecutiveAbsences: number;
  maxConsecutiveAbsences: number;
  remainingAbsencesAllowed: number;
  riskLevel: RiskLevel;
  riskReasons: string[];
  failingRiskLevel: RiskLevel;
  failingRiskReasons: string[];
  assignmentsTotal: number;
  assignmentsCompleted: number;
  assignmentsLate: number;
  assignmentsMissing: number;
  assignmentsAvgPct: number | null;
  assignmentsCompletionPct: number;
  participationPoints: number;
  participationCount: number;
  followUpCount: number;
}

export interface AcademicState {
  groups: CourseGroup[];
  activeGroupId: string;
  students: Student[];
  sessions: AttendanceSession[];
  assignments: Assignment[];
  participations: ParticipationEntry[];
  followUps: FollowUpNote[];
}
