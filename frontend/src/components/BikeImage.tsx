import { useEffect, useMemo, useState } from "react";
import { Bike } from "lucide-react";
import { cn } from "../utils/cn";

type BikeImageProps = {
  alt: string;
  className?: string;
  fallbackClassName?: string;
  iconClassName?: string;
  loading?: "eager" | "lazy";
  src?: string | null;
};

const getAssetBaseUrl = () => {
  const socketUrl = import.meta.env.VITE_SOCKET_URL as string | undefined;
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;

  if (socketUrl) {
    return socketUrl.replace(/\/$/, "");
  }

  if (apiUrl) {
    return apiUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");
  }

  return "";
};

const resolveImageUrl = (src?: string | null) => {
  const value = src?.trim();

  if (!value) {
    return "";
  }

  if (/^(https?:|data:|blob:)/i.test(value)) {
    return value;
  }

  const assetBaseUrl = getAssetBaseUrl();

  if (!assetBaseUrl) {
    return value;
  }

  return value.startsWith("/")
    ? `${assetBaseUrl}${value}`
    : `${assetBaseUrl}/${value}`;
};

const BikeImage = ({
  alt,
  className,
  fallbackClassName,
  iconClassName,
  loading = "lazy",
  src,
}: BikeImageProps) => {
  const imageUrl = useMemo(() => resolveImageUrl(src), [src]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  if (!imageUrl || hasError) {
    return (
      <div
        aria-label={`${alt} image unavailable`}
        className={cn(
          "flex h-full w-full items-center justify-center bg-stone-100 text-stone-400",
          fallbackClassName,
        )}
        role="img"
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <Bike aria-hidden className={cn("size-12", iconClassName)} />
          <span className="text-xs font-black uppercase tracking-wide">
            Image unavailable
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      alt={alt}
      className={cn("h-full w-full object-cover", className)}
      loading={loading}
      onError={() => setHasError(true)}
      src={imageUrl}
    />
  );
};

export default BikeImage;
