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

import { POST } from "./route";
import * as listingsQueries from "@/lib/db/queries/listings";
import * as fraudQueries from "@/lib/db/queries/fraudAnalyses";
import * as fraudService from "@/lib/ai/fraud-detection-service";

describe("POST /api/fraud-detection/analyze", () => {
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
    artistName: null,
    itemType: "photocard",
    condition: "new" as const,
    shippingAvailable: true,
    location: null,
    viewCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    fraudAnalysis: null,
    seller: {
      id: 1,
      email: "seller@example.com",
      username: "seller123",
      profileImage: null,
      language: "en" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
      reputation: {
        id: 1,
        userId: 1,
        totalSales: 10,
        successfulTransactions: 9,
        fraudReports: 0,
        averageRating: 95,
        trustScore: 85,
        isVerified: true,
        verifiedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
  };

  const mockAIResponse: FraudAnalysisResponse = {
    riskScore: 25,
    riskLevel: "low",
    detectedFlags: [],
    textAnalysis: {
      isSuspicious: false,
      suspiciousKeywords: [],
      urgencyTactics: false,
      vagueDescription: false,
      grammarIssues: false,
      summary: "Normal listing description",
    },
    priceAnalysis: {
      isSuspicious: false,
      deviation: 0,
      tooLow: false,
      tooHigh: false,
      marketComparison: "Within normal range",
      summary: "Price is reasonable",
    },
    sellerAnalysis: {
      trustworthy: true,
      concerns: [],
      strengths: ["verified", "good_history"],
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

  const mockAnalysis = {
    id: 1,
    listingId: 1,
    riskScore: 25,
    riskLevel: "low" as const,
    aiAnalysis: {
      textAnalysis: "Normal listing description",
      imageAnalysis: "Appears authentic",
      priceAnalysis: "Price is reasonable",
      sellerAnalysis: "Trusted seller",
    },
    detectedFlags: [],
    recommendations: ["Proceed with standard caution"],
    isPriceSuspicious: false,
    isImageSuspicious: false,
    isTextSuspicious: false,
    estimatedMarketPrice: null,
    priceDeviation: 0,
    createdAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should analyze a listing and return results", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(fraudQueries, "getFraudAnalysisByListingId").mockResolvedValue(
      null
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue(
      mockAnalysis
    );

    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: 1 }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.analysis).toBeDefined();
    expect(data.data.cached).toBe(false);
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalledWith({
      description: mockListing.description,
      price: mockListing.price,
      currency: mockListing.currency,
      sellerReputation: mockListing.seller?.reputation,
      images: mockListing.images,
    });
  });

  it("should return cached analysis if exists and not forcing reanalysis", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(fraudQueries, "getFraudAnalysisByListingId").mockResolvedValue(
      mockAnalysis
    );

    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: 1, forceReanalyze: false }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.cached).toBe(true);
    expect(fraudService.analyzeFraudRisk).not.toHaveBeenCalled();
  });

  it("should force reanalysis when requested", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(fraudQueries, "getFraudAnalysisByListingId").mockResolvedValue(
      mockAnalysis
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue(
      mockAnalysis
    );

    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: 1, forceReanalyze: true }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.cached).toBe(false);
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalled();
  });

  it("should return 404 if listing not found", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(null);

    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: 999 }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("NOT_FOUND");
  });

  it("should return 400 for invalid request", async () => {
    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: "invalid" }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("VALIDATION_ERROR");
  });

  it("should return 503 if AI service fails", async () => {
    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(mockListing);
    vi.spyOn(fraudQueries, "getFraudAnalysisByListingId").mockResolvedValue(
      null
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockRejectedValue(
      new Error("AI service down")
    );

    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: 1 }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("SERVICE_UNAVAILABLE");
  });

  it("should handle listing without seller reputation", async () => {
    const listingWithoutReputation = {
      ...mockListing,
      seller: {
        ...mockListing.seller!,
        reputation: null,
      },
    };

    vi.spyOn(listingsQueries, "getListingById").mockResolvedValue(
      listingWithoutReputation
    );
    vi.spyOn(fraudQueries, "getFraudAnalysisByListingId").mockResolvedValue(
      null
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue(
      mockAnalysis
    );

    const request = new Request("http://localhost:3000/api/fraud-detection/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: 1 }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalledWith({
      description: listingWithoutReputation.description,
      price: listingWithoutReputation.price,
      currency: listingWithoutReputation.currency,
      sellerReputation: undefined,
      images: listingWithoutReputation.images,
    });
  });
});
