"use client";

import { useEffect, useState } from "react";
import styles from "./ClaudiaAssistant.module.css";

const presetQuestions = [
  "What should I focus on first?",
  "What assignments are due soon?",
  "Help me plan my study time.",
];

export default function ClaudiaAssistant({ onAsk }) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoading) setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLoading, isOpen]);

  async function askClaudia(nextQuestion) {
    const trimmedQuestion = nextQuestion.trim();
    if (!trimmedQuestion || isLoading) return;

    setQuestion(trimmedQuestion);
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
      <button className={styles.launcher} onClick={() => setIsOpen(true)} type="button">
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

            <div className={styles.presets} aria-label="Suggested questions">
              {presetQuestions.map((preset) => (
                <button
                  className={styles.preset}
                  disabled={isLoading}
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
              <button disabled={isLoading || !question.trim()} type="submit">Ask</button>
            </form>

            {isLoading && (
              <p className={styles.message} role="status">Claudia is thinking...</p>
            )}
            {error && (
              <div className={styles.error} role="alert">
                <p>{error}</p>
                <button onClick={() => void askClaudia(question)} type="button">Try again</button>
              </div>
            )}
            {answer && (
              <p className={styles.answer} aria-live="polite">{answer}</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}