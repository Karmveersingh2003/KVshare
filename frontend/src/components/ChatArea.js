import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiTrash2, FiX } from 'react-icons/fi';
import { MdOutlineSelectAll } from 'react-icons/md';
import MessageBubble from './MessageBubble';
import './ChatArea.css';

export default function ChatArea({ messages, userId, typingUser, onDelete, onDeleteBatch }) {
  const bottomRef = useRef(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const toggleSelect = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const exitSelect = () => { setSelectMode(false); setSelected(new Set()); };

  const handleBatchDelete = () => {
    if (selected.size === 0) return;
    onDeleteBatch([...selected]);
    exitSelect();
  };

  // Only own non-deleted messages are selectable
  const ownIds = new Set(messages.filter((m) => m.senderId === userId && !m.isDeleted).map((m) => m._id));

  return (
    <div className="chat-area">
      {/* Batch select toolbar */}
      <AnimatePresence>
        {selectMode && (
          <motion.div
            className="chat-area__select-bar"
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
          >
            <button className="ca-bar__btn" onClick={exitSelect}><FiX size={16} /> Cancel</button>
            <span className="ca-bar__count">{selected.size} selected</span>
            <button
              className="ca-bar__btn ca-bar__btn--select-all"
              onClick={() => setSelected(new Set(ownIds))}
            >
              <MdOutlineSelectAll size={18} /> All
            </button>
            <button
              className="ca-bar__btn ca-bar__btn--delete"
              onClick={handleBatchDelete}
              disabled={selected.size === 0}
            >
              <FiTrash2 size={15} /> Delete ({selected.size})
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {messages.length === 0 && (
        <div className="chat-area__empty">
          <span>🔒</span>
          <p>Private room ready. Start chatting or share a file.</p>
        </div>
      )}

      <AnimatePresence initial={false}>
        {messages.map((msg) => (
          <MessageBubble
            key={msg._id || msg.timestamp}
            msg={msg}
            isSelf={msg.senderId === userId}
            onDelete={onDelete}
            selectMode={selectMode && ownIds.has(msg._id)}
            selected={selected.has(msg._id)}
            onSelect={toggleSelect}
          />
        ))}
      </AnimatePresence>

      {typingUser && (
        <motion.div
          className="chat-area__typing"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <span className="chat-area__typing-dots"><span /><span /><span /></span>
          <span>{typingUser} is typing...</span>
        </motion.div>
      )}
      <div ref={bottomRef} />

      {/* Floating select mode toggle */}
      {!selectMode && messages.some((m) => m.senderId === userId && !m.isDeleted) && (
        <button className="chat-area__select-fab" onClick={() => setSelectMode(true)} title="Select messages">
          <MdOutlineSelectAll size={20} />
        </button>
      )}
    </div>
  );
}
