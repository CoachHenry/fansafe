import { NextRequest } from "next/server";
import { successResponse, notFoundResponse, internalErrorResponse } from "@/lib/api/responses";
import { getListingById, incrementViewCount } from "@/lib/db/queries/listings";

/**
 * GET /api/listings/[id]
 *
 * Get a single listing by ID with all relations
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const listingId = Number(params.id);

    // Validate ID is a number
    if (isNaN(listingId) || listingId <= 0) {
      return notFoundResponse("Listing");
    }

    // Fetch listing from database
    const listing = await getListingById(listingId);

    if (!listing) {
      return notFoundResponse("Listing");
    }

    // Increment view count asynchronously (don't wait)
    incrementViewCount(listingId).catch((error) => {
      console.error("Failed to increment view count:", error);
    });

    return successResponse({
      listing: {
        ...listing,
        fraudAnalysis: listing.fraudAnalysis || undefined,
        seller: listing.seller
          ? {
              id: listing.seller.id,
              username: listing.seller.username,
              profileImage: listing.seller.profileImage,
              language: listing.seller.language,
              reputation: listing.seller.reputation || undefined,
            }
          : undefined,
      },
    });
  } catch (error) {
    console.error("Listing GET error:", error);
    return internalErrorResponse(
      error instanceof Error ? error.message : "Internal server error"
    );
  }
}
