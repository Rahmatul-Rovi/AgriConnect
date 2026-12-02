import { z } from "zod";

const cloudinaryUrl = z
  .string()
  .url()
  .refine((u) => u.startsWith("https://res.cloudinary.com/"), "Invalid image URL");

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is too short").max(120),
  categoryId: z.number().int().positive("Please select a category"),
  description: z.string().trim().max(2000).optional().nullable(),
  price: z.number().positive("Price must be greater than 0").max(10_000_000),
  unit: z.string().trim().min(1).max(20),
  stock: z.number().int("Stock must be a whole number").min(0, "Stock cannot be negative").max(10_000_000),
  imageUrl: cloudinaryUrl.nullable().optional(),
  isActive: z.boolean(),
});

export const expenseSchema = z.object({
  type: z.enum(["procurement", "other"]),
  title: z.string().trim().min(2, "Title is too short").max(120),
  amount: z.number().positive("Amount must be greater than 0").max(100_000_000),
  expenseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date"),
  note: z.string().trim().max(500).optional().nullable(),
});

export const profileSchema = z.object({
  storeName: z.string().trim().min(2, "Store name is too short").max(80),
  description: z.string().trim().max(500).optional().nullable(),
  address: z.string().trim().max(200).optional().nullable(),
  logoUrl: cloudinaryUrl.nullable().optional(),
});