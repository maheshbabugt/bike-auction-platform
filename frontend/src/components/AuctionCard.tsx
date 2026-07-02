import { Link } from "react-router-dom";
import { CalendarDays, Gauge, IndianRupee } from "lucide-react";
import type { Auction, AuctionStatus } from "../types/auction.types";
import { cn } from "../utils/cn";
import { formatCurrency } from "../utils/formatCurrency";
import BikeImage from "./BikeImage";
import Timer from "./Timer";

const statusClasses: Record<AuctionStatus, string> = {
  LIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  SCHEDULED: "bg-blue-50 text-blue-700 ring-blue-200",
  ENDED: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  CANCELLED: "bg-red-50 text-red-700 ring-red-200",
};

export const StatusBadge = ({ status }: { status: AuctionStatus }) => (
  <span
    className={cn(
      "inline-flex items-center rounded-full px-3 py-1 text-xs font-black ring-1",
      statusClasses[status],
    )}
  >
    {status}
  </span>
);

const AuctionCard = ({ auction }: { auction: Auction }) => {
  const bike = auction.bike;
  const title = bike ? `${bike.brand} ${bike.model}` : "Motorcycle auction";

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm shadow-slate-950/5 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-950/10">
      <div className="relative aspect-[4/3] bg-stone-100">
        <BikeImage
          alt={title}
          className="transition duration-300 group-hover:scale-[1.02]"
          iconClassName="size-14"
          src={bike?.imageUrl}
        />
        <div className="absolute left-4 top-4">
          <StatusBadge status={auction.status} />
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-slate-950">{title}</h2>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">
              {bike?.year ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden className="size-4" />
                  {bike.year}
                </span>
              ) : null}
              {bike?.condition ? (
                <span className="inline-flex items-center gap-1.5">
                  <Gauge aria-hidden className="size-4" />
                  {bike.condition}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="mt-5 grid gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Current highest bid
            </p>
            <p className="mt-1 flex items-center gap-1 text-2xl font-black text-slate-950">
              <IndianRupee aria-hidden className="size-5 text-amber-600" />
              {formatCurrency(auction.currentHighestBid)}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-500">Minimum increment</span>
            <span className="font-bold text-slate-800">
              {formatCurrency(auction.minimumIncrement)}
            </span>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Timer
            compact
            endTime={auction.endTime}
            startTime={auction.startTime}
            status={auction.status}
          />
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-slate-950/10 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
            to={`/auctions/${auction.id}`}
          >
            View Auction
          </Link>
        </div>
      </div>
    </article>
  );
};

export default AuctionCard;
