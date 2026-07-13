import React, { useState } from 'react';
import { askAI } from '../services/api';

interface AskTheDataProps {
  dataSnapshot: any;
}

export const AskTheData: React.FC<AskTheDataProps> = ({ dataSnapshot }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<React.ReactNode>(
    <div className="ask-output-empty" id="askOutput">
      No query run yet. Try one of the prompts above, or write your own.
    </div>
  );

  const chips = [
    { label: "Students nearing 75% threshold", q: "Which students are closest to falling below the 75% threshold this week?" },
    { label: "Summarize security incidents", q: "Summarize the security incidents from the last 30 days and flag anything that looks like a pattern rather than a one-off." },
    { label: "Face vs WebAuthn comparison", q: "Compare verification speed and reliability between facial recognition and WebAuthn." },
    { label: "Stale token hotspots", q: "Which lecture halls or sessions have unusually high stale-token rejection rates?" }
  ];

  const handleChipClick = (q: string) => {
    setQuery(q);
    runQuery(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runQuery(query);
    }
  };

  const runQuery = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setOutput(
      <div className="ask-loading">
        <div className="spinner"></div>Analyzing the dataset…
      </div>
    );

    try {
      const answer = await askAI(trimmed, dataSnapshot);
      setOutput(
        <div className="ask-output-content">
          {answer || "No answer returned — try rephrasing the question."}
        </div>
      );
    } catch (err: any) {
      setOutput(
        <div className="ask-error">
          Couldn't reach the analysis engine. {err.message}
        </div>
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="ask-panel">
        <div className="ask-head">
          <span className="dot"></span>
          <div className="ask-title">Ask the data</div>
        </div>
        <div className="ask-desc">
          Describe what you want to know in plain language. The console reads directly from this session's attendance dataset and answers as an analyst would — with the numbers, not just a summary.
        </div>
        <div className="ask-input-row">
          <input
            className="ask-input"
            id="askInput"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Which courses have the worst left-early rate, and is it getting better or worse?"
            disabled={loading}
          />
          <button
            className="ask-btn"
            id="askBtn"
            onClick={() => runQuery(query)}
            disabled={loading}
          >
            Analyze
          </button>
        </div>
        <div className="chips-row">
          {chips.map((chip, i) => (
            <div
              className="ex-chip"
              key={i}
              onClick={() => handleChipClick(chip.q)}
            >
              {chip.label}
            </div>
          ))}
        </div>
        <div className="ask-output">
          {output}
        </div>
      </div>
    </>
  );
};
