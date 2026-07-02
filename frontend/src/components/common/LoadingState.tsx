import { Loader2 } from "lucide-react";

const LoadingState = ({ label = "Loading" }: { label?: string }) => (
  <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
    <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
      <Loader2 aria-hidden className="size-5 animate-spin text-amber-500" />
      {label}
    </div>
  </div>
);

export default LoadingState;
