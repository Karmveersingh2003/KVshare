# KVshare — Real-Time File Sharing & Private Chat

A WhatsApp-style temporary private room-based file transfer and chat system. Create or join private rooms using unique random codes. No login required.



## Tech Stack

| Layer      | Technology                                                                                 |
|------------|--------------------------------------------------------------------------------------------|
| Frontend   | ReactJS, React Router DOM v6, Axios, Socket.IO Client, Framer Motion, React Icons, qrcode.react, Plain CSS |
| Backend    | NodeJS, ExpressJS, Socket.IO, Multer, Multer-Storage-Cloudinary, Mongoose, Compression, xss-clean |
| Database   | MongoDB Atlas                                                                              |
| Storage    | Cloudinary                                                                                 |
| Security   | Helmet, CORS, express-rate-limit, xss-clean, jsonwebtoken                                 |
| Deployment | Frontend → Vercel, Backend → Render/Railway                                               |

---

## Features

- Private temporary rooms with unique 6-char alphanumeric codes
- Real-time chat with typing indicators
- Drag-and-drop file uploads (images, videos, PDFs, ZIP, DOCX, code files)
- File preview (image modal, video player, PDF viewer)
- QR code room sharing (`qrcode.react`)
- Auto-expiring rooms (24h or configurable) with hourly cleanup cron
- Mobile-first responsive dark UI
- Glassmorphism + Framer Motion animations
- No login / no signup required
- Socket.IO isolated room architecture
- Global error handler middleware
- Response compression

