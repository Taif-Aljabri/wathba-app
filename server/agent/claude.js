const config = require('../config');
const { TOOLS, READ_ONLY, runTool } = require('./tools');
const { buildSystemPrompt } = require('./prompt');

const MAX_TURNS = 8; // safety cap on tool-use rounds per message

/**
 * Runs the tool-use loop with Claude: send messages, execute any requested tools,
 * send the results back, and repeat until Claude answers in plain text.
 *
 * @param user     the signed-in user document
 * @param history  [{ role: 'user' | 'assistant', text }] ending with the new user message
 * @returns        { text, changed }  `changed` is true if any write tool ran
 */
async function claudeReply(user, history) {
  const Anthropic = require('@anthropic-ai/sdk'); // loaded lazily so demo mode needs no SDK/network
  const client = new Anthropic({ apiKey: config.anthropicKey });
  const system = await buildSystemPrompt(user);
  const messages = history.map(({ role, text }) => ({ role, content: text }));
  let changed = false;

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const response = await client.messages.create({
      model: config.claudeModel,
      max_tokens: 1024,
      system,
      tools: TOOLS,
      messages
    });

    if (response.stop_reason !== 'tool_use') {
      const text = response.content
        .filter((block) => block.type === 'text')
        .map((block) => block.text)
        .join('\n')
        .trim();
      return { text: text || 'تم.', changed };
    }

    messages.push({ role: 'assistant', content: response.content });
    const results = [];
    for (const block of response.content.filter((item) => item.type === 'tool_use')) {
      let output;
      try {
        output = await runTool(user, block.name, block.input);
      } catch (error) {
        output = { error: String(error.message || error) };
      }
      if (!READ_ONLY.has(block.name)) changed = true;
      results.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(output) });
    }
    messages.push({ role: 'user', content: results });
  }
  return { text: 'تعذّر إكمال الطلب، جرّب صياغة أبسط.', changed };
}

module.exports = { claudeReply };
