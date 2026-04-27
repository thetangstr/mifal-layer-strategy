#!/usr/bin/env node
/**
 * slack-brief-ingest.js
 * Fetches messages from #agent-harry, parses them into structured signals,
 * and writes results to a local JSON store (ready for Postgres upsert).
 * 
 * Usage: SLACK_BOT_TOKEN=xoxb-... node scripts/slack-brief-ingest.js
 */

const SLACK_TOKEN = process.env.SLACK_BOT_TOKEN;
const CHANNEL_ID = process.env.SLACK_CHANNEL_ID || "C08QDU8KJNZ"; // #agent-harry
const OUTPUT_FILE = process.env.DATA_DIR || "./data/briefs.jsonl";
const STATE_FILE = process.env.DATA_DIR || "./data/last_cursor.txt";

if (!SLACK_TOKEN) {
  console.error("ERROR: SLACK_BOT_TOKEN env var required");
  process.exit(1);
}

async function conversationsHistory(cursor) {
  const params = new URLSearchParams({
    channel: CHANNEL_ID,
    limit: "200",
    oldest: "1704067200", // 2024-01-01 — get all historical
  });
  if (cursor) params.set("cursor", cursor);
  
  const res = await fetch(`https://slack.com/api/conversations.history?${params}`, {
    headers: { Authorization: `Bearer ${SLACK_TOKEN}` },
  });
  const json = await res.json();
  if (!json.ok) {
    throw new Error(`Slack API error: ${json.error}`);
  }
  return json;
}

async function threadReplies(channelId, threadTs) {
  const params = new URLSearchParams({ channel: channelId, ts: threadTs, limit: "200" });
  const res = await fetch(`https://slack.com/api/conversations.replies?${params}`, {
    headers: { Authorization: `Bearer ${SLACK_TOKEN}` },
  });
  const json = await res.json();
  if (!json.ok) {
    throw new Error(`Slack thread API error: ${json.error}`);
  }
  return json.messages ?? [];
}

async function main() {
  const { parseBrief, buildLlmPrompt } = await import("../lib/brief-processor.js");
  
  const allMessages = [];
  let cursor;
  let pages = 0;

  console.error("Fetching #agent-harry messages...");
  do {
    pages++;
    const json = await conversationsHistory(cursor);
    allMessages.push(...json.messages);
    cursor = json.response_metadata?.next_cursor;
    console.error(`  Page ${pages}: ${json.messages.length} msgs, cursor=${cursor ? "yes" : "none"}`);
  } while (cursor && pages < 10);

  console.error(`Total messages: ${allMessages.length}`);

  // Filter to non-bot, non-system messages
  const humanMessages = allMessages.filter(
    (m) => !m.subtype || ["bot_message", "me_message"].includes(m.subtype) === false
  );

  // Parse each message
  const parsed = humanMessages.map((m) => parseBrief({
    ts: m.ts,
    user: m.user || "unknown",
    text: m.text || "",
    thread_ts: m.thread_ts,
    reply_count: m.reply_count,
  }));

  // Write to JSONL
  const fs = await import("fs");
  fs.mkdirSync("./data", { recursive: true });
  const jsonl = parsed.map((p) => JSON.stringify(p)).join("\n");
  fs.writeFileSync(OUTPUT_FILE, jsonl + "\n");
  console.error(`Wrote ${parsed.length} parsed briefs to ${OUTPUT_FILE}`);

  // Write last cursor for incremental fetches
  const lastTs = allMessages[0]?.ts;
  if (lastTs) fs.writeFileSync(STATE_FILE, lastTs);

  // Summary
  const withSignals = parsed.filter((p) => p.signals.length > 0);
  const bySentiment = parsed.reduce((acc, p) => {
    acc[p.sentiment] = (acc[p.sentiment] || 0) + 1;
    return acc;
  }, {});
  const byLayer = parsed.reduce((acc, p) => {
    for (const l of p.layers) acc[l] = (acc[l] || 0) + 1;
    return acc;
  }, {});

  console.log(JSON.stringify({
    total: parsed.length,
    withSignals: withSignals.length,
    bySentiment,
    byLayer,
    topEntities: Object.entries(
      parsed.reduce((acc, p) => {
        for (const e of p.entities) acc[e] = (acc[e] || 0) + 1;
        return acc;
      }, {})
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10),
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
