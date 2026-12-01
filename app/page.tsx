"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, BrainCircuit, Check,
  ChevronDown, Clock3, Compass, GraduationCap, Layers3,
  Menu, MessageCircle, Play, ShieldCheck, Sparkles, Target, X, Zap,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import LiveChat from "@/components/LiveChat";
import FrontendPolish from "@/components/FrontendPolish";

const packages = [
  {
    name: "Starter",
    price: "25,000",
    oldPrice: null,
    note: "One-time payment",
    description: "A strong digital home for your SAT Math teaching.",
    features: ["Custom-designed SAT Math website", "Course and lesson presentation", "Student enquiry form", "Responsive mobile experience", "Essential content pages"],
    featured: false,
  },
  {
    name: "Professional",
    price: "35,000",
    oldPrice: "45,000",
    note: "One-time payment",
    description: "A complete learning experience built around your teaching.",
    features: ["Everything in Starter", "Student accounts and dashboard concept", "Structured course library", "Practice and assessment experience", "Progress-focused student journey", "More advanced interactions"],
    featured: true,
  },
  {
    name: "Elite",
    price: "55,000",
    oldPrice: "65,000",
    note: "One-time payment",
    description: "The full platform vision, ready to grow with your academy.",
    features: ["Everything in Professional", "Advanced learning dashboard", "Expanded practice experience", "Teacher-side content management concept", "Priority design refinement", "Scalable platform architecture"],
    featured: false,
  },
];

const careOptions = [
  { name: "Monthly Care", cadence: "Every month", price: "9,000", oldPrice: null, detail: "Ongoing monthly support and care." },
  { name: "Bi-monthly Care", cadence: "Every 2 months", price: "17,000", oldPrice: null, detail: "A scheduled care cycle every two months." },
  { name: "Quarterly Care", cadence: "Every 3 months", price: "24,000", oldPrice: null, detail: "A scheduled care cycle every three months." },
];

const features = [
  { icon: BookOpen, number: "01", title: "A clear course journey", text: "Organise SAT Math topics into a guided path, so students always know what to study next." },
  { icon: Target, number: "02", title: "Practice with purpose", text: "Bring topic-based exercises, timed practice, and focused review into one consistent experience." },
  { icon: BrainCircuit, number: "03", title: "Progress that makes sense", text: "Give students a simple view of their learning activity, strengths, and areas to revisit." },
  { icon: GraduationCap, number: "04", title: "A teacher-first platform", text: "Keep the teaching experience in your hands, with a clear space for managing learning content." },
];

const faqs = [
  ["Is this platform only for SAT Math?", "Yes. The entire concept is focused on SAT Mathematics, from the course structure to practice and progress."],
  ["Are the website package prices one-time?", "The website build price is a one-time payment. A Care plan is also required and is billed separately on the selected recurring schedule."],
  ["Is a Care plan required?", "Yes. Every website package includes a mandatory Care plan. You can choose monthly, every 2 months, or every 3 months. Each plan includes up to 4 hours of maintenance work per month."],
  ["Can the platform grow later?", "The proposed architecture is designed to allow additional lessons, practice content, student features, and teacher tools as the learning platform evolves."],
];

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const [visible, setVisible] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={elementRef} className={`reveal ${visible ? "is-visible" : ""} ${className}`} style={{ animationDelay: `${delay}s` }}>{children}</div>;
}

