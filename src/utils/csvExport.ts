import type { CourseGroup, StudentMetrics } from '../types/academic';

function escapeCsv(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportGroupMetricsCsv(
  group: CourseGroup,
  metricsList: StudentMetrics[],
): void {
  const headers = [
    'Grupo',
    'Matrícula',
    'Alumno',
    'Correo',
    'Sesiones',
    'Presentes',
    'Retardos',
    'Faltas',
    'Justificadas',
    'Faltas Efectivas',
    'Asistencia (%)',
    'Racha Faltas Actual',
    'Estado Inasistencia',
    'Motivos Inasistencia',
    'Riesgo de Reprobación',
    'Motivos Reprobación',
    'Trabajos Entregados',
    'Trabajos Totales',
    'Promedio Trabajos (%)',
    'Puntos Participación',
    'Seguimientos',
  ];

  const rows = metricsList.map((m) => [
    group.name,
    m.student.matricula,
    m.student.fullName,
    m.student.email,
    m.totalSessions,
    m.presentCount,
    m.tardyCount,
    m.absentCount,
    m.excusedCount,
    m.effectiveAbsences,
    m.attendancePct.toFixed(1),
    m.consecutiveAbsences,
    m.riskLevel === 'critical'
      ? 'Riesgo de inasistencia'
      : m.riskLevel === 'warning'
        ? 'Alerta preventiva'
        : 'Regular',
    m.riskReasons.join(' | '),
    m.failingRiskLevel === 'critical'
      ? 'Riesgo de reprobación'
      : m.failingRiskLevel === 'warning'
        ? 'Alerta académica'
        : 'Al día',
    m.failingRiskReasons.join(' | '),
    m.assignmentsCompleted,
    m.assignmentsTotal,
    m.assignmentsAvgPct !== null ? m.assignmentsAvgPct.toFixed(1) : 'Sin calificar',
    m.participationPoints,
    m.followUpCount,
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeCode = group.code.toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `reporte-${safeCode}-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
