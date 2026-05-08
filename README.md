# KVshare — Real-Time File Sharing & Private Chat

A WhatsApp-style temporary private room-based file transfer and chat system. Create or join private rooms using unique random codes. No login required.

---

## Project Structure

```
KVshare/
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── ChatArea.js / .css
│       │   ├── ChatInput.js / .css
│       │   ├── FilePreviewModal.js / .css
│       │   ├── MessageBubble.js / .css
│       │   ├── RoomHeader.js / .css
│       │   └── Sidebar.js / .css
│       ├── context/
│       │   └── RoomContext.js
│       ├── hooks/
│       │   ├── useChat.js
│       │   └── useFileUpload.js
│       ├── pages/
│       │   ├── Home.js / .css
│       │   ├── Room.js / .css
│       │   └── NotFound.js
│       ├── services/
│       │   └── api.js
│       ├── sockets/
│       │   └── socket.js
│       ├── styles/
│       │   └── global.css
│       ├── utils/
│       │   └── helpers.js
│       ├── App.js
│       └── index.js
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── fileController.js
│   │   ├── messageController.js
│   │   └── roomController.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── models/
│   │   ├── File.js
│   │   ├── Message.js
│   │   └── Room.js
│   ├── routes/
│   │   ├── files.js
│   │   ├── messages.js
│   │   └── rooms.js
│   ├── sockets/
│   │   └── socketHandler.js
│   ├── utils/
│   │   ├── cleanup.js
│   │   └── roomUtils.js
│   └── server.js
└── README.md
```

---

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

---

## Quick Start

### Backend

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # fill in your values
npm start
```

---

## Environment Variables

### Backend `.env`

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/kvshare
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
ROOM_EXPIRY_HOURS=24
MAX_FILE_SIZE_MB=50
```

### Frontend `.env`

```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

---

## API Endpoints

| Method | Endpoint                  | Description           |
|--------|---------------------------|-----------------------|
| POST   | /api/rooms/create         | Create a new room     |
| POST   | /api/rooms/join           | Join existing room    |
| GET    | /api/rooms/:roomId        | Get room info         |
| DELETE | /api/rooms/:roomId        | Delete room           |
| POST   | /api/files/upload/:roomId | Upload file to room   |
| GET    | /api/files/:roomId        | Get room files        |
| GET    | /api/messages/:roomId     | Get room messages     |
| GET    | /health                   | Server health check   |

---

## Socket Events

| Event             | Direction       | Description             |
|-------------------|-----------------|-------------------------|
| join-room         | Client → Server | Join a room             |
| send-message      | Client → Server | Send chat message       |
| receive-message   | Server → Client | Receive chat message    |
| typing            | Client → Server | User is typing          |
| stop-typing       | Client → Server | User stopped typing     |
| file-uploaded     | Server → Client | New file in room        |
| user-online       | Server → Client | User joined room        |
| user-disconnected | Server → Client | User left room          |

---

## Database Collections

- **rooms** — roomId, createdAt, expiresAt, activeUsers, maxUsers
- **messages** — roomId, senderId, senderName, message, type, timestamp
- **files** — roomId, fileUrl, fileType, fileName, fileSize, uploadedBy, uploadedAt

---

## Security

- Helmet middleware (with `crossOriginResourcePolicy: false` for Cloudinary assets)
- CORS configured per `CLIENT_URL`
- Rate limiting — 200 req / 15 min via `express-rate-limit`
- File type & size validation via Multer
- XSS protection via `xss-clean`
- Room isolation via Socket.IO rooms
- Auto room + file deletion on expiry (hourly cleanup job)

---

## Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy via Vercel CLI or GitHub integration
```

### Backend → Render/Railway
- Set all environment variables in dashboard
- Start command: `npm start`
- Build command: `npm install`

---

## Build Status

| Part     | Status         |
|----------|----------------|
| Backend  | ✅ Complete     |
| Frontend | ✅ Complete     |
| Database | ✅ Models ready |
| Storage  | ✅ Cloudinary   |
| Deploy   | ⏳ Pending      |
