import type { ReactNode } from "react";

const AdminSectionHeader = ({
  action,
  eyebrow = "Admin",
  title,
}: {
  action?: ReactNode;
  eyebrow?: string;
  title: string;
}) => (
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p className="text-sm font-bold uppercase tracking-wide text-amber-600">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">{title}</h1>
    </div>
    {action ? <div>{action}</div> : null}
  </div>
);

export default AdminSectionHeader;
