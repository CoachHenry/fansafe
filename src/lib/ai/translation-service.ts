import { openai, DEFAULT_MODEL } from "./openai-client";
import {
  translationResponseFormat,
  type TranslationResponse,
} from "./schemas";
import { TRANSLATION_SYSTEM_PROMPT } from "../prompts/fraud-detection";

export interface TranslationInput {
  text: string;
  targetLanguage?: string;
  sourceLanguage?: string;
}

export interface TranslationOptions {
  model?: string;
  temperature?: number;
}

/**
 * Translates K-pop trading posts while preserving fan terminology and context.
 * Uses Structured Outputs for consistent response format.
 */
export async function translateListing(
  input: TranslationInput,
  options: TranslationOptions = {}
): Promise<TranslationResponse> {
  const {
    text,
    targetLanguage = "en",
    sourceLanguage = "auto-detect",
  } = input;
  const { model = DEFAULT_MODEL, temperature = 0.2 } = options;

  const userPrompt = `Translate the following K-pop merchandise trading post to ${targetLanguage}.
${sourceLanguage !== "auto-detect" ? `Source language: ${sourceLanguage}` : "Detect the source language automatically."}

Original text:
${text}

Provide a translation that preserves K-pop terminology, maintains the original tone, and flags any suspicious elements for fraud detection purposes.`;

  try {
    const completion = await openai.beta.chat.completions.parse({
      model,
      messages: [
        {
          role: "system",
          content: TRANSLATION_SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      response_format: translationResponseFormat,
      temperature,
    });

    const response = completion.choices[0].message;

    if (response.parsed) {
      return response.parsed;
    }

    if (response.refusal) {
      throw new Error(`OpenAI refused the request: ${response.refusal}`);
    }

    throw new Error("Failed to parse OpenAI response");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Translation failed: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Batch translate multiple listing descriptions.
 */
export async function batchTranslate(
  inputs: TranslationInput[],
  options: TranslationOptions = {}
): Promise<TranslationResponse[]> {
  const results = await Promise.allSettled(
    inputs.map((input) => translateListing(input, options))
  );

  return results.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    }

    // Return a fallback response for failed translations
    console.error(`Failed to translate listing ${index}:`, result.reason);
    return {
      translatedText: inputs[index].text,
      originalLanguage: "unknown",
      preservedTerms: [],
      tone: "neutral" as const,
      suspiciousElements: ["Translation failed - manual review recommended"],
      clarifications: [],
    };
  });
}
