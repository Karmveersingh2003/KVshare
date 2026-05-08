const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true, uppercase: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  activeUsers: [{ socketId: String, userId: String, name: String, joinedAt: Date }],
  maxUsers: { type: Number, default: 10 },
  isPasswordProtected: { type: Boolean, default: false },
  password: { type: String, default: null },
});

roomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Room', roomSchema);
