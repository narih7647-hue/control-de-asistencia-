import { Check, Clock3, Plus, Trash2, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  Assignment,
  AssignmentCategory,
  StudentMetrics,
  SubmissionStatus,
} from '../types/academic';
import { RiskStatusTag } from './RiskStatusTag';

interface AssignmentsViewProps {
  groupId: string;
  assignments: Assignment[];
  metrics: StudentMetrics[];
  onAddAssignment: (input: {
    groupId: string;
    title: string;
    category: AssignmentCategory;
    dueDate: string;
    maxScore: number;
  }) => string;
  onUpdateSubmission: (
    assignmentId: string,
    studentId: string,
    status: SubmissionStatus,
    score: number | null,
    feedback?: string,
  ) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  onSelectStudent: (studentId: string) => void;
}

const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  submitted: 'Entregado',
  late: 'Tardío',
  pending: 'Pendiente',
  missing: 'No entregado',
};

export function AssignmentsView({
  groupId,
  assignments,
  metrics,
  onAddAssignment,
  onUpdateSubmission,
  onDeleteAssignment,
  onSelectStudent,
}: AssignmentsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    () => assignments[0]?.id ?? '',
  );
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AssignmentCategory>('Tarea');
  const [dueDate, setDueDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [maxScore, setMaxScore] = useState(10);

  const activeAssignment =
    assignments.find((a) => a.id === selectedId) ?? assignments[0];

  const stats = useMemo(() => {
    if (!activeAssignment) {
      return { submitted: 0, late: 0, pending: 0, missing: 0, avg: null as number | null };
    }
    let submitted = 0;
    let late = 0;
    let pending = 0;
    let missing = 0;
    let scoreSum = 0;
    let scoreCount = 0;

    for (const m of metrics) {
      const sub = activeAssignment.submissions[m.student.id] ?? {
        status: 'pending' as SubmissionStatus,
        score: null,
      };
      if (sub.status === 'submitted') submitted++;
      else if (sub.status === 'late') late++;
      else if (sub.status === 'missing') missing++;
      else pending++;

      if (sub.score !== null) {
        scoreSum += sub.score;
        scoreCount++;
      }
    }
    return {
      submitted,
      late,
      pending,
      missing,
      avg: scoreCount > 0 ? scoreSum / scoreCount : null,
    };
  }, [activeAssignment, metrics]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = onAddAssignment({
      groupId,
      title: title.trim(),
      category,
      dueDate,
      maxScore: Math.max(1, maxScore),
    });
    setSelectedId(id);
    setTitle('');
    setShowCreate(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {assignments.length > 0 && (
            <select
              aria-label="Seleccionar trabajo o actividad"
              value={activeAssignment?.id ?? ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3 py-1.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 max-w-md"
            >
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.category}: {a.title} ({a.dueDate})
                </option>
              ))}
            </select>
          )}
          {activeAssignment && (
            <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span>Escala: 0–{activeAssignment.maxScore}</span>
              <span aria-hidden="true">·</span>
              <span>
                Promedio:{' '}
                <strong className="text-slate-800 font-mono">
                  {stats.avg !== null ? stats.avg.toFixed(1) : '—'}
                </strong>
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Nuevo trabajo / entrega</span>
        </button>
      </div>

      {/* Create Assignment Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-blue-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <label className="block space-y-1 lg:col-span-2">
            <span className="text-xs font-medium text-slate-700">Título del trabajo</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Ensayo crítico o Problemario 2"
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Categoría</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AssignmentCategory)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Tarea">Tarea</option>
              <option value="Práctica">Práctica</option>
              <option value="Proyecto">Proyecto</option>
              <option value="Examen">Examen</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Fecha límite</span>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <div className="flex items-end gap-2">
            <label className="block space-y-1 w-24">
              <span className="text-xs font-medium text-slate-700">Pts máx.</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={maxScore}
                onChange={(e) => setMaxScore(Number(e.target.value) || 10)}
                className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
            >
              Crear
            </button>
          </div>
        </form>
      )}

      {!activeAssignment ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <p className="text-sm font-medium text-slate-800">
            No hay trabajos o tareas creadas para este grupo
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Crea una tarea, práctica o proyecto para registrar entregas y calificaciones.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          {/* Assignment summary strip */}
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">{activeAssignment.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Entrega: {activeAssignment.dueDate}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-emerald-700 font-medium">
                  {stats.submitted} a tiempo
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-amber-700 font-medium">
                  {stats.late} tardíos
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-red-700 font-medium">
                  {stats.missing} sin entregar
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-1">
                {activeAssignment.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onDeleteAssignment(activeAssignment.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Eliminar trabajo</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4 whitespace-nowrap">Matrícula</th>
                  <th className="py-2.5 px-4">Alumno</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Estado de entrega</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">
                    Calificación (/ {activeAssignment.maxScore})
                  </th>
                  <th className="py-2.5 px-4">Retroalimentación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {metrics.map((m) => {
                  const sub = activeAssignment.submissions[m.student.id] ?? {
                    status: 'pending' as SubmissionStatus,
                    score: null,
                    feedback: '',
                  };

                  return (
                    <tr key={m.student.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {m.student.matricula}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onSelectStudent(m.student.id)}
                            className="font-medium text-slate-900 hover:text-blue-700 text-left"
                          >
                            {m.student.fullName}
                          </button>
                          {m.failingRiskLevel !== 'ok' && (
                            <RiskStatusTag level={m.failingRiskLevel} kind="failing" compact />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1" role="group">
                          {(
                            [
                              {
                                id: 'submitted',
                                Icon: Check,
                                activeCls: 'bg-emerald-600 text-white border-emerald-600',
                              },
                              {
                                id: 'late',
                                Icon: Clock3,
                                activeCls: 'bg-amber-500 text-white border-amber-500',
                              },
                              {
                                id: 'pending',
                                Icon: Clock3,
                                activeCls: 'bg-slate-700 text-white border-slate-700',
                              },
                              {
                                id: 'missing',
                                Icon: XCircle,
                                activeCls: 'bg-red-600 text-white border-red-600',
                              },
                            ] as const
                          ).map(({ id, Icon, activeCls }) => {
                            const active = sub.status === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => {
                                  const nextScore =
                                    id === 'missing'
                                      ? 0
                                      : id === 'pending'
                                        ? null
                                        : sub.score;
                                  onUpdateSubmission(
                                    activeAssignment.id,
                                    m.student.id,
                                    id,
                                    nextScore,
                                  );
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap ${
                                  active
                                    ? activeCls
                                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                <Icon className="w-3 h-3" aria-hidden="true" />
                                <span>{SUBMISSION_STATUS_LABELS[id]}</span>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          max={activeAssignment.maxScore}
                          value={sub.score === null ? '' : sub.score}
                          placeholder="—"
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              onUpdateSubmission(
                                activeAssignment.id,
                                m.student.id,
                                sub.status,
                                null,
                              );
                              return;
                            }
                            const val = Math.min(
                              activeAssignment.maxScore,
                              Math.max(0, Number(raw)),
                            );
                            const nextStatus =
                              sub.status === 'pending' ? 'submitted' : sub.status;
                            onUpdateSubmission(
                              activeAssignment.id,
                              m.student.id,
                              nextStatus,
                              val,
                            );
                          }}
                          className="w-20 px-2.5 py-1 text-right text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </td>
                      <td className="py-3 px-4 min-w-[200px]">
                        <input
                          type="text"
                          value={sub.feedback ?? ''}
                          onChange={(e) =>
                            onUpdateSubmission(
                              activeAssignment.id,
                              m.student.id,
                              sub.status,
                              sub.score,
                              e.target.value,
                            )
                          }
                          placeholder="Comentario breve..."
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
      )}
    </div>
  );
}
