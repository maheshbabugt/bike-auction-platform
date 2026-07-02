import { Clock3 } from "lucide-react";

const CountdownTimer = ({ label = "Auction timing pending" }: { label?: string }) => (
  <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
    <Clock3 aria-hidden className="size-4 text-amber-600" />
    {label}
  </div>
);

export default CountdownTimer;
