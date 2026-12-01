import React from "react";
import { Link } from "react-router-dom";
import falconLogo from "../../assets/falcon-logo.png";

export default function HomeFooter() {
  return (
    <footer className="bg-gray-950 border-t border-gray-800 text-gray-300">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <img
                src={falconLogo}
                alt="Falcon AI Blog Generator"
                className="h-9 w-9 rounded-full object-cover border border-amber-400/70"
              />
              <span className="font-semibold text-sm tracking-tight">
                Falcon AI Blog Generator
              </span>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed">
              Structured AI blog writing with custom prompts, tones, and word
              limits.
            </p>
          </div>

          {/* About Us */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">About Us</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/about"
                  className="text-gray-400 hover:text-white transition"
                >
                  Company profile
                </Link>
              </li>
              <li>
                <Link
                  to="/documentation"
                  className="text-gray-400 hover:text-white transition"
                >
                  Documentation
                </Link>
              </li>
            </ul>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Product</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/features"
                  className="text-gray-400 hover:text-white transition"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  to="/plans"
                  className="text-gray-400 hover:text-white transition"
                >
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Account</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-gray-400 hover:text-white transition"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-gray-400 hover:text-white transition"
                >
                  Create account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 text-xs text-gray-500">
          &copy; {new Date().getFullYear()} Falcon AI Blog Generator. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
