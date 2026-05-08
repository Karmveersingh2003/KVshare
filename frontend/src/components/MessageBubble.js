import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDownload, FiMaximize2, FiMoreVertical, FiTrash2 } from 'react-icons/fi';
import { MdOutlineCheckBox, MdOutlineCheckBoxOutlineBlank } from 'react-icons/md';
import { formatTime, formatBytes, isImage, getFileIcon, downloadFile } from '../utils/helpers';
import FilePreviewModal from './FilePreviewModal';
import './MessageBubble.css';

export default function MessageBubble({ msg, isSelf, onDelete, selectMode, selected, onSelect }) {
  const [preview, setPreview] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  if (msg.isDeleted) return (
    <div className={`mb mb--deleted ${isSelf ? 'mb--self' : 'mb--other'}`}>
      <div className="mb__bubble mb__bubble--deleted">
        <span className="mb__deleted-text">🚫 This message was deleted</span>
        <span className="mb__time">{formatTime(msg.timestamp)}</span>
      </div>
    </div>
  );

  const hasFile = ['image', 'video', 'file'].includes(msg.type);

  const renderContent = () => {
    if (msg.type === 'image') return (
      <div className="mb__img-wrap" onClick={() => !selectMode && setPreview(true)}>
        <img src={msg.fileUrl} alt={msg.fileName} className="mb__img" loading="lazy" />
        {!selectMode && <div className="mb__img-overlay"><FiMaximize2 /></div>}
      </div>
    );
    if (msg.type === 'video') return (
      <video src={msg.fileUrl} controls={!selectMode} className="mb__video" />
    );
    if (msg.type === 'file') return (
      <div className="mb__file">
        <span className="mb__file-icon">{getFileIcon(msg.fileType)}</span>
        <div className="mb__file-info">
          <span className="mb__file-name">{msg.fileName}</span>
          {msg.fileSize && <span className="mb__file-size">{formatBytes(msg.fileSize)}</span>}
        </div>
        {!selectMode && (
          <button className="mb__download" onClick={() => downloadFile(msg.fileUrl, msg.fileName)} title="Download">
            <FiDownload size={16} />
          </button>
        )}
      </div>
    );
    return <p className="mb__text">{msg.message}</p>;
  };

  return (
    <>
      <motion.div
        className={`mb ${isSelf ? 'mb--self' : 'mb--other'} ${selectMode ? 'mb--selectable' : ''} ${selected ? 'mb--selected' : ''}`}
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        onClick={() => selectMode && onSelect(msg._id)}
      >
        {/* Batch select checkbox */}
        {selectMode && (
          <div className="mb__checkbox">
            {selected
              ? <MdOutlineCheckBox size={20} color="var(--accent)" />
              : <MdOutlineCheckBoxOutlineBlank size={20} color="var(--text-muted)" />
            }
          </div>
        )}

        {!isSelf && <span className="mb__name">{msg.senderName}</span>}

        <div className="mb__row">
          <div className="mb__bubble">
            {renderContent()}
            <span className="mb__time">{formatTime(msg.timestamp)}</span>
          </div>

          {/* 3-dot menu — only show for own messages, not in select mode */}
          {isSelf && !selectMode && (
            <div className="mb__menu-wrap" ref={menuRef}>
              <button className="mb__menu-btn" onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}>
                <FiMoreVertical size={15} />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="mb__menu"
                    initial={{ opacity: 0, scale: 0.9, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -4 }}
                    transition={{ duration: 0.12 }}
                  >
                    {hasFile && (
                      <button className="mb__menu-item" onClick={() => { downloadFile(msg.fileUrl, msg.fileName); setMenuOpen(false); }}>
                        <FiDownload size={14} /> Download
                      </button>
                    )}
                    <button className="mb__menu-item mb__menu-item--danger" onClick={() => { onDelete(msg._id); setMenuOpen(false); }}>
                      <FiTrash2 size={14} /> Delete
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>

      {preview && isImage(msg.fileType || '') && (
        <FilePreviewModal url={msg.fileUrl} name={msg.fileName} onClose={() => setPreview(false)} />
      )}
    </>
  );
}
