const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const User = require('../models/User');

// GET /api/users/me
router.get('/me', auth, async (req, res) => {
  res.json(req.user);
});

// PUT /api/users/me
router.put('/me', auth, async (req, res) => {
  try {
    const allowed = ['fullName', 'graduationYear', 'department', 'degree', 'currentCompany',
      'jobTitle', 'location', 'bio', 'linkedinUrl', 'avatarUrl', 'isPublic'];
    const updates = {};
    allowed.forEach((field) => { if (req.body[field] !== undefined) updates[field] = req.body[field]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/directory?page=1&limit=12&search=&department=&graduationYear=
router.get('/directory', auth, async (req, res) => {
  try {
    const { page = 1, limit = 12, search = '', department = '', graduationYear = '' } = req.query;
    const query = { isPublic: true };

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { currentCompany: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = { $regex: department, $options: 'i' };
    if (graduationYear) query.graduationYear = Number(graduationYear);

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpires -email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -resetPasswordToken -resetPasswordExpires');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
