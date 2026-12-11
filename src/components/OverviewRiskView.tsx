import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CourseGroup, RiskConfig, RiskLevel, StudentMetrics } from '../types/academic';
import { RiskStatusTag } from './RiskStatusTag';

interface OverviewRiskViewProps {
  group: CourseGroup;
  metrics: StudentMetrics[];
  onSelectStudent: (studentId: string) => void;
  onUpdateRiskConfig: (config: RiskConfig) => void;
  onNavigateTab: (tab: 'attendance' | 'assignments' | 'participation' | 'directory') => void;
}

type RiskFilter = 'all' | 'critical' | 'attendance' | 'failing' | 'warning' | 'ok';

function getCombinedSeverity(m: StudentMetrics): number {
  const attCritical = m.riskLevel === 'critical';
  const failCritical = m.failingRiskLevel === 'critical';
  if (attCritical && failCritical) return 0;
  if (attCritical || failCritical) return 1;
  if (m.riskLevel === 'warning' || m.failingRiskLevel === 'warning') return 2;
  return 3;
}

export function OverviewRiskView({
  group,
  metrics,
  onSelectStudent,
  onUpdateRiskConfig,
  onNavigateTab,
}: OverviewRiskViewProps) {
  const [filter, setFilter] = useState<RiskFilter>('all');
  const [search, setSearch] = useState('');
  const [showConfig, setShowConfig] = useState(false);

  const summary = useMemo(() => {
    const total = metrics.length;
    const attendanceCritical = metrics.filter((m) => m.riskLevel === 'critical');
    const failingCritical = metrics.filter((m) => m.failingRiskLevel === 'critical');
    const anyCritical = metrics.filter(
      (m) => m.riskLevel === 'critical' || m.failingRiskLevel === 'critical',
    );
    const onlyWarning = metrics.filter(
      (m) =>
        m.riskLevel !== 'critical' &&
        m.failingRiskLevel !== 'critical' &&
        (m.riskLevel === 'warning' || m.failingRiskLevel === 'warning'),
    );
    const fullyOk = metrics.filter(
      (m) => m.riskLevel === 'ok' && m.failingRiskLevel === 'ok',
    );

    const avgAttendance =
      total > 0
        ? metrics.reduce((acc, m) => acc + m.attendancePct, 0) / total
        : 100;

    const totalAsgSlots = metrics.reduce((acc, m) => acc + m.assignmentsTotal, 0);
    const completedAsg = metrics.reduce((acc, m) => acc + m.assignmentsCompleted, 0);
    const completionPct =
      totalAsgSlots > 0 ? (completedAsg / totalAsgSlots) * 100 : 100;

    const totalParticipations = metrics.reduce(
      (acc, m) => acc + m.participationPoints,
      0,
    );

    return {
      total,
      attendanceCriticalCount: attendanceCritical.length,
      failingCriticalCount: failingCritical.length,
      anyCriticalCount: anyCritical.length,
      warningCount: onlyWarning.length,
      okCount: fullyOk.length,
      avgAttendance,
      completionPct,
      completedAsg,
      totalAsgSlots,
      totalParticipations,
    };
  }, [metrics]);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return [...metrics]
      .filter((m) => {
        if (filter === 'critical') {
          if (m.riskLevel !== 'critical' && m.failingRiskLevel !== 'critical') return false;
        } else if (filter === 'attendance') {
          if (m.riskLevel !== 'critical') return false;
        } else if (filter === 'failing') {
          if (m.failingRiskLevel !== 'critical') return false;
        } else if (filter === 'warning') {
          const isWarn =
            m.riskLevel !== 'critical' &&
            m.failingRiskLevel !== 'critical' &&
            (m.riskLevel === 'warning' || m.failingRiskLevel === 'warning');
          if (!isWarn) return false;
        } else if (filter === 'ok') {
          if (m.riskLevel !== 'ok' || m.failingRiskLevel !== 'ok') return false;
        }

        if (!q) return true;
        return (
          m.student.fullName.toLowerCase().includes(q) ||
          m.student.matricula.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = getCombinedSeverity(a) - getCombinedSeverity(b);
        if (diff !== 0) return diff;
        return a.attendancePct - b.attendancePct;
      });
  }, [metrics, filter, search]);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section aria-label="Indicadores del grupo" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Asistencia general del grupo</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {summary.avgAttendance.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              Mínimo {group.riskConfig.minAttendancePct}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                summary.avgAttendance < group.riskConfig.minAttendancePct
                  ? 'bg-red-600'
                  : 'bg-blue-700'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, summary.avgAttendance))}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Alumnos en riesgo crítico</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={`text-2xl font-bold tabular-nums ${
                summary.anyCriticalCount > 0 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {summary.anyCriticalCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {summary.warningCount} en alerta
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-600 tabular-nums">
            {summary.attendanceCriticalCount} por inasistencia · {summary.failingCriticalCount} por reprobación
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Cumplimiento de trabajos</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {summary.completionPct.toFixed(0)}%
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {summary.completedAsg} / {summary.totalAsgSlots} entregas
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('assignments')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            <span>Revisar entregas</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Participación acumulada</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {summary.totalParticipations} pts
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {summary.total} alumnos activos
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('participation')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
          >
            <span>Registrar intervenciones</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Risk Rules Configuration Toggle & Panel */}
      <section className="bg-white border border-slate-200 rounded-lg">
        <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 text-sm">
            <span className="font-semibold text-slate-900">Criterios de riesgo</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-600 text-xs tabular-nums">
              Asistencia mín. {group.riskConfig.minAttendancePct}%
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-600 text-xs tabular-nums">
              Entregas mín. {group.riskConfig.minAssignmentsPct}%
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-600 text-xs tabular-nums">
              Promedio mín. {group.riskConfig.minPassingGradePct}%
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-600 text-xs tabular-nums">
              Participación mín. {group.riskConfig.minParticipationPoints} pts
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showConfig ? 'Ocultar criterios' : 'Ajustar criterios'}</span>
          </button>
        </div>

        {showConfig && (
          <div className="px-5 py-4 border-t border-slate-200 bg-slate-50/70 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Asistencia mínima aprobatoria (%)
                </span>
                <input
                  type="number"
                  min={50}
                  max={95}
                  value={group.riskConfig.minAttendancePct}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      minAttendancePct: Math.min(95, Math.max(50, Number(e.target.value) || 80)),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Retardos equivalentes a 1 falta (0 = ninguno)
                </span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={group.riskConfig.tardiesPerAbsence}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      tardiesPerAbsence: Math.min(10, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Faltas consecutivas para riesgo crítico
                </span>
                <input
                  type="number"
                  min={2}
                  max={10}
                  value={group.riskConfig.consecutiveAbsencesCritical}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      consecutiveAbsencesCritical: Math.min(
                        10,
                        Math.max(2, Number(e.target.value) || 3),
                      ),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="flex items-center gap-2.5 pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={group.riskConfig.countExcusedAsPresent}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      countExcusedAsPresent: e.target.checked,
                    })
                  }
                  className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span className="text-xs font-medium text-slate-700">
                  No penalizar faltas justificadas
                </span>
              </label>
            </div>

            <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Entregas mínimas de trabajos (%)
                </span>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={group.riskConfig.minAssignmentsPct}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      minAssignmentsPct: Math.min(100, Math.max(10, Number(e.target.value) || 60)),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Promedio mínimo aprobatorio en trabajos (%)
                </span>
                <input
                  type="number"
                  min={50}
                  max={90}
                  value={group.riskConfig.minPassingGradePct}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      minPassingGradePct: Math.min(90, Math.max(50, Number(e.target.value) || 60)),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-700">
                  Puntos mínimos de participación (0 = opcional)
                </span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={group.riskConfig.minParticipationPoints}
                  onChange={(e) =>
                    onUpdateRiskConfig({
                      ...group.riskConfig,
                      minParticipationPoints: Math.min(20, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </label>
            </div>
          </div>
        )}
      </section>

      {/* Priority Risk Radar Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Monitor integral de alumnos, inasistencia y riesgo de reprobación
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ordenado por prioridad de atención. Haz clic en cualquier alumno para abrir su expediente y registrar seguimiento.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar alumno o matrícula..."
                className="pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md w-52 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'all', label: `Todos (${metrics.length})` },
                  { id: 'critical', label: `En riesgo (${summary.anyCriticalCount})` },
                  { id: 'attendance', label: `Inasistencia (${summary.attendanceCriticalCount})` },
                  { id: 'failing', label: `Reprobación (${summary.failingCriticalCount})` },
                  { id: 'warning', label: `Alerta (${summary.warningCount})` },
                  { id: 'ok', label: `Regulares (${summary.okCount})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === item.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {metrics.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              Este grupo aún no tiene alumnos registrados
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Agrega alumnos en el directorio para comenzar a registrar asistencia, trabajos y alertas.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('directory')}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
            >
              Ir al directorio de alumnos
            </button>
          </div>
        ) : sortedAndFiltered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No hay alumnos que coincidan con el filtro seleccionado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4 whitespace-nowrap">Matrícula</th>
                  <th className="py-2.5 px-4">Alumno</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Asistencia</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Faltas / Ret.</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Trabajos</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Prom.</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Participación</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Situación</th>
                  <th className="py-2.5 px-4">Diagnóstico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedAndFiltered.map((m) => {
                  const hasCritical =
                    m.riskLevel === 'critical' || m.failingRiskLevel === 'critical';
                  const hasWarning =
                    !hasCritical &&
                    (m.riskLevel === 'warning' || m.failingRiskLevel === 'warning');
                  const combinedReasons = [...m.riskReasons, ...m.failingRiskReasons];

                  return (
                    <tr
                      key={m.student.id}
                      onClick={() => onSelectStudent(m.student.id)}
                      className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                        hasCritical
                          ? 'bg-red-50/30 hover:bg-red-50/60'
                          : hasWarning
                            ? 'bg-amber-50/20 hover:bg-amber-50/50'
                            : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {m.student.matricula}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{m.student.fullName}</div>
                        <div className="text-xs text-slate-500">{m.student.email}</div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            m.riskLevel === 'critical'
                              ? 'text-red-700'
                              : m.riskLevel === 'warning'
                                ? 'text-amber-700'
                                : 'text-slate-900'
                          }`}
                        >
                          {m.attendancePct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {m.absentCount}F · {m.tardyCount}R
                        {m.excusedCount > 0 ? ` · ${m.excusedCount}J` : ''}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                          m.assignmentsTotal > 0 && m.assignmentsCompleted === 0
                            ? 'text-red-700 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {m.assignmentsCompleted}/{m.assignmentsTotal}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                          m.assignmentsAvgPct !== null &&
                          m.assignmentsAvgPct < group.riskConfig.minPassingGradePct
                            ? 'text-red-700 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {m.assignmentsAvgPct !== null
                          ? `${m.assignmentsAvgPct.toFixed(0)}%`
                          : '—'}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap ${
                          m.participationPoints === 0 &&
                          group.riskConfig.minParticipationPoints > 0
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        {m.participationPoints} pts
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          {m.riskLevel !== 'ok' && (
                            <RiskStatusTag level={m.riskLevel} kind="attendance" compact />
                          )}
                          {m.failingRiskLevel !== 'ok' && (
                            <RiskStatusTag level={m.failingRiskLevel} kind="failing" compact />
                          )}
                          {m.riskLevel === 'ok' && m.failingRiskLevel === 'ok' && (
                            <RiskStatusTag level="ok" kind="attendance" compact />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                        {combinedReasons.length > 0 ? (
                          <div className="space-y-1">
                            {combinedReasons.slice(0, 2).map((reason, idx) => (
                              <div key={idx} className="flex items-start gap-1.5">
                                {hasCritical ? (
                                  <AlertOctagon className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                                ) : (
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                                )}
                                <span>{reason}</span>
                              </div>
                            ))}
                            {combinedReasons.length > 2 && (
                              <span className="text-[11px] text-slate-400">
                                +{combinedReasons.length - 2} motivo(s) más en expediente
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">
                            {m.totalSessions === 0
                              ? 'Sin sesiones aún'
                              : `Margen disponible: ${Math.max(0, m.remainingAbsencesAllowed)} falta(s)`}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
