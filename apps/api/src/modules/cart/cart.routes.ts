import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import * as cartService from './cart.service';

export const cartRouter = Router();

const addItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).default(1),
});

const updateItemSchema = z.object({
  quantity: z.number().int().min(0),
});

const productParam = z.object({ productId: z.string().min(1) });

// All cart routes require a logged-in user.
cartRouter.use(authenticate);

cartRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await cartService.getCart(req.user!.id));
  }),
);

cartRouter.post(
  '/items',
  validate({ body: addItemSchema }),
  asyncHandler(async (req, res) => {
    const cart = await cartService.addItem(req.user!.id, req.body.productId, req.body.quantity);
    res.status(201).json(cart);
  }),
);

cartRouter.patch(
  '/items/:productId',
  validate({ params: productParam, body: updateItemSchema }),
  asyncHandler(async (req, res) => {
    const cart = await cartService.updateItem(
      req.user!.id,
      req.params.productId,
      req.body.quantity,
    );
    res.json(cart);
  }),
);

cartRouter.delete(
  '/items/:productId',
  validate({ params: productParam }),
  asyncHandler(async (req, res) => {
    res.json(await cartService.removeItem(req.user!.id, req.params.productId));
  }),
);

cartRouter.delete(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await cartService.clear(req.user!.id));
  }),
);
