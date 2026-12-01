import HomeFeatures from "./HomeFeatures";
import HomeReviews from "./HomeReviews";
import FreeTrial from "./FreeTrial";
import HomeFooter from "./HomeFooter";
import ai from "../../assets/ai.png";
import falconLogo from "../../assets/falcon-logo.png";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      <div className="bg-gray-900">
        <div className="relative isolate overflow-hidden pt-14">
          <img
            src={ai}
            alt="Falcon AI Blog Generator background"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-black bg-opacity-85"></div>
          <div
            className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
          <div className="mx-auto max-w-3xl py-28 sm:py-40 lg:py-48 px-4">
            <div className="text-center animate-fade-in-up">
              <img
                src={falconLogo}
                alt="Falcon AI Blog Generator Logo"
                className="h-24 w-24 rounded-full object-cover mx-auto mb-6 ring-2 ring-amber-400/70 shadow-lg animate-float-slow"
              />
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
                Falcon AI Blog Generator
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-300 animate-fade-in-up-delayed">
                Falcon AI Blog Generator uses AI to craft structured, engaging
                blog posts for your website, publication, or social media with
                custom prompts, tones, and word limits.
              </p>

              <div className="mt-10 flex items-center justify-center gap-x-6">
                <Link
                  to="/free-plan"
                  className="rounded-md bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-400 hover:scale-105 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  Start 3 Day Free Trial
                </Link>
                <Link
                  to="/documentation"
                  className="text-sm font-semibold leading-6 text-white hover:text-indigo-300 transition"
                >
                  Learn more <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
          <div
            className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Homepage features */}
      <HomeFeatures />

      {/* Sliding creator reviews */}
      <HomeReviews />

      {/* Homepage CTA */}
      <FreeTrial />

      {/* Bottom Footer */}
      <HomeFooter />
    </>
  );
}
