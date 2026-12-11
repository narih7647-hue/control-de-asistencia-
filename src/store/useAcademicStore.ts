import { useEffect, useState } from 'react';
import { INITIAL_SEED_STATE } from '../data/seedData';
import type {
  AcademicState,
  Assignment,
  AssignmentCategory,
  AttendanceSession,
  AttendanceStatus,
  CourseGroup,
  FollowUpActionType,
  FollowUpNote,
  ParticipationEntry,
  ParticipationType,
  RiskConfig,
  Student,
  SubmissionStatus,
} from '../types/academic';

const STORAGE_KEY = 'aularegistro_state_v1';

function loadInitialState(): AcademicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_STATE;
    const parsed = JSON.parse(raw) as AcademicState;
    if (!parsed || !Array.isArray(parsed.groups) || parsed.groups.length === 0) {
      return INITIAL_SEED_STATE;
    }
    return {
      ...parsed,
      groups: parsed.groups.map((g) => ({
        ...g,
        riskConfig: {
          minAttendancePct: g.riskConfig?.minAttendancePct ?? 80,
          tardiesPerAbsence: g.riskConfig?.tardiesPerAbsence ?? 3,
          consecutiveAbsencesCritical: g.riskConfig?.consecutiveAbsencesCritical ?? 3,
          countExcusedAsPresent: g.riskConfig?.countExcusedAsPresent ?? true,
          minAssignmentsPct: g.riskConfig?.minAssignmentsPct ?? 60,
          minPassingGradePct: g.riskConfig?.minPassingGradePct ?? 60,
          minParticipationPoints: g.riskConfig?.minParticipationPoints ?? 1,
        },
      })),
    };
  } catch {
    return INITIAL_SEED_STATE;
  }
}

