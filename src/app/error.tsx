"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center">
      <div className="card bg-base-100 shadow-xl max-w-lg">
        <div className="card-body items-center text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="card-title text-2xl">Something went wrong!</h2>
          <p className="text-base-content/70">
            {error.message || "An unexpected error occurred"}
          </p>
          <div className="card-actions mt-4">
            <button onClick={() => reset()} className="btn btn-primary">
              Try Again
            </button>
            <a href="/" className="btn btn-outline">
              Go Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
