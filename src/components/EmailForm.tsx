import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Copy, 
  Check, 
  RefreshCw, 
  BookOpen, 
  ChevronRight, 
  CheckCircle, 
  Plus, 
  HelpCircle,
  FileText,
  Volume2,
  Play,
  Pause,
  Square
} from "lucide-react";
import { SAMPLE_EMAILS } from "../data";
import { ProofreadResult, EmailTask, TaskStatus, TaskPriority } from "../types";

interface EmailFormProps {
  onSaveToBoard: (task: Omit<EmailTask, "id" | "lastModified">) => void;
  initialTaskToEdit?: EmailTask | null;
  onClearEditTask?: () => void;
}

export default function EmailForm({ 
  onSaveToBoard, 
  initialTaskToEdit, 
  onClearEditTask 
}: EmailFormProps) {
  // Primary email state variables
  const [recipient, setRecipient] = useState("");
  const [title, setTitle] = useState("New Email Draft");
  const [emailText, setEmailText] = useState("");
  const [targetTone, setTargetTone] = useState("professional");
  const [customInstructions, setCustomInstructions] = useState("");
  
  // API and analysis states
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<ProofreadResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  
  // UI active subviews
  const [activeTab, setActiveTab] = useState<"side-by-side" | "corrections">("side-by-side");
  const [selectedCorrectionIndex, setSelectedCorrectionIndex] = useState<number | null>(null);

  // TTS State variables
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);
  const [isPausedSpeech, setIsPausedSpeech] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        if (availableVoices.length > 0 && !selectedVoiceName) {
          const englishVoice = availableVoices.find(v => v.lang.startsWith("en"));
          setSelectedVoiceName(englishVoice ? englishVoice.name : availableVoices[0].name);
        }
      };
      
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, [selectedVoiceName]);

  const handleSpeak = () => {
    if (!result?.correctedText) return;

    if (isPausedSpeech) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.resume();
        setIsPausedSpeech(false);
        setIsPlayingSpeech(true);
      }
      return;
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(result.correctedText);
      if (selectedVoiceName) {
        const voice = voices.find(v => v.name === selectedVoiceName);
        if (voice) utterance.voice = voice;
      }

      utterance.onend = () => {
        setIsPlayingSpeech(false);
        setIsPausedSpeech(false);
      };

      utterance.onerror = () => {
        setIsPlayingSpeech(false);
        setIsPausedSpeech(false);
      };

      window.speechSynthesis.speak(utterance);
      setIsPlayingSpeech(true);
      setIsPausedSpeech(false);
    }
  };

  const handlePause = () => {
    if (isPlayingSpeech) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.pause();
        setIsPausedSpeech(true);
        setIsPlayingSpeech(false);
      }
    }
  };

  const handleStop = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingSpeech(false);
      setIsPausedSpeech(false);
    }
  };

  // Clean up synthesis on component unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // If initialTaskToEdit changes, load it to the editor immediately!
  useEffect(() => {
    if (initialTaskToEdit) {
      setRecipient(initialTaskToEdit.recipient);
      setTitle(initialTaskToEdit.title);
      setEmailText(initialTaskToEdit.originalText);
      setTargetTone(initialTaskToEdit.targetTone || "professional");
      setCustomInstructions("");
      setResult(null);
      setError("");
      
      // If it has corrected text inside, lets build a quick presentation
      if (initialTaskToEdit.correctedText) {
        setResult({
          correctedText: initialTaskToEdit.correctedText,
          corrections: [],
          toneAnalysis: {
            professional: 85,
            friendly: 75,
            clarity: 90,
            persuasiveness: 80
          },
          overallSuggestions: "Loaded active revision from TaskBoard. Edit the original text below to re-submit."
        });
      }
    }
  }, [initialTaskToEdit]);

  // Load a sample poorly-written email instantly
  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_EMAILS.find(s => s.id === sampleId);
    if (sample) {
      setRecipient(sample.recipient);
      setTitle(sample.title);
      setEmailText(sample.originalText);
      setTargetTone(sample.targetTone);
      setCustomInstructions("");
      setError("");
      setResult(null);
      if (onClearEditTask) onClearEditTask();
    }
  };

  // Submit draft to our local backend proxy API
  const handleCheckEmail = async () => {
    if (!emailText || emailText.trim() === "") {
      setError("Please write some email text or select a template to check.");
      return;
    }

    setIsChecking(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/check-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailText,
          targetTone,
          customInstructions,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server returned error status ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to reach the email grammar check service.");
    } finally {
      setIsChecking(false);
    }
  };

  // Copy polished text to copyboard clipboard
  const handleCopy = () => {
    if (result?.correctedText) {
      navigator.clipboard.writeText(result.correctedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Save/Export current result to the Task Board
  const handleExportToBoard = (status: TaskStatus) => {
    onSaveToBoard({
      title: title || "Polished Email Draft",
      recipient: recipient || "recipient@company.com",
      originalText: emailText,
      status: status,
      priority: "Medium",
      targetTone: targetTone,
      correctedText: result?.correctedText || emailText,
      correctionsCount: result?.corrections?.length || 0
    });
  };

  // Clear workspace
  const handleClear = () => {
    setRecipient("");
    setTitle("New Email Draft");
    setEmailText("");
    setTargetTone("professional");
    setCustomInstructions("");
    setResult(null);
    setError("");
    if (onClearEditTask) onClearEditTask();
  };

  return (
    <div className="space-y-6 text-slate-800 dark:text-slate-100" id="checker-workspace">
      {/* Sample Quick select row */}
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="text-[10px] font-extrabold tracking-widest uppercase text-slate-500 dark:text-slate-400 font-mono flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Flawed Starter Templates
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Choose a draft to read, analyze, and diagnose grammar defects
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_EMAILS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleLoadSample(sample.id)}
              className="text-left bg-slate-50 dark:bg-slate-900/60 p-4 rounded-sm border border-slate-200 dark:border-slate-800 hover:border-blue-600 dark:hover:border-blue-500 transition-all cursor-pointer group hover:bg-slate-50/40 dark:hover:bg-slate-900/40"
            >
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {sample.title}
                </span>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-sm bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-450 font-bold uppercase">
                  {sample.targetTone}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {sample.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT WORKSPACE: Input draft panel */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm p-6 shadow-sm space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide">
              <FileText className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
              Email Draft Workspace
            </h3>
            {initialTaskToEdit && (
              <span className="text-[10px] bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-sm border border-blue-200 dark:border-blue-900/50 font-bold font-mono">
                EDITING ACTION ACTIVE
              </span>
            )}
          </div>

          <div className="space-y-4">
            {/* Title / Task Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                  Analysis Title Reference
                </label>
                <input
                  type="text"
                  placeholder="e.g. Q3 Strategy Pitch"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-blue-600 dark:focus:border-blue-500 rounded-sm py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all font-sans"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                  Recipient Identity
                </label>
                <input
                  type="text"
                  placeholder="boss@company.com"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-blue-600 dark:focus:border-blue-500 rounded-sm py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all font-mono"
                />
              </div>
            </div>

            {/* Main Draft Area */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono flex justify-between">
                <span>Raw Email Body Block</span>
                <span className="text-slate-400 dark:text-slate-550 font-normal">{emailText.length} characters</span>
              </label>
              <textarea
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
                rows={12}
                placeholder="Write or paste your email text here. Choose one of our starter templates above to review misspelled words and poor grammar instantly!"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-blue-600 dark:focus:border-blue-500 rounded-sm p-4 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all resize-y font-mono leading-relaxed"
              />
            </div>

            {/* Target Tone Selection Grid */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 font-mono">
                Target Alignment Tone
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { id: "professional", label: "Executive Pro", desc: "For executives & formal partners" },
                  { id: "friendly", label: "Friendly / Warm", desc: "For colleagues or casual check-ins" },
                  { id: "confident", label: "Strong & Confident", desc: "Assertive requests or directives" },
                  { id: "persuasive", label: "Persuasive Pitch", desc: "Client sign-offs & proposals" },
                  { id: "apologetic", label: "Apologetic", desc: "For late delivery or errors" },
                  { id: "short", label: "Bullet Direct", desc: "Precise short points" },
                ].map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setTargetTone(tone.id)}
                    className={`text-left p-2.5 rounded-sm border text-xs cursor-pointer transition-all ${
                      targetTone === tone.id
                        ? "bg-blue-50 dark:bg-blue-950/20 border-blue-600 dark:border-blue-500 shadow-none text-slate-800 dark:text-slate-100"
                        : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className={`block font-bold ${targetTone === tone.id ? "text-blue-600 dark:text-blue-400" : "text-slate-850 dark:text-slate-200"}`}>
                      {tone.label}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-450 leading-snug line-clamp-1 mt-0.5">
                      {tone.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom AI Directions */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 font-mono">
                Optional Tuning Directives
              </label>
              <input
                type="text"
                placeholder="e.g., 'Ensure clear bullet lists', 'Add a short polite thank-you signature'..."
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-950 focus:border-blue-600 dark:focus:border-blue-500 rounded-sm py-2 px-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 mt-4">
            <button
              onClick={handleClear}
              type="button"
              className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-350 hover:text-slate-800 dark:hover:text-white bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-sm border border-slate-200 dark:border-slate-800 transition-all cursor-pointer uppercase tracking-tight"
            >
              Reset Space
            </button>
            <button
              onClick={handleCheckEmail}
              disabled={isChecking}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-55 text-white font-bold py-2 rounded-sm text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer uppercase tracking-tight"
            >
              {isChecking ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-white" />
                  Analyzing Grammar & Structure...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-white" />
                  Audit & Re-align Syntax
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT WORKSPACE: Grammar Results and diagnostics */}
        <div className="lg:col-span-6 space-y-6">
          {!result && !isChecking && !error ? (
            <div
              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm p-12 text-center h-full flex flex-col items-center justify-center min-h-[500px]"
              id="inspector-placeholder"
            >
              <div className="h-16 w-16 bg-slate-100 dark:bg-slate-900 flex items-center justify-center mb-4 border border-slate-200 dark:border-slate-800 rounded-sm">
                <FileText className="h-6 w-6 text-slate-400 dark:text-slate-500" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white text-sm uppercase tracking-wider font-mono">Analysis Desk Idle</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm leading-relaxed mt-2">
                Draft your text on the left hand menu or choose a starter template to trigger the Google Gemini model. It checks Spelling, Punctuation, Passive/Active construction, and Professional alignment.
              </p>
            </div>
          ) : isChecking ? (
            <div
              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm p-12 text-center flex flex-col items-center justify-center min-h-[500px] space-y-4"
              id="inspector-loading"
            >
              <div className="relative">
                <div className="h-12 w-12 rounded-sm border-4 border-slate-100 dark:border-slate-900 border-t-blue-600 dark:border-t-blue-500 animate-spin flex items-center justify-center bg-slate-50 dark:bg-slate-900/40" />
              </div>
              <h3 className="font-bold text-blue-600 dark:text-blue-400 text-xs uppercase tracking-widest font-mono">Verbalist Engine Processing</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed font-sans">
                Correcting orthography, restructuring passive voice, evaluating metrics, and verifying formatting rules...
              </span>
            </div>
          ) : error ? (
            <div
              className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-sm p-8 text-center space-y-4"
              id="inspector-error"
            >
              <div className="h-12 w-12 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto border border-red-200 dark:border-red-900/50 rounded-sm">
                <HelpCircle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-red-800 dark:text-red-400 uppercase text-xs tracking-wider">Audit Process Terminated</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">{error}</p>
              </div>
              <button
                onClick={handleCheckEmail}
                className="px-6 py-2 bg-red-600 text-white rounded-sm text-xs hover:bg-red-700 transition-colors cursor-pointer font-bold uppercase tracking-wider"
              >
                Retry Audit
              </button>
            </div>
          ) : (
            <div
              className="space-y-6"
              id="inspector-results"
            >
              {/* Result Section Header */}
              <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono py-1 px-2.5 rounded-sm bg-blue-600 text-white font-extrabold tracking-widest uppercase">
                      AUDIT ANALYSIS OUTPUT
                    </span>
                  </div>

                  <div className="flex items-center p-0.5 bg-slate-50 dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800">
                    <button
                      onClick={() => setActiveTab("side-by-side")}
                      className={`px-3 py-1 text-xs rounded-sm font-semibold transition-all cursor-pointer uppercase tracking-tight text-[11px] ${
                        activeTab === "side-by-side"
                          ? "bg-slate-900 dark:bg-slate-800 text-white shadow-sm"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      Refined Text
                    </button>
                    <button
                      onClick={() => setActiveTab("corrections")}
                      className={`px-3 py-1 text-xs rounded-sm font-semibold transition-all relative cursor-pointer uppercase tracking-tight text-[11px] ${
                        activeTab === "corrections"
                          ? "bg-slate-950 dark:bg-slate-800 text-white shadow-sm"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      Corrections Log
                      {result.corrections.length > 0 && (
                        <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-blue-600 text-white text-[9px] font-black rounded-sm flex items-center justify-center">
                          {result.corrections.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Tab views */}
                {activeTab === "side-by-side" ? (
                  <div className="space-y-4 text-left">
                    {/* Copy output controls */}
                    <div className="space-y-2 bg-slate-50 dark:bg-slate-900 rounded-sm p-5 border border-slate-200 dark:border-slate-850 relative">
                      <div className="absolute top-4 right-4 z-10">
                        <button
                          onClick={handleCopy}
                          className="bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 p-2 py-1 flex items-center gap-1.5 text-xs font-bold rounded-sm transition-colors cursor-pointer shadow-sm uppercase tracking-tight"
                          title="Copy finished email blocks"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-green-600" />
                              <span className="text-green-600 text-[10px]">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-blue-600" />
                              <span className="text-[10px]">Copy Clear Draft</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono select-none font-bold tracking-wider uppercase mb-3 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                        REFINED EMAIL COPY
                      </div>

                      <p className="whitespace-pre-line text-xs text-slate-800 dark:text-slate-100 leading-relaxed font-sans pr-24">
                        {result.correctedText}
                      </p>
                    </div>

                    {/* TTS Voice Companion Card */}
                    <div className="bg-slate-50 dark:bg-slate-900 rounded-sm p-4 border border-slate-200 dark:border-slate-800 text-left space-y-3">
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold tracking-wider uppercase border-b border-slate-200 dark:border-slate-800 pb-1.5 justify-between">
                        <span className="flex items-center gap-1.5">
                          <Volume2 className={`h-3.5 w-3.5 text-blue-600 ${isPlayingSpeech ? "animate-pulse" : ""}`} />
                          VOICE COMPANION READER
                        </span>
                        <span>TEXT-TO-SPEECH</span>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 flex-grow">
                          <span className="text-slate-500 dark:text-slate-400 shrink-0 font-bold">Voice:</span>
                          <select
                            value={selectedVoiceName}
                            onChange={(e) => setSelectedVoiceName(e.target.value)}
                            className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-sm px-2 py-1 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 w-full max-w-[240px] truncate"
                          >
                            {voices.map((voice) => (
                              <option key={voice.name} value={voice.name}>
                                {voice.name} ({voice.lang})
                              </option>
                            ))}
                            {voices.length === 0 && (
                              <option value="">Default System Voice</option>
                            )}
                          </select>
                        </div>
                        
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isPlayingSpeech ? (
                            <button
                              onClick={handlePause}
                              className="px-3 py-1.5 bg-slate-900 dark:bg-slate-800 border border-slate-800 text-white font-bold rounded-sm hover:bg-black flex items-center gap-1.5 cursor-pointer uppercase text-[10.5px]"
                            >
                              <Pause className="h-3 w-3" />
                              Pause
                            </button>
                          ) : (
                            <button
                              onClick={handleSpeak}
                              className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded-sm hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer uppercase text-[10.5px]"
                            >
                              <Play className="h-3 w-3 fill-current" />
                              {isPausedSpeech ? "Resume" : "Listen Aloud"}
                            </button>
                          )}
                          
                          {(isPlayingSpeech || isPausedSpeech) && (
                            <button
                              onClick={handleStop}
                              className="px-3 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-705 dark:text-slate-350 font-bold rounded-sm hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer uppercase text-[10.5px]"
                            >
                              <Square className="h-2.5 w-2.5 fill-current text-slate-600" />
                              Stop
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Suggestions explanation box */}
                    <div className="p-4 bg-blue-50/40 dark:bg-blue-950/10 rounded-sm border border-blue-200 dark:border-blue-900/30 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-3">
                      <div className="w-5 h-5 bg-blue-600 rounded-sm flex items-center justify-center text-white shrink-0 font-bold text-[10px]">!</div>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white font-sans">Executive Re-alignments: </span>
                        {result.overallSuggestions}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-left">
                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-2">
                      Detected Flaws and Improvements ({result.corrections.length})
                    </div>
                    {result.corrections.length === 0 ? (
                      <div className="text-center py-8 bg-slate-50 dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 space-y-1">
                        <CheckCircle className="h-6 w-6 text-green-600 mx-auto" />
                        <p className="text-xs font-bold text-slate-800 dark:text-white">Excellent Prose Structure!</p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500">Zero grammatical formatting errors or typing mistakes detected.</p>
                      </div>
                    ) : (
                      <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {result.corrections.map((corr, idx) => {
                          const isSelected = selectedCorrectionIndex === idx;
                          return (
                            <div
                              key={idx}
                              onClick={() => setSelectedCorrectionIndex(isSelected ? null : idx)}
                              className={`w-full text-left p-4 rounded-sm border transition-all text-xs cursor-pointer ${
                                isSelected
                                  ? "bg-white dark:bg-slate-950 border-blue-600 dark:border-blue-500"
                                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-sm font-extrabold ${
                                    corr.type === 'grammar' ? 'bg-amber-100 border border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900/40 dark:text-amber-400' :
                                    corr.type === 'spelling' ? 'bg-red-100 border border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900/40 dark:text-red-400' :
                                    corr.type === 'formatting' ? 'bg-blue-100 border border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-900/40 dark:text-blue-400' :
                                    'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}>
                                    {corr.type}
                                  </span>
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                                    Click to inspect
                                  </span>
                                </div>
                                <ChevronRight className={`h-3.5 w-3.5 text-slate-400 dark:text-slate-500 transition-transform ${
                                  isSelected ? "rotate-90 text-blue-600 dark:text-blue-400" : ""
                                }`} />
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="line-through text-red-650 dark:text-red-400 font-sans bg-red-50 dark:bg-red-950/20 px-1 py-0.5 rounded-sm text-[11px]">
                                  {corr.original}
                                </span>
                                <span className="text-slate-400 dark:text-slate-500 font-mono text-[10px]">➔</span>
                                <span className="text-emerald-700 dark:text-emerald-400 font-bold font-sans bg-green-50 dark:bg-green-950/20 px-1.5 py-0.5 rounded-sm text-[11px]">
                                  {corr.corrected}
                                </span>
                              </div>

                              {isSelected && (
                                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-sans text-left">
                                  {corr.explanation}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Tone Analytics Scoreboard card */}
                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 text-left">
                  <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase mb-3.5">
                    Geometric Tone Diagnostics Meter
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Executive Pro", value: result.toneAnalysis.professional, color: "bg-blue-600" },
                      { label: "Friendliness", value: result.toneAnalysis.friendly, color: "bg-slate-700 dark:bg-slate-500" },
                      { label: "Clarity Score", value: result.toneAnalysis.clarity, color: "bg-emerald-600" },
                      { label: "Persuasion Rate", value: result.toneAnalysis.persuasiveness, color: "bg-indigo-600" },
                    ].map((meter) => (
                      <div key={meter.label} className="space-y-1.5 bg-slate-50 dark:bg-slate-900 p-3 rounded-sm border border-slate-200 dark:border-slate-800 text-left">
                        <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400">
                          <span className="font-bold truncate uppercase">{meter.label}</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-white">{meter.value}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-sm overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${meter.color}`}
                            style={{ width: `${meter.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save Draft actions directly connecting checker to the TaskBoard */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-left">
                    EXPORT DIRECT TO TASKBOARD RUNNING WORKFLOW:
                  </span>
                  <div className="flex items-center gap-2 self-stretch sm:self-auto">
                    <button
                      onClick={handleCopy}
                      id="copy-refined-email-btn"
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 py-1.5 px-3.5 rounded-sm border border-slate-200 dark:border-slate-800 transition-colors font-bold cursor-pointer text-[10.5px] uppercase tracking-wider shadow-sm"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-blue-600 animate-pulse" />
                          <span>Copy Corrected Email</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleExportToBoard("Draft")}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 py-1.5 px-3.5 rounded-sm border border-slate-200 dark:border-slate-800 transition-colors font-bold cursor-pointer text-[10.5px] uppercase tracking-wider"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Save as Draft
                    </button>
                    <button
                      onClick={() => handleExportToBoard("Ready to Send")}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-blue-600 text-white hover:bg-blue-700 py-1.5 px-4.5 rounded-sm transition-colors font-bold cursor-pointer text-[10.5px] uppercase tracking-wider"
                    >
                      Mark Ready & Queue
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
