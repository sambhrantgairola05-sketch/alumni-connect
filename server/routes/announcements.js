const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Announcement = require('../models/Announcement');

// GET /api/announcements
router.get('/', auth, async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('createdBy', 'fullName avatarUrl')
      .sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/announcements (admin only)
router.post('/', auth, admin, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });

    const announcement = await Announcement.create({ title, content, createdBy: req.user._id });
    await announcement.populate('createdBy', 'fullName avatarUrl');
    res.status(201).json(announcement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/announcements/:id (admin only)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const { title, content } = req.body;
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { new: true }
    ).populate('createdBy', 'fullName avatarUrl');
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });
    res.json(announcement);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/announcements/:id (admin only)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
