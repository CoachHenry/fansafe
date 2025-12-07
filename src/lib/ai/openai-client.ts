import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const DEFAULT_MODEL = "gpt-4o-2024-08-06"; // Supports Structured Outputs
export const FALLBACK_MODEL = "gpt-4o-mini"; // Cheaper alternative
