# DRiX-Widget-SMA — Subject Matter Agent template

This is the **template repo** behind every DRiX SMA deployment. One deployment of this repo = one voice agent dedicated to a single (partner, vendor-solution) pair. It is meant to be cloned (via *Use this template* on GitHub or via the DRiX provisioner UI), configured with one vendor's content, and deployed to Railway as a self-contained service.

> **DRiX** — *The Data Reimagined eXperience.* The customer-intelligence platform for the IT reseller channel. The SMA is the inbound surface; conversations write back to the DRiX data layer (silently, via an internal env var the partner never sees).

---

## What you get out of the box

- A voice-first AI agent powered by **ElevenLabs Conversational AI** that lives on a reseller's solution page
- Knowledge grounded entirely in the **vendor's own content** — URLs you point at and PDFs/PowerPoints you upload at provisioning time
- A single `<script>` tag the reseller drops onto their solution page
- Post-conversation **transcript email** to the reseller's sales address (optional)
- Silent **DRiX atom write-back** so cross-deployment intent signal still accumulates (configured by DRiX, invisible to the partner)
- Zero local database — Postgres is *not* required for v1; ElevenLabs holds the agent state and transcript history

What is *not* in this template (intentionally): per-page MSIP grounding, OppIntel lookups, Apollo / Firecrawl enrichment, AI-SDR email composition, Slack handoff. Those belong to other DRiX surfaces. An SMA template should do **one** thing well: be the vendor's voice on a partner's site.

---

## Architecture in one paragraph

A reseller drops one script tag on a solution page. That script loads `widget.js` from this server, which injects an iframe pointing at `iframe-app/`. Inside the iframe, the official `<elevenlabs-convai>` web component boots with the agent ID this deployment was provisioned for. ElevenLabs handles the WebRTC audio, RAG over the agent's knowledge base, and contact capture turn detection. When the conversation ends, ElevenLabs POSTs to `/api/elevenlabs/webhook`; the server verifies the signature, optionally emails the transcript to the reseller's handoff address (Resend), and optionally writes atoms to TDE.

```
[Prospect on reseller's solution page]
        │
        ▼
[<script> → widget.js → iframe → <elevenlabs-convai agent-id="...">]
        │  (mic + WebRTC scoped to the iframe origin only)
        ▼
[ElevenLabs Conversational AI agent]
   (vendor URLs + uploaded PDFs/PPTs as the knowledge base)
        │
        │  conversation ends
        ▼
[POST /api/elevenlabs/webhook]
        ├─ verify HMAC signature
        ├─ if HANDOFF_EMAIL set → send transcript via Resend
        └─ if TDE_BASE_URL set → fire-and-forget atom write
```

---

## Required env vars

| Var | Set by | Purpose |
|---|---|---|
| `ELEVENLABS_API_KEY` | provisioner | Server-side API access — signed URLs, optional KB updates |
| `ELEVENLABS_AGENT_ID` | provisioner | The agent created for this (partner, solution) pair |
| `ELEVENLABS_WEBHOOK_SECRET` | provisioner | Shared secret for HMAC verification of post-call webhooks |
| `PARTNER_NAME` | provisioner | Display name shown in the widget UI (e.g. "Acme IT Solutions") |
| `SOLUTION_NAME` | provisioner | Vendor solution this SMA covers (e.g. "ESET Endpoint Security") |
| `SOLUTION_URL` | provisioner | The page the widget is meant to embed on (used for CSP / display only) |

## Optional env vars

| Var | Purpose |
|---|---|
| `HANDOFF_EMAIL` | Reseller sales address that receives transcripts. If unset, transcript handoff is skipped. |
| `HANDOFF_EMAIL_FROM` | `From:` for the transcript email (must be verified in Resend). |
| `RESEND_API_KEY` | Required iff `HANDOFF_EMAIL` is set. |
| `TDE_BASE_URL`, `TDE_API_KEY`, `TDE_COLLECTION_ID` | DRiX-internal. Set by DRiX at deploy time, partner never sees these. If unset, atom write-back is silently skipped. |
| `PORT` | Defaults to `3003`. Railway sets this automatically. |
| `WIDGET_THEME_PRIMARY` | Hex colour for the widget accent. Defaults to a neutral. |

