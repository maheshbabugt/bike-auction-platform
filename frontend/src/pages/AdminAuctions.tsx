import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Gavel, Play, Plus, Square, X } from "lucide-react";
import { auctionApi } from "../api/auction.api";
import { bikeApi } from "../api/bike.api";
import AdminSectionHeader from "../components/admin/AdminSectionHeader";
import { StatusBadge } from "../components/AuctionCard";
import BidHistory from "../components/BidHistory";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import Input from "../components/common/Input";
import LoadingState from "../components/common/LoadingState";
import Select from "../components/common/Select";
import type { Auction } from "../types/auction.types";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

type AuctionFormState = {
  bikeId: string;
  startingPrice: string;
  minimumIncrement: string;
  startTime: string;
  endTime: string;
};

type AuctionFormErrors = Partial<Record<keyof AuctionFormState | "form", string>>;

const emptyForm: AuctionFormState = {
  bikeId: "",
  startingPrice: "",
  minimumIncrement: "",
  startTime: "",
  endTime: "",
};

const validateAuctionForm = (form: AuctionFormState) => {
  const errors: AuctionFormErrors = {};
  const startingPrice = Number(form.startingPrice);
  const minimumIncrement = Number(form.minimumIncrement);

  if (!form.bikeId) errors.bikeId = "Bike is required.";
  if (!Number.isFinite(startingPrice) || startingPrice <= 0) {
    errors.startingPrice = "Starting price must be greater than 0.";
  }
  if (!Number.isFinite(minimumIncrement) || minimumIncrement <= 0) {
    errors.minimumIncrement = "Minimum increment must be greater than 0.";
  }
  if (!form.startTime) errors.startTime = "Start time is required.";
  if (!form.endTime) errors.endTime = "End time is required.";
  if (form.startTime && form.endTime && new Date(form.startTime) >= new Date(form.endTime)) {
    errors.endTime = "End time must be after start time.";
  }

  return errors;
};

