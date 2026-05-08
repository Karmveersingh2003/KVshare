const Room = require('../models/Room');
const Message = require('../models/Message');
const File = require('../models/File');
const { cloudinary } = require('../config/cloudinary');
const { generateRoomCode } = require('../utils/roomUtils');

const createRoom = async (req, res) => {
  try {
    const { maxUsers = 10 } = req.body;
    const expiryHours = parseInt(process.env.ROOM_EXPIRY_HOURS) || 24;

    let roomId, exists;
    do {
      roomId = generateRoomCode();
      exists = await Room.findOne({ roomId });
    } while (exists);

    const room = await Room.create({
      roomId,
      expiresAt: new Date(Date.now() + expiryHours * 60 * 60 * 1000),
      maxUsers,
    });

    res.status(201).json({ success: true, room });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const joinRoom = async (req, res) => {
  try {
    const { roomId } = req.body;
    const room = await Room.findOne({ roomId: roomId.toUpperCase() });

    if (!room) return res.status(404).json({ success: false, message: 'Room not found or expired' });
    if (room.activeUsers.length >= room.maxUsers)
      return res.status(403).json({ success: false, message: 'Room is full' });

    res.json({ success: true, room });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId.toUpperCase() });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, room });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const files = await File.find({ roomId });

    await Promise.all(
      files.map((f) => cloudinary.uploader.destroy(f.publicId, { resource_type: 'auto' }))
    );

    await Promise.all([
      Room.deleteOne({ roomId }),
      Message.deleteMany({ roomId }),
      File.deleteMany({ roomId }),
    ]);

    res.json({ success: true, message: 'Room deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createRoom, joinRoom, getRoom, deleteRoom };