export function useAcademicStore() {
  const [state, setState] = useState<AcademicState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  const activeGroup =
    state.groups.find((g) => g.id === state.activeGroupId) ?? state.groups[0];

  const setActiveGroupId = (groupId: string) => {
    setState((prev) => ({ ...prev, activeGroupId: groupId }));
  };

  const addGroup = (input: Omit<CourseGroup, 'id'>) => {
    const id = `grp-${Date.now().toString(36)}`;
    setState((prev) => ({
      ...prev,
      groups: [...prev.groups, { ...input, id }],
      activeGroupId: id,
    }));
    return id;
  };

  const updateRiskConfig = (groupId: string, riskConfig: RiskConfig) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId ? { ...g, riskConfig } : g,
      ),
    }));
  };

  const addStudent = (input: Omit<Student, 'id' | 'active'>) => {
    const id = `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const newStudent: Student = { ...input, id, active: true };
    setState((prev) => ({
      ...prev,
      students: [...prev.students, newStudent],
    }));
    return id;
  };

  const updateStudent = (studentId: string, patch: Partial<Omit<Student, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, ...patch } : s,
      ),
    }));
  };

  const removeStudent = (studentId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
      participations: prev.participations.filter((p) => p.studentId !== studentId),
      followUps: prev.followUps.filter((f) => f.studentId !== studentId),
    }));
  };

  const createOrSelectSession = (groupId: string, date: string, topic: string) => {
    const existing = state.sessions.find(
      (s) => s.groupId === groupId && s.date === date,
    );
    if (existing) {
      if (topic && topic !== existing.topic) {
        setState((prev) => ({
          ...prev,
          sessions: prev.sessions.map((s) =>
            s.id === existing.id ? { ...s, topic } : s,
          ),
        }));
      }
      return existing.id;
    }

    const groupStudents = state.students.filter(
      (s) => s.groupId === groupId && s.active,
    );
    const records: AttendanceSession['records'] = {};
    for (const s of groupStudents) {
      records[s.id] = { status: 'present' };
    }
    const id = `ses-${Date.now().toString(36)}`;
    const newSession: AttendanceSession = {
      id,
      groupId,
      date,
      topic: topic.trim() || 'Sesión ordinaria de clase',
      records,
    };
    setState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, newSession],
    }));
    return id;
  };

  const updateSessionTopic = (sessionId: string, topic: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === sessionId ? { ...s, topic } : s,
      ),
    }));
  };

  const setAttendanceRecord = (
    sessionId: string,
    studentId: string,
    status: AttendanceStatus,
    note?: string,
  ) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) => {
        if (s.id !== sessionId) return s;
        const prevRec = s.records[studentId];
        return {
          ...s,
          records: {
            ...s.records,
            [studentId]: {
              status,
              note: note !== undefined ? note : prevRec?.note,
            },
          },
        };
      }),
    }));
  };

  const markAllInSession = (sessionId: string, status: AttendanceStatus) => {
    setState((prev) => {
      const target = prev.sessions.find((s) => s.id === sessionId);
      if (!target) return prev;
      const groupStudents = prev.students.filter(
        (s) => s.groupId === target.groupId && s.active,
      );
      const nextRecords: AttendanceSession['records'] = { ...target.records };
      for (const stu of groupStudents) {
        nextRecords[stu.id] = {
          status,
          note: nextRecords[stu.id]?.note,
        };
      }
      return {
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId ? { ...s, records: nextRecords } : s,
        ),
      };
    });
  };

  const deleteSession = (sessionId: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }));
  };

  const addAssignment = (input: {
    groupId: string;
    title: string;
    category: AssignmentCategory;
    dueDate: string;
    maxScore: number;
  }) => {
    const id = `asg-${Date.now().toString(36)}`;
    setState((prev) => {
      const groupStudents = prev.students.filter(
        (s) => s.groupId === input.groupId && s.active,
      );
      const submissions: Assignment['submissions'] = {};
      for (const stu of groupStudents) {
        submissions[stu.id] = { status: 'pending', score: null };
      }
      const nextAssignment: Assignment = {
        ...input,
        id,
        submissions,
      };
      return {
        ...prev,
        assignments: [nextAssignment, ...prev.assignments],
      };
    });
    return id;
  };

  const updateSubmission = (
    assignmentId: string,
    studentId: string,
    status: SubmissionStatus,
    score: number | null,
    feedback?: string,
  ) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => {
        if (a.id !== assignmentId) return a;
        return {
          ...a,
          submissions: {
            ...a.submissions,
            [studentId]: {
              status,
              score,
              feedback:
                feedback !== undefined
                  ? feedback
                  : a.submissions[studentId]?.feedback,
            },
          },
        };
      }),
    }));
  };

  const deleteAssignment = (assignmentId: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== assignmentId),
    }));
  };

  const addParticipation = (input: {
    groupId: string;
    studentId: string;
    date: string;
    points: 1 | 2 | 3;
    type: ParticipationType;
    note?: string;
  }) => {
    const id = `par-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const entry: ParticipationEntry = { ...input, id };
    setState((prev) => ({
      ...prev,
      participations: [entry, ...prev.participations],
    }));
  };

  const deleteParticipation = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      participations: prev.participations.filter((p) => p.id !== entryId),
    }));
  };

  const addFollowUp = (input: {
    groupId: string;
    studentId: string;
    date: string;
    actionType: FollowUpActionType;
    summary: string;
  }) => {
    const id = `fol-${Date.now().toString(36)}`;
    const note: FollowUpNote = { ...input, id };
    setState((prev) => ({
      ...prev,
      followUps: [note, ...prev.followUps],
    }));
  };

  const resetDemoData = () => {
    setState(INITIAL_SEED_STATE);
  };

  return {
    state,
    activeGroup,
    setActiveGroupId,
    addGroup,
    updateRiskConfig,
    addStudent,
    updateStudent,
    removeStudent,
    createOrSelectSession,
    updateSessionTopic,
    setAttendanceRecord,
    markAllInSession,
    deleteSession,
    addAssignment,
    updateSubmission,
    deleteAssignment,
    addParticipation,
    deleteParticipation,
    addFollowUp,
    resetDemoData,
  };
}
