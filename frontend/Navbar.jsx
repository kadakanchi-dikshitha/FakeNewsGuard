import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="sb-navbar">
      <div className="sb-nav-container">
        <div className="sb-logo">
          <img src="https://img.icons8.com/color/96/artificial-intelligence.png" alt="logo" />
          <span>Fact_AI</span>
        </div>

        <div className="sb-links">
          <Link to="/">Home</Link>
          <a href="#features">Features</a>
          <a href="#how">How It Works</a>
          <Link to="/fact-check">Fact-Check</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
