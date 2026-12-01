const asyncHandler = require("express-async-handler");
const axios = require("axios");
const OpenAI = require("openai");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const ContentHistory = require("../models/ContentHistory");
const User = require("../models/User");

const NON_CHAT_MODEL_PATTERN =
  /whisper|tts|dall-e|embedding|moderation|guard|transcribe|realtime|image|audio|sora|orpheus|safeguard/i;

const isAuthOrBillingError = (err) => {
  const status = err?.status || err?.response?.status;
  return status === 401 || status === 402 || status === 403;
};

/**
 * Infers the AI provider from unambiguous API key prefixes first,
 * falling back to preferredProvider when ambiguous (e.g. sk-...).
 */
const detectProviderFromKey = (apiKey, preferredProvider = "auto") => {
  const key = (apiKey || "").trim();
  if (key.startsWith("AIza")) return "gemini";
  if (key.startsWith("gsk_")) return "groq";
  if (key.startsWith("sk-or-")) return "openrouter";
  if (key.startsWith("sk-ant-")) return "anthropic";
  if (key.startsWith("pplx-")) return "perplexity";
  if (key.startsWith("hf_")) return "huggingface";

  if (preferredProvider && preferredProvider !== "auto") {
    return preferredProvider;
  }
  return "openai";
};

/**
 * Discovers live chat-capable model IDs from an OpenAI-compatible /models endpoint.
 */
const discoverOpenAICompatibleModels = async (client, alreadyTried) => {
  try {
    const response = await client.models.list();
    const list = response?.data || [];
    return list
      .map((m) => m?.id)
      .filter(
        (id) =>
          typeof id === "string" &&
          id.length > 0 &&
          !alreadyTried.has(id) &&
          !NON_CHAT_MODEL_PATTERN.test(id)
      )
      .slice(0, 6);
  } catch (e) {
    return [];
  }
};

/**
 * Calls an OpenAI-compatible chat completions endpoint with model fallback
 * and automatic model discovery via /models if preferred models fail.
 */
const generateWithOpenAICompatible = async ({
  apiKey,
  baseURL,
  models,
  fullPrompt,
  defaultHeaders,
}) => {
  const client = new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
    ...(defaultHeaders ? { defaultHeaders } : {}),
  });

  const tryModels = async (modelList) => {
    let lastErr;
    for (const model of modelList) {
      try {
        const completion = await client.chat.completions.create({
          model,
          messages: [
            {
              role: "system",
              content:
                "You are an expert blog writer. Format output in clean Markdown with headings and clear sections.",
            },
            { role: "user", content: fullPrompt },
          ],
        });
        const text = completion?.choices?.[0]?.message?.content;
        if (text) return { text };
      } catch (err) {
        lastErr = err;
        if (isAuthOrBillingError(err)) {
          throw err;
        }
      }
    }
    return { error: lastErr };
  };

  const firstPass = await tryModels(models);
  if (firstPass.text) return firstPass.text;

  // Fallback: query /models with this exact API key to find enabled models
  const discovered = await discoverOpenAICompatibleModels(
    client,
    new Set(models)
  );
  if (discovered.length > 0) {
    const secondPass = await tryModels(discovered);
    if (secondPass.text) return secondPass.text;
    if (secondPass.error) throw secondPass.error;
  }

  throw firstPass.error || new Error("Failed to generate content from provider");
};

/**
 * Calls Google Gemini SDK with Flash fallbacks and /v1beta/models discovery.
 */
