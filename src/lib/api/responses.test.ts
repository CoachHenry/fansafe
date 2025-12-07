import { describe, it, expect } from "vitest";
import { z, ZodError } from "zod";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  serviceUnavailableResponse,
  internalErrorResponse,
} from "./responses";

describe("API Response Utilities", () => {
  describe("successResponse", () => {
    it("should create a successful response with data", async () => {
      const data = { id: 1, name: "Test" };
      const response = successResponse(data);

      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toEqual({
        success: true,
        data: { id: 1, name: "Test" },
      });
    });

    it("should accept custom status code", async () => {
      const response = successResponse({ created: true }, 201);

      expect(response.status).toBe(201);

      const json = await response.json();
      expect(json.success).toBe(true);
    });
  });

  describe("errorResponse", () => {
    it("should create an error response", async () => {
      const response = errorResponse(
        "Something went wrong",
        "ERROR_CODE",
        500
      );

      expect(response.status).toBe(500);

      const json = await response.json();
      expect(json).toEqual({
        success: false,
        error: {
          message: "Something went wrong",
          code: "ERROR_CODE",
        },
      });
    });

    it("should include details when provided", async () => {
      const details = { field: "email", issue: "invalid" };
      const response = errorResponse(
        "Validation failed",
        "VALIDATION_ERROR",
        400,
        details
      );

      const json = await response.json();
      expect(json.success).toBe(false);
      expect(json.error.details).toEqual(details);
    });
  });

  describe("validationErrorResponse", () => {
    it("should format Zod validation errors", async () => {
      const schema = z.object({
        email: z.string().email(),
        age: z.number().min(18),
      });

      try {
        schema.parse({ email: "invalid", age: 10 });
      } catch (error) {
        if (error instanceof ZodError) {
          const response = validationErrorResponse(error);

          expect(response.status).toBe(400);

          const json = await response.json();
          expect(json.success).toBe(false);
          expect(json.error.code).toBe("VALIDATION_ERROR");
          expect(json.error.details).toBeInstanceOf(Array);
          expect(json.error.details.length).toBeGreaterThan(0);
        }
      }
    });

    it("should extract field paths from Zod errors", async () => {
      const schema = z.object({
        user: z.object({
          name: z.string().min(3),
        }),
      });

      try {
        schema.parse({ user: { name: "ab" } });
      } catch (error) {
        if (error instanceof ZodError) {
          const response = validationErrorResponse(error);
          const json = await response.json();

          const fieldError = json.error.details[0];
          expect(fieldError.field).toBe("user.name");
          expect(fieldError.message).toContain("3");
        }
      }
    });
  });

  describe("notFoundResponse", () => {
    it("should create a 404 not found response", async () => {
      const response = notFoundResponse("Listing");

      expect(response.status).toBe(404);

      const json = await response.json();
      expect(json).toEqual({
        success: false,
        error: {
          message: "Listing not found",
          code: "NOT_FOUND",
        },
      });
    });
  });

  describe("serviceUnavailableResponse", () => {
    it("should create a 503 service unavailable response", async () => {
      const response = serviceUnavailableResponse();

      expect(response.status).toBe(503);

      const json = await response.json();
      expect(json.success).toBe(false);
      expect(json.error.code).toBe("SERVICE_UNAVAILABLE");
    });

    it("should accept custom message", async () => {
      const response = serviceUnavailableResponse("AI service is down");

      const json = await response.json();
      expect(json.error.message).toBe("AI service is down");
    });
  });

  describe("internalErrorResponse", () => {
    it("should create a 500 internal error response", async () => {
      const response = internalErrorResponse();

      expect(response.status).toBe(500);

      const json = await response.json();
      expect(json).toEqual({
        success: false,
        error: {
          message: "Internal server error",
          code: "INTERNAL_ERROR",
        },
      });
    });

    it("should accept custom message", async () => {
      const response = internalErrorResponse("Database connection failed");

      const json = await response.json();
      expect(json.error.message).toBe("Database connection failed");
    });
  });
});
