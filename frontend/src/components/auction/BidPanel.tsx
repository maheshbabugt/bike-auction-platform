import { Gavel } from "lucide-react";
import Button from "../common/Button";
import Input from "../common/Input";

const BidPanel = () => (
  <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5">
    <div className="mb-5 flex items-center gap-3">
      <span className="flex size-11 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
        <Gavel aria-hidden className="size-5" />
      </span>
      <div>
        <h2 className="font-semibold text-slate-950">Place Bid</h2>
        <p className="text-sm text-slate-500">Bidding logic arrives in the auction detail build.</p>
      </div>
    </div>
    <div className="space-y-4">
      <Input label="Bid amount" min={0} name="amount" placeholder="125000" type="number" />
      <Button className="w-full" disabled>
        Bidding not wired yet
      </Button>
    </div>
  </aside>
);

export default BidPanel;
