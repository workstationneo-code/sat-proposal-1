"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowDownLeft, ArrowUpRight, Check, ChevronDown, Clock3, Inbox, MessageCircle,
  LogOut, Mail, MessageSquare, Phone, Search, ShieldCheck, X, Send,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Inquiry = {
  id: string;
  source_table: "leads" | "sat_proposal_inquiries";
  source_site: string;
  full_name: string;
  email: string;
  phone: string | null;
  selected_package: string;
  package_price: number;
  care_interval: string;
  message: string | null;
  status: "New" | "Contacted" | "Confirmed" | "Closed" | "Negotiating" | "Completed";
  created_at: string;
};

type ChatConversation = {
  id: string;
  owner_id: string;
  visitor_name: string;
  status: "open" | "resolved";
  created_at: string;
  last_message_at: string;
};

type ChatMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_role: "visitor" | "admin";
  body: string;
  created_at: string;
};

const ADMIN_EMAILS = ["work.station.neo@gmail.com", "beshoy1959@icloud.com"];
const STATUSES: Inquiry["status"][] = ["New", "Contacted", "Negotiating", "Confirmed", "Completed", "Closed"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-EG", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(value));
}

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState("work.station.neo@gmail.com");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [activeTab, setActiveTab] = useState<"enquiries" | "chat" | "pricing">("enquiries");
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatConversation | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatDraft, setChatDraft] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);

  async function loadInquiries() {
    if (!supabase) return;
    setLoading(true);
    setLoadError("");
    const [satResult, leadResult] = await Promise.all([
      supabase.from("sat_proposal_inquiries")
        .select("id,full_name,email,phone,selected_package,package_price,care_interval,message,status,created_at,source_site")
        .order("created_at", { ascending: false }),
      supabase.from("leads")
        .select("id,name,email,whatsapp,package_name,development_price,care_plan,care_price,message,status,created_at,source_site,service_type,project_price,concept_name")
        .order("created_at", { ascending: false }),
    ]);
    if (satResult.error || leadResult.error) {
      setLoadError("We couldn't load all website enquiries. Please refresh and try again.");
    } else {
      const satRows = (satResult.data || []).map((row) => ({
        ...row,
        source_table: "sat_proposal_inquiries" as const,
        source_site: row.source_site || "SAT Proposal",
      }));
      const leadRows = (leadResult.data || []).map((row) => ({
        id: row.id,
        full_name: row.name,
        email: row.email,
        phone: row.whatsapp,
        selected_package: row.concept_name || row.service_type || row.package_name || "Website enquiry",
        package_price: Number(String(row.project_price ?? row.development_price ?? "0").replace(/[^0-9.]/g, "")) || 0,
        care_interval: row.care_plan && row.care_plan !== "Not selected" ? `${row.care_plan}${row.care_price ? ` · ${Number(row.care_price).toLocaleString("en-EG")} EGP/month` : ""}` : "Not selected",
        message: [row.concept_name ? `Project: ${row.concept_name}` : "", row.message || ""].filter(Boolean).join("\n") || null,
        status: row.status,
        created_at: row.created_at,
        source_table: "leads" as const,
        source_site: row.source_site || "Veltrix / General website",
      }));
      setInquiries([...satRows, ...leadRows].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()) as Inquiry[]);
    }
    setLoading(false);
  }

  async function loadChats() {
    if (!supabase) return;
    setChatLoading(true);
    const { data, error } = await supabase
      .from("chat_conversations")
      .select("id,owner_id,visitor_name,status,created_at,last_message_at")
      .eq("subject", "sat-proposal")
      .order("last_message_at", { ascending: false });
    if (!error) {
      const rows = (data || []) as ChatConversation[];
      setConversations(rows);
      setSelectedChat((current) => current ? rows.find((item) => item.id === current.id) || current : rows[0] || null);
    }
    setChatLoading(false);
  }

  async function loadChatMessages(conversationId: string) {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("chat_messages")
      .select("id,conversation_id,sender_id,sender_role,body,created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    if (!error) setChatMessages((data || []) as ChatMessage[]);
  }

  async function updateChatStatus(status: "open" | "resolved") {
    if (!supabase || !selectedChat) return;
    const { error } = await supabase.from("chat_conversations").update({ status }).eq("id", selectedChat.id);
    if (!error) {
      setConversations((current) => current.map((item) => item.id === selectedChat.id ? { ...item, status } : item));
      setSelectedChat((current) => current ? { ...current, status } : current);
    }
  }

  async function sendAdminChatMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !selectedChat || !chatDraft.trim() || chatSending) return;
    setChatSending(true);
    setLoadError("");
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      setLoadError("Your admin session has expired. Please sign in again.");
      setChatSending(false);
      return;
    }
    const body = chatDraft.trim().slice(0, 2000);
    const { error } = await supabase.from("chat_messages").insert({
      conversation_id: selectedChat.id,
      sender_id: user.id,
      sender_role: "admin",
      body,
    });
    if (error) {
      setLoadError("Your chat reply couldn't be sent. Please try again.");
    } else {
      setChatDraft("");
      await supabase.from("chat_conversations").update({ last_message_at: new Date().toISOString() }).eq("id", selectedChat.id);
      await loadChatMessages(selectedChat.id);
      await loadChats();
    }
    setChatSending(false);
  }

  useEffect(() => {
    const client = supabase;
    if (!admin || !client) return;
    const channel = client
      .channel("sat-proposal-admin-live-chat")
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_conversations", filter: "subject=eq.sat-proposal" }, () => {
        void loadChats();
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (payload) => {
        const incoming = payload.new as ChatMessage;
        void loadChats();
        if (selectedChat?.id === incoming.conversation_id) void loadChatMessages(incoming.conversation_id);
      })
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [admin, selectedChat?.id]);

  useEffect(() => {
    if (admin && selectedChat?.id) void loadChatMessages(selectedChat.id);
  }, [admin, selectedChat?.id]);

  async function verifyUser() {
    if (!supabase) {
      setChecking(false);
      return;
    }
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    const allowed = Boolean(user && ADMIN_EMAILS.includes(user.email?.toLowerCase() || "") && user.app_metadata?.role === "admin");
    setAdmin(Boolean(allowed));
    setChecking(false);
    if (allowed) { void loadInquiries(); void loadChats(); }
  }

  useEffect(() => {
    void verifyUser();
    if (!supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      const allowed = Boolean(user && ADMIN_EMAILS.includes(user.email?.toLowerCase() || "") && user.app_metadata?.role === "admin");
      setAdmin(Boolean(allowed));
      setChecking(false);
      if (allowed) window.setTimeout(() => { void loadInquiries(); void loadChats(); }, 0);
      else setInquiries([]);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setLoggingIn(true);
    setLoginError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user || data.user.app_metadata?.role !== "admin") {
      if (!error && data.user) await supabase.auth.signOut();
      setLoginError(error?.message || "This account is not authorised for the admin dashboard.");
      setLoggingIn(false);
      return;
    }
    setPassword("");
    setAdmin(true);
    setLoggingIn(false);
    await loadInquiries();
    await loadChats();
  }

  async function handleSignOut() {
    if (supabase) await supabase.auth.signOut();
    setAdmin(false);
    setInquiries([]);
    setSelected(null);
    setConversations([]);
    setSelectedChat(null);
    setChatMessages([]);
  }

  async function updateStatus(status: Inquiry["status"]) {
    if (!supabase || !selected) return;
    setSavingStatus(true);
    setLoadError("");
    const { error } = await supabase
      .from(selected.source_table)
      .update({ status })
      .eq("id", selected.id);
    if (error) {
      setLoadError("The status couldn't be updated. Please try again.");
    } else {
      setInquiries((current) => current.map((item) => item.id === selected.id ? { ...item, status } : item));
      setSelected((current) => current ? { ...current, status } : current);
    }
    setSavingStatus(false);
  }

  const filtered = useMemo(() => inquiries.filter((item) => {
    const matchesFilter = filter === "All" || item.status === filter;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [item.full_name, item.email, item.phone || "", item.selected_package, item.care_interval, item.source_site].some((value) => value.toLowerCase().includes(term));
    return matchesFilter && matchesSearch;
  }), [inquiries, filter, search]);

  const counts = useMemo(() => ({
    total: inquiries.length,
    fresh: inquiries.filter((item) => item.status === "New").length,
    contacted: inquiries.filter((item) => item.status === "Contacted").length,
    confirmed: inquiries.filter((item) => item.status === "Confirmed").length,
  }), [inquiries]);

  if (checking) return <main className="admin-screen"><div className="admin-loading"><span className="admin-spinner" /> Checking secure access…</div></main>;

  if (!admin) return (
    <main className="admin-screen admin-login-screen">
      <a className="admin-back" href="/"><ArrowDownLeft size={15} /> Back to website</a>
      <section className="admin-login-card">
        <div className="admin-brand-mark">V<span>.</span></div>
        <div className="admin-eyebrow"><ShieldCheck size={13} /> PRIVATE ADMIN AREA</div>
        <h1>Welcome back.</h1>
        <p className="admin-login-copy">Sign in to manage website enquiries and follow up with prospective clients.</p>
        <form onSubmit={handleLogin} className="admin-login-form">
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your admin email" required autoComplete="username" /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required autoComplete="current-password" /></label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button className="admin-primary-button" type="submit" disabled={loggingIn}>{loggingIn ? "Signing in…" : "Sign in securely"} <ArrowUpRight size={16} /></button>
        </form>
        <p className="admin-security-note"><ShieldCheck size={13} /> Restricted to the authorised administrator account.</p>
      </section>
    </main>
  );

  return (
    <main className="admin-screen">
      <header className="admin-header">
        <a className="admin-wordmark" href="/">VELTRIX<span>.</span><small>PROPOSAL CRM</small></a>
        <div className="admin-header-right"><a className="admin-refresh" href="/admin/mohamed">Mohamed Ismail offers <ArrowUpRight size={15}/></a><span className="admin-secure-label"><i /> SECURE ADMIN</span><button className="admin-logout" onClick={handleSignOut}><LogOut size={15} /> Sign out</button></div>
      </header>
      <div className="admin-content">
        <div className="admin-page-heading">
          <div><div className="admin-eyebrow">{activeTab === "chat" ? "INBOX / LIVE CHAT" : "OVERVIEW / ENQUIRIES"}</div><h1>{activeTab === "chat" ? "Your conversations." : "Your enquiries."}</h1><p>{activeTab === "chat" ? "Reply to website visitors in real time." : "Review new opportunities and keep every conversation moving."}</p></div>
          <button className="admin-refresh" onClick={() => activeTab === "chat" ? void loadChats() : void loadInquiries()} disabled={activeTab === "chat" ? chatLoading : loading}><span className={(activeTab === "chat" ? chatLoading : loading) ? "admin-refresh-icon spinning" : "admin-refresh-icon"}>↻</span> Refresh</button>
        </div>

        <nav className="admin-section-tabs" aria-label="Admin sections">
          <button className={activeTab === "enquiries" ? "active" : ""} onClick={() => setActiveTab("enquiries")}><Inbox size={15}/> Enquiries</button>
          <button className={activeTab === "chat" ? "active" : ""} onClick={() => setActiveTab("chat")}><MessageCircle size={15}/> Live chat <span>{conversations.filter((item) => item.status === "open").length}</span></button>
          <button className={activeTab === "pricing" ? "active" : ""} onClick={() => setActiveTab("pricing")}>EGP&nbsp; Pricing &amp; offers</button>
        </nav>

        {activeTab === "enquiries" && <>
        <section className="admin-stats">
          <article className="admin-stat admin-stat-total"><span>TOTAL ENQUIRIES</span><strong>{counts.total}</strong><small>All submissions received</small></article>
          <article className="admin-stat"><span>NEW</span><strong>{counts.fresh}</strong><small>Awaiting first response</small></article>
          <article className="admin-stat"><span>CONTACTED</span><strong>{counts.contacted}</strong><small>Follow-up in progress</small></article>
          <article className="admin-stat"><span>CONFIRMED</span><strong>{counts.confirmed}</strong><small>Converted opportunities</small></article>
        </section>

        <section className="admin-inbox">
          <div className="admin-inbox-heading"><div><div className="admin-eyebrow"><Inbox size={13} /> INBOX</div><h2>All enquiries <span>{filtered.length}</span></h2></div><div className="admin-controls"><label className="admin-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search enquiries…" /></label><label className="admin-filter"><span className="sr-only">Filter by status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{["All", ...STATUSES].map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={14}/></label></div></div>
          {loadError && <p className="admin-error admin-load-error">{loadError}</p>}
          {loading ? <div className="admin-empty"><span className="admin-spinner" /> Loading enquiries…</div> : filtered.length === 0 ? <div className="admin-empty"><Inbox size={27}/><strong>{inquiries.length ? "No matching enquiries" : "Your inbox is clear"}</strong><span>{inquiries.length ? "Try another search or status filter." : "New website enquiries will appear here automatically."}</span></div> : (
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>CONTACT</th><th>WEBSITE</th><th>PACKAGE</th><th>CARE PLAN</th><th>RECEIVED</th><th>STATUS</th><th /></tr></thead><tbody>
              {filtered.map((item) => <tr key={item.id} onClick={() => setSelected(item)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") setSelected(item); }}>
                <td><div className="admin-contact-name"><span className="admin-avatar">{item.full_name.trim().charAt(0).toUpperCase()}</span><span><strong>{item.full_name}</strong><small>{item.email}</small></span></div></td>
                <td><span className="admin-package-name">{item.source_site}</span></td>
                <td><strong className="admin-package-name">{item.selected_package}</strong><small className="admin-muted">EGP {item.package_price.toLocaleString("en-EG")}</small></td>
                <td>{item.care_interval}</td><td className="admin-date">{formatDate(item.created_at)}</td>
                <td><span className={"admin-status status-" + item.status.toLowerCase()}>{item.status}</span></td>
                <td><ArrowUpRight size={16} className="admin-row-arrow"/></td>
              </tr>)}
            </tbody></table></div>
          )}
        </section>
        <p className="admin-footnote"><ShieldCheck size={14}/> Enquiry details are private and visible only to your authorised admin account.</p>
        </>}

        {activeTab === "pricing" && <section className="admin-inbox" style={{ padding: 0, overflow: "hidden" }}>
          <div className="admin-inbox-heading" style={{ padding: "22px 24px" }}><div><div className="admin-eyebrow">PRICE MANAGEMENT</div><h2>Website packages &amp; marketing offers</h2><p>Edit prices, package details, add offers, and control what appears on Mohamed Ismail’s proposal website.</p></div><a className="admin-refresh" href="/admin/mohamed" target="_blank" rel="noreferrer">Open full editor ↗</a></div>
          <iframe title="Mohamed Ismail price and offers manager" src="/admin/mohamed" style={{ display: "block", width: "100%", height: "1500px", border: 0, background: "#f4f5f2" }} />
        </section>}

        {activeTab === "chat" && <><section className="admin-chat-workspace">
          <aside className="admin-chat-list">
            <div className="admin-chat-list-heading"><div><div className="admin-eyebrow"><MessageCircle size={13}/> WEBSITE MESSAGES</div><h2>Conversations <span>{conversations.length}</span></h2></div><button onClick={() => void loadChats()} aria-label="Refresh conversations">↻</button></div>
            {chatLoading && conversations.length === 0 ? <div className="admin-empty"><span className="admin-spinner"/> Loading chats…</div> : conversations.length === 0 ? <div className="admin-empty"><MessageCircle size={25}/><strong>No conversations yet</strong><span>Visitor messages will appear here.</span></div> : conversations.map((item) => (
              <button key={item.id} className={"admin-chat-contact " + (selectedChat?.id === item.id ? "selected" : "")} onClick={() => setSelectedChat(item)}>
                <span className="admin-chat-contact-avatar">{item.visitor_name.trim().charAt(0).toUpperCase()}</span>
                <span className="admin-chat-contact-copy"><strong>{item.visitor_name}</strong><small>{formatDate(item.last_message_at)}</small><i className={item.status === "open" ? "is-open" : ""}>{item.status === "open" ? "Open" : "Resolved"}</i></span>
              </button>
            ))}
          </aside>
          <section className="admin-chat-detail">
            {!selectedChat ? <div className="admin-empty"><MessageCircle size={28}/><strong>Select a conversation</strong><span>Choose a visitor on the left to read and reply.</span></div> : <>
              <header className="admin-chat-detail-header"><div><span className="admin-chat-contact-avatar">{selectedChat.visitor_name.trim().charAt(0).toUpperCase()}</span><div><strong>{selectedChat.visitor_name}</strong><small>Started {formatDate(selectedChat.created_at)}</small></div></div><button className={selectedChat.status === "open" ? "admin-chat-resolve" : "admin-chat-reopen"} onClick={() => void updateChatStatus(selectedChat.status === "open" ? "resolved" : "open")}>{selectedChat.status === "open" ? "Mark resolved" : "Reopen chat"}</button></header>
              <div className="admin-chat-thread">
                {chatMessages.length === 0 ? <div className="admin-empty"><span>No messages yet. Send the first reply.</span></div> : chatMessages.map((message) => <div key={message.id} className={"admin-chat-message " + (message.sender_role === "admin" ? "sent" : "received")}><p>{message.body}</p><time>{formatDate(message.created_at)}</time></div>)}
              </div>
              {selectedChat.status === "open" ? <form className="admin-chat-reply" onSubmit={sendAdminChatMessage}><textarea value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} placeholder="Write your reply…" rows={2} maxLength={2000}/><button type="submit" disabled={chatSending || !chatDraft.trim()}><Send size={16}/>{chatSending ? "Sending…" : "Send reply"}</button></form> : <div className="admin-chat-closed-note">This conversation is resolved. Reopen it to send another reply.</div>}
            </>}
          </section>
        </section>{loadError && <p className="admin-error admin-load-error">{loadError}</p>}</>}
      </div>

      {selected && <div className="admin-modal-backdrop" onClick={() => setSelected(null)}><section className="admin-detail-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="admin-detail-title">
        <div className="admin-detail-top"><div><div className="admin-eyebrow">ENQUIRY DETAILS</div><span className={"admin-status status-" + selected.status.toLowerCase()}>{selected.status}</span></div><button className="admin-close" onClick={() => setSelected(null)} aria-label="Close details"><X size={19}/></button></div>
        <h2 id="admin-detail-title">{selected.full_name}</h2><p className="admin-detail-date">Received {formatDate(selected.created_at)} · {selected.source_site}</p>
        <div className="admin-detail-links"><a href={"mailto:" + selected.email}><Mail size={16}/>{selected.email}</a>{selected.phone && <a href={"tel:" + selected.phone}><Phone size={16}/>{selected.phone}</a>}</div>
        <div className="admin-detail-grid"><div><span>WEBSITE PACKAGE</span><strong>{selected.selected_package}</strong><small>EGP {selected.package_price.toLocaleString("en-EG")} · one-time</small></div><div><span>CARE PLAN</span><strong>{selected.care_interval}</strong><small>Recurring support plan</small></div></div>
        <div className="admin-message"><span><MessageSquare size={14}/> CLIENT MESSAGE</span><p>{selected.message || "No additional message was provided."}</p></div>
        <label className="admin-status-control">UPDATE ENQUIRY STATUS<select value={selected.status} onChange={(event) => void updateStatus(event.target.value as Inquiry["status"])} disabled={savingStatus}>{(selected.source_table === "leads" ? ["New", "Contacted", "Negotiating", "Confirmed", "Completed"] : ["New", "Contacted", "Confirmed", "Closed"]).map((status) => <option key={status}>{status}</option>)}</select>{savingStatus && <small>Saving status…</small>}</label>
        <button className="admin-done-button" onClick={() => setSelected(null)}><Check size={16}/> Done</button>
      </section></div>}
    </main>
  );
}
