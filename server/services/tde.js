// tde.js — TDE atom write-back. The persistent value layer of DRiX.
//
// EVERY interaction writes atoms to the reseller's TDE collection.
// Non-blocking, fire-and-forget — atom writes must NEVER delay the user's
// response. Failures log but never throw upstream.
//
// SMA-specific note: even when a prospect leaves WITHOUT giving contact info,
// each question they asked produces an anonymous question atom. Aggregated
// across many sessions, these atoms reveal which solution-page topics drive
// the most curiosity — feeds back into the reseller's content strategy and
// into the chip taxonomy used by the sibling DRiX-Widget-Lead.
//
// Atom shape (per existing TDE 9D taxonomy + interaction context):
//   {
//     text: <prospect's words OR derived insight>,
//     metadata: {
//       persona, buying_stage, emotional_driver, evidence_type,
//       recency_tier, economic_driver, status_quo_pressure,
//       naics_sector, sic_division,
//       interaction_type: 'sma_session_start' | 'sma_question' | 'sma_answer' | 'sma_capability_gap' | 'sma_contact_captured' | 'sma_session_end',
//       reseller_id, conversation_id, lead_id?, page_path, msip_ref, source: 'drix_widget_sma'
//     }
//   }
//
// Exports (planned):
//   - appendAtoms(collection_id, atoms): non-blocking; logs but never throws
//   - decomposeTurn(reseller, conversation, turn): atoms[]   (per-turn streaming)
//   - decomposeFullConversation(reseller, conversation, transcript): atoms[]
//   - decomposeContactCapture(reseller, conversation, contact, hydration): atoms[]
module.exports = {};
