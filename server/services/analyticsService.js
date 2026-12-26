const parseDuration = (duration) => {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);

  if (!match) return 0;

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);

  return hours * 3600 + minutes * 60 + seconds;
};

const round = (number, decimals = 2) => {
  return Number(number.toFixed(decimals));
};

export const analyzeVideos = (videos) => {
  if (!videos || videos.length === 0) {
    return {
      overview: {},
      formatBreakdown: {},
      topVideos: [],
      videos: [],
    };
  }

  const now = Date.now();

  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let shortsCount = 0;
  let longFormCount = 0;
  let shortsViews = 0;
  let longFormViews = 0;

  const analyzedVideos = videos.map((video) => {
    const durationSeconds = parseDuration(video.duration);

    const publishedTime = new Date(video.publishedAt).getTime();

    const daysSincePublished = Math.max(
      (now - publishedTime) / (1000 * 60 * 60 * 24),
      1,
    );

    const viewsPerDay = video.views / daysSincePublished;

    const engagementRate =
      video.views > 0
        ? ((video.likes + video.comments) / video.views) * 100
        : 0;

    const isShortCandidate = durationSeconds <= 180;

    totalViews += video.views;
    totalLikes += video.likes;
    totalComments += video.comments;

    if (isShortCandidate) {
      shortsCount++;
      shortsViews += video.views;
    } else {
      longFormCount++;
      longFormViews += video.views;
    }

    return {
      ...video,
      durationSeconds,
      durationMinutes: round(durationSeconds / 60),
      viewsPerDay: round(viewsPerDay),
      engagementRate: round(engagementRate),
      formatCandidate: isShortCandidate
        ? "Shorts candidate"
        : "Long-form candidate",
    };
  });

  const averageViews = totalViews / analyzedVideos.length;

  const overallEngagementRate =
    totalViews > 0 ? ((totalLikes + totalComments) / totalViews) * 100 : 0;

  // Find top 5 videos by views
  const topVideos = [...analyzedVideos]
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  // Calculate publishing frequency
  const dates = analyzedVideos
    .map((video) => new Date(video.publishedAt).getTime())
    .filter((date) => Number.isFinite(date));

  let averageDaysBetweenUploads = null;
  let uploadsPerMonth = null;

  if (dates.length >= 2) {
    const newestDate = Math.max(...dates);
    const oldestDate = Math.min(...dates);

    const spanDays = Math.max(
      (newestDate - oldestDate) / (1000 * 60 * 60 * 24),
      1,
    );

    averageDaysBetweenUploads = round(spanDays / (dates.length - 1));

    uploadsPerMonth = round(((dates.length - 1) / spanDays) * 30.44);
  }

  return {
    overview: {
      videosAnalyzed: analyzedVideos.length,
      totalViews,
      averageViews: round(averageViews),
      totalLikes,
      totalComments,
      engagementRate: round(overallEngagementRate),
      averageDaysBetweenUploads,
      uploadsPerMonth,
    },

    formatBreakdown: {
      shortsCandidates: {
        count: shortsCount,
        views: shortsViews,
        averageViews: shortsCount ? round(shortsViews / shortsCount) : 0,
      },

      longFormCandidates: {
        count: longFormCount,
        views: longFormViews,
        averageViews: longFormCount ? round(longFormViews / longFormCount) : 0,
      },
    },

    topVideos,

    videos: analyzedVideos,
  };
};
