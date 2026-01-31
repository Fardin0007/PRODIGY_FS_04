const express = require('express');
const Message = require('../models/Message');
const PrivateMessage = require('../models/PrivateMessage');
const Room = require('../models/Room');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/messages/room/:roomId
// @desc    Get messages for a room
// @access  Private
router.get('/room/:roomId', protect, async (req, res) => {
  try {
    const { roomId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;

    // Check if user is a member of the room
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (!room.members.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this room'
      });
    }

    const messages = await Message.find({ room: roomId })
      .populate('sender', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    res.json({
      success: true,
      count: messages.length,
      data: messages.reverse() // Reverse to show oldest first
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/messages/private/:userId
// @desc    Get private messages between current user and another user
// @access  Private
router.get('/private/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const skip = parseInt(req.query.skip) || 0;

    const PrivateChat = require('../models/PrivateChat');
    let chat = await PrivateChat.findOne({
      participants: { $all: [req.user._id, userId] }
    });

    if (!chat) {
      return res.json({
        success: true,
        count: 0,
        data: []
      });
    }

    const messages = await PrivateMessage.find({ chat: chat._id })
      .populate('sender', 'username avatar')
      .populate('receiver', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    res.json({
      success: true,
      count: messages.length,
      data: messages.reverse()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
