const Room = require('../models/Room');
const Message = require('../models/Message');
const File = require('../models/File');
const { cloudinary } = require('../config/cloudinary');

const cleanupExpiredRooms = async () => {
  try {
    const expiredRooms = await Room.find({ expiresAt: { $lt: new Date() } });
    for (const room of expiredRooms) {
      const files = await File.find({ roomId: room.roomId });
      await Promise.all(
        files.map((f) => cloudinary.uploader.destroy(f.publicId, { resource_type: 'auto' }).catch(() => {}))
      );
      await Promise.all([
        Room.deleteOne({ _id: room._id }),
        Message.deleteMany({ roomId: room.roomId }),
        File.deleteMany({ roomId: room.roomId }),
      ]);
    }
    if (expiredRooms.length) console.log(`Cleaned up ${expiredRooms.length} expired rooms`);
  } catch (err) {
    console.error('Cleanup error:', err.message);
  }
};

module.exports = cleanupExpiredRooms;
