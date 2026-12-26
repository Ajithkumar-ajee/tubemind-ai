import { generateText } from "./geminiProvider.js";

const createLocalAnalysis = (intelligence) => {
  return {
    channelSummary:
      "Local analysis generated using YouTube channel performance data.",

    winningPatterns: intelligence.winningKeywords || [],

    contentGaps: [
      "Explore topics that are underrepresented in the current video sample.",
      "Test different video formats and durations.",
    ],

    shortsIdeas: [],

    longFormIdeas: [],

    sevenDayPlan: [
      "Day 1: Research the strongest-performing topic.",
      "Day 2: Create an original Shorts concept.",
      "Day 3: Publish and monitor performance.",
      "Day 4: Research a content gap.",
      "Day 5: Prepare a long-form video.",
      "Day 6: Publish and review engagement.",
      "Day 7: Compare results and plan the next week.",
    ],

    evidenceNotes: [
      "This report uses deterministic local analysis.",
      "Generative AI was unavailable.",
      "Recommendations are exploratory, not proven causal findings.",
    ],
  };
};

export const runResearchAgent = async ({
  channel,
  analytics,
  intelligence,
}) => {
  const researchData = {
    channel: {
      title: channel.title,
      subscribers: channel.subscribers,
      totalViews: channel.totalViews,
    },
    analytics,
    intelligence,
  };

  const prompt = `
You are TubeMind AI, an expert YouTube research strategist.

Analyze this channel data and return valid JSON only.

Required JSON structure:
{
  "channelSummary": "",
  "winningPatterns": [],
  "contentGaps": [],
  "shortsIdeas": [
    { "title": "", "concept": "", "reason": "" }
  ],
  "longFormIdeas": [
    { "title": "", "concept": "", "reason": "" }
  ],
  "sevenDayPlan": [],
  "evidenceNotes": []
}

Rules:
- Generate original ideas.
- Never invent statistics.
- Do not copy existing titles or scripts.
- Distinguish observations from hypotheses.

CHANNEL DATA:
${JSON.stringify(researchData)}
`;

  try {
    const aiResult = await generateText(prompt);

    const cleanedResponse = aiResult.response
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const analysis = JSON.parse(cleanedResponse);

    return {
      success: true,
      provider: aiResult.provider,
      model: aiResult.model,
      analysis,
    };
  } catch (error) {
    console.error("AI analysis failed:", error.message);

    return {
      success: true,
      provider: "Local",
      model: "Deterministic fallback",
      analysis: createLocalAnalysis(intelligence),
    };
  }
};
