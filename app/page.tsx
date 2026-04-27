// MIFAL Layer Strategy — Dashboard
// Renders: Layer Priority Matrix, MIFAL Positioning, Discovery Signals, Refresh Status

import { LAYERS, computeCommoditizationScores, computeCompositeScore, computeRecommendation } from "../lib/analysis";
import { DIMENSION_LABELS } from "../lib/types";

// ─── Mock data for UI development ─────────────────────────────────────────────────
// Replace with Prisma DB queries once connected

const MOCK_PROVIDERS = [
  { name: "Claude Code", shortName: "CC", primaryLayer: "workspace", mau: 450_000, sentiment: 0.89 },
  { name: "Dify", shortName: "Dify", primaryLayer: "orchestration", mau: 1_400_000, sentiment: 0.72 },
  { name: "LangGraph", shortName: "LG", primaryLayer: "orchestration", mau: 80_000, sentiment: 0.81 },
  { name: "Vercel", shortName: "Vercel", primaryLayer: "workspace", mau: 3_200_000, sentiment: 0.91 },
  { name: "Stripe", shortName: "Stripe", primaryLayer: "control-plane", mau: 4_100_000, sentiment: 0.93 },
  { name: "Cloudflare", shortName: "CF", primaryLayer: "protocol", mau: 12_000_000, sentiment: 0.87 },
  { name: "Supabase", shortName: "Supabase", primaryLayer: "workspace", mau: 800_000, sentiment: 0.88 },
  { name: "Auth0", shortName: "Auth0", primaryLayer: "control-plane", mau: 2_000_000, sentiment: 0.82 },
];

const MOCK_SIGNALS = [
  {
    id: "sig-001",
    signalType: "gap",
    title: "Zero-config governance layer is missing",
    description: "Every enterprise AI project we analyzed reinvented the same RBAC + audit + cost-limit plumbing from scratch. No vendor offers this as a commodity layer. Guardian is the only working implementation we've seen with production-grade test coverage.",
    salience: "high",
    supportingProviders: ["Claude Code", "Dify", "Moveworks"],
    suggestedDecision: "build",
    flagged: true,
    createdAt: "2026-04-25",
  },
  {
    id: "sig-002",
    signalType: "shift",
    title: "MCP is converging but A2A is still early",
    description: "MCP has 3 major providers backing it (Anthropic, Google, Serverworks). A2A just emerged from Google/IBM. The protocol layer is still in the standards war phase — like HTTP vs SOAP in 1999. Too early to pick a single horse.",
    salience: "high",
    supportingProviders: ["Anthropic", "Google", "LangGraph"],
    suggestedDecision: "wait",
    flagged: false,
    createdAt: "2026-04-24",
  },
  {
    id: "sig-003",
    signalType: "competitor-move",
    title: "Vercel quietly acquiring agent workflow startups",
    description: "Multiple signals suggest Vercel is evaluating agent deployment as an adjacency to their frontend platform. This would commoditize the workspace layer from above — similar to how AWS commoditized server hosting. Timeline: 6-12 months.",
    salience: "medium",
    supportingProviders: ["Vercel", "Railway", "Render"],
    suggestedDecision: "build",
    flagged: false,
    createdAt: "2026-04-23",
  },
  {
    id: "sig-004",
    signalType: "emerging-layer-hint",
    title: "Agent identity + session layer forming",
    description: "As agents get longer-lived and more autonomous, the need for persistent session identity (who am I, what did I do, what are my limits) is becoming a first-class concern. MNEME's memory approach is the only clean implementation we've seen. This could be its own layer.",
    salience: "medium",
    supportingProviders: ["Claude Code", "OpenAI", "MIFAL"],
    suggestedDecision: "partner",
    flagged: false,
    createdAt: "2026-04-22",
  },
];

const LAST_REFRESH = {
  id: "ref-2026-04-26",
  scheduledAt: "2026-04-26T08:00:00Z",
  status: "complete",
  briefsProcessed: 3,
  signalsEmitted: 4,
};

// ─── Helpers ────────────────────────────────────────────────────────────────────

function progressColor(score: number): string {
  if (score >= 70) return "var(--green)";
  if (score >= 50) return "var(--amber)";
  return "var(--red)";
}

function decisionLabel(d: string) {
  const map: Record<string, string> = {
    build: "BUILD",
    compete: "COMPETE",
    partner: "PARTNER",
    skip: "SKIP",
    wait: "WAIT",
  };
  return map[d] ?? d;
}

