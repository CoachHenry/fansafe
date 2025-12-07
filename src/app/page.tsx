"use client";

import { useState } from "react";
import ListingForm from "@/components/listings/ListingForm";
import { FraudAnalysisCardModular } from "@/components/fraud";
import type { CreateListingInput } from "@/lib/validations/listing";
import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

interface CreateListingResponse {
  listing: {
    id: number;
    title: string;
    description: string;
  };
  fraudAnalysis: FraudAnalysisResponse;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateListingResponse | null>(null);

  const handleSubmit = async (data: CreateListingInput) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error?.message || "Failed to create listing");
      }

      if (json.success) {
        setResult(json.data);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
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

        {/* Show Form or Result */}
        {!result ? (
          <div className="max-w-3xl mx-auto">
            <div className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <h2 className="card-title mb-4">Create New Listing</h2>
                <ListingForm onSubmit={handleSubmit} isLoading={isLoading} />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Success Message */}
            <div className="alert alert-success">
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="font-bold">Listing Created Successfully!</h3>
                <p className="text-sm">
                  "{result.listing.title}" has been analyzed for fraud.
                </p>
              </div>
            </div>

            {/* Fraud Analysis Result */}
            <FraudAnalysisCardModular analysis={result.fraudAnalysis} />

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center">
              <button onClick={resetForm} className="btn btn-primary">
                Create Another Listing
              </button>
              <a href="/listings" className="btn btn-outline">
                View All Listings
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
