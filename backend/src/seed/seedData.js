const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

async function seed() {
  await connectDB();

  console.log('Seeding Real-Time Chat demo users and conversations...');

  const usersSpec = [
    {
      fullName: 'Demo Student',
      username: 'demo_user',
      email: 'demo@realtimechat.com',
      password: 'Password123!',
      points: 100,
      balance: 0,
      level: 2,
      badge: 'Silver',
      bio: 'Android & React Native developer',
    },
    {
      fullName: 'Puni translator',
      username: 'punitrubng',
      email: 'punitrubng@realtimechat.com',
      password: 'Password123!',
      points: 240,
      balance: 15.5,
      level: 2,
      badge: '',
      bio: 'Community language translator & mentor',
    },
    {
      fullName: 'Task planet',
      username: 'jointaskplanet',
      email: 'taskplanet@realtimechat.com',
      password: 'Password123!',
      points: 1250,
      balance: 120.0,
      level: 3,
      badge: 'Gold',
      bio: 'Official Task planet community guide',
    },
    {
      fullName: 'Aarav Sharma',
      username: 'aarav_dev',
      email: 'aarav@realtimechat.com',
      password: 'Password123!',
      points: 180,
      balance: 5.0,
      level: 1,
      badge: 'Bronze',
      bio: 'Building mobile apps with React Native',
    },
    {
      fullName: 'Priya Nair',
      username: 'priya_nair',
      email: 'priya@realtimechat.com',
      password: 'Password123!',
      points: 320,
      balance: 25.0,
      level: 4,
      badge: 'Gold',
      bio: 'UI/UX designer & community member',
    },
  ];

  const createdUsers = {};
  for (const spec of usersSpec) {
    let user = await User.findOne({ username: spec.username });
    if (!user) {
      user = await User.create(spec);
    }
    createdUsers[spec.username] = user;
  }

  const demoUser = createdUsers.demo_user;
  const puni = createdUsers.punitrubng;
  const taskPlanet = createdUsers.jointaskplanet;
  const aarav = createdUsers.aarav_dev;

  if (!aarav.referredBy) {
    aarav.referredBy = demoUser._id;
    await aarav.save();
  }

  // Request 1: Puni translator -> demo_user
  let conv1 = await Conversation.findOne({
    type: 'direct',
    participants: { $all: [demoUser._id, puni._id], $size: 2 },
  });
  if (!conv1) {
    const msgDate = new Date();
    conv1 = await Conversation.create({
      type: 'direct',
      participants: [puni._id, demoUser._id],
      initiator: puni._id,
      recipient: demoUser._id,
      requestStatus: 'pending',
      unreadCounts: new Map([[demoUser._id.toString(), 0]]),
      participantMessageCounts: new Map([
        [puni._id.toString(), 1],
        [demoUser._id.toString(), 0],
      ]),
      lastMessage: {
        text: 'Good Night 🌉',
        sender: puni._id,
        createdAt: msgDate,
        type: 'text',
      },
    });
    await Message.create({
      conversation: conv1._id,
      sender: puni._id,
      text: 'Good Night 🌉',
      status: 'delivered',
      readBy: [puni._id],
    });
  }

  // Request 2: Task planet -> demo_user
  let conv2 = await Conversation.findOne({
    type: 'direct',
    participants: { $all: [demoUser._id, taskPlanet._id], $size: 2 },
  });
  if (!conv2) {
    const msgDate = new Date();
    const text2 = '🚀 Your journey has just started. Make today your best day!';
    conv2 = await Conversation.create({
      type: 'direct',
      participants: [taskPlanet._id, demoUser._id],
      initiator: taskPlanet._id,
      recipient: demoUser._id,
      requestStatus: 'pending',
      unreadCounts: new Map([[demoUser._id.toString(), 1]]),
      participantMessageCounts: new Map([
        [taskPlanet._id.toString(), 1],
        [demoUser._id.toString(), 0],
      ]),
      lastMessage: {
        text: text2,
        sender: taskPlanet._id,
        createdAt: msgDate,
        type: 'text',
      },
    });
    await Message.create({
      conversation: conv2._id,
      sender: taskPlanet._id,
      text: text2,
      status: 'delivered',
      readBy: [taskPlanet._id],
    });
  }

  // Create a public community room
  const existingRoom = await Conversation.findOne({
    type: 'room',
    name: 'General Community Lounge',
  });
  if (!existingRoom) {
    await Conversation.create({
      type: 'room',
      name: 'General Community Lounge',
      description: 'Meet community members, share tips, and earn rewards together.',
      participants: [demoUser._id, puni._id, taskPlanet._id, aarav._id],
      initiator: taskPlanet._id,
      requestStatus: 'accepted',
      lastMessage: {
        text: 'Welcome to the General Community Lounge!',
        sender: taskPlanet._id,
        createdAt: new Date(),
        type: 'system',
      },
    });
  }

  console.log('Seed completed. Demo credentials:');
  console.log('Account 1: demo@realtimechat.com / Password123!');
  console.log('Account 2: punitrubng@realtimechat.com / Password123!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
