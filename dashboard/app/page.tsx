"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BarChart3, Bell, CheckCircle2,
  ChevronDown, CircleHelp, Database, LayoutDashboard, LogOut, RefreshCw,
  Search, ShieldCheck, Wallet,
} from "lucide-react";

type Data = {
  configured: boolean;
  table?: string;
  columns: { name: string; type: string }[];
  rows: unknown[][];
  fetchedAt?: string;
  message?: string;
  error?: string;
};

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Forecasts", icon: BarChart3 },
  { name: "Paper portfolio", icon: Wallet },
  { name: "Model health", icon: Activity },
];

function Brand({ large = false }: { large?: boolean }) {
  return (
    <div className={large ? "brand brand-large" : "brand"}>
      <img src="/arphaxtrade-logo.svg" alt="ArphaxTrade" />
    </div>
  );
}

function LoadingScreen() {
  return (
    <main className="loading-screen" aria-live="polite">
      <Brand />
      <span className="loading-indicator" />
      <p>Preparing your workspace</p>
    </main>
  );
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
      if (response.status === 401) {
        setAuth(false);
        return;
      }
      setData(await response.json());
    } catch {
      setData({
        configured: false,
        columns: [],
        rows: [],
        message: "Unable to reach the dashboard service. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((response) => response.json())
      .then((session) => {
        if (!active) return;
        setAuth(!!session.authenticated);
        setChecking(false);
        if (session.authenticated) void refresh();
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => { active = false; };
  }, []);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "We couldn’t sign you in. Check your details and try again.");
        return;
      }
      setAuth(true);
      setPassword("");
      void refresh();
    } catch {
      setError("The sign-in service is temporarily unavailable. Please try again.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuth(false);
    setData(null);
    setTab("Overview");
  }

  const rows = useMemo(
    () => (data?.rows || []).filter((row) =>
      !search || row.some((value) => String(value ?? "").toLowerCase().includes(search.toLowerCase())),
    ),
    [data?.rows, search],
  );

  if (checking) return <LoadingScreen />;

  if (!auth) {
    return (
      <main className="login">
        <section className="login-panel">
          <div className="login-content">
            <Brand large />
            <p className="eyebrow">YOUR PRIVATE RESEARCH WORKSPACE</p>
            <h1>Clarity for every<br /><span>market decision.</span></h1>
            <p className="login-description">
              A considered workspace for Indian-equity research, swing-trading signals and disciplined review.
            </p>
            <form onSubmit={login}>
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="username" value={email}
                onChange={(event) => setEmail(event.target.value)} required
                placeholder="you@example.com" />
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password}
                onChange={(event) => setPassword(event.target.value)} required
                placeholder="Enter your password" />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="primary" type="submit">
                Sign in <ArrowRight size={17} />
              </button>
            </form>
            <div className="login-security"><ShieldCheck size={15} /> Private access · Secure session</div>
          </div>
          <aside className="login-aside">
            <div className="aside-orbit orbit-one" />
            <div className="aside-orbit orbit-two" />
            <div className="login-art" aria-hidden="true">
              <div className="art-glow" />
              <svg viewBox="0 0 520 300" role="presentation">
                <defs>
                  <linearGradient id="signalLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#8bc9a0" stopOpacity=".08" />
                    <stop offset=".55" stopColor="#a8e5b8" stopOpacity=".95" />
                    <stop offset="1" stopColor="#e0f5e5" stopOpacity=".3" />
                  </linearGradient>
                  <linearGradient id="signalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#9bd8aa" stopOpacity=".22" />
                    <stop offset="1" stopColor="#9bd8aa" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g className="art-grid">
                  <path d="M20 50H500M20 110H500M20 170H500M20 230H500" />
                  <path d="M80 25V265M180 25V265M280 25V265M380 25V265M480 25V265" />
                </g>
                <path className="art-area" d="M20 210 C65 205 75 170 112 184 S164 210 202 157 S260 170 294 125 S355 145 385 91 S444 100 500 43 L500 265 L20 265Z" />
                <path className="art-line" d="M20 210 C65 205 75 170 112 184 S164 210 202 157 S260 170 294 125 S355 145 385 91 S444 100 500 43" />
                <circle className="art-point" cx="385" cy="91" r="5" />
                <circle className="art-point-halo" cx="385" cy="91" r="13" />
                <g className="art-candles">
                  <path d="M105 85V145M95 102H115V128H95Z M155 65V130M145 82H165V111H145Z M205 95V160M195 112H215V140H195Z M255 45V112M245 63H265V91H245Z M305 72V132M295 88H315V116H295Z M355 30V96M345 47H365V76H345Z" />
                </g>
              </svg>
              <div className="art-caption"><span className="art-pulse" /> SIGNAL, WITH CONTEXT <span>ARPHAX / 01</span></div>
            </div>
            <div className="aside-copy">
              <span className="aside-kicker">THE ARPHAXTRADE APPROACH</span>
              <h2>Less noise.<br /><em>More conviction.</em></h2>
              <p>Research first. Risk always.<br />Every signal deserves context.</p>
            </div>
            <div className="aside-bottom"><span>01&nbsp; SIGNAL</span><span>02&nbsp; RISK</span><span>03&nbsp; REVIEW</span></div>
          </aside>
        </section>
      </main>
    );
  }

  const lastRefresh = data?.fetchedAt
    ? new Date(data.fetchedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "Not connected";

  return (
    <main className="app">
      <aside className="sidebar">
        <Brand />
        <div className="nav-section-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-item ${tab === name ? "active" : ""}`}
              onClick={() => setTab(name)} aria-current={tab === name ? "page" : undefined}>
              <Icon size={18} strokeWidth={1.8} /><span>{name}</span>
              {name === "Forecasts" && data?.configured && <span className="nav-count">{data.rows.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="environment-card">
            <span className="status-dot" />
            <div><b>Test environment</b><small>Paper mode · Read only</small></div>
          </div>
          <button className="profile-row" onClick={logout}>
            <span className="profile-avatar">TU</span>
            <span className="profile-details"><b>Test User</b><small>Sign out</small></span>
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      <section className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <b>{tab}</b></div>
          <div className="topbar-actions">
            <span className="mode-pill"><span className="status-dot" /> PAPER TRADING</span>
            <button className="icon-button" aria-label="Help"><CircleHelp size={19} /></button>
            <span className="top-avatar">TU</span>
          </div>
        </header>

        <article className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">INDIA EQUITIES <span>·</span> RESEARCH WORKSPACE</p>
              <h1>{tab === "Overview" ? "Good to see you." : tab}</h1>
              <p className="page-subtitle">A clear view of your research, model outputs and portfolio risk.</p>
            </div>
            <div className="heading-art" aria-hidden="true">
              <span className="heading-art-label">RESEARCH IN MOTION</span>
              <svg viewBox="0 0 220 72"><path d="M2 58H218M2 36H218M2 14H218" /><path className="heading-trace" d="M3 54 L27 48 L44 52 L67 30 L87 38 L111 18 L132 29 L154 12 L174 22 L196 7 L217 13" /><circle cx="196" cy="7" r="3" /></svg>
              <span className="heading-art-foot">DISCIPLINE OVER NOISE</span>
            </div>
            <button className="refresh-button" onClick={() => void refresh()} disabled={loading}>
              <RefreshCw size={16} className={loading ? "spin" : ""} />
              {loading ? "Refreshing…" : "Refresh data"}
            </button>
          </div>

          <div className="notice">
            <ShieldCheck size={18} />
            <p><b>Paper trading only.</b> No live orders or broker connection. Forecasts are research outputs, not investment advice.</p>
            <span className="notice-tag">READ ONLY</span>
          </div>

          <section className="metrics" aria-label="Workspace summary">
            <div className="metric-card">
              <span className="metric-label">FORECAST RECORDS</span>
              <strong>{data?.configured ? data.rows.length.toLocaleString("en-IN") : "—"}</strong>
              <span className="metric-foot">Records returned by source</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">DATA SOURCE</span>
              <strong className="metric-word">{data?.configured ? "Databricks" : "Not connected"}</strong>
              <span className="metric-foot metric-truncate">{data?.table || "Forecast table pending"}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">MODEL FEED</span>
              <strong className="metric-word">{data?.configured ? "Available" : "Awaiting data"}</strong>
              <span className="metric-foot">Read-only forecast connection</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">LAST UPDATED</span>
              <strong className="metric-word">{data?.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}</strong>
              <span className="metric-foot">{lastRefresh}</span>
            </div>
          </section>

          <section className="output-section">
            <div className="section-heading">
              <div><h2>Forecast output</h2><p>Live records returned by your configured Unity Catalog table.</p></div>
              <label className="search-field">
                <Search size={16} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records" aria-label="Search forecast records" />
              </label>
            </div>

            {data?.error ? (
              <div className="empty-state"><Database size={25} /><h3>There’s an issue with the forecast query</h3><p>{data.error}</p></div>
            ) : !data?.configured ? (
              <div className="empty-state">
                <span className="empty-icon"><Database size={23} /></span>
                <h3>Your forecast data will appear here</h3>
                <p>Connect Databricks and configure <code>ARPHAX_FORECAST_TABLE</code> in Vercel to display real model outputs. No sample predictions are shown.</p>
                <span className="empty-caption"><ShieldCheck size={14} /> Your workspace is ready for a live data connection</span>
              </div>
            ) : !rows.length ? (
              <div className="empty-state"><span className="empty-icon"><BarChart3 size={23} /></span><h3>No matching forecast records</h3><p>Try another search, or refresh the data source.</p></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead><tr>{data.columns.map((column) => <th key={column.name}>{column.name.replaceAll("_", " ")}</th>)}</tr></thead>
                  <tbody>{rows.map((row, index) => (
                    <tr key={index}>{row.map((value, cellIndex) => (
                      <td key={cellIndex}>{typeof value === "number"
                        ? value.toLocaleString("en-IN", { maximumFractionDigits: 3 })
                        : String(value ?? "—")}</td>
                    ))}</tr>
                  ))}</tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="footer"><span><ShieldCheck size={14} /> Secure test workspace</span><span>ArphaxTrade <i>·</i> Research build 0.3</span></footer>
        </article>
      </section>
    </main>
  );
}
