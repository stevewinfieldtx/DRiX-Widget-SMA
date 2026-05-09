// server.js — DRiX-Widget-SMA v1 entry point
// Mounts API routes, serves the embeddable widget assets, starts the listener.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3003;

// Widget runs on reseller sites — CORS must allow any origin for the widget
// loader and iframe assets. Per-route CORS is tightened where needed.
app.use(cors());
app.use(express.json({ limit: '500kb' }));

// Static assets for the embeddable widget loader and iframe app.
// Reseller sites point their <script> tag at /w/widget.js.
app.use('/w', express.static(path.join(__dirname, '..', 'widget')));

// API routes — wired in as we build them out.
// app.use('/api/sma',      require('./routes/sma'));
// app.use('/api/reseller', require('./routes/reseller'));

app.get('/healthz', (_req, res) => {
  res.json({ ok: true, service: 'drix-widget-sma', version: '0.1.0' });
});

app.listen(PORT, () => {
  console.log(`DRiX-Widget-SMA listening on :${PORT}`);
});
