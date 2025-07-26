import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "your-openai-api-key"
});

export interface TranslationOptions {
  literal: string;
  poetic: string;
  modern: string;
}

export async function translateLiteralWithOpenAI(text: string, targetLanguage: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
      max_tokens: 150,
    });

    return response.choices[0].message.content || "Translation unavailable";
  } catch (error) {
    console.error("OpenAI translation error:", error);
    throw new Error("Failed to translate with OpenAI");
  }
}
