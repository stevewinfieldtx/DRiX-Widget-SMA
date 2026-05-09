// widget.js — SMA loader script. Resellers add ONE tag to each solution page:
//
//   <script src="https://sma.drix.ai/w/widget.js?reseller=acme&page=email-security" async></script>
//
// On load:
//   1. Parse query params from this script's src to determine reseller_id + page
//   2. Fetch reseller config + page MSIP mapping from /api/reseller/:id/config
//   3. Inject an iframe (positioned per config — bubble, sidebar, modal)
//      pointing at /w/iframe-app/?reseller=...&page=...
//   4. Set up postMessage channel for height adjustment, theming, conversation events
//
// The iframe is fully isolated. Voice connection (WebRTC to ElevenLabs) is
// established INSIDE the iframe to keep mic permission scoped to the widget
// origin only — host-site code never sees the audio stream.
(function () {
  // TODO:
  //   - Find the currentScript src, parse `reseller` and `page` query params
  //   - Fetch /api/reseller/:id/config (handle 404 gracefully — fail silent)
  //   - Build iframe element with sandbox + correct src
  //   - postMessage handshake: { type: 'config', payload: <reseller config + page mapping> }
  //   - postMessage handlers: 'resize', 'opened', 'closed', 'contact_captured', 'conversation_ended'
})();
