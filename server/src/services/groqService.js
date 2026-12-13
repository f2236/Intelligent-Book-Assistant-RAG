import { ApiError } from "../utils/ApiError.js";

export async function groqChat(messages, { maxTokens = 700, temperature = 0.5 } = {}) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw ApiError.serviceUnavailable("AI features need a Groq API key in server/.env");

  let response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "qwen/qwen3.8-27b",
        messages,
        max_completion_tokens: maxTokens,
        temperature,
      }),
      signal: AbortSignal.timeout(25000),
    });
  } catch (error) {
    throw ApiError.serviceUnavailable(error.name === "TimeoutError" ? "The AI request timed out. Please try again." : "The AI service could not be reached.");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = response.status === 401 ? "The Groq API key was rejected. Check GROQ_API_KEY in server/.env." :
      response.status === 429 ? "The AI service is busy. Please try again shortly." :
      payload.error?.message || "The AI service could not complete this request.";
    throw ApiError.serviceUnavailable(message);
  }

  const content = payload.choices?.[0]?.message?.content?.trim();
  if (!content) throw ApiError.serviceUnavailable("The AI service returned an empty answer. Please try again.");
  return content;
}
