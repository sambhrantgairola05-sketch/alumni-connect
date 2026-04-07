const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const Job = require('../models/Job');

// GET /api/jobs
router.get('/', auth, async (req, res) => {
  try {
    const { approved, search, type } = req.query;
    const query = {};
    if (approved !== undefined) query.approved = approved === 'true';
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const jobs = await Job.find(query)
      .populate('postedBy', 'fullName avatarUrl')
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs
router.post('/', auth, async (req, res) => {
  try {
    const { title, company, location, type, description, applyLink } = req.body;
    if (!title || !company) return res.status(400).json({ message: 'Title and company are required' });

    const job = await Job.create({
      title, company, location, type, description, applyLink,
      postedBy: req.user._id,
      approved: true,
    });
    await job.populate('postedBy', 'fullName avatarUrl');
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/jobs/:id/approve  (admin)
router.put('/:id/approve', auth, admin, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, { approved: true }, { new: true })
      .populate('postedBy', 'fullName avatarUrl');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/jobs/:id  (owner or admin)
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    const { title, company, location, type, description, applyLink } = req.body;
    Object.assign(job, { title, company, location, type, description, applyLink });
    await job.save();
    await job.populate('postedBy', 'fullName avatarUrl');
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/jobs/:id  (owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Forbidden' });
    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
