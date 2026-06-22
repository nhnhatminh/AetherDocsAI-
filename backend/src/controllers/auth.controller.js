import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { dbService } from '../services/db.service.js';

const JWT_SECRET = process.env.JWT_SECRET || 'aether-docs-secret-key-321-abc';

export const authController = {
  async register(req, res, next) {
    try {
      const { username, password, role } = req.body;

      if (!username || !username.trim() || !password || !password.trim()) {
        return res.status(400).json({
          status: 'error',
          detail: 'Username and password are required and cannot be empty.'
        });
      }

      const existingUser = dbService.findUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          detail: 'Username is already taken.'
        });
      }

      // Default role to 'user' unless specified (restrict admin generation in production, but allow it for ease of testing here)
      const allowedRoles = ['admin', 'user'];
      const userRole = role && allowedRoles.includes(role.toLowerCase()) ? role.toLowerCase() : 'user';

      const user = dbService.createUser(username.trim(), password, userRole);
      
      console.log(`[INFO] New user registered: '${username}' (role: ${userRole})`);

      return res.status(201).json({
        status: 'success',
        message: 'User registered successfully.',
        user
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { username, password } = req.body;

      if (!username || !username.trim() || !password) {
        return res.status(400).json({
          status: 'error',
          detail: 'Username and password are required.'
        });
      }

      const user = dbService.findUserByUsername(username);
      if (!user) {
        return res.status(401).json({
          status: 'error',
          detail: 'Incorrect username or password.'
        });
      }

      const isPasswordValid = bcrypt.compareSync(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          status: 'error',
          detail: 'Incorrect username or password.'
        });
      }

      // Generate JWT Token (expires in 24 hours)
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      console.log(`[INFO] User logged in: '${user.username}' (role: ${user.role})`);

      return res.status(200).json({
        status: 'success',
        token,
        user: {
          username: user.username,
          role: user.role
        }
      });
    } catch (error) {
      next(error);
    }
  }
};
