import express from "express";
import { generateText } from "../services/ai/geminiProvider.js";

const router = express.Router();

router.get("/test", async (req, res) => {
  try {
    const response = await generateText(
      "You are TubeMind AI. Introduce yourself in 3 short sentences.",
    );

    res.status(200).json({
      success: true,
      provider: "Gemini",
      model: process.env.GEMINI_MODEL,
      response,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
