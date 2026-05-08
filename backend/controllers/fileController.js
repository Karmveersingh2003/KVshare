const File = require('../models/File');
const Message = require('../models/Message');

// io instance set from server.js
let _io = null;
const setIO = (io) => { _io = io; };

const uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    const { roomId } = req.params;
    const { uploadedBy, uploadedByName } = req.body;

    const file = await File.create({
      roomId,
      fileUrl: req.file.path,
      publicId: req.file.filename,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedBy,
      uploadedByName,
    });

    const msgType = req.file.mimetype.startsWith('image/')
      ? 'image'
      : req.file.mimetype.startsWith('video/')
      ? 'video'
      : 'file';

    const message = await Message.create({
      roomId,
      senderId: uploadedBy,
      senderName: uploadedByName,
      message: req.file.originalname,
      type: msgType,
      fileUrl: req.file.path,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
    });

    // Broadcast to all users in the room in real-time
    if (_io) _io.to(roomId).emit('file-uploaded', message);

    res.status(201).json({ success: true, file, message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getRoomFiles = async (req, res) => {
  try {
    const files = await File.find({ roomId: req.params.roomId }).sort({ uploadedAt: -1 });
    res.json({ success: true, files });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { uploadFile, getRoomFiles, setIO };
