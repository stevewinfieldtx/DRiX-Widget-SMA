// slack.js — Slack handoff to the reseller's sales channel after an SMA
// conversation captures contact.
//
// Posts to the reseller's configured `slack_webhook_url` with a Block Kit
// message: identity line, the solution-page context, atom evidence, key
// quotes from the transcript (the prospect's exact words about pain), link
// to the full transcript and hydrated brief.
//
// Format mirrors the "Hot inbound" pattern from the design — sales arrives
// at the meeting having already read what the prospect said in their own
// language about their actual problem.
//
// Exports (planned):
//   - postSmaHandoff(reseller_config, conversation, transcript, brief): response
module.exports = {};
