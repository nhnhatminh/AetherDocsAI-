import express from 'express';
import cors from 'cors';
import rootRouter from './routes/index.js';
import { errorMiddleware } from './middlewares/error.middleware.js';
import { dbService } from './services/db.service.js';

const app = express();

// Initialize users database and seed accounts
dbService.init();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', gateway: 'api-backend' });
 });

app.use('/api', rootRouter);

app.use(errorMiddleware);

export default app;