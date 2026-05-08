-- DRiX-Widget-SMA — initial schema (v0.1.0)
-- v1 keeps it lean: resellers + sma_conversations + leads (when contact captured).
-- Atom storage lives in TDE (separate service); this DB is the operational
-- record of SMA conversations per reseller.

-- resellers — per-tenant configuration. Config is JSONB so we can iterate
-- on the shape without migrations during early build.
CREATE TABLE IF NOT EXISTS resellers (
  reseller_id        TEXT PRIMARY KEY,
  display_name       TEXT NOT NULL,
  config             JSONB NOT NULL DEFAULT '{}'::jsonb,
  tde_collection_id  TEXT,
  slack_webhook_url  TEXT,
  email_from         TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- sma_conversations — every SMA session, with or without contact capture.
-- A session that ends without contact is still valuable (anonymous question
-- atoms accumulate as intent signal in TDE).
CREATE TABLE IF NOT EXISTS sma_conversations (
  conversation_id   TEXT PRIMARY KEY,
  reseller_id       TEXT NOT NULL REFERENCES resellers(reseller_id),
  page_path         TEXT,
  msip_ref          TEXT,
  agent_id          TEXT,                              -- ElevenLabs agent id
  voice_persona     JSONB,                             -- snapshot of persona used
  turns             JSONB NOT NULL DEFAULT '[]'::jsonb, -- ordered conversation turns
  outcome           TEXT,                              -- 'contact_captured' | 'abandoned' | 'escalated' | 'completed_no_contact'
  duration_seconds  INTEGER,
  started_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at          TIMESTAMPTZ
);

-- leads — created only when an SMA conversation captures contact info.
-- Linked back to the conversation that created it.
CREATE TABLE IF NOT EXISTS leads (
  lead_id           TEXT PRIMARY KEY,
  reseller_id       TEXT NOT NULL REFERENCES resellers(reseller_id),
  conversation_id   TEXT REFERENCES sma_conversations(conversation_id),
  email             TEXT NOT NULL,
  name              TEXT,
  phone             TEXT,
  page_context      JSONB,                             -- { page_path, msip_ref }
  hydration         JSONB,                             -- assembled brief (Apollo + Firecrawl + LeadHydration)
  ai_sdr_email_id   TEXT,                              -- Resend message id
  slack_ts          TEXT,                              -- Slack message timestamp
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Hot-path indexes for the dashboards we'll build later.
CREATE INDEX IF NOT EXISTS idx_sma_reseller_started
  ON sma_conversations(reseller_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_reseller_created
  ON leads(reseller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_conversation
  ON leads(conversation_id);
