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
        <p className="text-sm font-semibold text-[#0F7E69]">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#10243A]">Page not found</h1>
        <p className="mt-3 text-base text-[#506072]">
          We could not find that page. Return to the homepage or browse our UK airport transfer
          guides.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="rounded-md bg-[#10243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3654]"
          >
            Back to Home
          </Link>
          <Link
            to="/airport-transfers"
            className="rounded-md border border-[#DCE3EA] bg-white px-5 py-2.5 text-sm font-semibold text-[#10243A] hover:bg-[#F3F6F8]"
          >
            Airport Transfers
          </Link>
        </div>
      </div>
    </>
  );
}
