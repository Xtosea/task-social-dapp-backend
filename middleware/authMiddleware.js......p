import jwt from 'jsonwebtoken';

export function verifyAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json({ error: 'No token provided' });

    // Expect "Bearer <token>"
    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Invalid token format' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Only allow admin role
    if (decoded.role !== 'admin') return res.status(403).json({ error: 'Forbidden: admin only' });

    // Save info to request
    req.adminId = decoded.sub;
    req.role = decoded.role;

    next();
  } catch (err) {
    console.error('JWT error:', err);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}