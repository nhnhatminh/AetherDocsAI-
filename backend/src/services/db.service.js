import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DB_DIR, 'users.json');

export const dbService = {
  init() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (!fs.existsSync(DB_FILE)) {
        console.log('[INFO] User DB not found. Initializing seed users...');
        const salt = bcrypt.genSaltSync(10);
        
        // Seed default users
        const defaultUsers = [
          {
            id: '1',
            username: 'admin',
            password: bcrypt.hashSync('adminpassword', salt),
            role: 'admin',
            createdAt: new Date().toISOString()
          },
          {
            id: '2',
            username: 'user',
            password: bcrypt.hashSync('userpassword', salt),
            role: 'user',
            createdAt: new Date().toISOString()
          }
        ];
        
        fs.writeFileSync(DB_FILE, JSON.stringify(defaultUsers, null, 2), 'utf-8');
        console.log('[SUCCESS] User DB initialized and seeded successfully.');
      }
    } catch (error) {
      console.error('[ERROR] Failed to initialize DB:', error.message);
    }
  },

  getUsers() {
    this.init();
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('[ERROR] Failed to read users from DB:', error.message);
      return [];
    }
  },

  saveUsers(users) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), 'utf-8');
      return true;
    } catch (error) {
      console.error('[ERROR] Failed to write users to DB:', error.message);
      return false;
    }
  },

  findUserByUsername(username) {
    const users = this.getUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase());
  },

  createUser(username, plainPassword, role = 'user') {
    const users = this.getUsers();
    
    // Check if user already exists
    if (this.findUserByUsername(username)) {
      throw new Error('User already exists');
    }

    const salt = bcrypt.genSaltSync(10);
    const newUser = {
      id: Date.now().toString(),
      username,
      password: bcrypt.hashSync(plainPassword, salt),
      role,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);
    
    // Return user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }
};
