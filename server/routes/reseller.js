// GET /api/reseller/:id/config
// Returns the reseller's public config for widget rendering — brand, voice
// persona, page-to-MSIP mapping (which msip_ref each solution page uses).
// Does NOT return secrets like Slack webhook URLs or TDE collection IDs;
// those stay server-side and are looked up by reseller_id at provisioning time.
const express = require('express');
const router = express.Router();

router.get('/:id/config', async (_req, res) => {
  res.status(501).json({ error: 'Not implemented' });
});

module.exports = router;
