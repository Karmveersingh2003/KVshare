import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMenu, FiCopy, FiCheck, FiUsers, FiLogOut, FiSun, FiMoon } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useRoomContext } from '../context/RoomContext';
import './RoomHeader.css';

export default function RoomHeader({ roomId, activeUsers, onMenuClick }) {
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useRoomContext();

  const copy = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="rh">
      <button className="rh__menu" onClick={onMenuClick}><FiMenu size={20} /></button>
      <div className="rh__info">
        <span className="rh__logo">⚡ KVshare</span>
        <div className="rh__code-wrap">
          <span className="rh__code">{roomId}</span>
          <button className="rh__copy" onClick={copy} title="Copy room code">
            <AnimatePresence mode="wait">
              {copied
                ? <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }}><FiCheck size={14} color="var(--green)" /></motion.span>
                : <motion.span key="copy" initial={{ scale: 0 }} animate={{ scale: 1 }}><FiCopy size={14} /></motion.span>
              }
            </AnimatePresence>
          </button>
        </div>
      </div>
      <div className="rh__right">
        <div className="rh__users">
          <FiUsers size={14} />
          <span>{activeUsers.length}</span>
        </div>
        <button className="rh__theme" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
        </button>
        <button className="rh__leave" onClick={() => navigate('/')} title="Leave room">
          <FiLogOut size={18} />
        </button>
      </div>
    </header>
  );
}
