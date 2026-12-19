"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check } from "lucide-react";

function CodeBlock({ className, children }: { className?: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const langMatch = /language-(\w+)/.exec(className || "");
  const codeText = String(children || "").replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-white/10 bg-[#141210] shadow-sm">
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#1D1A16] border-b border-white/10 text-[11px] text-white/60">
        <span className="font-mono uppercase font-semibold tracking-wider text-orange-300">
          {langMatch?.[1] || "kode"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 hover:text-white transition"
        >
          {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? "Tersalin" : "Salin"}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-[12.5px] leading-relaxed font-mono text-white/90 m-0">
        <code>{codeText}</code>
      </pre>
    </div>
  );
}

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="text-[13.5px] sm:text-sm text-ink-700 leading-relaxed space-y-3">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="text-base sm:text-lg font-bold text-ink-900 pt-3 pb-1 border-b border-line/70 flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-orange-500 inline-block" />
              <span>{children}</span>
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm sm:text-[15px] font-bold text-ink-900 pt-2">{children}</h3>
          ),
          p: ({ children }) => <p className="leading-relaxed text-ink-700">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1.5 text-ink-700">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1.5 text-ink-700">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => <strong className="font-bold text-ink-900">{children}</strong>,
          blockquote: ({ children }) => (
            <blockquote className="my-3 p-3.5 rounded-xl bg-orange-500/8 border-l-4 border-orange-500 text-ink-800 text-[13px] space-y-1">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-xs text-left border-collapse">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-surface-100 text-ink-900 font-bold">{children}</thead>,
          th: ({ children }) => <th className="px-3 py-2 border-b border-line">{children}</th>,
          td: ({ children }) => <td className="px-3 py-2 border-b border-line/60 text-ink-700">{children}</td>,
          code: ({ className, children }) => {
            const isBlock = Boolean(className) || String(children).includes("\n");
            if (isBlock) {
              return <CodeBlock className={className}>{children}</CodeBlock>;
            }
            return (
              <code className="px-1.5 py-0.5 rounded bg-surface-100 text-orange-700 font-mono text-[12px] border border-line/80">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
