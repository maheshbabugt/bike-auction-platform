import EmptyState from "../common/EmptyState";

const BidHistory = () => (
  <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5">
    <h2 className="text-lg font-semibold text-slate-950">Bid History</h2>
    <div className="mt-5">
      <EmptyState
        description="Live bid entries will appear here when Auction Details is wired to the API."
        title="No bids loaded"
      />
    </div>
  </section>
);

export default BidHistory;
