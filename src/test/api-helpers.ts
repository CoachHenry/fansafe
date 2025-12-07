import type { CreateListingInput } from "@/lib/validations/listing";

/**
 * Create a test listing with default values
 */
export function createTestListing(
  overrides?: Partial<CreateListingInput>
): CreateListingInput {
  return {
    userId: 1,
    title: "BTS Love Yourself Photocard",
    description: "Jungkook photocard from Love Yourself: Tear album. Mint condition with original packaging.",
    originalText: "방탄소년단 러브 유어셀프 포카",
    category: "photocard",
    price: 45,
    currency: "USD",
    images: ["https://example.com/image1.jpg"],
    itemType: "photocard",
    condition: "new",
    shippingAvailable: true,
    status: "active",
    ...overrides,
  };
}

/**
 * Create a test user data
 */
export function createTestUser() {
  return {
    email: "test@example.com",
    username: "testuser",
    language: "en" as const,
  };
}

/**
 * Create mock Request object for testing
 */
export function createMockRequest(
  method: string,
  body?: unknown,
  params?: Record<string, string>
): Request {
  const url = params
    ? `http://localhost:3000/api/test?${new URLSearchParams(params)}`
    : "http://localhost:3000/api/test";

  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}
