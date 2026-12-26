import axios from "axios";

const API = axios.create({
  baseURL: "https://tubemind-ai-api.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const checkBackendHealth = async () => {
  const response = await API.get("/health");
  return response.data;
};

export const researchYouTubeChannel = async (input) => {
  const response = await API.post("/youtube/research", {
    input,
  });

  return response.data;
};

export default API;
