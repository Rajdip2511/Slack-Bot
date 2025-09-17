/**
 * Slack Message Service
 * Handles all messaging operations: send, schedule, fetch, edit, delete
 */

const { slackClient } = require('./slackClient');

/**
 * Validates if a channel ID or name is provided
 * @param {string} channel - Channel ID or name
 * @throws {Error} If channel is missing or invalid
 */
function validateChannel(channel) {
  if (!channel || typeof channel !== 'string' || channel.trim() === '') {
    throw new Error('Channel ID or name is required');
  }
}

/**
 * Validates if message text is provided
 * @param {string} text - Message text
 * @throws {Error} If text is missing or invalid
 */
function validateMessageText(text) {
  if (!text || typeof text !== 'string' || text.trim() === '') {
    throw new Error('Message text is required');
  }
}

/**
 * Validates timestamp format
 * @param {string} timestamp - Message timestamp
 * @throws {Error} If timestamp is missing or invalid
 */
function validateTimestamp(timestamp) {
  if (!timestamp || typeof timestamp !== 'string') {
    throw new Error('Valid timestamp is required');
  }
}

/**
 * Send a message to a Slack channel
 * @param {string} channel - Channel ID or name (e.g., '#general' or 'C1234567890')
 * @param {string} text - Message text content
 * @param {Object} options - Additional message options (blocks, attachments, etc.)
 * @returns {Promise<Object>} Message response with ts (timestamp) and channel
 */
async function sendMessage(channel, text, options = {}) {
  try {
    validateChannel(channel);
    validateMessageText(text);

    const messageOptions = {
      channel,
      text,
      ...options
    };

    console.log(`📤 Sending message to channel: ${channel}`);
    const result = await slackClient.chat.postMessage(messageOptions);
    
    console.log(`✅ Message sent successfully. Timestamp: ${result.ts}`);
    return {
      success: true,
      timestamp: result.ts,
      channel: result.channel,
      message: result.message
    };
  } catch (error) {
    console.error('❌ Failed to send message:', error.message);
    throw new Error(`Failed to send message: ${error.message}`);
  }
}

/**
 * Schedule a message for future delivery
 * @param {string} channel - Channel ID or name
 * @param {string} text - Message text content
 * @param {number} postAt - Unix timestamp for when to post (future time)
 * @param {Object} options - Additional message options
 * @returns {Promise<Object>} Scheduled message response
 */
async function scheduleMessage(channel, text, postAt, options = {}) {
  try {
    validateChannel(channel);
    validateMessageText(text);

    if (!postAt || typeof postAt !== 'number' || postAt <= Date.now() / 1000) {
      throw new Error('postAt must be a future Unix timestamp');
    }

    const messageOptions = {
      channel,
      text,
      post_at: postAt,
      ...options
    };

    console.log(`⏰ Scheduling message for: ${new Date(postAt * 1000).toISOString()}`);
    const result = await slackClient.chat.scheduleMessage(messageOptions);
    
    console.log(`✅ Message scheduled successfully. ID: ${result.scheduled_message_id}`);
    return {
      success: true,
      scheduledMessageId: result.scheduled_message_id,
      channel: result.channel,
      postAt: new Date(postAt * 1000).toISOString()
    };
  } catch (error) {
    console.error('❌ Failed to schedule message:', error.message);
    throw new Error(`Failed to schedule message: ${error.message}`);
  }
}

/**
 * Retrieve a message by timestamp from a channel
 * @param {string} channel - Channel ID
 * @param {string} timestamp - Message timestamp
 * @returns {Promise<Object>} Message details
 */
async function getMessage(channel, timestamp) {
  try {
    validateChannel(channel);
    validateTimestamp(timestamp);

    console.log(`🔍 Fetching message from channel: ${channel}, timestamp: ${timestamp}`);
    
    // Get channel history around the specific timestamp
    const result = await slackClient.conversations.history({
      channel,
      latest: timestamp,
      inclusive: true,
      limit: 1
    });

    if (!result.messages || result.messages.length === 0) {
      throw new Error('Message not found');
    }

    const message = result.messages[0];
    if (message.ts !== timestamp) {
      throw new Error('Message with specified timestamp not found');
    }

    console.log(`✅ Message retrieved successfully`);
    return {
      success: true,
      message: {
        timestamp: message.ts,
        text: message.text,
        user: message.user,
        channel: channel,
        type: message.type,
        edited: message.edited || null
      }
    };
  } catch (error) {
    console.error('❌ Failed to retrieve message:', error.message);
    throw new Error(`Failed to retrieve message: ${error.message}`);
  }
}

