import app from './src/app.js';
import { env } from './src/config/environment.js';

app.listen(env.port, () => {
  console.log(`API Gateway is running on host 0.0.0.0:${env.port}`);
});