const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Connection = require('../models/Connection');
const Message = require('../models/Message');

// GET /api/connections/my
router.get('/my', auth, async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [{ requester: req.user._id }, { recipient: req.user._id }],
    })
      .populate('requester', 'fullName avatarUrl jobTitle currentCompany')
      .populate('recipient', 'fullName avatarUrl jobTitle currentCompany');
    res.json(connections);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/connections/request/:userId
router.post('/request/:userId', auth, async (req, res) => {
  try {
    const recipientId = req.params.userId;
    if (recipientId === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot connect with yourself' });

    const existing = await Connection.findOne({
      $or: [
        { requester: req.user._id, recipient: recipientId },
        { requester: recipientId, recipient: req.user._id },
      ],
    });
    if (existing) return res.status(400).json({ message: 'Connection already exists', connection: existing });

    const connection = await Connection.create({ requester: req.user._id, recipient: recipientId });
    await connection.populate('requester', 'fullName avatarUrl');
    await connection.populate('recipient', 'fullName avatarUrl');

    // Auto-send a connection notification message to the recipient
    await Message.create({
      sender: req.user._id,
      recipient: recipientId,
      content: `👋 Hi! I'd like to connect with you on AlumniConnect.`,
    });

    res.status(201).json(connection);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/connections/:id/accept
router.put('/:id/accept', auth, async (req, res) => {
  try {
    const connection = await Connection.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { status: 'accepted' },
      { new: true }
    ).populate('requester', 'fullName avatarUrl').populate('recipient', 'fullName avatarUrl');
    if (!connection) return res.status(404).json({ message: 'Connection not found' });
    res.json(connection);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/connections/:id/reject
router.put('/:id/reject', auth, async (req, res) => {
  try {
    const connection = await Connection.findOneAndDelete({
      _id: req.params.id, recipient: req.user._id,
    });
    if (!connection) return res.status(404).json({ message: 'Connection not found' });
    res.json({ message: 'Connection rejected' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
