const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]{3,30}$/, 'Username must be 3-30 lowercase alphanumeric or underscore characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: 240,
    },
    points: {
      type: Number,
      default: 100,
      min: 0,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
    level: {
      type: Number,
      default: 1,
      min: 1,
    },
    badge: {
      type: String,
      enum: ['', 'Bronze', 'Silver', 'Gold', 'Platinum'],
      default: '',
    },
    role: {
      type: String,
      enum: ['user', 'support', 'admin'],
      default: 'user',
    },
    referralCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ fullName: 'text', username: 'text' });
userSchema.index({ createdAt: -1 });
userSchema.index({ referredBy: 1 });

userSchema.pre('save', async function preSave(next) {
  if (!this.referralCode) {
    const prefix = (this.username || 'USR').slice(0, 4).toUpperCase();
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.referralCode = `${prefix}${randomPart}`;
  }

  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.getProfileCompletion = function getProfileCompletion() {
  let score = 30;
  if (this.fullName && this.fullName.trim().length >= 2) score += 20;
  if (this.avatar) score += 25;
  if (this.bio && this.bio.trim().length > 0) score += 25;
  return Math.min(100, score);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    _id: this._id.toString(),
    fullName: this.fullName,
    username: this.username,
    email: this.email,
    avatar: this.avatar || '',
    bio: this.bio || '',
    points: this.points ?? 100,
    balance: this.balance ?? 0,
    level: this.level ?? 1,
    badge: this.badge || '',
    role: this.role || 'user',
    referralCode: this.referralCode || '',
    profileCompletion: this.getProfileCompletion(),
    isOnline: Boolean(this.isOnline),
    lastSeen: this.lastSeen,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
