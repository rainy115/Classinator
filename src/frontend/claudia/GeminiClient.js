//Ricky - gemini client for claudia

const MODEL = "gemini-3.5-flash-lite";

export default class GeminiClient {
  async ask(prompt) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error?.message ?? "Gemini request failed");
    }

    return result.candidates[0].content.parts[0].text;
  }
}
