import type {
  AcademicState,
  Assignment,
  AttendanceSession,
  AttendanceStatus,
  FollowUpNote,
  ParticipationEntry,
  Student,
} from '../types/academic';

const g1Students: Student[] = [
  {
    id: 'stu-101',
    groupId: 'grp-mat301',
    matricula: '2026-0104',
    fullName: 'Sofía Mendoza Villalobos',
    email: 'sofia.mendoza@instituto.edu.mx',
    guardianContact: 'Lucía Villalobos · 55 4120 8891',
    notes: 'Excelente desempeño en cálculo simbólico; sin incidencias.',
    active: true,
  },
  {
    id: 'stu-102',
    groupId: 'grp-mat301',
    matricula: '2026-0118',
    fullName: 'Mateo Herrera Campos',
    email: 'mateo.herrera@instituto.edu.mx',
    guardianContact: 'Carlos Herrera · 55 3918 2204',
    notes: 'Reportó traslado laboral en turno matutino hace dos semanas.',
    active: true,
  },
  {
    id: 'stu-103',
    groupId: 'grp-mat301',
    matricula: '2026-0122',
    fullName: 'Valentina Ríos Ortega',
    email: 'valentina.rios@instituto.edu.mx',
    guardianContact: 'Elena Ortega · 55 2890 4512',
    active: true,
  },
  {
    id: 'stu-104',
    groupId: 'grp-mat301',
    matricula: '2026-0135',
    fullName: 'Diego Salgado Navarro',
    email: 'diego.salgado@instituto.edu.mx',
    guardianContact: 'Martha Navarro · 55 7712 0394',
    notes: 'Requiere seguimiento cercano en entregas y asistencia de lunes.',
    active: true,
  },
  {
    id: 'stu-105',
    groupId: 'grp-mat301',
    matricula: '2026-0141',
    fullName: 'Camila Fuentes Paredes',
    email: 'camila.fuentes@instituto.edu.mx',
    guardianContact: 'Jorge Fuentes · 55 6044 1982',
    active: true,
  },
  {
    id: 'stu-106',
    groupId: 'grp-mat301',
    matricula: '2026-0149',
    fullName: 'Sebastián Cruz Delgado',
    email: 'sebastian.cruz@instituto.edu.mx',
    guardianContact: 'Rosa Delgado · 55 9182 3340',
    notes: 'Acumulación de retardos recurrentes en primera hora.',
    active: true,
  },
  {
    id: 'stu-107',
    groupId: 'grp-mat301',
    matricula: '2026-0156',
    fullName: 'Renata Jiménez Mora',
    email: 'renata.jimenez@instituto.edu.mx',
    guardianContact: 'Héctor Jiménez · 55 5541 7209',
    active: true,
  },
  {
    id: 'stu-108',
    groupId: 'grp-mat301',
    matricula: '2026-0163',
    fullName: 'Emiliano Torres Aguilar',
    email: 'emiliano.torres@instituto.edu.mx',
    guardianContact: 'Patricia Aguilar · 55 8310 6645',
    notes: 'Tres inasistencias seguidas en las últimas sesiones.',
    active: true,
  },
  {
    id: 'stu-109',
    groupId: 'grp-mat301',
    matricula: '2026-0170',
    fullName: 'Mariana Vázquez Soto',
    email: 'mariana.vazquez@instituto.edu.mx',
    guardianContact: 'Luis Vázquez · 55 4490 1123',
    active: true,
  },
  {
    id: 'stu-110',
    groupId: 'grp-mat301',
    matricula: '2026-0184',
    fullName: 'Andrés León Bautista',
    email: 'andres.leon@instituto.edu.mx',
    guardianContact: 'Silvia Bautista · 55 3019 8842',
    active: true,
  },
];

