"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, Bell, ChevronDown, CircleHelp, Database, LayoutDashboard, LogOut, RefreshCw, Search, ShieldCheck, SlidersHorizontal, Wallet } from "lucide-react";

type Data = { configured: boolean; table?: string; columns: { name: string; type: string }[]; rows: unknown[][]; fetchedAt?: string; message?: string; error?: string };
const navItems = [{ name: "Overview", icon: LayoutDashboard }, { name: "Forecasts", icon: BarChart3 }, { name: "Paper portfolio", icon: Wallet }, { name: "Model health", icon: Activity }];

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? "brand brand-compact" : "brand"}><img src="/arphaxtrade-logo.svg" alt="ArphaxTrade" /></div>;
}

export default function Home() {
  const [auth, setAuth] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("Overview");

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch("/api/forecasts", { cache: "no-store" });
      if (response.status === 401) { setAuth(false); return; }
      setData(await response.json());
    } catch {
      setData({ configured: false, columns: [], rows: [], message: "Unable to reach the dashboard API. Please try again." });
    } finally { setLoading(false); }
  }

  useEffect(() => {
    fetch("/api/auth/session").then(r => r.json()).then(s => {
      setAuth(!!s.authenticated); setChecking(false);
      if (s.authenticated) void refresh();
    }).catch(() => setChecking(false));
  }, []);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error || "We couldn't sign you in. Check your details and try again."); return; }
      setAuth(true); setPassword(""); void refresh();
    } catch { setError("Unable to connect. Please try again in a moment."); }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuth(false); setData(null);
  }

  const rows = useMemo(() => (data?.rows || []).filter(row => !search || row.some(value => String(value ?? "").toLowerCase().includes(search.toLowerCase()))), [data, search]);

  if (checking) return <main className="loading-screen"><Brand /><span className="loading-dot" />Preparing your workspace</main>;

  if (!auth) return (
    <main className="auth-screen">
      <section className="auth-panel">
        <Brand />
        <div className="auth-copy">
          <span className="overline">YOUR PRIVATE RESEARCH SPACE</span>
          <h1>Clarity over<br /><span>market noise.</span></h1>
          <p>A considered workspace for researching Indian equities, reviewing model signals and managing risk with discipline.</p>
        </div>
        <form className="auth-form" onSubmit={login}>
          <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" placeholder="you@example.com" /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" placeholder="Enter your password" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button-primary" type="submit">Sign in <ArrowUpRight size={16} /></button>
        </form>
        <div className="auth-foot"><span><ShieldCheck size={14} /> Private &amp; encrypted session</span><span>Paper mode only</span></div>
      </section>
      <aside className="auth-art">
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="art-caption"><span className="overline">ARPHAXTRADE / RESEARCH TERMINAL</span><h2>Make every<br />decision <i>intentional.</i></h2><p>Research first. Risk always. Execution only when the evidence is clear.</p></div>
        <div className="art-index"><span>01 &nbsp; SIGNAL</span><span>02 &nbsp; CONTEXT</span><span>03 &nbsp; DISCIPLINE</span></div>
      </aside>
    </main>
  );

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navItems.map(({ name, icon: Icon }) => <button key={name} className={tab === name ? "nav-item active" : "nav-item"} onClick={() => setTab(name)}><Icon size={17} strokeWidth={1.8} /><span>{name}</span>{tab === name && <span className="nav-indicator" />}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="environment"><span className="status-dot" /><div><b>Test environment</b><small>Paper trading enabled</small></div></div>
          <div className="profile-row"><div className="profile-avatar">AT</div><div className="profile-copy"><b>Test account</b><small>Private workspace</small></div><button className="icon-button" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={16} /></button></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">ArphaxTrade <span>/</span> <b>{tab}</b></div>
          <div className="topbar-actions"><span className="mode-chip"><span className="status-dot" /> PAPER MODE</span><button className="icon-button" aria-label="Help" title="Help"><CircleHelp size={17} /></button><button className="icon-button notification" aria-label="Notifications" title="Notifications"><Bell size={17} /></button><div className="top-avatar">AT</div></div>
        </header>

        <div className="content">
          <section className="page-intro">
            <div><div className="overline">INDIA EQUITIES <span>·</span> RESEARCH WORKSPACE</div><h1>{tab === "Overview" ? "Good morning." : tab}</h1><p>Your research, signals and portfolio context — in one place.</p></div>
            <button className="button-secondary" onClick={() => void refresh()} disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""} />{loading ? "Refreshing" : "Refresh data"}</button>
          </section>

          <div className="safety-banner"><ShieldCheck size={17} /><span><b>Paper trading environment</b><span> — read-only research. No live orders or broker execution.</span></span><span className="banner-tag">SAFE MODE</span></div>

          <section className="section-block">
            <div className="section-heading"><div><h2>At a glance</h2><p>Live status of your connected research pipeline.</p></div><span className="subtle-label">WORKSPACE STATUS</span></div>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-top"><span>FORECAST RECORDS</span><BarChart3 size={17} /></div><strong>{data?.configured ? data.rows.length.toLocaleString("en-IN") : "—"}</strong><small>{data?.configured ? "Rows returned from source" : "Awaiting data connection"}</small></div>
              <div className="stat-card"><div className="stat-top"><span>DATA CONNECTION</span><Database size={17} /></div><strong className="stat-word">{data?.configured ? "Connected" : "Not connected"}</strong><small>{data?.table || "Forecast table not configured"}</small></div>
              <div className="stat-card"><div className="stat-top"><span>MODEL FEED</span><Activity size={17} /></div><strong className="stat-word">{data?.configured ? "Available" : "Pending"}</strong><small>Read-only forecast feed</small></div>
              <div className="stat-card"><div className="stat-top"><span>LAST UPDATED</span><RefreshCw size={17} /></div><strong className="stat-word">{data?.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}</strong><small>{data?.fetchedAt ? new Date(data.fetchedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No refresh recorded"}</small></div>
            </div>
          </section>

          <section className="section-block output-section">
            <div className="section-heading output-heading"><div><h2>Forecast output</h2><p>Model results from your configured Unity Catalog table.</p></div><div className="table-actions"><label className="search-box"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search records" /></label><button className="filter-button" aria-label="Filter records" title="Filter records"><SlidersHorizontal size={16} /></button></div></div>
            {data?.error ? <div className="empty-state"><div className="empty-icon"><Database size={22} /></div><h3>We couldn't load the forecast table</h3><p>{data.error}</p><button className="button-secondary" onClick={() => void refresh()}>Try again</button></div>
              : !data?.configured ? <div className="empty-state"><div className="empty-icon"><Database size={22} /></div><h3>Your research feed is not connected yet</h3><p>Connect the Databricks forecast table to see real model outputs here. This workspace deliberately shows no sample or invented predictions.</p><code>ARPHAX_FORECAST_TABLE</code></div>
              : !rows.length ? <div className="empty-state"><div className="empty-icon"><BarChart3 size={22} /></div><h3>No matching forecast records</h3><p>The source is connected, but there are no records matching this view.</p></div>
              : <div className="table-container"><table><thead><tr>{data.columns.map(column => <th key={column.name}>{column.name.replaceAll("_", " ")}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, cell) => <td key={cell}>{typeof value === "number" ? value.toLocaleString("en-IN", { maximumFractionDigits: 3 }) : String(value ?? "—")}</td>)}</tr>)}</tbody></table></div>}
          </section>

          <footer className="page-footer"><span>ArphaxTrade <i>·</i> Research terminal</span><span><ShieldCheck size={13} /> Secure test workspace <i>·</i> Build 0.3</span></footer>
        </div>
      </section>
    </main>
  );
}
