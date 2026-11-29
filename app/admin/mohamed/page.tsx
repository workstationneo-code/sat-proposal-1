"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, LogOut, Plus, Save, Trash2, RefreshCw, ShieldCheck } from "lucide-react";

type Offer = {
  id: string;
  category: "website" | "care" | "marketing" | "bundle";
  label: string;
  amount: number;
  billing_note: string;
  description: string;
  features: string[];
  active: boolean;
  sort_order: number;
  updated_at?: string;
};
const allowedEmails = ["work.station.neo@gmail.com", "beshoy1959@icloud.com"];
const categories = [
  { value: "website", label: "Website package" },
  { value: "bundle", label: "Website + marketing bundle" },
  { value: "marketing", label: "Marketing package" },
  { value: "care", label: "Care package" },
] as const;

export default function MohamedOffersAdmin() {
  const [checking, setChecking] = useState(true);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState("work.station.neo@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [newOffer, setNewOffer] = useState({
    id: "", category: "marketing" as Offer["category"], label: "", amount: "0",
    billing_note: "one-time", description: "", features: "", sort_order: "10", active: false,
  });

  async function load() {
    if (!supabase) return;
    const { data, error } = await supabase.from("mohamed_proposal_catalog").select("*").order("category").order("sort_order");
    if (error) { setError("Could not load offers: " + error.message); return; }
    setOffers((data || []).map((x: any) => ({ ...x, amount: Number(x.amount), features: Array.isArray(x.features) ? x.features : [] })));
    setError("");
  }
  useEffect(() => {
    async function verify() {
      if (!supabase) { setError("Supabase is not configured."); setChecking(false); return; }
      const { data } = await supabase.auth.getUser();
      const u = data.user;
      const ok = Boolean(u && allowedEmails.includes((u.email || "").toLowerCase()) && u.app_metadata?.role === "admin");
      setAdmin(ok); setChecking(false);
      if (ok) void load();
    }
    void verify();
    if (!supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      const ok = Boolean(u && allowedEmails.includes((u.email || "").toLowerCase()) && u.app_metadata?.role === "admin");
      setAdmin(ok);
      if (ok) window.setTimeout(() => void load(), 0);
      else setOffers([]);
      setChecking(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function login(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    setError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user || data.user.app_metadata?.role !== "admin") {
      if (!error && data.user) await supabase.auth.signOut();
      setError(error?.message || "This account is not authorised."); return;
    }
    setPassword(""); setAdmin(true); await load();
  }
  async function saveOffer(item: Offer) {
    if (!supabase) return;
    setSaving(item.id); setError("");
    const { error } = await supabase.from("mohamed_proposal_catalog").update({
      label: item.label, amount: Number(item.amount), billing_note: item.billing_note,
      description: item.description, features: item.features, active: item.active,
      sort_order: Number(item.sort_order), updated_at: new Date().toISOString(),
    }).eq("id", item.id);
    if (error) setError("Save failed: " + error.message);
    setSaving(null); if (!error) await load();
  }
  async function createOffer(e: FormEvent) {
    e.preventDefault(); if (!supabase) return;
    const id = newOffer.id.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
    if (!id || !newOffer.label.trim()) { setError("Enter an ID and package name."); return; }
    setSaving("new"); setError("");
    const { error } = await supabase.from("mohamed_proposal_catalog").insert({
      id, category: newOffer.category, label: newOffer.label.trim(), amount: Number(newOffer.amount) || 0,
      billing_note: newOffer.billing_note, description: newOffer.description,
      features: newOffer.features.split("\n").map(x => x.trim()).filter(Boolean),
      sort_order: Number(newOffer.sort_order) || 10, active: newOffer.active,
    });
    if (error) setError("Create failed: " + error.message);
    else setNewOffer({ id: "", category: "marketing", label: "", amount: "0", billing_note: "one-time", description: "", features: "", sort_order: "10", active: false });
    setSaving(null); if (!error) await load();
  }
  async function removeOffer(id: string) {
    if (!supabase || !window.confirm("Permanently delete this offer?")) return;
    const { error } = await supabase.from("mohamed_proposal_catalog").delete().eq("id", id);
    if (error) setError("Delete failed: " + error.message); else await load();
  }
  async function logout() { if (supabase) await supabase.auth.signOut(); setAdmin(false); setOffers([]); }

  if (checking) return <main className="mo-admin"><p>Checking secure access…</p></main>;
  if (!admin) return <main className="mo-admin mo-login"><a href="/admin">← Back to main admin</a><section><div className="mo-mark">VELTRIX<span>.</span></div><ShieldCheck/><h1>Mohamed Ismail offers</h1><p>Sign in with your authorised Veltrix administrator account.</p><form onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>{error&&<p className="mo-error">{error}</p>}<button className="mo-primary">Sign in securely</button></form></section></main>;

  return <main className="mo-admin">
    <style jsx global>{`
      .mo-admin{min-height:100vh;background:#f4f5f2;color:#17251e;padding:30px max(20px,calc((100vw - 1180px)/2));font-family:Arial,sans-serif}
      .mo-admin *{box-sizing:border-box}.mo-admin button,.mo-admin input,.mo-admin select,.mo-admin textarea{font:inherit}
      .mo-top{display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid #dce2dc;padding-bottom:20px;margin-bottom:32px}
      .mo-brand{font-weight:900;letter-spacing:2px}.mo-brand span,.mo-mark span{color:#b58d4e}.mo-top-actions{display:flex;gap:10px;align-items:center}.mo-admin a{color:inherit;text-decoration:none}
      .mo-btn{border:1px solid #cbd5cb;background:white;color:#20372a;padding:10px 14px;display:inline-flex;align-items:center;gap:8px;cursor:pointer}.mo-primary{background:#183b2d;color:#fff;border:0;padding:13px 18px;cursor:pointer}
      .mo-heading{display:flex;justify-content:space-between;gap:20px;align-items:end;margin-bottom:24px}.mo-heading h1{font-size:34px;margin:7px 0}.mo-muted{color:#738077;font-size:14px;line-height:1.7}
      .mo-alert{background:#fff0ed;border:1px solid #e5b7ad;color:#8b3f32;padding:12px;margin:16px 0}
      .mo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.mo-card{background:white;border:1px solid #dfe5df;padding:20px;display:grid;gap:12px}.mo-card h2{font-size:17px;margin:0}.mo-card-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.mo-category{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#947341}
      .mo-field{display:grid;gap:6px;font-size:12px;color:#637066}.mo-field input,.mo-field select,.mo-field textarea{width:100%;border:1px solid #d7ded7;padding:10px;background:#fbfcfa;color:#17251e;min-width:0}.mo-field textarea{min-height:80px;resize:vertical}
      .mo-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mo-check{display:flex;align-items:center;gap:8px;font-size:13px}.mo-card-actions{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #edf0ec;padding-top:12px}.mo-delete{border:0;background:transparent;color:#a34d3d;cursor:pointer}.mo-new{margin-top:40px;background:#eaf0e9;padding:24px}.mo-new h2{margin-top:0}.mo-new-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.mo-new .wide{grid-column:1/-1}
      .mo-login{display:grid;place-items:center}.mo-login>a{position:absolute;top:25px;left:25px}.mo-login section{background:white;border:1px solid #dce3dc;padding:36px;width:min(440px,100%)}.mo-login h1{font-size:28px}.mo-login form{display:grid;gap:14px}.mo-login label{display:grid;gap:7px;font-size:13px}.mo-login input{padding:12px;border:1px solid #d8dfd8}.mo-mark{font-weight:900;letter-spacing:2px}.mo-error{color:#a34d3d}
      @media(max-width:760px){.mo-grid,.mo-new-grid{grid-template-columns:1fr}.mo-heading,.mo-top{align-items:flex-start;flex-direction:column}.mo-row{grid-template-columns:1fr}.mo-new .wide{grid-column:auto}}
    `}</style>
    <header className="mo-top"><a href="/admin" className="mo-brand">VELTRIX<span>.</span> <small> / PROPOSAL ADMIN</small></a><div className="mo-top-actions"><a className="mo-btn" href="https://mohamed-ismail-proposal.vercel.app" target="_blank">View live website ↗</a><button className="mo-btn" onClick={()=>void load()}><RefreshCw size={15}/> Refresh</button><button className="mo-btn" onClick={()=>void logout()}><LogOut size={15}/> Sign out</button></div></header>
    <div className="mo-heading"><div><div className="mo-category">CLIENT / MOHAMED ISMAIL</div><h1>Website & marketing offers</h1><p className="mo-muted">Edit prices, descriptions, features and visibility. Active changes appear on the public proposal website automatically.</p></div></div>
    {error&&<div className="mo-alert">{error}</div>}
    <div className="mo-grid">{offers.map(item=><article className="mo-card" key={item.id}>
      <div className="mo-card-head"><div><div className="mo-category">{categories.find(x=>x.value===item.category)?.label||item.category}</div><h2>{item.label}</h2></div><span className="mo-muted">{item.id}</span></div>
      <label className="mo-field">Package name<input value={item.label} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,label:e.target.value}:x))}/></label>
      <div className="mo-row"><label className="mo-field">Price (EGP)<input type="number" min="0" value={item.amount} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,amount:Number(e.target.value)}:x))}/></label><label className="mo-field">Billing label<input value={item.billing_note} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,billing_note:e.target.value}:x))}/></label></div>
      <label className="mo-field">Description<textarea value={item.description} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,description:e.target.value}:x))}/></label>
      <label className="mo-field">Features (one per line)<textarea value={item.features.join("\n")} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,features:e.target.value.split("\n").map(v=>v.trim()).filter(Boolean)}:x))}/></label>
      <div className="mo-row"><label className="mo-field">Display order<input type="number" value={item.sort_order} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,sort_order:Number(e.target.value)}:x))}/></label><label className="mo-check"><input type="checkbox" checked={item.active} onChange={e=>setOffers(xs=>xs.map(x=>x.id===item.id?{...x,active:e.target.checked}:x))}/> Visible on public website</label></div>
      <div className="mo-card-actions"><button className="mo-btn" disabled={saving===item.id} onClick={()=>void saveOffer(item)}><Save size={15}/>{saving===item.id?"Saving…":"Save changes"}</button><button className="mo-delete" onClick={()=>void removeOffer(item.id)}><Trash2 size={15}/> Delete</button></div>
    </article>)}</div>
    <section className="mo-new"><h2><Plus size={18} style={{verticalAlign:"middle"}}/> Add a new package or offer</h2><form onSubmit={createOffer} className="mo-new-grid">
      <label className="mo-field">Unique ID<input value={newOffer.id} onChange={e=>setNewOffer(x=>({...x,id:e.target.value}))} placeholder="marketing_social_monthly" required/></label>
      <label className="mo-field">Category<select value={newOffer.category} onChange={e=>setNewOffer(x=>({...x,category:e.target.value as Offer["category"]}))}>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></label>
      <label className="mo-field">Package name<input value={newOffer.label} onChange={e=>setNewOffer(x=>({...x,label:e.target.value}))} required/></label>
      <div className="mo-row"><label className="mo-field">Price (EGP)<input type="number" min="0" value={newOffer.amount} onChange={e=>setNewOffer(x=>({...x,amount:e.target.value}))}/></label><label className="mo-field">Billing label<input value={newOffer.billing_note} onChange={e=>setNewOffer(x=>({...x,billing_note:e.target.value}))}/></label></div>
      <label className="mo-field wide">Description<textarea value={newOffer.description} onChange={e=>setNewOffer(x=>({...x,description:e.target.value}))}/></label>
      <label className="mo-field wide">Features (one per line)<textarea value={newOffer.features} onChange={e=>setNewOffer(x=>({...x,features:e.target.value}))}/></label>
      <label className="mo-field">Display order<input type="number" value={newOffer.sort_order} onChange={e=>setNewOffer(x=>({...x,sort_order:e.target.value}))}/></label>
      <label className="mo-check"><input type="checkbox" checked={newOffer.active} onChange={e=>setNewOffer(x=>({...x,active:e.target.checked}))}/> Publish immediately</label>
      <div className="wide"><button className="mo-primary" disabled={saving==="new"}>{saving==="new"?"Creating…":"Create package"}</button></div>
    </form></section>
  </main>;
}
