import { translateLiteralWithOpenAI } from './openai';
import { translatePoetryWithClaude } from './anthropic';
import { translateWithMistral } from './mistral';

export interface MultiModelTranslationResult {
  literal: string;
  poetic: string;
  modern: string;
}

export async function translateWithMultipleModels(text: string, targetLanguage: string): Promise<MultiModelTranslationResult> {
  try {
    // Run all three translations in parallel for faster response
    const [literalResult, poeticResult, modernResult] = await Promise.allSettled([
      translateLiteralWithOpenAI(text, targetLanguage),
      translatePoetryWithClaude(text, targetLanguage),
      translateWithMistral(text, targetLanguage)
    ]);

    return {
      literal: literalResult.status === 'fulfilled' ? literalResult.value : "OpenAI translation failed",
      poetic: poeticResult.status === 'fulfilled' ? poeticResult.value : "Anthropic translation failed",
      modern: modernResult.status === 'fulfilled' ? modernResult.value : "Mistral translation failed"
    };
  } catch (error) {
    console.error("Multi-model translation error:", error);
    throw new Error("Failed to translate with multiple models");
  }
}