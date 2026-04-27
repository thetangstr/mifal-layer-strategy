// MIFAL Layer Strategy — Layer Definitions + Analysis Framework
// Each layer scored on shovel-potential dimensions

import type { LayerDef, LayerSlug, CommoditizationScore, LayerDecision } from "./types";

// ─── The 7 Layers (Fixed Taxonomy) ──────────────────────────────────────────────

export const LAYERS: LayerDef[] = [
  {
    slug: "inference",
    name: "Inference / Model Serving",
    description: "Raw compute for model inference: GPU fleet, endpoint management, autoscaling, multi-provider routing.",
    position: 1,
    shovelThesis: "Marginal. Already commoditizing rapidly (Groq, Cerebras, OpenRouter, vLLM). No durable moat, margin compression ongoing.",
    analogousWinners: [],
    mifalStartingPosition: "none",
    mifalAssets: [],
  },
  {
    slug: "agent-primitives",
    name: "Agent Primitives",
    description: "Base SDKs for agentic behavior: memory, tool use, session management, context management.",
    position: 2,
    shovelThesis: "Weak shovel candidate. Highly fragmented, most frameworks roll their own. Commoditization risk: if OpenAI/Anthropic bake primitives into the model layer, third-party SDKs get squeezed.",
    analogousWinners: [],
    mifalStartingPosition: "partial",
    mifalAssets: ["MNEME (memory)", "Hermes Agent primitives"],
  },
  {
    slug: "orchestration",
    name: "Orchestration / Runtime",
    description: "Multi-agent coordination, workflow state machines, human-in-the-loop, templates.",
    position: 3,
    shovelThesis: "Medium. Dify (1.4M installs), LangGraph, CrewAI all competing. But: the Vercel moment hasn't happened — deployment still painful. Fragmentation is high. Commoditization opportunity: make multi-agent flow deployment as easy as git push.",
    analogousWinners: ["Vercel (frontend deploy)", "Netlify (frontend deploy)"],
    mifalStartingPosition: "partial",
    mifalAssets: ["Forge workflows"],
  },
  {
    slug: "control-plane",
    name: "Control Plane / Governance",
    description: "Permissions, policies, audit trails, cost attribution, session identity, RBAC for agents.",
    position: 4,
    shovelThesis: "Strongest shovel candidate. Every enterprise AI deployment hits the governance wall: who can do what, what did the agent do, how do we limit cost/scope. Nobody has made this zero-config. MIFAL's Guardian is already a real policy engine. This is the Stripe of the agent factory stack — mandatory, complex, unsexy, and sticky once adopted.",
    analogousWinners: ["Stripe (payments complexity)", "Auth0/Clerk (auth complexity)", "Datadog (observability complexity)"],
    mifalStartingPosition: "strong",
    mifalAssets: ["Guardian (policy engine)", "Zeus (routing + cost tracking)", "MNEME (session identity)"],
  },
  {
    slug: "protocol",
    name: "Protocol / Interoperability",
    description: "MCP (Model Context Protocol), A2A (Agent-to-Agent), and emerging standards for agent communication.",
    position: 5,
    shovelThesis: "Speculative. Standards war in early innings — similar to HTTP vs SOAP in 1999. Commoditization play: be the Cloudflare of protocols (make the right protocol the easy protocol). Risk: backing wrong standard. Timing: just right — MCP gaining momentum, A2A emerging.",
    analogousWinners: ["Cloudflare (protocol translation)", "Nginx (HTTP routing)", "LetsEncrypt (HTTPS adoption)"],
    mifalStartingPosition: "partial",
    mifalAssets: ["Forge MCP registry"],
  },
  {
    slug: "workspace",
    name: "Workspace / Deployment",
    description: "Agent deployment environments, CI/CD for agents, sandboxing, scaling, versioning.",
    position: 6,
    shovelThesis: "Strong. The git-push-for-agents opportunity. Currently deploying agents is painful — custom infra, fragile configs, no preview environments. Analogous to Vercel before they existed. But: AWS Lambda, Bedrock, Vertex all trying to own this layer too. Commoditization is happening from above (cloud) and below (frameworks). MIFAL's Forge is a credible foundation.",
    analogousWinners: ["Vercel (frontend deploy)", "Railway (general deploy)", "Render (general deploy)"],
    mifalStartingPosition: "partial",
    mifalAssets: ["Forge (workspace/deployment)"],
  },
  {
    slug: "trust-safety",
    name: "Trust & Safety / Eval",
    description: "Evaluation harnesses, safety benchmarks, jailbreak resistance, output filtering, bias detection.",
    position: 7,
    shovelThesis: "Niche. Primarily enterprise procurement requirements. Not a universal developer pain point — eval belongs in the model layer, not the factory. This is a compliance feature, not a shovel.",
    analogousWinners: [],
    mifalStartingPosition: "partial",
    mifalAssets: ["Guardian (safety patterns)", "Eval tools (external)"],
  },
];

