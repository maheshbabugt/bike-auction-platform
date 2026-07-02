import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Radio, Search, ShieldCheck, Timer } from "lucide-react";
import { auctionApi } from "../api/auction.api";
import AuctionCard from "../components/AuctionCard";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import LoadingState from "../components/common/LoadingState";
import type { AuctionStatus } from "../types/auction.types";
import { cn } from "../utils/cn";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

const filters: Array<AuctionStatus | "ALL"> = [
  "ALL",
  "LIVE",
  "SCHEDULED",
  "ENDED",
  "CANCELLED",
];

const filterButtonClass = (isActive: boolean) =>
  cn(
    "min-h-11 shrink-0 rounded-xl border px-5 text-sm font-black shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-amber-500/25",
    isActive
      ? "border-amber-500 bg-amber-500 text-slate-950 shadow-amber-500/25 hover:bg-amber-400"
      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950",
  );

const Auctions = () => {
  const [status, setStatus] = useState<AuctionStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");

  const auctionsQuery = useQuery({
    queryKey: ["auctions", status, search],
    queryFn: async () => {
      const response = await auctionApi.list({
        limit: 100,
        search: search.trim() || undefined,
        status: status === "ALL" ? undefined : status,
      });

      return response.data.data.items;
    },
  });

  return (
    <section className="bg-slate-100">
      <div className="bg-slate-950 text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-amber-300">
                Live marketplace
              </p>
              <h1 className="mt-2 text-4xl font-black text-white">Auctions</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Browse motorcycle auctions, compare current bids, and jump into live rooms.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[460px]">
              {[
                { icon: Radio, label: "Live rooms" },
                { icon: Timer, label: "Timed lots" },
                { icon: ShieldCheck, label: "Verified data" },
              ].map((item) => (
                <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4" key={item.label}>
                  <item.icon aria-hidden className="size-5 text-amber-300" />
                  <p className="mt-2 text-sm font-bold text-white">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full max-w-md" htmlFor="auction-search">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            />
            <input
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-950 shadow-sm outline-none placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15"
              id="auction-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search brand or model"
              type="search"
              value={search}
            />
          </label>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                aria-pressed={status === filter}
                className={filterButtonClass(status === filter)}
                key={filter}
                onClick={() => setStatus(filter)}
                type="button"
              >
                {filter === "ALL" ? "All" : filter}
              </button>
            ))}
          </div>
        </div>

        {auctionsQuery.isLoading ? <LoadingState label="Loading auctions" /> : null}

        {auctionsQuery.isError ? (
          <ErrorState message={getApiErrorMessage(auctionsQuery.error, "Unable to load auctions right now.")} />
        ) : null}

        {auctionsQuery.isSuccess && auctionsQuery.data.length === 0 ? (
          <EmptyState
            description="Try a different status filter or search term."
            title="No auctions found"
          />
        ) : null}

        {auctionsQuery.isSuccess && auctionsQuery.data.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {auctionsQuery.data.map((auction) => (
              <AuctionCard auction={auction} key={auction.id} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default Auctions;