const AdminAuctions = () => {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<AuctionFormState>(emptyForm);
  const [errors, setErrors] = useState<AuctionFormErrors>({});
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedBidAuction, setSelectedBidAuction] = useState<Auction | null>(null);

  const auctionsQuery = useQuery({
    queryKey: ["admin-auctions"],
    queryFn: async () => {
      const response = await auctionApi.list({ limit: 100 });
      return response.data.data.items;
    },
  });

  const bikesQuery = useQuery({
    queryKey: ["admin-auction-bike-options"],
    queryFn: async () => {
      const response = await bikeApi.list({ limit: 100 });
      return response.data.data.items;
    },
  });

  const bidsQuery = useQuery({
    enabled: Boolean(selectedBidAuction),
    queryKey: ["admin-auction-bids", selectedBidAuction?.id],
    queryFn: async () => {
      const response = await auctionApi.getBids(selectedBidAuction?.id as string);
      return response.data.data.bids;
    },
  });

  const createAuction = useMutation({
    mutationFn: () =>
      auctionApi.create({
        bikeId: form.bikeId,
        startingPrice: Number(form.startingPrice),
        minimumIncrement: Number(form.minimumIncrement),
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-auctions"] }),
        queryClient.invalidateQueries({ queryKey: ["auctions"] }),
        queryClient.invalidateQueries({ queryKey: ["home-auctions"] }),
      ]);
      setMessage({ type: "success", text: "Auction created successfully." });
      setIsFormOpen(false);
      setForm(emptyForm);
      setErrors({});
    },
    onError: (error) => {
      setErrors({
        form: getApiErrorMessage(error, "Unable to create auction. Please check the details."),
      });
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({ action, auctionId }: { action: "start" | "end" | "cancel"; auctionId: string }) => {
      if (action === "start") return auctionApi.start(auctionId);
      if (action === "end") return auctionApi.end(auctionId);
      return auctionApi.cancel(auctionId);
    },
    onSuccess: async (_response, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-auctions"] }),
        queryClient.invalidateQueries({ queryKey: ["auctions"] }),
        queryClient.invalidateQueries({ queryKey: ["home-auctions"] }),
      ]);
      setMessage({ type: "success", text: `Auction ${variables.action} action completed.` });
    },
    onError: (error) => {
      setMessage({
        type: "error",
        text: getApiErrorMessage(error, "Auction action failed."),
      });
    },
  });

  function updateField<K extends keyof AuctionFormState>(key: K, value: AuctionFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateAuctionForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    createAuction.mutate();
  }

  function runAction(auction: Auction, action: "start" | "end" | "cancel") {
    const needsConfirm = action === "end" || action === "cancel";
    const confirmed = !needsConfirm || window.confirm(`${action.toUpperCase()} this auction?`);

    if (confirmed) {
      actionMutation.mutate({ action, auctionId: auction.id });
    }
  }

  const auctions = auctionsQuery.data ?? [];
  const bikes = bikesQuery.data ?? [];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <AdminSectionHeader
        action={<Button icon={<Plus aria-hidden className="size-4" />} onClick={() => setIsFormOpen(true)}>Create Auction</Button>}
        title="Admin Auctions"
      />

      {message ? (
        <div
          className={[
            "mb-6 rounded-lg border px-4 py-3 text-sm font-semibold",
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700",
          ].join(" ")}
        >
          {message.text}
        </div>
      ) : null}

      {isFormOpen ? (
        <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-black text-slate-950">Create Auction</h2>
            <Button aria-label="Close form" className="size-11 px-0" onClick={() => setIsFormOpen(false)} variant="ghost">
              <X aria-hidden className="size-5" />
            </Button>
          </div>
          {errors.form ? (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {errors.form}
            </div>
          ) : null}
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <Select error={errors.bikeId} label="Bike" name="bikeId" onChange={(event) => updateField("bikeId", event.target.value)} value={form.bikeId}>
              <option value="">Select bike</option>
              {bikes.map((bike) => (
                <option key={bike.id} value={bike.id}>
                  {bike.brand} {bike.model} · {bike.registrationNumber}
                </option>
              ))}
            </Select>
            <Input error={errors.startingPrice} label="Starting Price" name="startingPrice" onChange={(event) => updateField("startingPrice", event.target.value)} type="number" value={form.startingPrice} />
            <Input error={errors.minimumIncrement} label="Minimum Increment" name="minimumIncrement" onChange={(event) => updateField("minimumIncrement", event.target.value)} type="number" value={form.minimumIncrement} />
            <Input error={errors.startTime} label="Start Time" name="startTime" onChange={(event) => updateField("startTime", event.target.value)} type="datetime-local" value={form.startTime} />
            <Input error={errors.endTime} label="End Time" name="endTime" onChange={(event) => updateField("endTime", event.target.value)} type="datetime-local" value={form.endTime} />
            <div className="flex flex-col gap-3 md:col-span-2 sm:flex-row">
              <Button isLoading={createAuction.isPending} type="submit">Create Auction</Button>
              <Button onClick={() => setIsFormOpen(false)} variant="ghost">Cancel</Button>
            </div>
          </form>
        </section>
      ) : null}

      {auctionsQuery.isLoading || bikesQuery.isLoading ? <LoadingState label="Loading auctions" /> : null}
      {auctionsQuery.isError ? (
        <ErrorState message={getApiErrorMessage(auctionsQuery.error, "Unable to load auctions.")} />
      ) : null}
      {auctionsQuery.isSuccess && auctions.length === 0 ? (
        <EmptyState action={<Button onClick={() => setIsFormOpen(true)}>Create first auction</Button>} title="No auctions yet" />
      ) : null}
      {auctionsQuery.isSuccess && auctions.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
          <div className="hidden grid-cols-[1.3fr_0.7fr_0.9fr_1fr_1fr_1.1fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-600 xl:grid">
            <span>Bike</span>
            <span>Status</span>
            <span>Highest Bid</span>
            <span>Start Time</span>
            <span>End Time</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-slate-100">
            {auctions.map((auction) => (
              <div className="grid gap-4 px-5 py-4 xl:grid-cols-[1.3fr_0.7fr_0.9fr_1fr_1fr_1.1fr] xl:items-center" key={auction.id}>
                <div>
                  <p className="font-bold text-slate-950">
                    {auction.bike ? `${auction.bike.brand} ${auction.bike.model}` : "Auction"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">Increment {formatCurrency(auction.minimumIncrement)}</p>
                </div>
                <div><StatusBadge status={auction.status} /></div>
                <p className="font-black text-slate-950">{formatCurrency(auction.currentHighestBid)}</p>
                <p className="text-sm text-slate-600">{formatDate(auction.startTime)}</p>
                <p className="text-sm text-slate-600">{formatDate(auction.endTime)}</p>
                <div className="flex flex-wrap gap-2 xl:justify-end">
                  {auction.status === "SCHEDULED" ? (
                    <Button className="size-10 px-0" isLoading={actionMutation.isPending} onClick={() => runAction(auction, "start")} variant="ghost">
                      <Play aria-hidden className="size-4" />
                    </Button>
                  ) : null}
                  {auction.status === "LIVE" || auction.status === "SCHEDULED" ? (
                    <>
                      <Button className="size-10 px-0" isLoading={actionMutation.isPending} onClick={() => runAction(auction, "end")} variant="ghost">
                        <Square aria-hidden className="size-4" />
                      </Button>
                      <Button className="size-10 px-0" isLoading={actionMutation.isPending} onClick={() => runAction(auction, "cancel")} variant="danger">
                        <X aria-hidden className="size-4" />
                      </Button>
                    </>
                  ) : null}
                  <Button className="size-10 px-0" onClick={() => setSelectedBidAuction(auction)} variant="ghost">
                    <Gavel aria-hidden className="size-4" />
                  </Button>
                  <Link className="inline-flex size-10 items-center justify-center rounded-lg bg-slate-900 text-white hover:bg-slate-800" to={`/auctions/${auction.id}`}>
                    <Eye aria-hidden className="size-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {selectedBidAuction ? (
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-950">Auction Bids</h2>
              <p className="mt-1 text-sm text-slate-500">
                {selectedBidAuction.bike
                  ? `${selectedBidAuction.bike.brand} ${selectedBidAuction.bike.model}`
                  : selectedBidAuction.id}
              </p>
            </div>
            <Button className="size-11 px-0" onClick={() => setSelectedBidAuction(null)} variant="ghost">
              <X aria-hidden className="size-5" />
            </Button>
          </div>
          {bidsQuery.isLoading ? <LoadingState label="Loading bids" /> : null}
          {bidsQuery.isError ? (
            <ErrorState message={getApiErrorMessage(bidsQuery.error, "Unable to load bids.")} />
          ) : null}
          {bidsQuery.isSuccess ? <BidHistory bids={bidsQuery.data} /> : null}
        </section>
      ) : null}
    </section>
  );
};

export default AdminAuctions;
