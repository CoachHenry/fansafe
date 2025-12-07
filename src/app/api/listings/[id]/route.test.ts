import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the modules
vi.mock("@/lib/db/queries/listings");

import { GET } from "./route";
import * as listingsQueries from "@/lib/db/queries/listings";

describe("GET /api/listings/[id]", () => {
  const mockListing = {
    id: 1,
    userId: 1,
    title: "BTS Photocard",
    description: "Jungkook photocard from Love Yourself album",
    originalText: "방탄소년단 포카",
    translatedText: null,
    category: "photocard" as const,
    price: 45,
    currency: "USD" as const,
    images: ["https://example.com/image.jpg"],
    status: "active" as const,
    artistName: "BTS",
    itemType: "photocard",
    condition: "new" as const,
    shippingAvailable: true,
    location: null,
    viewCount: 10,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    fraudAnalysis: {
      id: 1,
      listingId: 1,
      riskScore: 25,
      riskLevel: "low" as const,
      aiAnalysis: {
        textAnalysis: "Normal listing",
        imageAnalysis: "Appears authentic",
        priceAnalysis: "Fair price",
        sellerAnalysis: "Trusted seller",
      },
      detectedFlags: [],
      recommendations: ["Proceed with caution"],
      isPriceSuspicious: false,
      isImageSuspicious: false,
      isTextSuspicious: false,
      estimatedMarketPrice: null,
      priceDeviation: 0,
      createdAt: new Date("2024-01-01"),
    },
    seller: {
      id: 1,
      email: "seller@example.com",
      username: "seller123",
      profileImage: "https://example.com/profile.jpg",
      language: "en" as const,
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
      reputation: {
        id: 1,
        userId: 1,
        totalSales: 10,
        successfulTransactions: 9,
        fraudReports: 0,
        averageRating: 95,
        trustScore: 85,
        isVerified: true,
        verifiedAt: new Date("2024-01-01"),
        createdAt: new Date("2024-01-01"),
        updatedAt: new Date("2024-01-01"),
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return listing with all relations", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "incrementViewCount").mockResolvedValue();

    const request = new Request("http://localhost:3000/api/listings/1");

    const response = await GET(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.listing.id).toBe(1);
    expect(data.data.listing.fraudAnalysis).toBeDefined();
    expect(data.data.listing.seller).toBeDefined();
    expect(data.data.listing.seller.reputation).toBeDefined();
    expect(listingsQueries.incrementViewCount).toHaveBeenCalledWith(1);
  });

  it("should return 404 if listing not found", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(null);

    const request = new Request("http://localhost:3000/api/listings/999");

    const response = await GET(request as any, { params: { id: "999" } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("NOT_FOUND");
  });

  it("should return 404 for invalid ID", async () => {
    const request = new Request("http://localhost:3000/api/listings/invalid");

    const response = await GET(request as any, { params: { id: "invalid" } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("NOT_FOUND");
  });

  it("should return 404 for negative ID", async () => {
    const request = new Request("http://localhost:3000/api/listings/-1");

    const response = await GET(request as any, { params: { id: "-1" } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
  });

  it("should handle listing without fraud analysis", async () => {
    const listingWithoutAnalysis = {
      ...mockListing,
      fraudAnalysis: null,
    };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(
      listingWithoutAnalysis
    );
    vi.spyOn(listingsQueries, "incrementViewCount").mockResolvedValue();

    const request = new Request("http://localhost:3000/api/listings/1");

    const response = await GET(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.listing.fraudAnalysis).toBeUndefined();
  });

  it("should handle listing without seller", async () => {
    const listingWithoutSeller = {
      ...mockListing,
      seller: null,
    };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(
      listingWithoutSeller
    );
    vi.spyOn(listingsQueries, "incrementViewCount").mockResolvedValue();

    const request = new Request("http://localhost:3000/api/listings/1");

    const response = await GET(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.listing.seller).toBeUndefined();
  });

  it("should increment view count asynchronously", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    const incrementSpy = vi
      .spyOn(listingsQueries, "incrementViewCount")
      .mockResolvedValue();

    const request = new Request("http://localhost:3000/api/listings/1");

    await GET(request as any, { params: { id: "1" } });

    expect(incrementSpy).toHaveBeenCalledWith(1);
  });

  it("should not fail if view count increment fails", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "incrementViewCount").mockRejectedValue(
      new Error("Database error")
    );

    const request = new Request("http://localhost:3000/api/listings/1");

    const response = await GET(request as any, { params: { id: "1" } });
    const data = await response.json();

    // Should still return success even if view count fails
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
  });

  it("should handle database errors", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockRejectedValue(
      new Error("Database connection failed")
    );

    const request = new Request("http://localhost:3000/api/listings/1");

    const response = await GET(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("INTERNAL_ERROR");
  });

  it("should not include sensitive seller data", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "incrementViewCount").mockResolvedValue();

    const request = new Request("http://localhost:3000/api/listings/1");

    const response = await GET(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.listing.seller.email).toBeUndefined();
    expect(data.data.listing.seller.id).toBeDefined();
    expect(data.data.listing.seller.username).toBeDefined();
  });
});
