import { Router } from 'express';
import chatRoutes from './chat.routes.js';
import authRoutes from './auth.routes.js';
import documentRoutes from './document.routes.js';

const rootRouter = Router();

rootRouter.use('/chat', chatRoutes);
rootRouter.use('/auth', authRoutes);
rootRouter.use('/documents', documentRoutes);

export default rootRouter;