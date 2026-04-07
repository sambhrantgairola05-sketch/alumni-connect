const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Event = require('../models/Event');

// GET /api/events?approved=true
router.get('/', auth, async (req, res) => {
  try {
    const { approved } = req.query;
    const query = {};
    if (approved !== undefined) query.approved = approved === 'true';

    const events = await Event.find(query)
      .populate('createdBy', 'fullName avatarUrl')
      .sort({ eventDate: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/events
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, eventDate, location, bannerUrl } = req.body;
    if (!title || !eventDate) return res.status(400).json({ message: 'Title and date are required' });

    const event = await Event.create({
      title, description, eventDate, location, bannerUrl,
      createdBy: req.user._id,
      approved: true,
    });
    await event.populate('createdBy', 'fullName avatarUrl');
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/events/:id/rsvp
router.post('/:id/rsvp', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const idx = event.attendees.indexOf(req.user._id);
    if (idx === -1) {
      event.attendees.push(req.user._id);
    } else {
      event.attendees.splice(idx, 1);
    }
    await event.save();
    res.json({ attending: idx === -1, attendees: event.attendees });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/events/:id/approve  (admin)
router.put('/:id/approve', auth, admin, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, { approved: true }, { new: true })
      .populate('createdBy', 'fullName avatarUrl');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/events/:id  (owner or admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    const { title, description, eventDate, location, bannerUrl } = req.body;
    Object.assign(event, { title, description, eventDate, location, bannerUrl });
    await event.save();
    await event.populate('createdBy', 'fullName avatarUrl');
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/events/:id  (owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
