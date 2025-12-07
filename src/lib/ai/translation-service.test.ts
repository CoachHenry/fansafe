import { describe, it, expect, vi, beforeEach } from "vitest";
import { translateListing, batchTranslate } from "./translation-service";
import type { TranslationResponse } from "./schemas";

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

describe("Translation Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("translateListing", () => {
    it("should translate Korean K-pop listing to English", async () => {
      const mockResponse: TranslationResponse = {
        translatedText: "Urgent sale [급처]! BTS photocard [포카]. Prepayment required [선입금].",
        originalLanguage: "ko",
        preservedTerms: [
          {
            term: "포카",
            meaning: "photocard",
            shouldPreserve: true,
          },
        ],
        tone: "urgent",
        suspiciousElements: ["Prepayment requirement", "Urgent language"],
        clarifications: [
          {
            original: "급처",
            clarification: "Korean slang for urgent sale, often used in scams",
          },
        ],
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

      const result = await translateListing({
        text: "급처! BTS 포카 선입금 필수",
        targetLanguage: "en",
      });

      expect(result.translatedText).toContain("BTS photocard");
      expect(result.originalLanguage).toBe("ko");
      expect(result.tone).toBe("urgent");
      expect(result.suspiciousElements).toBeDefined();
      expect(result.suspiciousElements!.length).toBeGreaterThan(0);
    });

    it("should preserve K-pop terminology during translation", async () => {
      const mockResponse: TranslationResponse = {
        translatedText: "WTS BTS photocard [포카] from Love Yourself album. POB included.",
        originalLanguage: "en",
        preservedTerms: [
          {
            term: "WTS",
            meaning: "Want to sell",
            shouldPreserve: true,
          },
          {
            term: "POB",
            meaning: "Pre-order benefit",
            shouldPreserve: true,
          },
        ],
        tone: "neutral",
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

      const result = await translateListing({
        text: "WTS BTS 포카 from Love Yourself album. POB included.",
        targetLanguage: "en",
      });

      expect(result.preservedTerms.some((t) => t.term === "WTS")).toBe(true);
      expect(result.preservedTerms.some((t) => t.term === "POB")).toBe(true);
    });

    it("should handle translation errors gracefully", async () => {
      mockParse.mockRejectedValueOnce(new Error("Translation service unavailable"));

      await expect(
        translateListing({
          text: "Test text",
          targetLanguage: "en",
        })
      ).rejects.toThrow("Translation failed");
    });
  });

  describe("batchTranslate", () => {
    it("should translate multiple listings in batch", async () => {
      const mockResponse1: TranslationResponse = {
        translatedText: "Translation 1",
        originalLanguage: "ko",
        preservedTerms: [],
        tone: "neutral",
      };

      const mockResponse2: TranslationResponse = {
        translatedText: "Translation 2",
        originalLanguage: "ja",
        preservedTerms: [],
        tone: "casual",
      };

      mockParse
        .mockResolvedValueOnce({
          choices: [{ message: { parsed: mockResponse1 } }],
        })
        .mockResolvedValueOnce({
          choices: [{ message: { parsed: mockResponse2 } }],
        });

      const results = await batchTranslate([
        { text: "Korean text", targetLanguage: "en" },
        { text: "Japanese text", targetLanguage: "en" },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].originalLanguage).toBe("ko");
      expect(results[1].originalLanguage).toBe("ja");
    });

    it("should handle partial failures in batch translation", async () => {
      const mockResponse: TranslationResponse = {
        translatedText: "Successfully translated",
        originalLanguage: "ko",
        preservedTerms: [],
        tone: "neutral",
      };

      mockParse
        .mockRejectedValueOnce(new Error("Translation failed"))
        .mockResolvedValueOnce({
          choices: [{ message: { parsed: mockResponse } }],
        });

      const results = await batchTranslate([
        { text: "Text 1", targetLanguage: "en" },
        { text: "Text 2", targetLanguage: "en" },
      ]);

      expect(results).toHaveLength(2);
      expect(results[0].translatedText).toBe("Text 1"); // Fallback to original
      expect(results[0].originalLanguage).toBe("unknown");
      expect(results[1].translatedText).toBe("Successfully translated");
    });
  });
});
