import type {
  Assignment,
  AttendanceSession,
  FollowUpNote,
  ParticipationEntry,
  RiskConfig,
  RiskLevel,
  Student,
  StudentMetrics,
} from '../types/academic';

export function computeStudentMetrics(
  student: Student,
  sessions: AttendanceSession[],
  assignments: Assignment[],
  participations: ParticipationEntry[],
  followUps: FollowUpNote[],
  riskConfig: RiskConfig,
): StudentMetrics {
  const orderedSessions = [...sessions].sort((a, b) => a.date.localeCompare(b.date));

  let totalSessions = 0;
  let presentCount = 0;
  let tardyCount = 0;
  let absentCount = 0;
  let excusedCount = 0;
  let currentConsecutive = 0;
  let maxConsecutive = 0;

  for (const session of orderedSessions) {
    const rec = session.records[student.id];
    if (!rec) continue;
    totalSessions += 1;

    if (rec.status === 'present') {
      presentCount += 1;
      currentConsecutive = 0;
    } else if (rec.status === 'tardy') {
      tardyCount += 1;
      currentConsecutive = 0;
    } else if (rec.status === 'excused') {
      excusedCount += 1;
      currentConsecutive = 0;
    } else if (rec.status === 'absent') {
      absentCount += 1;
      currentConsecutive += 1;
      if (currentConsecutive > maxConsecutive) {
        maxConsecutive = currentConsecutive;
      }
    }
  }

  const convertedTardyAbsences =
    riskConfig.tardiesPerAbsence > 0
      ? Math.floor(tardyCount / riskConfig.tardiesPerAbsence)
      : 0;

  const excusedPenalty = riskConfig.countExcusedAsPresent ? 0 : excusedCount;
  const effectiveAbsences = absentCount + convertedTardyAbsences + excusedPenalty;

  const attendancePct =
    totalSessions > 0
      ? Math.max(0, Math.min(100, ((totalSessions - effectiveAbsences) / totalSessions) * 100))
      : 100;

  const maxAllowedAbsences =
    totalSessions > 0
      ? Math.floor(totalSessions * (1 - riskConfig.minAttendancePct / 100))
      : 0;
  const remainingAbsencesAllowed = maxAllowedAbsences - effectiveAbsences;

  const riskReasons: string[] = [];
  let riskLevel: RiskLevel = 'ok';

  if (totalSessions > 0) {
    const belowMinimum = attendancePct < riskConfig.minAttendancePct;
    const nearMinimum =
      !belowMinimum && attendancePct < riskConfig.minAttendancePct + 5;
    const criticalStreak =
      currentConsecutive >= riskConfig.consecutiveAbsencesCritical;
    const warningStreak =
      !criticalStreak &&
      currentConsecutive >= Math.max(2, riskConfig.consecutiveAbsencesCritical - 1);

    if (belowMinimum || criticalStreak) {
      riskLevel = 'critical';
      if (belowMinimum) {
        riskReasons.push(
          `Asistencia en ${attendancePct.toFixed(1)}% (mínimo requerido: ${riskConfig.minAttendancePct}%)`,
        );
      }
      if (criticalStreak) {
        riskReasons.push(
          `${currentConsecutive} faltas consecutivas recientes`,
        );
      }
      if (convertedTardyAbsences > 0) {
        riskReasons.push(
          `${tardyCount} retardos equivalen a ${convertedTardyAbsences} falta(s) adicional(es)`,
        );
      }
    } else if (nearMinimum || warningStreak) {
      riskLevel = 'warning';
      if (nearMinimum) {
        riskReasons.push(
          `Margen reducido: ${attendancePct.toFixed(1)}% (límite ${riskConfig.minAttendancePct}%)`,
        );
      }
      if (warningStreak) {
        riskReasons.push(
          `${currentConsecutive} faltas seguidas recientemente`,
        );
      }
    }
  }

  // Assignments
  const assignmentsTotal = assignments.length;
  let assignmentsCompleted = 0;
  let assignmentsLate = 0;
  let assignmentsMissing = 0;
  let gradedWeightSum = 0;
  let gradedCount = 0;

  for (const assignment of assignments) {
    const sub = assignment.submissions[student.id];
    if (!sub || sub.status === 'pending') {
      continue;
    }
    if (sub.status === 'submitted') {
      assignmentsCompleted += 1;
    } else if (sub.status === 'late') {
      assignmentsCompleted += 1;
      assignmentsLate += 1;
    } else if (sub.status === 'missing') {
      assignmentsMissing += 1;
    }

    if (sub.score !== null && assignment.maxScore > 0) {
      gradedWeightSum += (sub.score / assignment.maxScore) * 100;
      gradedCount += 1;
    }
  }

  const assignmentsAvgPct =
    gradedCount > 0 ? gradedWeightSum / gradedCount : null;
  const assignmentsCompletionPct =
    assignmentsTotal > 0 ? (assignmentsCompleted / assignmentsTotal) * 100 : 100;

  // Participation
  const studentParts = participations.filter((p) => p.studentId === student.id);
  const participationPoints = studentParts.reduce((acc, p) => acc + p.points, 0);
  const participationCount = studentParts.length;
  const groupHasParticipations = participations.length > 0;

  // Academic / Failing Risk Engine (Trabajos + Participaciones)
  const minAssignmentsPct = riskConfig.minAssignmentsPct ?? 60;
  const minPassingGradePct = riskConfig.minPassingGradePct ?? 60;
  const minParticipationPoints = riskConfig.minParticipationPoints ?? 1;

  const failingRiskReasons: string[] = [];
  let failingRiskLevel: RiskLevel = 'ok';

  const hasNoAssignments = assignmentsTotal > 0 && assignmentsCompleted === 0;
  const lowAssignmentsCompletion =
    assignmentsTotal > 0 && assignmentsCompletionPct < minAssignmentsPct;
  const failingAverage =
    assignmentsAvgPct !== null && assignmentsAvgPct < minPassingGradePct;
  const hasNoParticipation =
    minParticipationPoints > 0 &&
    participationPoints === 0 &&
    (groupHasParticipations || assignmentsTotal > 0);
  const lowParticipation =
    minParticipationPoints > 0 &&
    participationPoints < minParticipationPoints &&
    (groupHasParticipations || assignmentsTotal > 0);

  if (
    (hasNoAssignments && hasNoParticipation) ||
    hasNoAssignments ||
    lowAssignmentsCompletion ||
    failingAverage ||
    (lowParticipation && assignmentsMissing > 0)
  ) {
    failingRiskLevel = 'critical';
    if (hasNoAssignments) {
      failingRiskReasons.push(
        `Sin trabajos entregados (0/${assignmentsTotal})`,
      );
    } else if (lowAssignmentsCompletion) {
      failingRiskReasons.push(
        `Entregas insuficientes: ${assignmentsCompleted}/${assignmentsTotal} (${assignmentsCompletionPct.toFixed(0)}%, mínimo ${minAssignmentsPct}%)`,
      );
    }
    if (failingAverage && assignmentsAvgPct !== null) {
      failingRiskReasons.push(
        `Promedio reprobatorio en trabajos: ${assignmentsAvgPct.toFixed(0)}% (mínimo ${minPassingGradePct}%)`,
      );
    }
    if (hasNoParticipation) {
      failingRiskReasons.push('Sin participaciones registradas (0 pts)');
    } else if (lowParticipation) {
      failingRiskReasons.push(
        `Participación insuficiente: ${participationPoints}/${minParticipationPoints} pts`,
      );
    }
  } else {
    const nearPassingGrade =
      assignmentsAvgPct !== null &&
      assignmentsAvgPct < minPassingGradePct + 10;
    const nearAssignmentsLimit =
      assignmentsTotal > 0 &&
      assignmentsCompletionPct < minAssignmentsPct + 15;

    if (hasNoParticipation || lowParticipation || nearPassingGrade || nearAssignmentsLimit) {
      failingRiskLevel = 'warning';
      if (hasNoParticipation) {
        failingRiskReasons.push('Sin participaciones en clase (0 pts)');
      } else if (lowParticipation) {
        failingRiskReasons.push(
          `Baja participación: ${participationPoints}/${minParticipationPoints} pts`,
        );
      }
      if (nearPassingGrade && assignmentsAvgPct !== null) {
        failingRiskReasons.push(
          `Promedio ajustado en trabajos: ${assignmentsAvgPct.toFixed(0)}%`,
        );
      }
      if (nearAssignmentsLimit) {
        failingRiskReasons.push(
          `Entregas al límite: ${assignmentsCompleted}/${assignmentsTotal} trabajos`,
        );
      }
    }
  }

  const followUpCount = followUps.filter((f) => f.studentId === student.id).length;

  return {
    student,
    totalSessions,
    presentCount,
    tardyCount,
    absentCount,
    excusedCount,
    convertedTardyAbsences,
    effectiveAbsences,
    attendancePct,
    consecutiveAbsences: currentConsecutive,
    maxConsecutiveAbsences: maxConsecutive,
    remainingAbsencesAllowed,
    riskLevel,
    riskReasons,
    failingRiskLevel,
    failingRiskReasons,
    assignmentsTotal,
    assignmentsCompleted,
    assignmentsLate,
    assignmentsMissing,
    assignmentsAvgPct,
    assignmentsCompletionPct,
    participationPoints,
    participationCount,
    followUpCount,
  };
}
