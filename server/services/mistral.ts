export async function translateWithMistral(text: string, targetLanguage: string): Promise<string> {
  try {
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.MISTRAL_API_KEY}`
      },
      body: JSON.stringify({
        model: "mistral-large-latest",
        messages: [
          {
            role: "system",
            content: `Translate the Arabic text to ${targetLanguage}. Respond with ONLY the translation. If you cannot translate, respond with exactly "Translation failed".`
          },
          {
            role: "user",
            content: text
          }
        ],
        max_tokens: 200
      })
    });

    if (!response.ok) {
      throw new Error(`Mistral API error: ${response.status}`);
    }

    const result = await response.json();
    return result.choices[0].message.content || "Translation unavailable";
  } catch (error) {
    console.error("Mistral translation error:", error);
    throw new Error("Failed to translate with Mistral");
  }
}