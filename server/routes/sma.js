// SMA — Subject Matter Agent endpoints.
//
// POST /api/sma/provision
//   Body: { reseller_id, page_path }
//   Loads reseller config + MSIP, builds system prompt, provisions an
//   ElevenLabs Conversational AI agent with Cerebras LLM endpoint and the
//   reseller's voice persona. Returns { agent_id, signed_url, conversation_id }
//   so the frontend can open the WebRTC session.
//
// POST /api/sma/turn
//   Body: { conversation_id, role: 'user' | 'assistant', text }
//   Per-turn ingestion (or could come from EL webhooks). Writes a TDE atom
//   for each turn so anonymous-but-aggregated intent signal accumulates
//   even if the prospect never gives contact info.
//
// POST /api/sma/transcript
//   Body: { conversation_id, turns, contact?: { email, name, phone? } }
//   Persists the full transcript, decomposes into atoms, fires AI SDR email
//   if contact captured (with Apollo + Firecrawl enrichment), hands off to
//   Slack with transcript + hydrated brief.
const express = require('express');
const router = express.Router();

router.post('/provision', async (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

router.post('/turn', async (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

router.post('/transcript', async (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

module.exports = router;
