import { Link } from '../router/RouterContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-[var(--text-muted)]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-2">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  /
                </span>
              )}
              {isLast || !item.to ? (
                <span
                  className="font-semibold text-[var(--color-secondary)]"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className="nav-link-animated hover:text-[var(--color-secondary)]"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
