import { AlertTriangle } from "lucide-react";

const ErrorState = ({
  message = "Something went wrong. Please try again.",
}: {
  message?: string;
}) => (
  <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900 shadow-sm shadow-red-950/5">
    <div className="flex items-start gap-3">
      <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  </div>
);

export default ErrorState;
