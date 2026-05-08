import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiZap, FiLock, FiGlobe, FiArrowRight, FiPlus, FiLogIn, FiSun, FiMoon } from 'react-icons/fi';
import { createRoom, joinRoom } from '../services/api';
import { useRoomContext } from '../context/RoomContext';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const { setRoom, userName, setUserName, theme, toggleTheme } = useRoomContext();
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [code, setCode] = useState('');
  const [name, setName] = useState(userName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return setError('Enter your name first');
    setLoading(true);
    setError('');
    try {
      const res = await createRoom({});
      setUserName(name.trim());
      setRoom(res.data.room);
      navigate(`/room/${res.data.room.roomId}`);
    } catch {
      setError('Failed to create room. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!name.trim()) return setError('Enter your name first');
    if (!code.trim()) return setError('Enter a room code');
    setLoading(true);
    setError('');
    try {
      const res = await joinRoom({ roomId: code.trim().toUpperCase() });
      setUserName(name.trim());
      setRoom(res.data.room);
      navigate(`/room/${res.data.room.roomId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Room not found or expired');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <div className="home__bg">
        <div className="home__orb home__orb--1" />
        <div className="home__orb home__orb--2" />
        <div className="home__grid" />
      </div>

      <nav className="home__nav">
        <div className="home__logo">
          <span className="home__logo-icon">⚡</span>
          <span>KVshare</span>
        </div>
        <button className="home__theme-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
      </nav>

      <main className="home__main">
        <motion.div
          className="home__hero"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="home__badge">
            <FiZap size={12} /> No login required
          </div>
          <h1 className="home__title">
            Share Files &<br />
            <span className="home__title--accent">Chat Privately</span>
          </h1>
          <p className="home__subtitle">
            Create a private room, share the code, and instantly transfer files or chat in real-time.
            Works globally. No WiFi sharing needed.
          </p>

          <div className="home__features">
            {[
              { icon: <FiZap />, text: 'Instant transfer' },
              { icon: <FiLock />, text: 'Private rooms' },
              { icon: <FiGlobe />, text: 'Works globally' },
            ].map((f, i) => (
              <motion.div
                key={i}
                className="home__feature"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
              >
                {f.icon} {f.text}
              </motion.div>
            ))}
          </div>

          <div className="home__name-input">
            <input
              type="text"
              placeholder="Your display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
            />
          </div>

          <div className="home__actions">
            <motion.button
              className="home__btn home__btn--primary"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setMode('create'); setError(''); }}
            >
              <FiPlus /> Create Room
            </motion.button>
            <motion.button
              className="home__btn home__btn--secondary"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setMode('join'); setError(''); }}
            >
              <FiLogIn /> Join Room
            </motion.button>
          </div>

          <AnimatePresence>
            {mode === 'create' && (
              <motion.div
                className="home__panel"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <p className="home__panel-text">A unique room code will be generated for you.</p>
                {error && <p className="home__error">{error}</p>}
                <button className="home__btn home__btn--primary home__btn--full" onClick={handleCreate} disabled={loading}>
                  {loading ? 'Creating...' : <><FiArrowRight /> Create & Enter Room</>}
                </button>
              </motion.div>
            )}
            {mode === 'join' && (
              <motion.div
                className="home__panel"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <input
                  type="text"
                  placeholder="Enter room code (e.g. AX7K9P)"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  maxLength={8}
                  style={{ fontFamily: 'var(--mono)', letterSpacing: '0.2em', textAlign: 'center' }}
                  onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                />
                {error && <p className="home__error">{error}</p>}
                <button className="home__btn home__btn--primary home__btn--full" onClick={handleJoin} disabled={loading}>
                  {loading ? 'Joining...' : <><FiArrowRight /> Join Room</>}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