export const LAYER_MAP = Object.fromEntries(LAYERS.map(l => [l.slug, l]));

// ─── Commoditization Scoring Engine ─────────────────────────────────────────────

// Per-layer dimension weights (sum to 100 across all dimensions for composite)
const DIMENSION_WEIGHTS: Record<string, number> = {
  developer_pain:       25,
  standardization:      15,
  switching_cost:       20,
  adjacency_to_winners: 15,
  timing:              15,
  mifal_fit:           10,
};

// Heuristic scoring function — calibribrated against the analogous winners
function scoreDimension(slug: LayerSlug, dim: CommoditizationScore["dimension"]): CommoditizationScore {
  const scores: Record<LayerSlug, Record<string, { score: number; reasoning: string; evidence: string[] }>> = {
    inference: {
      developer_pain:       { score: 30, reasoning: "APIs exist, SDKs are decent. Not that painful.", evidence: ["OpenRouter unified API works fine"] },
      standardization:      { score: 80, reasoning: "OpenAI-compatible API is de-facto standard. Converging fast.", evidence: ["vLLM, TGI, all speak OpenAI API"] },
      switching_cost:       { score: 25, reasoning: "Easy to switch providers. Just change endpoint.", evidence: [] },
      adjacency_to_winners: { score: 20, reasoning: "Winners (Vercel, Supabase) don't need inference — they consume it.", evidence: [] },
      timing:              { score: 85, reasoning: "Already commoditized. Late to the opportunity.", evidence: ["Groq at $0.07/M input tokens", "Cerebras flat-rate pricing"] },
      mifal_fit:           { score: 5, reasoning: "No inference assets. Not a differentiator.", evidence: [] },
    },
    "agent-primitives": {
      developer_pain:       { score: 55, reasoning: "Building memory/context from scratch is painful. But SDKs exist.", evidence: ["Every framework has its own memory implementation"] },
      standardization:      { score: 25, reasoning: "Highly fragmented. Each provider has custom primitives.", evidence: ["OpenAI Assistants API vs Claude vs Gemini all different"] },
      switching_cost:       { score: 30, reasoning: "Porting memory/tool code between frameworks is non-trivial.", evidence: [] },
      adjacency_to_winners: { score: 45, reasoning: "Model providers (OpenAI, Anthropic) increasingly bake primitives into the model layer.", evidence: ["OpenAI Model Context Protocol signals this"] },
      timing:              { score: 50, reasoning: "In the window — but risk of model providers collapsing this layer.", evidence: [] },
      mifal_fit:           { score: 35, reasoning: "MNEME exists but narrow. Not a strong foundation.", evidence: ["MNEME memory system"] },
    },
    orchestration: {
      developer_pain:       { score: 70, reasoning: "Deploying multi-agent flows is painful. No git-push equivalent.", evidence: ["Dify requires manual Docker deploy for prod"] },
      standardization:      { score: 20, reasoning: "Extremely fragmented. LangGraph, CrewAI, AutoGen, Agno all different paradigms.", evidence: ["1.4M Dify installs but no dominant standard"] },
      switching_cost:       { score: 40, reasoning: "Workflows are somewhat portable (JSON/YAML) but integrations aren't.", evidence: [] },
      adjacency_to_winners: { score: 55, reasoning: "Winners (Vercel, Railway) are adjacent — could expand into agents.", evidence: ["Vercel acquired a workflow startup"] },
      timing:              { score: 65, reasoning: "Window is open. Vercel moment for agents hasn't happened yet.", evidence: [] },
      mifal_fit:           { score: 50, reasoning: "Forge has workflow builder. Credible foundation but not yet the Vercel.", evidence: ["Forge workflow builder verified"] },
    },
    "control-plane": {
      developer_pain:       { score: 90, reasoning: "Enterprise governance is a constant nightmare. No zero-config solution exists.", evidence: ["Every enterprise AI project reinventing RBAC", "Cost overruns from uncontrolled agent loops"] },
      standardization:      { score: 30, reasoning: "Each enterprise rolls custom. No standard model for agent governance.", evidence: [] },
      switching_cost:       { score: 75, reasoning: "Once audit trails, RBAC, and cost limits are wired in, ripping out is painful.", evidence: ["Enterprise procurement locks in governance tools"] },
      adjacency_to_winners: { score: 85, reasoning: "Every winner (Vercel, Stripe, Datadog) is fundamentally a control-plane play.", evidence: ["Stripe = payments control plane", "Datadog = observability control plane"] },
      timing:              { score: 70, reasoning: "Just right. Enterprises are hitting the governance wall NOW. Market is forming.", evidence: ["Guardian policy engine exists and works"] },
      mifal_fit:           { score: 85, reasoning: "Guardian (policy), Zeus (cost/routing), MNEME (identity). Real, working assets.", evidence: ["Guardian: 62 tests, 30 jailbreak patterns, hot-reload", "Zeus: live cost per request", "MNEME: session identity"] },
    },
    protocol: {
      developer_pain:       { score: 50, reasoning: "MCP is messy but improving. A2A is barely existent. Dev pain is medium.", evidence: ["MCP server ecosystem growing but inconsistent"] },
      standardization:      { score: 15, reasoning: "Standards war. MCP vs alternatives. Unclear which wins.", evidence: ["MCP vs OpenAI's protocol attempts", "A2A just emerged"] },
      switching_cost:       { score: 35, reasoning: "Protocol adapters can abstract, but lock-in at the registry level.", evidence: [] },
      adjacency_to_winners: { score: 60, reasoning: "Winners will need protocols to interoperate. Whoever enables that, wins.", evidence: ["Cloudflare built on HTTP/TCP/IP protocols"] },
      timing:              { score: 60, reasoning: "MCP gaining momentum. Window is open but not closing yet.", evidence: ["Anthropic, Google, Serverworks all supporting MCP"] },
      mifal_fit:           { score: 45, reasoning: "Forge has MCP registry. Starting position exists but not dominant.", evidence: ["Forge MCP registry link verified"] },
    },
    workspace: {
      developer_pain:       { score: 75, reasoning: "Agent deployment is painful. No preview environments, fragile configs.", evidence: ["E2B sandboxing is complex to configure", "No Vercel-equivalent for agents"] },
      standardization:      { score: 25, reasoning: "Fragmented. Docker, Kubernetes, serverless all competing.", evidence: [] },
      switching_cost:       { score: 50, reasoning: "Once an agent is deployed and tuned on a platform, migration is non-trivial.", evidence: [] },
      adjacency_to_winners: { score: 65, reasoning: "Cloud providers (AWS, GCP) pushing hard into agent deployment.", evidence: ["Bedrock AgentCore", "Vertex AI Agent Builder"] },
      timing:              { score: 55, reasoning: "Window is open but AWS/Google moving fast. Risk of commoditization from above.", evidence: [] },
      mifal_fit:           { score: 60, reasoning: "Forge is a real workspace. Not as complete as Vercel but a foundation.", evidence: ["Forge verified at mifal.vezran.ai"] },
    },
    "trust-safety": {
      developer_pain:       { score: 45, reasoning: "Mostly an enterprise procurement concern, not a daily dev pain.", evidence: ["Eval harnesses exist but not standardized"] },
      standardization:      { score: 20, reasoning: "No standard eval framework. RAI is fragmented.", evidence: ["No dominant trust/safety standard"] },
      switching_cost:       { score: 55, reasoning: "Once integrated into compliance workflow, sticky.", evidence: [] },
      adjacency_to_winners: { score: 40, reasoning: "Not a winning layer historically. Security tools yes, but not a platform.", evidence: ["Snyk, Wiz are security, not trust/safety platform"] },
      timing:              { score: 40, reasoning: " enterprises care but it's not a universal dev pain.", evidence: [] },
      mifal_fit:           { score: 40, reasoning: "Guardian has safety patterns. But this is compliance, not a platform.", evidence: ["Guardian: 30 jailbreak patterns, 6 PII types"] },
    },
  };

  const entry = scores[slug][dim];
  if (!entry) throw new Error(`No score entry for ${slug}/${dim}`);
  return {
    dimension: dim,
    score: entry.score,
    reasoning: entry.reasoning,
    evidence: entry.evidence,
  };
}

