import { z } from 'zod';

export const listProductsQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(20),
  search: z.string().trim().min(1).optional(),
  category: z.string().trim().optional(), // category slug
  brand: z.string().trim().optional(), // brand slug
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'rating']).default('newest'),
});

export const productSlugParam = z.object({
  slug: z.string().min(1),
});

export const productIdParam = z.object({
  id: z.string().min(1),
});

const imageInput = z.object({
  url: z.string().url(),
  alt: z.string().default(''),
  position: z.number().int().min(0).default(0),
});

export const createProductSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z
    .string()
    .min(2)
    .max(200)
    .regex(/^[a-z0-9-]+$/, 'Slug may contain only lowercase letters, digits and dashes'),
  description: z.string().default(''),
  price: z.number().int().min(0),
  compareAt: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).default(0),
  categoryId: z.string().min(1),
  brandId: z.string().min(1).optional(),
  images: z.array(imageInput).default([]),
});

export const updateProductSchema = createProductSchema.partial();
