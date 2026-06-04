import { aiService } from '../services/ai.service.js';

export const chatController = {
  async handleChat(req, res, next) {
    try {
      const { query } = req.body;
      
      if (!query || !query.trim()) {
        return res.status(400).json({
          status: 'error',
          detail: 'Query string cannot be empty or whitespaces.'
        });
      }
      
      const result = await aiService.askQuestion(query);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
};