import { describe, it, expect, vi, beforeEach } from "vitest";
import { analyzeFraudRisk, batchAnalyzeFraudRisk } from "./fraud-detection-service";
import type { FraudAnalysisResponse } from "./schemas";

// Mock OpenAI
vi.mock("./openai-client", () => ({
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

import { openai } from "./openai-client";

const mockParse = openai.beta.chat.completions.parse as ReturnType<typeof vi.fn>;

describe("Fraud Detection Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("analyzeFraudRisk", () => {
    it("should analyze a suspicious listing and return high risk score", async () => {
      const mockResponse: FraudAnalysisResponse = {
        riskScore: 85,
        riskLevel: "high",
        detectedFlags: ["urgent sale", "prepayment required", "price too low"],
        textAnalysis: {
          isSuspicious: true,
          suspiciousKeywords: ["급처", "선입금"],
          urgencyTactics: true,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Contains urgent sale tactics and prepayment requirements",
        },
        priceAnalysis: {
          isSuspicious: true,
          deviation: -60,
          tooLow: true,
          tooHigh: false,
          marketComparison: "Price is 60% below typical market value",
          summary: "Suspiciously low price suggesting potential scam",
        },
        sellerAnalysis: {
          trustworthy: false,
          concerns: ["New account", "No transaction history"],
          strengths: [],
          verificationStatus: "Unverified",
          summary: "New unverified seller with no history",
        },
        authenticityAnalysis: {
          likelyAuthentic: false,
          redFlags: ["No authentication proof", "Stock photos used"],
          positiveIndicators: [],
          proofProvided: false,
          summary: "Lacks authentication proof and uses stock images",
        },
        recommendations: [
          "Do not proceed with this transaction",
          "Request additional photos and proof of authenticity",
          "Verify seller identity before any payment",
        ],
        overallAssessment: "High risk listing with multiple red flags indicating potential fraud",
      };

      mockParse.mockResolvedValueOnce({
        choices: [
          {
            message: {
              parsed: mockResponse,
            },
          },
        ],
      });

      const result = await analyzeFraudRisk({
        description: "급처! BTS 포카 선입금 필수",
        price: 20,
        currency: "USD",
        estimatedMarketPrice: 50,
        sellerReputation: {
          totalSales: 0,
          successfulTransactions: 0,
          fraudReports: 0,
          trustScore: 0,
          isVerified: false,
        },
      });

      expect(result.riskScore).toBeGreaterThanOrEqual(70);
      expect(result.riskLevel).toBe("high");
      expect(result.detectedFlags).toContain("price too low");
      expect(result.textAnalysis.isSuspicious).toBe(true);
      expect(result.priceAnalysis.tooLow).toBe(true);
    });

    it("should analyze a legitimate listing and return low risk score", async () => {
      const mockResponse: FraudAnalysisResponse = {
        riskScore: 15,
        riskLevel: "low",
        detectedFlags: [],
        textAnalysis: {
          isSuspicious: false,
          suspiciousKeywords: [],
          urgencyTactics: false,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Clear and detailed description with no red flags",
        },
        priceAnalysis: {
          isSuspicious: false,
          deviation: -5,
          tooLow: false,
          tooHigh: false,
          marketComparison: "Price is within normal market range",
          summary: "Fair market pricing",
        },
        sellerAnalysis: {
          trustworthy: true,
          concerns: [],
          strengths: ["Verified seller", "High trust score", "Many successful transactions"],
          verificationStatus: "Verified",
          summary: "Established seller with excellent reputation",
        },
        authenticityAnalysis: {
          likelyAuthentic: true,
          redFlags: [],
          positiveIndicators: ["Original packaging shown", "Receipt included", "Clear photos"],
          proofProvided: true,
          summary: "Strong authenticity indicators present",
        },
        recommendations: [
          "Listing appears legitimate",
          "Standard transaction precautions apply",
          "Use platform's buyer protection if available",
        ],
        overallAssessment: "Low risk listing from verified seller with fair pricing",
      };

      mockParse.mockResolvedValueOnce({
        choices: [
          {
            message: {
              parsed: mockResponse,
            },
          },
        ],
      });

      const result = await analyzeFraudRisk({
        description: "BTS official photocard from Love Yourself album. Mint condition with original packaging. Shipped with tracking.",
        price: 48,
        currency: "USD",
        estimatedMarketPrice: 50,
        sellerReputation: {
          totalSales: 150,
          successfulTransactions: 148,
          fraudReports: 0,
          trustScore: 95,
          isVerified: true,
        },
      });

      expect(result.riskScore).toBeLessThan(30);
      expect(result.riskLevel).toBe("low");
      expect(result.sellerAnalysis.trustworthy).toBe(true);
      expect(result.authenticityAnalysis.likelyAuthentic).toBe(true);
    });

    it("should handle API errors gracefully", async () => {
      mockParse.mockRejectedValueOnce(new Error("API rate limit exceeded"));

      await expect(
        analyzeFraudRisk({
          description: "Test listing",
          price: 50,
          currency: "USD",
        })
      ).rejects.toThrow("Fraud analysis failed");
    });
  });

  describe("batchAnalyzeFraudRisk", () => {
    it("should analyze multiple listings in batch", async () => {
      const mockResponse1: FraudAnalysisResponse = {
        riskScore: 80,
        riskLevel: "high",
        detectedFlags: ["urgent sale"],
        textAnalysis: {
          isSuspicious: true,
          suspiciousKeywords: ["급처"],
          urgencyTactics: true,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Urgent tactics detected",
        },
        priceAnalysis: {
          isSuspicious: true,
          deviation: -50,
          tooLow: true,
          tooHigh: false,
          marketComparison: "Below market",
          summary: "Too low",
        },
        sellerAnalysis: {
          trustworthy: false,
          concerns: ["New account"],
          strengths: [],
          verificationStatus: "Unverified",
          summary: "Unverified seller",
        },
        authenticityAnalysis: {
          likelyAuthentic: false,
          redFlags: ["No proof"],
          positiveIndicators: [],
          proofProvided: false,
          summary: "No authentication",
        },
        recommendations: ["Avoid this listing"],
        overallAssessment: "High risk",
      };

      const mockResponse2: FraudAnalysisResponse = {
        ...mockResponse1,
        riskScore: 20,
        riskLevel: "low",
        detectedFlags: [],
        textAnalysis: {
          ...mockResponse1.textAnalysis,
          isSuspicious: false,
          suspiciousKeywords: [],
          urgencyTactics: false,
        },
        overallAssessment: "Low risk",
      };

      mockParse
        .mockResolvedValueOnce({
          choices: [{ message: { parsed: mockResponse1 } }],
        })
        .mockResolvedValueOnce({
          choices: [{ message: { parsed: mockResponse2 } }],
        });

      const results = await batchAnalyzeFraudRisk([
        {
          description: "급처! 싸게 팝니다",
          price: 10,
          currency: "USD",
        },
        {
          description: "BTS official photocard with receipt",
          price: 50,
          currency: "USD",
        },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].riskLevel).toBe("high");
      expect(results[1].riskLevel).toBe("low");
    });

    it("should handle partial failures in batch analysis", async () => {
      const mockResponse: FraudAnalysisResponse = {
        riskScore: 20,
        riskLevel: "low",
        detectedFlags: [],
        textAnalysis: {
          isSuspicious: false,
          suspiciousKeywords: [],
          urgencyTactics: false,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Normal",
        },
        priceAnalysis: {
          isSuspicious: false,
          deviation: 0,
          tooLow: false,
          tooHigh: false,
          marketComparison: "Normal",
          summary: "Fair price",
        },
        sellerAnalysis: {
          trustworthy: true,
          concerns: [],
          strengths: [],
          verificationStatus: "Verified",
          summary: "Good",
        },
        authenticityAnalysis: {
          likelyAuthentic: true,
          redFlags: [],
          positiveIndicators: [],
          proofProvided: true,
          summary: "Authentic",
        },
        recommendations: ["Proceed"],
        overallAssessment: "Low risk",
      };

      mockParse
        .mockRejectedValueOnce(new Error("API error"))
        .mockResolvedValueOnce({
          choices: [{ message: { parsed: mockResponse } }],
        });

      const results = await batchAnalyzeFraudRisk([
        {
          description: "Listing 1",
          price: 50,
          currency: "USD",
        },
        {
          description: "Listing 2",
          price: 50,
          currency: "USD",
        },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].riskScore).toBe(100); // Failed analysis
      expect(results[0].riskLevel).toBe("critical");
      expect(results[1].riskLevel).toBe("low"); // Successful analysis
    });
  });
});
