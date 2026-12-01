import { SunIcon, MoonIcon } from "@heroicons/react/24/outline";
import falconLogo from "../../assets/falcon-logo.png";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getUserProfileAPI } from "../../apis/user/usersAPI";
import { useTheme } from "../../ThemeContext/ThemeContext";

export default function PrivateNavbar() {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const { data } = useQuery({
    queryFn: getUserProfileAPI,
    queryKey: ["profile"],
  });

  const user = data?.user || {};
  const initials = (user?.username || "U").slice(0, 2).toUpperCase();

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          {/* Logo -> navigates to /dashboard */}
          <div className="flex items-center">
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 text-gray-900 dark:text-white transition-colors"
            >
              <img
                src={falconLogo}
                alt="Falcon AI Blog Generator"
                className="h-9 w-9 rounded-full object-cover border border-amber-400/70"
              />
              <span className="font-semibold text-sm sm:text-base tracking-tight">
                Falcon AI Blog Generator
              </span>
            </Link>
          </div>

          {/* Right side: Dark/Light toggle + User Photo (opens Settings) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label={
                isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
              }
              className="inline-flex items-center justify-center rounded-lg p-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition"
            >
              {isDark ? (
                <SunIcon className="h-5 w-5 text-amber-400" />
              ) : (
                <MoonIcon className="h-5 w-5 text-indigo-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard?tab=settings")}
              title="Open Account Settings"
              aria-label="Open Account Settings"
              className="rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition hover:opacity-90"
            >
              {user?.profilePhoto ? (
                <img
                  src={user.profilePhoto}
                  alt={user?.username || "Profile"}
                  className="h-9 w-9 rounded-full object-cover border border-gray-300 dark:border-gray-700"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center border border-indigo-400">
                  {initials}
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