export function computeCommoditizationScores(slug: LayerSlug): CommoditizationScore[] {
  const dims: CommoditizationScore["dimension"][] = [
    "developer_pain", "standardization", "switching_cost",
    "adjacency_to_winners", "timing", "mifal_fit",
  ];
  return dims.map(dim => scoreDimension(slug, dim));
}

export function computeCompositeScore(scores: CommoditizationScore[]): number {
  let total = 0;
  for (const s of scores) {
    total += (s.score * (DIMENSION_WEIGHTS[s.dimension] ?? 10)) / 100;
  }
  return Math.round(total);
}

// ─── Decision Engine ─────────────────────────────────────────────────────────────

export function computeRecommendation(slug: LayerSlug): {
  decision: LayerDecision;
  confidence: number;
  justification: string;
  keyEvidence: string[];
} {
  const scores = computeCommoditizationScores(slug);
  const composite = computeCompositeScore(scores);
  const layer = LAYER_MAP[slug]!; // All slugs are defined in LAYERS

  // Decision logic
  if (composite >= 65) {
    if (layer.mifalStartingPosition === "strong") {
      return {
        decision: "build",
        confidence: 0.85,
        justification: `Shovel signal very strong (${composite}/100). MIFAL has strong starting position via ${layer.mifalAssets.join(", ")}. High developer pain + high switching cost = durable moat.`,
        keyEvidence: layer.mifalAssets,
      };
    } else if (layer.mifalStartingPosition === "partial") {
      return {
        decision: "partner",
        confidence: 0.65,
        justification: `High commoditization potential (${composite}/100) but MIFAL only has partial assets (${layer.mifalAssets.join(", ") || "none"}). Partner or acquire to fill gaps.`,
        keyEvidence: layer.mifalAssets,
      };
    } else {
      return {
        decision: "compete",
        confidence: 0.5,
        justification: `Strong shovel signal (${composite}/100) but MIFAL has no starting position. Greenfield opportunity — but high risk.`,
        keyEvidence: [],
      };
    }
  } else if (composite >= 45) {
    if (layer.mifalStartingPosition === "strong") {
      return {
        decision: "build",
        confidence: 0.7,
        justification: `Medium-high shovel signal (${composite}/100). MIFAL has strong assets. Worth doubling down.`,
        keyEvidence: layer.mifalAssets,
      };
    } else if (layer.mifalStartingPosition === "partial") {
      return {
        decision: "partner",
        confidence: 0.6,
        justification: `Medium commoditization signal (${composite}/100). MIFAL partial position. Don't bet the farm yet.`,
        keyEvidence: layer.mifalAssets,
      };
    }
    return { decision: "skip", confidence: 0.6, justification: `Low commoditization potential (${composite}/100) + no MIFAL assets. Not the layer to own.`, keyEvidence: [] };
  } else {
    return {
      decision: "skip",
      confidence: 0.75,
      justification: `Low shovel signal (${composite}/100). ${layer.shovelThesis}`,
      keyEvidence: [],
    };
  }
}
