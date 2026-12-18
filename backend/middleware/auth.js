const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please sign in' });

    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    if (!(await User.exists({ _id: id }))) return res.status(401).json({ message: 'Account not found' });

    req.userId = id; // the server decides who the user is, never the client
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please sign in again' });
  }
};