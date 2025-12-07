import { describe, it, expect, vi, beforeEach } from "vitest";
import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

// Mock OpenAI client first to prevent initialization errors
vi.mock("@/lib/ai/openai-client", () => ({
  openai: {
    beta: {
      chat: {
        completions: {
          parse: vi.fn(),
        },
      },
    },
  },
  DEFAULT_MODEL: "gpt-4o-2024-08-06",
  FALLBACK_MODEL: "gpt-4o-mini",
}));

// Mock the modules
vi.mock("@/lib/db/queries/listings");
vi.mock("@/lib/db/queries/fraudAnalyses");
vi.mock("@/lib/ai/fraud-detection-service");
vi.mock("@/db", () => ({
  db: {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => []),
        })),
      })),
    })),
  },
}));

import { GET, PATCH, DELETE } from "./route";
import * as listingsQueries from "@/lib/db/queries/listings";
import * as fraudQueries from "@/lib/db/queries/fraudAnalyses";
import * as fraudService from "@/lib/ai/fraud-detection-service";
import { db } from "@/db";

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

describe("PATCH /api/listings/[id]", () => {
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
    fraudAnalysis: null,
    seller: null,
  };

  const mockAIResponse: FraudAnalysisResponse = {
    riskScore: 30,
    riskLevel: "low",
    detectedFlags: [],
    textAnalysis: {
      isSuspicious: false,
      suspiciousKeywords: [],
      urgencyTactics: false,
      vagueDescription: false,
      grammarIssues: false,
      summary: "Updated description looks normal",
    },
    priceAnalysis: {
      isSuspicious: false,
      deviation: -10,
      tooLow: false,
      tooHigh: false,
      marketComparison: "Slightly below market",
      summary: "New price is fair",
    },
    sellerAnalysis: {
      trustworthy: true,
      concerns: [],
      strengths: ["verified"],
      verificationStatus: "verified",
      summary: "Trusted seller",
    },
    authenticityAnalysis: {
      likelyAuthentic: true,
      redFlags: [],
      positiveIndicators: ["official_item"],
      proofProvided: false,
      summary: "Appears authentic",
    },
    translatedTerms: [],
    recommendations: ["Proceed with standard caution"],
    overallAssessment: "Low risk transaction",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should update listing without triggering fraud analysis", async () => {
    const updatedListing = { ...mockListing, title: "Updated Title" };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "updateListing").mockResolvedValue(
      updatedListing
    );

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Updated Title" }),
    });

    const response = await PATCH(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.listing.title).toBe("Updated Title");
    expect(data.data.fraudAnalysisTriggered).toBe(false);
    expect(fraudService.analyzeFraudRisk).not.toHaveBeenCalled();
  });

  it("should trigger fraud analysis when description changes", async () => {
    const updatedListing = {
      ...mockListing,
      description: "Updated description with more details",
    };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "updateListing").mockResolvedValue(
      updatedListing
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue({} as any);

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: "Updated description with more details",
      }),
    });

    const response = await PATCH(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.fraudAnalysisTriggered).toBe(true);
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalled();
  });

  it("should trigger fraud analysis when price changes", async () => {
    const updatedListing = { ...mockListing, price: 40 };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "updateListing").mockResolvedValue(
      updatedListing
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue({} as any);

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: 40 }),
    });

    const response = await PATCH(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.fraudAnalysisTriggered).toBe(true);
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalled();
  });

  it("should not fail update if fraud re-analysis fails", async () => {
    const updatedListing = { ...mockListing, price: 40 };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "updateListing").mockResolvedValue(
      updatedListing
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockRejectedValue(
      new Error("AI service down")
    );

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: 40 }),
    });

    const response = await PATCH(request as any, { params: { id: "1" } });
    const data = await response.json();

    // Should still succeed even if fraud analysis fails
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.fraudAnalysisTriggered).toBe(false);
  });

  it("should return 404 if listing not found", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(null);

    const request = new Request("http://localhost:3000/api/listings/999", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Updated" }),
    });

    const response = await PATCH(request as any, { params: { id: "999" } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
  });

  it("should return 400 for invalid updates", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: -10 }), // Invalid
    });

    const response = await PATCH(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("VALIDATION_ERROR");
  });
});

describe("DELETE /api/listings/[id]", () => {
  const mockListing = {
    id: 1,
    userId: 1,
    title: "BTS Photocard",
    description: "Jungkook photocard",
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
    fraudAnalysis: null,
    seller: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should delete listing successfully", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "deleteListing").mockResolvedValue(true);

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "DELETE",
    });

    const response = await DELETE(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.message).toBe("Listing deleted successfully");
    expect(data.data.id).toBe(1);
  });

  it("should return 404 if listing not found", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(null);

    const request = new Request("http://localhost:3000/api/listings/999", {
      method: "DELETE",
    });

    const response = await DELETE(request as any, { params: { id: "999" } });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("NOT_FOUND");
  });

  it("should return 404 for invalid ID", async () => {
    const request = new Request("http://localhost:3000/api/listings/invalid", {
      method: "DELETE",
    });

    const response = await DELETE(request as any, {
      params: { id: "invalid" },
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
  });

  it("should handle deletion failures", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(listingsQueries, "deleteListing").mockResolvedValue(false);

    const request = new Request("http://localhost:3000/api/listings/1", {
      method: "DELETE",
    });

    const response = await DELETE(request as any, { params: { id: "1" } });
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("INTERNAL_ERROR");
  });
});
