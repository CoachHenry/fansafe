"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FraudAnalysisCardModular } from "@/components/fraud";
import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface Listing {
  id: number;
  userId: number;
  title: string;
  description: string;
  originalText: string;
  category: string;
  itemType: string;
  price: number;
  currency: string;
  condition: string;
  status: string;
  images: string[];
  location?: string;
  artistName?: string;
  shippingAvailable: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

interface Seller {
  id: number;
  username: string;
  reputation?: {
    totalSales: number;
    rating: number;
    verifiedSeller: boolean;
  };
}

interface ListingDetailResponse {
  listing: Listing;
  fraudAnalysis?: FraudAnalysisResponse;
  seller?: Seller;
}

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const listingId = params.id as string;

  const [data, setData] = useState<ListingDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (listingId) {
      fetchListing();
    }
  }, [listingId]);

  const fetchListing = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/listings/${listingId}`);
      const json = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Listing not found");
        }
        throw new Error(json.error?.message || "Failed to fetch listing");
      }

      if (json.success) {
        setData(json.data);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this listing?")) {
      return;
    }

    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error?.message || "Failed to delete listing");
      }

      router.push("/listings");
    } catch (err: any) {
      alert(err.message || "Failed to delete listing");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-base-200">
        <div className="container mx-auto px-4 py-8">
          <div className="alert alert-error">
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
            <span>{error || "Failed to load listing"}</span>
          </div>
          <div className="mt-4">
            <Link href="/listings" className="btn btn-outline">
              Back to Listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { listing, fraudAnalysis, seller } = data;

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-4">
          <Link href="/listings" className="btn btn-ghost btn-sm">
            ← Back to Listings
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Left Side */}
          <div className="lg:col-span-2 space-y-6">
            {/* Listing Card */}
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                {/* Title and Status */}
                <div className="flex items-start justify-between mb-4">
                  <h2 className="card-title text-2xl">{listing.title}</h2>
                  <div className="badge badge-lg badge-primary">
                    {listing.status}
                  </div>
                </div>

                {/* Images */}
                {listing.images.length > 0 && (
                  <div className="mb-6">
                    <div className="aspect-video bg-base-300 rounded-lg overflow-hidden mb-2">
                      <img
                        src={listing.images[selectedImage]}
                        alt={listing.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    {listing.images.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto">
                        {listing.images.map((img, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImage(index)}
                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                              selectedImage === index
                                ? "border-primary"
                                : "border-transparent"
                            }`}
                          >
                            <img
                              src={img}
                              alt={`${listing.title} ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Price */}
                <div className="text-3xl font-bold text-primary mb-4">
                  {listing.currency} {listing.price}
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <div className="text-sm opacity-70">Category</div>
                    <div className="font-semibold">{listing.category}</div>
                  </div>
                  <div>
                    <div className="text-sm opacity-70">Item Type</div>
                    <div className="font-semibold">{listing.itemType}</div>
                  </div>
                  <div>
                    <div className="text-sm opacity-70">Condition</div>
                    <div className="font-semibold">{listing.condition}</div>
                  </div>
                  {listing.artistName && (
                    <div>
                      <div className="text-sm opacity-70">Artist</div>
                      <div className="font-semibold">{listing.artistName}</div>
                    </div>
                  )}
                  {listing.location && (
                    <div>
                      <div className="text-sm opacity-70">Location</div>
                      <div className="font-semibold">{listing.location}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-sm opacity-70">Shipping</div>
                    <div className="font-semibold">
                      {listing.shippingAvailable ? "Available" : "Not available"}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-4">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="whitespace-pre-wrap">{listing.description}</p>
                </div>

                {/* Original Text */}
                <div className="mb-4">
                  <h3 className="font-semibold mb-2">Original Text</h3>
                  <p className="text-lg">{listing.originalText}</p>
                </div>

                {/* Meta Info */}
                <div className="flex gap-4 text-sm opacity-60 pt-4 border-t">
                  <span>Views: {listing.viewCount}</span>
                  <span>•</span>
                  <span>
                    Posted: {new Date(listing.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="card-actions justify-end mt-4">
                  <button onClick={handleDelete} className="btn btn-error btn-sm">
                    Delete Listing
                  </button>
                </div>
              </div>
            </div>

            {/* Fraud Analysis */}
            {fraudAnalysis && (
              <FraudAnalysisCardModular analysis={fraudAnalysis} />
            )}
          </div>

          {/* Sidebar - Right Side */}
          <div className="space-y-6">
            {/* Seller Info */}
            {seller && (
              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h3 className="card-title text-lg">Seller Information</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm opacity-70">Username</div>
                      <div className="font-semibold">{seller.username}</div>
                    </div>
                    {seller.reputation && (
                      <>
                        <div>
                          <div className="text-sm opacity-70">Total Sales</div>
                          <div className="font-semibold">
                            {seller.reputation.totalSales}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm opacity-70">Rating</div>
                          <div className="font-semibold">
                            {seller.reputation.rating.toFixed(1)} / 5.0
                          </div>
                        </div>
                        {seller.reputation.verifiedSeller && (
                          <div className="badge badge-success">
                            Verified Seller
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h3 className="card-title text-lg">Quick Actions</h3>
                <div className="space-y-2">
                  <Link href="/listings" className="btn btn-outline w-full">
                    Browse More Listings
                  </Link>
                  <Link href="/" className="btn btn-primary w-full">
                    Create New Listing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
