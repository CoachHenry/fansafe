import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center">
      <div className="card bg-base-100 shadow-xl max-w-lg">
        <div className="card-body items-center text-center">
          <div className="text-6xl mb-4">404</div>
          <h2 className="card-title text-2xl">Page Not Found</h2>
          <p className="text-base-content/70">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="card-actions mt-4">
            <Link href="/" className="btn btn-primary">
              Go Home
            </Link>
            <Link href="/listings" className="btn btn-outline">
              Browse Listings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
