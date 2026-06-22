import axios from 'axios';
import { env } from '../config/environment.js';

export const aiService = {
  async askQuestion(query) {
    const response = await axios.post(`${env.aiServiceUrl}/api/ai/chat`, { query });
    return response.data;
  },
  async ingest() {
    const response = await axios.post(`${env.aiServiceUrl}/api/ai/ingest`);
    return response.data;
  }
};