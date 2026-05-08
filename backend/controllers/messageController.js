const Message = require('../models/Message');

const getMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ roomId })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ success: true, messages: messages.reverse(), page });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Soft delete — marks as deleted, broadcasts to room
const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { senderId, roomId } = req.body;

    const msg = await Message.findById(messageId);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    if (msg.senderId !== senderId) return res.status(403).json({ success: false, message: 'Not your message' });

    msg.isDeleted = true;
    msg.deletedAt = new Date();
    await msg.save();

    res.json({ success: true, message: msg });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Batch delete
const deleteMessages = async (req, res) => {
  try {
    const { messageIds, senderId, roomId } = req.body;

    // Only delete messages owned by this sender
    await Message.updateMany(
      { _id: { $in: messageIds }, senderId },
      { $set: { isDeleted: true, deletedAt: new Date() } }
    );

    const updated = await Message.find({ _id: { $in: messageIds }, senderId });
    res.json({ success: true, messages: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getMessages, deleteMessage, deleteMessages };
