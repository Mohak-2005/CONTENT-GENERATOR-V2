import axios from "axios";
import { API_BASE_URL } from "../apiBaseUrl";

//=======Generate or Regenerate Content=====

export const generateContentAPI = async (payload) => {
  const body =
    typeof payload === "string"
      ? { prompt: payload }
      : {
          prompt: payload?.prompt || "",
          title: payload?.title,
          contentId: payload?.contentId,
          previousContent: payload?.previousContent,
          changeInstructions: payload?.changeInstructions,
        };

  const response = await axios.post(
    `${API_BASE_URL}/api/v1/openai/generate`,
    body,
    {
      withCredentials: true,
    }
  );

  return {
    content: response?.data?.data || "",
    contentId: response?.data?.contentId || null,
    title: response?.data?.title || "",
  };
};

//=======Save Manually Edited Content or Custom Name=====

export const updateGeneratedContentAPI = async ({
  contentId,
  content,
  title,
}) => {
  const payload = {};
  if (typeof content === "string") payload.content = content;
  if (typeof title === "string") payload.title = title;

  const response = await axios.put(
    `${API_BASE_URL}/api/v1/openai/content/${contentId}`,
    payload,
    {
      withCredentials: true,
    }
  );
  return response?.data;
};
