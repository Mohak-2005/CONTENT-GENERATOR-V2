import React from "react";
import { Link } from "react-router-dom";
import {
  SparklesIcon,
  KeyIcon,
  ClockIcon,
  AdjustmentsHorizontalIcon,
  CreditCardIcon,
  SunIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import falconLogo from "../../assets/falcon-logo.png";

const sections = [
  {
    icon: SparklesIcon,
    title: "1. AI Blog Post Generator",
    description:
      "Create structured, Markdown-formatted blog posts in seconds. Enter your topic or idea, specify exact points or sections to include, choose your desired tone (Formal, Informal, or Humorous), and set a target word limit (50–5,000 words).",
  },
  {
    icon: KeyIcon,
    title: "2. Bring Your Own API Key (or Use Free Built-In AI)",
    description:
      "Generate posts out-of-the-box with free built-in AI, or connect your own personal API key in Dashboard → Settings. Falcon automatically detects keys from OpenAI (sk-...), Google Gemini (AIza...), Groq (gsk_...), OpenRouter (sk-or-...), Anthropic Claude (sk-ant-...), Perplexity (pplx-...), and Hugging Face (hf_...).",
  },
  {
    icon: ClockIcon,
    title: "3. Dashboard & Content History",
    description:
      "Track your monthly credits, remaining quota, trial status, and payment records from a clean vertical-tab dashboard. Every generated blog post is saved to the View History tab where you can search, copy Markdown, or read full formatted articles.",
  },
  {
    icon: AdjustmentsHorizontalIcon,
    title: "4. Account & Profile Settings",
    description:
      "Manage your username, email, contact number, bio, preferred AI provider, and custom API keys securely from the Settings tab. Your API keys are masked in responses and never exposed back to the browser.",
  },
  {
    icon: CreditCardIcon,
    title: "5. Trial & Subscription Plans",
    description:
      "New accounts start with a 3-Day Free Trial (100 credits) and can switch or upgrade between Free (5 requests/month), Basic (50 requests/month), and Premium (100 requests/month) plans at any time.",
  },
  {
    icon: SunIcon,
    title: "6. Dark Mode & Light Mode",
    description:
      "Switch seamlessly between Dark Mode and Light Mode from the navigation bar, the Dashboard sidebar, or the Appearance section in Settings. Your preference is saved automatically.",
  },
];

const steps = [
  {
    step: "Step 1",
    title: "Create an Account or Log In",
    detail:
      "Sign up to activate your 3-Day Free Trial, or log in to access your workspace.",
  },
  {
    step: "Step 2",
    title: "Optional: Connect Your API Key",
    detail:
      "Open Dashboard → Settings to add your own OpenAI, Gemini, Groq, OpenRouter, or Anthropic key—or skip this step to use the default free AI.",
  },
  {
    step: "Step 3",
    title: "Generate Your Blog Post",
    detail:
      "Click Generate Content, enter your topic, list what should be included, choose a tone, and set a word limit.",
  },
  {
    step: "Step 4",
    title: "Review, Copy & Manage History",
    detail:
      "Your finished Markdown article renders immediately and is stored in Dashboard → View History for future editing or copying.",
  },
];

export default function Documentation() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 shadow-sm text-center">
          <img
            src={falconLogo}
            alt="Falcon AI Blog Generator"
            className="h-20 w-20 rounded-full object-cover mx-auto mb-4 ring-2 ring-amber-400/60 shadow-md"
          />
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 mb-3">
            Application Documentation
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Falcon AI Blog Generator
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-gray-600 dark:text-gray-300">
            Falcon AI Blog Generator is a full-stack AI writing platform that
            helps creators, marketers, and teams draft complete, structured blog
            posts tailored to their topic, key points, tone, and word limit.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/free-plan"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 shadow-sm transition"
            >
              Start 3 Day Free Trial
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/generate-content"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition"
            >
              Open Blog Generator
            </Link>
          </div>
        </div>

        {/* Core Capabilities */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            What the Application Does
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sections.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Start Workflow */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            How It Works (Quick Start)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((item) => (
              <div
                key={item.step}
                className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {item.step}
                </span>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5 mb-2">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
