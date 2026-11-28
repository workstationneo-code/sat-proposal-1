"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Send, X, ArrowUpRight, Headphones } from "lucide-react";
import { visitorSupabase } from "@/lib/supabase";

type ChatMessage = {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_role: "visitor" | "admin";
  body: string;
  created_at: string;
};

export default function LiveChat() {
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationStatus, setConversationStatus] = useState<"open" | "resolved">("open");
  const [visitorName, setVisitorName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  async function loadMessages(id: string) {
    if (!visitorSupabase) return;
    const { data, error: loadError } = await visitorSupabase
      .from("chat_messages")
      .select("id,conversation_id,sender_id,sender_role,body,created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    if (loadError) setError("Messages couldn't load. Please try again.");
    else setMessages((data || []) as ChatMessage[]);
  }

  useEffect(() => {
    if (!open || !visitorSupabase) return;
    let cancelled = false;
    async function restoreConversation() {
      const { data: userData } = await visitorSupabase!.auth.getUser();
      const user = userData.user;
      if (!user || !user.is_anonymous) {
        if (user?.app_metadata?.role === "admin") {
          setError("For visitor testing, open the public website in a private window.");
        }
        return;
      }
      const savedName = String(user.user_metadata?.visitor_name || "");
      if (savedName) {
        setVisitorName(savedName);
        setNameInput(savedName);
      }
      const { data } = await visitorSupabase!
        .from("chat_conversations")
        .select("id,visitor_name,status")
        .eq("owner_id", user.id)
        .eq("subject", "sat-proposal")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!cancelled && data?.id) {
        setConversationId(data.id);
        setVisitorName(data.visitor_name);
        setConversationStatus(data.status as "open" | "resolved");
        await loadMessages(data.id);
      }
    }
    void restoreConversation();
    return () => { cancelled = true; };
  }, [open]);

  useEffect(() => {
    if (!open || !conversationId || !visitorSupabase) return;
    const channel = visitorSupabase
      .channel("sat-proposal-visitor-" + conversationId)
      .on("postgres_changes", {
        event: "UPDATE",
        schema: "public",
        table: "chat_conversations",
        filter: "id=eq." + conversationId,
      }, (payload) => {
        const row = payload.new as { status: "open" | "resolved" };
        setConversationStatus(row.status);
      })
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "chat_messages",
        filter: "conversation_id=eq." + conversationId,
      }, (payload) => {
        const incoming = payload.new as ChatMessage;
        setMessages((current) => current.some((item) => item.id === incoming.id) ? current : [...current, incoming]);
      })
      .subscribe();
    return () => { void visitorSupabase!.removeChannel(channel); };
  }, [open, conversationId]);

  async function startConversation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!visitorSupabase) return;
    const name = nameInput.trim().slice(0, 120);
    if (!name) return;
    setStarting(true);
    setError("");
    let { data: userData } = await visitorSupabase.auth.getUser();
    let user = userData.user;
    if (!user) {
      const { data, error: authError } = await visitorSupabase.auth.signInAnonymously({
        options: { data: { visitor_name: name } },
      });
      if (authError || !data.user) {
        setError(authError?.message || "Chat is temporarily unavailable. Please try again.");
        setStarting(false);
        return;
      }
      user = data.user;
    }
    if (!user.is_anonymous) {
      setError("Please open the public website in a private window to start a visitor chat.");
      setStarting(false);
      return;
    }
    await visitorSupabase.auth.updateUser({ data: { visitor_name: name } });
    const { data: existing } = await visitorSupabase
      .from("chat_conversations")
      .select("id,visitor_name,status")
      .eq("owner_id", user.id)
      .eq("subject", "sat-proposal")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    let id = existing?.id as string | undefined;
    if (!id) {
      id = crypto.randomUUID();
      const { error: createError } = await visitorSupabase.from("chat_conversations").insert({
        id,
        owner_id: user.id,
        visitor_name: name,
        subject: "sat-proposal",
        status: "open",
      });
      if (createError) {
        setError(createError.message || "We couldn't start the chat. Please try again.");
        setStarting(false);
        return;
      }
    }
    setVisitorName(name);
    setConversationId(id);
    setConversationStatus("open");
    await loadMessages(id);
    setStarting(false);
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!visitorSupabase || !conversationId || conversationStatus !== "open" || !draft.trim() || loading) return;
    const body = draft.trim().slice(0, 2000);
    setLoading(true);
    setError("");
    const { data: userData } = await visitorSupabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      setError("Your chat session expired. Please refresh the page and try again.");
      setLoading(false);
      return;
    }
    const { data, error: sendError } = await visitorSupabase
      .from("chat_messages")
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        sender_role: "visitor",
        body,
      })
      .select("id,conversation_id,sender_id,sender_role,body,created_at")
      .single();
    if (sendError) {
      setError("Your message couldn't be sent. Please try again.");
    } else {
      setMessages((current) => [...current, data as ChatMessage]);
      setDraft("");
      await visitorSupabase.from("chat_conversations").update({ last_message_at: new Date().toISOString() }).eq("id", conversationId);
    }
    setLoading(false);
  }

  const timeLabel = (value: string) => new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));

  return (
    <div className="sat-live-chat">
      {open && (
        <section className="sat-chat-panel" aria-label="Live chat">
          <header className="sat-chat-header">
            <div className="sat-chat-avatar"><Headphones size={19} /></div>
            <div><strong>Let&apos;s talk.</strong><span><i /> Usually replies as soon as possible</span></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat"><X size={19} /></button>
          </header>
          {!conversationId ? (
            <div className="sat-chat-start">
              <div className="sat-chat-welcome"><span>ABDULLAH KHALED · SAT MATH</span><h3>How can we help?</h3><p>Leave a message and we&apos;ll get back to you here.</p></div>
              <form onSubmit={startConversation}>
                <label>Your name<input value={nameInput} onChange={(event) => setNameInput(event.target.value)} placeholder="Enter your name" maxLength={120} required /></label>
                <button type="submit" disabled={starting}>{starting ? "Starting…" : "Start conversation"} <ArrowUpRight size={16} /></button>
              </form>
              {error && <p className="sat-chat-error">{error}</p>}
            </div>
          ) : (
            <>
              <div className="sat-chat-thread">
                <div className="sat-chat-intro"><span>CHAT WITH THE TEAM</span><p>Hi {visitorName || "there"} — send us a message and we&apos;ll reply here.</p></div>
                {messages.map((message) => (
                  <div className={"sat-chat-bubble " + (message.sender_role === "visitor" ? "visitor" : "admin")} key={message.id}>
                    <p>{message.body}</p><time>{timeLabel(message.created_at)}</time>
                  </div>
                ))}
              </div>
              {conversationStatus === "open" ? <form className="sat-chat-compose" onSubmit={sendMessage}>
                <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" maxLength={2000} aria-label="Write a message" />
                <button type="submit" disabled={loading || !draft.trim()} aria-label="Send message"><Send size={17} /></button>
              </form> : <div className="sat-chat-closed"><span>This conversation has been closed.</span><button type="button" onClick={() => { setConversationId(null); setConversationStatus("open"); setMessages([]); }}>Start a new conversation</button></div>}
              {error && <p className="sat-chat-error sat-chat-send-error">{error}</p>}
            </>
          )}
          <div className="sat-chat-powered">PRIVATE WEBSITE CONVERSATION</div>
        </section>
      )}
      <button className={"sat-chat-launcher" + (open ? " is-open" : "")} type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close live chat" : "Open live chat"}>
        {open ? <X size={21} /> : <><MessageCircle size={21} /><span>Chat with us</span></>}
      </button>
    </div>
  );
}
