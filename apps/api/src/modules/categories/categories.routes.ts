import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { prisma } from '../../lib/prisma';

export const categoriesRouter = Router();

const createCategorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  parentId: z.string().min(1).optional(),
});

// Public: full category tree (root categories with nested children).
categoriesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const roots = await prisma.category.findMany({
      where: { parentId: null },
      include: { children: { include: { children: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(roots);
  }),
);

// Admin: create a category.
categoriesRouter.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  validate({ body: createCategorySchema }),
  asyncHandler(async (req, res) => {
    const category = await prisma.category.create({ data: req.body });
    res.status(201).json(category);
  }),
);
