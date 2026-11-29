"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, GraduationCap, Menu, MessageCircle, PenLine, Target, X, Zap } from "lucide-react";

const packages = [
  { name: "Starter", price: "25,000", intro: "A polished digital home for Gabr Academy.", features: ["Custom SAT English website", "Course and lesson presentation", "Student enquiry form", "Mobile-first responsive design", "Essential academy pages"] },
  { name: "Professional", price: "35,000", intro: "A richer learning experience for ambitious students.", features: ["Everything in Starter", "Student dashboard experience", "Organised lesson library", "Practice and assessment areas", "Progress-focused student journey", "Enhanced interactions"], featured: true },
  { name: "Elite", price: "55,000", intro: "A more complete digital learning platform.", features: ["Everything in Professional", "Advanced dashboard experience", "Expanded practice environment", "Teacher-side content tools concept", "Priority design refinement", "Scalable platform foundation"] },
];
const care = [
  { name: "Monthly Care", cadence: "Every month", price: "5,400", detail: "Ongoing monthly support and website care." },
  { name: "Bi-monthly Care", cadence: "Every 2 months", price: "10,200", detail: "A scheduled care cycle every two months." },
  { name: "Quarterly Care", cadence: "Every 3 months", price: "14,400", detail: "A scheduled care cycle every three months." },
];
const topics = ["Reading comprehension", "Craft and structure", "Information and ideas", "Standard English conventions", "Expression of ideas", "Rhetorical synthesis"];

