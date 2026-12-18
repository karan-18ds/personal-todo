const router = require('express').Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

router.use(auth); 

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const safe = (u) => ({ id: u._id, name: u.name, email: u.email, createdAt: u.createdAt });


router.get('/', async (req, res) => {
  const user = await User.findById(req.userId);
  res.json(safe(user));
});


router.put('/', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();

  if (!name) return res.status(400).json({ message: 'Name is required' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });

  
  if (await User.exists({ email, _id: { $ne: req.userId } })) {
    return res.status(409).json({ message: 'That email is already used by another account' });
  }

  const user = await User.findById(req.userId);
  user.name = name;
  user.email = email;
  await user.save();
  res.json(safe(user));
});


router.put('/password', async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'New password must be at least 8 characters' });
  }

  const user = await User.findById(req.userId).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  user.password = newPassword; 
  await user.save();
  res.json({ message: 'Password updated' });
});

module.exports = router;