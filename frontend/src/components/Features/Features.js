import {
  DocumentTextIcon,
  KeyIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";

const features = [
  {
    name: "Structured Blog Generation",
    description:
      "Turn any topic into a complete Markdown blog post with a clear introduction, main sections, and conclusion tailored to your tone and word limit.",
    icon: DocumentTextIcon,
  },
  {
    name: "Flexible AI Key Support",
    description:
      "Generate posts out of the box or connect your own OpenAI, Google Gemini, Groq, OpenRouter, or Anthropic API key in Settings.",
    icon: KeyIcon,
  },
  {
    name: "Edit, Regenerate & Save",
    description:
      "Refine generated articles manually, request targeted AI revisions, save posts under custom names, and manage everything from View History.",
    icon: PencilSquareIcon,
  },
];

export default function AppFeatures() {
  return (
    <div className="bg-gray-900 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-indigo-400">
            Core Capabilities
          </h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Everything you need to write and publish blogs
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-12 lg:max-w-none lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.name}
                className="flex flex-col rounded-xl bg-gray-800/60 border border-gray-700 p-6"
              >
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-white">
                  <feature.icon
                    className="h-5 w-5 flex-none text-gray-300"
                    aria-hidden="true"
                  />
                  {feature.name}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-sm leading-6 text-gray-300">
                  <p className="flex-auto">{feature.description}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
