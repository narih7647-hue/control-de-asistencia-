import {
  CalendarPlus,
  Check,
  Clock,
  FileCheck2,
  Grid3X3,
  ListChecks,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AttendanceSession,
  AttendanceStatus,
  StudentMetrics,
} from '../types/academic';
import { RiskStatusTag } from './RiskStatusTag';

interface AttendanceViewProps {
  groupId: string;
  sessions: AttendanceSession[];
  metrics: StudentMetrics[];
  onCreateOrSelectSession: (groupId: string, date: string, topic: string) => string;
  onUpdateSessionTopic: (sessionId: string, topic: string) => void;
  onSetAttendance: (
    sessionId: string,
    studentId: string,
    status: AttendanceStatus,
    note?: string,
  ) => void;
  onMarkAll: (sessionId: string, status: AttendanceStatus) => void;
  onDeleteSession: (sessionId: string) => void;
  onSelectStudent: (studentId: string) => void;
}

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; short: string; activeClass: string; matrixClass: string }
> = {
  present: {
    label: 'Presente',
    short: 'P',
    activeClass: 'bg-emerald-600 text-white border-emerald-600',
    matrixClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  tardy: {
    label: 'Retardo',
    short: 'R',
    activeClass: 'bg-amber-500 text-white border-amber-500',
    matrixClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  absent: {
    label: 'Falta',
    short: 'F',
    activeClass: 'bg-red-600 text-white border-red-600',
    matrixClass: 'bg-red-50 text-red-700 border-red-200',
  },
  excused: {
    label: 'Justificada',
    short: 'J',
    activeClass: 'bg-blue-700 text-white border-blue-700',
    matrixClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
};

export function AttendanceView({
  groupId,
  sessions,
  metrics,
  onCreateOrSelectSession,
  onUpdateSessionTopic,
  onSetAttendance,
  onMarkAll,
  onDeleteSession,
  onSelectStudent,
}: AttendanceViewProps) {
  const orderedSessions = useMemo(
    () => [...sessions].sort((a, b) => b.date.localeCompare(a.date)),
    [sessions],
  );

  const [subView, setSubView] = useState<'session' | 'matrix'>('session');
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    () => orderedSessions[0]?.id ?? '',
  );
  const [newDate, setNewDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [newTopic, setNewTopic] = useState<string>('');
  const [showNewSession, setShowNewSession] = useState(false);

  const activeSession =
    orderedSessions.find((s) => s.id === selectedSessionId) ??
    orderedSessions[0];

  const sessionStats = useMemo(() => {
    if (!activeSession) {
      return { present: 0, tardy: 0, absent: 0, excused: 0 };
    }
    let present = 0;
    let tardy = 0;
    let absent = 0;
    let excused = 0;
    for (const m of metrics) {
      const status = activeSession.records[m.student.id]?.status;
      if (status === 'present') present++;
      else if (status === 'tardy') tardy++;
      else if (status === 'absent') absent++;
      else if (status === 'excused') excused++;
    }
    return { present, tardy, absent, excused };
  }, [activeSession, metrics]);

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate) return;
    const id = onCreateOrSelectSession(groupId, newDate, newTopic);
    setSelectedSessionId(id);
    setNewTopic('');
    setShowNewSession(false);
    setSubView('session');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubView('session')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subView === 'session'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pase del día</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('matrix')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subView === 'matrix'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Matriz histórica ({orderedSessions.length})</span>
            </button>
          </div>

          {subView === 'session' && orderedSessions.length > 0 && (
            <select
              aria-label="Seleccionar sesión"
              value={activeSession?.id ?? ''}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {orderedSessions.map((ses) => (
                <option key={ses.id} value={ses.id}>
                  {ses.date} — {ses.topic}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNewSession((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nueva sesión de lista</span>
          </button>
        </div>
      </div>

      {/* Create session drawer */}
      {showNewSession && (
        <form
          onSubmit={handleCreateSession}
          className="bg-white border border-blue-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Fecha de sesión</span>
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="block space-y-1 flex-1">
            <span className="text-xs font-medium text-slate-700">Tema o actividad de clase</span>
            <input
              type="text"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              placeholder="Ej. Integración por partes / Revisión de avances"
              className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
            >
              Abrir lista
            </button>
            <button
              type="button"
              onClick={() => setShowNewSession(false)}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {subView === 'session' ? (
        !activeSession ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              No hay sesiones de asistencia registradas en este grupo
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Crea una nueva sesión para pasar lista y comenzar el cálculo automático de riesgo.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            {/* Session header */}
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span>Sesión: {activeSession.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{sessionStats.present}P</span>
                  <span aria-hidden="true">·</span>
                  <span>{sessionStats.tardy}R</span>
                  <span aria-hidden="true">·</span>
                  <span className={sessionStats.absent > 0 ? 'text-red-700 font-medium' : ''}>
                    {sessionStats.absent}F
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{sessionStats.excused}J</span>
                </div>
                <input
                  type="text"
                  aria-label="Tema de la sesión"
                  value={activeSession.topic}
                  onChange={(e) => onUpdateSessionTopic(activeSession.id, e.target.value)}
                  className="mt-1 w-full max-w-xl text-base font-semibold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-blue-600 focus:outline-none py-0.5"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onMarkAll(activeSession.id, 'present')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                >
                  Marcar todos presentes
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSession(activeSession.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap"
                  title="Eliminar sesión"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>

            {/* Attendance List */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4 whitespace-nowrap">Matrícula</th>
                    <th className="py-2.5 px-4">Alumno</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">Asistencia acum.</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Estado en sesión</th>
                    <th className="py-2.5 px-4">Observación / Justificante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {metrics.map((m) => {
                    const rec = activeSession.records[m.student.id] ?? {
                      status: 'present' as AttendanceStatus,
                    };
                    return (
                      <tr key={m.student.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {m.student.matricula}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => onSelectStudent(m.student.id)}
                              className="font-medium text-slate-900 hover:text-blue-700 text-left"
                            >
                              {m.student.fullName}
                            </button>
                            {m.riskLevel !== 'ok' && (
                              <RiskStatusTag level={m.riskLevel} kind="attendance" compact />
                            )}
                            {m.failingRiskLevel !== 'ok' && (
                              <RiskStatusTag level={m.failingRiskLevel} kind="failing" compact />
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                          <span
                            className={
                              m.riskLevel === 'critical'
                                ? 'text-red-700 font-semibold'
                                : m.riskLevel === 'warning'
                                  ? 'text-amber-700 font-semibold'
                                  : 'text-slate-700'
                            }
                          >
                            {m.attendancePct.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center gap-1" role="group" aria-label={`Asistencia de ${m.student.fullName}`}>
                            {(
                              [
                                { id: 'present', Icon: Check },
                                { id: 'tardy', Icon: Clock },
                                { id: 'absent', Icon: X },
                                { id: 'excused', Icon: FileCheck2 },
                              ] as const
                            ).map(({ id, Icon }) => {
                              const active = rec.status === id;
                              const meta = STATUS_META[id];
                              return (
                                <button
                                  key={id}
                                  type="button"
                                  onClick={() =>
                                    onSetAttendance(activeSession.id, m.student.id, id)
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                                    active
                                      ? meta.activeClass
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{meta.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-4 min-w-[200px]">
                          <input
                            type="text"
                            value={rec.note ?? ''}
                            onChange={(e) =>
                              onSetAttendance(
                                activeSession.id,
                                m.student.id,
                                rec.status,
                                e.target.value,
                              )
                            }
                            placeholder="Nota opcional..."
                            className="w-full px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        /* Matrix View */
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Matriz cronológica de asistencia
              </h3>
              <p className="text-xs text-slate-500">
                Haz clic en cualquier celda para rotar su estado (P → R → F → J).
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>P: Presente</span>
              <span aria-hidden="true">·</span>
              <span>R: Retardo</span>
              <span aria-hidden="true">·</span>
              <span>F: Falta</span>
              <span aria-hidden="true">·</span>
              <span>J: Justificada</span>
            </div>
          </div>

          {orderedSessions.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No hay sesiones registradas para construir la matriz.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4 sticky left-0 bg-slate-50 z-10 min-w-[220px]">
                      Alumno
                    </th>
                    {[...orderedSessions].reverse().map((ses) => (
                      <th
                        key={ses.id}
                        className="py-2.5 px-2 text-center font-mono tabular-nums whitespace-nowrap"
                        title={ses.topic}
                      >
                        {ses.date.slice(5)}
                      </th>
                    ))}
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">Asist.</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Riesgo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {metrics.map((m) => {
                    const chronological = [...orderedSessions].reverse();
                    const cycleOrder: AttendanceStatus[] = [
                      'present',
                      'tardy',
                      'absent',
                      'excused',
                    ];

                    return (
                      <tr key={m.student.id} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-4 sticky left-0 bg-white z-10 border-r border-slate-100">
                          <button
                            type="button"
                            onClick={() => onSelectStudent(m.student.id)}
                            className="font-medium text-slate-900 hover:text-blue-700 text-left truncate max-w-[200px] block"
                          >
                            {m.student.fullName}
                          </button>
                        </td>
                        {chronological.map((ses) => {
                          const current = ses.records[m.student.id]?.status ?? 'present';
                          const meta = STATUS_META[current];
                          const next =
                            cycleOrder[(cycleOrder.indexOf(current) + 1) % cycleOrder.length];
                          return (
                            <td key={ses.id} className="py-2 px-1.5 text-center">
                              <button
                                type="button"
                                onClick={() => onSetAttendance(ses.id, m.student.id, next)}
                                title={`${ses.date} (${ses.topic}): ${meta.label}. Clic para cambiar.`}
                                className={`w-7 h-7 rounded border font-mono font-semibold text-xs transition-colors ${meta.matrixClass}`}
                              >
                                {meta.short}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                          {m.attendancePct.toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <RiskStatusTag level={m.riskLevel} compact />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
