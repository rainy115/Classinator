"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import styles from "./ClaudiaAssistant.module.css";

const presetQuestions = [
  "What should I focus on first?",
  "What assignments are due soon?",
  "Help me plan my study time.",
];

function renderInlineMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g);

  return parts.filter(Boolean).map((part, index) => {
    if (part.startsWith("**") || part.startsWith("__")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith("*") || part.startsWith("_")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function renderMarkdown(markdown) {
  const boldLabels = markdown.replace(
    /(^|\n)\s*\*{0,2}(Recommended Assignment|Reason):\*{0,2}/gi,
    (_match, lineBreak, label) => `${lineBreak}**${label}:**`,
  );
  const formattedMarkdown = boldLabels.replace(
    /(\*\*Recommended Assignment:\*\*[^\r\n]*?)\s+\*{0,2}Reason:\*{0,2}/i,
    "$1\n\n**Reason:**",
  );
  const lines = formattedMarkdown.split(/\r?\n/);
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const codeLines = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push(
        <pre key={`code-${blocks.length}`}><code>{codeLines.join("\n")}</code></pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const Heading = `h${heading[1].length}`;
      blocks.push(
        <Heading key={`heading-${blocks.length}`}>
          {renderInlineMarkdown(heading[2])}
        </Heading>,
      );
      index += 1;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      blocks.push(
        <ul key={`list-${blocks.length}`}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+[.)]\s+/.test(line)) {
      const orderedStart = Number(line.match(/^(\d+)[.)]/)?.[1] ?? 1);
      const items = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ""));
        index += 1;
      }
      blocks.push(
        <ol key={`ordered-${blocks.length}`} start={orderedStart}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (
      index < lines.length
      && lines[index].trim()
      && !/^(#{1,3}\s+|[-*]\s+|\d+[.)]\s+|```)/.test(lines[index].trim())
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push(
      <p key={`paragraph-${blocks.length}`}>
        {paragraph.map((paragraphLine, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {renderInlineMarkdown(paragraphLine)}
          </Fragment>
        ))}
      </p>,
    );
  }

  return blocks;
}

export default function ClaudiaAssistant({ onAsk }) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const hasSubmittedRef = useRef(false);

  function openAssistant() {
    setQuestion("");
    setAnswer("");
    setError("");
    setHasSubmitted(false);
    hasSubmittedRef.current = false;
    setIsLoading(false);
    setIsOpen(true);
  }

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoading) setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLoading, isOpen]);

  async function askClaudia(nextQuestion, isRetry = false) {
    const trimmedQuestion = nextQuestion.trim();
    if (
      !trimmedQuestion
      || isLoading
      || (!isRetry && (hasSubmitted || hasSubmittedRef.current))
    ) return;

    hasSubmittedRef.current = true;
    setQuestion(trimmedQuestion);
    setHasSubmitted(true);
    setAnswer("");
    setError("");
    setIsLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      if (!onAsk) {
        throw new Error("Claudia's assistant service is not connected yet.");
      }
      const response = await onAsk(trimmedQuestion);
      if (typeof response !== "string" || !response.trim()) {
        throw new Error("Claudia could not prepare a response. Please try again.");
      }
      setAnswer(response);
    } catch (requestError) {
      setError(requestError.message || "Claudia could not prepare a response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    void askClaudia(question);
  }

  return (
    <>
      <button className={styles.launcher} onClick={openAssistant} type="button">
        <span className={styles.launcherDot} aria-hidden="true" />
        Ask Claudia
      </button>

      {isOpen && (
        <div
          className={styles.backdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isLoading) setIsOpen(false);
          }}
        >
          <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="claudia-title">
            <header className={styles.dialogHeader}>
              <h2 id="claudia-title">Ask Claudia</h2>
              <button
                aria-label="Close Claudia assistant"
                className={styles.closeButton}
                disabled={isLoading}
                onClick={() => setIsOpen(false)}
                type="button"
              >
                ×
              </button>
            </header>

            {!hasSubmitted && (
              <>
                <div className={styles.presets} aria-label="Suggested questions">
                  {presetQuestions.map((preset) => (
                    <button
                      className={styles.preset}
                      key={preset}
                      onClick={() => void askClaudia(preset)}
                      type="button"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <form className={styles.askForm} onSubmit={handleSubmit}>
                  <label className={styles.visuallyHidden} htmlFor="claudia-question">Your question</label>
                  <input
                    autoComplete="off"
                    id="claudia-question"
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Ask about your assignments"
                    value={question}
                  />
                  <button disabled={!question.trim()} type="submit">Ask</button>
                </form>
              </>
            )}

            {hasSubmitted && (
              <div className={styles.conversation}>
                <div className={styles.questionBubble}>
                  <p>{question}</p>
                </div>
                <div
                  className={`${styles.outputPanel} ${error ? styles.outputError : ""}`}
                  aria-live={error ? "assertive" : "polite"}
                  role={error ? "alert" : "status"}
                >
                  {isLoading && <p className={styles.loading}>Claudia is thinking...</p>}
                  {error && <p>{error}</p>}
                  {error && !isLoading && (
                    <button
                      className={styles.retryButton}
                      onClick={() => void askClaudia(question, true)}
                      type="button"
                    >
                      Try again
                    </button>
                  )}
                  {!isLoading && !error && answer && (
                    <div className={styles.markdownAnswer}>{renderMarkdown(answer)}</div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
