# Chat Pro - Real-Time Chat Application

A complete real-time chat application using WebSocket technology (Socket.io) for instant messaging between users. Features include chat rooms, private conversations, user presence indicators, and more.

## Features

✅ User Registration & Authentication
✅ Real-Time Messaging (WebSocket)
✅ Public Chat Rooms
✅ Private One-on-One Chat
✅ User Presence Indicators (Online/Offline)
✅ Chat History
✅ Join/Leave Rooms
✅ Typing Indicators
✅ Read Receipts (for private messages)
✅ Modern Web Interface

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - WebSocket library for real-time communication
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Token-based authentication
- **bcryptjs** - Password hashing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/chat_pro
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

3. Make sure MongoDB is running on your system

4. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

5. Open your browser and navigate to:
```
http://localhost:5001
```

## API Endpoints

### Authentication

#### Register User
```
POST /api/auth/register
Body: {
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```
POST /api/auth/login
Body: {
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```
GET /api/auth/me
Headers: {
  "Authorization": "Bearer <token>"
}
```

### Rooms

#### Get All Public Rooms
```
GET /api/rooms
Headers: {
  "Authorization": "Bearer <token>"
}
```

#### Create Room
```
POST /api/rooms
Headers: {
  "Authorization": "Bearer <token>"
}
Body: {
  "name": "General",
  "description": "General discussion room",
  "type": "public"
}
```

#### Join Room
```
POST /api/rooms/:id/join
Headers: {
  "Authorization": "Bearer <token>"
}
```

#### Leave Room
```
POST /api/rooms/:id/leave
Headers: {
  "Authorization": "Bearer <token>"
}
```

### Messages

#### Get Room Messages
```
GET /api/messages/room/:roomId?limit=50&skip=0
Headers: {
  "Authorization": "Bearer <token>"
}
```

#### Get Private Messages
```
GET /api/messages/private/:userId?limit=50&skip=0
Headers: {
  "Authorization": "Bearer <token>"
}
```

### Users

#### Get All Users
```
GET /api/users
Headers: {
  "Authorization": "Bearer <token>"
}
```

#### Get Online Users
```
GET /api/users/online
Headers: {
  "Authorization": "Bearer <token>"
}
```

## WebSocket Events

### Client to Server

- `join-room` - Join a chat room
  ```javascript
  socket.emit('join-room', { roomId: '...' });
  ```

- `leave-room` - Leave a chat room
  ```javascript
  socket.emit('leave-room', { roomId: '...' });
  ```

- `send-message` - Send message to a room
  ```javascript
  socket.emit('send-message', {
    roomId: '...',
    content: 'Hello!',
    type: 'text'
  });
  ```

- `send-private-message` - Send private message
  ```javascript
  socket.emit('send-private-message', {
    receiverId: '...',
    content: 'Hello!',
    type: 'text'
  });
  ```

- `typing` - Send typing indicator for room
  ```javascript
  socket.emit('typing', { roomId: '...', isTyping: true });
  ```

- `private-typing` - Send typing indicator for private chat
  ```javascript
  socket.emit('private-typing', { receiverId: '...', isTyping: true });
  ```

- `mark-read` - Mark private message as read
  ```javascript
  socket.emit('mark-read', { messageId: '...' });
  ```

### Server to Client

- `new-message` - New message in a room
- `new-private-message` - New private message
- `user-online` - User came online
- `user-offline` - User went offline
- `user-joined-room` - User joined a room
- `user-left-room` - User left a room
- `user-typing` - User is typing in room
- `user-private-typing` - User is typing in private chat
- `error` - Error occurred

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Create/Join Rooms**: Create new chat rooms or join existing public rooms
3. **Chat in Rooms**: Send messages to all members of a room
4. **Private Chat**: Click on any user to start a private conversation
5. **See Online Status**: Green dot indicates online users, gray indicates offline

## Project Structure

```
Chat_Pro/
├── models/
│   ├── User.js              # User model
│   ├── Room.js              # Chat room model
│   ├── Message.js           # Room message model
│   ├── PrivateChat.js       # Private chat model
│   └── PrivateMessage.js    # Private message model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── rooms.js             # Room management routes
│   ├── messages.js          # Message routes
│   └── users.js             # User routes
├── socket/
│   └── socketHandler.js     # WebSocket event handlers
├── middleware/
│   └── auth.js              # Authentication middleware
├── utils/
│   └── generateToken.js     # JWT token generation
├── public/
│   └── index.html           # Web client interface
├── server.js                # Main server file
├── package.json             # Dependencies
└── README.md                # Documentation
```

## Features Explained

### Real-Time Messaging
Uses Socket.io for bidirectional real-time communication. Messages are instantly delivered to all connected users in a room or to the recipient in private chats.

### User Presence
Tracks user online/offline status and broadcasts updates to all connected clients.

### Chat History
All messages are stored in MongoDB and can be retrieved when joining a room or opening a private chat.

### Room Management
Users can create public rooms, join existing rooms, and leave rooms. Room membership is tracked in the database.

### Private Conversations
Users can initiate one-on-one private conversations. Private chats are automatically created when the first message is sent.

## Security

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Protected routes and socket connections
- ✅ Input validation
- ✅ User authorization checks

## Future Enhancements

- File/image sharing
- Message reactions
- Voice/video calls
- Group admin features
- Message search
- Notifications
