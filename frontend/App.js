import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import FactCheck from "./pages/FactCheck";
import "./App.css";

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/fact-check" element={<FactCheck />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
