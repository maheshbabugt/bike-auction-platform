import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../utils/cn";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: string;
  error?: string;
};

const PasswordInput = ({
  className,
  error,
  id,
  label,
  ...props
}: PasswordInputProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const inputId = id ?? props.name;

  return (
    <label className="block space-y-2" htmlFor={inputId}>
      {label ? <span className="text-sm font-medium text-slate-700">{label}</span> : null}
      <div className="relative">
        <input
          className={cn(
            "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 pr-12 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15",
            error && "border-red-300 focus:border-red-500 focus:ring-red-500/15",
            className,
          )}
          id={inputId}
          type={isVisible ? "text" : "password"}
          {...props}
        />
        <button
          aria-label={isVisible ? "Hide password" : "Show password"}
          aria-pressed={isVisible}
          className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          onClick={() => setIsVisible((current) => !current)}
          type="button"
        >
          {isVisible ? (
            <Eye aria-hidden className="size-4" />
          ) : (
            <EyeOff aria-hidden className="size-4" />
          )}
        </button>
      </div>
      {error ? <span className="text-sm font-medium text-red-600">{error}</span> : null}
    </label>
  );
};

export default PasswordInput;
