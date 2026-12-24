"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import { rust } from "@codemirror/lang-rust";
import { java } from "@codemirror/lang-java";
import { StreamLanguage } from "@codemirror/language";
import { dart as dartMode } from "@codemirror/legacy-modes/mode/clike";
import { keymap } from "@codemirror/view";
import {
  Play,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  Settings2,
  Check,
  Loader2,
  AlertTriangle,
  ExternalLink,
  Copy,
  EyeOff,
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { loadEditorPreferences, type EditorPreferences, DEFAULT_PREFS } from "@/lib/user-preferences";

export interface PlaygroundTestCase {
  name: string;
  setup?: string;
  call?: string;
  stdin?: string;
  expect?: string;
  input?: string;
  expected?: string;
  hidden?: boolean;
}

interface CodePlaygroundProps {
  initialCode: string;
  language: "python" | "rust" | "kotlin" | "dart";
  runner?: "pyodide" | "judge0" | "kotlin-playground" | "dartpad";
  testCases?: PlaygroundTestCase[];
  hiddenTestCases?: PlaygroundTestCase[];
  timeLimitMs?: number;
  onSuccess?: (code: string, result: any) => void;
  onAttempt?: (passed: boolean, code: string, result: any) => void;
  onHintClick?: () => void;
  storageKey?: string;
}

interface TestResultRow {
  name: string;
  hidden?: boolean;
  passed: boolean;
  message: string;
}

const EXT_MAP: Record<string, string> = {
  python: "py",
  rust: "rs",
  kotlin: "kt",
  dart: "dart",
};

export function CodePlayground({
  initialCode,
  language,
  runner,
  testCases = [],
  hiddenTestCases = [],
  timeLimitMs = 5000,
  onSuccess,
  onAttempt,
  onHintClick,
  storageKey,
}: CodePlaygroundProps) {
  const effectiveRunner =
    runner ||
    (language === "python"
      ? "pyodide"
      : language === "rust"
      ? "judge0"
      : language === "kotlin"
      ? "kotlin-playground"
      : "dartpad");

  const [code, setCode] = useState(initialCode);
  const [activeTab, setActiveTab] = useState<"output" | "tests" | "stdin">("output");
  const [viewMode, setViewMode] = useState<"editor" | "embed">("editor");
  const [stdinInput, setStdinInput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const [workerStatus, setWorkerStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [stdout, setStdout] = useState("");
  const [stderr, setStderr] = useState("");
  const [beginnerTip, setBeginnerTip] = useState<string | null>(null);
  const [serverUnconfiguredMsg, setServerUnconfiguredMsg] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<TestResultRow[]>([]);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [prefs, setPrefs] = useState<EditorPreferences>(DEFAULT_PREFS);

  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync user editor preferences (theme, font size)
  useEffect(() => {
    setPrefs(loadEditorPreferences());
    const handler = (e: Event) => {
      const custom = e as CustomEvent<EditorPreferences>;
      if (custom.detail) setPrefs(custom.detail);
    };
    window.addEventListener("archforge:prefs-changed", handler);
    return () => window.removeEventListener("archforge:prefs-changed", handler);
  }, []);

  // Reset code when exercise/lesson changes (or restore draft from localStorage)
  useEffect(() => {
    if (storageKey && typeof window !== "undefined") {
      const saved = window.localStorage.getItem(`archforge_draft_${storageKey}`);
      setCode(saved ?? initialCode);
    } else {
      setCode(initialCode);
    }
    setStdout("");
    setStderr("");
    setBeginnerTip(null);
    setServerUnconfiguredMsg(null);
    setTestResults([]);
    setExecutionTime(null);
    setViewMode("editor");
  }, [initialCode, storageKey]);

  // Persist draft locally while editing
  const handleCodeChange = (val: string) => {
    setCode(val);
    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(`archforge_draft_${storageKey}`, val);
      } catch {
        // ignore quota errors
      }
    }
  };

  // Cleanup worker on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, []);

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker("/pyodide-worker.js");
    worker.addEventListener("message", (evt) => {
      const data = evt.data;
      if (data?.type === "status") {
        setWorkerStatus(data.status);
        setStatusMessage(data.message || "");
      }
    });
    workerRef.current = worker;
    return worker;
  }, []);

  const runPythonInWorker = useCallback(() => {
    setIsRunning(true);
    setStdout("");
    setStderr("");
    setBeginnerTip(null);
    setServerUnconfiguredMsg(null);
    setTestResults([]);
    setActiveTab("output");

    const worker = ensureWorker();
    const runId = Date.now();
    const allTests = [
      ...testCases.map((t) => ({ ...t, hidden: false })),
      ...hiddenTestCases.map((t) => ({ ...t, hidden: true })),
    ];

    const onMessage = (evt: MessageEvent) => {
      const data = evt.data;
      if (!data || data.type !== "result" || data.id !== runId) return;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      worker.removeEventListener("message", onMessage);

      setStdout(data.stdout || "");
      setStderr(data.stderr || "");
      setBeginnerTip(data.tip || null);
      setTestResults(data.results || []);
      setExecutionTime(data.timeMs ?? null);
      setIsRunning(false);

      if ((data.results || []).length > 0 && !data.stderr) {
        setActiveTab("tests");
      }

      const passed = Boolean(data.passed);
      if (onAttempt) onAttempt(passed, code, data);

      if (passed && allTests.length > 0) {
        try {
          confetti({ particleCount: 55, spread: 70, origin: { y: 0.7 } });
        } catch {
          // ignore
        }
        if (onSuccess) onSuccess(code, data);
      }
    };

    worker.addEventListener("message", onMessage);

    timeoutRef.current = setTimeout(() => {
      worker.removeEventListener("message", onMessage);
      worker.terminate();
      workerRef.current = null;
      setWorkerStatus("idle");
      setIsRunning(false);
      setStderr(`Waktu eksekusi melebihi batas ${Math.round(timeLimitMs / 1000)} detik (worker dihentikan).`);
      setBeginnerTip("Periksa apakah ada perulangan while/for yang tidak pernah berhenti (infinite loop).");
    }, timeLimitMs + 15000); // allow initial WASM download on first run

    worker.postMessage({
      id: runId,
      type: "run",
      code,
      stdin: stdinInput,
      tests: allTests,
    });
  }, [code, stdinInput, testCases, hiddenTestCases, timeLimitMs, ensureWorker, onAttempt, onSuccess]);

  const runServerProxy = useCallback(async () => {
    setIsRunning(true);
    setStdout("");
    setStderr("");
    setBeginnerTip(null);
    setServerUnconfiguredMsg(null);
    setTestResults([]);
    setActiveTab("output");

    const allTests = [
      ...testCases.map((t) => ({ ...t, hidden: false })),
      ...hiddenTestCases.map((t) => ({ ...t, hidden: true })),
    ];

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          code,
          stdin: stdinInput,
          tests: language === "rust" ? allTests : undefined,
        }),
      });
      const data = await res.json();

      if (res.status === 501 || data.configured === false) {
        setServerUnconfiguredMsg(
          data.message ||
            `Server eksekusi untuk ${language.toUpperCase()} belum dikonfigurasi.`
        );
        setIsRunning(false);
        return;
      }

      if (!res.ok) {
        setStderr(data.error || data.stderr || "Gagal menjalankan kode di server.");
        setIsRunning(false);
        return;
      }

      setStdout(data.stdout || "");
      setStderr(data.stderr || "");
      setBeginnerTip(data.tip || null);
      setTestResults(data.results || []);
      setExecutionTime(data.timeMs ?? null);

      if ((data.results || []).length > 0 && !data.stderr) {
        setActiveTab("tests");
      }

      const passed = Boolean(data.passed);
      if (onAttempt) onAttempt(passed, code, data);
      if (passed && allTests.length > 0) {
        try {
          confetti({ particleCount: 55, spread: 70, origin: { y: 0.7 } });
        } catch {
          // ignore
        }
        if (onSuccess) onSuccess(code, data);
      }
    } catch (err) {
      setStderr(err instanceof Error ? err.message : "Gagal menghubungi server eksekusi.");
    } finally {
      setIsRunning(false);
    }
  }, [language, code, stdinInput, testCases, hiddenTestCases, onAttempt, onSuccess]);

  const handleRun = useCallback(() => {
    if (effectiveRunner === "pyodide") {
      runPythonInWorker();
    } else {
      runServerProxy();
    }
  }, [effectiveRunner, runPythonInWorker, runServerProxy]);

  const handleReset = () => {
    setCode(initialCode);
    if (storageKey && typeof window !== "undefined") {
      window.localStorage.removeItem(`archforge_draft_${storageKey}`);
    }
    setStdout("");
    setStderr("");
    setBeginnerTip(null);
    setServerUnconfiguredMsg(null);
    setTestResults([]);
    setExecutionTime(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const langExtension =
    language === "rust"
      ? rust()
      : language === "kotlin"
      ? java()
      : language === "dart"
      ? StreamLanguage.define(dartMode)
      : python();

  const runShortcut = keymap.of([
    {
      key: "Mod-Enter",
      run: () => {
        handleRun();
        return true;
      },
    },
  ]);

  const passedCount = testResults.filter((r) => r.passed).length;
  const totalTestsCount = testCases.length + hiddenTestCases.length;

  return (
    <div className="w-full max-w-full min-w-0 bg-[#181512] rounded-media border border-line overflow-hidden shadow-card flex flex-col">
      {/* Top Header Bar */}
      <div className="min-h-10 bg-[#1D1A16] px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] text-white/70 text-xs">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
          </div>
          <span className="font-mono text-white/90 font-medium">
            main.{EXT_MAP[language] || "txt"}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/80 uppercase font-semibold">
            {effectiveRunner === "pyodide"
              ? "Pyodide (Browser)"
              : language === "rust"
              ? "rustc / Playground"
              : language === "kotlin"
              ? "kotlinc 2.0 (JetBrains)"
              : language === "dart"
              ? "Dart 3 Runner"
              : effectiveRunner}
          </span>
          {workerStatus === "loading" && (
            <span className="text-[11px] text-orange-300 flex items-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin" />
              {statusMessage || "Memuat Python..."}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {(language === "dart" || language === "kotlin") && (
            <button
              onClick={() => setViewMode(viewMode === "editor" ? "embed" : "editor")}
              className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] text-white flex items-center gap-1 transition"
            >
              <ExternalLink className="w-3 h-3" />
              <span>
                {viewMode === "editor"
                  ? `Buka ${language === "dart" ? "DartPad" : "Kotlin Playground"}`
                  : "Kembali ke Editor"}
              </span>
            </button>
          )}
          <button
            onClick={handleCopy}
            className="text-white/60 hover:text-white transition text-[11px] flex items-center gap-1"
            title="Salin kode"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? "Tersalin" : "Salin"}</span>
          </button>
          {onHintClick && (
            <button
              onClick={onHintClick}
              className="flex items-center gap-1 text-orange-400 hover:text-orange-300 transition text-[11px]"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Hint</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Body or Embedded Official Playground */}
      {viewMode === "embed" && (language === "dart" || language === "kotlin") ? (
        <div className="bg-[#111] border-b border-white/10">
          {language === "dart" ? (
            <iframe
              title="DartPad Embed"
              src="https://dartpad.dev/embed-flutter.html?theme=dark"
              className="w-full h-[360px] border-0"
              sandbox="allow-scripts allow-same-origin allow-popups"
            />
          ) : (
            <div className="p-6 text-center space-y-3 text-white/80 text-xs h-[260px] flex flex-col items-center justify-center">
              <p className="max-w-md leading-relaxed">
                Gunakan <strong>Kotlin Playground</strong> resmi JetBrains untuk menjalankan kode Kotlin langsung (kode dapat disalin dari tab Editor).
              </p>
              <a
                href="https://play.kotlinlang.org/"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-semibold inline-flex items-center gap-1.5"
              >
                <span>Buka play.kotlinlang.org</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      ) : (
        <div
          className={cn(
            "relative min-h-[220px] max-h-[420px] overflow-auto font-mono",
            prefs.editorTheme === "dark" ? "bg-[#141210]" : "bg-white"
          )}
          style={{ fontSize: `${prefs.editorFontSize}px` }}
        >
          <CodeMirror
            value={code}
            height="260px"
            theme={prefs.editorTheme === "dark" ? "dark" : "light"}
            extensions={[langExtension, runShortcut]}
            onChange={handleCodeChange}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              foldGutter: false,
            }}
          />
        </div>
      )}

      {/* Action / Run Bar */}
      <div className="min-h-12 bg-[#1C1915] px-4 py-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] text-white select-none">
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="h-8 px-4 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-glow transition disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{isRunning ? "Menjalankan..." : "Jalankan"}</span>
          </button>

          <button
            onClick={handleReset}
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white/70 hover:text-white flex items-center justify-center transition"
            title="Reset ke kode awal"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {onHintClick && (
            <button
              onClick={onHintClick}
              className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-orange-400 hover:text-orange-300 flex items-center justify-center transition"
              title="Lihat Petunjuk"
            >
              <Lightbulb className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-white/60">
          <Clock className="w-3.5 h-3.5 text-white/40" />
          <span>{executionTime !== null ? `${executionTime}ms` : "Ctrl+Enter"}</span>
          {testResults.length > 0 && (
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-[11px] font-semibold",
                passedCount === testResults.length
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "bg-red-500/20 text-red-400 border border-red-500/30"
              )}
            >
              {passedCount}/{testResults.length} tes lulus
            </span>
          )}
        </div>
      </div>

      {/* Tabbed Output Panel */}
      <div className="bg-[#110F0D] border-t border-white/[0.08] text-white/90">
        <div className="flex items-center px-4 h-9 gap-4 border-b border-white/[0.06] text-xs font-medium">
          <button
            onClick={() => setActiveTab("output")}
            className={cn(
              "h-full flex items-center gap-1.5 transition border-b-2",
              activeTab === "output"
                ? "border-orange-500 text-orange-400 font-semibold"
                : "border-transparent text-white/50 hover:text-white"
            )}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Output</span>
          </button>

          <button
            onClick={() => setActiveTab("tests")}
            className={cn(
              "h-full flex items-center gap-1.5 transition border-b-2",
              activeTab === "tests"
                ? "border-orange-500 text-orange-400 font-semibold"
                : "border-transparent text-white/50 hover:text-white"
            )}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              Tes {testResults.length > 0 ? `(${passedCount}/${testResults.length})` : totalTestsCount > 0 ? `(${totalTestsCount})` : ""}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("stdin")}
            className={cn(
              "h-full flex items-center gap-1.5 transition border-b-2",
              activeTab === "stdin"
                ? "border-orange-500 text-orange-400 font-semibold"
                : "border-transparent text-white/50 hover:text-white"
            )}
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Stdin {stdinInput.trim() && "•"}</span>
          </button>
        </div>

        <div className="p-3 font-mono text-[12px] min-h-[96px] max-h-[210px] overflow-y-auto space-y-2">
          {activeTab === "stdin" && (
            <div className="space-y-1.5">
              <div className="text-[11px] text-white/50">
                Satu nilai per baris untuk <code>input()</code> (Python) atau <code>stdin</code> (Judge0):
              </div>
              <textarea
                rows={3}
                value={stdinInput}
                onChange={(e) => setStdinInput(e.target.value)}
                placeholder="Contoh:&#10;Rani&#10;21"
                className="w-full p-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-orange-500"
              />
            </div>
          )}

          {activeTab === "output" && (
            <div className="space-y-2">
              {serverUnconfiguredMsg && (
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-200 text-xs font-sans flex items-start gap-2 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-bold text-yellow-100">
                      Runner {language.toUpperCase()} Belum Tersambung ke Server Judge0
                    </div>
                    <p>{serverUnconfiguredMsg}</p>
                    <p className="text-yellow-200/80 text-[11px]">
                      Kamu tetap bisa menulis kode, menyalinnya ke compiler lokal (mis. <code>cargo run</code>), atau langsung mengujinya di playground resmi:
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {language === "rust" && (
                        <a
                          href={`https://play.rust-lang.org/?version=stable&mode=debug&edition=2021&code=${encodeURIComponent(code)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-semibold text-[11px] transition"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Jalankan di Rust Playground</span>
                        </a>
                      )}
                      {language === "kotlin" && (
                        <a
                          href="https://play.kotlinlang.org/"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[11px] transition"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Buka Kotlin Playground</span>
                        </a>
                      )}
                      {language === "dart" && (
                        <button
                          type="button"
                          onClick={() => setViewMode("embed")}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-600 hover:bg-sky-500 text-white font-semibold text-[11px] transition"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Buka DartPad Embed</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {stdout && (
                <pre className="text-green-200/90 whitespace-pre-wrap leading-relaxed">{stdout}</pre>
              )}

              {stderr && (
                <pre className="text-red-300 whitespace-pre-wrap leading-relaxed">{stderr}</pre>
              )}

              {beginnerTip && (
                <div className="p-2.5 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-200 font-sans text-xs flex items-start gap-2">
                  <Lightbulb className="w-3.5 h-3.5 text-orange-400 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Tips Pemula:</strong> {beginnerTip}
                  </span>
                </div>
              )}

              {!stdout && !stderr && !serverUnconfiguredMsg && (
                <div className="text-white/40 font-sans text-xs">
                  {effectiveRunner === "pyodide"
                    ? "Klik Jalankan (atau tekan Ctrl+Enter) untuk mengeksekusi Python asli di browser via Pyodide."
                    : `Editor ${language.toUpperCase()} siap. Klik Jalankan untuk mengirim ke /api/run (butuh JUDGE0_URL / EXEC_GATEWAY_URL).`}
                </div>
              )}
            </div>
          )}

          {activeTab === "tests" && (
            <div className="space-y-1.5">
              {testResults.length > 0 ? (
                testResults.map((t, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex items-center justify-between gap-2 p-2 rounded-lg text-xs font-sans",
                      t.passed
                        ? "bg-green-500/10 text-green-300 border border-green-500/20"
                        : "bg-red-500/10 text-red-300 border border-red-500/20"
                    )}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      {t.passed ? (
                        <Check className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold flex items-center gap-1.5">
                          <span>{t.name}</span>
                          {t.hidden && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-white/60 inline-flex items-center gap-0.5">
                              <EyeOff className="w-2.5 h-2.5" /> hidden
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] opacity-80 font-mono break-words">{t.message}</div>
                      </div>
                    </div>
                  </div>
                ))
              ) : totalTestsCount > 0 ? (
                <div className="space-y-1.5 font-sans">
                  <div className="text-white/50 text-[11px]">
                    Kasus uji yang akan dijalankan ({testCases.length} terlihat, {hiddenTestCases.length} tersembunyi):
                  </div>
                  {testCases.map((tc, i) => (
                    <div key={i} className="p-2 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] font-mono text-white/70">
                      <span className="text-orange-300 font-semibold">{tc.name}:</span>{" "}
                      {tc.call ? `${tc.call} → ${tc.expect}` : tc.stdin ? `stdin: ${tc.stdin} → ${tc.expect}` : tc.expected || tc.input}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-white/40 py-2 font-sans text-xs">
                  Belum ada kasus uji otomatis untuk latihan ini.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
