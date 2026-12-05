import { Routes, Route, Link, useLocation } from "react-router-dom";
import { Component, useEffect } from "react";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Verify from "./pages/Verify.jsx";
import About from "./pages/About.jsx";
import AIPolitics from "./pages/AIPolitics.jsx";
import FiveSteps from "./pages/FiveSteps.jsx";
import Sources from "./pages/Sources.jsx";
import Practice from "./pages/Practice.jsx";
import Toolkit from "./pages/Toolkit.jsx";
import Feedback from "./pages/Feedback.jsx";
import HowItWorks from "./pages/HowItWorks.jsx";
import History from "./pages/History.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import { SITE } from "./siteConfig.js";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]); // braces matter: an effect must not return a value
  return null;
}

// If any page ever crashes, show a message instead of a blank white screen.
class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(prev) { if (this.state.failed && prev.path !== this.props.path) this.setState({ failed: false }); }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="container page"><h1>Something went wrong</h1><p>This page could not be shown. <a href="/">Go to the home page</a> or reload.</p></main>;
  }
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <ScrollTop />
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <div id="main"><ErrorBoundary path={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/about" element={<About />} />
          <Route path="/ai-and-politics" element={<AIPolitics />} />
          <Route path="/five-steps" element={<FiveSteps />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/toolkit" element={<Toolkit />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/history" element={<History />} />
          <Route path="/report/:id" element={<ReportPage />} />
          <Route path="*" element={<main className="container page"><h1>Page not found</h1><p><Link to="/">Go to the home page</Link></p></main>} />
        </Routes>
      </ErrorBoundary></div>
      <footer className="foot">
        <div className="container wide">
          <p><b>{SITE.name} – {SITE.tagline}</b><br />{SITE.subtitle}</p>
          <p>{SITE.researcher} · {SITE.institution}</p>
          <p className="small">Disclaimer: this is an educational project. It does not replace official sources, and automated results are not verified facts. Always confirm important political information with an official source.</p>
        </div>
      </footer>
    </>
  );
}
