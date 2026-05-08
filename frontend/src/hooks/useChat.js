import { useState, useEffect, useRef, useCallback } from 'react';
import { getSocket } from '../sockets/socket';
import { getMessages } from '../services/api';

export const useChat = (roomId, userId, userName) => {
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [activeUsers, setActiveUsers] = useState([]);
  const typingTimer = useRef(null);
  const socket = getSocket();

  useEffect(() => {
    if (!roomId) return;
    getMessages(roomId).then((res) => setMessages(res.data.messages)).catch(() => {});

    const addMsg = (msg) => setMessages((prev) => {
      if (prev.some((m) => m._id === msg._id)) return prev;
      return [...prev, msg];
    });

    const markDeleted = ({ messageId }) =>
      setMessages((prev) => prev.map((m) => m._id === messageId ? { ...m, isDeleted: true } : m));

    const markBatchDeleted = ({ messageIds }) =>
      setMessages((prev) => prev.map((m) => messageIds.includes(m._id) ? { ...m, isDeleted: true } : m));

    socket.on('receive-message', addMsg);
    socket.on('file-uploaded', addMsg);
    socket.on('message-deleted', markDeleted);
    socket.on('messages-batch-deleted', markBatchDeleted);
    socket.on('typing', ({ userName: u }) => setTypingUser(u));
    socket.on('stop-typing', () => setTypingUser(null));
    socket.on('user-online', ({ activeUsers: users }) => setActiveUsers(users));
    socket.on('user-disconnected', ({ activeUsers: users }) => setActiveUsers(users));
    socket.on('joined-room', ({ room }) => setActiveUsers(room.activeUsers));

    return () => {
      socket.off('receive-message', addMsg);
      socket.off('file-uploaded', addMsg);
      socket.off('message-deleted', markDeleted);
      socket.off('messages-batch-deleted', markBatchDeleted);
      socket.off('typing');
      socket.off('stop-typing');
      socket.off('user-online');
      socket.off('user-disconnected');
      socket.off('joined-room');
    };
  }, [roomId]);

  const sendMessage = useCallback(
    (text) => {
      if (!text.trim()) return;
      socket.emit('send-message', { roomId, senderId: userId, senderName: userName, message: text, type: 'text' });
    },
    [roomId, userId, userName]
  );

  const emitTyping = useCallback(() => {
    socket.emit('typing', { roomId, userName });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit('stop-typing', { roomId }), 2000);
  }, [roomId, userName]);

  const deleteMsg = useCallback(
    (messageId) => socket.emit('delete-message', { messageId, senderId: userId, roomId }),
    [roomId, userId]
  );

  const deleteBatch = useCallback(
    (messageIds) => socket.emit('batch-delete-messages', { messageIds, senderId: userId, roomId }),
    [roomId, userId]
  );

  return { messages, typingUser, activeUsers, sendMessage, emitTyping, deleteMsg, deleteBatch };
};
