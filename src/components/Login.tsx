import React, { useState } from "react";
import { Mail, Sparkles, CheckCircle, ArrowRight } from "lucide-react";
import { User } from "../types";
import { auth } from "../firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  // Use user's email address from metadata for personalized session defaults
  const [email, setEmail] = useState("test@gmail.com");
  const [name, setName] = useState("syed seerajuthin s");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError("");
    const provider = new GoogleAuthProvider();
    // Configure default scopes and parameters if needed
    provider.setCustomParameters({
      prompt: 'select_account'
    });

    try {
      const result = await signInWithPopup(auth, provider);
      const credentialUser = result.user;
      
      onLoginSuccess({
        id: credentialUser.uid,
        name: credentialUser.displayName || name,
        email: credentialUser.email || email,
        avatarUrl: credentialUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(credentialUser.displayName || name)}`,
        role: "Executive Manager",
        isFirebase: true,
      });
    } catch (err: any) {
      console.error("Google login failed:", err);
      // Give a highly descriptive error in case popups are blocked in the preview frame (fallback)
      if (err.code === "auth/popup-blocked") {
        setError("Sign-In popup was blocked by the browser. Please click again or allow popups. Alternatively, you can use the secure Demo Access below.");
      } else {
        setError(`Secure Auth Error: ${err.message || String(err)}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) {
      setError("Please fill out your name and email.");
      return;
    }
    setIsLoading(true);
    setError("");

    setTimeout(() => {
      onLoginSuccess({
        id: "demo-user-123",
        name: name,
        email: email,
        avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
        role: "Senior Marketing Lead",
        isFirebase: false,
      });
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-850 dark:text-slate-100 p-4 font-sans relative" id="login-screen-outer">
      {/* Structural Minimalist Grid Accents */}
      <div className="absolute inset-x-0 top-0 h-1 bg-blue-600 z-50 animate-pulse" />
      <div className="absolute top-12 left-12 w-24 h-24 border-t border-l border-slate-300 dark:border-slate-800 pointer-events-none hidden sm:block" />
      <div className="absolute bottom-12 right-12 w-24 h-24 border-b border-r border-slate-300 dark:border-slate-800 pointer-events-none hidden sm:block" />

      <div
        className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm p-8 shadow-md relative z-10"
        id="login-card-container"
      >
        <div className="flex items-center space-x-3.5 mb-6 border-b border-slate-200 dark:border-slate-800 pb-5 justify-center sm:justify-start">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-blue-600/20 dark:bg-blue-500/15 rounded-md blur-md" />
            <div className="relative w-10 h-10 bg-linear-to-br from-blue-600 to-indigo-750 dark:from-blue-600 dark:to-indigo-850 rounded-lg flex items-center justify-center border border-blue-400/25 dark:border-blue-500/35 shadow-md">
              <Sparkles className="h-5.5 w-5.5 text-white animate-pulse" />
            </div>
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-900 dark:text-slate-100 font-extrabold tracking-tight text-lg block leading-none font-display">
                Grammar<span className="text-blue-600 dark:text-blue-450">Flow</span>
              </span>
              <div className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-[10px] px-1.5 py-0.5 rounded-sm font-bold border border-blue-100 dark:border-blue-900/30 leading-none">
                Suite
              </div>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono font-bold block mt-1 leading-none">
              Secure Proofing Portal
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-400 rounded-sm text-left leading-relaxed font-sans">
            {error}
          </div>
        )}

        {/* PRIMARY ACTION: Secure Google Sign In */}
        <div className="space-y-4 mb-6">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full bg-slate-900 hover:bg-black dark:bg-slate-900 dark:hover:bg-slate-800 text-white font-bold py-3 rounded-sm text-xs tracking-tight transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 shadow-sm border border-slate-800 dark:border-slate-800"
            id="google-signin-btn"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.71 0 3.27.61 4.5 1.615l2.437-2.437C17.312 1.696 14.933 1 12.24 1 6.58 1 2 5.58 2 11.24s4.58 10.24 10.24 10.24c5.795 0 10.254-4.074 10.254-10.24 0-.693-.074-1.215-.224-1.715H12.24z"/>
            </svg>
            SIGN IN WITH GOOGLE (SECURE)
          </button>
        </div>

        <div className="relative flex py-3 items-center">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-500 font-bold font-mono text-[9px] uppercase tracking-widest">
            or use local sandbox
          </span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
        </div>

        {/* SECONDARY ACTION: Local Sandbox Demo Access */}
        <form onSubmit={handleDemoSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-600 transition-colors font-sans focus:bg-white dark:focus:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="siraju786nizam@gmail.com"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-600 transition-colors font-mono focus:bg-white dark:focus:bg-slate-950"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-2.5 rounded-sm text-xs tracking-tight transition-colors border border-slate-250 dark:border-slate-800 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              LAUNCH OFFLINE DEMO
              <ArrowRight className="h-4 w-4 text-slate-405" />
            </button>
          </div>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-center text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-550">
          Geometric Balance Audit System
        </div>
      </div>
    </div>
  );
}
