import { UserCircle } from "lucide-react";
import type { Bid } from "../types/bid.types";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import EmptyState from "./common/EmptyState";

type BidHistoryProps = {
  bids: Bid[];
  highlightLatest?: boolean;
};

const BidHistory = ({ bids, highlightLatest = false }: BidHistoryProps) => {
  if (bids.length === 0) {
    return (
      <EmptyState
        description="Bid activity will appear here as soon as buyers place bids."
        title="No bids yet"
      />
    );
  }

  return (
    <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {bids.map((bid, index) => (
        <div
          className={[
            "flex items-center justify-between gap-4 p-4",
            highlightLatest && index === 0 ? "bg-amber-50" : "bg-white",
          ].join(" ")}
          key={bid.id}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <UserCircle aria-hidden className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-950">
                {bid.user?.name ?? "Bidder"}
              </p>
              <p className="text-xs text-slate-500">{formatDate(bid.createdAt)}</p>
            </div>
          </div>
          <p className="shrink-0 text-base font-black text-slate-950">
            {formatCurrency(bid.amount)}
          </p>
        </div>
      ))}
    </div>
  );
};

export default BidHistory;
