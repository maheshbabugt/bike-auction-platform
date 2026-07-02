import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Gauge, IndianRupee, Info, Radio, Route, Trophy } from "lucide-react";
import { auctionApi } from "../api/auction.api";
import { StatusBadge } from "../components/AuctionCard";
import BikeImage from "../components/BikeImage";
import BidHistory from "../components/BidHistory";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import Input from "../components/common/Input";
import LoadingState from "../components/common/LoadingState";
import Timer from "../components/Timer";
import { useAuth } from "../context/AuthContext";
import { connectSocket, disconnectSocket } from "../socket/socket";
import type { Auction } from "../types/auction.types";
import type { Bid, BidPlacedPayload } from "../types/bid.types";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

type AuctionEndedPayload = {
  auctionId: string;
  status: "ENDED";
  winnerUserId: string | null;
  winningBid: number | null;
};

type AuctionStatusPayload = {
  auctionId: string;
  status: "LIVE" | "CANCELLED";
};

const numberValue = (value: number | string | undefined) => Number(value ?? 0);

const AuctionDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [amount, setAmount] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [highlightLatest, setHighlightLatest] = useState(false);
  const [now, setNow] = useState(Date.now());

  const auctionQuery = useQuery({
    enabled: Boolean(id),
    queryKey: ["auction", id],
    queryFn: async () => {
      const response = await auctionApi.getById(id as string);
      return response.data.data.auction;
    },
  });

  useEffect(() => {
    if (auctionQuery.data) {
      setAuction(auctionQuery.data);
      setBids(auctionQuery.data.bids ?? []);
    }
  }, [auctionQuery.data]);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!id) {
      return undefined;
    }

    const socket = connectSocket();

    const handleBidPlaced = (payload: BidPlacedPayload) => {
      if (payload.auctionId !== id) {
        return;
      }

      setAuction((current) =>
        current
          ? {
              ...current,
              currentHighestBid: payload.amount,
            }
          : current,
      );
      setBids((current) => [
        {
          id: `socket-${payload.userId}-${payload.createdAt}-${payload.amount}`,
          amount: payload.amount,
          auctionId: payload.auctionId,
          userId: payload.userId,
          user: {
            id: payload.userId,
            name: payload.bidderName,
          },
          createdAt: payload.createdAt,
        },
        ...current,
      ]);
      setHighlightLatest(true);
      window.setTimeout(() => setHighlightLatest(false), 1_600);
    };

    const handleAuctionStarted = (payload: AuctionStatusPayload) => {
      if (payload.auctionId === id) {
        setAuction((current) => (current ? { ...current, status: "LIVE" } : current));
      }
    };

    const handleAuctionEnded = (payload: AuctionEndedPayload) => {
      if (payload.auctionId !== id) {
        return;
      }

      setAuction((current) =>
        current
          ? {
              ...current,
              currentHighestBid: payload.winningBid ?? current.currentHighestBid,
              status: "ENDED",
              winnerUserId: payload.winnerUserId,
            }
          : current,
      );
    };

    const handleAuctionCancelled = (payload: AuctionStatusPayload) => {
      if (payload.auctionId === id) {
        setAuction((current) => (current ? { ...current, status: "CANCELLED" } : current));
      }
    };

    socket.emit("join_auction", { auctionId: id });
    socket.on("bid_placed", handleBidPlaced);
    socket.on("auction_started", handleAuctionStarted);
    socket.on("auction_ended", handleAuctionEnded);
    socket.on("auction_cancelled", handleAuctionCancelled);

    return () => {
      socket.emit("leave_auction", { auctionId: id });
      socket.off("bid_placed", handleBidPlaced);
      socket.off("auction_started", handleAuctionStarted);
      socket.off("auction_ended", handleAuctionEnded);
      socket.off("auction_cancelled", handleAuctionCancelled);
      disconnectSocket();
    };
  }, [id]);

  const minimumBid = useMemo(() => {
    if (!auction) {
      return 0;
    }

    return numberValue(auction.currentHighestBid) + numberValue(auction.minimumIncrement);
  }, [auction]);

  const bidAmount = Number(amount);
  const hasAuctionEndedByTime = auction ? now > new Date(auction.endTime).getTime() : false;
  const bidDisabledReason = useMemo(() => {
    if (!auction) {
      return "Auction is not available.";
    }

    if (!isAuthenticated) {
      return "Log in as a buyer to place a bid.";
    }

    if (user?.role === "ADMIN") {
      return "Admins cannot place bids.";
    }

    if (auction.status !== "LIVE") {
      return "Bidding is only available for live auctions.";
    }

    if (hasAuctionEndedByTime) {
      return "This auction has ended.";
    }

    if (!amount || Number.isNaN(bidAmount)) {
      return "Enter a bid amount.";
    }

    if (bidAmount < minimumBid) {
      return `Bid must be at least ${formatCurrency(minimumBid)}.`;
    }

    return null;
  }, [amount, auction, bidAmount, hasAuctionEndedByTime, isAuthenticated, minimumBid, user?.role]);

  const handleBidSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!auction || bidDisabledReason) {
      setFeedback({ type: "error", message: bidDisabledReason ?? "Bid cannot be placed." });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      await auctionApi.placeBid(auction.id, bidAmount);
      setAuction((current) =>
        current
          ? {
              ...current,
              currentHighestBid: bidAmount,
            }
          : current,
      );
      setAmount("");
      setFeedback({ type: "success", message: "Bid placed successfully." });
    } catch (error) {
      setFeedback({
        type: "error",
        message: getApiErrorMessage(error, "Unable to place bid. Please try again."),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (auctionQuery.isLoading) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingState label="Loading auction details" />
      </section>
    );
  }

  if (auctionQuery.isError) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState message={getApiErrorMessage(auctionQuery.error, "Unable to load this auction.")} />
      </section>
    );
  }

  if (!auction) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState title="Auction not found" />
      </section>
    );
  }

  const bike = auction.bike;
  const title = bike ? `${bike.brand} ${bike.model}` : "Motorcycle auction";

  return (
    <section className="bg-slate-100">
      <div className="bg-slate-950 text-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link className="text-sm font-semibold text-slate-300 hover:text-white" to="/auctions">
            Back to auctions
          </Link>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-wide text-amber-300">
                <Radio aria-hidden className="size-4" />
                Auction room
              </p>
              <h1 className="mt-2 text-4xl font-black text-white">{title}</h1>
            </div>
            <StatusBadge status={auction.status} />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/8">
            <div className="relative aspect-[16/9] bg-slate-900">
              <BikeImage
                alt={title}
                fallbackClassName="bg-slate-900 text-slate-300"
                iconClassName="size-16"
                loading="eager"
                src={bike?.imageUrl}
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/85 to-transparent" />
            </div>
            <div className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h1 className="text-3xl font-black text-slate-950">{title}</h1>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm font-medium text-slate-600">
                    {bike?.year ? <span>{bike.year}</span> : null}
                    {bike?.kmsDriven ? (
                      <span className="inline-flex items-center gap-1">
                        <Route aria-hidden className="size-4" />
                        {bike.kmsDriven.toLocaleString("en-IN")} km
                      </span>
                    ) : null}
                    {bike?.fuelType ? <span>{bike.fuelType}</span> : null}
                    {bike?.condition ? (
                      <span className="inline-flex items-center gap-1">
                        <Gauge aria-hidden className="size-4" />
                        {bike.condition}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
              {bike?.description ? (
                <p className="mt-6 text-sm leading-6 text-slate-600">{bike.description}</p>
              ) : null}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Starting price</p>
                  <p className="mt-2 font-black text-slate-950">{formatCurrency(auction.startingPrice)}</p>
                </div>
                <div className="rounded-lg bg-amber-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Current highest</p>
                  <p className="mt-2 font-black text-slate-950">{formatCurrency(auction.currentHighestBid)}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Minimum increment</p>
                  <p className="mt-2 font-black text-slate-950">{formatCurrency(auction.minimumIncrement)}</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                <p>
                  <span className="font-bold text-slate-900">Starts:</span> {formatDate(auction.startTime)}
                </p>
                <p>
                  <span className="font-bold text-slate-900">Ends:</span> {formatDate(auction.endTime)}
                </p>
              </div>
              <div className="mt-6">
                <Timer endTime={auction.endTime} startTime={auction.startTime} status={auction.status} />
              </div>
              {auction.status === "ENDED" ? (
                <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  <div className="flex items-start gap-3">
                    <Trophy aria-hidden className="mt-0.5 size-5" />
                    <p>
                      Winner:{" "}
                      <span className="font-bold">
                        {auction.winner?.name ?? auction.winnerUserId ?? "No winning bidder"}
                      </span>
                      {auction.currentHighestBid ? ` at ${formatCurrency(auction.currentHighestBid)}` : null}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </article>

          <section>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-xl font-black text-slate-950">Bid History</h2>
              <span className="text-sm font-semibold text-slate-500">{bids.length} bids</span>
            </div>
            <BidHistory bids={bids} highlightLatest={highlightLatest} />
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-950/8 lg:sticky lg:top-24">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <IndianRupee aria-hidden className="size-5" />
            </span>
            <div>
              <h2 className="font-black text-slate-950">Place Bid</h2>
              <p className="text-sm text-slate-500">Minimum bid: {formatCurrency(minimumBid)}</p>
            </div>
          </div>
          {feedback ? (
            <div
              className={[
                "mb-4 rounded-lg border px-4 py-3 text-sm font-medium",
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700",
              ].join(" ")}
            >
              <div className="flex items-start gap-2">
                {feedback.type === "success" ? (
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4" />
                ) : (
                  <Info aria-hidden className="mt-0.5 size-4" />
                )}
                {feedback.message}
              </div>
            </div>
          ) : null}
          <form className="space-y-4" onSubmit={handleBidSubmit}>
            <Input
              label="Bid amount"
              min={0}
              name="amount"
              onChange={(event) => setAmount(event.target.value)}
              placeholder={String(minimumBid)}
              type="number"
              value={amount}
            />
            {bidDisabledReason ? (
              <p className="text-sm font-medium text-slate-500">{bidDisabledReason}</p>
            ) : null}
            <Button
              className="w-full"
              disabled={Boolean(bidDisabledReason)}
              isLoading={isSubmitting}
              type="submit"
            >
              Place Bid
            </Button>
          </form>
        </aside>
      </div>
      </div>
    </section>
  );
};

export default AuctionDetails;
