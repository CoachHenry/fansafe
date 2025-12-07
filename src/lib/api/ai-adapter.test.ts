import { describe, it, expect } from "vitest";
import { mapFraudResponseToDb } from "./ai-adapter";
import type { FraudAnalysisResponse } from "@/lib/ai/schemas";

describe("AI Adapter", () => {
  describe("mapFraudResponseToDb", () => {
    it("should map AI response to database format", () => {
      const aiResponse: FraudAnalysisResponse = {
        riskScore: 75,
        riskLevel: "high",
        detectedFlags: ["urgent_language", "price_too_low"],
        textAnalysis: {
          isSuspicious: true,
          suspiciousKeywords: ["급처", "선입금"],
          urgencyTactics: true,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Listing contains urgent language and requires prepayment",
        },
        priceAnalysis: {
          isSuspicious: true,
          deviation: -50,
          tooLow: true,
          tooHigh: false,
          marketComparison: "Significantly below market average",
          summary: "Price is 50% below market average",
        },
        sellerAnalysis: {
          trustworthy: false,
          concerns: ["new_seller", "no_history"],
          strengths: [],
          verificationStatus: "unverified",
          summary: "New seller with no transaction history",
        },
        authenticityAnalysis: {
          likelyAuthentic: true,
          redFlags: [],
          positiveIndicators: ["official_photocard"],
          proofProvided: false,
          summary: "Images appear legitimate",
        },
        translatedTerms: [
          {
            original: "급처",
            translation: "urgent sale",
            context: "Indicates urgency tactic",
          },
        ],
        recommendations: [
          "Request additional photos",
          "Use escrow service",
          "Verify seller identity",
        ],
        overallAssessment: "High risk listing requiring careful verification",
      };

      const dbFormat = mapFraudResponseToDb(aiResponse);

      expect(dbFormat).toEqual({
        riskScore: 75,
        riskLevel: "high",
        aiAnalysis: {
          textAnalysis: "Listing contains urgent language and requires prepayment",
          imageAnalysis: "Images appear legitimate",
          priceAnalysis: "Price is 50% below market average",
          sellerAnalysis: "New seller with no transaction history",
        },
        detectedFlags: ["urgent_language", "price_too_low"],
        recommendations: [
          "Request additional photos",
          "Use escrow service",
          "Verify seller identity",
        ],
        isPriceSuspicious: true,
        isImageSuspicious: false,
        isTextSuspicious: true,
        priceDeviation: -50,
      });
    });

    it("should handle low risk listings", () => {
      const aiResponse: FraudAnalysisResponse = {
        riskScore: 15,
        riskLevel: "low",
        detectedFlags: [],
        textAnalysis: {
          isSuspicious: false,
          suspiciousKeywords: [],
          urgencyTactics: false,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Text analysis shows no red flags",
        },
        priceAnalysis: {
          isSuspicious: false,
          deviation: 5,
          tooLow: false,
          tooHigh: false,
          marketComparison: "Within normal range",
          summary: "Price is within normal market range",
        },
        sellerAnalysis: {
          trustworthy: true,
          concerns: [],
          strengths: ["verified", "high_rating"],
          verificationStatus: "verified",
          summary: "Trusted seller with excellent history",
        },
        authenticityAnalysis: {
          likelyAuthentic: true,
          redFlags: [],
          positiveIndicators: ["verified_seller", "proof_provided"],
          proofProvided: true,
          summary: "High quality authentic images",
        },
        translatedTerms: [],
        recommendations: ["Proceed with standard caution"],
        overallAssessment: "Low risk listing from trusted seller",
      };

      const dbFormat = mapFraudResponseToDb(aiResponse);

      expect(dbFormat.riskLevel).toBe("low");
      expect(dbFormat.riskScore).toBe(15);
      expect(dbFormat.isPriceSuspicious).toBe(false);
      expect(dbFormat.isTextSuspicious).toBe(false);
      expect(dbFormat.detectedFlags).toEqual([]);
      expect(dbFormat.priceDeviation).toBe(5);
    });

    it("should round price deviation", () => {
      const aiResponse: FraudAnalysisResponse = {
        riskScore: 45,
        riskLevel: "medium",
        detectedFlags: [],
        textAnalysis: {
          isSuspicious: false,
          suspiciousKeywords: [],
          urgencyTactics: false,
          vagueDescription: false,
          grammarIssues: false,
          summary: "Normal text",
        },
        priceAnalysis: {
          isSuspicious: false,
          deviation: -25.7,
          tooLow: false,
          tooHigh: false,
          marketComparison: "Slightly below average",
          summary: "Slightly below market",
        },
        sellerAnalysis: {
          trustworthy: true,
          concerns: [],
          strengths: ["some_sales"],
          verificationStatus: "unverified",
          summary: "Average seller",
        },
        authenticityAnalysis: {
          likelyAuthentic: true,
          redFlags: [],
          positiveIndicators: [],
          proofProvided: false,
          summary: "Normal images",
        },
        translatedTerms: [],
        recommendations: [],
        overallAssessment: "Medium risk",
      };

      const dbFormat = mapFraudResponseToDb(aiResponse);

      expect(dbFormat.priceDeviation).toBe(-26);
    });
  });
});