export default function Home() {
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


  const [selectedPackage, setSelectedPackage] = useState("Professional");
  const [selectedCare, setSelectedCare] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formState, setFormState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [formMessage, setFormMessage] = useState("");

  const scrollToContact = (name?: string) => {
    if (name) setSelectedPackage(name);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState("loading");
    setFormMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const chosen = packages.find((item) => item.name === selectedPackage);
    if (!selectedCare) {
      setFormState("error");
      setFormMessage("Please choose a Care plan to continue. A Care plan is required with every website package.");
      return;
    }
    if (!supabase) {
      setFormState("error");
      setFormMessage("The enquiry form is not connected yet. Please contact the team directly.");
      return;
    }
    const inquiryId = crypto.randomUUID();
    const { error } = await supabase.from("sat_proposal_inquiries").insert({
      id: inquiryId,
      full_name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      phone: String(form.get("phone") || "").trim() || null,
      selected_package: selectedPackage,
      package_price: Number(chosen?.price.replaceAll(",", "") || 0),
      care_interval: selectedCare,
      message: String(form.get("message") || "").trim() || null,
    });
    if (error) {
      console.error("SAT proposal enquiry insert failed:", error);
      setFormState("error");
      setFormMessage("We couldn't send your enquiry. Please try again in a moment.");
      return;
    }
    const syncResponse = await fetch("/api/clientflow-enquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        inquiry_id: inquiryId,
        source_name: "Abdullah Khaled SAT Math",
        name: String(form.get("name") || "").trim(),
        email: String(form.get("email") || "").trim(),
        phone: String(form.get("phone") || "").trim(),
        message: [
          String(form.get("message") || "").trim(),
          "Selected website package: " + selectedPackage + " (EGP " + (chosen?.price || "0") + ")",
          "Required care plan: " + selectedCare,
        ].filter(Boolean).join("\n"),
      }),
    }).catch(() => null);
    const syncedToClientflow = Boolean(syncResponse?.ok);
    if (!syncedToClientflow) console.error("Enquiry saved locally, but Clientflow sync is pending.");

    const { error: notificationError } = await supabase.functions.invoke("sat-proposal-notify", {
      body: { inquiry_id: inquiryId },
    });
    if (notificationError) {
      console.error("Enquiry saved, but email notification could not be sent.", notificationError);
    }
    setFormState("success");
    setFormMessage(syncedToClientflow
      ? "Your enquiry has been received and added to the shared workspace. Thank you — we'll be in touch."
      : "Your enquiry has been received. Our team will be in touch; shared workspace sync is still being configured.");
    formElement.reset();
  }

  return (
    <>
      {introVisible && (
        <div className={introLeaving ? "cinematic-intro intro-leaving" : "cinematic-intro"} role="status" aria-label="Introducing Mr. Abdullah Khaled">
          <div className="intro-grain" />
          <div className="intro-grid" />
          <div className="intro-topline">
            <span className="intro-brand">AK<span>.</span></span>
            <span className="intro-edition">SAT MATHEMATICS <i /> A PERSONAL LEARNING EXPERIENCE</span>
            <button className="intro-skip" onClick={skipIntro}>SKIP INTRO <ArrowUpRight size={13} /></button>
          </div>
          <div className="intro-orbit intro-orbit-a" />
          <div className="intro-orbit intro-orbit-b" />
          <div className="intro-orbit intro-orbit-c" />
          <div className="intro-math intro-math-one">∑</div>
          <div className="intro-math intro-math-two">π</div>
          <div className="intro-math intro-math-three">ƒ(x)</div>
          <div className="intro-center">
            <div className="intro-monogram"><span>A</span><span>K</span><i /></div>
            <p className="intro-overline">A PERSONAL WELCOME FOR</p>
            <h1>WELCOME,<br /><em>MR. ABDULLAH KHALED</em></h1>
            <div className="intro-rule"><i /></div>
            <p className="intro-tagline">YOUR SAT MATHEMATICS<br /><span>JOURNEY STARTS HERE.</span></p>
          </div>
          <div className="intro-bottomline">
            <span>CLARITY IN EVERY CONCEPT</span>
            <span className="intro-progress"><i /></span>
            <span>01 — 04</span>
          </div>
        </div>
      )}
      <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Abdullah Khaled home">
          <span className="brand-mark">AK<span>.</span></span>
          <span className="brand-copy"><strong>ABDULLAH KHALED</strong><small>SAT MATHEMATICS</small></span>
        </a>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          <a href="#vision" onClick={() => setMenuOpen(false)}>The vision</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>Experience</a>
          <a href="#packages" onClick={() => setMenuOpen(false)}>Packages</a>
          <a href="#care" onClick={() => setMenuOpen(false)}>Care plan</a>
        </nav>
        <button className="header-cta" onClick={() => scrollToContact()}>Let&apos;s talk <ArrowUpRight size={16} /></button>
        <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid" />
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="eyebrow light hero-enter" style={{ animationDelay: ".15s" }}><span className="eyebrow-dot" /> A DIGITAL EXPERIENCE BY VELTRIX</div>
          <h1 className="hero-enter" style={{ animationDelay: ".25s" }}>Welcome,<br /><em>Mr. Abdullah Khaled.</em></h1>
          <p className="hero-lede hero-enter" style={{ animationDelay: ".55s" }}>Your teaching deserves a platform of its own. A focused SAT Math experience designed to turn ambitious students into confident problem-solvers.</p>
          <div className="hero-actions hero-enter" style={{ animationDelay: ".7s" }}>
            <button className="button button-lime" onClick={() => scrollToContact()}>Explore the proposal <ArrowUpRight size={17} /></button>
            <a className="text-link light-link" href="#vision"><span className="play-icon"><Play size={12} fill="currentColor" /></span> Discover the vision</a>
          </div>
          <div className="hero-meta hero-enter" style={{ animationDelay: ".95s" }}>
            <span><b>01</b> PERSONAL BRAND</span><span><b>02</b> SAT MATH ONLY</span><span><b>03</b> BUILT TO GROW</span>
          </div>
        </div>
        <div className="hero-art hero-art-enter">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="math-card math-card-top"><span>FUNCTIONS</span><strong>f(x) = ax² + bx + c</strong><small>ADVANCED MATH</small></div>
          <div className="math-core"><div className="core-inner"><span>∑</span><small>THINK IN<br />SOLUTIONS</small></div></div>
          <div className="math-card math-card-bottom"><span>PROBLEM SOLVING</span><strong>√ 144 = 12</strong><small>BUILD YOUR CONFIDENCE</small></div>
          <div className="floating-symbol symbol-a">π</div><div className="floating-symbol symbol-b">θ</div><div className="floating-symbol symbol-c">∫</div>
          <div className="art-caption"><span className="caption-line" /> THE POWER OF UNDERSTANDING</div>
        </div>
        <a href="#vision" className="scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a>
      </section>

      <section className="intro section-pad" id="vision">
        <Reveal><div className="section-kicker"><span>01 / THE OPPORTUNITY</span><i /></div></Reveal>
        <div className="intro-layout">
          <Reveal className="intro-heading"><h2>Great teaching.<br /><em>A better way to learn.</em></h2></Reveal>
          <Reveal delay={.12} className="intro-copy"><p className="large-copy">Students don&apos;t just need more lessons. They need a learning environment that gives every concept a place, every practice session a purpose, and every improvement a direction.</p><p>We envision a dedicated SAT Mathematics platform built around your teaching style — a polished digital home where students can learn, practise, and see how far they&apos;ve come.</p><a href="#experience" className="inline-link">See what we have in mind <ArrowRight size={16} /></a></Reveal>
        </div>
        <div className="statement-band"><span>THE IDEA</span><p>Make the path to a stronger SAT Math score feel <em>clear, focused, and achievable.</em></p><Sparkles size={26} /></div>
      </section>

      <section className="experience section-pad" id="experience">
        <div className="experience-top">
          <Reveal><div className="section-kicker light"><span>02 / THE EXPERIENCE</span><i /></div><h2>One platform.<br /><em>Every step forward.</em></h2></Reveal>
          <Reveal delay={.12}><p className="section-side-copy">A connected experience that supports the full student journey — from the first lesson to the final practice review.</p></Reveal>
        </div>
        <Reveal className="dashboard-shell">
          <div className="dashboard-topbar"><div className="window-dots"><i /><i /><i /></div><span>STUDENT SPACE / OVERVIEW</span><span className="live-pill"><i /> CONCEPT PREVIEW</span></div>
          <div className="dashboard">
            <aside className="dash-sidebar"><div className="dash-logo">AK<span>.</span></div><div className="dash-nav active"><Layers3 size={15} /> Overview</div><div className="dash-nav"><BookOpen size={15} /> My courses</div><div className="dash-nav"><Target size={15} /> Practice</div><div className="dash-nav"><Compass size={15} /> My progress</div><div className="dash-sidebar-bottom">SAT MATH<br /><small>LEARNING SPACE</small></div></aside>
            <div className="dash-main"><div className="dash-welcome"><div><small>MONDAY, 09:41 AM</small><h3>Good morning, Alex <span>✦</span></h3><p>Ready to make today count?</p></div><div className="avatar">A</div></div>
              <div className="dash-stats"><div><span>STUDY STREAK</span><strong>08 <small>days</small></strong><i className="stat-line" /></div><div><span>LESSONS DONE</span><strong>24 <small>/ 32</small></strong><i className="stat-line wide" /></div><div><span>PRACTICE SCORE</span><strong>86<small>%</small></strong><i className="stat-line almost" /></div></div>
              <div className="dash-lower"><div className="dash-course"><div className="dash-card-head"><span>CONTINUE LEARNING</span><small>VIEW ALL ↗</small></div><div className="course-visual"><span>UNIT 03 / ADVANCED MATH</span><b>Functions<br />& equations</b><div className="course-shape">ƒ</div></div><div className="course-progress"><span>YOUR PROGRESS</span><b>68%</b></div><div className="progress-track"><i /></div><div className="course-footer">12 lessons <span>Continue <ArrowRight size={13} /></span></div></div>
                <div className="dash-activity"><div className="dash-card-head"><span>WEEKLY ACTIVITY</span><small>THIS WEEK</small></div><div className="activity-chart">{[35,56,43,78,60,92,49].map((h,i)=><div className="chart-column" key={i}><i style={{height:h+"%"}} className={i===5?"highlight":""}/><small>{["M","T","W","T","F","S","S"][i]}</small></div>)}</div><div className="activity-note"><span className="activity-dot" /> You&apos;re building a great habit.</div></div></div>
            </div>
          </div>
        </Reveal>
        <div className="feature-grid">{features.map((feature,i)=><Reveal key={feature.number} delay={i*.07} className="feature-item"><div className="feature-icon"><feature.icon size={20} strokeWidth={1.6} /></div><span className="feature-number">{feature.number}</span><h3>{feature.title}</h3><p>{feature.text}</p></Reveal>)}</div>
        <p className="concept-note"><span>*</span> Dashboard shown for visual direction only. Final functionality and scope will follow the selected package.</p>
      </section>

      <section className="curriculum section-pad">
        <Reveal><div className="section-kicker"><span>03 / THE LEARNING PATH</span><i /></div><h2>Built around the<br /><em>SAT Math blueprint.</em></h2><p className="curriculum-intro">A structured curriculum that makes complex ideas easier to approach — and easier to master.</p></Reveal>
        <div className="topic-list">
          {[["01","Algebra","Linear equations, systems, and expressions","A"],["02","Advanced Math","Quadratics, functions, and nonlinear equations","ƒ"],["03","Problem-Solving & Data Analysis","Ratios, percentages, statistics, and data","∑"],["04","Geometry & Trigonometry","Shapes, measurement, angles, and trigonometric relationships","△"]].map((topic,i)=><Reveal key={topic[0]} delay={i*.06} className="topic-row"><span className="topic-index">{topic[0]}</span><div><h3>{topic[1]}</h3><p>{topic[2]}</p></div><span className="topic-symbol">{topic[3]}</span><ArrowUpRight className="topic-arrow" size={20} /></Reveal>)}
        </div>
      </section>

      <section className="packages section-pad" id="packages">
        <Reveal><div className="section-kicker light"><span>04 / INVESTMENT</span><i /></div><div className="package-heading"><h2>The right foundation<br /><em>for your next chapter.</em></h2><p>Choose the level of experience you want to create. Every website package is a one-time build investment.</p></div></Reveal>
        <div className="package-grid">{packages.map((item,i)=><Reveal key={item.name} delay={i*.09} className={item.featured?"package-card package-featured":"package-card"}><div className="package-top"><span>{item.name.toUpperCase()}</span>{item.featured&&<span className="popular-tag">MOST COMPLETE</span>}</div><p className="package-desc">{item.description}</p><div className="package-price">{item.oldPrice&&<del>EGP {item.oldPrice}</del>}<strong><small>EGP</small> {item.price}</strong><span>{item.note}</span></div><div className="package-rule" /><ul>{item.features.map((feature)=><li key={feature}><Check size={15} />{feature}</li>)}</ul><button className={item.featured?"button button-lime package-button":"button button-outline package-button"} onClick={()=>scrollToContact(item.name)}>Choose {item.name} <ArrowUpRight size={16} /></button></Reveal>)}</div>
        <div className="package-footnote"><ShieldCheck size={17} /><span>All package prices are in EGP. Domain and hosting are included free with the selected offer. Final scope is confirmed before work begins.</span></div>
      </section>

      <section className="care section-pad" id="care">
        <Reveal><div className="section-kicker"><span>05 / AFTER LAUNCH</span><i /></div><div className="care-heading"><div><h2>Good websites<br /><em>keep getting better.</em></h2></div><p>Keep your platform cared for after launch with a maintenance rhythm that fits the way you work. A Care plan is required with every website package and is billed separately from the one-time build fee.</p></div></Reveal>
        <div className="care-grid">{careOptions.map((care,i)=><Reveal key={care.name} delay={i*.08} className={i===0?"care-card care-card-featured":"care-card"}><div className="care-icon">{i===0?<Zap size={21}/>:i===1?<Clock3 size={21}/>:<ShieldCheck size={21}/>}</div><span className="care-cycle">{care.cadence.toUpperCase()}</span><h3>{care.name}</h3><p>{care.detail}</p><div className="care-price">{care.oldPrice&&<del>EGP {care.oldPrice}</del>}{care.price?<strong>EGP {care.price}</strong>:<strong className="quote-price">Request a quote</strong>}<small>{care.price?"Recurring · every month":"Recurring service"}</small></div><button className="care-select" onClick={()=>{setSelectedCare(care.cadence);scrollToContact();}}>Select this care plan <ArrowUpRight size={15}/></button></Reveal>)}</div>
        <p className="care-note">Every Care plan includes up to 4 hours of maintenance work per month, covering routine updates, minor content changes, bug fixes, and general website upkeep. Unused hours do not roll over. New pages, major features, redesigns, and substantial integrations are quoted separately. Monthly Care is EGP 9,000; Bi-monthly Care is EGP 17,000 per 2 months; Quarterly Care is EGP 24,000 per 3 months. Domain and hosting renewals and paid third-party services are billed separately unless agreed otherwise.</p>
      </section>

      <section className="process section-pad">
        <Reveal><div className="section-kicker light"><span>06 / HOW WE BUILD</span><i /></div><h2>A thoughtful process.<br /><em>A result with purpose.</em></h2></Reveal>
        <div className="process-steps">{[["01","Understand","We align on your teaching style, audience, and the learning experience you want to deliver."],["02","Design","We shape the visual identity, page structure, and student journey around your goals."],["03","Build","We develop the selected experience with responsive design and a clear technical foundation."],["04","Launch & support","We review together, prepare the launch, and continue with your selected Care plan."]].map((step,i)=><Reveal key={step[0]} delay={i*.07} className="process-step"><span>{step[0]}</span><div className="process-connector" /><h3>{step[1]}</h3><p>{step[2]}</p></Reveal>)}</div>
      </section>

      <section className="faq section-pad">
        <Reveal><div className="section-kicker"><span>07 / GOOD TO KNOW</span><i /></div><div className="faq-layout"><h2>A few things<br /><em>you might ask.</em></h2><div className="faq-list">{faqs.map(([q,a],i)=><div className={openFaq===i?"faq-item faq-open":"faq-item"} key={q}><button onClick={()=>setOpenFaq(openFaq===i?null:i)}><span>{q}</span><ChevronDown size={19}/></button>{openFaq===i&&<p>{a}</p>}</div>)}</div></div></Reveal>
      </section>

      <section className="contact section-pad" id="contact">
        <div className="contact-glow" />
        <div className="contact-layout">
          <Reveal className="contact-copy"><div className="section-kicker light"><span>08 / YOUR NEXT STEP</span><i /></div><h2>Let&apos;s make<br /><em>your vision real.</em></h2><p>A great learning platform starts with a conversation. Tell us what you have in mind, and we&apos;ll take it from there.</p><div className="contact-promise"><MessageCircle size={18}/><span>Personal, clear, and built around your goals.</span></div></Reveal>
          <Reveal delay={.12} className="contact-form-wrap"><form className="contact-form" onSubmit={handleSubmit}><div className="form-heading"><span>START A CONVERSATION</span><p>Share a few details and we&apos;ll follow up.</p></div><label>Your name<input name="name" placeholder="Full name" required minLength={2}/></label><div className="form-two"><label>Email address<input type="email" name="email" placeholder="you@example.com" required/></label><label>Phone / WhatsApp<input name="phone" type="tel" placeholder="+20"/></label></div><label>Website package<select value={selectedPackage} onChange={(e)=>setSelectedPackage(e.target.value)}>{packages.map((item)=><option key={item.name} value={item.name}>{item.name} — EGP {item.price}</option>)}</select></label><label>Care plan <span className="optional-label">REQUIRED</span><select required value={selectedCare} onChange={(e)=>setSelectedCare(e.target.value)}><option value="">Choose a Care plan</option>{careOptions.map((care)=><option key={care.name} value={care.cadence}>{care.name} — {care.cadence}</option>)}</select></label><label>Anything else we should know?<textarea name="message" placeholder="Tell us about your goals..." rows={3}/></label><button type="submit" className="button button-lime submit-button" disabled={formState==="loading"}>{formState==="loading"?"Sending...":"Send my enquiry"} <ArrowUpRight size={17}/></button>{formMessage&&<p className={formState==="success"?"form-feedback success":"form-feedback error"}>{formMessage}</p>}<small className="privacy-note">Your details are used only to respond to this enquiry.</small></form></Reveal>
        </div>
      </section>

      <footer className="footer"><a className="brand footer-brand" href="#top"><span className="brand-mark">AK<span>.</span></span><span className="brand-copy"><strong>ABDULLAH KHALED</strong><small>SAT MATHEMATICS</small></span></a><p>Clarity in every concept. Confidence in every question.</p><div><span>DESIGNED & DEVELOPED BY</span><strong>VELTRIX<span>®</span></strong><a className="admin-footer-link" href="/admin">Admin Login</a></div><small className="copyright">© {new Date().getFullYear()} Abdullah Khaled. All rights reserved.</small></footer>
      <LiveChat />
      <FrontendPolish />
      </main>
    </>
  );
}
