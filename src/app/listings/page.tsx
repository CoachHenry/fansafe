"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { RiskBadge } from "@/components/fraud";

interface ListingWithAnalysis {
  id: number;
  title: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  condition: string;
  images: string[];
  createdAt: string;
  fraudAnalysis?: {
    riskLevel: "low" | "medium" | "high" | "critical";
    riskScore: number;
  };
}

interface ListingsResponse {
  listings: ListingWithAnalysis[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export default function ListingsPage() {
  const [listings, setListings] = useState<ListingWithAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const limit = 12;

  useEffect(() => {
    fetchListings();
  }, [category, page]);

  const fetchListings = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: (page * limit).toString(),
      });

      if (category) params.append("category", category);
      if (search) params.append("search", search);

      const response = await fetch(`/api/listings?${params}`);
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error?.message || "Failed to fetch listings");
      }

      if (json.success) {
        setListings(json.data.listings);
        setHasMore(json.data.pagination.hasMore);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchListings();
  };

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="card bg-base-100 shadow-md mb-6">
          <div className="card-body">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="form-control flex-1">
                <input
                  type="text"
                  placeholder="Search listings..."
                  className="input input-bordered w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Category Filter */}
              <div className="form-control md:w-48">
                <select
                  className="select select-bordered w-full"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(0);
                  }}
                >
                  <option value="">All Categories</option>
                  <option value="photocard">Photocard</option>
                  <option value="album">Album</option>
                  <option value="lightstick">Lightstick</option>
                  <option value="clothing">Clothing</option>
                  <option value="accessories">Accessories</option>
                  <option value="poster">Poster</option>
                  <option value="ticket">Ticket</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Search Button */}
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-error mb-6">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="stroke-current shrink-0 h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <span className="loading loading-spinner loading-lg"></span>
          </div>
        ) : listings.length === 0 ? (
          /* Empty State */
          <div className="card bg-base-100 shadow-md">
            <div className="card-body items-center text-center py-12">
              <h3 className="text-xl font-semibold mb-2">No listings found</h3>
              <p className="text-base-content/70 mb-4">
                Try adjusting your filters or create a new listing.
              </p>
              <Link href="/" className="btn btn-primary">
                Create Listing
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Listings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <Link
                  key={listing.id}
                  href={`/listings/${listing.id}`}
                  className="card bg-base-100 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <figure className="px-4 pt-4">
                    {listing.images[0] ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="rounded-xl h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="rounded-xl h-48 w-full bg-base-300 flex items-center justify-center">
                        <span className="text-base-content/50">No image</span>
                      </div>
                    )}
                  </figure>
                  <div className="card-body">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="card-title text-base flex-1 line-clamp-2">
                        {listing.title}
                      </h2>
                      {listing.fraudAnalysis && (
                        <RiskBadge
                          riskLevel={listing.fraudAnalysis.riskLevel}
                          riskScore={listing.fraudAnalysis.riskScore}
                          size="sm"
                        />
                      )}
                    </div>
                    <p className="text-sm line-clamp-2 opacity-70">
                      {listing.description}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="text-xl font-bold text-primary">
                        {listing.currency} {listing.price}
                      </div>
                      <div className="badge badge-outline">{listing.category}</div>
                    </div>
                    <div className="flex items-center gap-2 text-sm opacity-60 mt-1">
                      <span className="badge badge-sm">{listing.condition}</span>
                      <span>•</span>
                      <span>{new Date(listing.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {(page > 0 || hasMore) && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  className="btn btn-outline"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </button>
                <span className="btn btn-ghost">Page {page + 1}</span>
                <button
                  className="btn btn-outline"
                  disabled={!hasMore}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
