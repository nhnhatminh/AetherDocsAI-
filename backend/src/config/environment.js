import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const requiredEnvVariables = ['PORT', 'AI_SERVICE_URL'];

for (const variable of requiredEnvVariables) {
  if (!process.env[variable]) {
    throw new Error(`Critical Environment Variable Missing: ${variable}`);
  }
}

export const env = {
  port: process.env.PORT || 5000,
  aiServiceUrl: process.env.AI_SERVICE_URL,
  jwtSecret: process.env.JWT_SECRET || 'aether-docs-secret-key-321-abc'
};