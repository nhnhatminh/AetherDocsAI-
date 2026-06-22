import { Router } from 'express';
import { chatController } from '../controllers/chat.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', authenticateToken, chatController.handleChat);

export default router;