import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  HomeIcon,
  ClockIcon,
  Cog6ToothIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightOnRectangleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { getUserProfileAPI, logoutAPI } from "../../apis/user/usersAPI";
import { useAuth } from "../../AuthContext/AuthContext";
import StatusMessage from "../Alert/StatusMessage";
import DashboardOverview from "./DashboardOverview";
import DashboardHistory from "./DashboardHistory";
import DashboardSettings from "./DashboardSettings";

const VALID_TABS = new Set(["overview", "history", "settings"]);

const Dashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(
    VALID_TABS.has(initialTab) ? initialTab : "overview"
  );
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  const { logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && VALID_TABS.has(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId === "overview" ? {} : { tab: tabId });
  };

  const logoutMutation = useMutation({ mutationFn: logoutAPI });

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (e) {
      // ignore errors, still logout
    } finally {
      logout();
      queryClient.clear();
      navigate("/login");
    }
  };

  const { isLoading, isError, data, error } = useQuery({
    queryFn: getUserProfileAPI,
    queryKey: ["profile"],
  });

  if (isLoading) {
    return <StatusMessage type="loading" message="Loading please wait..." />;
  }

  if (isError) {
    return (
      <StatusMessage type="error" message={error?.response?.data?.message} />
    );
  }

  const user = data?.user || {};
  const historyList = user?.history ? [...user.history].reverse() : [];

  const tabs = [
    { id: "overview", label: "Overview", icon: HomeIcon },
    { id: "history", label: "View History", icon: ClockIcon },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white flex flex-col md:flex-row transition-colors">
      {/* Flush Left-Corner Collapsible Sidebar */}
      <aside
        className={`w-full shrink-0 bg-white dark:bg-gray-900 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800 transition-all duration-200 ${
          isSidebarExpanded ? "md:w-60" : "md:w-16"
        }`}
      >
        <div className="p-3 md:h-[calc(100vh-4rem)] md:sticky md:top-0 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            {/* Collapse Toggle Row */}
            <div
              className={`flex items-center pb-2 border-b border-gray-200 dark:border-gray-800 ${
                isSidebarExpanded ? "justify-between px-1" : "justify-center"
              }`}
            >
              {isSidebarExpanded && (
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Menu
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsSidebarExpanded((prev) => !prev)}
                title={isSidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
                aria-label={
                  isSidebarExpanded ? "Collapse sidebar" : "Expand sidebar"
                }
                className="p-1.5 rounded-lg text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition shrink-0"
              >
                {isSidebarExpanded ? (
                  <ChevronLeftIcon className="h-4 w-4" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4" />
                )}
              </button>
            </div>

            {/* Vertical Tabs */}
            <nav
              className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible"
              aria-label="Dashboard vertical tabs"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    title={tab.label}
                    aria-label={tab.label}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center gap-3 rounded-lg text-sm font-medium transition shrink-0 ${
                      isSidebarExpanded
                        ? "md:w-full px-3 py-2.5"
                        : "md:w-full justify-center p-2.5"
                    } ${
                      isActive
                        ? "bg-indigo-50 dark:bg-gray-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/40"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white border border-transparent"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        isActive
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    />
                    {isSidebarExpanded && <span>{tab.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Settings + Logout side-by-side */}
          <div
            className={`pt-3 border-t border-gray-200 dark:border-gray-800 flex items-center gap-2 ${
              isSidebarExpanded ? "flex-row" : "flex-col"
            }`}
          >
            <button
              type="button"
              onClick={() => handleTabChange("settings")}
              title="Settings"
              aria-label="Settings"
              className={`flex items-center gap-2.5 rounded-lg text-sm font-medium transition ${
                isSidebarExpanded ? "flex-1 px-3 py-2" : "w-full justify-center p-2.5"
              } ${
                activeTab === "settings"
                  ? "bg-indigo-50 dark:bg-gray-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/40"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white border border-transparent"
              }`}
            >
              <Cog6ToothIcon
                className={`h-5 w-5 shrink-0 ${
                  activeTab === "settings"
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              />
              {isSidebarExpanded && <span>Settings</span>}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className={`flex items-center justify-center rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 border border-gray-200 dark:border-gray-800 transition shrink-0 ${
                isSidebarExpanded ? "p-2" : "w-full p-2.5"
              }`}
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5 shrink-0" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-5 sm:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="bg-white dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl px-6 py-4 shadow-sm flex items-center justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              {activeTab === "overview" && "Overview"}
              {activeTab === "history" && "View History"}
              {activeTab === "settings" && "Settings"}
            </h1>

            {activeTab === "overview" && (
              <Link
                to="/generate-content"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-400 transition shadow-sm"
              >
                <PlusIcon className="h-4 w-4" />
                Generate Content
              </Link>
            )}
          </div>

          {activeTab === "overview" && (
            <DashboardOverview
              user={user}
              historyList={historyList}
              onSwitchTab={handleTabChange}
            />
          )}

          {activeTab === "history" && (
            <DashboardHistory historyList={historyList} user={user} />
          )}

          {activeTab === "settings" && <DashboardSettings user={user} />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