const g2Students: Student[] = [
  {
    id: 'stu-201',
    groupId: 'grp-fis204',
    matricula: '2026-0201',
    fullName: 'Luciana Morales Chávez',
    email: 'luciana.morales@instituto.edu.mx',
    guardianContact: 'Alberto Morales · 55 2104 9981',
    active: true,
  },
  {
    id: 'stu-202',
    groupId: 'grp-fis204',
    matricula: '2026-0215',
    fullName: 'Gael Ramírez Ibarra',
    email: 'gael.ramirez@instituto.edu.mx',
    guardianContact: 'Claudia Ibarra · 55 6712 4031',
    notes: 'Ausencias frecuentes en prácticas de laboratorio.',
    active: true,
  },
  {
    id: 'stu-203',
    groupId: 'grp-fis204',
    matricula: '2026-0228',
    fullName: 'Ximena Domínguez Silva',
    email: 'ximena.dominguez@instituto.edu.mx',
    guardianContact: 'Raúl Domínguez · 55 5193 7710',
    active: true,
  },
  {
    id: 'stu-204',
    groupId: 'grp-fis204',
    matricula: '2026-0234',
    fullName: 'Nicolás Medina Guzmán',
    email: 'nicolas.medina@instituto.edu.mx',
    guardianContact: 'Verónica Guzmán · 55 9034 1152',
    active: true,
  },
];

const g1Dates: Array<{ date: string; topic: string }> = [
  { date: '2026-11-11', topic: 'Encuadre del curso y funciones reales' },
  { date: '2026-11-13', topic: 'Límites gráficos y aproximación numérica' },
  { date: '2026-11-16', topic: 'Propiedades algebraicas de los límites' },
  { date: '2026-11-18', topic: 'Límites laterales e indeterminaciones' },
  { date: '2026-11-20', topic: 'Continuidad puntual y discontinuidades' },
  { date: '2026-11-23', topic: 'Razón de cambio promedio e instantánea' },
  { date: '2026-11-25', topic: 'Definición formal de derivada' },
  { date: '2026-11-27', topic: 'Reglas básicas de derivación' },
  { date: '2026-11-30', topic: 'Regla del producto y del cociente' },
  { date: '2026-12-02', topic: 'Regla de la cadena aplicada' },
  { date: '2026-12-04', topic: 'Derivación implícita y tasas relacionadas' },
  { date: '2026-12-07', topic: 'Máximos, mínimos y criterio de 1ª derivada' },
  { date: '2026-12-09', topic: 'Concavidad y optimización aplicada' },
];

