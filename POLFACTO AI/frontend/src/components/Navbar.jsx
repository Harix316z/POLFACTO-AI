import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import Logo from "./Logo.jsx";

const links = [["/", "Home"], ["/about", "About"], ["/ai-and-politics", "AI & Politics"], ["/five-steps", "Five Steps"],
  ["/sources", "Sources"], ["/practice", "Practice"], ["/toolkit", "Toolkit"], ["/feedback", "Feedback"], ["/history", "History"]];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="nav">
      <div className="container wide nav-inner">
        <Link to="/" onClick={close}><Logo /></Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
        <nav className={open ? "open" : ""} aria-label="Main">
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === "/"} onClick={close}>{label}</NavLink>)}
          <NavLink to="/verify" className="navcta" onClick={close}>Verify a claim</NavLink>
        </nav>
      </div>
    </header>
  );
}
