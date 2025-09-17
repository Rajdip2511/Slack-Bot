/**
 * Slack Messaging App - Main Entry Point
 * Express server setup with API routes for Slack messaging operations
 */

const express = require('express');
const routes = require('./routes');
require('dotenv').config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS middleware for development
if (NODE_ENV === 'development') {
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });
}

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Slack Messaging App',
    version: '1.0.0',
    description: 'Node.js application for Slack API messaging operations in developer sandbox environment',
    endpoints: {
      health: 'GET /api/health',
      authInfo: 'GET /api/auth/info',
      sendMessage: 'POST /api/messages/send',
      scheduleMessage: 'POST /api/messages/schedule',
      getMessage: 'GET /api/messages/:channel/:timestamp',
      editMessage: 'PUT /api/messages/:channel/:timestamp',
      deleteMessage: 'DELETE /api/messages/:channel/:timestamp',
      getChannels: 'GET /api/channels',
      getChannelHistory: 'GET /api/channels/:channel/history'
    },
    documentation: 'See README.md for detailed usage instructions'
  });
});

// API routes
app.use('/api', routes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('✅ Process terminated');
    process.exit(0);
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log('🚀 Slack Messaging App started successfully!');
  console.log(`📍 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${NODE_ENV}`);
  console.log(`📋 API Documentation: http://localhost:${PORT}/`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET    http://localhost:${PORT}/api/health`);
  console.log(`  GET    http://localhost:${PORT}/api/auth/info`);
  console.log(`  POST   http://localhost:${PORT}/api/messages/send`);
  console.log(`  POST   http://localhost:${PORT}/api/messages/schedule`);
  console.log(`  GET    http://localhost:${PORT}/api/messages/:channel/:timestamp`);
  console.log(`  PUT    http://localhost:${PORT}/api/messages/:channel/:timestamp`);
  console.log(`  DELETE http://localhost:${PORT}/api/messages/:channel/:timestamp`);
  console.log(`  GET    http://localhost:${PORT}/api/channels`);
  console.log(`  GET    http://localhost:${PORT}/api/channels/:channel/history`);
  console.log('');
  
  // Test Slack connection on startup
  const { testConnection } = require('./slackClient');
  testConnection()
    .then(() => {
      console.log('✅ Slack API connection verified');
    })
    .catch((error) => {
      console.error('❌ Slack API connection failed:', error.message);
      console.log('💡 Please check your SLACK_BOT_TOKEN in the .env file');
    });
});

module.exports = app;
