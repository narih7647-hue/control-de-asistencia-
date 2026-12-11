import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { RiskLevel } from '../types/academic';

interface RiskStatusTagProps {
  level: RiskLevel;
  kind?: 'attendance' | 'failing';
  compact?: boolean;
}

export function RiskStatusTag({
  level,
  kind = 'attendance',
  compact = false,
}: RiskStatusTagProps) {
  if (kind === 'failing') {
    if (level === 'critical') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-medium whitespace-nowrap shrink-0">
          <AlertOctagon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{compact ? 'Riesgo reprobación' : 'Riesgo de reprobación'}</span>
        </span>
      );
    }

    if (level === 'warning') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium whitespace-nowrap shrink-0">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{compact ? 'Alerta académica' : 'Alerta académica'}</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Al día</span>
      </span>
    );
  }

  if (level === 'critical') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-medium whitespace-nowrap shrink-0">
        <AlertOctagon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Riesgo inasistencia' : 'Riesgo de inasistencia'}</span>
      </span>
    );
  }

  if (level === 'warning') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Alerta asistencia' : 'Alerta preventiva'}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium whitespace-nowrap shrink-0">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Regular</span>
    </span>
  );
}
