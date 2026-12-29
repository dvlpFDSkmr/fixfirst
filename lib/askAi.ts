import { OpenAI } from "openai";

// Sends a text (prompt) to Gemini and returns its text answer.
// If Gemini does not answer, it throws. The route (ai.ts) catches it and sends 503.
export async function askAi(prompt: string) {
  // Who to call and how. The key stays on the server, never in the browser.
  const client = new OpenAI({
    apiKey: process.env.AI_API_KEY,
    // This package normally calls OpenAI. This address sends the call to Gemini.
    baseURL: process.env.AI_BASE_URL,
    timeout: 20000, // wait at most 20 seconds
    maxRetries: 1, // if it fails, try once more
  });

  const answer = await client.chat.completions.create({
    // Name of the Gemini model, from .env
    model: process.env.AI_MODEL ?? "",
    // Think less before answering. Our question is simple, so this saves time.
    reasoning_effort: "low",
    // A chat is a list of messages. We send only one, from the user.
    messages: [{ role: "user", content: prompt }],
  });

  // The AI can give several answers (choices). We take the text of the first one.
  // If there is no text, return an empty string.
  return answer.choices[0].message.content ?? "";
}