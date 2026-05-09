// elevenlabs.js — ElevenLabs Conversational AI agent provisioning for SMA.
//
// For each (reseller, solution_page) we provision an agent configured with:
//   - Voice ID matching the reseller's voice_persona (accent × gender)
//   - Custom LLM endpoint pointing at Cerebras (Llama 3.1 70B), with OpenAI
//     gpt-4o-mini as fallback if Cerebras is unavailable
//   - System prompt built from the solution's MSIP + knowledge boundaries
//     (will/won't answer rules, escalation triggers, contact-capture goal)
//   - Interruption handling ON (real conversations have overlap)
//   - Per-conversation webhook for turn events (so we can stream atoms
//     to TDE in real time rather than waiting for transcript dump)
//
// Pattern reference: TDE-Demo's /api/coach-voice/provision endpoint.
//
// Exports (planned):
//   - provisionAgent({ reseller_config, page_path, msip }): { agent_id, signed_url, conversation_id }
//   - cerebrasCustomLlmConfig(): { url, model, api_key }
//   - voiceIdFor(persona): string  // maps {accent: 'british', gender: 'female'} → EL voice id
//   - releaseAgent(agent_id): void  // cleanup after conversation end
module.exports = {};
