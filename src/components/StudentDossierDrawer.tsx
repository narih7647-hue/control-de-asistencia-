import { Mail, Phone, Send, X } from 'lucide-react';
import { useState } from 'react';
import type {
  Assignment,
  AttendanceSession,
  FollowUpActionType,
  FollowUpNote,
  ParticipationEntry,
  StudentMetrics,
} from '../types/academic';
import { RiskStatusTag } from './RiskStatusTag';

interface StudentDossierDrawerProps {
  metrics: StudentMetrics | null;
  sessions: AttendanceSession[];
  assignments: Assignment[];
  participations: ParticipationEntry[];
  followUps: FollowUpNote[];
  onClose: () => void;
  onAddFollowUp: (input: {
    groupId: string;
    studentId: string;
    date: string;
    actionType: FollowUpActionType;
    summary: string;
  }) => void;
}

export function StudentDossierDrawer({
  metrics,
  sessions,
  assignments,
  participations,
  followUps,
  onClose,
  onAddFollowUp,
}: StudentDossierDrawerProps) {
  const [actionType, setActionType] =
    useState<FollowUpActionType>('Aviso a alumno');
  const [summary, setSummary] = useState('');

  if (!metrics) return null;

  const { student } = metrics;
  const studentSessions = [...sessions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  const studentParts = participations.filter((p) => p.studentId === student.id);
  const studentFollowUps = followUps.filter((f) => f.studentId === student.id);

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;
    onAddFollowUp({
      groupId: student.groupId,
      studentId: student.id,
      date: new Date().toISOString().slice(0, 10),
      actionType,
      summary: summary.trim(),
    });
    setSummary('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Expediente de ${student.fullName}`}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative w-full max-w-xl bg-white h-full border-l border-slate-200 shadow-xl overflow-y-auto flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
              <span>Matrícula {student.matricula}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              {student.fullName}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {student.email}
              </span>
              {student.guardianContact && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {student.guardianContact}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
            aria-label="Cerrar expediente"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Risk Diagnosis */}
          <section className="space-y-3">
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Dictamen de asistencia
                </span>
                <RiskStatusTag level={metrics.riskLevel} kind="attendance" />
              </div>
              {metrics.riskReasons.length > 0 ? (
                <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {metrics.riskReasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-600">
                  El alumno cumple con el porcentaje mínimo de asistencia. Margen restante:{' '}
                  <strong className="font-mono tabular-nums">
                    {Math.max(0, metrics.remainingAbsencesAllowed)}
                  </strong>{' '}
                  falta(s) permitida(s).
                </p>
              )}
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Dictamen de trabajos y participación
                </span>
                <RiskStatusTag level={metrics.failingRiskLevel} kind="failing" />
              </div>
              {metrics.failingRiskReasons.length > 0 ? (
                <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {metrics.failingRiskReasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-600">
                  Cumplimiento satisfactorio en entrega de trabajos y participación en clase.
                </p>
              )}
            </div>
          </section>

          {/* Metrics Grid */}
          <section className="grid grid-cols-3 gap-3">
            <div className="p-3.5 border border-slate-200 rounded-lg">
              <p className="text-xs text-slate-500">Asistencia</p>
              <p className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
                {metrics.attendancePct.toFixed(1)}%
              </p>
              <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                {metrics.presentCount}P · {metrics.tardyCount}R · {metrics.absentCount}F
              </p>
            </div>
            <div className="p-3.5 border border-slate-200 rounded-lg">
              <p className="text-xs text-slate-500">Trabajos</p>
              <p className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
                {metrics.assignmentsAvgPct !== null
                  ? `${metrics.assignmentsAvgPct.toFixed(0)}%`
                  : '—'}
              </p>
              <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                {metrics.assignmentsCompleted}/{metrics.assignmentsTotal} entregados
              </p>
            </div>
            <div className="p-3.5 border border-slate-200 rounded-lg">
              <p className="text-xs text-slate-500">Participación</p>
              <p className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900">
                {metrics.participationPoints} pts
              </p>
              <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                {studentParts.length} registros
              </p>
            </div>
          </section>

          {/* Follow-up & Intervention Log */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Bitácora de seguimiento y canalización
            </h3>

            <form onSubmit={handleAddFollowUp} className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <select
                  value={actionType}
                  onChange={(e) =>
                    setActionType(e.target.value as FollowUpActionType)
                  }
                  className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Aviso a alumno">Aviso a alumno</option>
                  <option value="Contacto con tutor">Contacto con tutor</option>
                  <option value="Canalización académica">Canalización académica</option>
                  <option value="Acuerdo de recuperación">Acuerdo de recuperación</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Registrar acción tomada o acuerdo con el alumno..."
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Guardar</span>
                </button>
              </div>
            </form>

            {studentFollowUps.length === 0 ? (
              <p className="text-xs text-slate-500">
                No hay acciones de seguimiento registradas para este alumno.
              </p>
            ) : (
              <ul className="space-y-2">
                {studentFollowUps.map((item) => (
                  <li
                    key={item.id}
                    className="p-3 border border-slate-200 rounded-md text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-slate-500 font-mono">
                      <span className="font-sans font-semibold text-slate-800">
                        {item.actionType}
                      </span>
                      <span>{item.date}</span>
                    </div>
                    <p className="text-slate-600">{item.summary}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recent Attendance History */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Últimas sesiones registradas
            </h3>
            {studentSessions.length === 0 ? (
              <p className="text-xs text-slate-500">Sin sesiones registradas.</p>
            ) : (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {studentSessions.map((ses) => {
                  const rec = ses.records[student.id];
                  const label =
                    rec?.status === 'present'
                      ? 'Presente'
                      : rec?.status === 'tardy'
                        ? 'Retardo'
                        : rec?.status === 'absent'
                          ? 'Falta'
                          : rec?.status === 'excused'
                            ? 'Justificada'
                            : 'Sin registro';
                  const color =
                    rec?.status === 'absent'
                      ? 'text-red-700 font-semibold'
                      : rec?.status === 'tardy'
                        ? 'text-amber-700 font-semibold'
                        : rec?.status === 'excused'
                          ? 'text-blue-700 font-medium'
                          : 'text-emerald-700 font-medium';
                  return (
                    <li
                      key={ses.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-slate-500">{ses.date}</span>
                        <p className="text-slate-800 truncate">{ses.topic}</p>
                        {rec?.note && (
                          <p className="text-slate-500 mt-0.5">{rec.note}</p>
                        )}
                      </div>
                      <span className={`${color} whitespace-nowrap shrink-0`}>
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Assignments Summary */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Trabajos y evaluaciones
            </h3>
            {assignments.length === 0 ? (
              <p className="text-xs text-slate-500">Sin trabajos creados en el grupo.</p>
            ) : (
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {assignments.map((asg) => {
                  const sub = asg.submissions[student.id];
                  return (
                    <li
                      key={asg.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">{asg.title}</p>
                        <p className="text-slate-500">
                          {asg.category} · Entrega {asg.dueDate}
                        </p>
                      </div>
                      <div className="text-right font-mono tabular-nums whitespace-nowrap shrink-0">
                        <span className="font-semibold text-slate-900">
                          {sub?.score !== null && sub?.score !== undefined
                            ? `${sub.score}/${asg.maxScore}`
                            : '—'}
                        </span>
                        <div className="text-[11px] text-slate-500 font-sans">
                          {sub?.status === 'submitted'
                            ? 'Entregado'
                            : sub?.status === 'late'
                              ? 'Tardío'
                              : sub?.status === 'missing'
                                ? 'No entregado'
                                : 'Pendiente'}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
