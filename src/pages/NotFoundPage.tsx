import { SeoHead } from '../components/SeoHead';
import { Link } from '../router/RouterContext';

export default function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found | GO CAB UK"
        description="The page you requested could not be found on GO CAB UK."
        canonicalPath="/404"
        noindex
      />
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-semibold text-[var(--color-secondary)]">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-secondary)]">Page not found</h1>
        <p className="mt-4 text-base text-[var(--color-secondary-75)]">
          We could not find that page. Return to the homepage or browse our UK airport transfer
          guides.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/"
            className="rounded-md bg-[var(--color-secondary)] px-6 py-2 text-sm font-semibold text-[var(--color-dominant)] hover:bg-[var(--color-secondary-92)]"
          >
            Back to Home
          </Link>
          <Link
            to="/airport-transfers"
            className="rounded-md border border-[var(--color-secondary-16)] bg-[var(--color-dominant)] px-6 py-2 text-sm font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-secondary-04)]"
          >
            Airport Transfers
          </Link>
        </div>
      </div>
    </>
  );
}
