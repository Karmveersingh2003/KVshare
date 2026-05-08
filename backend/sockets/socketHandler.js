const Room = require('../models/Room');
const Message = require('../models/Message');

const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    socket.on('join-room', async ({ roomId, userName, userId }) => {
      try {
        const room = await Room.findOne({ roomId: roomId.toUpperCase() });
        if (!room) return socket.emit('error', { message: 'Room not found' });

        socket.join(roomId);
        socket.roomId = roomId;
        socket.userName = userName;
        socket.userId = userId;

        // Remove any stale entries for this userId before adding fresh one
        await Room.updateOne(
          { roomId },
          { $pull: { activeUsers: { userId } } }
        );
        await Room.updateOne(
          { roomId },
          { $push: { activeUsers: { socketId: socket.id, userId, name: userName, joinedAt: new Date() } } }
        );

        const updatedRoom = await Room.findOne({ roomId });
        io.to(roomId).emit('user-online', {
          socketId: socket.id,
          name: userName,
          activeUsers: updatedRoom.activeUsers,
        });

        socket.emit('joined-room', { room: updatedRoom });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('send-message', async ({ roomId, senderId, senderName, message, type = 'text' }) => {
      try {
        const saved = await Message.create({ roomId, senderId, senderName, message, type });
        io.to(roomId).emit('receive-message', saved);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('delete-message', async ({ messageId, senderId, roomId }) => {
      try {
        const msg = await Message.findById(messageId);
        if (!msg || msg.senderId !== senderId) return;
        msg.isDeleted = true;
        msg.deletedAt = new Date();
        await msg.save();
        io.to(roomId).emit('message-deleted', { messageId, roomId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('batch-delete-messages', async ({ messageIds, senderId, roomId }) => {
      try {
        await Message.updateMany(
          { _id: { $in: messageIds }, senderId },
          { $set: { isDeleted: true, deletedAt: new Date() } }
        );
        io.to(roomId).emit('messages-batch-deleted', { messageIds, roomId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('typing', ({ roomId, userName }) => {
      socket.to(roomId).emit('typing', { userName });
    });

    socket.on('stop-typing', ({ roomId }) => {
      socket.to(roomId).emit('stop-typing');
    });

    socket.on('disconnect', async () => {
      const { roomId, userName, userId } = socket;
      if (!roomId) return;

      await Room.updateOne({ roomId }, { $pull: { activeUsers: { socketId: socket.id } } });
      const updatedRoom = await Room.findOne({ roomId });

      io.to(roomId).emit('user-disconnected', {
        socketId: socket.id,
        name: userName,
        activeUsers: updatedRoom ? updatedRoom.activeUsers : [],
      });
    });
  });
};

module.exports = initSocket;
