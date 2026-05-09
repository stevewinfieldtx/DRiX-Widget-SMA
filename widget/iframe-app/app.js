// iframe-app/app.js — UI logic for the SMA voice agent.
//
// Lifecycle:
//   1. Parse own URL params (reseller, page) — fallback if loader didn't postMessage yet
//   2. Receive 'config' message from loader (reseller config: brand, voice persona, page→MSIP mapping)
//   3. Render the entry state: "Ask our AI specialist" button + brief affordance copy
//   4. On click: POST /api/sma/provision → get { agent_id, signed_url, conversation_id }
//   5. Request mic permission (no fallback — voice IS the SMA, text mode is out of scope for v1)
//      - On reject: render polite fallback "Looks like your browser blocked the mic — here's a contact form" (defer this to v1.5)
//   6. Open WebRTC session with ElevenLabs agent at signed_url
//   7. Render live transcript (each user/assistant turn) so prospect has visual confidence
//   8. Watch for contact-capture turn (agent asks for email; user provides it) — extract from transcript
//   9. On agent end-of-conversation signal: POST /api/sma/transcript with full turns + contact (if captured)
//   10. Render success state — "We've got it, expect an email shortly" or similar
//
// Design notes:
//   - Voice-first UX. The mic indicator is the central visual element while live.
//   - Live transcript is shown but secondary — voice is the primary modality.
//   - Interruption handling is on the EL side, but UI should make it feel natural
//     (don't show "AI is thinking" if user already started talking).
//
// Renders are deliberately small/vanilla — no framework dependency in the embed.
// Theme via CSS custom properties set from the loader's config message.

(function () {
  // TODO:
  //   - Boot: read URL params, set up postMessage listener
  //   - State machine: idle → entry → provisioning → connecting → live → ending → success | error
  //   - Render functions: entryButton(), liveSession(), transcriptPane(), successState(), errorState()
  //   - WebRTC handshake with ElevenLabs signed_url
  //   - Transcript watcher (parses for contact info — email regex + name capture)
  //   - postMessage send helpers: emitResize(height), emitOpened(), emitClosed(),
  //     emitContactCaptured(email), emitConversationEnded(duration)
  //   - API helpers: postSmaProvision({reseller, page}), postSmaTranscript({conversation_id, turns, contact})
})();
