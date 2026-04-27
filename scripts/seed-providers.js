#!/usr/bin/env node
/**
 * seed-providers.js
 * Seeds the mifal-layer-strategy database with initial provider layer assessments,
 * competitor benchmarks, and discovery signals.
 * 
 * Usage: node scripts/seed-providers.js
 * Requires: DATABASE_URL env var (postgresql://...)
 */

const { PrismaClient } = await import("@prisma/client");

const db = new PrismaClient();

const LAYER_SLUGS = [
  "inference",
  "agent-primitives",
  "orchestration",
  "control-plane",
  "protocol",
  "workspace",
  "trust-safety",
];

async function main() {
  console.error("Seeding providers...");

  // ─── Providers ───────────────────────────────────────────────
  const providers = [
    {
      name: "OpenAI",
      slug: "openai",
      website: "https://openai.com",
      mauEstimate: 180000000,
      mauConfidence: 0.95,
      sentimentScore: 88,
      primaryLayers: ["inference"],
      mifalRelationship: "none",
      strategicTag: "tbd",
    },
    {
      name: "Anthropic",
      slug: "anthropic",
      website: "https://anthropic.com",
      mauEstimate: 10000000,
      mauConfidence: 0.85,
      sentimentScore: 91,
      primaryLayers: ["inference", "agent-primitives"],
      mifalRelationship: "none",
      strategicTag: "tbd",
    },
    {
      name: "Google DeepMind",
      slug: "google-deepmind",
      website: "https://deepmind.google",
      mauEstimate: 500000000,
      mauConfidence: 0.9,
      sentimentScore: 72,
      primaryLayers: ["inference"],
      mifalRelationship: "none",
      strategicTag: "tbd",
    },
    {
      name: "AWS (Bedrock)",
      slug: "aws-bedrock",
      website: "https://aws.amazon.com/bedrock",
      mauEstimate: 5000000,
      mauConfidence: 0.8,
      sentimentScore: 68,
      primaryLayers: ["inference", "control-plane"],
      mifalRelationship: "none",
      strategicTag: "tbd",
    },
    {
      name: "Azure AI",
      slug: "azure-ai",
      website: "https://azure.microsoft.com/en-us/products/ai-services",
      mauEstimate: 4000000,
      mauConfidence: 0.8,
      sentimentScore: 65,
      primaryLayers: ["inference", "control-plane"],
      mifalRelationship: "none",
      strategicTag: "tbd",
    },
    {
      name: "Vercel",
      slug: "vercel",
      website: "https://vercel.com",
      mauEstimate: 3200000,
      mauConfidence: 0.85,
      sentimentScore: 91,
      primaryLayers: ["workspace", "orchestration"],
      mifalRelationship: "none",
      strategicTag: "adjacent",
    },
    {
      name: "Supabase",
      slug: "supabase",
      website: "https://supabase.com",
      mauEstimate: 800000,
      mauConfidence: 0.75,
      sentimentScore: 88,
      primaryLayers: ["workspace"],
      mifalRelationship: "none",
      strategicTag: "adjacent",
    },
    {
      name: "Cloudflare",
      slug: "cloudflare",
      website: "https://cloudflare.com",
      mauEstimate: 12000000,
      mauConfidence: 0.9,
      sentimentScore: 87,
      primaryLayers: ["protocol", "control-plane"],
      mifalRelationship: "none",
      strategicTag: "adjacent",
    },
    {
      name: "Stripe",
      slug: "stripe",
      website: "https://stripe.com",
      mauEstimate: 4100000,
      mauConfidence: 0.9,
      sentimentScore: 93,
      primaryLayers: ["control-plane"],
      mifalRelationship: "none",
      strategicTag: "shovel",
    },
    {
      name: "Auth0",
      slug: "auth0",
      website: "https://auth0.com",
      mauEstimate: 2000000,
      mauConfidence: 0.8,
      sentimentScore: 82,
      primaryLayers: ["control-plane"],
      mifalRelationship: "none",
      strategicTag: "shovel",
    },
    {
      name: "LangChain",
      slug: "langchain",
      website: "https://langchain.com",
      mauEstimate: 500000,
      mauConfidence: 0.7,
      sentimentScore: 71,
      primaryLayers: ["orchestration", "agent-primitives"],
      mifalRelationship: "none",
      strategicTag: "compete",
    },
    {
      name: "LangGraph",
      slug: "langgraph",
      website: "https://langchain.com/langgraph",
      mauEstimate: 80000,
      mauConfidence: 0.6,
      sentimentScore: 81,
      primaryLayers: ["orchestration"],
      mifalRelationship: "none",
      strategicTag: "compete",
    },
    {
      name: "Claude Code",
      slug: "claude-code",
      website: "https://anthropic.com/claude-code",
      mauEstimate: 500000,
      mauConfidence: 0.7,
      sentimentScore: 94,
      primaryLayers: ["workspace", "agent-primitives"],
      mifalRelationship: "none",
      strategicTag: "compete",
    },
    {
      name: "Cursor",
      slug: "cursor",
      website: "https://cursor.com",
      mauEstimate: 300000,
      mauConfidence: 0.7,
      sentimentScore: 90,
      primaryLayers: ["workspace"],
      mifalRelationship: "none",
      strategicTag: "compete",
    },
    {
      name: "MIFAL",
      slug: "mifal",
      website: "https://mifal.ai",
      mauEstimate: null,
      mauConfidence: 0,
      sentimentScore: null,
      primaryLayers: LAYER_SLUGS,
      mifalRelationship: "own",
      strategicTag: "own",
    },
  ];

  // ─── Discovery Signals ────────────────────────────────────────
  const signals = [
    {
      id: "sig-001",
      type: "discovery",
      priority: "high",
      title: "MCP adoption accelerating beyond early adopters",
      description: "Model Context Protocol is spreading beyond AI-native companies. Enterprise teams are evaluating MCP for tool integration. Standard risk: if MCP wins, it becomes the USB of agent tool calls — commoditizes integration layer. MIFAL NEXUS could be an MCP registry play.",
      affectedLayers: ["protocol", "agent-primitives"],
      affectedProviders: ["Anthropic", "Cloudflare"],
      status: "watching",
      confidence: 0.75,
      evidenceSource: "#agent-harry 2026-04",
      createdAt: new Date("2026-04-01"),
    },
    {
      id: "sig-002",
      type: "discovery",
      priority: "high",
      title: "Agent deployment-as-a-service whitespace",
      description: "No platform has made 'deploying an agent' as easy as 'git push'. Vercel is closest (Next.js agents) but doesn't own the agent identity/cost/permissions plane. This is the Vercel moment for agents — whoever ships it first owns the relationship.",
      affectedLayers: ["workspace", "control-plane"],
      affectedProviders: ["Vercel"],
      status: "watching",
      confidence: 0.8,
      evidenceSource: "mifal-research synthesis 2026-04",
      createdAt: new Date("2026-04-10"),
    },
    {
      id: "sig-003",
      type: "discovery",
      priority: "medium",
      title: "Enterprise governance: the unsolved pain point",
      description: "Every enterprise AI project hits the same wall: who authorized this agent? what did it do? how do we limit its spend? No zero-config solution exists. This is the Auth0/password problem of agents.",
      affectedLayers: ["control-plane"],
      affectedProviders: ["AWS", "Azure AI"],
      status: "watching",
      confidence: 0.85,
      evidenceSource: "mifal-research companies 2026-04",
      createdAt: new Date("2026-04-15"),
    },
    {
      id: "sig-004",
      type: "discovery",
      priority: "medium",
      title: "Claude Code's workspace model — leading indicator",
      description: "Claude Code's success (94% sentiment, 500K MAU) signals that agent-as-CI-job is the right mental model. Workspace ownership = audit trail + cost attribution + permissions by default. MIFAL Forge is positioned here.",
      affectedLayers: ["workspace", "control-plane"],
      affectedProviders: ["Claude Code"],
      status: "watching",
      confidence: 0.7,
      evidenceSource: "mifal-research products 2026-04",
      createdAt: new Date("2026-04-20"),
    },
    {
      id: "sig-005",
      type: "discovery",
      priority: "high",
      title: "Control plane is the Auth0 of agents",
      description: "Auth0 (2M MAU, 82% sentiment, $3B+ acquisition) solved the 'auth is too hard' problem by making it zero-config. The same dynamic is emerging for agent permissions/policies/audit. MIFAL Guardian is the starting asset. This is the clearest shovel play.",
      affectedLayers: ["control-plane"],
      affectedProviders: ["Auth0", "Stripe"],
      status: "active",
      confidence: 0.85,
      evidenceSource: "Historical analysis: Auth0/Stripe patterns",
      createdAt: new Date("2026-04-26"),
    },
  ];

  // ─── Layer assessments ───────────────────────────────────────
  // Scores reference the CommoditizationScore dimensions:
  // devPain, standardization, switchingCost, adjacencyToWinners, timing, mifalFit
  const layerAssessments = [
    {
      layerSlug: "inference",
      devPainScore: 30,
      standardizationScore: 80,
      switchingCostScore: 25,
      adjacencyScore: 20,
      timingScore: 85,
      mifalFitScore: 5,
      compositeScore: 41,
      keyPlayers: ["OpenAI", "Google DeepMind", "Anthropic"],
      evidence: "Commoditized by OpenAI API. Anthropic/Google have closed the quality gap. No moat for MIFAL here.",
    },
    {
      layerSlug: "agent-primitives",
      devPainScore: 55,
      standardizationScore: 25,
      switchingCostScore: 30,
      adjacencyScore: 45,
      timingScore: 50,
      mifalFitScore: 35,
      compositeScore: 41,
      keyPlayers: ["LangChain", "Claude Code", "Agno"],
      evidence: "Too fragmented to own. DSPy/Camel/Agno all taking different approaches. MIFAL MNEME is a partial asset but not a moat.",
    },
    {
      layerSlug: "orchestration",
      devPainScore: 70,
      standardizationScore: 20,
      switchingCostScore: 40,
      adjacencyScore: 55,
      timingScore: 65,
      mifalFitScore: 50,
      compositeScore: 52,
      keyPlayers: ["LangGraph", "AWS Step Functions", "Temporal"],
      evidence: "Darwin is MIFAL's orchestration layer. High developer pain, fragmented landscape. Partner with Temporal for enterprise; don't build from scratch.",
    },
    {
      layerSlug: "control-plane",
      devPainScore: 90,
      standardizationScore: 30,
      switchingCostScore: 75,
      adjacencyScore: 85,
      timingScore: 70,
      mifalFitScore: 85,
      compositeScore: 74,
      keyPlayers: ["Auth0", "Stripe", "AWS IAM"],
      evidence: "Guardian (policy) + Zeus (routing/cost) + MNEME (session) = MIFAL's control plane stack. Developer pain is very high. Standardization is low. Timing is NOW. This is the Stripe play.",
    },
    {
      layerSlug: "protocol",
      devPainScore: 50,
      standardizationScore: 15,
      switchingCostScore: 35,
      adjacencyScore: 60,
      timingScore: 60,
      mifalFitScore: 45,
      compositeScore: 44,
      keyPlayers: ["Cloudflare", "Anthropic (MCP)"],
      evidence: "MCP adoption growing but standard not settled. NEXUS is a registry play, not a protocol bet. WAIT — don't commit to MCP yet.",
    },
    {
      layerSlug: "workspace",
      devPainScore: 75,
      standardizationScore: 25,
      switchingCostScore: 50,
      adjacencyScore: 65,
      timingScore: 55,
      mifalFitScore: 60,
      compositeScore: 57,
      keyPlayers: ["Vercel", "Supabase", "Claude Code"],
      evidence: "Forge is MIFAL's workspace. Agent deployment-as-a-service is the Vercel moment. Vercel will likely enter (6-12mo). PARTNER with them or beat them to it.",
    },
    {
      layerSlug: "trust-safety",
      devPainScore: 45,
      standardizationScore: 20,
      switchingCostScore: 55,
      adjacencyScore: 40,
      timingScore: 40,
      mifalFitScore: 40,
      compositeScore: 41,
      keyPlayers: ["Guardian (MIFAL)", "OpenAI Moderation API"],
      evidence: "Guardian has safety patterns but not a full eval framework. This layer is too early to commoditize — wait for more enterprise demand.",
    },
  ];

  // ─── Write to DB ───────────────────────────────────────────────
  try {
    // Upsert providers
    for (const p of providers) {
      await db.provider.upsert({
        where: { slug: p.slug },
        update: p,
        create: p,
      });
      console.error(`  upserted provider: ${p.name}`);
    }

    // Upsert layer assessments
    for (const la of layerAssessments) {
      await db.layerAssessment.upsert({
        where: { layerSlug: la.layerSlug },
        update: la,
        create: la,
      });
      console.error(`  upserted layer: ${la.layerSlug}`);
    }

    // Upsert discovery signals
    for (const s of signals) {
      await db.discoverySignal.upsert({
        where: { id: s.id },
        update: s,
        create: s,
      });
      console.error(`  upserted signal: ${s.id}`);
    }

    console.error("\nSeed complete!");
    console.error(`  Providers: ${providers.length}`);
    console.error(`  Layer assessments: ${layerAssessments.length}`);
    console.error(`  Discovery signals: ${signals.length}`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
