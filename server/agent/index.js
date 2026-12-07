const { Message } = require('../models');
const config = require('../config');
const { claudeReply } = require('./claude');
const { demoReply } = require('./demo');
const { TOOLS, runTool } = require('./tools');

const HISTORY_TURNS = 20;

/** The last turns of the conversation, oldest first, always starting with a user message. */
async function recentHistory(userId) {
  const latest = await Message.find({ user: userId }).sort({ createdAt: -1 }).limit(HISTORY_TURNS);
  const history = latest.reverse().map(({ role, text }) => ({ role, text }));
  while (history.length && history[0].role !== 'user') history.shift();
  return history;
}

/**
 * Handles one user message: stores it, gets a reply (Claude if a key is set,
 * otherwise the demo assistant), stores the reply, and returns it.
 */
async function chat(user, text) {
  await Message.create({ user: user._id, role: 'user', text });

  let reply;
  if (config.anthropicKey) {
    try {
      reply = await claudeReply(user, await recentHistory(user._id));
    } catch (error) {
      console.error('claude error:', error.message);
      reply = { text: 'تعذّر الاتصال بالمساعد الآن. تحقق من المفتاح أو حاول لاحقًا.', changed: false, error: true };
    }
  } else {
    reply = await demoReply(user, text);
  }

  await Message.create({ user: user._id, role: 'assistant', text: reply.text });
  return { ...reply, demo: !config.anthropicKey };
}

module.exports = { chat, TOOLS, runTool };
