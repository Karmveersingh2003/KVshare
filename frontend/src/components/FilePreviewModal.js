import React from 'react';
import { motion } from 'framer-motion';
import { FiX, FiDownload } from 'react-icons/fi';
import './FilePreviewModal.css';

export default function FilePreviewModal({ url, name, onClose }) {
  return (
    <motion.div
      className="fpm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <div className="fpm__toolbar" onClick={(e) => e.stopPropagation()}>
        <span className="fpm__name">{name}</span>
        <div className="fpm__actions">
          <a href={url} download={name} target="_blank" rel="noreferrer" className="fpm__btn">
            <FiDownload size={18} />
          </a>
          <button className="fpm__btn" onClick={onClose}><FiX size={18} /></button>
        </div>
      </div>
      <div className="fpm__body" onClick={(e) => e.stopPropagation()}>
        <img src={url} alt={name} className="fpm__img" />
      </div>
    </motion.div>
  );
}
