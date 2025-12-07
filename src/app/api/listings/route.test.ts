import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the modules
vi.mock("@/lib/db/queries/listings");

import { GET } from "./route";
import * as listingsQueries from "@/lib/db/queries/listings";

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
