import { MessageSquarePlus, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  ParticipationEntry,
  ParticipationType,
  StudentMetrics,
} from '../types/academic';
import { RiskStatusTag } from './RiskStatusTag';

interface ParticipationViewProps {
  groupId: string;
  metrics: StudentMetrics[];
  participations: ParticipationEntry[];
  onAddParticipation: (input: {
    groupId: string;
    studentId: string;
    date: string;
    points: 1 | 2 | 3;
    type: ParticipationType;
    note?: string;
  }) => void;
  onDeleteParticipation: (entryId: string) => void;
  onSelectStudent: (studentId: string) => void;
}

export function ParticipationView({
  groupId,
  metrics,
  participations,
  onAddParticipation,
  onDeleteParticipation,
  onSelectStudent,
}: ParticipationViewProps) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    () => metrics[0]?.student.id ?? '',
  );
  const [type, setType] = useState<ParticipationType>('Intervención');
  const [points, setPoints] = useState<1 | 2 | 3>(1);
  const [note, setNote] = useState('');

  const studentNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of metrics) {
      map.set(m.student.id, m.student.fullName);
    }
    return map;
  }, [metrics]);

  const maxPoints = useMemo(() => {
    return Math.max(1, ...metrics.map((m) => m.participationPoints));
  }, [metrics]);

  const sortedByPoints = useMemo(() => {
    return [...metrics].sort(
      (a, b) => b.participationPoints - a.participationPoints,
    );
  }, [metrics]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedStudentId || metrics[0]?.student.id;
    if (!targetId) return;
    onAddParticipation({
      groupId,
      studentId: targetId,
      date,
      points,
      type,
      note: note.trim() || undefined,
    });
    setNote('');
  };

  return (
    <div className="space-y-6">
      {/* Detailed Log Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Registrar participación en clase
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Documenta intervenciones, resoluciones en pizarra o aportes destacados con fecha y puntaje.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <label className="block space-y-1 lg:col-span-2">
            <span className="text-xs font-medium text-slate-700">Alumno</span>
            <select
              value={selectedStudentId || metrics[0]?.student.id || ''}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {metrics.map((m) => (
                <option key={m.student.id} value={m.student.id}>
                  {m.student.fullName} ({m.student.matricula})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Tipo</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ParticipationType)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="Intervención">Intervención (+1)</option>
              <option value="Resolución en pizarra">Resolución en pizarra (+2)</option>
              <option value="Debate / Exposición">Debate / Exposición (+2)</option>
              <option value="Aporte destacado">Aporte destacado (+3)</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Puntos</span>
            <select
              value={points}
              onChange={(e) => setPoints(Number(e.target.value) as 1 | 2 | 3)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md bg-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value={1}>+1 punto</option>
              <option value={2}>+2 puntos</option>
              <option value={3}>+3 puntos</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Fecha</span>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>

          <button
            type="submit"
            disabled={metrics.length === 0}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Registrar</span>
          </button>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-slate-700">Detalle u observación (opcional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej. Explicó correctamente el criterio de la segunda derivada frente al grupo."
            className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </label>
      </form>

      {/* Split Layout: Tally Table & Recent Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <section className="xl:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Acumulado por alumno y registro rápido
            </h3>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Fecha activa: {date}
            </span>
          </div>

          {metrics.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No hay alumnos en este grupo.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4">Alumno</th>
                    <th className="py-2.5 px-4 w-44">Distribución</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">Total</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">Suma rápida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {sortedByPoints.map((m) => (
                    <tr key={m.student.id} className="hover:bg-slate-50/80">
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
                        <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {m.participationCount} registro(s)
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-700 rounded-full"
                            style={{
                              width: `${Math.round((m.participationPoints / maxPoints) * 100)}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {m.participationPoints} pts
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {([1, 2] as const).map((pts) => (
                            <button
                              key={pts}
                              type="button"
                              onClick={() =>
                                onAddParticipation({
                                  groupId,
                                  studentId: m.student.id,
                                  date,
                                  points: pts,
                                  type: pts === 1 ? 'Intervención' : 'Resolución en pizarra',
                                })
                              }
                              className="inline-flex items-center gap-0.5 px-2 py-1 text-xs font-mono font-medium text-slate-700 bg-slate-100 hover:bg-blue-700 hover:text-white rounded transition-colors"
                              title={`Sumar +${pts} punto(s) el ${date}`}
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              <span>{pts}</span>
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Bitácora reciente ({participations.length})
            </h3>
          </div>
          {participations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Aún no se han registrado participaciones en este grupo.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
              {participations.map((entry) => (
                <li key={entry.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                      <span>{entry.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-blue-700">+{entry.points} pts</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 mt-0.5 truncate">
                      {studentNameMap.get(entry.studentId) ?? 'Alumno'}
                    </p>
                    <p className="text-xs text-slate-600">{entry.type}</p>
                    {entry.note && (
                      <p className="text-xs text-slate-500 mt-1">{entry.note}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteParticipation(entry.id)}
                    className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded transition-colors shrink-0"
                    title="Eliminar registro"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
