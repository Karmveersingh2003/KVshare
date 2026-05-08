import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiUsers, FiFile, FiShare2 } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import { getRoomFiles } from '../services/api';
import { formatBytes, getFileIcon, downloadFile } from '../utils/helpers';
import './Sidebar.css';

export default function Sidebar({ roomId, activeUsers, open, onClose }) {
  const [files, setFiles] = useState([]);
  const [tab, setTab] = useState('users');

  useEffect(() => {
    if (tab === 'files') {
      getRoomFiles(roomId).then((r) => setFiles(r.data.files)).catch(() => {});
    }
  }, [tab, roomId]);

  const roomUrl = `${window.location.origin}/room/${roomId}`;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="sidebar__overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>
      <motion.aside
        className={`sidebar ${open ? 'sidebar--open' : ''}`}
        initial={false}
      >
        <div className="sidebar__header">
          <h3>Room Info</h3>
          <button className="sidebar__close" onClick={onClose}><FiX size={18} /></button>
        </div>

        <div className="sidebar__qr">
          <QRCodeSVG value={roomUrl} size={140} bgColor="transparent" fgColor="#a855f7" />
          <p className="sidebar__qr-label">Scan to join</p>
        </div>

        <div className="sidebar__code-box">
          <span className="sidebar__code">{roomId}</span>
          <button
            className="sidebar__share"
            onClick={() => navigator.share?.({ title: 'Join my KVshare room', url: roomUrl }) || navigator.clipboard.writeText(roomUrl)}
          >
            <FiShare2 size={14} /> Share
          </button>
        </div>

        <div className="sidebar__tabs">
          {[{ id: 'users', icon: <FiUsers size={14} />, label: 'Users' }, { id: 'files', icon: <FiFile size={14} />, label: 'Files' }].map((t) => (
            <button
              key={t.id}
              className={`sidebar__tab ${tab === t.id ? 'sidebar__tab--active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="sidebar__content">
          {tab === 'users' && (
            <ul className="sidebar__users">
              {activeUsers.map((u) => (
                <li key={u.socketId} className="sidebar__user">
                  <div className="sidebar__avatar">{(u.name || 'A')[0].toUpperCase()}</div>
                  <span>{u.name || 'Anonymous'}</span>
                  <span className="sidebar__online" />
                </li>
              ))}
              {activeUsers.length === 0 && <p className="sidebar__empty">No users online</p>}
            </ul>
          )}
          {tab === 'files' && (
            <ul className="sidebar__files">
              {files.map((f) => (
                <li key={f._id} className="sidebar__file">
                  <span className="sidebar__file-icon">{getFileIcon(f.fileType)}</span>
                  <div className="sidebar__file-info">
                    <span className="sidebar__file-name">{f.fileName}</span>
                    <span className="sidebar__file-size">{formatBytes(f.fileSize)}</span>
                  </div>
                  <button onClick={() => downloadFile(f.fileUrl, f.fileName)} className="sidebar__dl" title="Download">↓</button>
                </li>
              ))}
              {files.length === 0 && <p className="sidebar__empty">No files shared yet</p>}
            </ul>
          )}
        </div>
      </motion.aside>
    </>
  );
}
