import React, { useState, useRef, useCallback } from 'react';
import { FiSend, FiPaperclip, FiX } from 'react-icons/fi';
import { getFileIcon, isImage, isVideo } from '../utils/helpers';
import './ChatInput.css';

export default function ChatInput({ onSend, onTyping, onFileUpload, uploading, progress, uploadError }) {
  const [text, setText] = useState('');
  const [staged, setStaged] = useState(null); // { file, previewUrl, type }
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const stageFile = useCallback((file) => {
    const type = isImage(file.type) ? 'image' : isVideo(file.type) ? 'video' : 'file';
    const previewUrl = (type === 'image' || type === 'video') ? URL.createObjectURL(file) : null;
    setStaged({ file, previewUrl, type });
  }, []);

  const clearStaged = () => {
    if (staged?.previewUrl) URL.revokeObjectURL(staged.previewUrl);
    setStaged(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = () => {
    if (staged) {
      onFileUpload(staged.file);
      clearStaged();
    } else if (text.trim()) {
      onSend(text.trim());
      setText('');
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) stageFile(file);
  }, [stageFile]);

  const canSend = staged || text.trim();

  return (
    <div
      className={`ci ${dragging ? 'ci--drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {dragging && (
        <div className="ci__drop-overlay">
          <FiPaperclip size={32} />
          <span>Drop file to stage</span>
        </div>
      )}

      {/* File preview area */}
      {staged && (
        <div className="ci__staged">
          <div className="ci__staged-preview">
            {staged.type === 'image' && <img src={staged.previewUrl} alt="preview" className="ci__staged-img" />}
            {staged.type === 'video' && <video src={staged.previewUrl} className="ci__staged-img" muted />}
            {staged.type === 'file' && (
              <div className="ci__staged-file">
                <span className="ci__staged-icon">{getFileIcon(staged.file.type)}</span>
                <span className="ci__staged-name">{staged.file.name}</span>
              </div>
            )}
          </div>
          <button className="ci__staged-remove" onClick={clearStaged} title="Remove">
            <FiX size={16} />
          </button>
        </div>
      )}

      {uploading && (
        <div className="ci__progress">
          <div className="ci__progress-bar" style={{ width: `${progress}%` }} />
          <span>{progress}% uploading...</span>
        </div>
      )}
      {uploadError && <p className="ci__error">{uploadError}</p>}

      <div className="ci__row">
        <button
          className="ci__attach"
          onClick={() => fileRef.current?.click()}
          disabled={uploading || !!staged}
          title="Attach file"
        >
          <FiPaperclip size={20} />
        </button>
        <input
          ref={fileRef}
          type="file"
          style={{ display: 'none' }}
          onChange={(e) => e.target.files[0] && stageFile(e.target.files[0])}
          accept="image/*,video/*,.pdf,.zip,.doc,.docx,.ppt,.pptx,.txt,.js,.ts,.py,.json,.html,.css"
        />
        {!staged && (
          <textarea
            className="ci__input"
            placeholder="Type a message..."
            value={text}
            rows={1}
            onChange={(e) => { setText(e.target.value); onTyping(); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
          />
        )}
        {staged && !staged.previewUrl && <span className="ci__staged-label">{staged.file.name}</span>}
        <button className="ci__send" onClick={submit} disabled={!canSend || uploading}>
          <FiSend size={18} />
        </button>
      </div>
    </div>
  );
}
