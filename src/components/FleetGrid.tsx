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
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {FLEET_CATEGORIES.map((vehicle) => {
        const failed = failedImages[vehicle.id];
        const quoteHref = pickupPrefill
          ? `/book?pickup=${encodeURIComponent(pickupPrefill)}&vehicle=${vehicle.id}`
          : `/book?vehicle=${vehicle.id}`;

        return (
          <article
            key={vehicle.id}
            className="ui-card-tilt flex flex-col overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-band)]">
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
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--surface-band)] px-4 text-center text-[var(--text-muted)]">
                  <Car className="h-12 w-12 text-[var(--color-secondary)]" aria-hidden="true" />
                  <span className="font-semibold text-[var(--color-secondary)]">{vehicle.name}</span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-6">
              <HeadingTag className="font-bold text-[var(--color-secondary)]">
                {vehicle.name}
              </HeadingTag>
              <p className="mt-2 text-[var(--text-muted)]">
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
              <p className="mt-4 text-[var(--text-body-color)]">
                {compact ? vehicle.idealFor : vehicle.description}
              </p>
              {!compact && (
                <p className="mt-2 text-[var(--text-muted)]">{vehicle.exampleModels}</p>
              )}
              <div className="mt-auto pt-4">
                {onSelectVehicle ? (
                  <button
                    type="button"
                    onClick={() => onSelectVehicle(vehicle.id)}
                    className="inline-flex min-h-[48px] items-center font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline-offset-4 hover:text-[var(--color-secondary)] hover:underline cursor-pointer"
                  >
                    Select {vehicle.name} for quote &rarr;
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(quoteHref)}
                    className="inline-flex min-h-[48px] items-center font-semibold text-[var(--color-secondary)] decoration-[var(--color-accent)] decoration-2 underline-offset-4 hover:text-[var(--color-secondary)] hover:underline cursor-pointer"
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
