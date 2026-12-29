const ai = require("../aiService");
// Keep original generator response shape, prompts, token limits and parsing.
async function chatRequest(body) {
  const systemPrompt = body.messages.filter(m => m.role === "system").map(m => m.content).join("\n");
  const userMessage = body.messages.filter(m => m.role === "user").map(m => m.content).join("\n");
  const content = await ai.chat({ systemPrompt, userMessage, temperature: body.temperature, maxTokens: body.max_tokens });
  if (typeof content !== "string" || !content.trim()) throw new Error("Empty AI response");
  return { data: { choices: [{ message: { content } }] } };
}
module.exports = { ai, chatRequest };
