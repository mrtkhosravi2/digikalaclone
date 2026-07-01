import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as orderService from './orders.service';

export const ordersRouter = Router();

const checkoutSchema = z.object({
  addressId: z.string().min(1),
});

const idParam = z.object({ id: z.string().min(1) });

ordersRouter.use(authenticate);

ordersRouter.post(
  '/checkout',
  validate({ body: checkoutSchema }),
  asyncHandler(async (req, res) => {
    const order = await orderService.checkout(req.user!.id, req.body.addressId);
    res.status(201).json(order);
  }),
);

ordersRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await orderService.listForUser(req.user!.id));
  }),
);

ordersRouter.get(
  '/:id',
  validate({ params: idParam }),
  asyncHandler(async (req, res) => {
    res.json(await orderService.getForUser(req.user!.id, req.params.id));
  }),
);
