import type { ReactNode } from "react";
import { SearchX } from "lucide-react";

const EmptyState = ({
  action,
  description = "There is nothing to show here yet.",
  title = "No results found",
}: {
  action?: ReactNode;
  description?: string;
  title?: string;
}) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm shadow-slate-950/5">
    <SearchX aria-hidden className="mx-auto mb-4 size-10 text-amber-500" />
    <h3 className="text-base font-semibold text-slate-950">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{description}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

export default EmptyState;
