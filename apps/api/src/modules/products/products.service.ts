import type { Prisma } from '@prisma/client';
import type { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../lib/errors';
import type {
  createProductSchema,
  listProductsQuery,
  updateProductSchema,
} from './products.schemas';

type ListQuery = z.infer<typeof listProductsQuery>;
type CreateInput = z.infer<typeof createProductSchema>;
type UpdateInput = z.infer<typeof updateProductSchema>;

const productInclude = {
  images: { orderBy: { position: 'asc' } },
  category: { select: { id: true, name: true, slug: true } },
  brand: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ProductInclude;

export async function list(query: ListQuery) {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  if (query.category) where.category = { slug: query.category };
  if (query.brand) where.brand = { slug: query.brand };
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    query.sort === 'price_asc'
      ? { price: 'asc' }
      : query.sort === 'price_desc'
        ? { price: 'desc' }
        : query.sort === 'rating'
          ? { rating: 'desc' }
          : { createdAt: 'desc' };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      include: productInclude,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      ...productInclude,
      reviews: {
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });
  if (!product || !product.isActive) throw ApiError.notFound('Product not found');
  return product;
}

export async function create(input: CreateInput) {
  const { images, ...rest } = input;
  return prisma.product.create({
    data: {
      ...rest,
      images: { create: images },
    },
    include: productInclude,
  });
}

export async function update(id: string, input: UpdateInput) {
  const { images, ...rest } = input;
  const exists = await prisma.product.findUnique({ where: { id } });
  if (!exists) throw ApiError.notFound('Product not found');

  return prisma.product.update({
    where: { id },
    data: {
      ...rest,
      // If images are provided, replace the whole set.
      ...(images
        ? { images: { deleteMany: {}, create: images } }
        : {}),
    },
    include: productInclude,
  });
}

export async function remove(id: string) {
  // Soft delete keeps order history intact.
  const exists = await prisma.product.findUnique({ where: { id } });
  if (!exists) throw ApiError.notFound('Product not found');
  await prisma.product.update({ where: { id }, data: { isActive: false } });
}
