import { FolderPlus, RotateCcw, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { CourseGroup, Student, StudentMetrics } from '../types/academic';
import { RiskStatusTag } from './RiskStatusTag';

interface DirectoryViewProps {
  groups: CourseGroup[];
  activeGroup: CourseGroup;
  metrics: StudentMetrics[];
  onSelectGroup: (groupId: string) => void;
  onAddGroup: (input: Omit<CourseGroup, 'id'>) => void;
  onAddStudent: (input: Omit<Student, 'id' | 'active'>) => void;
  onRemoveStudent: (studentId: string) => void;
  onSelectStudent: (studentId: string) => void;
  onResetDemoData: () => void;
}

export function DirectoryView({
  groups,
  activeGroup,
  metrics,
  onSelectGroup,
  onAddGroup,
  onAddStudent,
  onRemoveStudent,
  onSelectStudent,
  onResetDemoData,
}: DirectoryViewProps) {
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupCode, setGroupCode] = useState('');
  const [groupSchedule, setGroupSchedule] = useState('');

  const [matricula, setMatricula] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [guardianContact, setGuardianContact] = useState('');

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || !groupCode.trim()) return;
    onAddGroup({
      name: groupName.trim(),
      code: groupCode.trim().toUpperCase(),
      term: 'Ciclo 2026-2',
      schedule: groupSchedule.trim() || 'Horario por definir',
      riskConfig: {
        minAttendancePct: 80,
        tardiesPerAbsence: 3,
        consecutiveAbsencesCritical: 3,
        countExcusedAsPresent: true,
        minAssignmentsPct: 60,
        minPassingGradePct: 60,
        minParticipationPoints: 1,
      },
    });
    setGroupName('');
    setGroupCode('');
    setGroupSchedule('');
    setShowGroupForm(false);
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !matricula.trim()) return;
    onAddStudent({
      groupId: activeGroup.id,
      matricula: matricula.trim(),
      fullName: fullName.trim(),
      email:
        email.trim() ||
        `${matricula.trim().toLowerCase()}@instituto.edu.mx`,
      guardianContact: guardianContact.trim() || undefined,
    });
    setMatricula('');
    setFullName('');
    setEmail('');
    setGuardianContact('');
  };

  return (
    <div className="space-y-6">
      {/* Courses / Groups Strip */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Grupos y asignaturas registradas
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cambia de grupo o crea una nueva asignatura con sus propias reglas de asistencia.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGroupForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
            >
              <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Nuevo grupo</span>
            </button>
            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restaurar ejemplo</span>
            </button>
          </div>
        </div>

        {showGroupForm && (
          <form
            onSubmit={handleCreateGroup}
            className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Nombre del grupo</span>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Ej. Álgebra Lineal · 1°C"
                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Clave</span>
              <input
                type="text"
                required
                value={groupCode}
                onChange={(e) => setGroupCode(e.target.value)}
                placeholder="Ej. ALG-103"
                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-700">Horario</span>
              <input
                type="text"
                value={groupSchedule}
                onChange={(e) => setGroupSchedule(e.target.value)}
                placeholder="Ej. Mar · Jue 11:00–12:30"
                className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
            >
              Crear grupo
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {groups.map((grp) => {
            const isSelected = grp.id === activeGroup.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => onSelectGroup(grp.id)}
                className={`text-left p-4 rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-blue-700 bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-500">
                  <span>{grp.code}</span>
                  <span>{grp.term}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">{grp.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{grp.schedule}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Add Student Form */}
      <form
        onSubmit={handleCreateStudent}
        className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
      >
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Inscribir alumno en {activeGroup.name}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Matrícula / ID</span>
            <input
              type="text"
              required
              value={matricula}
              onChange={(e) => setMatricula(e.target.value)}
              placeholder="Ej. 2026-0192"
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="block space-y-1 lg:col-span-2">
            <span className="text-xs font-medium text-slate-700">Nombre completo</span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nombre y apellidos"
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-700">Correo institucional</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alumno@instituto.edu.mx"
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Agregar alumno</span>
          </button>
        </div>
        <label className="block space-y-1 max-w-md">
          <span className="text-xs font-medium text-slate-700">Contacto de tutor o emergencia (opcional)</span>
          <input
            type="text"
            value={guardianContact}
            onChange={(e) => setGuardianContact(e.target.value)}
            placeholder="Ej. Nombre del tutor · Teléfono"
            className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </label>
      </form>

      {/* Roster Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Lista de alumnos ({metrics.length})
          </h3>
        </div>
        {metrics.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Este grupo no tiene alumnos todavía. Utiliza el formulario superior para inscribirlos.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4 whitespace-nowrap">Matrícula</th>
                  <th className="py-2.5 px-4">Alumno</th>
                  <th className="py-2.5 px-4">Contacto tutor</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Estado</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {metrics.map((m) => (
                  <tr key={m.student.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {m.student.matricula}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(m.student.id)}
                        className="font-medium text-slate-900 hover:text-blue-700 text-left"
                      >
                        {m.student.fullName}
                      </button>
                      <div className="text-xs text-slate-500">{m.student.email}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {m.student.guardianContact || '—'}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1.5">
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
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onRemoveStudent(m.student.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Dar de baja</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
