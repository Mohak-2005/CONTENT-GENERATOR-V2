import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  SparklesIcon,
  CreditCardIcon,
  DocumentTextIcon,
  ChartBarIcon,
  PencilSquareIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";

const TONES = [
  { value: "formal", label: "Formal" },
  { value: "informal", label: "Informal" },
  { value: "humorous", label: "Humorous" },
];

const DashboardOverview = ({ user, historyList, onSwitchTab }) => {
  const [draftTopic, setDraftTopic] = useState("");
  const [draftTone, setDraftTone] = useState("formal");
  const navigate = useNavigate();

  const monthlyCredit = user?.monthlyRequestCount ?? 0;
  const creditUsed = user?.apiRequestCount ?? 0;
  const creditRemaining = Math.max(0, monthlyCredit - creditUsed);
  const usagePercent =
    monthlyCredit > 0
      ? Math.min(100, Math.round((creditUsed / monthlyCredit) * 100))
      : 0;
  const currentPlan = user?.subscriptionPlan || "Free";

  const wordCounts = historyList.map(
    (item) =>
      (item?.content || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
  );
  const totalWords = wordCounts.reduce((acc, count) => acc + count, 0);
  const avgWords =
    historyList.length > 0 ? Math.round(totalWords / historyList.length) : 0;
  const longestBlogWords =
    wordCounts.length > 0 ? Math.max(...wordCounts) : 0;
  const lastPostDate = historyList[0]?.createdAt
    ? new Date(historyList[0].createdAt).toLocaleDateString()
    : "No posts yet";

  const handleStartWriting = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (draftTopic.trim()) params.set("topic", draftTopic.trim());
    if (draftTone) params.set("tone", draftTone);
    const qs = params.toString();
    navigate(qs ? `/generate-content?${qs}` : "/generate-content");
  };

  return (
    <div className="space-y-6">
      {/* 3 Essential KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Credits */}
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 border-t-2 border-t-indigo-500 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Credits Remaining
            </span>
            <SparklesIcon className="h-5 w-5 text-gray-400 dark:text-gray-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {creditRemaining}
            </p>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              / {monthlyCredit} ({creditUsed} used)
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-900 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>

        {/* Plan & Trial */}
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 border-t-2 border-t-amber-500 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Plan &amp; Trial
            </span>
            <CreditCardIcon className="h-5 w-5 text-gray-400 dark:text-gray-400" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {currentPlan}
            </p>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                user?.trialActive
                  ? "bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-500/30"
                  : "bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300"
              }`}
            >
              {user?.trialActive ? "Trial Active" : "Standard"}
            </span>
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span>
              {user?.trialExpires
                ? `Ends ${new Date(user.trialExpires).toDateString()}`
                : "Active"}
            </span>
            <Link
              to="/plans"
              className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Upgrade &rarr;
            </Link>
          </div>
        </div>

        {/* Blogs Generated */}
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 border-t-2 border-t-green-500 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Blogs Generated
            </span>
            <DocumentTextIcon className="h-5 w-5 text-gray-400 dark:text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {historyList.length}
          </p>
          <button
            type="button"
            onClick={() => onSwitchTab("history")}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline mt-2"
          >
            Open View History &rarr;
          </button>
        </div>
      </div>

      {/* 2 Distinct Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Quick Blog Draft */}
        <form
          onSubmit={handleStartWriting}
          className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm flex flex-col justify-between space-y-4"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <PencilSquareIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 shrink-0" />
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                  Quick Blog Draft
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Start a new post directly from your workspace.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-topic"
                className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5"
              >
                Blog Topic
              </label>
              <input
                id="quick-topic"
                type="text"
                value={draftTopic}
                onChange={(e) => setDraftTopic(e.target.value)}
                placeholder="e.g. How to build better writing habits"
                className="w-full px-3.5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                Preferred Tone
              </span>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setDraftTone(t.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                      draftTone === t.value
                        ? "bg-indigo-500 text-white border-indigo-500"
                        : "bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition shadow-sm"
          >
            Continue to Generator
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </form>

        {/* Card 2: Writing Insights */}
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <ChartBarIcon className="h-5 w-5 text-gray-500 dark:text-gray-400 shrink-0" />
                <div>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                    Writing Insights
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Summary of your generated content output.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Total Words Written
                </p>
                <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                  {totalWords.toLocaleString()}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Avg. Words / Blog
                </p>
                <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                  {avgWords}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Longest Blog
                </p>
                <p className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  {longestBlogWords} words
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Last Generated
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-2">
                  {lastPostDate}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between text-xs">
            <span className="text-gray-500 dark:text-gray-400">
              Need help with prompts or keys?
            </span>
            <Link
              to="/documentation"
              className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Read Documentation &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Show Payment History only when user actually has transactions */}
      {user?.payments?.length > 0 && (
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
            Payment History
          </h2>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {user.payments.map((payment) => (
              <li
                key={payment?._id}
                className="py-3 flex items-center justify-between text-sm"
              >
                <div>
                  <p className="font-medium text-indigo-600 dark:text-indigo-400">
                    {payment?.subscriptionPlan}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {payment?.createdAt
                      ? new Date(payment.createdAt).toDateString()
                      : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-400">
                    {payment?.status}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    ${payment?.amount}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DashboardOverview;
