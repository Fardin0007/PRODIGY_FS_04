const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Room = require('../models/Room');
const Message = require('../models/Message');
const PrivateChat = require('../models/PrivateChat');
const PrivateMessage = require('../models/PrivateMessage');

// Store active users and their socket IDs
const activeUsers = new Map(); // userId -> socketId
const userRooms = new Map(); // socketId -> Set of roomIds

const handleSocketConnection = (io) => {
  // Authentication middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || 
                   socket.handshake.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.userId = user._id.toString();
      socket.username = user.username;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`✅ User connected: ${socket.username} (${socket.userId})`);

    // Update user online status
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
      lastSeen: new Date()
    });

    // Store user socket
    activeUsers.set(socket.userId, socket.id);
    userRooms.set(socket.id, new Set());

    // Notify all users about new user coming online
    io.emit('user-online', {
      userId: socket.userId,
      username: socket.username
    });

    // Join user to their rooms
    const userRoomsList = await Room.find({ members: socket.userId });
    userRoomsList.forEach(room => {
      socket.join(`room:${room._id}`);
      userRooms.get(socket.id).add(room._id.toString());
    });

    // Handle joining a room
    socket.on('join-room', async (data) => {
      try {
        const { roomId } = data;
        const room = await Room.findById(roomId);

        if (!room) {
          socket.emit('error', { message: 'Room not found' });
          return;
        }

        if (!room.members.includes(socket.userId)) {
          room.members.push(socket.userId);
          await room.save();
        }

        socket.join(`room:${roomId}`);
        userRooms.get(socket.id).add(roomId);

        // Notify room members
        io.to(`room:${roomId}`).emit('user-joined-room', {
          userId: socket.userId,
          username: socket.username,
          roomId
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Handle leaving a room
    socket.on('leave-room', async (data) => {
      try {
        const { roomId } = data;
        socket.leave(`room:${roomId}`);
        userRooms.get(socket.id)?.delete(roomId);

        io.to(`room:${roomId}`).emit('user-left-room', {
          userId: socket.userId,
          username: socket.username,
          roomId
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Handle room messages
    socket.on('send-message', async (data) => {
      try {
        const { roomId, content, type = 'text', fileUrl = '', fileName = '' } = data;

        const room = await Room.findById(roomId);
        if (!room) {
          socket.emit('error', { message: 'Room not found' });
          return;
        }

        if (!room.members.includes(socket.userId)) {
          socket.emit('error', { message: 'You are not a member of this room' });
          return;
        }

        // Save message to database
        const message = await Message.create({
          room: roomId,
          sender: socket.userId,
          content,
          type,
          fileUrl,
          fileName
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'username avatar');

        // Broadcast to all users in the room
        io.to(`room:${roomId}`).emit('new-message', {
          message: populatedMessage
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Handle private messages
    socket.on('send-private-message', async (data) => {
      try {
        const { receiverId, content, type = 'text', fileUrl = '', fileName = '' } = data;

        // Find or create private chat
        let chat = await PrivateChat.findOne({
          participants: { $all: [socket.userId, receiverId] }
        });

        if (!chat) {
          chat = await PrivateChat.create({
            participants: [socket.userId, receiverId]
          });
        }

        // Save private message
        const message = await PrivateMessage.create({
          chat: chat._id,
          sender: socket.userId,
          receiver: receiverId,
          content,
          type,
          fileUrl,
          fileName
        });

        // Update chat's last message
        chat.lastMessage = message._id;
        chat.lastMessageAt = new Date();
        await chat.save();

        const populatedMessage = await PrivateMessage.findById(message._id)
          .populate('sender', 'username avatar')
          .populate('receiver', 'username avatar');

        // Send to receiver if online
        const receiverSocketId = activeUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('new-private-message', {
            message: populatedMessage
          });
        }

        // Send confirmation to sender
        socket.emit('private-message-sent', {
          message: populatedMessage
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { roomId, isTyping } = data;
      socket.to(`room:${roomId}`).emit('user-typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping
      });
    });

    // Handle private typing indicator
    socket.on('private-typing', (data) => {
      const { receiverId, isTyping } = data;
      const receiverSocketId = activeUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('user-private-typing', {
          userId: socket.userId,
          username: socket.username,
          isTyping
        });
      }
    });

    // Handle read receipt for private messages
    socket.on('mark-read', async (data) => {
      try {
        const { messageId } = data;
        await PrivateMessage.findByIdAndUpdate(messageId, {
          isRead: true,
          readAt: new Date()
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`❌ User disconnected: ${socket.username} (${socket.userId})`);

      // Update user offline status
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Remove from active users
      activeUsers.delete(socket.userId);
      userRooms.delete(socket.id);

      // Notify all users about user going offline
      io.emit('user-offline', {
        userId: socket.userId,
        username: socket.username
      });
    });
  });
};

module.exports = { handleSocketConnection };
