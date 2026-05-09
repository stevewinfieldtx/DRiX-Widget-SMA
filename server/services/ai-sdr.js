// ai-sdr.js — AI SDR email composition + send for the SMA flow.
//
// Composes a personalized first-touch email AFTER an SMA conversation captures
// contact info. Unlike the Lead repo's email (which references chip selection),
// this one quotes the prospect's actual SMA conversation in their own words —
// far richer signal, far more compelling email.
//
// Structure:
//   - Subject line (references topic the prospect asked about)
//   - Opening (acknowledges the conversation, names them via Apollo)
//   - Insight paragraph (mirrors their exact phrasing from the transcript)
//   - The OPENING question from LeadHydration's coaching brief
//   - Two-track CTA (reply or book)
//   - Signature with AI-disclosed P.S.
//
// Sends via Resend using the reseller's configured `email_from`.
//
// Exports (planned):
//   - composeFromTranscript(transcript, hydration_brief, reseller_config): { subject, body_html, body_text }
//   - sendEmail({to, from, subject, body_html, body_text}): resend response
module.exports = {};
