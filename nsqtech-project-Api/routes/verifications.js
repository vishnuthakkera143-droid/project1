const express = require('express');
const router = express.Router();
const Verification = require('../models/Verification');
const User = require('../models/User');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// GET /api/verifications/stats (Get global dashboard stats)
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const pendingVerifications = await Verification.countDocuments({ status: 'Pending' });
    const approvedRecords = await Verification.countDocuments({ status: 'Approved' });

    res.json({
      totalUsers,
      pendingVerifications,
      approvedRecords
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching statistics' });
  }
});

// GET /api/verifications (Get verifications)
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== 'Admin') {
      // General user only sees their own verifications
      query.user = req.user.id;
    }

    const verifications = await Verification.find(query)
      .populate('user', 'username role')
      .sort({ createdAt: -1 });

    res.json(verifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching verifications' });
  }
});

// POST /api/verifications (Create verification request)
router.post('/', authenticateToken, async (req, res) => {
  const { type, userId } = req.body;

  if (!type) {
    return res.status(400).json({ message: 'Verification type is required' });
  }

  // General user can only request for themselves. Admin can request for another user if userId is provided.
  let targetUserId = req.user.id;
  if (req.user.role === 'Admin' && userId) {
    targetUserId = userId;
  }

  try {
    const newVerification = new Verification({
      user: targetUserId,
      type,
      status: 'Pending'
    });

    await newVerification.save();
    const populated = await newVerification.populate('user', 'username role');

    res.status(201).json(populated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating verification' });
  }
});

// PATCH /api/verifications/:id (Update verification status - Admin only)
router.patch('/:id', authenticateToken, adminOnly, async (req, res) => {
  const { status } = req.body;

  if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid or missing status' });
  }

  try {
    const verification = await Verification.findById(req.params.id);
    if (!verification) {
      return res.status(404).json({ message: 'Verification record not found' });
    }

    verification.status = status;
    await verification.save();
    const populated = await verification.populate('user', 'username role');

    res.json(populated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating verification' });
  }
});

module.exports = router;
