import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'aether-docs-secret-key-321-abc';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Token format: Bearer <token>
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      status: 'error',
      detail: 'Access Token is missing. Authentication required.'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.warn(`[WARN] JWT verification failed: ${err.message}`);
      return res.status(403).json({
        status: 'error',
        detail: 'Access Token is invalid or expired.'
      });
    }

    req.user = decoded; // Contains id, username, role
    next();
  });
};

export const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        detail: 'User context is missing. Authentication required.'
      });
    }

    if (req.user.role !== role) {
      console.warn(`[WARN] Role access denied: User '${req.user.username}' (role: ${req.user.role}) attempted to access ${role}-only API.`);
      return res.status(403).json({
        status: 'error',
        detail: `Access Forbidden. Only users with '${role}' role are allowed.`
      });
    }

    next();
  };
};
