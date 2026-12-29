import { useState } from 'react';
import { Car } from 'lucide-react';
import { FLEET_CATEGORIES } from '../data/fleet';
import { useRouter } from '../router/RouterContext';

export function FleetGrid({
  compact = false,
  pickupPrefill,
  onSelectVehicle,
  headingLevel = 'h3',
}: {
  compact?: boolean;
  pickupPrefill?: string;
  onSelectVehicle?: (vehicleId: string) => void;
  headingLevel?: 'h2' | 'h3';
}) {
  const { navigate } = useRouter();
  const HeadingTag = headingLevel;
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {FLEET_CATEGORIES.map((vehicle) => {
        const failed = failedImages[vehicle.id];
        const quoteHref = pickupPrefill
          ? `/book?pickup=${encodeURIComponent(pickupPrefill)}&vehicle=${vehicle.id}`
          : `/book?vehicle=${vehicle.id}`;

        return (
          <article
            key={vehicle.id}
            className="flex flex-col border border-[#DCE3EA] bg-white rounded-lg overflow-hidden"
          >
            <div className="relative aspect-[4/3] w-full bg-[#F3F6F8] overflow-hidden">
              {!failed ? (
                <picture>
                  {vehicle.imageAvifSrc && (
                    <source type="image/avif" srcSet={vehicle.imageAvifSrc} />
                  )}
                  <source type="image/webp" srcSet={vehicle.imageWebpSrc} />
                  <img
                    src={vehicle.imageSrc}
                    alt={vehicle.imageAlt}
                    title={`${vehicle.name} — ${vehicle.shortLabel}`}
                    width={640}
                    height={478}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(vehicle.id)}
                    className="h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F3F6F8] text-[#506072] px-4 text-center">
                  <Car className="h-10 w-10 text-[#10243A]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[#10243A]">{vehicle.name}</span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-5">
              <HeadingTag className="text-lg font-semibold text-[#10243A]">{vehicle.name}</HeadingTag>
              <p className="mt-1.5 text-sm text-[#506072] leading-snug">
                {vehicle.capacityNote ?? (
                  <span className="tabular-nums">
                    Up to {vehicle.maxPassengers} passengers
                    <span aria-hidden="true"> · </span>
                    {vehicle.maxSuitcases} suitcases
                    <span aria-hidden="true"> · </span>
                    {vehicle.maxHandLuggage} hand bags
                  </span>
                )}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#202B38]">
                {compact ? vehicle.idealFor : vehicle.description}
              </p>
              {!compact && (
                <p className="mt-2 text-xs text-[#506072]">{vehicle.exampleModels}</p>
              )}
              <div className="mt-auto pt-4">
                {onSelectVehicle ? (
                  <button
                    type="button"
                    onClick={() => onSelectVehicle(vehicle.id)}
                    className="inline-flex items-center text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] underline-offset-4 hover:underline whitespace-nowrap"
                  >
                    Select {vehicle.name} for quote &rarr;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(quoteHref)}
                    className="inline-flex items-center text-sm font-semibold text-[#0F7E69] hover:text-[#10243A] underline-offset-4 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Request {vehicle.name} quote &rarr;
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
