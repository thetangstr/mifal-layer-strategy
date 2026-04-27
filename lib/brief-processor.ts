// LLM Brief Processor — parses #agent-harry messages into structured signals
// Uses the deep-interview SHARPEN/DISCOVERY framework from mifal-provider-scoring-2026-04-26

export interface RawBrief {
  ts: string;
  user: string;
  text: string;
  thread_ts?: string;
  reply_count?: number;
}

export interface ParsedBrief {
  ts: string;
  entities: string[]; // provider/company names
  layers: string[]; // agent-factory layers mentioned
  signals: Signal[];
  sentiment: "positive" | "negative" | "neutral" | "uncertain";
  rawExerpt: string;
}

export interface Signal {
  type: "sharpen" | "discovery";
  call: string; // what the user should do
  evidence: string; // supporting evidence
  confidence: number; // 0-1
}

// Provider keywords for entity extraction
const PROVIDER_ALIASES: Record<string, string> = {
  "openai": "OpenAI",
  "anthropic": "Anthropic",
  "google": "Google DeepMind",
  "deepmind": "Google DeepMind",
  "vertex": "Vertex AI",
  "aws": "AWS",
  "amazon": "AWS",
  "azure": "Azure AI",
  "microsoft": "Azure AI",
  "meta": "Meta AI",
  "mistral": "Mistral AI",
  "cohere": "Cohere",
  "nvidia": "NVIDIA",
  "celestial": "Celestial",
  "forge": "MIFAL/Forge",
  "guardian": "MIFAL/Guardian",
  "zeus": "MIFAL/Zeus",
  "darwin": "MIFAL/Darwin",
  "mneme": "MIFAL/MNEME",
  "nexus": "MIFAL/NEXUS",
  "vercel": "Vercel",
  "supabase": "Supabase",
  "cloudflare": "Cloudflare",
  "stripe": "Stripe",
  "auth0": "Auth0",
  "langchain": "LangChain",
  "langgraph": "LangGraph",
  "dspy": "DSPy",
  "agno": "Agno",
  "claude code": "Claude Code",
  "cursor": "Cursor",
  "windsurf": "Windsurf",
  "replit": "Replit Agent",
  "lovable": "Lovelable",
  "bolt": "Bolt",
  "cement": "Cement",
  "payload": "Payload",
  "cline": "Cline",
  " Roo": "Roo",
  "aider": "Aider",
  "swane": "Swane",
};

// Layer keywords
const LAYER_ALIASES: Record<string, string> = {
  "inference": "inference",
  "model serving": "inference",
  "agent primitives": "agent-primitives",
  "primitives": "agent-primitives",
  "memory": "agent-primitives",
  "context": "agent-primitives",
  "orchestration": "orchestration",
  "workflow": "orchestration",
  "runtime": "orchestration",
  "control plane": "control-plane",
  "governance": "control-plane",
  "policy": "control-plane",
  "permissions": "control-plane",
  "auth": "control-plane",
  "routing": "control-plane",
  "protocol": "protocol",
  "interoperability": "protocol",
  "mc p": "protocol",
  "a2a": "protocol",
  "workspace": "workspace",
  "deployment": "workspace",
  "eval": "trust-safety",
  "evaluation": "trust-safety",
  "safety": "trust-safety",
};

// SHARPEN signals — calls to action based on existing data
const SHARPEN_PATTERNS = [
  /update (\w+) (score|mau|sentiment)/i,
  /revise (.+?) (layer|position)/i,
  /re-?assess (.+)/i,
  /change (.+?) to (build|partner|skip|wait)/i,
];

// DISCOVERY signals — emergent patterns not yet in the framework
const DISCOVERY_PATTERNS = [
  /new (provider|player|company)/i,
  /emerging (trend|pattern|layer)/i,
  /someone is building/i,
  /forgot about/i,
  /underrated/i,
  /dark horse/i,
  /who is doing/i,
  /\?\s*$/m, // question at end of message — curiosity signal
];

export function parseBrief(raw: RawBrief): ParsedBrief {
  const text = raw.text;

  // Extract entities
  const entities: string[] = [];
  const lowerText = text.toLowerCase();
  for (const [alias, canonical] of Object.entries(PROVIDER_ALIASES)) {
    if (lowerText.includes(alias)) {
      const canonicalName = canonical.startsWith("MIFAL/") ? "MIFAL" : canonical;
      if (!entities.includes(canonicalName)) entities.push(canonicalName);
    }
  }

  // Extract layers
  const layers: string[] = [];
  for (const [alias, canonical] of Object.entries(LAYER_ALIASES)) {
    if (lowerText.includes(alias)) {
      if (!layers.includes(canonical)) layers.push(canonical);
    }
  }

  // Extract signals
  const signals: Signal[] = [];
  for (const pattern of SHARPEN_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      signals.push({
        type: "sharpen",
        call: `Update: ${match[0]}`,
        evidence: text.slice(Math.max(0, match.index! - 100), match.index! + match[0].length + 100),
        confidence: 0.7,
      });
    }
  }
  for (const pattern of DISCOVERY_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      signals.push({
        type: "discovery",
        call: "Investigate: " + (match[1] || match[0]),
        evidence: text.slice(Math.max(0, match.index! - 50), match.index! + match[0].length + 50),
        confidence: 0.5,
      });
    }
  }

  // Sentiment
  let sentiment: ParsedBrief["sentiment"] = "neutral";
  const pos = /good|great|excited|strong|winning|love|impressive|突破|领先/g;
  const neg = /bad|weak|failing|losing|hate|concern|risk|问题|落后/g;
  const posMatches = text.match(pos);
  const negMatches = text.match(neg);
  if (posMatches && posMatches.length > negMatches?.length) sentiment = "positive";
  else if (negMatches && negMatches.length > posMatches?.length) sentiment = "negative";
  else if (signals.length > 0) sentiment = "uncertain";

  return {
    ts: raw.ts,
    entities,
    layers,
    signals,
    sentiment,
    rawExerpt: text.slice(0, 200),
  };
}

// LLM prompt for when pattern matching isn't enough
export function buildLlmPrompt(briefs: RawBrief[]): string {
  const examples = briefs.slice(0, 5).map((b, i) => 
    `[Example ${i + 1}]\nUser: ${b.user}\nMessage: ${b.text}`
  ).join("\n\n");

  return `You are analyzing Slack messages from #agent-harry for MIFAL layer strategy.

Extract structured data from each message. For each message return JSON with:
- entities: company/provider names found
- layers: agent-factory layers mentioned (inference, agent-primitives, orchestration, control-plane, protocol, workspace, trust-safety)
- signals: array of {type: "sharpen"|"discovery", call: string, evidence: string, confidence: 0.0-1.0}
  - SHARPEN = call to update existing data (scores, MAU, positioning)
  - DISCOVERY = emergent pattern not yet in framework
- sentiment: "positive"|"negative"|"neutral"|"uncertain"
- rawExcerpt: first 200 chars

Return a JSON array keyed by message ts.

MESSAGES:
${examples}

Return only valid JSON.`;
}
