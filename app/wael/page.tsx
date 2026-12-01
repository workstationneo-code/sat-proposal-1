"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, GraduationCap, Menu, MessageCircle, PenLine, Target, X, Zap, Clock3, Trophy, ChevronRight, RotateCcw } from "lucide-react";

const packages = [
  { name: "Starter", price: "25,000", intro: "A polished digital home for Gabr Academy.", features: ["Custom SAT English website", "Course and lesson presentation", "Student enquiry form", "Mobile-first responsive design", "Essential academy pages"] },
  { name: "Professional", price: "35,000", intro: "A richer learning experience for ambitious students.", features: ["Everything in Starter", "Student dashboard experience", "Organised lesson library", "Practice and assessment areas", "Progress-focused student journey", "Enhanced interactions"], featured: true },
  { name: "Elite", price: "55,000", intro: "A more complete digital learning platform.", features: ["Everything in Professional", "Advanced dashboard experience", "Expanded practice environment", "Teacher-side content tools concept", "Priority design refinement", "Scalable platform foundation"] },
];
const care = [
  { name: "Monthly Care", cadence: "Every month", price: "4,500", detail: "Ongoing monthly support and website care." },
  { name: "Bi-monthly Care", cadence: "Every 2 months", price: "7,500", detail: "A scheduled care cycle every two months." },
  { name: "Quarterly Care", cadence: "Every 3 months", price: "10,500", detail: "A scheduled care cycle every three months." },
];
const topics = ["Reading comprehension", "Craft and structure", "Information and ideas", "Standard English conventions", "Expression of ideas", "Rhetorical synthesis"];

