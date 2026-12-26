import express from "express";
import { findChannel, getChannelVideos } from "../services/youtubeService.js";
import { analyzeVideos } from "../services/analyticsService.js";
import { analyzeContent } from "../services/contentIntelligenceService.js";
import { runResearchAgent } from "../services/ai/researchAgent.js";

const router = express.Router();

router.post("/research", async (req, res) => {
  try {
    const { input } = req.body;

    if (!input || typeof input !== "string" || !input.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a YouTube channel name or URL.",
      });
    }

    const channel = await findChannel(input.trim());

    const videos = await getChannelVideos(channel.uploadsPlaylistId);
    const analytics = analyzeVideos(videos);
    const intelligence = analyzeContent(analytics.videos);
    const aiAnalysis = await runResearchAgent({
      channel,
      analytics,
      intelligence,
    });

    return res.status(200).json({
      success: true,
      message: "Channel research successful!",
      data: channel,
      analytics,
      intelligence,
      aiAnalysis,
    });
  } catch (error) {
    console.error(
      "YouTube research error:",
      error.response?.data?.error?.message || error.message,
    );

    return res.status(500).json({
      success: false,
      message:
        error.response?.data?.error?.message ||
        error.message ||
        "Failed to research YouTube channel.",
    });
  }
});

export default router;
