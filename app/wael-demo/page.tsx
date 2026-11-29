"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, BookOpen, Check, ChevronRight, ClipboardList, Code2,
  GraduationCap, LayoutDashboard, Megaphone, RotateCcw, ShieldCheck,
  Users, XCircle, Zap
} from "lucide-react";

type Role = "student" | "teacher" | "admin" | "developer";
type StudentTab = "lessons" | "practice" | "progress";
type Assignment = { id: number; title: string; group: string; status: string };
type Person = { id: number; name: string; role: string; status: string };

const initialAssignments: Assignment[] = [
  { id: 1, title: "Main Idea & Evidence", group: "SAT English · Group A", status: "Published" },
  { id: 2, title: "Punctuation checkpoint", group: "SAT English · Group B", status: "Draft" },
];
const initialPeople: Person[] = [
  { id: 1, name: "Alex Morgan", role: "Student", status: "Active" },
  { id: 2, name: "Sara Hassan", role: "Teacher", status: "Active" },
  { id: 3, name: "Omar Ali", role: "Student", status: "Active" },
  { id: 4, name: "Maya Ibrahim", role: "Student", status: "Pending" },
];
const tasks = ["Authentication and role permissions", "Course and lesson management", "Assignments and assessments", "Student progress reporting"];

export default function GabrAcademyDemo() {
  const [role, setRole] = useState<Role>("student");
  const [section, setSection] = useState("Overview");
  const navigation: Record<Role, string[]> = { student: ["Overview","My courses","Assignments","Practice room","Messages","My progress","Calendar"], teacher: ["Overview","My classes","Lesson library","Assignments","Assessments","Students","Messages","Reports"], admin: ["Overview","People","Courses","Enrolments","Announcements","Finance","Reports","Settings"], developer: ["Overview","Platform modules","Integrations","API & logs","Security","Deployments","Settings"] };
  const [section, setSection] = useState("Overview");
  const navigation: Record<Role, string[]> = {
    student: ["Overview", "My courses", "Assignments", "Practice room", "Messages", "My progress", "Calendar"],
    teacher: ["Overview", "My classes", "Lesson library", "Assignments", "Assessments", "Students", "Messages", "Reports"],
    admin: ["Overview", "People", "Courses", "Enrolments", "Announcements", "Finance", "Reports", "Settings"],
    developer: ["Overview", "Platform modules", "Integrations", "API & logs", "Security", "Deployments", "Settings"],
  };
  const [studentTab, setStudentTab] = useState<StudentTab>("lessons");
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [assignments, setAssignments] = useState(initialAssignments);
  const [people, setPeople] = useState(initialPeople);
  const [assignmentTitle, setAssignmentTitle] = useState("SAT Reading: Main Idea");
  const [assignmentGroup, setAssignmentGroup] = useState("Group A");
  const [personName, setPersonName] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [publishedAnnouncements, setPublishedAnnouncements] = useState<string[]>([]);
  const [completedTasks, setCompletedTasks] = useState([true, false, false, false]);
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("gabr-academy-demo-v1");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.assignments)) setAssignments(data.assignments);
        if (Array.isArray(data.people)) setPeople(data.people);
        if (Array.isArray(data.publishedAnnouncements)) setPublishedAnnouncements(data.publishedAnnouncements);
        if (Array.isArray(data.completedTasks)) setCompletedTasks(data.completedTasks);
        if (typeof data.correctCount === "number") setCorrectCount(data.correctCount);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("gabr-academy-demo-v1", JSON.stringify({ assignments, people, publishedAnnouncements, completedTasks, correctCount }));
  }, [loaded, assignments, people, publishedAnnouncements, completedTasks, correctCount]);

  const correct = answer === 1;
  const completion = useMemo(() => Math.round((completedTasks.filter(Boolean).length / tasks.length) * 100), [completedTasks]);

  function publishAssignment() {
    if (!assignmentTitle.trim()) return;
    setAssignments((current) => [{ id: Date.now(), title: assignmentTitle.trim(), group: "SAT English · " + assignmentGroup, status: "Published" }, ...current]);
    setNotice("Assignment published to the demo class.");
    setAssignmentTitle("");
  }

  function addPerson() {
    if (!personName.trim()) return;
    setPeople((current) => [...current, { id: Date.now(), name: personName.trim(), role: "Student", status: "Active" }]);
    setPersonName("");
    setNotice("Student added to the sample academy directory.");
  }

  function publishAnnouncement() {
    if (!announcement.trim()) return;
    setPublishedAnnouncements((current) => [announcement.trim(), ...current]);
    setAnnouncement("");
    setNotice("Announcement published to the demo workspace.");
  }

  function resetDemo() {
    setAssignments(initialAssignments);
    setPeople(initialPeople);
    setPublishedAnnouncements([]);
    setCompletedTasks([true, false, false, false]);
    setCorrectCount(0);
    setAnswer(null);
    setChecked(false);
    setNotice("Demo data has been reset.");
    localStorage.removeItem("gabr-academy-demo-v1");
  }

  return (
    <main className="gabr-demo gabr-full-app">
      <header className="gabr-topbar">
        <a href="/wael" className="gabr-back"><ArrowLeft size={15}/> Back to proposal</a>
        <a href="#dashboard" className="gabr-brand"><span>G<span>.</span></span><b>GABR ACADEMY</b><small>SAT ENGLISH</small></a>
        <div className="gabr-header-actions"><span className="gabr-preview-pill"><i/> DEMO MODE</span><button className="gabr-reset" onClick={resetDemo}><RotateCcw size={14}/> Reset</button></div>
      </header>

      <section className="gabr-workspace gabr-full-workspace" id="dashboard">
        <div className="gabr-demo-shell">
          <aside className="gabr-sidebar">
            <a className="gabr-sidebar-brand" href="#dashboard"><span>G<span>.</span></span><b>GABR ACADEMY</b></a>
            <small className="gabr-sidebar-label">WORKSPACE ROLE</small>
            {([
              ["student", "Student", GraduationCap],
              ["teacher", "Teacher", BookOpen],
              ["admin", "Academy admin", ShieldCheck],
              ["developer", "Developer", Code2],
            ] as const).map(([key, label, Icon]) => (
              <button key={key} className={role === key ? "active" : ""} onClick={() => { setRole(key); setSection("Overview"); setNotice(""); }}>
                <Icon size={17}/>{label}<ChevronRight size={14}/>
              </button>
            ))}
            <div className="gabr-sidebar-divider"/>
            <small className="gabr-sidebar-label">WORKSPACE</small>
            {navigation[role].map((item, index) => <button key={item} className={`gabr-nav-item ${section === item ? "active" : ""}`} onClick={() => { setSection(item); setNotice(""); }}><span className="gabr-nav-dot">{index === 0 ? "⌂" : String(index).padStart(2,"0")}</span>{item}<ChevronRight size={13}/></button>)}
            <div className="gabr-sidebar-foot"><i/> DEMO ENVIRONMENT<br/><span>Sample data · Browser storage</span></div>
          </aside>

          <div className="gabr-dashboard">
            <div className="gabr-dashboard-bar">
              <div><span>GABR ACADEMY / {role.toUpperCase()} /</span> {section.toUpperCase()}</div>
              <div className="gabr-demo-live"><i/> DEMO WORKSPACE</div>
            </div>

            {section !== "Overview" && <div className="gabr-panel gabr-module-panel"><div className="gabr-module-heading"><div><small>{role.toUpperCase()} WORKSPACE</small><h3>{section}</h3><p>{section === "Messages" ? "Keep conversations and important updates in one place." : section === "Calendar" ? "Stay on top of lessons, deadlines, and academy events." : section === "Finance" ? "Review sample fee records and payment activity." : section === "Settings" ? "Manage workspace preferences and demo configuration." : `Explore ${section.toLowerCase()} and manage the ${role} workflow.`}</p></div><div className="gabr-module-symbol">{section.slice(0,1).toUpperCase()}</div></div><div className="gabr-module-grid"><div className="gabr-content-card"><small className="gabr-card-label">AT A GLANCE</small><h4>{role === "student" ? "Your learning" : role === "teacher" ? "Your classroom" : role === "admin" ? "Academy overview" : "Platform overview"}</h4><div className="gabr-list-row"><b>{role === "student" ? "Active courses" : role === "teacher" ? "Assigned classes" : role === "admin" ? "Registered students" : "Active modules"}</b><span>{role === "student" ? "3 courses" : role === "teacher" ? "2 classes" : role === "admin" ? `${people.filter(p=>p.role==="Student").length} records` : "8 modules"}</span></div><div className="gabr-list-row"><b>{role === "student" ? "Upcoming work" : role === "teacher" ? "Assignments" : role === "admin" ? "Teaching staff" : "Open tasks"}</b><span>{role === "student" ? `${assignments.length} items` : role === "teacher" ? `${assignments.length} total` : role === "admin" ? `${people.filter(p=>p.role==="Teacher").length} records` : `${tasks.length} tasks`}</span></div><div className="gabr-list-row"><b>Workspace status</b><span className="gabr-status">Available</span></div></div><div className="gabr-content-card"><small className="gabr-card-label">QUICK ACTIONS</small><h4>What would you like to do?</h4>{(role === "student" ? ["Open my lessons","Continue SAT practice","Review my progress"] : role === "teacher" ? ["Create an assignment","Open lesson library","Review class activity"] : role === "admin" ? ["Add a student","Publish an announcement","View people directory"] : ["Review platform checklist","Inspect integrations","Check service status"]).map((action,i)=><button className="gabr-quick-action" key={action} onClick={()=>{if(action.includes("assignment"))setSection("Assignments");else if(action.includes("lessons")||action.includes("library"))setSection(role==="teacher"?"Lesson library":"My courses");else if(action.includes("practice")){setSection("Practice room");setStudentTab("practice");}else if(action.includes("progress"))setSection("My progress");else if(action.includes("student")||action.includes("directory"))setSection("People");else if(action.includes("announcement"))setSection("Announcements");else if(action.includes("checklist"))setSection("Overview");else setNotice(`${action} selected in this demo workspace.`);}}><span>{String(i+1).padStart(2,"0")}</span>{action}<ChevronRight size={14}/></button>)}</div></div><div className="gabr-content-card gabr-module-note"><b>Demo workspace note</b><p>This is a front-end demonstration. Sample actions and records are stored in this browser only; real accounts, shared data, and live services will be connected in the production build.</p></div></div>}

            {section !== "Overview" && <div className="gabr-panel gabr-module-panel"><div className="gabr-module-heading"><div><small>{role.toUpperCase()} WORKSPACE</small><h3>{section}</h3><p>Explore this part of the {role} workspace using realistic academy sample data.</p></div><div className="gabr-module-symbol">{section.slice(0,1)}</div></div><div className="gabr-module-grid"><div className="gabr-content-card"><small className="gabr-card-label">AT A GLANCE</small><h4>Workspace summary</h4><div className="gabr-list-row"><b>Students</b><span>{people.filter(p=>p.role==="Student").length} sample records</span></div><div className="gabr-list-row"><b>Assignments</b><span>{assignments.length} total</span></div><div className="gabr-list-row"><b>Announcements</b><span>{publishedAnnouncements.length} published</span></div><div className="gabr-list-row"><b>Workspace status</b><span className="gabr-status">Available</span></div></div><div className="gabr-content-card"><small className="gabr-card-label">QUICK ACTIONS</small><h4>Common tasks</h4>{(role==="student"?["My courses","Assignments","Practice room","My progress"]:role==="teacher"?["Create assignment","Lesson library","Assessments","Students"]:role==="admin"?["Add a student","Publish announcement","People directory","Reports"]:["Platform modules","Integrations","API & logs","Security"]).map((action,i)=><button className="gabr-quick-action" key={action} onClick={()=>{if(action==="Create assignment"||action==="Assignments")setSection("Assignments");else if(action==="Practice room"){setSection("Overview");setRole("student");setStudentTab("practice");}else if(action==="Add a student"||action==="People directory")setSection("People");else if(action==="Publish announcement")setSection("Announcements");else setSection(action);}}><span>{String(i+1).padStart(2,"0")}</span>{action}<ChevronRight size={14}/></button>)}</div></div><div className="gabr-content-card gabr-module-note"><b>Demo mode</b><p>Changes made in this preview are stored in this browser only. No live accounts or academy records are connected.</p></div></div>}

            {section === "Overview" && role === "student" && <div className="gabr-panel">
              <div className="gabr-welcome-row"><div><small>STUDENT WORKSPACE · ALEX MORGAN</small><h3>Welcome back, Alex.</h3><p>Your next step is one lesson away.</p></div><div className="gabr-avatar">AM</div></div>
              <div className="gabr-stat-grid"><div><small>LESSONS COMPLETED</small><b>{correctCount > 0 ? "4" : "3"}</b><span>Out of 12 lessons</span></div><div><small>PRACTICE ACCURACY</small><b>{correctCount > 0 ? "100%" : "—"}</b><span>Based on this demo</span></div><div><small>LEARNING STREAK</small><b>3 days</b><span>Keep it going</span></div></div>
              <div className="gabr-tabs">{(["lessons", "practice", "progress"] as const).map((tab) => <button key={tab} className={studentTab === tab ? "active" : ""} onClick={() => setStudentTab(tab)}>{tab === "lessons" ? "My lessons" : tab === "practice" ? "Practice room" : "My progress"}</button>)}</div>
              {studentTab === "lessons" && <div className="gabr-content-card"><div className="gabr-content-title"><div><small>CONTINUE LEARNING · LESSON 04</small><h4>Craft and Structure</h4><p>Understand how authors build meaning, tone, and purpose.</p></div><div className="gabr-content-icon"><BookOpen size={26}/></div></div><div className="gabr-reading"><b>LESSON PREVIEW</b><p>Strong readers notice not only what an author says, but how the author develops an idea. Word choice, sentence structure, and transitions all shape the reader’s understanding.</p><p>As you read, look for the relationship between a detail and the larger point it supports.</p></div><div className="gabr-action-row"><span>8 MINUTES · READING</span><button onClick={() => setStudentTab("practice")}>Start practice <ChevronRight size={15}/></button></div></div>}
              {studentTab === "practice" && <div className="gabr-content-card"><small className="gabr-card-label">SAT-STYLE QUESTION · 01</small><h4 className="gabr-question">Which choice best describes the main purpose of the passage?</h4><div className="gabr-options">{["To argue that public gardens should replace urban buildings.","To show how a public space can develop a wider community role.","To compare the cost of different city improvement projects.","To explain why local artists prefer outdoor exhibitions."].map((choice, index) => <button key={choice} disabled={checked} className={answer === index ? "chosen" : ""} onClick={() => setAnswer(index)}><b>{String.fromCharCode(65 + index)}</b>{choice}{checked && index === 1 && <Check size={16}/>}</button>)}</div>{!checked ? <button className="gabr-primary" disabled={answer === null} onClick={() => {setChecked(true);if(correct)setCorrectCount((n)=>n+1);}}>Check answer <ChevronRight size={15}/></button> : <div className={correct ? "gabr-feedback good" : "gabr-feedback"}><b>{correct ? "Correct — excellent work." : "Not quite. Try again."}</b><p>The passage explains how the gardens became places for community activities. Choice B captures the main idea.</p><button onClick={() => {setAnswer(null);setChecked(false);}}>Try another attempt <RotateCcw size={13}/></button></div>}</div>}
              {studentTab === "progress" && <div className="gabr-content-card"><small className="gabr-card-label">YOUR LEARNING SUMMARY</small><h4>Progress that builds confidence.</h4><div className="gabr-progress-line"><span>Craft and Structure</span><b>{correctCount ? "100%" : "65%"}</b><i><u style={{width: correctCount ? "100%" : "65%"}}/></i></div><div className="gabr-progress-line"><span>Information and Ideas</span><b>40%</b><i><u style={{width:"40%"}}/></i></div><div className="gabr-progress-line"><span>Standard English Conventions</span><b>25%</b><i><u style={{width:"25%"}}/></i></div><p className="gabr-muted-note">Progress is stored locally in this browser for demonstration purposes.</p></div>}
            </div>}

            {section === "Overview" && role === "teacher" && <div className="gabr-panel">
              <div className="gabr-welcome-row"><div><small>TEACHER WORKSPACE · SARA HASSAN</small><h3>Your teaching desk.</h3><p>Prepare assignments and review classroom activity.</p></div><div className="gabr-avatar">SH</div></div>
              <div className="gabr-stat-grid"><div><small>MY STUDENTS</small><b>28</b><span>Across 2 groups</span></div><div><small>ASSIGNMENTS</small><b>{assignments.length}</b><span>Created in this demo</span></div><div><small>TO REVIEW</small><b>6</b><span>Sample responses</span></div></div>
              <div className="gabr-two-col"><div className="gabr-content-card"><small className="gabr-card-label">NEW CLASSWORK</small><h4>Create an assignment</h4><label>Assignment title</label><input value={assignmentTitle} onChange={e=>setAssignmentTitle(e.target.value)} placeholder="e.g. Rhetorical synthesis practice"/><label>Class group</label><select value={assignmentGroup} onChange={e=>setAssignmentGroup(e.target.value)}><option>Group A</option><option>Group B</option></select><button className="gabr-primary" onClick={publishAssignment} disabled={!assignmentTitle.trim()}>Publish assignment <ChevronRight size={15}/></button></div><div className="gabr-content-card"><small className="gabr-card-label">RECENT ACTIVITY</small><h4>Classroom overview</h4><div className="gabr-list-row"><b>Written responses</b><span>2 to review</span></div><div className="gabr-list-row"><b>Weekly practice</b><span>Due today</span></div><div className="gabr-list-row"><b>Reading strategies</b><span>Draft lesson</span></div></div></div>
              <div className="gabr-content-card gabr-table-card"><div className="gabr-table-heading"><h4>Assignments</h4><span>{assignments.length} total</span></div>{assignments.map(item=><div className="gabr-list-row" key={item.id}><div><b>{item.title}</b><small>{item.group}</small></div><span className={item.status === "Published" ? "gabr-status" : "gabr-status draft"}>{item.status}</span></div>)}</div>
            </div>}

            {section === "Overview" && role === "admin" && <div className="gabr-panel">
              <div className="gabr-welcome-row"><div><small>ACADEMY ADMINISTRATION</small><h3>Academy control centre.</h3><p>Manage sample people, announcements, and academy activity.</p></div><div className="gabr-avatar"><ShieldCheck size={21}/></div></div>
              <div className="gabr-stat-grid"><div><small>STUDENTS</small><b>{people.filter(p=>p.role==="Student").length}</b><span>In sample directory</span></div><div><small>TEACHERS</small><b>{people.filter(p=>p.role==="Teacher").length}</b><span>In sample directory</span></div><div><small>ANNOUNCEMENTS</small><b>{publishedAnnouncements.length}</b><span>Published in this browser</span></div></div>
              <div className="gabr-two-col"><div className="gabr-content-card"><small className="gabr-card-label">PEOPLE MANAGEMENT</small><h4>Add a student</h4><label>Student name</label><input value={personName} onChange={e=>setPersonName(e.target.value)} placeholder="Enter student name"/><button className="gabr-primary" onClick={addPerson} disabled={!personName.trim()}>Add student <Users size={15}/></button></div><div className="gabr-content-card"><small className="gabr-card-label">ACADEMY COMMUNICATION</small><h4>Publish an announcement</h4><textarea value={announcement} onChange={e=>setAnnouncement(e.target.value)} placeholder="Write an update for the academy..."/><button className="gabr-primary" onClick={publishAnnouncement} disabled={!announcement.trim()}>Publish update <Megaphone size={15}/></button></div></div>
              <div className="gabr-content-card gabr-table-card"><div className="gabr-table-heading"><h4>People directory</h4><span>{people.length} records</span></div>{people.map(person=><div className="gabr-list-row" key={person.id}><div><b>{person.name}</b><small>{person.role}</small></div><span className="gabr-status">{person.status}</span></div>)}</div>
              {publishedAnnouncements.length>0 && <div className="gabr-content-card gabr-table-card"><h4>Published announcements</h4>{publishedAnnouncements.map((item,index)=><div className="gabr-announcement" key={index}><Megaphone size={15}/>{item}</div>)}</div>}
            </div>}

            {section === "Overview" && role === "developer" && <div className="gabr-panel">
              <div className="gabr-welcome-row"><div><small>TECHNICAL WORKSPACE</small><h3>Build and monitor.</h3><p>Track delivery tasks and inspect the sample platform health.</p></div><div className="gabr-avatar"><Code2 size={21}/></div></div>
              <div className="gabr-stat-grid"><div><small>PLATFORM MODULES</small><b>8</b><span>Planned modules</span></div><div><small>TASK COMPLETION</small><b>{completion}%</b><span>Demo checklist</span></div><div><small>SERVICES</small><b>3 / 3</b><span>Sample status</span></div></div>
              <div className="gabr-content-card"><div className="gabr-table-heading"><h4>Development checklist</h4><span>{completedTasks.filter(Boolean).length} of {tasks.length} complete</span></div>{tasks.map((task,index)=><label className="gabr-task" key={task}><input type="checkbox" checked={completedTasks[index]} onChange={()=>setCompletedTasks(old=>old.map((v,i)=>i===index?!v:v))}/><span>{task}</span><small>{completedTasks[index] ? "COMPLETE" : "IN PROGRESS"}</small></label>)}</div>
              <div className="gabr-content-card"><h4>Service health</h4>{["Frontend application","Demo API layer","Sample data storage"].map(service=><div className="gabr-list-row" key={service}><b>{service}</b><span className="gabr-status"><i/> Operational</span></div>)}</div>
            </div>}

            {notice && <div className="gabr-notice"><Check size={15}/>{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss notice"><XCircle size={14}/></button></div>}
          </div>
        </div>
      </section>

    </main>
  );
}