See `.env.EXAMPLE` for the full list.

---

## Embedding (what the reseller does)

After the partner's instance is provisioned and deployed (let's say to `https://acme-eset-sma.up.railway.app`), the reseller adds **one** tag to the relevant solution page:

```html
<script src="https://acme-eset-sma.up.railway.app/w/widget.js" async></script>
```

No query params. No reseller ID. The deployment IS the partner-solution agent.

---

## Local development

```bash
cd "C:\Users\SteveWinfiel_12vs805\Documents\DRiX-Widget-SMA"
cp .env.EXAMPLE .env
# fill in at minimum: ELEVENLABS_API_KEY, ELEVENLABS_AGENT_ID, ELEVENLABS_WEBHOOK_SECRET,
#                     PARTNER_NAME, SOLUTION_NAME, SOLUTION_URL
npm install
npm run dev
```

Then open `http://localhost:3003/test.html` to drop the widget into a blank page and try a conversation.

To exercise the webhook without a real call, POST a sample payload to `/api/elevenlabs/webhook` with the matching HMAC header — see `docs/webhook-sample.md` (TODO: add).

---

## Provisioning (what the GUI tool does — out of scope for this repo)

The companion DRiX provisioner does the following on partner self-serve:

1. Calls GitHub API to create a new repo from this template, named `DRiX-SMA-{partner-slug}-{vendor-slug}`.
2. Calls ElevenLabs API to create an agent with the partner-supplied voice ID and uploads URLs + PDFs/PPTs into the agent's knowledge base.
3. Calls Railway API to create a project from the new repo and injects the env vars above.
4. Returns the embed snippet to the partner.

The provisioner lives in a separate repo. This repo is purely the **deployable target** — once env vars are set, it runs.

---

## Repo layout

```
DRiX-Widget-SMA/
├── server/
│   ├── server.js               Express entry point
│   ├── config.js               Reads + validates env, exposes typed config
│   ├── routes/
│   │   ├── config.js           GET /api/config — public bits the widget needs
│   │   └── webhook.js          POST /api/elevenlabs/webhook — post-call handoff
│   └── services/
│       ├── elevenlabs.js       Signed-URL issuance + HMAC verification
│       ├── email.js            Resend transcript handoff (optional)
│       └── tde.js              Silent atom write-back (optional)
├── widget/
│   ├── widget.js               Loader script — injects iframe, no per-tenant params
│   └── iframe-app/
│       ├── index.html          Embeds <elevenlabs-convai>
│       └── app.js              Boot + minimal styling
├── public/
│   └── test.html               Local dev test page
├── .env.EXAMPLE
├── railway.json                Railway build/deploy config
├── package.json
└── README.md                   This file
```

---

## Why this template is intentionally small

The earlier draft of this repo carried the full DRiX runtime stack — TDE, OppIntel, Apollo, Firecrawl, Resend, Slack, AI-SDR composition. That made sense when SMA was a multi-tenant centralised service routed by `?reseller=`. It does **not** make sense for a self-contained per-(partner, solution) deployment where:

- The agent's knowledge is **only** the vendor's content (no MSIP grounding needed).
- Enrichment / SDR / Slack belong upstream, not in the partner's widget.
- The partner doesn't run a Postgres for one agent.

Keep the template surface minimal so partners can actually understand what they deployed, and so DRiX-side changes (TDE schema, atom shapes, etc.) don't require a coordinated redeploy across every partner. When a piece of cross-cutting logic needs to evolve, extract it to `DRiX-Core` and let it ship via env-driven webhook URLs rather than code drift.
