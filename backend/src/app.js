import express from 'express';
import cors from 'cors';
import rootRouter from './routes/index.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', gateway: 'api-backend' });
 });

app.use('/api', rootRouter);

app.use(errorMiddleware);

export default app;