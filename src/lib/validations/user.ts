import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  profileImage: z.string().url("Invalid image URL").optional(),
  language: z.enum(["en", "ko", "ja", "zh", "es", "fr"]).default("en"),
});

export const updateUserSchema = createUserSchema.partial();

export const createSellerReputationSchema = z.object({
  userId: z.number().int().positive(),
  totalSales: z.number().int().min(0).default(0),
  successfulTransactions: z.number().int().min(0).default(0),
  fraudReports: z.number().int().min(0).default(0),
  averageRating: z.number().int().min(0).max(100).default(0),
  trustScore: z.number().int().min(0).max(100).default(50),
  isVerified: z.boolean().default(false),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateSellerReputationInput = z.infer<typeof createSellerReputationSchema>;
