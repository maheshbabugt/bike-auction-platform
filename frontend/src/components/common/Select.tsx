import type { SelectHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
};

const Select = ({ children, className, error, id, label, ...props }: SelectProps) => {
  const selectId = id ?? props.name;

  return (
    <label className="block space-y-2" htmlFor={selectId}>
      {label ? <span className="text-sm font-medium text-slate-700">{label}</span> : null}
      <select
        className={cn(
          "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15",
          error && "border-red-300 focus:border-red-500 focus:ring-red-500/15",
          className,
        )}
        id={selectId}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="text-sm font-medium text-red-600">{error}</span> : null}
    </label>
  );
};

export default Select;
