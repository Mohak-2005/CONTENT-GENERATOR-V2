import React from "react";
import { StarIcon } from "@heroicons/react/20/solid";

const reviews = [
  {
    name: "Aarav Mehta",
    role: "Tech Blogger",
    quote:
      "Falcon AI Blog Generator cut my first-draft time in half. Setting a word limit and exact points to cover keeps every article focused.",
  },
  {
    name: "Elena Rostova",
    role: "Content Strategist",
    quote:
      "Being able to plug in my own Gemini or OpenAI key right in Settings is a game changer. Clean markdown output every single time.",
  },
  {
    name: "Marcus Chen",
    role: "SaaS Founder",
    quote:
      "The Regenerate with changes feature lets me tweak tone and add examples in seconds instead of starting from scratch.",
  },
  {
    name: "Priya Nair",
    role: "Freelance Writer",
    quote:
      "Saving posts with custom names and revisiting them in View History makes managing multiple client blogs effortless.",
  },
  {
    name: "David Kowalski",
    role: "Growth Marketer",
    quote:
      "Super intuitive workflow—topic, inclusions, tone, word count, edit, done. Our weekly publishing consistency skyrocketed.",
  },
];

export default function HomeReviews() {
  const doubledReviews = [...reviews, ...reviews];

  return (
    <section className="bg-gray-900 py-20 border-t border-gray-800 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-8 mb-12 text-center">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-3">
          Creator Reviews
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Loved by Writers, Marketers &amp; Founders
        </h2>
        <p className="mt-3 text-base text-gray-400 max-w-2xl mx-auto">
          See how teams and solo creators use Falcon AI Blog Generator to draft,
          refine, and publish structured blog content faster.
        </p>
      </div>

      {/* Sliding Reviews Marquee */}
      <div className="marquee-wrapper relative w-full overflow-hidden">
        <div className="marquee-track gap-6 px-3">
          {doubledReviews.map((review, index) => (
            <div
              key={`${review.name}-${index}`}
              className="w-80 sm:w-96 shrink-0 rounded-2xl bg-gray-800/80 border border-gray-700 p-6 shadow-lg flex flex-col justify-between hover:border-indigo-500/60 transition-colors"
            >
              <div>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon key={i} className="h-4 w-4 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-gray-300">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-gray-700/80 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-indigo-500/25 border border-indigo-500/40 text-indigo-300 font-semibold text-xs flex items-center justify-center">
                  {review.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {review.name}
                  </p>
                  <p className="text-xs text-gray-400">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