export default function WaelProposal() {
  const [introVisible, setIntroVisible] = useState(true);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [demoTab, setDemoTab] = useState<"lesson" | "practice" | "progress">("lesson");
  const [demoRole, setDemoRole] = useState<"student" | "teacher" | "admin" | "developer">("student");
  const [demoNotice, setDemoNotice] = useState("");
  const [demoTask, setDemoTask] = useState("SAT Reading: Main Idea");
  const [devTasks, setDevTasks] = useState([true, false, false]);
  const [demoAnswer, setDemoAnswer] = useState<number | null>(null);
  const [demoChecked, setDemoChecked] = useState(false);
  const [demoCompleted, setDemoCompleted] = useState(false);
  const demoCorrect = demoAnswer === 1;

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
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const chosen = packages.find((item) => item.name === selected)!;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || submitState === "loading") {
      if (!supabase) {
        setSubmitState("error");
        setSubmitMessage("The enquiry form is temporarily unavailable. Please try again later.");
      }
      return;
    }

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const whatsapp = String(form.get("whatsapp") || "").trim();
    const visitorMessage = String(form.get("message") || "").trim();

    if (!name || !email) {
      setSubmitState("error");
      setSubmitMessage("Please enter your name and email address.");
      return;
    }

    setSubmitState("loading");
    setSubmitMessage("");
    const carePrice = Number(care.find((item) => item.name === selectedCare)?.price.replaceAll(",", "") || 0);
    const message = [
      "Gabr Academy — SAT English Website Proposal",
      "Website package: " + selected + " (EGP " + chosen.price + ")",
      "Care plan: " + selectedCare + " (EGP " + carePrice.toLocaleString("en-EG") + ")",
      visitorMessage ? "Message: " + visitorMessage : "",
    ].filter(Boolean).join("\\n");

    const inquiryId = crypto.randomUUID();
    const { error } = await supabase.from("leads").insert({
      id: inquiryId,
      name,
      email,
      whatsapp: whatsapp || null,
      package_name: selected,
      development_price: "EGP " + chosen.price,
      project_price: Number(chosen.price.replaceAll(",", "")),
      care_plan: selectedCare,
      care_price: carePrice,
      service_type: "Website proposal",
      concept_name: "Gabr Academy — SAT English",
      source_site: "Gabr Academy",
      message,
      status: "New",
    });

    if (error) {
      console.error("Gabr Academy enquiry submission failed:", error);
      setSubmitState("error");
      setSubmitMessage("We couldn't send your enquiry. Please try again in a moment.");
      return;
    }

    const syncResponse = await fetch("/api/clientflow-enquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        inquiry_id: inquiryId,
        source_name: "Gabr Academy SAT English",
        name,
        email,
        phone: whatsapp,
        message,
      }),
    }).catch(() => null);
    const syncedToClientflow = Boolean(syncResponse?.ok);
    if (!syncedToClientflow) console.error("Gabr Academy enquiry saved locally, but Clientflow sync is pending.");

    setSubmitState("success");
    setSubmitMessage(syncedToClientflow
      ? "Your enquiry has been sent successfully. The Veltrix team will be in touch soon."
      : "Your enquiry has been saved. The team will be in touch; central workspace sync is still being configured.");
    formElement.reset();
  }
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
        <a href="#wael-vision" onClick={() => setMenuOpen(false)}>The vision</a><a href="#wael-learning" onClick={() => setMenuOpen(false)}>Learning</a><a href="#wael-demo" onClick={() => setMenuOpen(false)}>Live demo</a><a href="#wael-packages" onClick={() => setMenuOpen(false)}>Packages</a><a href="#wael-care" onClick={() => setMenuOpen(false)}>Care plan</a>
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

    <section className="wael-demo-section" id="wael-demo">
      <div className="wael-section-kicker"><i/> TRY THE STUDENT EXPERIENCE</div>
      <div className="wael-demo-heading"><div><p className="wael-demo-eyebrow">GABR ACADEMY · INTERACTIVE PREVIEW</p><h2>Step inside the<br/><em>learning experience.</em></h2></div><p>This is a working sample of how a Gabr Academy student could learn, practise, and track progress. Explore the lesson, answer the SAT-style question, and see the result instantly.</p></div>
      <div className="wael-full-demo-cta">
        <div className="wael-full-demo-copy"><span className="wael-full-demo-label"><i/> INTERACTIVE PLATFORM PREVIEW</span><h3>Don’t just read the proposal.<br/><em>Explore the academy.</em></h3><p>Step into the full Gabr Academy experience and explore four dedicated workspaces.</p><div className="wael-full-demo-roles"><span>STUDENT</span><span>TEACHER</span><span>ADMIN</span><span>DEVELOPER</span></div></div>
        <a className="wael-full-demo-button" href="/wael-demo">Explore the full demo <ArrowUpRight size={19}/></a>
      </div>
      <div className="wael-role-switcher"><span>CHOOSE A DASHBOARD</span>{(["student", "teacher", "admin", "developer"] as const).map((role) => <button key={role} className={demoRole === role ? "active" : ""} onClick={() => setDemoRole(role)}>{role.charAt(0).toUpperCase() + role.slice(1)} dashboard</button>)}</div>
      {demoRole === "student" && <div className="wael-demo-app">
        <aside className="wael-demo-sidebar">
          <div className="wael-demo-logo"><b>G<span>.</span></b><small>GABR ACADEMY</small></div>
          <div className="wael-demo-student"><span>STUDENT PREVIEW</span><b>Welcome back, Alex</b><small>SAT ENGLISH · DEMO ACCOUNT</small></div>
          <button className={demoTab === "lesson" ? "active" : ""} onClick={() => setDemoTab("lesson")}><BookOpen size={16}/> Lesson library</button>
          <button className={demoTab === "practice" ? "active" : ""} onClick={() => setDemoTab("practice")}><PenLine size={16}/> Practice room</button>
          <button className={demoTab === "progress" ? "active" : ""} onClick={() => setDemoTab("progress")}><Trophy size={16}/> My progress</button>
          <div className="wael-demo-side-foot">A SAMPLE STUDENT WORKSPACE<br/>DESIGNED FOR GABR ACADEMY</div>
        </aside>
        <div className="wael-demo-main">
          <div className="wael-demo-top"><div><span>MY LEARNING SPACE</span><b>Reading & Writing</b></div><div className="wael-demo-status"><i/> DEMO IS ACTIVE</div></div>
          {demoTab === "lesson" && <div className="wael-demo-content">
            <div className="wael-demo-breadcrumb">COURSE / READING / CRAFT AND STRUCTURE</div>
            <div className="wael-demo-title-row"><div><span className="wael-demo-pill">LESSON 03 · 8 MIN READ</span><h3>How authors shape meaning</h3><p>Learn to identify an author’s purpose, tone, and the role of a specific phrase.</p></div><div className="wael-demo-lesson-icon"><BookOpen size={28}/></div></div>
            <div className="wael-demo-reading"><span>READ THE EXCERPT</span><p>When the city introduced its new public gardens, the project was described as a simple improvement to the urban landscape. Yet the gardens soon became something more: places where neighbours met, local artists displayed their work, and children discovered the natural world just beyond their doorsteps.</p><p>The transformation was not the result of grand architecture, but of the everyday activities the spaces made possible.</p></div>
            <div className="wael-demo-tip"><b>KEY STRATEGY</b><p>Look beyond what a passage says. Ask why the author included a detail and how it supports the central idea.</p></div>
            <button className="wael-demo-primary" onClick={() => setDemoTab("practice")}>Go to practice <ChevronRight size={16}/></button>
          </div>}
          {demoTab === "practice" && <div className="wael-demo-content">
            <div className="wael-demo-breadcrumb">COURSE / PRACTICE ROOM / QUESTION 01</div>
            <div className="wael-demo-question-meta"><span className="wael-demo-pill">SAT-STYLE PRACTICE</span><span><Clock3 size={14}/> UNT​IMED DEMO</span></div>
            <h3 className="wael-demo-question">Which choice best describes the main purpose of the passage?</h3>
            <div className="wael-demo-options">
              {["To argue that public gardens should replace urban buildings.","To illustrate how a public space can develop a broader community role.","To compare the cost of different city improvement projects.","To explain why local artists prefer outdoor exhibitions."].map((answer, index) => <button key={answer} disabled={demoChecked} className={demoAnswer === index ? "chosen" : ""} onClick={() => setDemoAnswer(index)}><span>{String.fromCharCode(65 + index)}</span>{answer}{demoChecked && index === 1 && <Check size={16}/>}</button>)}
            </div>
            {!demoChecked ? <button className="wael-demo-primary" disabled={demoAnswer === null} onClick={() => {setDemoChecked(true); if (demoAnswer === 1) setDemoCompleted(true);}}>Check my answer <ArrowRight size={16}/></button> : <div className={demoCorrect ? "wael-demo-feedback correct" : "wael-demo-feedback"}><b>{demoCorrect ? "That’s correct — well done!" : "Not quite. Let’s learn from it."}</b><p>The passage explains how the gardens became places for community activities, showing a broader role beyond their original purpose. Choice B captures that central idea.</p><button onClick={() => {setDemoAnswer(null);setDemoChecked(false);}}>Try again <RotateCcw size={14}/></button></div>}
          </div>}
          {demoTab === "progress" && <div className="wael-demo-content">
            <div className="wael-demo-breadcrumb">MY LEARNING SPACE / PROGRESS</div><h3 className="wael-demo-question">Your learning at a glance.</h3>
            <div className="wael-demo-progress-grid"><div><span>LESSONS VIEWED</span><b>1</b><small>Sample activity</small></div><div><span>PRACTICE ANSWERED</span><b>{demoChecked ? "1" : "0"}</b><small>In this demo session</small></div><div><span>CORRECT ANSWERS</span><b>{demoCompleted ? "1" : "0"}</b><small>{demoCompleted ? "Great work!" : "Keep practising"}</small></div></div>
            <div className="wael-demo-progress-card"><div><b>Craft and Structure</b><span>{demoCompleted ? "COMPLETED" : "IN PROGRESS"}</span></div><i><u style={{width: demoCompleted ? "100%" : demoChecked ? "65%" : "35%"}}/></i><p>{demoCompleted ? "You completed this sample practice question. Keep going!" : "Finish the practice question to complete this sample activity."}</p></div>
            <button className="wael-demo-primary" onClick={() => {setDemoTab("practice");setDemoAnswer(null);setDemoChecked(false);}}>Continue practising <ArrowRight size={16}/></button>
          </div>}
        </div>
      </div>}
      {demoRole !== "student" && <div className="wael-role-dashboard">
        <div className="wael-role-top"><span>GABR ACADEMY · DEMO WORKSPACE</span><h3>{demoRole === "admin" ? "Academy control centre" : demoRole === "teacher" ? "Teacher workspace" : "Developer workspace"}</h3><p>Explore a role-specific preview with sample academy information.</p></div>
        <div className="wael-role-metrics"><div><small>{demoRole === "admin" ? "ACTIVE STUDENTS" : demoRole === "teacher" ? "MY STUDENTS" : "PLATFORM MODULES"}</small><b>{demoRole === "developer" ? "8" : "128"}</b><span>Sample dashboard data</span></div><div><small>{demoRole === "admin" ? "TEACHERS" : demoRole === "teacher" ? "ASSIGNMENTS" : "OPEN TASKS"}</small><b>{demoRole === "developer" ? devTasks.filter(x => !x).length : demoRole === "teacher" ? "5" : "8"}</b><span>Workspace overview</span></div><div><small>COURSES</small><b>6</b><span>SAT English programmes</span></div><div><small>COMPLETION</small><b>84%</b><span>Sample activity</span></div></div>
        {demoRole === "admin" && <div className="wael-role-card"><h4>Academy management</h4><p>Manage student access, teacher accounts, course activity, and academy announcements.</p><div className="wael-role-row"><b>Alex Morgan</b><span>Student · Active</span></div><div className="wael-role-row"><b>Sara Hassan</b><span>Teacher · Active</span></div><div className="wael-role-row"><b>Omar Ali</b><span>Student · Active</span></div><textarea value={demoNotice} onChange={e => setDemoNotice(e.target.value)} placeholder="Write an academy announcement..." /><button className="wael-demo-primary" disabled={!demoNotice.trim()} onClick={() => setDemoNotice("Announcement published in this demo preview.")}>Publish announcement <ArrowRight size={14}/></button></div>}
        {demoRole === "teacher" && <div className="wael-role-columns"><div className="wael-role-card"><h4>Create an assignment</h4><label>Assignment title</label><input value={demoTask} onChange={e => setDemoTask(e.target.value)} /><label>Class</label><select defaultValue="Group A"><option>Group A</option><option>Group B</option></select><button className="wael-demo-primary" onClick={() => setDemoNotice("Assignment published: " + demoTask)}>Publish assignment <ArrowRight size={14}/></button>{demoNotice.startsWith("Assignment") && <p className="wael-role-success">{demoNotice}</p>}</div><div className="wael-role-card"><h4>Teaching activity</h4><div className="wael-role-row"><b>Written responses</b><span>2 to review</span></div><div className="wael-role-row"><b>Weekly practice</b><span>Due today</span></div><div className="wael-role-row"><b>Reading strategies</b><span>Draft lesson</span></div></div></div>}
        {demoRole === "developer" && <div className="wael-role-card"><h4>Development checklist</h4>{["Authentication and access","Course and lesson modules","Assessment and grading tools"].map((task, i) => <label className="wael-dev-check" key={task}><input type="checkbox" checked={devTasks[i]} onChange={() => setDevTasks(old => old.map((v, j) => i === j ? !v : v))}/><span>{task}</span><small>{devTasks[i] ? "COMPLETE" : "IN PROGRESS"}</small></label>)}<h4>Service health</h4><div className="wael-role-row"><b>Frontend application</b><span>Operational</span></div><div className="wael-role-row"><b>API and database</b><span>Demo status</span></div></div>}
        <div className="wael-role-disclaimer">Sample records and simulated actions only. No real user accounts, messages, database, or deployment controls are connected.</div>
      </div>}
      <p className="wael-demo-disclaimer">Interactive front-end demonstration · Sample content and progress only · No real student account or personal data is used.</p>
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
    <section className="wael-contact" id="wael-contact"><div className="wael-section-kicker light"><i/> THE NEXT STEP</div><div className="wael-contact-grid"><div><h2>Let’s build<br/>something <em>meaningful.</em></h2><p>Choose your preferred website package and Care plan, then send an enquiry to start the conversation.</p><div className="wael-contact-detail"><MessageCircle size={17}/> A direct conversation. A clear plan. A better digital home for Gabr Academy.</div></div><form className="wael-enquiry" onSubmit={handleSubmit}><small>YOUR PROPOSAL SUMMARY</small><label>WEBSITE PACKAGE</label><div className="wael-choice-row">{packages.map(item => <button type="button" key={item.name} className={selected === item.name ? "active" : ""} onClick={() => setSelected(item.name)}>{item.name}<b>EGP {item.price}</b></button>)}</div><label>MANDATORY CARE PLAN</label><div className="wael-selected-care">{selectedCare} · EGP {care.find(x => x.name === selectedCare)?.price}</div><div className="wael-summary-total"><span>Selected website package</span><b>EGP {chosen.price}</b></div><div className="wael-enquiry-fields" style={{display:"grid",gap:12,marginTop:22}}><label style={{display:"grid",gap:6}}>YOUR NAME<input name="name" type="text" placeholder="Enter your name" required autoComplete="name" style={{width:"100%",padding:"13px 14px",border:"1px solid rgba(255,255,255,.2)",background:"rgba(255,255,255,.06)",color:"inherit",font:"inherit"}}/></label><label style={{display:"grid",gap:6}}>EMAIL ADDRESS<input name="email" type="email" placeholder="you@example.com" required autoComplete="email" style={{width:"100%",padding:"13px 14px",border:"1px solid rgba(255,255,255,.2)",background:"rgba(255,255,255,.06)",color:"inherit",font:"inherit"}}/></label><label style={{display:"grid",gap:6}}>WHATSAPP / PHONE <span style={{fontSize:11,opacity:.65}}>OPTIONAL</span><input name="whatsapp" type="tel" placeholder="Your phone number" autoComplete="tel" style={{width:"100%",padding:"13px 14px",border:"1px solid rgba(255,255,255,.2)",background:"rgba(255,255,255,.06)",color:"inherit",font:"inherit"}}/></label><label style={{display:"grid",gap:6}}>MESSAGE <span style={{fontSize:11,opacity:.65}}>OPTIONAL</span><textarea name="message" rows={3} placeholder="Tell us a little about what you need..." style={{width:"100%",padding:"13px 14px",border:"1px solid rgba(255,255,255,.2)",background:"rgba(255,255,255,.06)",color:"inherit",font:"inherit",resize:"vertical"}}/></label></div><button className="wael-send" type="submit" disabled={submitState === "loading"}>{submitState === "loading" ? "Sending enquiry…" : "Send proposal enquiry"} <ArrowUpRight size={16}/></button><p role="status" aria-live="polite">{submitMessage || "Your enquiry will be sent directly to the Veltrix admin inbox."}</p></form></div><footer className="wael-footer"><a href="#wael-top" className="wael-brand"><span className="wael-mark">G<span>.</span></span><span><b>GABR ACADEMY</b><small>SAT ENGLISH</small></span></a><span>PREPARED WITH CARE BY VELTRIX®</span><span>© 2026</span></footer></section>
  </main>;
}
