const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticateToken, adminOnly } = require('../middleware/auth');

// GET /api/users (Admin only)
router.get('/', authenticateToken, adminOnly, async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

// POST /api/users (Admin only)
router.post('/', authenticateToken, adminOnly, async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !role) {
    return res.status(400).json({ message: 'Username and role are required' });
  }

  // Set default password if not specified
  const passwordToUse = password || 'password123';

  try {
    const userExists = await User.findOne({ username });
    if (userExists) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(passwordToUse, salt);

    const newUser = new User({
      username,
      password: hashedPassword,
      role
    });

    await newUser.save();

    // Return the new user without password
    res.status(201).json({
      _id: newUser._id,
      username: newUser.username,
      role: newUser.role,
      createdAt: newUser.createdAt
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating user' });
  }
});

module.exports = router;