// Pattern matrix for group 1 (13 sessions)
const g1Patterns: Record<string, AttendanceStatus[]> = {
  'stu-101': ['present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present'],
  'stu-102': ['present', 'absent', 'present', 'absent', 'tardy', 'absent', 'present', 'absent', 'present', 'absent', 'present', 'present', 'absent'], // 6/13 absent -> 53.8% (CRITICAL)
  'stu-103': ['present', 'present', 'tardy', 'present', 'present', 'present', 'present', 'present', 'excused', 'present', 'present', 'present', 'present'],
  'stu-104': ['present', 'absent', 'present', 'present', 'absent', 'present', 'absent', 'present', 'present', 'present', 'absent', 'present', 'present'], // 4/13 absent -> 69.2% (CRITICAL)
  'stu-105': ['present', 'present', 'present', 'present', 'tardy', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present'],
  'stu-106': ['tardy', 'present', 'tardy', 'present', 'tardy', 'present', 'absent', 'tardy', 'present', 'tardy', 'tardy', 'present', 'present'], // 1 absent + 6 tardy (=2 abs) -> 3/13 -> 76.9% (CRITICAL by tardies)
  'stu-107': ['present', 'present', 'present', 'absent', 'present', 'present', 'present', 'present', 'present', 'absent', 'present', 'present', 'present'], // 2/13 -> 84.6% (WARNING - within 5% of 80%)
  'stu-108': ['present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present', 'absent', 'absent', 'absent'], // 3/13 + 3 consecutive -> 76.9% (CRITICAL)
  'stu-109': ['present', 'present', 'present', 'present', 'present', 'excused', 'present', 'present', 'present', 'present', 'present', 'present', 'present'],
  'stu-110': ['present', 'present', 'absent', 'present', 'present', 'present', 'present', 'tardy', 'present', 'present', 'present', 'absent', 'present'], // 2/13 -> 84.6% (WARNING)
};

const g1Sessions: AttendanceSession[] = g1Dates.map((d, idx) => {
  const records: AttendanceSession['records'] = {};
  for (const stu of g1Students) {
    const status = g1Patterns[stu.id]?.[idx] ?? 'present';
    records[stu.id] = {
      status,
      note:
        status === 'excused'
          ? 'Comprobante médico entregado en coordinación.'
          : undefined,
    };
  }
  return {
    id: `ses-mat-${idx + 1}`,
    groupId: 'grp-mat301',
    date: d.date,
    topic: d.topic,
    records,
  };
});

const g2Dates: Array<{ date: string; topic: string }> = [
  { date: '2026-11-17', topic: 'Cinemática en una dimensión y gráficas v-t' },
  { date: '2026-11-24', topic: 'Leyes de Newton y diagramas de cuerpo libre' },
  { date: '2026-12-01', topic: 'Práctica de laboratorio: fricción estática' },
  { date: '2026-12-08', topic: 'Trabajo, potencia y conservación de energía' },
];

const g2Patterns: Record<string, AttendanceStatus[]> = {
  'stu-201': ['present', 'present', 'present', 'present'],
  'stu-202': ['present', 'absent', 'absent', 'present'], // 50% (CRITICAL)
  'stu-203': ['present', 'tardy', 'present', 'present'],
  'stu-204': ['present', 'present', 'present', 'absent'], // 75% (CRITICAL)
};

const g2Sessions: AttendanceSession[] = g2Dates.map((d, idx) => {
  const records: AttendanceSession['records'] = {};
  for (const stu of g2Students) {
    records[stu.id] = { status: g2Patterns[stu.id]?.[idx] ?? 'present' };
  }
  return {
    id: `ses-fis-${idx + 1}`,
    groupId: 'grp-fis204',
    date: d.date,
    topic: d.topic,
    records,
  };
});

const assignments: Assignment[] = [
  {
    id: 'asg-1',
    groupId: 'grp-mat301',
    title: 'Problemario 1: Límites y continuidad',
    category: 'Tarea',
    dueDate: '2026-11-20',
    maxScore: 10,
    submissions: {
      'stu-101': { status: 'submitted', score: 9.8 },
      'stu-102': { status: 'missing', score: 0, feedback: 'No entregó en plataforma ni en físico.' },
      'stu-103': { status: 'submitted', score: 9.0 },
      'stu-104': { status: 'late', score: 7.0, feedback: 'Entregado 2 días después.' },
      'stu-105': { status: 'submitted', score: 9.5 },
      'stu-106': { status: 'submitted', score: 8.2 },
      'stu-107': { status: 'submitted', score: 8.8 },
      'stu-108': { status: 'submitted', score: 8.0 },
      'stu-109': { status: 'submitted', score: 9.4 },
      'stu-110': { status: 'late', score: 7.5 },
    },
  },
  {
    id: 'asg-2',
    groupId: 'grp-mat301',
    title: 'Práctica de derivadas algebraicas',
    category: 'Práctica',
    dueDate: '2026-12-01',
    maxScore: 10,
    submissions: {
      'stu-101': { status: 'submitted', score: 10 },
      'stu-102': { status: 'late', score: 6.5 },
      'stu-103': { status: 'submitted', score: 9.2 },
      'stu-104': { status: 'missing', score: 0 },
      'stu-105': { status: 'submitted', score: 9.0 },
      'stu-106': { status: 'late', score: 7.2 },
      'stu-107': { status: 'submitted', score: 8.5 },
      'stu-108': { status: 'submitted', score: 7.8 },
      'stu-109': { status: 'submitted', score: 9.6 },
      'stu-110': { status: 'submitted', score: 8.4 },
    },
  },
  {
    id: 'asg-3',
    groupId: 'grp-mat301',
    title: 'Proyecto aplicado: Optimización de costos',
    category: 'Proyecto',
    dueDate: '2026-12-09',
    maxScore: 100,
    submissions: {
      'stu-101': { status: 'submitted', score: 98 },
      'stu-102': { status: 'missing', score: 0 },
      'stu-103': { status: 'submitted', score: 91 },
      'stu-104': { status: 'missing', score: 0 },
      'stu-105': { status: 'submitted', score: 94 },
      'stu-106': { status: 'pending', score: null },
      'stu-107': { status: 'submitted', score: 87 },
      'stu-108': { status: 'missing', score: 0, feedback: 'Ausente durante semana de entrega.' },
      'stu-109': { status: 'submitted', score: 95 },
      'stu-110': { status: 'submitted', score: 82 },
    },
  },
  {
    id: 'asg-4',
    groupId: 'grp-fis204',
    title: 'Reporte de Laboratorio 1: Fricción',
    category: 'Práctica',
    dueDate: '2026-12-05',
    maxScore: 10,
    submissions: {
      'stu-201': { status: 'submitted', score: 9.5 },
      'stu-202': { status: 'missing', score: 0 },
      'stu-203': { status: 'submitted', score: 8.9 },
      'stu-204': { status: 'late', score: 7.5 },
    },
  },
];

const participations: ParticipationEntry[] = [
  { id: 'par-1', groupId: 'grp-mat301', studentId: 'stu-101', date: '2026-11-18', points: 2, type: 'Resolución en pizarra', note: 'Resolvió límite trigonométrico paso a paso.' },
  { id: 'par-2', groupId: 'grp-mat301', studentId: 'stu-105', date: '2026-11-23', points: 2, type: 'Debate / Exposición', note: 'Explicó interpretación geométrica de la secante.' },
  { id: 'par-3', groupId: 'grp-mat301', studentId: 'stu-103', date: '2026-11-27', points: 1, type: 'Intervención', note: 'Identificó error de signo en ejemplo.' },
  { id: 'par-4', groupId: 'grp-mat301', studentId: 'stu-109', date: '2026-12-02', points: 3, type: 'Aporte destacado', note: 'Demostración alternativa con regla de la cadena.' },
  { id: 'par-5', groupId: 'grp-mat301', studentId: 'stu-101', date: '2026-12-07', points: 2, type: 'Resolución en pizarra', note: 'Trazado de puntos críticos.' },
  { id: 'par-6', groupId: 'grp-mat301', studentId: 'stu-107', date: '2026-12-09', points: 1, type: 'Intervención' },
  { id: 'par-7', groupId: 'grp-mat301', studentId: 'stu-110', date: '2026-12-09', points: 2, type: 'Resolución en pizarra' },
  { id: 'par-8', groupId: 'grp-fis204', studentId: 'stu-201', date: '2026-12-01', points: 2, type: 'Debate / Exposición', note: 'Análisis de incertidumbre experimental.' },
];

const followUps: FollowUpNote[] = [
  {
    id: 'fol-1',
    groupId: 'grp-mat301',
    studentId: 'stu-102',
    date: '2026-12-03',
    actionType: 'Contacto con tutor',
    summary: 'Se envió correo y mensaje al tutor informando 5 inasistencias acumuladas y riesgo de pérdida de derecho a examen.',
  },
  {
    id: 'fol-2',
    groupId: 'grp-mat301',
    studentId: 'stu-108',
    date: '2026-12-09',
    actionType: 'Aviso a alumno',
    summary: 'Se notificó por correo institucional tras acumular 3 faltas consecutivas.',
  },
];

export const INITIAL_SEED_STATE: AcademicState = {
  groups: [
    {
      id: 'grp-mat301',
      name: 'Cálculo Diferencial · 3°A',
      code: 'MAT-301',
      term: 'Ciclo 2026-2',
      schedule: 'Lun · Mié · Vie · 08:00–09:30',
      riskConfig: {
        minAttendancePct: 80,
        tardiesPerAbsence: 3,
        consecutiveAbsencesCritical: 3,
        countExcusedAsPresent: true,
        minAssignmentsPct: 60,
        minPassingGradePct: 60,
        minParticipationPoints: 1,
      },
    },
    {
      id: 'grp-fis204',
      name: 'Física Aplicada · 2°B',
      code: 'FIS-204',
      term: 'Ciclo 2026-2',
      schedule: 'Mar · 10:00–12:00',
      riskConfig: {
        minAttendancePct: 80,
        tardiesPerAbsence: 3,
        consecutiveAbsencesCritical: 3,
        countExcusedAsPresent: true,
        minAssignmentsPct: 60,
        minPassingGradePct: 60,
        minParticipationPoints: 1,
      },
    },
  ],
  activeGroupId: 'grp-mat301',
  students: [...g1Students, ...g2Students],
  sessions: [...g1Sessions, ...g2Sessions],
  assignments,
  participations,
  followUps,
};