/**
 * Edit an existing message
 * @param {string} channel - Channel ID
 * @param {string} timestamp - Message timestamp
 * @param {string} newText - New message text
 * @param {Object} options - Additional update options
 * @returns {Promise<Object>} Updated message response
 */
async function editMessage(channel, timestamp, newText, options = {}) {
  try {
    validateChannel(channel);
    validateTimestamp(timestamp);
    validateMessageText(newText);

    const updateOptions = {
      channel,
      ts: timestamp,
      text: newText,
      ...options
    };

    console.log(`✏️ Editing message in channel: ${channel}, timestamp: ${timestamp}`);
    const result = await slackClient.chat.update(updateOptions);
    
    console.log(`✅ Message edited successfully`);
    return {
      success: true,
      timestamp: result.ts,
      channel: result.channel,
      text: result.text,
      message: result.message
    };
  } catch (error) {
    console.error('❌ Failed to edit message:', error.message);
    throw new Error(`Failed to edit message: ${error.message}`);
  }
}

/**
 * Delete a message
 * @param {string} channel - Channel ID
 * @param {string} timestamp - Message timestamp
 * @returns {Promise<Object>} Deletion response
 */
async function deleteMessage(channel, timestamp) {
  try {
    validateChannel(channel);
    validateTimestamp(timestamp);

    console.log(`🗑️ Deleting message from channel: ${channel}, timestamp: ${timestamp}`);
    const result = await slackClient.chat.delete({
      channel,
      ts: timestamp
    });
    
    console.log(`✅ Message deleted successfully`);
    return {
      success: true,
      timestamp: result.ts,
      channel: result.channel
    };
  } catch (error) {
    console.error('❌ Failed to delete message:', error.message);
    throw new Error(`Failed to delete message: ${error.message}`);
  }
}

/**
 * Get list of channels the bot has access to
 * @returns {Promise<Array>} List of channels
 */
async function getChannels() {
  try {
    console.log(`📋 Fetching channels list`);
    const result = await slackClient.conversations.list({
      types: 'public_channel,private_channel',
      exclude_archived: true
    });
    
    const channels = result.channels.map(channel => ({
      id: channel.id,
      name: channel.name,
      isPrivate: channel.is_private,
      memberCount: channel.num_members || 0
    }));

    console.log(`✅ Retrieved ${channels.length} channels`);
    return { success: true, channels };
  } catch (error) {
    console.error('❌ Failed to retrieve channels:', error.message);
    throw new Error(`Failed to retrieve channels: ${error.message}`);
  }
}

/**
 * Get recent messages from a channel
 * @param {string} channel - Channel ID
 * @param {number} limit - Number of messages to retrieve (default: 10, max: 100)
 * @returns {Promise<Object>} Channel messages
 */
async function getChannelHistory(channel, limit = 10) {
  try {
    validateChannel(channel);
    
    if (limit < 1 || limit > 100) {
      throw new Error('Limit must be between 1 and 100');
    }

    console.log(`📜 Fetching ${limit} recent messages from channel: ${channel}`);
    const result = await slackClient.conversations.history({
      channel,
      limit
    });
    
    const messages = result.messages.map(message => ({
      timestamp: message.ts,
      text: message.text,
      user: message.user,
      type: message.type,
      edited: message.edited || null
    }));

    console.log(`✅ Retrieved ${messages.length} messages`);
    return { success: true, messages };
  } catch (error) {
    console.error('❌ Failed to retrieve channel history:', error.message);
    throw new Error(`Failed to retrieve channel history: ${error.message}`);
  }
}

module.exports = {
  sendMessage,
  scheduleMessage,
  getMessage,
  editMessage,
  deleteMessage,
  getChannels,
  getChannelHistory
};