export default function WaelProposal() {
  const [introVisible, setIntroVisible] = useState(true);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntroVisible(false);
      return;
    }
    const leaveTimer = window.setTimeout(() => setIntroLeaving(true), 4200);
    const finishTimer = window.setTimeout(() => setIntroVisible(false), 5100);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(finishTimer);
    };
  }, []);

  const skipIntro = () => {
    setIntroLeaving(true);
    window.setTimeout(() => setIntroVisible(false), 650);
  };
  const [selected, setSelected] = useState("Professional");
  const [selectedCare, setSelectedCare] = useState("Monthly Care");
  const [sent, setSent] = useState(false);
  const chosen = packages.find((item) => item.name === selected)!;
  const mailBody = encodeURIComponent("Hello, I would like to discuss the Gabr Academy SAT English website proposal.\n\nPackage: " + selected + " (EGP " + chosen.price + ")\nCare plan: " + selectedCare + "\n\nMy name: ");
  return <main className="wael-site">
    {introVisible && (
      <div className={introLeaving ? "cinematic-intro intro-leaving" : "cinematic-intro"} role="status" aria-label="Welcoming Mr. Wael to Gabr Academy">
        <div className="intro-grain" />
        <div className="intro-grid" />
        <div className="intro-topline">
          <span className="intro-brand">G<span>.</span></span>
          <span className="intro-edition">GABR ACADEMY <i /> SAT ENGLISH</span>
          <button className="intro-skip" onClick={skipIntro}>SKIP INTRO <ArrowUpRight size={13} /></button>
        </div>
        <div className="intro-orbit intro-orbit-a" />
        <div className="intro-orbit intro-orbit-b" />
        <div className="intro-orbit intro-orbit-c" />
        <div className="intro-math intro-math-one">Aa</div>
        <div className="intro-math intro-math-two">§</div>
        <div className="intro-math intro-math-three">ƒ(x)</div>
        <div className="intro-center">
          <div className="intro-monogram"><span>G</span><span>A</span><i /></div>
          <p className="intro-overline">A PERSONAL WELCOME FOR</p>
          <h1>WELCOME,<br /><em>MR. WAEL</em></h1>
          <div className="intro-rule"><i /></div>
          <p className="intro-tagline">YOUR SAT ENGLISH<br /><span>JOURNEY STARTS HERE.</span></p>
        </div>
        <div className="intro-bottomline">
          <span>READ WITH PURPOSE</span>
          <span className="intro-progress"><i /></span>
          <span>01 — 04</span>
        </div>
      </div>
    )}
    <header className="wael-header">
      <a href="#wael-top" className="wael-brand"><span className="wael-mark">G<span>.</span></span><span><b>GABR ACADEMY</b><small>SAT ENGLISH</small></span></a>
      <nav className={menuOpen ? "wael-nav open" : "wael-nav"}>
        <a href="#wael-vision" onClick={() => setMenuOpen(false)}>The vision</a><a href="#wael-learning" onClick={() => setMenuOpen(false)}>Learning</a><a href="#wael-packages" onClick={() => setMenuOpen(false)}>Packages</a><a href="#wael-care" onClick={() => setMenuOpen(false)}>Care plan</a>
      </nav>
      <a className="wael-header-cta" href="#wael-contact">Let’s talk <ArrowUpRight size={15}/></a>
      <button className="wael-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    <section className="wael-hero" id="wael-top">
      <div className="wael-hero-grid"/><div className="wael-hero-glow"/>
      <div className="wael-hero-copy">
        <div className="wael-kicker"><i/> A PERSONAL PROPOSAL BY VELTRIX</div>
        <p className="wael-overline">A PERSONAL WELCOME FOR MR. WAEL</p>
        <h1>Welcome,<br/><em>Mr. Wael.</em></h1>
        <p className="wael-lede">Mr. Wael, welcome. This proposal has been prepared especially for you and Gabr Academy — with a vision for a distinctive digital home that makes SAT English learning clearer, more engaging, and more inspiring for every student.</p>
        <div className="wael-hero-actions"><a className="wael-button" href="#wael-vision">Explore the proposal <ArrowUpRight size={16}/></a><a className="wael-text-link" href="#wael-learning"><span>↓</span> Discover the experience</a></div>
        <div className="wael-hero-meta"><span><b>01</b> GABR ACADEMY</span><span><b>02</b> SAT ENGLISH</span><span><b>03</b> BUILT TO GROW</span></div>
      </div>
      <div className="wael-hero-art" aria-hidden="true"><div className="wael-orbit one"/><div className="wael-orbit two"/><div className="wael-book-orb"><BookOpen size={74} strokeWidth={1}/><small>READ · REASON · WRITE</small></div><div className="wael-note top"><small>READING & WRITING</small><b>Words with purpose.</b><span>01 / 06</span></div><div className="wael-note bottom"><small>YOUR NEXT SCORE</small><b>Built on confidence.</b><span>GABR ACADEMY</span></div><span className="wael-symbol s1">Aa</span><span className="wael-symbol s2">§</span></div>
      <a className="wael-scroll" href="#wael-vision">SCROLL TO EXPLORE <ArrowDown size={14}/></a>
    </section>
    <section className="wael-section wael-paper" id="wael-vision">
      <div className="wael-section-kicker"><i/> THE OPPORTUNITY</div>
      <div className="wael-intro-grid"><h2>Give Gabr Academy<br/>a <em>digital identity</em><br/>that feels as good<br/>as its teaching.</h2><div><p className="wael-lead">Your academy deserves more than a basic website. It deserves a focused online experience that introduces your teaching, guides students through SAT English, and makes taking the next step feel effortless.</p><p className="wael-muted">The goal is simple: communicate trust, make the learning journey easy to understand, and turn interested visitors into confident enquiries — on desktop and mobile.</p><a className="wael-inline" href="#wael-packages">See what we can build <ArrowRight size={16}/></a></div></div>
      <div className="wael-statement"><span>THE GABR STANDARD</span><p>Clear thinking. Stronger reading. <em>More confident writing.</em></p><b>✳</b></div>
    </section>
    <section className="wael-section wael-dark" id="wael-learning">
      <div className="wael-section-kicker light"><i/> THE LEARNING EXPERIENCE</div>
      <div className="wael-learning-head"><h2>Everything students need<br/>to move <em>forward.</em></h2><p>A structured SAT English experience that brings lessons, practice, and progress together in one welcoming place.</p></div>
      <div className="wael-feature-grid">
        <article><span>01</span><BookOpen/><h3>A clear learning path</h3><p>Present the SAT English course in a logical sequence, helping students understand what to learn and why it matters.</p></article>
        <article><span>02</span><PenLine/><h3>Practice with purpose</h3><p>Make room for reading passages, writing exercises, question sets, and timed practice.</p></article>
        <article><span>03</span><Target/><h3>Progress students can see</h3><p>A dashboard concept can help learners review completed work, strengths, and areas to revisit.</p></article>
        <article><span>04</span><GraduationCap/><h3>Academy-first identity</h3><p>Give Gabr Academy a consistent digital presence that reflects its teaching style and builds trust.</p></article>
      </div>
      <div className="wael-topics"><div><small>THE SAT ENGLISH SCOPE</small><h3>Built around the skills<br/>that matter.</h3></div><div className="wael-topic-list">{topics.map((topic, i) => <div key={topic}><span>0{i+1}</span>{topic}<ArrowUpRight size={14}/></div>)}</div></div>
      <div className="wael-dashboard"><div className="wael-dash-top"><span>GABR ACADEMY / STUDENT SPACE</span><span>PREVIEW CONCEPT · NOT A LIVE STUDENT ACCOUNT</span></div><div className="wael-dash-body"><aside><b>G<span>.</span></b><small>OVERVIEW</small><small className="active">MY LEARNING</small><small>MY PRACTICE</small><small>MY PROGRESS</small></aside><div className="wael-dash-main"><div className="wael-dash-welcome"><div><small>YOUR LEARNING SPACE</small><h3>Keep building your confidence.</h3><p>A little progress, every day.</p></div><span>GA</span></div><div className="wael-dash-cards"><div><small>COURSE PROGRESS</small><b>68%</b><i><u/></i></div><div><small>PRACTICE COMPLETED</small><b>24 <small>SETS</small></b><p>Keep your momentum going</p></div><div><small>FOCUS THIS WEEK</small><b>Reading</b><p>Strengthen your understanding</p></div></div><div className="wael-dash-bottom"><div><small>CONTINUE LEARNING</small><h4>Craft and Structure</h4><p>Understand how an author builds meaning, tone, and purpose.</p><span>CONTINUE LESSON ↗</span></div><div><small>YOUR NEXT STEP</small><h4>Review your mistakes</h4><p>Turn every question into a learning opportunity.</p></div></div></div></div></div>
      <p className="wael-disclaimer">The dashboard shown is a visual concept to demonstrate the proposed student experience. Functionality depends on the selected package and final scope.</p>
    </section>
    <section className="wael-section wael-paper" id="wael-packages">
      <div className="wael-section-kicker"><i/> INVESTMENT & OPTIONS</div><div className="wael-package-head"><h2>Choose the right<br/><em>starting point.</em></h2><p>Each option is designed around Gabr Academy’s needs, with room to expand as the academy grows.</p></div>
      <div className="wael-package-grid">{packages.map((item) => <article className={item.featured ? "wael-package featured" : "wael-package"} key={item.name}>{item.featured && <div className="wael-popular">RECOMMENDED</div>}<div className="wael-package-name">{item.name.toUpperCase()}</div><p>{item.intro}</p><div className="wael-price"><small>EGP</small>{item.price}</div><span className="wael-once">ONE-TIME WEBSITE BUILD</span><div className="wael-package-rule"/><ul>{item.features.map((feature) => <li key={feature}><Check size={14}/>{feature}</li>)}</ul><button onClick={() => {setSelected(item.name); document.getElementById("wael-contact")?.scrollIntoView({behavior:"smooth"});}}>Choose {item.name} <ArrowUpRight size={15}/></button></article>)}</div>
      <p className="wael-package-note">All website packages include domain and hosting free for the initial agreed period. Renewal and paid third-party services are billed separately unless agreed in writing.</p>
    </section>
    <section className="wael-section wael-care" id="wael-care">
      <div className="wael-section-kicker light"><i/> ONGOING SUPPORT</div><div className="wael-care-head"><h2>Keep your website<br/><em>in good hands.</em></h2><p>A Care plan is mandatory with every website package, ensuring the site stays maintained after launch.</p></div>
      <div className="wael-care-grid">{care.map((item) => <button type="button" key={item.name} className={selectedCare === item.name ? "wael-care-card selected" : "wael-care-card"} onClick={() => setSelectedCare(item.name)}><span>{selectedCare === item.name ? "SELECTED ✓" : item.cadence.toUpperCase()}</span><h3>{item.name}</h3><p>{item.detail}</p><div><small>EGP</small>{item.price}<small> / {item.name === "Monthly Care" ? "month" : item.name === "Bi-monthly Care" ? "2 months" : "3 months"}</small></div><i/></button>)}</div>
      <div className="wael-care-foot"><Zap size={17}/><p><b>Included in every Care plan:</b> up to 4 hours of maintenance per month for routine updates, minor content changes, bug fixes, and upkeep. Unused hours do not roll over. New pages, features, redesigns, and major integrations are quoted separately.</p></div>
    </section>
    <section className="wael-section wael-paper wael-process">
      <div className="wael-section-kicker"><i/> HOW WE BRING IT TO LIFE</div><h2>A thoughtful process.<br/><em>A confident launch.</em></h2><div className="wael-steps"><div><b>01</b><h3>Discover</h3><p>Understand Gabr Academy, its students, teaching style, and goals.</p></div><div><b>02</b><h3>Design</h3><p>Shape the visual identity and student journey around the academy.</p></div><div><b>03</b><h3>Build</h3><p>Develop the responsive website and the agreed learning features.</p></div><div><b>04</b><h3>Launch & care</h3><p>Review, launch, and keep the experience maintained through Care.</p></div></div>
    </section>
    <section className="wael-contact" id="wael-contact"><div className="wael-section-kicker light"><i/> THE NEXT STEP</div><div className="wael-contact-grid"><div><h2>Let’s build<br/>something <em>meaningful.</em></h2><p>Choose your preferred website package and Care plan, then send an enquiry to start the conversation.</p><div className="wael-contact-detail"><MessageCircle size={17}/> A direct conversation. A clear plan. A better digital home for Gabr Academy.</div></div><div className="wael-enquiry"><small>YOUR PROPOSAL SUMMARY</small><label>WEBSITE PACKAGE</label><div className="wael-choice-row">{packages.map(item => <button key={item.name} className={selected === item.name ? "active" : ""} onClick={() => setSelected(item.name)}>{item.name}<b>EGP {item.price}</b></button>)}</div><label>MANDATORY CARE PLAN</label><div className="wael-selected-care">{selectedCare} · EGP {care.find(x => x.name === selectedCare)?.price}</div><div className="wael-summary-total"><span>Selected website package</span><b>EGP {chosen.price}</b></div><a className="wael-send" href={"mailto:work.station.neo@gmail.com?subject="+encodeURIComponent("Gabr Academy — SAT English Website Proposal")+"&body="+mailBody} onClick={() => setSent(true)}>Send proposal enquiry <ArrowUpRight size={16}/></a><p>{sent ? "Your email app should open with the proposal details ready." : "Your email app will open with your selected options pre-filled."}</p></div></div><footer className="wael-footer"><a href="#wael-top" className="wael-brand"><span className="wael-mark">G<span>.</span></span><span><b>GABR ACADEMY</b><small>SAT ENGLISH</small></span></a><span>PREPARED WITH CARE BY VELTRIX®</span><span>© 2026</span></footer></section>
  </main>;
}
