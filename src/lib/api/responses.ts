import { ZodError } from "zod";

/**
 * Standardized API response types
 */
export type ApiResponse<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: {
        message: string;
        code: string;
        details?: unknown;
      };
    };

/**
 * Create a successful JSON response
 */
export function successResponse<T>(data: T, status: number = 200): Response {
  return Response.json(
    {
      success: true,
      data,
    } satisfies ApiResponse<T>,
    { status }
  );
}

/**
 * Create an error JSON response
 */
export function errorResponse(
  message: string,
  code: string,
  status: number,
  details?: unknown
): Response {
  const error: { message: string; code: string; details?: unknown } = {
    message,
    code,
  };

  if (details !== undefined) {
    error.details = details;
  }

  return Response.json(
    {
      success: false,
      error,
    } satisfies ApiResponse<never>,
    { status }
  );
}

/**
 * Create a validation error response from Zod errors
 */
export function validationErrorResponse(error: ZodError): Response {
  const formattedErrors = error.issues.map((err) => ({
    field: err.path.join("."),
    message: err.message,
  }));

  return errorResponse(
    "Validation failed",
    "VALIDATION_ERROR",
    400,
    formattedErrors
  );
}

/**
 * Create a not found error response
 */
export function notFoundResponse(resource: string): Response {
  return errorResponse(
    `${resource} not found`,
    "NOT_FOUND",
    404
  );
}

/**
 * Create a service unavailable error response
 */
export function serviceUnavailableResponse(message: string = "Service temporarily unavailable"): Response {
  return errorResponse(
    message,
    "SERVICE_UNAVAILABLE",
    503
  );
}

/**
 * Create an internal server error response
 */
export function internalErrorResponse(message: string = "Internal server error"): Response {
  return errorResponse(
    message,
    "INTERNAL_ERROR",
    500
  );
}
