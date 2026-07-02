import type { AuctionStatus } from "../../types/auction.types";
import { cn } from "../../utils/cn";

const statusClasses: Record<AuctionStatus, string> = {
  SCHEDULED: "bg-blue-50 text-blue-700 ring-blue-200",
  LIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ENDED: "bg-slate-100 text-slate-600 ring-slate-200",
  CANCELLED: "bg-red-50 text-red-700 ring-red-200",
};

const AuctionStatusBadge = ({ status }: { status: AuctionStatus }) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1",
      statusClasses[status],
    )}
  >
    {status}
  </span>
);

export default AuctionStatusBadge;
