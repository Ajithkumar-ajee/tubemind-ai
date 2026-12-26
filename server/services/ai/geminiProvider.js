import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from server/.env");
  }

  return new GoogleGenAI({ apiKey });
};

const primaryModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const fallbackModel =
  process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

const isTemporaryError = (error) => {
  const details = [error.status, error.code, error.message].join(" ");

  return /408|429|500|502|503|504|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand/i.test(
    details,
  );
};

const callModel = async (model, prompt) => {
  const ai = getClient();

  const result = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      temperature: 0.4,
      maxOutputTokens: 2000,
    },
  });

  if (!result.text) {
    throw new Error("Gemini returned an empty response.");
  }

  return result.text;
};

export const generateText = async (prompt) => {
  try {
    const response = await callModel(primaryModel, prompt);

    return {
      success: true,
      provider: "Gemini",
      model: primaryModel,
      response,
    };
  } catch (error) {
    if (!isTemporaryError(error)) {
      throw error;
    }

    console.warn("Primary Gemini model unavailable. Trying fallback.");

    const response = await callModel(fallbackModel, prompt);

    return {
      success: true,
      provider: "Gemini",
      model: fallbackModel,
      response,
    };
  }
};
