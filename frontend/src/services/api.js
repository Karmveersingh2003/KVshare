import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

export const createRoom = (data) => api.post('/rooms/create', data);
export const joinRoom = (data) => api.post('/rooms/join', data);
export const getRoom = (roomId) => api.get(`/rooms/${roomId}`);
export const deleteRoom = (roomId) => api.delete(`/rooms/${roomId}`);

export const uploadFile = (roomId, formData, onProgress) =>
  api.post(`/files/upload/${roomId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });

export const getRoomFiles = (roomId) => api.get(`/files/${roomId}`);
export const getMessages = (roomId, page = 1) => api.get(`/messages/${roomId}?page=${page}`);
export const deleteMessage = (messageId, data) => api.delete(`/messages/${messageId}`, { data });
export const deleteMessages = (data) => api.post('/messages/batch-delete', data);

export default api;
