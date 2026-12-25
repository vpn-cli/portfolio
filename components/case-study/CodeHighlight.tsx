"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { playSound } from "@/components/feedback/sound";

interface CodeHighlightProps {
  filename: string;
  language: string;
  code: string;
  explanation?: string;
  description?: string;
  contextUrl?: string;
}

export function CodeHighlight({
  filename,
  code,
  explanation,
  description,
  contextUrl,
}: CodeHighlightProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      playSound("copy");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      playSound("error");
    }
  };

  const lines = code.trim().split("\n");

  return (
    <div className="cs-code">
      <div className="cs-code-bar">
        <span className="cs-code-name">{filename}</span>
        <button
          type="button"
          onClick={handleCopy}
          data-sound="custom"
          className="btn-secondary cs-code-copy"
          aria-label="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* A long line slides sideways, so the sheet takes the focus: then the arrow keys move it. */}
      <div className="cs-code-sheet" tabIndex={0} role="region" aria-label={`Code of ${filename}`}>
        <table>
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="cs-code-n" aria-hidden="true">
                  {idx + 1}
                </td>
                <td className="cs-code-line">{renderHighlightedTokens(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(explanation || description) && (
        <p className="cs-text">
          <span className="cs-strong">Note:</span> {explanation || description}
        </p>
      )}
      {contextUrl && (
        <a href={contextUrl} target="_blank" rel="noopener noreferrer" className="cs-link">
          <span>View source file on GitHub</span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
}

function renderHighlightedTokens(line: string) {
  if (line.trim().startsWith("//")) {
    return <span className="text-[var(--text-tertiary)] italic">{line}</span>;
  }

  const parts = line.split(
    /(\b(?:function|const|let|var|if|return|for|of|import|export|from|new|await|async)\b|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`|\b\d+\b)/g
  );

  return parts.map((part, i) => {
    if (
      /^(function|const|let|var|if|return|for|of|import|export|from|new|await|async)$/.test(
        part
      )
    ) {
      return (
        <span key={i} className="font-semibold text-[var(--cs-accent)]">
          {part}
        </span>
      );
    }
    if (/^["'`].*["'`]$/.test(part)) {
      return (
        <span key={i} className="text-[var(--text-secondary)]">
          {part}
        </span>
      );
    }
    if (/^\d+$/.test(part)) {
      return (
        <span key={i} className="text-[var(--text-primary)]">
          {part}
        </span>
      );
    }
    if (part === "WebSocket" || part === "OPEN") {
      return (
        <span key={i} className="font-semibold text-[var(--cs-accent)]">
          {part}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
