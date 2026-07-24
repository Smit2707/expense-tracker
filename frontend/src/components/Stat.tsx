import { ReactNode } from "react";

export const Stat = ({
  label, value, hint, icon, onClick,
}: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; onClick?: () => void }) => (
  <div 
    className={`card-p ${onClick ? "cursor-pointer hover:bg-slate-50 transition-colors" : ""}`}
    onClick={onClick}
    role={onClick ? "button" : undefined}
    tabIndex={onClick ? 0 : undefined}
  >
    <div className="flex items-center justify-between">
      <div className="text-xs uppercase tracking-wide text-muted">{label}</div>
      {icon && <div className="text-muted">{icon}</div>}
    </div>
    <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</div>
    {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
  </div>
);
