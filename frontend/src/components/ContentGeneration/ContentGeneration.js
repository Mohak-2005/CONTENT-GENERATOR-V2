import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  PencilIcon,
  ArrowPathIcon,
  CheckIcon,
  XMarkIcon,
  BookmarkIcon,
  UserIcon,
  CalendarDaysIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { getUserProfileAPI } from "../../apis/user/usersAPI";
import StatusMessage from "../Alert/StatusMessage";
import {
  generateContentAPI,
  updateGeneratedContentAPI,
} from "../../apis/chatGPT/chatGPT";

const BlogPostAIAssistant = () => {
  const [generatedContent, setGeneratedContent] = useState("");
  const [generatedContentId, setGeneratedContentId] = useState(null);
  const [contentTitle, setContentTitle] = useState("");

  // Timed status alert (auto-dismisses after 2.5s)
  const [statusAlert, setStatusAlert] = useState(null);

  // Manual edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState("");

  // AI Regenerate with changes state
  const [showRegenerateBox, setShowRegenerateBox] = useState(false);
  const [changeInstructions, setChangeInstructions] = useState("");

  // Save As modal state
  const [showSaveAsModal, setShowSaveAsModal] = useState(false);
  const [saveAsName, setSaveAsName] = useState("");

  const [searchParams] = useSearchParams();
  const initialTopic = searchParams.get("topic") || "";
  const initialTone = searchParams.get("tone") || "";
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!statusAlert) return;
    const timer = setTimeout(() => setStatusAlert(null), 2500);
    return () => clearTimeout(timer);
  }, [statusAlert]);

  const { isLoading, isError, data, error } = useQuery({
    queryFn: getUserProfileAPI,
    queryKey: ["profile"],
  });
  const currentUser = data?.user || {};

  const mutation = useMutation({
    mutationFn: generateContentAPI,
    onSuccess: (result, variables) => {
      setGeneratedContent(result?.content || "");
      setGeneratedContentId(result?.contentId || null);
      setContentTitle(result?.title || variables?.title || "");
      setIsEditing(false);
      setShowRegenerateBox(false);
      setChangeInstructions("");
      setStatusAlert({
        type: "success",
        message: "Content generation is successful",
      });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => {
      setStatusAlert({
        type: "error",
        message:
          err?.response?.data?.message || "Failed to generate content",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: updateGeneratedContentAPI,
    onSuccess: (res) => {
      if (res?.data) {
        setGeneratedContent(res.data);
      }
      if (typeof res?.title === "string") {
        setContentTitle(res.title);
      }
      setIsEditing(false);
      setShowSaveAsModal(false);
      setStatusAlert({
        type: "success",
        message: res?.title
          ? `Saved as "${res.title}"`
          : "Changes saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => {
      setStatusAlert({
        type: "error",
        message: err?.response?.data?.message || "Failed to save changes",
      });
    },
  });

  const formik = useFormik({
    initialValues: {
      prompt: initialTopic,
      tone: initialTone,
      includePoints: "",
      wordLimit: "",
    },
    validationSchema: Yup.object({
      prompt: Yup.string().required("A prompt is required"),
      tone: Yup.string().required("Selecting a tone is required"),
      includePoints: Yup.string(),
      wordLimit: Yup.number()
        .typeError("Word limit must be a number")
        .positive("Word limit must be greater than 0")
        .integer("Word limit must be a whole number")
        .min(50, "Word limit should be at least 50 words")
        .max(5000, "Word limit cannot exceed 5000 words")
        .nullable()
        .transform((value, originalValue) =>
          originalValue === "" ? null : value
        ),
    }),
    onSubmit: (values) => {
      const promptParts = [
        `Generate a blog post about: ${values.prompt}`,
        `Tone: ${values.tone}`,
      ];
      if (values.includePoints?.trim()) {
        promptParts.push(
          `Must include the following points/details: ${values.includePoints.trim()}`
        );
      }
      if (values.wordLimit) {
        promptParts.push(
          `Target word limit: approximately ${values.wordLimit} words`
        );
      }

      setStatusAlert(null);
      mutation.mutate({
        prompt: promptParts.join(". "),
        title: values.prompt.trim(),
      });
    },
  });

  const handleStartManualEdit = () => {
    setEditedText(generatedContent);
    setShowRegenerateBox(false);
    setIsEditing(true);
  };

  const handleSaveManualEdit = () => {
    if (!editedText.trim()) return;
    if (generatedContentId) {
      saveMutation.mutate({
        contentId: generatedContentId,
        content: editedText,
        title: contentTitle,
      });
    } else {
      setGeneratedContent(editedText);
      setIsEditing(false);
      setStatusAlert({ type: "success", message: "Changes saved" });
    }
  };

  const handleOpenSaveAs = () => {
    setSaveAsName(contentTitle || formik.values.prompt || "");
    setShowSaveAsModal(true);
  };

  const handleSaveAsSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = saveAsName.trim();
    if (!trimmedTitle) return;

    if (generatedContentId) {
      saveMutation.mutate({
        contentId: generatedContentId,
        title: trimmedTitle,
        ...(isEditing && editedText.trim() ? { content: editedText } : {}),
      });
    } else {
      setContentTitle(trimmedTitle);
      setShowSaveAsModal(false);
      setStatusAlert({
        type: "success",
        message: `Saved as "${trimmedTitle}"`,
      });
    }
  };

  const handleRegenerateSubmit = (e) => {
    e.preventDefault();
    if (!changeInstructions.trim()) return;
    setStatusAlert(null);
    mutation.mutate({
      prompt: formik.values.prompt || "Blog post update",
      title: contentTitle || formik.values.prompt,
      previousContent: generatedContent,
      changeInstructions: changeInstructions.trim(),
    });
  };

  if (isLoading) {
    return <StatusMessage type="loading" message="Loading please wait..." />;
  }

  if (isError) {
    return (
      <StatusMessage type="error" message={error?.response?.data?.message} />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 flex flex-col items-center py-10 px-4 sm:px-6 transition-colors">
      <div className="max-w-3xl w-full space-y-5">
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden w-full p-6 sm:p-8 transition-colors">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6 text-center">
            AI Blog Post Generator
          </h2>

          {mutation?.isPending && (
            <div className="mb-4">
              <StatusMessage
                type="loading"
                message="Generating your blog post..."
              />
            </div>
          )}

          {statusAlert && (
            <div className="mb-4">
              <StatusMessage
                type={statusAlert.type}
                message={statusAlert.message}
              />
            </div>
          )}

          <form onSubmit={formik.handleSubmit} className="space-y-5">
            {/* Topic / Prompt input field */}
            <div>
              <label
                htmlFor="prompt"
                className="block text-gray-700 dark:text-gray-200 text-sm font-medium mb-2"
              >
                Enter a topic or idea
              </label>
              <input
                id="prompt"
                type="text"
                {...formik.getFieldProps("prompt")}
                className="px-4 py-2.5 w-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter a topic or idea"
              />
              {formik.touched.prompt && formik.errors.prompt && (
                <div className="text-red-500 text-sm mt-1">
                  {formik.errors.prompt}
                </div>
              )}
            </div>

            {/* What to include in the blog */}
            <div>
              <label
                htmlFor="includePoints"
                className="block text-gray-700 dark:text-gray-200 text-sm font-medium mb-2"
              >
                What should be included in the blog?
              </label>
              <textarea
                id="includePoints"
                rows={3}
                {...formik.getFieldProps("includePoints")}
                className="px-4 py-2.5 w-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="List key points, sections, examples, keywords, or call-to-action to include..."
              />
              {formik.touched.includePoints && formik.errors.includePoints && (
                <div className="text-red-500 text-sm mt-1">
                  {formik.errors.includePoints}
                </div>
              )}
            </div>

            {/* Tone & Word Limit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="tone"
                  className="block text-gray-700 dark:text-gray-200 text-sm font-medium mb-2"
                >
                  Select Tone
                </label>
                <select
                  id="tone"
                  {...formik.getFieldProps("tone")}
                  className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Choose a tone...</option>
                  <option value="formal">Formal</option>
                  <option value="informal">Informal</option>
                  <option value="humorous">Humorous</option>
                </select>
                {formik.touched.tone && formik.errors.tone && (
                  <div className="text-red-500 text-sm mt-1">
                    {formik.errors.tone}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="wordLimit"
                  className="block text-gray-700 dark:text-gray-200 text-sm font-medium mb-2"
                >
                  Word Limit
                </label>
                <input
                  id="wordLimit"
                  type="number"
                  min={50}
                  max={5000}
                  step={50}
                  {...formik.getFieldProps("wordLimit")}
                  className="px-4 py-2.5 w-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. 500"
                />
                {formik.touched.wordLimit && formik.errors.wordLimit && (
                  <div className="text-red-500 text-sm mt-1">
                    {formik.errors.wordLimit}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={mutation?.isPending}
              className="w-full py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 transition"
            >
              {mutation?.isPending ? "Generating..." : "Generate Content"}
            </button>
          </form>

          {/* Display Generated Content */}
          {generatedContent && (
            <div className="mt-8 p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 space-y-5">
              {/* Editorial Title + Metadata + Edit (Pencil) & Regenerate buttons */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-4">
                <div className="min-w-0 space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white break-words">
                    {contentTitle?.trim() || "Generated Content"}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                    {currentUser?.username && (
                      <span className="inline-flex items-center gap-1.5">
                        {currentUser?.profilePhoto ? (
                          <img
                            src={currentUser.profilePhoto}
                            alt={currentUser.username}
                            className="h-4 w-4 rounded-full object-cover"
                          />
                        ) : (
                          <UserIcon className="h-4 w-4 text-gray-400" />
                        )}
                        <span className="font-medium">
                          {currentUser.username}
                        </span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDaysIcon className="h-4 w-4 text-gray-400" />
                      <span>
                        {new Date().toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ClockIcon className="h-4 w-4 text-gray-400" />
                      <span>
                        {Math.max(
                          1,
                          Math.ceil(
                            generatedContent
                              .trim()
                              .split(/\s+/)
                              .filter(Boolean).length / 200
                          )
                        )}{" "}
                        min read
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleStartManualEdit}
                    title="Manually edit content"
                    aria-label="Manually edit content"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  >
                    <PencilIcon className="h-4 w-4 text-amber-500" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setShowRegenerateBox((v) => !v);
                    }}
                    disabled={mutation.isPending}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition disabled:opacity-60"
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                    Regenerate
                  </button>
                </div>
              </div>

              {/* AI Regenerate Input Section */}
              {showRegenerateBox && (
                <form
                  onSubmit={handleRegenerateSubmit}
                  className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 space-y-3"
                >
                  <label
                    htmlFor="regenerate-instructions"
                    className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-300"
                  >
                    What would you like to change?
                  </label>
                  <textarea
                    id="regenerate-instructions"
                    rows={3}
                    required
                    value={changeInstructions}
                    onChange={(e) => setChangeInstructions(e.target.value)}
                    placeholder="Describe the changes you want (e.g., make the intro stronger, add bullet points, adjust tone, shorten to 400 words)..."
                    className="w-full px-3.5 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowRegenerateBox(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={mutation.isPending || !changeInstructions.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60"
                    >
                      <ArrowPathIcon className="h-3.5 w-3.5" />
                      {mutation.isPending
                        ? "Regenerating..."
                        : "Apply & Regenerate"}
                    </button>
                  </div>
                </form>
              )}

              {/* Manual Edit Mode OR Markdown Preview */}
              {isEditing ? (
                <div className="space-y-3">
                  <textarea
                    rows={14}
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    className="w-full p-3.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <XMarkIcon className="h-4 w-4" />
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveManualEdit}
                      disabled={saveMutation.isPending}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-60"
                    >
                      <CheckIcon className="h-4 w-4" />
                      {saveMutation.isPending ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="prose max-w-none text-gray-800 dark:text-gray-200">
                  <ReactMarkdown
                    components={{
                      h1: ({ node, children, ...props }) => (
                        <h1
                          className="text-2xl font-bold mt-6 mb-4 text-gray-900 dark:text-white"
                          {...props}
                        >
                          {children}
                        </h1>
                      ),
                      h2: ({ node, children, ...props }) => (
                        <h2
                          className="text-xl font-bold mt-5 mb-3 text-gray-900 dark:text-indigo-300"
                          {...props}
                        >
                          {children}
                        </h2>
                      ),
                      h3: ({ node, children, ...props }) => (
                        <h3
                          className="text-lg font-semibold mt-4 mb-2 text-gray-800 dark:text-gray-200"
                          {...props}
                        >
                          {children}
                        </h3>
                      ),
                      p: ({ node, ...props }) => (
                        <p className="mb-4 leading-relaxed" {...props} />
                      ),
                      ul: ({ node, ...props }) => (
                        <ul
                          className="list-disc pl-6 mb-4 space-y-1"
                          {...props}
                        />
                      ),
                      ol: ({ node, ...props }) => (
                        <ol
                          className="list-decimal pl-6 mb-4 space-y-1"
                          {...props}
                        />
                      ),
                      li: ({ node, ...props }) => (
                        <li
                          className="text-gray-800 dark:text-gray-200"
                          {...props}
                        />
                      ),
                      strong: ({ node, ...props }) => (
                        <strong
                          className="font-bold text-gray-900 dark:text-white"
                          {...props}
                        />
                      ),
                      em: ({ node, ...props }) => (
                        <em className="italic" {...props} />
                      ),
                      blockquote: ({ node, ...props }) => (
                        <blockquote
                          className="border-l-4 border-indigo-500 pl-4 italic text-gray-600 dark:text-gray-300 my-4"
                          {...props}
                        />
                      ),
                    }}
                  >
                    {generatedContent}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom right-aligned actions */}
        <div className="flex justify-end items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 shadow-sm transition"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Return to dashboard
          </Link>

          {generatedContent && (
            <button
              type="button"
              onClick={handleOpenSaveAs}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 shadow-sm transition"
            >
              <BookmarkIcon className="h-4 w-4" />
              Save As
            </button>
          )}
        </div>
      </div>

      {/* Save As Pop-up Modal */}
      {showSaveAsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-as-title"
        >
          <div className="w-full max-w-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3
                id="save-as-title"
                className="text-lg font-semibold text-gray-900 dark:text-white"
              >
                Save Blog Post As
              </h3>
              <button
                type="button"
                onClick={() => setShowSaveAsModal(false)}
                className="p-1 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Close modal"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAsSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="save-as-input"
                  className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
                >
                  Preferred Name
                </label>
                <input
                  id="save-as-input"
                  type="text"
                  autoFocus
                  required
                  value={saveAsName}
                  onChange={(e) => setSaveAsName(e.target.value)}
                  placeholder="Enter a name for this blog post..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSaveAsModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-900 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending || !saveAsName.trim()}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 transition"
                >
                  {saveMutation.isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogPostAIAssistant;
