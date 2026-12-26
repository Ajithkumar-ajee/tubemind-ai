import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import youtubeRoutes from "./routes/youtubeRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/youtube", youtubeRoutes);
app.use("/api/ai", aiRoutes);

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TubeMind AI backend is running!",
    version: "1.0.0",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TubeMind AI server running on port ${PORT}`);
});
