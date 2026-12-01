import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MagnifyingGlassIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  ArrowLeftIcon,
  PencilIcon,
  ArrowPathIcon,
  BookmarkIcon,
  XMarkIcon,
  DocumentTextIcon,
  UserIcon,
  CalendarDaysIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import {
  generateContentAPI,
  updateGeneratedContentAPI,
} from "../../apis/chatGPT/chatGPT";
import StatusMessage from "../Alert/StatusMessage";

const DashboardHistory = ({ historyList, user }) => {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  // Opened blog workspace state
  const [openedBlogId, setOpenedBlogId] = useState(null);
  const [blogTitle, setBlogTitle] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogCreatedAt, setBlogCreatedAt] = useState(null);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [showRegenerateBox, setShowRegenerateBox] = useState(false);
  const [changeInstructions, setChangeInstructions] = useState("");
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameInput, setRenameInput] = useState("");
  const [statusAlert, setStatusAlert] = useState(null);

  useEffect(() => {
    if (!statusAlert) return;
    const timer = setTimeout(() => setStatusAlert(null), 2500);
    return () => clearTimeout(timer);
  }, [statusAlert]);

  const saveMutation = useMutation({
    mutationFn: updateGeneratedContentAPI,
    onSuccess: (res) => {
      if (typeof res?.data === "string") setBlogContent(res.data);
      if (typeof res?.title === "string") setBlogTitle(res.title);
      setIsEditingContent(false);
      setShowRenameModal(false);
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

  const regenerateMutation = useMutation({
    mutationFn: generateContentAPI,
    onSuccess: (res) => {
      setBlogContent(res?.content || "");
      setShowRegenerateBox(false);
      setChangeInstructions("");
      setStatusAlert({
        type: "success",
        message: "Blog regenerated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err) => {
      setStatusAlert({
        type: "error",
        message: err?.response?.data?.message || "Failed to regenerate blog",
      });
    },
  });

  const handleOpenBlog = (item) => {
    setOpenedBlogId(item?._id);
    setBlogTitle(item?.title || "");
    setBlogContent(item?.content || "");
    setBlogCreatedAt(item?.createdAt || null);
    setIsEditingContent(false);
    setShowRegenerateBox(false);
    setChangeInstructions("");
    setStatusAlert(null);
  };

  const handleCloseBlog = () => {
    setOpenedBlogId(null);
    setBlogCreatedAt(null);
    setIsEditingContent(false);
    setShowRegenerateBox(false);
    setShowRenameModal(false);
    setStatusAlert(null);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text || "");
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (e) {
      // ignore clipboard failures
    }
  };

  const handleSaveManualEdit = () => {
    if (!editedContent.trim() || !openedBlogId) return;
    saveMutation.mutate({
      contentId: openedBlogId,
      content: editedContent,
      title: blogTitle,
    });
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    if (!renameInput.trim() || !openedBlogId) return;
    saveMutation.mutate({
      contentId: openedBlogId,
      title: renameInput.trim(),
      ...(isEditingContent && editedContent.trim()
        ? { content: editedContent }
        : {}),
    });
  };

  const handleRegenerateSubmit = (e) => {
    e.preventDefault();
    if (!changeInstructions.trim() || !openedBlogId) return;
    regenerateMutation.mutate({
      prompt: blogTitle || "Blog post update",
      title: blogTitle,
      contentId: openedBlogId,
      previousContent: blogContent,
      changeInstructions: changeInstructions.trim(),
    });
  };

  // --- Opened Blog Editor / Reader View ---
  if (openedBlogId) {
    const openedWordCount = (blogContent || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const estimatedReadMins = Math.max(1, Math.ceil(openedWordCount / 200));
    const formattedDate = blogCreatedAt
      ? new Date(blogCreatedAt).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "";

    return (
      <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm p-6 sm:p-8 space-y-6">
        {/* Editorial Title + Metadata + Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-5">
          <div className="min-w-0 space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white break-words">
              {blogTitle?.trim() || "Untitled Blog Post"}
            </h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-600 dark:text-gray-300">
              {user?.username && (
                <span className="inline-flex items-center gap-1.5">
                  {user?.profilePhoto ? (
                    <img
                      src={user.profilePhoto}
                      alt={user.username}
                      className="h-4 w-4 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="font-medium">{user.username}</span>
                </span>
              )}
              {formattedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDaysIcon className="h-4 w-4 text-gray-400" />
                  <span>{formattedDate}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="h-4 w-4 text-gray-400" />
                <span>{estimatedReadMins} min read</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy(openedBlogId, blogContent)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              {copiedId === openedBlogId ? (
                <>
                  <CheckIcon className="h-4 w-4 text-green-500" />
                  <span className="text-green-600 dark:text-green-400">
                    Copied
                  </span>
                </>
              ) : (
                <>
                  <ClipboardDocumentIcon className="h-4 w-4" />
                  Copy
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setRenameInput(blogTitle || "");
                setShowRenameModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              <BookmarkIcon className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              Rename
            </button>

            <button
              type="button"
              onClick={() => {
                setEditedContent(blogContent);
                setShowRegenerateBox(false);
                setIsEditingContent(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              <PencilIcon className="h-4 w-4 text-amber-500" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => {
                setIsEditingContent(false);
                setShowRegenerateBox((v) => !v);
              }}
              disabled={regenerateMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition disabled:opacity-60"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Regenerate
            </button>
          </div>
        </div>

        {regenerateMutation.isPending && (
          <StatusMessage
            type="loading"
            message="Regenerating blog with your changes..."
          />
        )}

        {statusAlert && (
          <StatusMessage
            type={statusAlert.type}
            message={statusAlert.message}
          />
        )}

        {/* Regenerate with changes input */}
        {showRegenerateBox && (
          <form
            onSubmit={handleRegenerateSubmit}
            className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 space-y-3"
          >
            <label
              htmlFor="history-regenerate-input"
              className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-300"
            >
              What would you like to change?
            </label>
            <textarea
              id="history-regenerate-input"
              rows={3}
              required
              value={changeInstructions}
              onChange={(e) => setChangeInstructions(e.target.value)}
              placeholder="Describe the changes you want (e.g., expand the examples, make it more concise, change tone)..."
              className="w-full px-3.5 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRegenerateBox(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  regenerateMutation.isPending || !changeInstructions.trim()
                }
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60"
              >
                <ArrowPathIcon className="h-3.5 w-3.5" />
                {regenerateMutation.isPending
                  ? "Regenerating..."
                  : "Apply & Regenerate"}
              </button>
            </div>
          </form>
        )}

        {/* Manual Content Editor OR Markdown Reader */}
        {isEditingContent ? (
          <div className="space-y-3">
            <textarea
              rows={16}
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditingContent(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700"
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
          <div className="p-5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 prose max-w-none text-gray-800 dark:text-gray-200">
            <ReactMarkdown
              components={{
                h1: ({ node, children, ...props }) => (
                  <h1
                    className="text-2xl font-bold mt-4 mb-3 text-gray-900 dark:text-white"
                    {...props}
                  >
                    {children}
                  </h1>
                ),
                h2: ({ node, children, ...props }) => (
                  <h2
                    className="text-xl font-bold mt-4 mb-2 text-gray-900 dark:text-indigo-300"
                    {...props}
                  >
                    {children}
                  </h2>
                ),
                h3: ({ node, children, ...props }) => (
                  <h3
                    className="text-lg font-semibold mt-3 mb-2 text-gray-800 dark:text-gray-200"
                    {...props}
                  >
                    {children}
                  </h3>
                ),
                p: ({ node, ...props }) => (
                  <p className="mb-3 leading-relaxed" {...props} />
                ),
                ul: ({ node, ...props }) => (
                  <ul className="list-disc pl-6 mb-3 space-y-1" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol
                    className="list-decimal pl-6 mb-3 space-y-1"
                    {...props}
                  />
                ),
              }}
            >
              {blogContent}
            </ReactMarkdown>
          </div>
        )}

        {/* Bottom Back to History button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleCloseBlog}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to History
          </button>
        </div>

        {/* Rename Modal */}
        {showRenameModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rename-blog-title"
          >
            <div className="w-full max-w-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  id="rename-blog-title"
                  className="text-lg font-semibold text-gray-900 dark:text-white"
                >
                  Rename Blog Post
                </h3>
                <button
                  type="button"
                  onClick={() => setShowRenameModal(false)}
                  className="p-1 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label="Close modal"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRenameSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="rename-blog-input"
                    className="block text-xs font-medium uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5"
                  >
                    Blog Name
                  </label>
                  <input
                    id="rename-blog-input"
                    type="text"
                    autoFocus
                    required
                    value={renameInput}
                    onChange={(e) => setRenameInput(e.target.value)}
                    placeholder="Enter a name for this blog post..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRenameModal(false)}
                    className="px-4 py-2 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-900 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saveMutation.isPending || !renameInput.trim()}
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
  }

  // --- Clean History List View ---
  const filteredHistory = historyList.filter((item) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;
    return (
      (item?.title || "").toLowerCase().includes(query) ||
      (item?.content || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Saved Blog Posts
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {historyList.length} total{" "}
            {historyList.length === 1 ? "post" : "posts"}
          </p>
        </div>
        <Link
          to="/generate-content"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition shadow-sm"
        >
          + Create New Content
        </Link>
      </div>

      {/* Search bar */}
      {historyList.length > 0 && (
        <div className="relative mb-5">
          <MagnifyingGlassIcon className="h-4 w-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by post name or content..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      )}

      {filteredHistory.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
          <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm">
            {historyList.length === 0
              ? "You haven't generated any blog posts yet."
              : "No blog posts match your search."}
          </p>
          {historyList.length === 0 && (
            <Link
              to="/generate-content"
              className="inline-block px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400"
            >
              Generate your first blog post
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredHistory.map((item) => {
            const wordCount = (item?.content || "")
              .trim()
              .split(/\s+/)
              .filter(Boolean).length;

            return (
              <li
                key={item?._id}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 transition hover:border-gray-300 dark:hover:border-gray-600"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-500 dark:text-gray-400">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {item?.title?.trim() || "Untitled Blog Post"}
                    </span>
                    <span>
                      {item?.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : ""}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                      {wordCount} words
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(item?._id, item?.content)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 transition"
                    >
                      {copiedId === item?._id ? (
                        <>
                          <CheckIcon className="h-3.5 w-3.5 text-green-500" />
                          <span className="text-green-600 dark:text-green-400">
                            Copied
                          </span>
                        </>
                      ) : (
                        <>
                          <ClipboardDocumentIcon className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenBlog(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition"
                    >
                      <DocumentTextIcon className="h-3.5 w-3.5" />
                      Open Blog
                    </button>
                  </div>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                  {item?.content}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default DashboardHistory;