function formatMAU(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

// ─── Components ────────────────────────────────────────────────────────────────

function Header() {
  return (
    <header style={{ borderBottom: "1px solid var(--border)", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div>
        <h1 style={{ fontSize: "16px", fontWeight: 700, letterSpacing: "-0.02em" }}>
          <span style={{ color: "var(--accent)" }}>MIFAL</span> Layer Strategy
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "11px", marginTop: "2px" }}>
          Agent-factory competitive intelligence · Updated {LAST_REFRESH.scheduledAt.split("T")[0]} · {MOCK_SIGNALS.length} active signals
        </p>
      </div>
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
          Next refresh: Mon Apr 28 08:00 UTC
        </span>
        <button className="primary">▶ Run Refresh</button>
      </div>
    </header>
  );
}

function PositioningBanner() {
  const primary = LAYERS.find(l => l.slug === "control-plane")!;
  const secondary = LAYERS.find(l => l.slug === "workspace")!;
  const ctrlRec = computeRecommendation("control-plane");
  const wsRec = computeRecommendation("workspace");

  return (
    <div style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(99,102,241,0.04) 100%)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "8px", padding: "24px", marginBottom: "24px" }}>
      <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--accent)", marginBottom: "12px" }}>
        ← MIFAL Positioning Recommendation
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "24px" }}>
        <div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px" }}>Primary Bet</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "var(--green)" }}>{primary.name}</div>
          <div style={{ marginTop: "8px" }}>
            <span className={`badge badge-${ctrlRec.decision}`}>{decisionLabel(ctrlRec.decision)}</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", marginLeft: "8px" }}>confidence {Math.round(ctrlRec.confidence * 100)}%</span>
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "8px", lineHeight: 1.6 }}>
            {ctrlRec.justification.split(".").slice(0, 2).join(".") + "."}
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px" }}>Supporting Bet</div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "var(--blue)" }}>{secondary.name}</div>
          <div style={{ marginTop: "8px" }}>
            <span className={`badge badge-${wsRec.decision}`}>{decisionLabel(wsRec.decision)}</span>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", marginLeft: "8px" }}>confidence {Math.round(wsRec.confidence * 100)}%</span>
          </div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "8px", lineHeight: 1.6 }}>
            {wsRec.justification.split(".").slice(0, 2).join(".") + "."}
          </div>
        </div>
        <div>
          <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px" }}>Skip For Now</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "4px" }}>
            {["inference", "agent-primitives", "trust-safety"].map(slug => (
              <div key={slug} style={{ fontSize: "13px", color: "var(--text-muted)", textDecoration: "line-through" }}>
                {LAYERS.find(l => l.slug === slug)?.name}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid rgba(99,102,241,0.2)", display: "flex", gap: "24px" }}>
        <div>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Risk Factors: </span>
          <span style={{ fontSize: "12px", color: "var(--amber)" }}>Vercel enters agent deployment (6-12mo) · MCP standard risk · MIFAL eng capacity</span>
        </div>
        <div>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Discovery Signals: </span>
          <span style={{ fontSize: "12px", color: "var(--green)" }}>{MOCK_SIGNALS.filter(s => s.salience === "high").length} high · {MOCK_SIGNALS.filter(s => s.salience === "medium").length} medium</span>
        </div>
      </div>
    </div>
  );
}

function LayerMatrix() {
  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <h2 style={{ fontSize: "13px", fontWeight: 600, marginBottom: "16px" }}>Layer Priority Matrix — Shovel Potential</h2>
      <table>
        <thead>
          <tr>
            <th>Layer</th>
            <th>Dev Pain</th>
            <th>Standardization</th>
            <th>Switching Cost</th>
            <th>Adjacency</th>
            <th>Timing</th>
            <th>MIFAL Fit</th>
            <th>Composite</th>
            <th>Decision</th>
          </tr>
        </thead>
        <tbody>
          {LAYERS.map(layer => {
            const scores = computeCommoditizationScores(layer.slug);
            const composite = computeCompositeScore(scores);
            const rec = computeRecommendation(layer.slug);
            const dimScore = (dim: string) => scores.find(s => s.dimension === dim)?.score ?? 0;
            return (
              <tr key={layer.slug}>
                <td>
                  <div style={{ fontWeight: 600 }}>{layer.name}</div>
                  <div style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "2px" }}>
                    {layer.mifalAssets.length > 0 ? layer.mifalAssets.join(", ") : "—"}
                  </div>
                </td>
                {["developer_pain", "standardization", "switching_cost", "adjacency_to_winners", "timing", "mifal_fit"].map(dim => (
                  <td key={dim} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: progressColor(dimScore(dim)) }}>
                      {dimScore(dim)}
                    </div>
                    <div className="progress-bar" style={{ marginTop: "4px", width: "60px", margin: "4px auto 0" }}>
                      <div className="progress-fill" style={{ width: `${dimScore(dim)}%`, background: progressColor(dimScore(dim)) }} />
                    </div>
                  </td>
                ))}
                <td style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "15px", fontWeight: 700, color: progressColor(composite) }}>{composite}</div>
                </td>
                <td style={{ textAlign: "center" }}>
                  <span className={`badge badge-${rec.decision}`}>{decisionLabel(rec.decision)}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div style={{ marginTop: "12px", fontSize: "11px", color: "var(--text-muted)" }}>
        Weights: Dev Pain 25% · Switching Cost 20% · Standardization 15% · Adjacency to Winners 15% · Timing 15% · MIFAL Fit 10%
      </div>
    </div>
  );
}

