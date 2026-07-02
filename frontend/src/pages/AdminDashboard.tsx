import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bike, CalendarClock, CircleDollarSign, Gavel, ListChecks, Radio, TimerOff } from "lucide-react";
import { adminApi } from "../api/admin.api";
import AdminSectionHeader from "../components/admin/AdminSectionHeader";
import StatCard from "../components/admin/StatCard";
import { StatusBadge } from "../components/AuctionCard";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import LoadingState from "../components/common/LoadingState";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

const AdminDashboard = () => {
  const statsQuery = useQuery({
    queryKey: ["admin-dashboard-stats"],
    queryFn: async () => {
      const response = await adminApi.stats();
      return response.data.data;
    },
  });

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <AdminSectionHeader
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm shadow-amber-950/10 hover:bg-amber-400"
              to="/admin/bikes"
            >
              Manage Bikes
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-slate-950/10 hover:bg-slate-800"
              to="/admin/auctions"
            >
              Manage Auctions
            </Link>
          </div>
        }
        title="Admin Dashboard"
      />

      {statsQuery.isLoading ? <LoadingState label="Loading dashboard" /> : null}

      {statsQuery.isError ? (
        <ErrorState message={getApiErrorMessage(statsQuery.error, "Unable to load dashboard stats.")} />
      ) : null}

      {statsQuery.isSuccess ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={<Bike aria-hidden className="size-7" />} label="Total bikes" value={String(statsQuery.data.totalBikes)} />
            <StatCard icon={<Gavel aria-hidden className="size-7" />} label="Total auctions" value={String(statsQuery.data.totalAuctions)} />
            <StatCard icon={<Radio aria-hidden className="size-7" />} label="Live auctions" value={String(statsQuery.data.liveAuctions)} />
            <StatCard icon={<CircleDollarSign aria-hidden className="size-7" />} label="Total bids" value={String(statsQuery.data.totalBids)} />
            <StatCard icon={<CalendarClock aria-hidden className="size-7" />} label="Scheduled" value={String(statsQuery.data.scheduledAuctions)} />
            <StatCard icon={<ListChecks aria-hidden className="size-7" />} label="Ended" value={String(statsQuery.data.endedAuctions)} />
            <StatCard icon={<TimerOff aria-hidden className="size-7" />} label="Cancelled" value={String(statsQuery.data.cancelledAuctions)} />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <section className="rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="text-lg font-black text-slate-950">Recent Auctions</h2>
              </div>
              {statsQuery.data.recentAuctions.length === 0 ? (
                <div className="p-5">
                  <EmptyState title="No recent auctions" />
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {statsQuery.data.recentAuctions.map((auction) => (
                    <div className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_auto] sm:items-center" key={auction.id}>
                      <div>
                        <p className="font-bold text-slate-950">
                          {auction.bike ? `${auction.bike.brand} ${auction.bike.model}` : "Auction"}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {formatCurrency(auction.currentHighestBid)} · {formatDate(auction.startTime)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 sm:justify-end">
                        <StatusBadge status={auction.status} />
                        <Link className="text-sm font-bold text-amber-700 hover:text-amber-600" to={`/auctions/${auction.id}`}>
                          View
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="text-lg font-black text-slate-950">Recent Bids</h2>
              </div>
              {statsQuery.data.recentBids.length === 0 ? (
                <div className="p-5">
                  <EmptyState title="No recent bids" />
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {statsQuery.data.recentBids.map((bid) => (
                    <div className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_auto] sm:items-center" key={bid.id}>
                      <div>
                        <p className="font-bold text-slate-950">{bid.user?.name ?? "Bidder"}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          {bid.auction?.bike
                            ? `${bid.auction.bike.brand} ${bid.auction.bike.model}`
                            : "Auction"}{" "}
                          · {formatDate(bid.createdAt)}
                        </p>
                      </div>
                      <p className="text-lg font-black text-slate-950">{formatCurrency(bid.amount)}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}
    </section>
  );
};

export default AdminDashboard;
