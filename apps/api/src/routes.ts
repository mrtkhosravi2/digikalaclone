import { Router } from 'express';
import { authRouter } from './modules/auth/auth.routes';
import { productsRouter } from './modules/products/products.routes';
import { categoriesRouter } from './modules/categories/categories.routes';
import { cartRouter } from './modules/cart/cart.routes';
import { addressesRouter } from './modules/addresses/addresses.routes';
import { ordersRouter } from './modules/orders/orders.routes';
import uploadsRouter from './modules/uploads/uploads.routes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productsRouter);
apiRouter.use('/categories', categoriesRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/addresses', addressesRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/uploads', uploadsRouter);