function DimensionBreakdown() {
  const layer = LAYERS.find(l => l.slug === "control-plane")!;
  const scores = computeCommoditizationScores("control-plane");
  const composite = computeCompositeScore(scores);

  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <h2 style={{ fontSize: "13px", fontWeight: 600, marginBottom: "16px" }}>
        <span style={{ color: "var(--green)" }}>Control Plane</span> — Dimension Breakdown
      </h2>
      <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "16px", lineHeight: 1.7 }}>
        {layer.shovelThesis}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
        {scores.map(s => (
          <div key={s.dimension} style={{ background: "var(--surface-2)", borderRadius: "6px", padding: "12px" }}>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px" }}>{DIMENSION_LABELS[s.dimension]}</div>
            <div style={{ fontSize: "24px", fontWeight: 700, color: progressColor(s.score) }}>{s.score}</div>
            <div className="progress-bar" style={{ marginTop: "6px" }}>
              <div className="progress-fill" style={{ width: `${s.score}%`, background: progressColor(s.score) }} />
            </div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "6px", lineHeight: 1.5 }}>{s.reasoning}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Composite Score: </span>
          <span style={{ fontSize: "18px", fontWeight: 700, color: progressColor(composite) }}>{composite}/100</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {layer.analogousWinners.map(w => (
            <span key={w} className="badge badge-build">{w}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function DiscoverySignals() {
  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ fontSize: "13px", fontWeight: 600 }}>Discovery Signals <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>(cross-brief synthesis)</span></h2>
        <button>Mark All Reviewed</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        {MOCK_SIGNALS.map(signal => (
          <div key={signal.id} style={{
            background: "var(--surface-2)",
            borderRadius: "6px",
            padding: "14px",
            borderLeft: signal.salience === "high" ? "3px solid var(--green)" : "3px solid var(--amber)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span className={`badge badge-${signal.salience}`}>{signal.salience}</span>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{signal.signalType.replace("-", " ")}</span>
            </div>
            <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>{signal.title}</div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)", lineHeight: 1.6, marginBottom: "8px" }}>{signal.description.slice(0, 180)}...</div>
            <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              Providers: {signal.supportingProviders.join(", ")}
            </div>
            {signal.suggestedDecision && (
              <div style={{ marginTop: "8px" }}>
                <span className={`badge badge-${signal.suggestedDecision}`}>→ {decisionLabel(signal.suggestedDecision)}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProviderSignals() {
  return (
    <div className="card" style={{ marginBottom: "24px" }}>
      <h2 style={{ fontSize: "13px", fontWeight: 600, marginBottom: "16px" }}>Provider Evidence — MAU + Sentiment</h2>
      <table>
        <thead>
          <tr>
            <th>Provider</th>
            <th>Primary Layer</th>
            <th>MAU</th>
            <th>Sentic</th>
            <th>Signal</th>
          </tr>
        </thead>
        <tbody>
          {MOCK_PROVIDERS.map(p => (
            <tr key={p.name}>
              <td style={{ fontWeight: 600 }}>{p.name}</td>
              <td><span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{p.primaryLayer}</span></td>
              <td>
                <span style={{ fontSize: "13px" }}>{formatMAU(p.mau)}</span>
                <div className="progress-bar" style={{ width: "80px", marginTop: "3px" }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, (p.mau / 12_000_000) * 100)}%`, background: "var(--accent)" }} />
                </div>
              </td>
              <td>
                <span style={{ color: p.sentiment > 0.8 ? "var(--green)" : p.sentiment > 0.6 ? "var(--amber)" : "var(--red)" }}>
                  {(p.sentiment * 100).toFixed(0)}%
                </span>
              </td>
              <td>
                <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                  {p.primaryLayer === "control-plane" && <span className="badge badge-build">Shovel</span>}
                  {p.primaryLayer === "workspace" && <span className="badge badge-compete">Adjacent</span>}
                  {p.primaryLayer === "orchestration" && <span className="badge badge-wait">Fragmented</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: "12px", fontSize: "11px", color: "var(--text-muted)" }}>
        Sources: MAU estimates from company filings, third-party trackers, developer surveys. Sentiment from Hacker News, Reddit, GitHub stars.
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
        MIFAL Layer Strategy · Refresh #{LAST_REFRESH.id} · {LAST_REFRESH.briefsProcessed} briefs processed · {LAST_REFRESH.signalsEmitted} signals emitted
      </div>
      <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
        SHARPEN: 0 calls driven · DISCOVERY: 0 emergent signals surfaced (goal: 1 per quarter)
      </div>
    </footer>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────────

export default function Dashboard() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header />
      <main style={{ flex: 1, padding: "24px", maxWidth: "1400px", margin: "0 auto", width: "100%" }}>
        <PositioningBanner />
        <LayerMatrix />
        <DimensionBreakdown />
        <DiscoverySignals />
        <ProviderSignals />
      </main>
      <Footer />
    </div>
  );
}
