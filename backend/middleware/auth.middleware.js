const jwt = require('jsonwebtoken');

// 1. التحقق من التوكن (هل هو مسجل دخول؟)
const verifyToken = (req, res, next) => {
  const token = req.header('auth-token');
  if (!token) return res.status(401).send('Access Denied');

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // حفظ بيانات المستخدم لاستخدامها لاحقاً
    next();
  } catch (err) {
    res.status(400).send('Invalid Token');
  }
};

// 2. التحقق من الأدمن (هل هو أدمن؟)
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).send('Access Denied: Admins Only');
  }
};

module.exports = { verifyToken, isAdmin };