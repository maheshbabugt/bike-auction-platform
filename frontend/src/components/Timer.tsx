import { useEffect, useMemo, useState } from "react";
import { Clock3 } from "lucide-react";
import type { AuctionStatus } from "../types/auction.types";
import { cn } from "../utils/cn";
import { formatDate } from "../utils/formatDate";

const getRemainingLabel = (targetDate: string) => {
  const diff = new Date(targetDate).getTime() - Date.now();

  if (diff <= 0) {
    return "Time elapsed";
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h left`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }

  return `${minutes}m ${seconds}s left`;
};

type TimerProps = {
  endTime: string;
  startTime: string;
  status: AuctionStatus;
  compact?: boolean;
};

const Timer = ({ compact = false, endTime, startTime, status }: TimerProps) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTick((current) => current + 1);
    }, 1_000);

    return () => window.clearInterval(interval);
  }, []);

  const label = useMemo(() => {
    if (status === "CANCELLED") {
      return "Cancelled";
    }

    if (status === "ENDED") {
      return "Ended";
    }

    if (status === "SCHEDULED") {
      return `Starts ${getRemainingLabel(startTime)}`;
    }

    return getRemainingLabel(endTime);
  }, [endTime, startTime, status]);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700",
        status === "LIVE" && "bg-emerald-50 text-emerald-700",
        status === "SCHEDULED" && "bg-blue-50 text-blue-700",
        status === "ENDED" && "bg-slate-100 text-slate-600",
        status === "CANCELLED" && "bg-red-50 text-red-700",
        compact && "px-2.5 py-1.5 text-xs",
      )}
      title={`Starts ${formatDate(startTime)}; ends ${formatDate(endTime)}`}
    >
      <Clock3 aria-hidden className="size-4" />
      {label}
    </div>
  );
};

export default Timer;
