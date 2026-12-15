import { useState } from "react";
import axios from "axios";
import "./../App.css";

const FactCheck = () => {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- CLEAN THE MARKDOWN / GARBAGE SYMBOLS ---
  function cleanText(raw) {
    if (!raw) return "";

    let cleaned = raw;

    cleaned = cleaned.replace(/\*\*/g, ""); // remove bold markers
    cleaned = cleaned.replace(/\*/g, "• "); // convert markdown bullets
    cleaned = cleaned.replace(/#+/g, ""); // remove headings
    cleaned = cleaned.replace(/_/g, ""); // remove underscores

    cleaned = cleaned.replace(/\n\s*\n\s*\n/g, "\n\n"); // remove big gaps
    return cleaned.trim();
  }

  async function analyze() {
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post("http://localhost:5000/fact-check", { text });

      const cleanedOutput = cleanText(response.data.result);
      setResult(cleanedOutput);
    } catch (err) {
      setResult("⚠️ Unable to reach server.");
    }

    setLoading(false);
  }

  return (
    <div className="fact-wrapper">

      <h1 className="fact-title">Fake News Fact-Checker</h1>
      <p className="fact-sub">Paste the news text below to verify authenticity.</p>

      <textarea
        className="fact-input"
        placeholder="Enter news snippet..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button className="fact-btn" onClick={analyze}>
        {loading ? "Checking..." : "Fact-Check Now"}
      </button>

      {loading && <div className="loader"></div>}

      {result && (
        <div className="fact-result fade-in">
          <h3 className="result-title">Analysis Result</h3>
          <div className="result-box">
            {result.split("\n").map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FactCheck;
