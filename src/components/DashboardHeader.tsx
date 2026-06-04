import { User } from "../types";
import { Sparkles, LogOut, CheckCircle, AlertTriangle, ListTodo, FileText, Sun, Moon } from "lucide-react";

interface DashboardHeaderProps {
  user: User;
  activeTab: "checker" | "board";
  setActiveTab: (tab: "checker" | "board") => void;
  onLogout: () => void;
  keyConfigured: boolean;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export default function DashboardHeader({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  keyConfigured,
  theme,
  onToggleTheme,
}: DashboardHeaderProps) {
  return (
    <header className="h-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 md:px-8 relative z-35 font-sans shadow-sm">
      {/* Brand & Logo Grid */}
      <div className="flex items-center space-x-2.5">
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 bg-blue-600/20 dark:bg-blue-500/15 rounded-md blur-md" />
          <div className="relative w-9 h-9 bg-linear-to-br from-blue-600 to-indigo-750 dark:from-blue-600 dark:to-indigo-850 rounded-lg flex items-center justify-center border border-blue-400/25 dark:border-blue-500/35 shadow-md">
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
          </div>
        </div>
        <div className="text-left hidden sm:block">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-900 dark:text-slate-100 font-extrabold tracking-tight text-sm block leading-none font-display">
              Grammar<span className="text-blue-600 dark:text-blue-450">Flow</span>
            </span>
            <div className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-[9px] px-1 rounded-sm font-bold border border-blue-100 dark:border-blue-900/30">
              PRO
            </div>
          </div>
          <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono font-bold block mt-1 leading-none">
            Executive Audit
          </span>
        </div>
      </div>

      {/* Navigation Rectangle Tabs */}
      <div className="flex h-full items-stretch">
        <button
          onClick={() => setActiveTab("checker")}
          className={`flex items-center gap-2 px-6 h-full font-bold text-xs uppercase tracking-wider border-b-2 cursor-pointer transition-all ${
            activeTab === "checker"
              ? "border-blue-600 text-blue-600 bg-slate-50/50 dark:bg-slate-900/40"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50/20"
          }`}
          id="tab-checker-btn"
        >
          <FileText className="h-4 w-4" />
          Email Proofreader
        </button>
        <button
          onClick={() => setActiveTab("board")}
          className={`flex items-center gap-2 px-6 h-full font-bold text-xs uppercase tracking-wider border-b-2 cursor-pointer transition-all ${
            activeTab === "board"
              ? "border-blue-600 text-blue-600 bg-slate-50/50 dark:bg-slate-900/40"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50/20"
          }`}
          id="tab-board-btn"
        >
          <ListTodo className="h-4 w-4" />
          TaskBoard
        </button>
      </div>

      {/* User Actions & API Diagnostics */}
      <div className="flex items-center space-x-3 md:space-x-4">
        {/* Theme Toggle Switch */}
        <button
          onClick={onToggleTheme}
          id="theme-toggle-btn"
          className="p-1.5 rounded-sm bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-550 transition-colors cursor-pointer flex items-center justify-center relative group"
          title={theme === "light" ? "Activate Dark Mode" : "Activate Light Mode"}
        >
          {theme === "light" ? (
            <Moon className="h-4 w-4 text-slate-600" />
          ) : (
            <Sun className="h-4 w-4 text-amber-500" />
          )}
        </button>

        {/* Status indicator pill */}
        <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 text-[10px] font-bold font-mono uppercase bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 h-7 rounded-sm">
          {keyConfigured ? (
            <>
              <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
              <span>API ONLINE</span>
            </>
          ) : (
            <>
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span className="text-amber-600">KEY OFFLINE</span>
            </>
          )}
        </div>

        {/* User Card */}
        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200 dark:border-slate-800 h-8">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-8 h-8 rounded-sm bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
            referrerPolicy="no-referrer"
          />
          <div className="hidden md:block text-left">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 font-sans leading-none">{user.name}</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-mono tracking-wider font-semibold mt-0.5">
              PRO Account
            </div>
          </div>
          
          <button
            onClick={onLogout}
            className="p-1 px-1.5 text-slate-400 dark:text-slate-500 hover:text-red-650 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-sm transition-colors border border-transparent hover:border-slate-150 dark:hover:border-slate-800 cursor-pointer"
            title="Log out of suite"
            id="header-logout-btn"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
