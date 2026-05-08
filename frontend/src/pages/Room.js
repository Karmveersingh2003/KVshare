import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRoomContext } from '../context/RoomContext';
import { getSocket, disconnectSocket } from '../sockets/socket';
import { getRoom } from '../services/api';
import { useChat } from '../hooks/useChat';
import { useFileUpload } from '../hooks/useFileUpload';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import ChatInput from '../components/ChatInput';
import RoomHeader from '../components/RoomHeader';
import './Room.css';

export default function Room() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { room, setRoom, userName, userId } = useRoomContext();
  const [loading, setLoading] = useState(!room);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { messages, typingUser, activeUsers, sendMessage, emitTyping, deleteMsg, deleteBatch } = useChat(
    roomId, userId, userName
  );

  const { upload, uploading, progress, error: uploadError } = useFileUpload(roomId, userId, userName);

  useEffect(() => {
    const init = async () => {
      try {
        if (!room) {
          const res = await getRoom(roomId);
          setRoom(res.data.room);
        }
        const socket = getSocket();
        socket.emit('join-room', { roomId, userName: userName || 'Anonymous', userId });
      } catch {
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    init();
    return () => disconnectSocket();
  }, [roomId]);

  if (loading) return (
    <div className="room__loading">
      <div className="room__spinner" />
      <p>Connecting to room...</p>
    </div>
  );

  return (
    <div className="room">
      <Sidebar roomId={roomId} activeUsers={activeUsers} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="room__main">
        <RoomHeader roomId={roomId} activeUsers={activeUsers} onMenuClick={() => setSidebarOpen(true)} />
        <ChatArea
          messages={messages}
          userId={userId}
          typingUser={typingUser}
          onDelete={deleteMsg}
          onDeleteBatch={deleteBatch}
        />
        <ChatInput
          onSend={sendMessage}
          onTyping={emitTyping}
          onFileUpload={upload}
          uploading={uploading}
          progress={progress}
          uploadError={uploadError}
        />
      </div>
    </div>
  );
}
