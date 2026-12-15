import "./../App.css";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="home-wrapper">

      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="hero-left">
          <h1>
            Verify News Authenticity with <span>AI Precision</span>
          </h1>
          <p>
            An advanced Fake News Verification System powered by Google Gemini + Live Search.
            Identify misinformation instantly with deep AI evaluation.
          </p>

          <div className="hero-buttons">
            <Link to="/fact-check" className="primary-btn">
              Start Fact-Checking
            </Link>
            <a href="#features" className="secondary-btn">
              Learn More
            </a>
          </div>
        </div>

        
      </section>

     {/* ================= NEW PREMIUM FEATURES (NO IMAGES) ================= */}
<section className="features" id="features">
  <h2 className="section-title">Why Choose Gene_AI?</h2>
  <p className="section-subtext">
    A next-generation misinformation detection system combining AI reasoning, 
    real-time search insights, and multi-layered verification.
  </p>

  <div className="feature-list">

    <div className="feature-row">
      <div className="feature-content">
        <h3>⚡ Instant Real-Time Verification</h3>
        <p>
          Gene_AI instantly cross-checks headlines and claims using live global 
          search signals. No delays, no outdated datasets — always fresh verification.
        </p>
      </div>
    </div>

    <div className="feature-row alt">
      <div className="feature-content">
        <h3>🧠 Deep AI Reasoning Engine</h3>
        <p>
          Powered by Google Gemini reasoning models, Gene_AI understands context, 
          interprets complex statements, and identifies misleading language or 
          hidden misinformation cues.
        </p>
      </div>
    </div>

    <div className="feature-row">
      <div className="feature-content">
        <h3>🌐 Multi-Source Global Coverage</h3>
        <p>
          Verified across multiple trusted sources including government databases, 
          international news outlets, research portals, and public records.
        </p>
      </div>
    </div>

    <div className="feature-row alt">
      <div className="feature-content">
        <h3>🔍 Evidence-Based Explanations</h3>
        <p>
          Every analysis includes clear justification — contradictions, supporting 
          facts, verified entities, and cross-referenced insights for transparency.
        </p>
      </div>
    </div>

    <div className="feature-row">
      <div className="feature-content">
        <h3>🛡️ Anti-Misinformation Engine</h3>
        <p>
          Detects logical inaccuracies, manipulated context, red-flag wording, and 
          inconsistent statements using layered AI heuristics.
        </p>
      </div>
    </div>

    <div className="feature-row alt">
      <div className="feature-content">
        <h3>📘 Traceable & Transparent Results</h3>
        <p>
          Each fact-check provides a structured summary ensuring full transparency —
          letting users understand *why* a claim is false, true, or misleading.
        </p>
      </div>
    </div>

  </div>
</section>


      {/* ================= HOW IT WORKS ================= */}
      <section className="how" id="how">
        <h2 className="section-title">How Gene_AI Verifies News</h2>
        <p className="section-subtext">
          A powerful multi-stage verification pipeline engineered for accuracy.
        </p>

        <div className="steps-wrapper">

          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Input Processing</h3>
            <p>
              The text is cleaned, segmented, and prepared for semantic evaluation.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <h3>AI Understanding</h3>
            <p>
              Gemini identifies key claims, entities, timelines, names & logical statements.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Live Web Cross-Verification</h3>
            <p>
              Sources from Google Search, news sites & official websites are scanned.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">04</div>
            <h3>Evidence Mapping</h3>
            <p>
              AI compares multiple sources against your statement to detect truthfulness.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">05</div>
            <h3>Final Verdict</h3>
            <p>
              A human-readable explanation is generated with clarity, confidence, and reasoning.
            </p>
          </div>

          {/* NEW 6th Card */}
          <div className="step-card">
            <div className="step-number">06</div>
            <h3>Source Reliability Check</h3>
            <p>
              The system evaluates the credibility of retrieved sources, prioritizing verified
              outlets, government statements, and reputable publishers before forming conclusions.
            </p>
          </div>

        </div>
      </section>

      {/* ================= CONTACT SECTION ================= */}
      <section className="contact-section" id="contact">
        <h2 className="section-title">Get in Touch</h2>
        <p className="section-subtext">
          Have feedback, collaboration ideas, or need support? We'd love to hear from you.
        </p>

        <div className="contact-box">
          <form>
            <input type="text" placeholder="Your Name" className="contact-input" />
            <input type="email" placeholder="Your Email" className="contact-input" />
            <textarea
              placeholder="Your Message"
              className="contact-textarea"
            ></textarea>
            <button className="primary-btn contact-btn">Send Message</button>
          </form>
        </div>
      </section>

      {/* END WRAPPER */}
    </div>
  );
};

export default Home;
