"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Check, Command, Search, Sparkles, X } from "lucide-react";

const answers = [
  { label: "4", correct: false },
  { label: "6", correct: true },
  { label: "11", correct: false },
];
const destinations = [
  { id: "top", label: "Home", hint: "Back to the welcome" },
  { id: "vision", label: "The vision", hint: "Explore the opportunity" },
  { id: "experience", label: "Experience", hint: "Preview the platform" },
  { id: "packages", label: "Packages", hint: "Compare website packages" },
  { id: "care", label: "Care plan", hint: "Explore ongoing support" },
  { id: "contact", label: "Enquiry", hint: "Start a conversation" },
];

export default function FrontendPolish() {
  const [progress, setProgress] = useState(0);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    const sections = destinations.map(({ id }) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-18% 0px -58% 0px", threshold: [0, .15, .35, .6] });
    sections.forEach((section) => observer.observe(section));
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setChallengeOpen(false);
      }
    };
    const pointerMove = (event: PointerEvent) => {
      if (reduced || event.pointerType !== "mouse") return;
      document.documentElement.style.setProperty("--pointer-x", event.clientX + "px");
      document.documentElement.style.setProperty("--pointer-y", event.clientY + "px");
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    window.addEventListener("pointermove", pointerMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".package-card, .feature-item, .math-card, .dash-course, .dash-activity"));
    const cleanups = cards.map((card) => {
      const move = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--tilt-x", (y * -3.5).toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", (x * 4).toFixed(2) + "deg");
        card.style.setProperty("--shine-x", (x + 0.5) * 100 + "%");
        card.style.setProperty("--shine-y", (y + 0.5) * 100 + "%");
      };
      const leave = () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      return () => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  const filteredDestinations = destinations.filter((item) => (item.label + " " + item.hint).toLowerCase().includes(search.toLowerCase()));
  const navigateTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setPaletteOpen(false);
    setSearch("");
  };

  return (
    <>
      <div className="site-reading-progress" aria-hidden="true"><i style={{ width: progress + "%" }} /></div>
      <div className="site-cursor-glow" aria-hidden="true" />
      <div className="frontend-ambient" aria-hidden="true"><span>∑</span><span>π</span><span>ƒ(x)</span><span>θ</span><span>√</span></div>
      <button className="section-command-launcher" onClick={() => setPaletteOpen(true)} aria-label="Open section navigator"><Command size={15} /><span>Explore</span><kbd>⌘ K</kbd></button>
      {paletteOpen && (
        <div className="section-palette-backdrop" onClick={() => setPaletteOpen(false)}>
          <section className="section-palette" role="dialog" aria-modal="true" aria-label="Explore the proposal" onClick={(event) => event.stopPropagation()}>
            <div className="section-palette-search"><Search size={17} /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Where would you like to go?" /><kbd>ESC</kbd></div>
            <p className="section-palette-label">NAVIGATE THE PROPOSAL</p>
            <div className="section-palette-results">
              {filteredDestinations.map((item) => <button key={item.id} onClick={() => navigateTo(item.id)} className={activeSection === item.id ? "active" : ""}><span><strong>{item.label}</strong><small>{item.hint}</small></span><span className="section-palette-enter">↵</span></button>)}
              {filteredDestinations.length === 0 && <p className="section-palette-empty">No matching section. Try another search.</p>}
            </div>
            <div className="section-palette-foot">A QUICK WAY THROUGH THE PROPOSAL <span>VELTRIX®</span></div>
          </section>
        </div>
      )}
      <button className="math-challenge-launcher" onClick={() => setChallengeOpen(true)} aria-label="Try a SAT Math question"><Sparkles size={16} /><span>Try a quick question</span></button>
      {challengeOpen && (
        <div className="math-challenge-backdrop" onClick={() => setChallengeOpen(false)}>
          <section className="math-challenge-panel" role="dialog" aria-modal="true" aria-labelledby="math-challenge-title" onClick={(event) => event.stopPropagation()}>
            <div className="math-challenge-top"><span><Sparkles size={14} /> SAT MATH MINI CHALLENGE</span><button onClick={() => setChallengeOpen(false)} aria-label="Close challenge"><X size={18} /></button></div>
            <p className="math-challenge-kicker">ALGEBRA · QUICK PRACTICE</p>
            <h2 id="math-challenge-title">Solve for <em>x</em></h2>
            <div className="math-challenge-equation">2x + 5 = 17</div>
            <p className="math-challenge-prompt">Choose the value that makes the equation true.</p>
            <div className="math-challenge-options">{answers.map((option, index) => <button key={option.label} className={answer === index ? (option.correct ? "is-correct" : "is-wrong") : ""} onClick={() => setAnswer(index)} disabled={answer !== null}><span>{String.fromCharCode(65 + index)}</span>{option.label}{answer === index && option.correct && <Check size={16} />}</button>)}</div>
            {answer !== null && <div className={answers[answer].correct ? "math-challenge-feedback success" : "math-challenge-feedback"}><strong>{answers[answer].correct ? "Exactly right." : "Not quite — the correct answer is 6."}</strong><p>Subtract 5 from both sides: 2x = 12. Divide by 2, so x = 6.</p><button onClick={() => setAnswer(null)}>Try again</button></div>}
            <div className="math-challenge-foot">A small preview of the learning experience proposed for your platform.</div>
          </section>
        </div>
      )}
      <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"><ArrowUp size={17} /></button>
    </>
  );
}
