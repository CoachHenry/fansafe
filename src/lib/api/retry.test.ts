import { describe, it, expect, vi } from "vitest";
import { withRetry } from "./retry";

describe("Retry Utility", () => {
  describe("withRetry", () => {
    it("should return result on first success", async () => {
      const fn = vi.fn().mockResolvedValue("success");

      const result = await withRetry(fn, { maxRetries: 3, delay: 100 });

      expect(result).toBe("success");
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should retry on failure and eventually succeed", async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error("fail 1"))
        .mockRejectedValueOnce(new Error("fail 2"))
        .mockResolvedValue("success");

      const result = await withRetry(fn, { maxRetries: 3, delay: 10 });

      expect(result).toBe("success");
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it("should throw error after max retries", async () => {
      const fn = vi.fn().mockRejectedValue(new Error("persistent failure"));

      await expect(
        withRetry(fn, { maxRetries: 2, delay: 10 })
      ).rejects.toThrow("persistent failure");

      expect(fn).toHaveBeenCalledTimes(3); // initial + 2 retries
    });

    it("should wait between retries", async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error("fail"))
        .mockResolvedValue("success");

      const startTime = Date.now();
      await withRetry(fn, { maxRetries: 1, delay: 100 });
      const endTime = Date.now();

      expect(endTime - startTime).toBeGreaterThanOrEqual(90); // Allow some variance
      expect(fn).toHaveBeenCalledTimes(2);
    });

    it("should use exponential backoff when enabled", async () => {
      const fn = vi
        .fn()
        .mockRejectedValueOnce(new Error("fail 1"))
        .mockRejectedValueOnce(new Error("fail 2"))
        .mockResolvedValue("success");

      const startTime = Date.now();
      await withRetry(fn, {
        maxRetries: 2,
        delay: 50,
        exponentialBackoff: true,
      });
      const endTime = Date.now();

      // First retry: 50ms, second retry: 100ms = 150ms total
      expect(endTime - startTime).toBeGreaterThanOrEqual(140);
      expect(fn).toHaveBeenCalledTimes(3);
    });

    it("should handle non-Error throws", async () => {
      const fn = vi.fn().mockRejectedValue("string error");

      await expect(
        withRetry(fn, { maxRetries: 1, delay: 10 })
      ).rejects.toThrow("string error");
    });
  });
});
