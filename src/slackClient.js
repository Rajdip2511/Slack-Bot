/**
 * Slack Web API Client Configuration
 * Initializes the Slack client with bot token from environment variables
 */

const { WebClient } = require('@slack/web-api');
require('dotenv').config();

/**
 * Initialize Slack Web API client
 * @returns {WebClient} Configured Slack client instance
 * @throws {Error} If SLACK_BOT_TOKEN is not provided
 */
function createSlackClient() {
  const token = process.env.SLACK_BOT_TOKEN;
  
  if (!token) {
    throw new Error('SLACK_BOT_TOKEN is required. Please check your .env file.');
  }
  
  if (!token.startsWith('xoxb-')) {
    throw new Error('Invalid SLACK_BOT_TOKEN format. Bot tokens should start with "xoxb-"');
  }
  
  return new WebClient(token, {
    // Enable retries for rate limiting
    retryConfig: {
      retries: 3,
      factor: 2
    },
    // Set appropriate timeout
    timeout: 30000
  });
}

// Create and export the client instance
const slackClient = createSlackClient();

/**
 * Test connection to Slack API
 * @returns {Promise<Object>} API test response
 */
async function testConnection() {
  try {
    const result = await slackClient.api.test();
    console.log('✅ Slack API connection successful');
    return result;
  } catch (error) {
    console.error('❌ Slack API connection failed:', error.message);
    throw error;
  }
}

/**
 * Get bot info to verify authentication
 * @returns {Promise<Object>} Bot authentication info
 */
async function getBotInfo() {
  try {
    const result = await slackClient.auth.test();
    console.log(`✅ Authenticated as: ${result.user} (${result.user_id})`);
    console.log(`📋 Team: ${result.team} (${result.team_id})`);
    return result;
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    throw error;
  }
}

module.exports = {
  slackClient,
  testConnection,
  getBotInfo
};
