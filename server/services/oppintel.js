// oppintel.js — OppIntelAI runtime MSIP lookup.
//
// Each solution page maps to an msip_ref in the reseller config. When an SMA
// session is provisioned, we fetch the MSIP and use it to ground the agent's
// system prompt. MSIPs are cached in memory + Postgres for ~24h to avoid
// hammering OppIntelAI on every provision.
//
// MSIP shape (from OppIntelAI):
//   {
//     product_name, vendor_name, product_category,
//     target_market, target_buyer, deployment_model, pricing_model,
//     core_capabilities[], pain_points_solved[], differentiators[],
//     competitors[], integrations[], certifications[], proof_points[]
//   }
//
// Exports (planned):
//   - fetchMsip(msip_ref): cached MSIP object
//   - invalidateMsip(msip_ref): force refresh on next fetch
module.exports = {};
