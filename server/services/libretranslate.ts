export async function translateWithLibreTranslate(text: string): Promise<string> {
  try {
    const response = await fetch("https://libretranslate.com/translate", {
      method: "POST",
      body: JSON.stringify({
        q: text,
        source: "en",
        target: "es"
      }),
      headers: { 
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`LibreTranslate API error: ${response.status}`);
    }

    const result = await response.json();
    return result.translatedText || "Translation unavailable";
  } catch (error) {
    console.error("LibreTranslate translation error:", error);
    throw new Error("Failed to translate with LibreTranslate");
  }
}