import axios from "axios";

const YOUTUBE_API_URL = "https://www.googleapis.com/youtube/v3";

const youtube = axios.create({
  baseURL: YOUTUBE_API_URL,
  timeout: 15000,
});

// Extract a channel ID or handle from the user's input
const getChannelIdentifier = (input) => {
  const value = input.trim();

  const channelIdMatch = value.match(/\/channel\/(UC[a-zA-Z0-9_-]+)/);

  if (channelIdMatch) {
    return {
      type: "id",
      value: channelIdMatch[1],
    };
  }

  const handleMatch = value.match(/@([a-zA-Z0-9._-]+)/);

  if (handleMatch) {
    return {
      type: "handle",
      value: handleMatch[1],
    };
  }

  return {
    type: "search",
    value,
  };
};

// Find a channel using its ID, handle, or name
export const findChannel = async (input) => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("YouTube API key is missing.");
  }

  const identifier = getChannelIdentifier(input);

  let response;

  if (identifier.type === "id" || identifier.type === "handle") {
    const params = {
      part: "snippet,statistics,contentDetails",
      key: apiKey,
    };

    if (identifier.type === "id") {
      params.id = identifier.value;
    } else {
      params.forHandle = identifier.value;
    }

    response = await youtube.get("/channels", { params });
  } else {
    const searchResponse = await youtube.get("/search", {
      params: {
        part: "snippet",
        type: "channel",
        q: identifier.value,
        maxResults: 1,
        key: apiKey,
      },
    });

    const channelId = searchResponse.data.items?.[0]?.id?.channelId;

    if (!channelId) {
      throw new Error("No YouTube channel found.");
    }

    response = await youtube.get("/channels", {
      params: {
        part: "snippet,statistics,contentDetails",
        id: channelId,
        key: apiKey,
      },
    });
  }

  const channel = response.data.items?.[0];

  if (!channel) {
    throw new Error("Channel details could not be found.");
  }

  return {
    channelId: channel.id,
    title: channel.snippet.title,
    description: channel.snippet.description,
    thumbnail: channel.snippet.thumbnails?.high?.url,
    country: channel.snippet.country || "Not available",
    publishedAt: channel.snippet.publishedAt,
    subscribers: Number(channel.statistics.subscriberCount || 0),
    totalViews: Number(channel.statistics.viewCount || 0),
    totalVideos: Number(channel.statistics.videoCount || 0),
    uploadsPlaylistId: channel.contentDetails.relatedPlaylists.uploads,
  };
};

export const getChannelVideos = async (uploadsPlaylistId) => {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!uploadsPlaylistId) {
    throw new Error("Uploads playlist ID is missing.");
  }

  // Step 1: Get the latest 20 uploaded videos
  const playlistResponse = await youtube.get("/playlistItems", {
    params: {
      part: "snippet,contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: 20,
      key: apiKey,
    },
  });

  const videoIds = playlistResponse.data.items
    .map((item) => item.contentDetails?.videoId)
    .filter(Boolean);

  if (videoIds.length === 0) {
    return [];
  }

  // Step 2: Get video details and statistics
  const videosResponse = await youtube.get("/videos", {
    params: {
      part: "snippet,contentDetails,statistics",
      id: videoIds.join(","),
      key: apiKey,
    },
  });

  // Step 3: Format the response
  return videosResponse.data.items.map((video) => {
    const duration = video.contentDetails.duration;

    return {
      videoId: video.id,
      title: video.snippet.title,
      description: video.snippet.description,
      thumbnail: video.snippet.thumbnails?.high?.url,
      publishedAt: video.snippet.publishedAt,
      duration,
      views: Number(video.statistics.viewCount || 0),
      likes: Number(video.statistics.likeCount || 0),
      comments: Number(video.statistics.commentCount || 0),
    };
  });
};
