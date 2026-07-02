import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  Gauge,
  History,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { auctionApi } from "../api/auction.api";
import { bikeApi } from "../api/bike.api";
import AuctionCard, { StatusBadge } from "../components/AuctionCard";
import BikeImage from "../components/BikeImage";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import LoadingState from "../components/common/LoadingState";
import { useAuth } from "../context/AuthContext";
import type { Auction } from "../types/auction.types";
import type { Bike as BikeType } from "../types/bike.types";
import { formatCurrency } from "../utils/formatCurrency";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { getRoleRedirect } from "../utils/getRoleRedirect";

const trustFeatures = [
  {
    icon: ShieldCheck,
    title: "Verified listings",
    description: "Structured bike details keep each lot easy to inspect before bidding.",
  },
  {
    icon: Radio,
    title: "Real-time bidding",
    description: "Live auction rooms update as bids, starts, and endings happen.",
  },
  {
    icon: History,
    title: "Transparent bid history",
    description: "Auction activity is visible with bidder names, amounts, and time.",
  },
  {
    icon: Gauge,
    title: "Admin-managed auctions",
    description: "Inventory, auction lifecycle, and bid review stay under admin control.",
  },
];

const selectHeroAuction = (auctions: Auction[]) =>
  auctions.find((auction) => auction.status === "LIVE") ?? auctions[0];

const getBikeAuction = (bike: BikeType, auctions: Auction[]) =>
  auctions.find((auction) => auction.bikeId === bike.id);

const isDisplayableInventoryBike = (bike: BikeType) => {
  const imageUrl = bike.imageUrl?.trim();
  const isTestFixture =
    bike.registrationNumber.startsWith("TST-") ||
    (bike.description ?? "").toLowerCase().includes("integration test");

  return Boolean(imageUrl) && !/^https?:\/\/example\.com\//i.test(imageUrl ?? "") && !isTestFixture;
};

const HeroAuctionPanel = ({ auction }: { auction?: Auction }) => {
  if (!auction) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-950/8">
        <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
          <BikeImage alt="Auction inventory" iconClassName="size-14" />
        </div>
        <p className="mt-5 text-sm font-bold uppercase tracking-wide text-amber-700">
          Auction inventory
        </p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">No active lots yet</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          New verified motorcycles can be added from the admin console and scheduled for auction.
        </p>
      </div>
    );
  }

  const bike = auction.bike;
  const title = bike ? `${bike.brand} ${bike.model}` : "Featured auction";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-950/8">
      <div className="relative aspect-[4/3] bg-slate-100">
        <BikeImage alt={title} iconClassName="size-14" loading="eager" src={bike?.imageUrl} />
        <div className="absolute left-4 top-4">
          <StatusBadge status={auction.status} />
        </div>
      </div>
      <div className="p-6">
        <p className="text-sm font-bold uppercase tracking-wide text-amber-700">
          Featured auction
        </p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">{title}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Current bid
            </p>
            <p className="mt-1 text-xl font-black text-slate-950">
              {formatCurrency(auction.currentHighestBid)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Minimum increment
            </p>
            <p className="mt-1 text-xl font-black text-slate-950">
              {formatCurrency(auction.minimumIncrement)}
            </p>
          </div>
        </div>
        <Link
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-500 hover:text-slate-950"
          to={`/auctions/${auction.id}`}
        >
          View auction
        </Link>
      </div>
    </div>
  );
};