const generateWithGemini = async (apiKey, fullPrompt) => {
  const genAI = new GoogleGenerativeAI(apiKey);
  const preferred = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-2.5-pro",
  ];

  const tryGeminiModels = async (modelList) => {
    let lastErr;
    for (const modelName of modelList) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(fullPrompt);
        const text = result?.response?.text();
        if (text) return { text };
      } catch (err) {
        lastErr = err;
        if (isAuthOrBillingError(err)) {
          throw err;
        }
      }
    }
    return { error: lastErr };
  };

  const firstPass = await tryGeminiModels(preferred);
  if (firstPass.text) return firstPass.text;

  try {
    const res = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`
    );
    const triedSet = new Set(preferred);
    const discovered = (res?.data?.models || [])
      .filter(
        (m) =>
          m?.supportedGenerationMethods?.includes("generateContent") &&
          m?.name?.includes("gemini")
      )
      .map((m) => m.name.replace(/^models\//, ""))
      .filter((name) => !triedSet.has(name))
      .slice(0, 5);

    if (discovered.length > 0) {
      const secondPass = await tryGeminiModels(discovered);
      if (secondPass.text) return secondPass.text;
      if (secondPass.error) throw secondPass.error;
    }
  } catch (err) {
    if (isAuthOrBillingError(err)) throw err;
  }

  throw firstPass.error || new Error("Failed to generate content with Gemini");
};

/**
 * Calls Groq OpenAI-compatible API with model fallback and /models discovery.
 */
const generateWithGroq = async (apiKey, fullPrompt) => {
  return generateWithOpenAICompatible({
    apiKey,
    baseURL: "https://api.groq.com/openai/v1",
    models: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "openai/gpt-oss-20b",
      "qwen/qwen3-32b",
    ],
    fullPrompt,
  });
};

/**
 * Calls Anthropic Messages API via Axios.
 */
const generateWithAnthropic = async (apiKey, fullPrompt) => {
  const models = [
    "claude-sonnet-4-20250514",
    "claude-3-5-sonnet-latest",
    "claude-3-5-haiku-latest",
    "claude-3-haiku-20240307",
  ];
  let lastError;

  for (const model of models) {
    try {
      const response = await axios.post(
        "https://api.anthropic.com/v1/messages",
        {
          model,
          max_tokens: 2048,
          messages: [{ role: "user", content: fullPrompt }],
        },
        {
          headers: {
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
          },
        }
      );
      const text = response?.data?.content?.[0]?.text;
      if (text) return text;
    } catch (err) {
      lastError = err;
      const status = err?.status || err?.response?.status;
      if (status === 401 || status === 402 || status === 403) {
        throw err;
      }
    }
  }
  throw lastError || new Error("Failed to generate content with Anthropic");
};

/**
 * Dispatches content generation to the selected/detected AI provider.
 */
const generateByProvider = async (provider, apiKey, fullPrompt) => {
  switch (provider) {
    case "gemini":
      return generateWithGemini(apiKey, fullPrompt);
    case "groq":
      return generateWithGroq(apiKey, fullPrompt);
    case "openrouter":
      return generateWithOpenAICompatible({
        apiKey,
        baseURL: "https://openrouter.ai/api/v1",
        defaultHeaders: {
          "X-Title": "Falcon AI Blog Generator",
        },
        models: [
          "openai/gpt-4o-mini",
          "meta-llama/llama-3.3-70b-instruct:free",
          "google/gemma-3-4b-it:free",
        ],
        fullPrompt,
      });
    case "anthropic":
      return generateWithAnthropic(apiKey, fullPrompt);
    case "perplexity":
      return generateWithOpenAICompatible({
        apiKey,
        baseURL: "https://api.perplexity.ai",
        models: ["sonar", "sonar-pro"],
        fullPrompt,
      });
    case "huggingface":
      return generateWithOpenAICompatible({
        apiKey,
        baseURL: "https://router.huggingface.co/v1",
        models: [
          "meta-llama/Llama-3.1-8B-Instruct",
          "Qwen/Qwen3.5-9B",
          "google/gemma-3-4b-it",
        ],
        fullPrompt,
      });
    case "openai":
      return generateWithOpenAICompatible({
        apiKey,
        models: ["gpt-4o-mini", "gpt-4.1-mini", "gpt-3.5-turbo"],
        fullPrompt,
      });
    case "pollinations":
    default: {
      const encodedPrompt = encodeURIComponent(fullPrompt);
      const response = await axios.get(
        `https://text.pollinations.ai/${encodedPrompt}`
      );
      return response.data;
    }
  }
};

/**
 * Resolves which API key and provider to use:
 * 1) User's saved custom API key from Settings
 * 2) Server .env keys (OPENAI_API_KEY / GEMINI_API_KEY / GROQ_API_KEY / HF_API_TOKEN)
 * 3) Free Pollinations.ai fallback
 */
const SERVER_PROVIDER_ENV_VARS = [
  { envVar: "OPENAI_API_KEY", defaultProvider: "openai" },
  { envVar: "GEMINI_API_KEY", defaultProvider: "gemini" },
  { envVar: "GROQ_API_KEY", defaultProvider: "groq" },
  { envVar: "OPENROUTER_API_KEY", defaultProvider: "openrouter" },
  { envVar: "ANTHROPIC_API_KEY", defaultProvider: "anthropic" },
  { envVar: "PERPLEXITY_API_KEY", defaultProvider: "perplexity" },
  { envVar: "HF_API_TOKEN", defaultProvider: "huggingface" },
];

/**
 * Resolves ordered candidate configs to try:
 * 1) User's saved custom API key from Settings (exclusively used when set)
 * 2) Configured server env keys (OPENAI_API_KEY, GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, ANTHROPIC_API_KEY, PERPLEXITY_API_KEY, HF_API_TOKEN)
 * 3) Free Pollinations.ai fallback when no keys are configured
 */
