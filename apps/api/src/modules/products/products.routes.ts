import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, requireRole } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createProductSchema,
  listProductsQuery,
  productIdParam,
  productSlugParam,
  updateProductSchema,
} from './products.schemas';
import * as productService from './products.service';

export const productsRouter = Router();

// --- Public ---

productsRouter.get(
  '/',
  validate({ query: listProductsQuery }),
  asyncHandler(async (req, res) => {
    const result = await productService.list(req.query as never);
    res.json(result);
  }),
);

productsRouter.get(
  '/:slug',
  validate({ params: productSlugParam }),
  asyncHandler(async (req, res) => {
    const product = await productService.getBySlug(req.params.slug);
    res.json(product);
  }),
);

// --- Admin ---

productsRouter.post(
  '/',
  authenticate,
  requireRole('ADMIN'),
  validate({ body: createProductSchema }),
  asyncHandler(async (req, res) => {
    const product = await productService.create(req.body);
    res.status(201).json(product);
  }),
);

productsRouter.patch(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validate({ params: productIdParam, body: updateProductSchema }),
  asyncHandler(async (req, res) => {
    const product = await productService.update(req.params.id, req.body);
    res.json(product);
  }),
);

productsRouter.delete(
  '/:id',
  authenticate,
  requireRole('ADMIN'),
  validate({ params: productIdParam }),
  asyncHandler(async (req, res) => {
    await productService.remove(req.params.id);
    res.status(204).send();
  }),
);
