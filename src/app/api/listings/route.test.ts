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

import { GET, POST } from "./route";
import * as listingsQueries from "@/lib/db/queries/listings";
import * as fraudQueries from "@/lib/db/queries/fraudAnalyses";
import * as fraudService from "@/lib/ai/fraud-detection-service";
import { db } from "@/db";

describe("GET /api/listings", () => {
  const mockListings = [
    {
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
    },
    {
      id: 2,
      userId: 2,
      title: "BLACKPINK Album",
      description: "Born Pink album sealed",
      originalText: "블랙핑크 앨범",
      translatedText: null,
      category: "album" as const,
      price: 25,
      currency: "USD" as const,
      images: ["https://example.com/image2.jpg"],
      status: "active" as const,
      artistName: "BLACKPINK",
      itemType: "album",
      condition: "new" as const,
      shippingAvailable: true,
      location: "Seoul",
      viewCount: 5,
      createdAt: new Date("2024-01-02"),
      updatedAt: new Date("2024-01-02"),
      fraudAnalysis: null,
      seller: null,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return listings with default pagination", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: mockListings,
      total: 2,
    });

    const request = new Request("http://localhost:3000/api/listings");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.listings).toHaveLength(2);
    expect(data.data.pagination).toEqual({
      total: 2,
      limit: 20,
      offset: 0,
      hasMore: false,
    });
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      limit: 20,
      offset: 0,
    });
  });

  it("should handle custom pagination", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: mockListings,
      total: 50,
    });

    const request = new Request("http://localhost:3000/api/listings?limit=10&offset=20");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.pagination).toEqual({
      total: 50,
      limit: 10,
      offset: 20,
      hasMore: true,
    });
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      limit: 10,
      offset: 20,
    });
  });

  it("should enforce maximum limit of 100", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: mockListings,
      total: 200,
    });

    const request = new Request("http://localhost:3000/api/listings?limit=500");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.pagination.limit).toBe(100);
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      limit: 100,
      offset: 0,
    });
  });

  it("should filter by category", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: [mockListings[0]],
      total: 1,
    });

    const request = new Request("http://localhost:3000/api/listings?category=photocard");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      category: "photocard",
      limit: 20,
      offset: 0,
    });
  });

  it("should filter by price range", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: [mockListings[1]],
      total: 1,
    });

    const request = new Request("http://localhost:3000/api/listings?minPrice=20&maxPrice=30");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      minPrice: 20,
      maxPrice: 30,
      limit: 20,
      offset: 0,
    });
  });

  it("should filter by search query", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: [mockListings[0]],
      total: 1,
    });

    const request = new Request("http://localhost:3000/api/listings?search=BTS");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      search: "BTS",
      limit: 20,
      offset: 0,
    });
  });

  it("should filter by multiple parameters", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: mockListings,
      total: 2,
    });

    const request = new Request(
      "http://localhost:3000/api/listings?category=photocard&minPrice=20&status=active&artistName=BTS"
    );

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(listingsQueries.getListings).toHaveBeenCalledWith({
      category: "photocard",
      minPrice: 20,
      status: "active",
      artistName: "BTS",
      limit: 20,
      offset: 0,
    });
  });

  it("should return empty array when no listings found", async () => {
    vi.spyOn(listingsQueries, "getListings").mockResolvedValue({
      listings: [],
      total: 0,
    });

    const request = new Request("http://localhost:3000/api/listings?category=nonexistent");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.listings).toEqual([]);
    expect(data.data.pagination.total).toBe(0);
  });

  it("should handle database errors", async () => {
    vi.spyOn(listingsQueries, "getListings").mockRejectedValue(
      new Error("Database connection failed")
    );

    const request = new Request("http://localhost:3000/api/listings");

    const response = await GET(request as any);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("INTERNAL_ERROR");
  });
});

describe("POST /api/listings", () => {
  const mockListingInput = {
    userId: 1,
    title: "BTS Love Yourself Photocard",
    description: "Jungkook photocard from Love Yourself: Tear album. Mint condition.",
    originalText: "방탄소년단 러브 유어셀프 포카",
    category: "photocard" as const,
    price: 45,
    currency: "USD" as const,
    images: ["https://example.com/image1.jpg"],
    itemType: "photocard",
    condition: "new" as const,
    shippingAvailable: true,
    status: "active" as const,
  };

  const mockCreatedListing = {
    id: 1,
    ...mockListingInput,
    translatedText: null,
    artistName: null,
    location: null,
    viewCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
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

  const mockFraudAnalysis = {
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

  it("should create listing with fraud analysis", async () => {
    vi.spyOn(listingsQueries, "createListing").mockResolvedValue(
      mockCreatedListing
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue(
      mockFraudAnalysis
    );

    const request = new Request("http://localhost:3000/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mockListingInput),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.listing).toBeDefined();
    expect(data.data.fraudAnalysis).toBeDefined();
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalledWith({
      description: mockCreatedListing.description,
      price: mockCreatedListing.price,
      currency: mockCreatedListing.currency,
      sellerReputation: undefined,
      images: mockCreatedListing.images,
    });
  });

  it("should handle validation errors", async () => {
    const invalidInput = {
      ...mockListingInput,
      price: -10, // Invalid negative price
    };

    const request = new Request("http://localhost:3000/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invalidInput),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("VALIDATION_ERROR");
  });

  it("should return 503 if fraud detection fails", async () => {
    vi.spyOn(listingsQueries, "createListing").mockResolvedValue(
      mockCreatedListing
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockRejectedValue(
      new Error("AI service unavailable")
    );

    const request = new Request("http://localhost:3000/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mockListingInput),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(503);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("SERVICE_UNAVAILABLE");
    expect(data.error.message).toContain("fraud analysis failed");
  });

  it("should handle database errors during listing creation", async () => {
    vi.spyOn(listingsQueries, "createListing").mockRejectedValue(
      new Error("Database error")
    );

    const request = new Request("http://localhost:3000/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mockListingInput),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error.code).toBe("INTERNAL_ERROR");
  });

  it("should use seller reputation when available", async () => {
    const mockReputation = {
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
    };

    // Mock db select chain to return reputation
    const mockDb = db as any;
    mockDb.select.mockReturnValue({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn(() => [mockReputation]),
        })),
      })),
    });

    vi.spyOn(listingsQueries, "createListing").mockResolvedValue(
      mockCreatedListing
    );
    vi.spyOn(fraudService, "analyzeFraudRisk").mockResolvedValue(
      mockAIResponse
    );
    vi.spyOn(fraudQueries, "createFraudAnalysis").mockResolvedValue(
      mockFraudAnalysis
    );

    const request = new Request("http://localhost:3000/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mockListingInput),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(fraudService.analyzeFraudRisk).toHaveBeenCalledWith({
      description: mockCreatedListing.description,
      price: mockCreatedListing.price,
      currency: mockCreatedListing.currency,
      sellerReputation: mockReputation,
      images: mockCreatedListing.images,
    });
  });
});
