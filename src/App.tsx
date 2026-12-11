import {
  AlertTriangle,
  BookCheck,
  ClipboardCheck,
  Download,
  Menu,
  MessageSquareHeart,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AssignmentsView } from './components/AssignmentsView';
import { AttendanceView } from './components/AttendanceView';
import { DirectoryView } from './components/DirectoryView';
import { OverviewRiskView } from './components/OverviewRiskView';
import { ParticipationView } from './components/ParticipationView';
import { StudentDossierDrawer } from './components/StudentDossierDrawer';
import { useAcademicStore } from './store/useAcademicStore';
import { exportGroupMetricsCsv } from './utils/csvExport';
import { computeStudentMetrics } from './utils/riskEngine';

type ActiveTab =
  | 'overview'
  | 'attendance'
  | 'assignments'
  | 'participation'
  | 'directory';

const TAB_LABELS: Record<ActiveTab, string> = {
  overview: 'Resumen y Riesgos',
  attendance: 'Pase de Lista',
  assignments: 'Trabajos y Entregas',
  participation: 'Participación',
  directory: 'Directorio y Grupos',
};

export default function App() {
  const {
    state,
    activeGroup,
    setActiveGroupId,
    addGroup,
    updateRiskConfig,
    addStudent,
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
  } = useAcademicStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const groupStudents = useMemo(
    () =>
      state.students.filter(
        (s) => s.groupId === activeGroup.id && s.active,
      ),
    [state.students, activeGroup.id],
  );

  const groupSessions = useMemo(
    () => state.sessions.filter((s) => s.groupId === activeGroup.id),
    [state.sessions, activeGroup.id],
  );

  const groupAssignments = useMemo(
    () => state.assignments.filter((a) => a.groupId === activeGroup.id),
    [state.assignments, activeGroup.id],
  );

  const groupParticipations = useMemo(
    () => state.participations.filter((p) => p.groupId === activeGroup.id),
    [state.participations, activeGroup.id],
  );

  const groupFollowUps = useMemo(
    () => state.followUps.filter((f) => f.groupId === activeGroup.id),
    [state.followUps, activeGroup.id],
  );

  const studentMetrics = useMemo(
    () =>
      groupStudents.map((stu) =>
        computeStudentMetrics(
          stu,
          groupSessions,
          groupAssignments,
          groupParticipations,
          groupFollowUps,
          activeGroup.riskConfig,
        ),
      ),
    [
      groupStudents,
      groupSessions,
      groupAssignments,
      groupParticipations,
      groupFollowUps,
      activeGroup.riskConfig,
    ],
  );

  const criticalCount = useMemo(
    () =>
      studentMetrics.filter(
        (m) => m.riskLevel === 'critical' || m.failingRiskLevel === 'critical',
      ).length,
    [studentMetrics],
  );

  const selectedStudentMetrics = useMemo(
    () =>
      studentMetrics.find((m) => m.student.id === selectedStudentId) ?? null,
    [studentMetrics, selectedStudentId],
  );

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    Icon: typeof AlertTriangle;
    count?: number;
  }> = [
    {
      id: 'overview',
      label: 'Resumen y Riesgos',
      Icon: AlertTriangle,
      count: criticalCount > 0 ? criticalCount : undefined,
    },
    { id: 'attendance', label: 'Pase de Lista', Icon: ClipboardCheck },
    { id: 'assignments', label: 'Trabajos', Icon: BookCheck },
    { id: 'participation', label: 'Participación', Icon: MessageSquareHeart },
    { id: 'directory', label: 'Directorio', Icon: Users },
  ];

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
              AulaRegistro
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Group Selector */}
          <div className="space-y-1.5">
            <label
              htmlFor="sidebar-group-select"
              className="block text-xs font-medium text-slate-500"
            >
              Grupo activo
            </label>
            <select
              id="sidebar-group-select"
              value={activeGroup.id}
              onChange={(e) => setActiveGroupId(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {state.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.code} · {g.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 truncate">{activeGroup.schedule}</p>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Navegación principal" className="space-y-1">
            {navItems.map(({ id, label, Icon, count }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </span>
                  {count !== undefined && (
                    <span className="font-mono text-xs font-semibold text-red-700 tabular-nums shrink-0">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Summary */}
        <div className="p-5 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-700">{activeGroup.term}</p>
          <p className="tabular-nums">
            {groupStudents.length} alumnos · {groupSessions.length} sesiones
          </p>
          <p className="text-[11px] text-slate-400">
            Guardado automático local activo
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 truncate hidden sm:inline">
                {activeGroup.name}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-slate-900 truncate">
                {TAB_LABELS[activeTab]}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => exportGroupMetricsCsv(activeGroup, studentMetrics)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exportar CSV</span>
          </button>
        </header>

        {/* Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewRiskView
              group={activeGroup}
              metrics={studentMetrics}
              onSelectStudent={(id) => setSelectedStudentId(id)}
              onUpdateRiskConfig={(cfg) => updateRiskConfig(activeGroup.id, cfg)}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView
              key={activeGroup.id}
              groupId={activeGroup.id}
              sessions={groupSessions}
              metrics={studentMetrics}
              onCreateOrSelectSession={createOrSelectSession}
              onUpdateSessionTopic={updateSessionTopic}
              onSetAttendance={setAttendanceRecord}
              onMarkAll={markAllInSession}
              onDeleteSession={deleteSession}
              onSelectStudent={(id) => setSelectedStudentId(id)}
            />
          )}

          {activeTab === 'assignments' && (
            <AssignmentsView
              key={activeGroup.id}
              groupId={activeGroup.id}
              assignments={groupAssignments}
              metrics={studentMetrics}
              onAddAssignment={addAssignment}
              onUpdateSubmission={updateSubmission}
              onDeleteAssignment={deleteAssignment}
              onSelectStudent={(id) => setSelectedStudentId(id)}
            />
          )}

          {activeTab === 'participation' && (
            <ParticipationView
              key={activeGroup.id}
              groupId={activeGroup.id}
              metrics={studentMetrics}
              participations={groupParticipations}
              onAddParticipation={addParticipation}
              onDeleteParticipation={deleteParticipation}
              onSelectStudent={(id) => setSelectedStudentId(id)}
            />
          )}

          {activeTab === 'directory' && (
            <DirectoryView
              groups={state.groups}
              activeGroup={activeGroup}
              metrics={studentMetrics}
              onSelectGroup={setActiveGroupId}
              onAddGroup={addGroup}
              onAddStudent={addStudent}
              onRemoveStudent={removeStudent}
              onSelectStudent={(id) => setSelectedStudentId(id)}
              onResetDemoData={resetDemoData}
            />
          )}
        </main>
      </div>

      {/* Student Profile & Follow-up Drawer */}
      <StudentDossierDrawer
        metrics={selectedStudentMetrics}
        sessions={groupSessions}
        assignments={groupAssignments}
        participations={groupParticipations}
        followUps={groupFollowUps}
        onClose={() => setSelectedStudentId(null)}
        onAddFollowUp={addFollowUp}
      />
    </div>
  );
}
