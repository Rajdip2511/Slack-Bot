# Slack Messaging App

A complete Node.js application that integrates with the Slack API messaging system in a developer sandbox environment. This app provides a REST API for sending, scheduling, retrieving, editing, and deleting Slack messages.

## 🚀 Features

- **Send Messages**: Send messages to any Slack channel
- **Schedule Messages**: Schedule messages for future delivery
- **Retrieve Messages**: Get messages by timestamp or channel history
- **Edit Messages**: Update existing message content
- **Delete Messages**: Remove messages from channels
- **Channel Management**: List available channels and get channel history
- **Security**: Environment-based configuration with no hardcoded credentials
- **Error Handling**: Comprehensive error handling and validation
- **API Documentation**: RESTful endpoints with clear response formats

## 📋 Prerequisites

- Node.js 14.0.0 or higher
- A Slack workspace (for sandbox testing)
- Slack App with Bot Token permissions

## 🛠️ Slack App Setup

1. **Create a Slack App**:
   - Go to [https://api.slack.com/apps](https://api.slack.com/apps)
   - Click "Create New App" → "From scratch"
   - Choose your workspace (sandbox environment)

2. **Configure Bot Token Scopes**:
   - Go to "OAuth & Permissions" in your app settings
   - Add the following Bot Token Scopes:
     - `chat:write` - Send messages
     - `chat:write.public` - Send messages to public channels
     - `channels:history` - View message history in public channels
     - `channels:read` - View basic channel information
     - `groups:history` - View message history in private channels
     - `groups:read` - View basic private channel information

3. **Install App to Workspace**:
   - Click "Install to Workspace"
   - Copy the "Bot User OAuth Token" (starts with `xoxb-`)

4. **Get Signing Secret** (optional but recommended):
   - Go to "Basic Information"
   - Copy the "Signing Secret"

## ⚙️ Installation & Setup

1. **Clone or download this project**:
   ```bash
   cd slack-messaging-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file**:
   ```bash
   # Create .env file
   cp .env.example .env
   ```

4. **Configure environment variables**:
   Edit `.env` file with your Slack credentials:
   ```env
   SLACK_BOT_TOKEN=xoxb-your-bot-token-here
   SLACK_SIGNING_SECRET=your-signing-secret-here
   PORT=3000
   NODE_ENV=development
   ```

5. **Start the application**:
   ```bash
   # Development mode with auto-restart
   npm run dev

   # Production mode
   npm start
   ```

6. **Verify setup**:
   - Open [http://localhost:3000](http://localhost:3000)
   - Check [http://localhost:3000/api/health](http://localhost:3000/api/health)

## 📖 API Endpoints

### Health & Authentication

#### Health Check
```http
GET /api/health
```
Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "slack-messaging-app"
}
```

#### Bot Authentication Info
```http
GET /api/auth/info
```

### Message Operations

#### Send Message
```http
POST /api/messages/send
Content-Type: application/json

{
  "channel": "#general",
  "text": "Hello from Slack API!",
  "options": {
    "username": "My Bot"
  }
}
```

#### Schedule Message
```http
POST /api/messages/schedule
Content-Type: application/json

{
  "channel": "#general",
  "text": "This is a scheduled message",
  "postAt": 1705312200
}
```

#### Get Message
```http
GET /api/messages/{channel_id}/{timestamp}
```

#### Edit Message
```http
PUT /api/messages/{channel_id}/{timestamp}
Content-Type: application/json

{
  "text": "Updated message content"
}
```

#### Delete Message
```http
DELETE /api/messages/{channel_id}/{timestamp}
```

### Channel Operations

#### List Channels
```http
GET /api/channels
```

#### Get Channel History
```http
GET /api/channels/{channel_id}/history?limit=10
```

## 🧪 Testing Examples

### Using curl

1. **Send a message**:
   ```bash
   curl -X POST http://localhost:3000/api/messages/send \
     -H "Content-Type: application/json" \
     -d '{
       "channel": "#general",
       "text": "Hello from curl!"
     }'
   ```

2. **List channels**:
   ```bash
   curl http://localhost:3000/api/channels
   ```

3. **Get channel history**:
   ```bash
   curl "http://localhost:3000/api/channels/C1234567890/history?limit=5"
   ```

### Using Node.js

```javascript
const axios = require('axios');

// Send message
async function sendMessage() {
  try {
    const response = await axios.post('http://localhost:3000/api/messages/send', {
      channel: '#general',
      text: 'Hello from Node.js!'
    });
    console.log('Message sent:', response.data);
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

sendMessage();
```

## 📁 Project Structure

```
slack-messaging-app/
├── src/
│   ├── index.js          # Main server entry point
│   ├── slackClient.js    # Slack API client configuration
│   ├── messageService.js # Message operations logic
│   └── routes.js         # Express API routes
├── .env                  # Environment variables (not in repo)
├── .env.example          # Environment template
├── .gitignore           # Git ignore rules
├── package.json         # Dependencies and scripts
└── README.md           # This file
```

## 🔒 Security Best Practices

- **Never commit `.env` file** - Contains sensitive tokens
- **Use environment variables** - All secrets loaded from `.env`
- **Input validation** - All endpoints validate input parameters
- **Error handling** - Sensitive information not exposed in errors
- **Rate limiting** - Slack SDK handles rate limiting automatically

## 🔧 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SLACK_BOT_TOKEN` | Yes | Bot User OAuth Token (starts with `xoxb-`) |
| `SLACK_SIGNING_SECRET` | No | App signing secret for webhook verification |
| `PORT` | No | Server port (default: 3000) |
| `NODE_ENV` | No | Environment mode (development/production) |

## 🐛 Troubleshooting

### Common Issues

1. **"Invalid auth" error**:
   - Verify `SLACK_BOT_TOKEN` is correct
   - Ensure token starts with `xoxb-`
   - Check if app is installed in workspace

2. **"Channel not found" error**:
   - Use channel ID instead of name
   - Ensure bot is added to the channel
   - Check channel permissions

3. **"Message not found" error**:
   - Verify timestamp format is correct
   - Check if message still exists
   - Ensure bot has access to the channel

4. **Connection issues**:
   - Check internet connection
   - Verify Slack API status
   - Check firewall/proxy settings

### Debug Mode

Enable debug logging:
```bash
DEBUG=slack* npm run dev
```

## 📚 Additional Resources

- [Slack API Documentation](https://api.slack.com/)
- [Slack Web API Methods](https://api.slack.com/methods)
- [Slack App Management](https://api.slack.com/apps)
- [Bot Token Scopes](https://api.slack.com/scopes)

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

**Note**: This application is designed for development and sandbox testing. For production use, implement additional security measures, monitoring, and error handling as needed.
