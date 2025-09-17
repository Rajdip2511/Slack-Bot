/**
 * Express Routes for Slack Messaging API
 * Provides REST endpoints for all messaging operations
 */

const express = require('express');
const router = express.Router();
const {
  sendMessage,
  scheduleMessage,
  getMessage,
  editMessage,
  deleteMessage,
  getChannels,
  getChannelHistory
} = require('./messageService');
const { testConnection, getBotInfo } = require('./slackClient');

/**
 * Middleware for error handling
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Health check endpoint
 */
router.get('/health', asyncHandler(async (req, res) => {
  try {
    await testConnection();
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'slack-messaging-app'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
}));

/**
 * Get bot authentication info
 */
router.get('/auth/info', asyncHandler(async (req, res) => {
  const botInfo = await getBotInfo();
  res.status(200).json({
    success: true,
    data: botInfo
  });
}));

/**
 * Send a message to a channel
 * POST /api/messages/send
 * Body: { channel, text, options? }
 */
router.post('/messages/send', asyncHandler(async (req, res) => {
  const { channel, text, options = {} } = req.body;
  
  if (!channel || !text) {
    return res.status(400).json({
      success: false,
      error: 'Channel and text are required fields'
    });
  }

  const result = await sendMessage(channel, text, options);
  res.status(201).json(result);
}));

/**
 * Schedule a message for future delivery
 * POST /api/messages/schedule
 * Body: { channel, text, postAt, options? }
 */
router.post('/messages/schedule', asyncHandler(async (req, res) => {
  const { channel, text, postAt, options = {} } = req.body;
  
  if (!channel || !text || !postAt) {
    return res.status(400).json({
      success: false,
      error: 'Channel, text, and postAt are required fields'
    });
  }

  // Convert postAt to Unix timestamp if it's a date string
  let timestamp = postAt;
  if (typeof postAt === 'string') {
    timestamp = Math.floor(new Date(postAt).getTime() / 1000);
  }

  const result = await scheduleMessage(channel, text, timestamp, options);
  res.status(201).json(result);
}));

/**
 * Get a specific message by timestamp
 * GET /api/messages/:channel/:timestamp
 */
router.get('/messages/:channel/:timestamp', asyncHandler(async (req, res) => {
  const { channel, timestamp } = req.params;
  
  const result = await getMessage(channel, timestamp);
  res.status(200).json(result);
}));

/**
 * Edit an existing message
 * PUT /api/messages/:channel/:timestamp
 * Body: { text, options? }
 */
router.put('/messages/:channel/:timestamp', asyncHandler(async (req, res) => {
  const { channel, timestamp } = req.params;
  const { text, options = {} } = req.body;
  
  if (!text) {
    return res.status(400).json({
      success: false,
      error: 'Text is required for message update'
    });
  }

  const result = await editMessage(channel, timestamp, text, options);
  res.status(200).json(result);
}));

/**
 * Delete a message
 * DELETE /api/messages/:channel/:timestamp
 */
router.delete('/messages/:channel/:timestamp', asyncHandler(async (req, res) => {
  const { channel, timestamp } = req.params;
  
  const result = await deleteMessage(channel, timestamp);
  res.status(200).json(result);
}));

/**
 * Get list of channels
 * GET /api/channels
 */
router.get('/channels', asyncHandler(async (req, res) => {
  const result = await getChannels();
  res.status(200).json(result);
}));

/**
 * Get channel message history
 * GET /api/channels/:channel/history?limit=10
 */
router.get('/channels/:channel/history', asyncHandler(async (req, res) => {
  const { channel } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  
  if (limit < 1 || limit > 100) {
    return res.status(400).json({
      success: false,
      error: 'Limit must be between 1 and 100'
    });
  }

  const result = await getChannelHistory(channel, limit);
  res.status(200).json(result);
}));

/**
 * Error handling middleware
 */
router.use((error, req, res, next) => {
  console.error('API Error:', error.message);
  
  // Slack API specific errors
  if (error.message.includes('channel_not_found')) {
    return res.status(404).json({
      success: false,
      error: 'Channel not found or bot is not a member'
    });
  }
  
  if (error.message.includes('not_authed') || error.message.includes('invalid_auth')) {
    return res.status(401).json({
      success: false,
      error: 'Invalid Slack authentication token'
    });
  }
  
  if (error.message.includes('message_not_found')) {
    return res.status(404).json({
      success: false,
      error: 'Message not found'
    });
  }
  
  if (error.message.includes('rate_limited')) {
    return res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Please try again later.'
    });
  }

  // Generic error response
  res.status(500).json({
    success: false,
    error: error.message || 'Internal server error'
  });
});

module.exports = router;
