import { useState, useCallback } from 'react';
import { uploadFile } from '../services/api';

export const useFileUpload = (roomId, userId, userName, onUploaded) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const upload = useCallback(
    async (file) => {
      setUploading(true);
      setProgress(0);
      setError(null);
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('uploadedBy', userId);
        fd.append('uploadedByName', userName);
        const res = await uploadFile(roomId, fd, setProgress);
        onUploaded && onUploaded(res.data.message, res.data.file);
      } catch (err) {
        setError(err.response?.data?.message || 'Upload failed');
      } finally {
        setUploading(false);
        setProgress(0);
      }
    },
    [roomId, userId, userName, onUploaded]
  );

  return { upload, uploading, progress, error };
};
