import { Router } from 'express';
import chatRoutes from './chat.routes.js';

const rootRouter = Router();

rootRouter.use('/chat', chatRoutes);

export default rootRouter;