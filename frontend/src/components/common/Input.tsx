import type { InputHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

const Input = ({ className, error, id, label, ...props }: InputProps) => {
  const inputId = id ?? props.name;

  return (
    <label className="block space-y-2" htmlFor={inputId}>
      {label ? <span className="text-sm font-medium text-slate-700">{label}</span> : null}
      <input
        className={cn(
          "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15",
          error && "border-red-300 focus:border-red-500 focus:ring-red-500/15",
          className,
        )}
        id={inputId}
        {...props}
      />
      {error ? <span className="text-sm font-medium text-red-600">{error}</span> : null}
    </label>
  );
};

export default Input;
