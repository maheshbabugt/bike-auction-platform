import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Gavel, History, Trophy, WalletCards } from "lucide-react";
import { bidApi } from "../api/bid.api";
import StatCard from "../components/admin/StatCard";
import { StatusBadge } from "../components/AuctionCard";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import LoadingState from "../components/common/LoadingState";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

const BuyerDashboard = () => {
  const { user } = useAuth();
  const bidsQuery = useQuery({
    queryKey: ["my-bids"],
    queryFn: async () => {
      const response = await bidApi.myBids();
      return response.data.data.bids;
    },
  });

  const bids = bidsQuery.data ?? [];
  const participatedAuctionIds = new Set(bids.map((bid) => bid.auctionId));
  const highestActiveBidCount = bids.filter(
    (bid) =>
      bid.auction?.status === "LIVE" &&
      Number(bid.amount) === Number(bid.auction.currentHighestBid),
  ).length;
  const wonAuctionIds = new Set(
    bids
      .filter((bid) => bid.auction?.status === "ENDED" && bid.auction.winnerUserId === user?.id)
      .map((bid) => bid.auctionId),
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wide text-amber-600">Buyer workspace</p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">Buyer Dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Track your bidding activity and return to auctions that matter.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<WalletCards aria-hidden className="size-7" />} label="Total bids placed" value={String(bids.length)} />
        <StatCard icon={<History aria-hidden className="size-7" />} label="Auctions participated" value={String(participatedAuctionIds.size)} />
        <StatCard icon={<Gavel aria-hidden className="size-7" />} label="Highest active bids" value={String(highestActiveBidCount)} />
        <StatCard icon={<Trophy aria-hidden className="size-7" />} label="Won auctions" value={String(wonAuctionIds.size)} />
      </div>

      <div className="mt-8">
        {bidsQuery.isLoading ? <LoadingState label="Loading your bids" /> : null}

        {bidsQuery.isError ? (
          <ErrorState message={getApiErrorMessage(bidsQuery.error, "Unable to load your bid history.")} />
        ) : null}

        {bidsQuery.isSuccess && bids.length === 0 ? (
          <EmptyState
            action={
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-amber-950/10 hover:bg-amber-400"
                to="/auctions"
              >
                Browse auctions
              </Link>
            }
            description="Your bids will appear here after you join a live auction."
            title="No bids yet"
          />
        ) : null}

        {bidsQuery.isSuccess && bids.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
            <div className="hidden grid-cols-[1.5fr_0.8fr_0.9fr_0.9fr_1fr_0.6fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-600 lg:grid">
              <span>Bike</span>
              <span>Status</span>
              <span>My bid</span>
              <span>Current highest</span>
              <span>Bid time</span>
              <span className="text-right">Action</span>
            </div>
            <div className="divide-y divide-slate-100">
              {bids.map((bid) => {
                const auction = bid.auction;
                const bike = auction?.bike;
                const title = bike ? `${bike.brand} ${bike.model}` : "Motorcycle auction";

                return (
                  <div
                    className="grid gap-4 px-5 py-4 lg:grid-cols-[1.5fr_0.8fr_0.9fr_0.9fr_1fr_0.6fr] lg:items-center"
                    key={bid.id}
                  >
                    <div>
                      <p className="font-bold text-slate-950">{title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {bike?.year ? `${bike.year} · ` : null}
                        {bike?.condition ?? "Condition pending"}
                      </p>
                    </div>
                    <div>{auction ? <StatusBadge status={auction.status} /> : <span className="text-sm text-slate-500">Unknown</span>}</div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500 lg:hidden">My bid</p>
                      <p className="font-black text-slate-950">{formatCurrency(bid.amount)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500 lg:hidden">Current highest</p>
                      <p className="font-black text-slate-950">
                        {auction ? formatCurrency(auction.currentHighestBid) : "-"}
                      </p>
                    </div>
                    <div className="text-sm text-slate-600">{formatDate(bid.createdAt)}</div>
                    <div className="lg:text-right">
                      {auction ? (
                        <Link
                          className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                          to={`/auctions/${auction.id}`}
                        >
                          View
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default BuyerDashboard;
