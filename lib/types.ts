// MIFAL Layer Strategy — Core Types
// Derived from deep-interview spec: mifal-provider-scoring-2026-04-26

export const LAYER_SLUGS = [
  "inference",
  "agent-primitives",
  "orchestration",
  "control-plane",
  "protocol",
  "workspace",
  "trust-safety",
] as const;

export type LayerSlug = typeof LAYER_SLUGS[number];

// ─── Layer Definitions ─────────────────────────────────────────────────────────

export interface LayerDef {
  slug: LayerSlug;
  name: string;
  description: string;
  position: number;
  shovelThesis: string;       // Why this is (or isn't) a shovel candidate
  analogousWinners: string[]; // Vercel, Cloudflare, etc.
  mifalStartingPosition: "strong" | "partial" | "weak" | "none";
  mifalAssets: string[];      // Existing MIFAL components
}

// ─── Commoditization Scoring Dimensions ────────────────────────────────────────
// Each layer is scored on these 5 dimensions to determine shovel potential

export interface CommoditizationScore {
  dimension: CommoditizeDimension;
  score: number;       // 0-100
  reasoning: string;
  evidence: string[];
}

export type CommoditizeDimension =
  | "developer_pain"      // How bad is the status quo for devs?
  | "standardization"    // Is the layer fragmented or converging?
  | "switching_cost"     // Once adopted, do you stay?
  | "adjacency_to_winners" // Are winners in adjacent layers using this?
  | "timing"             // Too early, just right, or late to commoditize?
  | "mifal_fit";         // Does MIFAL have a credible starting position?

export const DIMENSION_LABELS: Record<CommoditizeDimension, string> = {
  developer_pain:        "Dev Pain",
  standardization:        "Standardization",
  switching_cost:        "Switching Cost",
  adjacency_to_winners:   "Adjacency to Winners",
  timing:                "Timing",
  mifal_fit:             "MIFAL Fit",
};

// ─── Per-Layer Recommendation ────────────────────────────────────────────────

export type LayerDecision = "build" | "compete" | "partner" | "skip" | "wait";

export interface LayerRecommendation {
  layer: LayerSlug;
  decision: LayerDecision;
  confidence: number;      // 0-1
  justification: string;
  keyEvidence: string[];
  commoditizationScore: number; // 0-100 composite
}

// ─── MIFAL Positioning ────────────────────────────────────────────────────────

export interface MIFALPositioning {
  primaryLayer: LayerSlug;
  secondaryLayer?: LayerSlug;
  skipLayers: LayerSlug[];
  rationale: string;
  confidence: number;
  riskFactors: string[];
  sharpenEvidence?: string;
  discoverySignals: string[];
}

// ─── Cross-Brief Signal ───────────────────────────────────────────────────────

export type SignalType =
  | "gap"                    // Nobody covering this
  | "shift"                  // Layer rising/falling
  | "emerging-layer-hint"    // New layer forming
  | "competitor-move"        // Major player pivoting
  | "market-shift";          // Demand-side change

export interface CrossBriefSignal {
  id: string;
  signalType: SignalType;
  title: string;
  description: string;
  salience: "high" | "medium" | "low";
  supportingProviders: string[];
  suggestedDecision?: string;
  flagged: boolean;
  createdAt: string;
}

// ─── Provider Evidence ────────────────────────────────────────────────────────

export interface ProviderEvidence {
  name: string;
  primaryLayer: LayerSlug;
  layerScores: Partial<Record<LayerSlug, number>>; // 0-100
  mau?: number;
  sentiment?: number; // -1 to 1
  category: "competitor" | "partner" | "benchmark" | "irrelevant";
}

// ─── MAU / Sentiment Data ─────────────────────────────────────────────────────

export interface MAUDataPoint {
  provider: string;
  metric: "mau" | "dau" | "api_calls" | "revenue";
  value: number;
  unit: string;
  period: string;
  source: string;
  confidence: number;
}

export interface SentimentDataPoint {
  provider: string;
  source: "github_stars" | "reddit" | "twitter" | "hackernews" | "developer_survey";
  value: number;
  valueText?: string;
  period: string;
}

// ─── Refresh Cycle ─────────────────────────────────────────────────────────────

export interface RefreshCycle {
  id: string;
  scheduledAt: string;
  status: "scheduled" | "running" | "complete" | "error";
  briefsProcessed: number;
  signalsEmitted: number;
}