const resolveGenerationConfigs = (userFound) => {
  if (userFound?.aiProvider === "pollinations") {
    return [{ provider: "pollinations", apiKey: "", keySource: "pollinations" }];
  }

  if (userFound?.customApiKey?.trim()) {
    const apiKey = userFound.customApiKey.trim();
    const provider = detectProviderFromKey(apiKey, userFound.aiProvider);
    return [{ provider, apiKey, keySource: "settings" }];
  }

  const envConfigs = [];
  for (const { envVar, defaultProvider } of SERVER_PROVIDER_ENV_VARS) {
    const rawKey = process.env[envVar]?.trim();
    if (rawKey) {
      envConfigs.push({
        provider: detectProviderFromKey(rawKey, defaultProvider),
        apiKey: rawKey,
        keySource: `env:${envVar}`,
      });
    }
  }

  if (envConfigs.length > 0) {
    return envConfigs;
  }

  return [{ provider: "pollinations", apiKey: "", keySource: "pollinations" }];
};

// Content Generation Controller
const openAIController = asyncHandler(async (req, res) => {
  let activeProvider = "unknown";
  let activeKeySource = "unknown";
  try {
    const { prompt, title, contentId, previousContent, changeInstructions } =
      req.body;

    if (!prompt && !changeInstructions) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    const userFound = req.user?._id
      ? await User.findById(req.user._id)
      : null;

    const configs = resolveGenerationConfigs(userFound);

    const fullPrompt =
      changeInstructions && previousContent
        ? `Here is an existing blog post:\n\n${previousContent}\n\nPlease rewrite and regenerate this blog post applying the following requested changes: ${changeInstructions}. Return the complete updated blog post in clean Markdown format.`
        : `Write a professional blog post based on the following instructions: ${prompt}. Include a clear Title, Introduction, Main Content, and Conclusion in Markdown format.`;

    let content = "";
    let lastError = null;
    for (const cfg of configs) {
      activeProvider = cfg.provider;
      activeKeySource = cfg.keySource;
      try {
        content = await generateByProvider(cfg.provider, cfg.apiKey, fullPrompt);
        if (content) break;
      } catch (err) {
        lastError = err;
      }
    }

    if (!content) {
      throw lastError || new Error("Failed to generate content");
    }

    let savedContentId = null;
    let savedTitle = typeof title === "string" ? title.trim() : "";

    if (userFound) {
      if (contentId) {
        const existingDoc = await ContentHistory.findOne({
          _id: contentId,
          user: userFound._id,
        });
        if (existingDoc) {
          existingDoc.content = content;
          if (savedTitle) existingDoc.title = savedTitle;
          await existingDoc.save();
          savedContentId = existingDoc._id;
          savedTitle = existingDoc.title;
        }
      }

      if (!savedContentId) {
        const newContent = await ContentHistory.create({
          user: userFound._id,
          title: savedTitle,
          content,
        });
        savedContentId = newContent._id;
        userFound.history.push(newContent._id);
      }

      userFound.apiRequestCount += 1;
      await userFound.save();
    }

    res.status(200).json({
      status: "success",
      provider: activeProvider,
      contentId: savedContentId,
      title: savedTitle,
      data: content,
    });
  } catch (error) {
    const rawError = error?.response?.data?.error;
    const errMsg =
      (typeof rawError === "string" ? rawError : rawError?.message) ||
      error?.response?.data?.message ||
      error?.message ||
      "Something went wrong generating content";
    console.error(`AI GENERATION ERROR (${activeProvider} via ${activeKeySource}):`, errMsg);
    res.status(error?.status || error?.response?.status || 500).json({
      success: false,
      provider: activeProvider,
      keySource: activeKeySource,
      message: `[${activeProvider} / ${activeKeySource}] ${errMsg}`,
    });
  }
});

// Update / Save manually edited generated content or custom name
const updateGeneratedContent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content, title } = req.body;

  const hasContentUpdate = typeof content === "string";
  const hasTitleUpdate = typeof title === "string";

  if (!hasContentUpdate && !hasTitleUpdate) {
    return res.status(400).json({
      success: false,
      message: "Nothing to update",
    });
  }

  if (hasContentUpdate && !content.trim()) {
    return res.status(400).json({
      success: false,
      message: "Updated content cannot be empty",
    });
  }

  const contentDoc = await ContentHistory.findOne({
    _id: id,
    user: req.user._id,
  });

  if (!contentDoc) {
    return res.status(404).json({
      success: false,
      message: "Generated content not found",
    });
  }

  if (hasContentUpdate) {
    contentDoc.content = content;
  }
  if (hasTitleUpdate) {
    contentDoc.title = title.trim();
  }

  await contentDoc.save();

  res.status(200).json({
    status: "success",
    message: "Saved successfully",
    contentId: contentDoc._id,
    title: contentDoc.title,
    data: contentDoc.content,
  });
});

module.exports = {
  openAIController,
  updateGeneratedContent,
};
