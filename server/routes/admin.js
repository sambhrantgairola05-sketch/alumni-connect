const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const User = require('../models/User');
const Event = require('../models/Event');
const Job = require('../models/Job');

// GET /api/admin/stats
router.get('/stats', auth, admin, async (req, res) => {
  try {
    const [totalAlumni, totalEvents, totalJobs, pendingJobs, pendingEvents, recentUsers] = await Promise.all([
      User.countDocuments({ role: 'alumni' }),
      Event.countDocuments({ approved: true }),
      Job.countDocuments({ approved: true }),
      Job.countDocuments({ approved: false }),
      Event.countDocuments({ approved: false }),
      User.find({ role: 'alumni' }).select('fullName email createdAt avatarUrl').sort({ createdAt: -1 }).limit(5),
    ]);

    // Monthly registrations for chart (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyData = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, role: 'alumni' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const chartData = monthlyData.map((d) => ({
      month: months[d._id.month - 1],
      registrations: d.count,
    }));

    res.json({ totalAlumni, totalEvents, totalJobs, pendingJobs, pendingEvents, recentUsers, chartData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', auth, admin, async (req, res) => {
  try {
    const users = await User.find().select('-password -resetPasswordToken -resetPasswordExpires').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', auth, admin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['alumni', 'admin'].includes(role))
      return res.status(400).json({ message: 'Invalid role' });

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/jobs/pending
router.get('/jobs/pending', auth, admin, async (req, res) => {
  try {
    const jobs = await Job.find({ approved: false }).populate('postedBy', 'fullName avatarUrl').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/events/pending
router.get('/events/pending', auth, admin, async (req, res) => {
  try {
    const events = await Event.find({ approved: false }).populate('createdBy', 'fullName avatarUrl').sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
