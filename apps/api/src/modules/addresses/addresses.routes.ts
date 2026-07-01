import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../lib/errors';

export const addressesRouter = Router();

const addressSchema = z.object({
  fullName: z.string().min(2).max(80),
  phone: z.string().regex(/^09\d{9}$/, 'Phone must be 09xxxxxxxxx'),
  province: z.string().min(2),
  city: z.string().min(2),
  postalCode: z.string().regex(/^\d{10}$/, 'Postal code must be 10 digits'),
  line: z.string().min(5).max(300),
  isDefault: z.boolean().default(false),
});

const idParam = z.object({ id: z.string().min(1) });

addressesRouter.use(authenticate);

addressesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
    });
    res.json(addresses);
  }),
);

addressesRouter.post(
  '/',
  validate({ body: addressSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const address = await prisma.$transaction(async (tx) => {
      if (req.body.isDefault) {
        await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
      }
      return tx.address.create({ data: { ...req.body, userId } });
    });
    res.status(201).json(address);
  }),
);

addressesRouter.delete(
  '/:id',
  validate({ params: idParam }),
  asyncHandler(async (req, res) => {
    const result = await prisma.address.deleteMany({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (result.count === 0) throw ApiError.notFound('Address not found');
    res.status(204).send();
  }),
);
