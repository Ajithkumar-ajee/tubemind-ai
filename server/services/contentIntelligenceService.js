const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "you",
  "your",
  "are",
  "was",
  "this",
  "that",
  "from",
  "how",
  "why",
  "what",
  "when",
  "where",
  "who",
  "will",
  "can",
  "not",
  "but",
  "has",
  "have",
  "had",
  "its",
  "our",
  "their",
  "they",
  "them",
  "his",
  "her",
  "she",
  "him",
  "all",
  "any",
  "one",
  "two",
  "new",
  "get",
  "got",
  "just",
  "more",
  "most",
  "very",
  "into",
  "about",
  "than",
  "then",
  "out",
  "off",
  "over",
  "under",
  "video",
  "videos",
  "shorts",
  "official",
  "part",
]);

const median = (values) => {
  if (!values.length) return 0;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

const round = (value) => Number(value.toFixed(2));

const getTitleTerms = (title) => {
  const words = title
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(
      (word) =>
        word.length >= 3 && !STOP_WORDS.has(word) && !/^\d+$/.test(word),
    );

  const terms = [...words];

  // Also collect two-word phrases
  for (let i = 0; i < words.length - 1; i++) {
    terms.push(`${words[i]} ${words[i + 1]}`);
  }

  return [...new Set(terms)];
};

export const analyzeContent = (videos) => {
  if (!videos?.length) {
    return {
      baseline: {},
      winningKeywords: [],
      outlierVideos: [],
      underperformingVideos: [],
      durationInsights: [],
    };
  }

  const views = videos.map((video) => video.views || 0);

  const averageViews =
    views.reduce((sum, value) => sum + value, 0) / views.length;

  const medianViews = median(views);

  // Group videos by title keyword or phrase
  const keywordMap = new Map();

  videos.forEach((video) => {
    const terms = getTitleTerms(video.title || "");

    terms.forEach((term) => {
      if (!keywordMap.has(term)) {
        keywordMap.set(term, {
          keyword: term,
          videoCount: 0,
          totalViews: 0,
          videoTitles: [],
        });
      }

      const item = keywordMap.get(term);

      item.videoCount++;
      item.totalViews += video.views || 0;
      item.videoTitles.push(video.title);
    });
  });

  const winningKeywords = [...keywordMap.values()]
    .filter((item) => item.videoCount >= 2)
    .map((item) => {
      const keywordAverageViews = item.totalViews / item.videoCount;

      return {
        keyword: item.keyword,
        videoCount: item.videoCount,
        averageViews: round(keywordAverageViews),
        performanceVsChannelAverage:
          averageViews > 0 ? round(keywordAverageViews / averageViews) : 0,
        videoTitles: item.videoTitles.slice(0, 3),
      };
    })
    .sort(
      (a, b) => b.performanceVsChannelAverage - a.performanceVsChannelAverage,
    )
    .slice(0, 10);

  // Identify videos performing significantly above/below median
  const outlierVideos = videos
    .filter((video) => medianViews > 0 && video.views >= medianViews * 2)
    .map((video) => ({
      title: video.title,
      views: video.views,
      performanceVsMedian: round(video.views / medianViews),
      formatCandidate: video.formatCandidate,
    }))
    .sort((a, b) => b.views - a.views);

  const underperformingVideos = videos
    .filter((video) => medianViews > 0 && video.views < medianViews * 0.5)
    .map((video) => ({
      title: video.title,
      views: video.views,
      performanceVsMedian: round(video.views / medianViews),
    }))
    .sort((a, b) => a.views - b.views);

  // Compare performance by video duration
  const durationGroups = [
    { label: "Under 1 minute", min: 0, max: 60 },
    { label: "1–3 minutes", min: 60, max: 180 },
    { label: "3–10 minutes", min: 180, max: 600 },
    { label: "10–20 minutes", min: 600, max: 1200 },
    { label: "Over 20 minutes", min: 1200, max: Infinity },
  ];

  const durationInsights = durationGroups
    .map((group) => {
      const matchingVideos = videos.filter((video) => {
        const duration = video.durationSeconds || 0;

        return duration >= group.min && duration < group.max;
      });

      const totalGroupViews = matchingVideos.reduce(
        (sum, video) => sum + (video.views || 0),
        0,
      );

      return {
        durationRange: group.label,
        videoCount: matchingVideos.length,
        averageViews: matchingVideos.length
          ? round(totalGroupViews / matchingVideos.length)
          : 0,
      };
    })
    .filter((group) => group.videoCount > 0);

  return {
    baseline: {
      videosAnalyzed: videos.length,
      averageViews: round(averageViews),
      medianViews: round(medianViews),
    },
    winningKeywords,
    outlierVideos,
    underperformingVideos,
    durationInsights,
  };
};
