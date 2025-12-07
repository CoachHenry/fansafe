import { describe, it, expect } from "vitest";
import {
  calculateRiskScore,
  detectSuspiciousKeywords,
  analyzePriceDeviation,
  type FraudAnalysisInput,
} from "./fraud-detection";

describe("Fraud Detection", () => {
  describe("detectSuspiciousKeywords", () => {
    it("should detect scam-related keywords in English", () => {
      const text = "urgent sale! send money now via paypal";
      const result = detectSuspiciousKeywords(text);

      expect(result.isSuspicious).toBe(true);
      expect(result.detectedKeywords.length).toBeGreaterThan(0);
      expect(result.detectedKeywords).toContain("urgent");
    });

    it("should detect scam-related keywords in Korean", () => {
      const text = "급처! 선입금 필수 카톡으로 연락주세요";
      const result = detectSuspiciousKeywords(text);

      expect(result.isSuspicious).toBe(true);
      expect(result.detectedKeywords).toContain("급처");
    });

    it("should not flag normal text", () => {
      const text = "Selling BTS photocard in good condition";
      const result = detectSuspiciousKeywords(text);

      expect(result.isSuspicious).toBe(false);
      expect(result.detectedKeywords.length).toBe(0);
    });
  });

  describe("analyzePriceDeviation", () => {
    it("should flag price 50% below market price as suspicious", () => {
      const result = analyzePriceDeviation(50, 100);

      expect(result.isSuspicious).toBe(true);
      expect(result.deviation).toBe(-50);
      expect(result.reason).toContain("below");
    });

    it("should flag price 100% above market price as suspicious", () => {
      const result = analyzePriceDeviation(200, 100);

      expect(result.isSuspicious).toBe(true);
      expect(result.deviation).toBe(100);
      expect(result.reason).toContain("above");
    });

    it("should not flag normal price range", () => {
      const result = analyzePriceDeviation(95, 100);

      expect(result.isSuspicious).toBe(false);
      expect(result.deviation).toBe(-5);
    });
  });

  describe("calculateRiskScore", () => {
    it("should return high risk score for suspicious listing", () => {
      const input: FraudAnalysisInput = {
        description: "urgent! send money now!",
        price: 10,
        estimatedMarketPrice: 100,
        sellerReputation: {
          fraudReports: 5,
          successfulTransactions: 0,
          trustScore: 20,
        },
      };

      const score = calculateRiskScore(input);

      expect(score).toBeGreaterThanOrEqual(70);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("should return low risk score for legitimate listing", () => {
      const input: FraudAnalysisInput = {
        description: "BTS photocard in excellent condition, shipped with tracking",
        price: 95,
        estimatedMarketPrice: 100,
        sellerReputation: {
          fraudReports: 0,
          successfulTransactions: 50,
          trustScore: 85,
        },
      };

      const score = calculateRiskScore(input);

      expect(score).toBeLessThan(30);
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it("should return medium risk for borderline cases", () => {
      const input: FraudAnalysisInput = {
        description: "Selling photocard, please contact soon",
        price: 70,
        estimatedMarketPrice: 100,
        sellerReputation: {
          fraudReports: 1,
          successfulTransactions: 10,
          trustScore: 50,
        },
      };

      const score = calculateRiskScore(input);

      expect(score).toBeGreaterThanOrEqual(30);
      expect(score).toBeLessThan(70);
    });
  });
});