const BikeListingCard = ({
  auction,
  bike,
}: {
  auction?: Auction;
  bike: BikeType;
}) => (
  <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
    <div className="aspect-[4/3] bg-slate-100">
      <BikeImage alt={`${bike.brand} ${bike.model}`} src={bike.imageUrl} />
    </div>
    <div className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-black text-slate-950">
            {bike.brand} {bike.model}
          </h3>
          <p className="mt-1 text-sm text-slate-500">{bike.registrationNumber}</p>
        </div>
        {auction ? (
          <StatusBadge status={auction.status} />
        ) : (
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700">
            Not yet scheduled
          </span>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays aria-hidden className="size-4" />
          {bike.year}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Gauge aria-hidden className="size-4" />
          {bike.condition}
        </span>
        <span>{bike.kmsDriven.toLocaleString("en-IN")} km</span>
        <span className="font-bold text-slate-950">{formatCurrency(bike.basePrice)}</span>
      </div>
      {auction ? (
        <Link
          className="mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 hover:border-slate-950"
          to={`/auctions/${auction.id}`}
        >
          Open auction
        </Link>
      ) : (
        <p className="mt-5 rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600">
          Upcoming listing
        </p>
      )}
    </div>
  </article>
);

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const auctionsQuery = useQuery({
    queryKey: ["home-auctions"],
    queryFn: async () => {
      const response = await auctionApi.list({ limit: 100 });
      return response.data.data.items;
    },
  });
  const bikesQuery = useQuery({
    queryKey: ["home-bikes"],
    queryFn: async () => {
      const response = await bikeApi.list({ limit: 100 });
      return response.data.data.items;
    },
  });

  const auctions = auctionsQuery.data ?? [];
  const bikes = bikesQuery.data ?? [];
  const featuredAuction = selectHeroAuction(auctions);
  const featuredAuctions = auctions.slice(0, 6);
  const recentBikes = bikes.filter(isDisplayableInventoryBike).slice(0, 6);
  const liveAuctions = auctions.filter((auction) => auction.status === "LIVE").length;
  const endedAuctions = auctions.filter((auction) => auction.status === "ENDED").length;
  const totalBids = auctions.reduce((total, auction) => total + (auction._count?.bids ?? 0), 0);

  const primaryCta = user?.role === "ADMIN" ? "Open Admin Dashboard" : "Browse Auctions";
  const primaryHref = user?.role === "ADMIN" ? "/admin" : "/auctions";
  const secondaryCta = !isAuthenticated
    ? "Create Account"
    : user?.role === "ADMIN"
      ? "Manage Auctions"
      : "Continue Bidding";
  const secondaryHref = !isAuthenticated
    ? "/register"
    : user?.role === "ADMIN"
      ? "/admin/auctions"
      : getRoleRedirect(user?.role ?? "BUYER");

  const stats = [
    { label: "Live auctions", value: liveAuctions },
    { label: "Bikes listed", value: bikes.length },
    { label: "Bids placed", value: totalBids },
    { label: "Ended auctions", value: endedAuctions },
  ];

  return (
    <div className="bg-stone-50 text-slate-950">
      <section className="border-b border-stone-200 bg-stone-100">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_0.85fr] lg:px-8 lg:py-16">
          <div className="self-center">
            <p className="text-sm font-black uppercase tracking-wide text-amber-700">
              Verified Used Motorcycle Auctions
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-normal text-slate-950 sm:text-5xl">
              Find your next ride through live, transparent auctions
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              RideBid brings verified used motorcycles, real-time bidding, and clear auction
              records into one focused marketplace for serious buyers.
            </p>
            {isAuthenticated && user ? (
              <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
                Welcome back, {user.name}
              </p>
            ) : null}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
                to={primaryHref}
              >
                {primaryCta} <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-900 hover:border-slate-950"
                to={secondaryHref}
              >
                {secondaryCta}
              </Link>
            </div>
          </div>
          <HeroAuctionPanel auction={featuredAuction} />
        </div>
      </section>

      <section className="border-b border-stone-200 bg-white py-8">
        <div className="mx-auto grid w-full max-w-7xl gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((stat) => (
            <div
              className="rounded-2xl border border-stone-200 bg-stone-50 p-5"
              key={stat.label}
            >
              <p className="text-3xl font-black text-slate-950">{stat.value}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-amber-700">
                Featured auctions
              </p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">Active and scheduled lots</h2>
            </div>
            <Link className="text-sm font-bold text-slate-700 hover:text-slate-950" to="/auctions">
              Browse all auctions
            </Link>
          </div>

          {auctionsQuery.isLoading ? <LoadingState label="Loading featured auctions" /> : null}
          {auctionsQuery.isError ? (
            <ErrorState message={getApiErrorMessage(auctionsQuery.error, "Unable to load auctions right now.")} />
          ) : null}
          {auctionsQuery.isSuccess && featuredAuctions.length > 0 ? (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {featuredAuctions.map((auction) => (
                  <AuctionCard auction={auction} key={auction.id} />
                ))}
              </div>
              {featuredAuctions.length < 6 ? (
                <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
                  More verified motorcycles are being prepared for auction.
                </div>
              ) : null}
            </>
          ) : null}
          {auctionsQuery.isSuccess && featuredAuctions.length === 0 ? (
            <EmptyState
              description="Verified motorcycles will appear here once an admin schedules auctions."
              title="No auctions scheduled yet"
            />
          ) : null}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white py-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7">
            <p className="text-sm font-black uppercase tracking-wide text-amber-700">
              Recently listed bikes
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Inventory being prepared for auction</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Bikes can exist in inventory before they are attached to a live or scheduled auction.
            </p>
          </div>

          {bikesQuery.isLoading ? <LoadingState label="Loading listed bikes" /> : null}
          {bikesQuery.isError ? (
            <ErrorState message={getApiErrorMessage(bikesQuery.error, "Unable to load bikes right now.")} />
          ) : null}
          {bikesQuery.isSuccess && recentBikes.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {recentBikes.map((bike) => (
                <BikeListingCard
                  auction={getBikeAuction(bike, auctions)}
                  bike={bike}
                  key={bike.id}
                />
              ))}
            </div>
          ) : null}
          {bikesQuery.isSuccess && recentBikes.length === 0 ? (
            <EmptyState
              description="Newly added bikes will appear here as marketplace inventory."
              title="No bikes listed yet"
            />
          ) : null}
        </div>
      </section>

      <section className="bg-stone-50 py-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 max-w-2xl">
            <p className="text-sm font-black uppercase tracking-wide text-amber-700">
              Auction house standards
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">A cleaner way to buy used motorcycles</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {trustFeatures.map((feature) => (
              <article
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-slate-950/5"
                key={feature.title}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-stone-100 text-slate-800">
                  <feature.icon aria-hidden className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-black text-slate-950">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
