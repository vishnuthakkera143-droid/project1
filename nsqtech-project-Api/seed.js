require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Verification = require('./models/Verification');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nsqtech';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Verification.deleteMany({});
    console.log('Existing data cleared.');

    // Create Admin User
    const adminSalt = await bcrypt.genSalt(10);
    const adminHashedPassword = await bcrypt.hash('adminpassword', adminSalt);
    const adminUser = new User({
      username: 'admin',
      password: adminHashedPassword,
      role: 'Admin'
    });
    await adminUser.save();
    console.log('Admin user seeded: username="admin", password="adminpassword"');

    // Create General Users
    const userSalt = await bcrypt.genSalt(10);
    const userHashedPassword = await bcrypt.hash('userpassword', userSalt);
    const generalUser = new User({
      username: 'user',
      password: userHashedPassword,
      role: 'General User'
    });
    await generalUser.save();
    console.log('General user seeded: username="user", password="userpassword"');

    const anotherUserHashedPassword = await bcrypt.hash('password123', userSalt);
    const vishnuUser = new User({
      username: 'Vishnu',
      password: anotherUserHashedPassword,
      role: 'Admin'
    });
    await vishnuUser.save();

    const rahulUser = new User({
      username: 'Rahul',
      password: anotherUserHashedPassword,
      role: 'General User'
    });
    await rahulUser.save();
    console.log('Vishnu and Rahul seeded.');

    // Create Initial Verifications for generalUser ("user")
    const verifications = [
      {
        user: generalUser._id,
        type: 'PAN Verification',
        status: 'Approved'
      },
      {
        user: generalUser._id,
        type: 'Address Check',
        status: 'Pending'
      },
      {
        user: rahulUser._id,
        type: 'Aadhaar Verification',
        status: 'Approved'
      },
      {
        user: rahulUser._id,
        type: 'Income Proof Check',
        status: 'Pending'
      }
    ];

    await Verification.insertMany(verifications);
    console.log('Initial verification records seeded.');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

seed();
