import React from "react";
import {
  AdjustmentsHorizontalIcon,
  KeyIcon,
  PencilSquareIcon,
  BookmarkSquareIcon,
} from "@heroicons/react/24/outline";
import ai1 from "../../assets/robot-with-wrench.png";
import blink from "../../assets/blink-sm.png";

const capabilities = [
  {
    title: "Custom Word Limits",
    description:
      "Control article depth by specifying your preferred word count and exact points to include.",
    icon: AdjustmentsHorizontalIcon,
  },
  {
    title: "Multi-Provider API Keys",
    description:
      "Connect your own OpenAI, Gemini, Groq, OpenRouter, or Anthropic key in Settings.",
    icon: KeyIcon,
  },
  {
    title: "Edit & Regenerate",
    description:
      "Modify Markdown drafts manually or ask the AI to regenerate with targeted revisions.",
    icon: PencilSquareIcon,
  },
  {
    title: "Saved Blog History",
    description:
      "Save generated posts under custom names and reopen, search, or copy them anytime.",
    icon: BookmarkSquareIcon,
  },
];

export default function HomeFeatures() {
  return (
    <>
      {/* Structured 4-Card Capabilities Section (moved cleanly out of Hero) */}
      <section className="bg-gray-900 py-16 border-t border-gray-800">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl bg-gray-800/70 border border-gray-700 p-6 hover:border-indigo-500/60 transition-colors"
                >
                  <Icon className="h-6 w-6 text-gray-300 mb-4" />
                  <h3 className="text-base font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative py-12 md:py-24 lg:py-28 bg-gray-900 bg-body overflow-hidden">
        <img
          className="hidden sm:block absolute top-0 right-1/2 -mr-64 xl:mr-24 mt-12 h-20 animate-spinStar"
          src={blink}
          alt="Blink"
        />
        <img
          className="hidden sm:block absolute bottom-0 right-0 mb-64 mr-8 h-20 animate-spinStar"
          src={blink}
          alt="Blink"
        />
        <div className="relative container mx-auto px-4">
          <div className="flex flex-wrap items-center -mx-4">
            <div className="w-full lg:w-2/5 xl:w-1/2 px-4 mb-8 lg:mb-0">
              <img
                className="block w-full max-w-md xl:max-w-lg"
                src={ai1}
                alt="Features bg"
              />
            </div>
            <div className="w-full lg:w-3/5 xl:w-1/2 px-4">
              <div className="relative overflow-hidden">
                <div className="slider">
                  <div className="slider-container">
                    <div className="slide flex mb-14 items-start">
                      <div className="flex-shrink-0 flex mr-8 items-center justify-center w-14 h-14 rounded-full bg-indigo-700" />
                      <div className="max-w-lg">
                        <h4 className="text-2xl sm:text-3xl font-medium text-white mb-4">
                          AI-Powered Content Creation
                        </h4>
                        <p className="text-lg text-gray-400">
                          Falcon AI revolutionizes the way you create content.
                          Our intelligent algorithms generate high-quality,
                          engaging material, saving you time and enhancing your
                          creative output.
                        </p>
                      </div>
                    </div>
                    <div className="slide flex mb-14 items-start">
                      <div className="flex-shrink-0 flex mr-8 items-center justify-center w-14 h-14 rounded-full bg-yellow-700" />
                      <div className="max-w-lg">
                        <h4 className="text-2xl sm:text-3xl font-medium text-white mb-4">
                          Customizable for Your Needs
                        </h4>
                        <p className="text-lg text-gray-400">
                          Whether it&rsquo;s blog posts, marketing copy, or
                          creative stories, Falcon AI tailors content to your
                          specific needs, ensuring each piece is perfectly
                          suited for its purpose.
                        </p>
                      </div>
                    </div>
                    <div className="slide flex items-start">
                      <div className="flex-shrink-0 flex mr-8 items-center justify-center w-14 h-14 rounded-full bg-green-700" />
                      <div className="max-w-lg">
                        <h4 className="text-2xl sm:text-3xl font-medium text-white mb-4">
                          Streamline Your Workflow
                        </h4>
                        <p className="text-lg text-gray-400">
                          Integrating seamlessly into your workflow, Falcon AI
                          makes drafting, revising, and organizing blog posts
                          faster than ever before.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
