import type { ReactNode } from "react";

const StatCard = ({
  icon,
  label,
  value,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
}) => (
  <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5">
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
      </div>
      {icon ? <div className="text-amber-600">{icon}</div> : null}
    </div>
  </article>
);

export default StatCard;
