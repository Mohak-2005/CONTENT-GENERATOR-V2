import React, { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EyeIcon,
  EyeSlashIcon,
  KeyIcon,
  UserCircleIcon,
  SunIcon,
  MoonIcon,
  TrashIcon,
  CameraIcon,
} from "@heroicons/react/24/outline";
import { updateUserProfileAPI } from "../../apis/user/usersAPI";
import { useTheme } from "../../ThemeContext/ThemeContext";
import StatusMessage from "../Alert/StatusMessage";

const PROVIDERS = [
  { value: "auto", label: "Auto-Detect from Key (Recommended)" },
  { value: "openai", label: "OpenAI (sk-...)" },
  { value: "gemini", label: "Google Gemini (AIza...)" },
  { value: "groq", label: "Groq (gsk_...)" },
  { value: "openrouter", label: "OpenRouter (sk-or-...)" },
  { value: "anthropic", label: "Anthropic Claude (sk-ant-...)" },
  { value: "perplexity", label: "Perplexity (pplx-...)" },
  { value: "huggingface", label: "Hugging Face (hf_...)" },
  { value: "pollinations", label: "Pollinations AI (Free - No Key Needed)" },
];

const DashboardSettings = ({ user }) => {
  const queryClient = useQueryClient();
  const { isDark, setTheme } = useTheme();

  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [contactNumber, setContactNumber] = useState(user?.contactNumber || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhoto || "");

  const [aiProvider, setAiProvider] = useState(user?.aiProvider || "auto");
  const [customApiKey, setCustomApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setUsername(user?.username || "");
    setEmail(user?.email || "");
    setContactNumber(user?.contactNumber || "");
    setBio(user?.bio || "");
    setProfilePhoto(user?.profilePhoto || "");
    setAiProvider(user?.aiProvider || "auto");
  }, [user]);

  // Auto-hide feedback after 2.5 seconds
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const mutation = useMutation({
    mutationFn: updateUserProfileAPI,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setCustomApiKey("");
      setFeedback({
        type: "success",
        message: res?.message || "Settings updated successfully",
      });
    },
    onError: (err) => {
      setFeedback({
        type: "error",
        message: err?.response?.data?.message || "Failed to update settings",
      });
    },
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    setFeedback(null);
    mutation.mutate({
      username,
      email,
      contactNumber,
      bio,
    });
  };

  const handleApiKeySave = (e) => {
    e.preventDefault();
    setFeedback(null);
    mutation.mutate({
      aiProvider,
      ...(customApiKey.trim() ? { customApiKey: customApiKey.trim() } : {}),
    });
  };

  const handleApiKeyChange = (val) => {
    setCustomApiKey(val);
    const trimmed = val.trim();
    if (trimmed.startsWith("AIza")) setAiProvider("gemini");
    else if (trimmed.startsWith("gsk_")) setAiProvider("groq");
    else if (trimmed.startsWith("sk-or-")) setAiProvider("openrouter");
    else if (trimmed.startsWith("sk-ant-")) setAiProvider("anthropic");
    else if (trimmed.startsWith("pplx-")) setAiProvider("perplexity");
    else if (trimmed.startsWith("hf_")) setAiProvider("huggingface");
    else if (trimmed.startsWith("sk-")) setAiProvider("auto");
  };

  const handleClearApiKey = () => {
    setFeedback(null);
    mutation.mutate({
      clearApiKey: true,
      aiProvider: "auto",
    });
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFeedback({ type: "error", message: "Please select an image file." });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
        setProfilePhoto(compressedDataUrl);
        mutation.mutate({ profilePhoto: compressedDataUrl });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemovePhoto = () => {
    setProfilePhoto("");
    mutation.mutate({ profilePhoto: "" });
  };

  return (
    <div className="max-w-3xl space-y-6 pb-8">
      {feedback && (
        <StatusMessage type={feedback.type} message={feedback.message} />
      )}

      {/* 1. Personal Information */}
      <form
        onSubmit={handleProfileSave}
        className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200 dark:border-gray-700">
          <UserCircleIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Personal Information
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Update your account details and contact information.
            </p>
          </div>
        </div>

        {/* Profile Photo Upload */}
        <div className="flex flex-wrap items-center gap-4 pt-1">
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt={username || "Profile"}
              className="h-16 w-16 rounded-xl object-cover border border-gray-300 dark:border-gray-700"
            />
          ) : (
            <div className="h-16 w-16 rounded-xl bg-indigo-500 text-white font-bold flex items-center justify-center text-lg">
              {(username || "U").slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="settings-photo-upload"
                className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-indigo-500 hover:bg-indigo-400 transition"
              >
                <CameraIcon className="h-4 w-4" />
                Upload Photo
              </label>
              <input
                id="settings-photo-upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              {profilePhoto && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={mutation.isPending}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-950 border border-red-200 dark:border-red-900 transition"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Choose an image from your device (PNG, JPG, WebP).
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="settings-username"
            className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
          >
            Full Name / Username
          </label>
          <input
            id="settings-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="settings-email"
            className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="settings-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="settings-contact"
            className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
          >
            Contact Number
          </label>
          <input
            id="settings-contact"
            type="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="+1 555 012 3456"
            className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="settings-bio"
            className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
          >
            Bio / Role
          </label>
          <textarea
            id="settings-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Content creator, tech blogger, marketer..."
            className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition shadow-sm disabled:opacity-60"
        >
          {mutation.isPending ? "Saving..." : "Save Personal Info"}
        </button>
      </form>

      {/* 2. AI Provider & Custom API Key */}
      <form
        onSubmit={handleApiKeySave}
        className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2.5">
            <KeyIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                AI Provider &amp; API Key
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Use your own API key from any supported AI provider.
              </p>
            </div>
          </div>

          {user?.hasCustomApiKey && (
            <button
              type="button"
              onClick={handleClearApiKey}
              disabled={mutation.isPending}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-950 border border-red-200 dark:border-red-900 transition shrink-0"
            >
              <TrashIcon className="h-3.5 w-3.5" />
              Remove Key ({user.apiKeyPreview})
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="settings-provider"
            className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
          >
            AI Provider
          </label>
          <select
            id="settings-provider"
            value={aiProvider}
            onChange={(e) => setAiProvider(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {PROVIDERS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="settings-apikey"
            className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
          >
            {user?.hasCustomApiKey
              ? "Replace API Key (leave blank to keep current)"
              : "Your API Key"}
          </label>
          <div className="relative">
            <input
              id="settings-apikey"
              type={showApiKey ? "text" : "password"}
              value={customApiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              placeholder="Paste your API key here..."
              className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={() => setShowApiKey((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              aria-label={showApiKey ? "Hide API Key" : "Show API Key"}
            >
              {showApiKey ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition shadow-sm disabled:opacity-60"
        >
          {mutation.isPending ? "Saving..." : "Save API Settings"}
        </button>
      </form>

      {/* 3. Appearance */}
      <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Appearance
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Choose between Dark Mode and Light Mode for your workspace.
            </p>
          </div>
          <div className="inline-flex rounded-lg p-1 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition ${
                !isDark
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <SunIcon className="h-4 w-4 text-amber-500" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium transition ${
                isDark
                  ? "bg-gray-800 text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <MoonIcon className="h-4 w-4 text-indigo-400" />
              Dark Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSettings;
