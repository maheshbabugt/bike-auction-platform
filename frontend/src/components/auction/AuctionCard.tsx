import { Bike as BikeIcon, IndianRupee } from "lucide-react";
import type { Auction } from "../../types/auction.types";
import { formatCurrency } from "../../utils/formatCurrency";
import AuctionStatusBadge from "./AuctionStatusBadge";

const AuctionCard = ({ auction }: { auction: Auction }) => (
  <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5">
    <div className="mb-5 flex items-start justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
          <BikeIcon aria-hidden className="size-5" />
        </span>
        <div>
          <h3 className="font-semibold text-slate-950">
            {auction.bike ? `${auction.bike.brand} ${auction.bike.model}` : "Motorcycle auction"}
          </h3>
          <p className="text-sm text-slate-500">Lot #{auction.id.slice(0, 8)}</p>
        </div>
      </div>
      <AuctionStatusBadge status={auction.status} />
    </div>
    <div className="flex items-center gap-2 text-2xl font-black text-slate-950">
      <IndianRupee aria-hidden className="size-5 text-amber-600" />
      {formatCurrency(auction.currentHighestBid || auction.startingPrice)}
    </div>
    <p className="mt-2 text-sm text-slate-500">Current highest bid</p>
  </article>
);

export default AuctionCard;
