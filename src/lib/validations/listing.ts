import { z } from "zod";

export const createListingSchema = z.object({
  userId: z.number().int().positive(),
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must be at most 200 characters"),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be at most 2000 characters"),
  originalText: z.string().min(1, "Original text is required"),
  translatedText: z.string().optional(),
  category: z.enum([
    "photocard",
    "album",
    "lightstick",
    "clothing",
    "accessories",
    "poster",
    "ticket",
    "other",
  ]),
  price: z.number().int().positive("Price must be positive"),
  currency: z.enum(["USD", "KRW", "JPY", "CNY", "EUR", "GBP"]).default("USD"),
  images: z
    .array(z.string().url("Invalid image URL"))
    .min(1, "At least one image is required")
    .max(10, "Maximum 10 images allowed"),
  status: z
    .enum(["active", "sold", "reserved", "removed"])
    .default("active"),
  artistName: z.string().max(100).optional(),
  itemType: z.string().min(1, "Item type is required"),
  condition: z.enum(["new", "like_new", "good", "fair", "poor"]),
  shippingAvailable: z.boolean().default(true),
  location: z.string().max(200).optional(),
});

export const updateListingSchema = createListingSchema.partial().omit({ userId: true });

export const listingFilterSchema = z.object({
  category: z.string().optional(),
  minPrice: z.number().int().min(0).optional(),
  maxPrice: z.number().int().min(0).optional(),
  condition: z.string().optional(),
  artistName: z.string().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
export type UpdateListingInput = z.infer<typeof updateListingSchema>;
export type ListingFilterInput = z.infer<typeof listingFilterSchema>;
