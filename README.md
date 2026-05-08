# DRiX-Widget-SMA

**DRiX** (Data Reimagined eXperience) is a customer intelligence platform for the IT reseller channel. The widget is the inbound acquisition surface; the persistent value is the customer-atom dataset accumulating in TDE that gets richer with every interaction.

This repo is **DRiX-Widget-SMA** — the *Subject Matter Agent*. A voice-first AI agent embedded on each solution page of a reseller's site. Prospects ask it questions about the product they're researching; the agent answers with grounding from the solution's MSIP, and during the conversation it captures contact information and routes the prospect to a human sales follow-up. The sibling repo `DRiX-Widget-Lead` is the *form-replacement widget* (homepage / contact-page forms with chip-based pain capture).

**What this widget does:** when a prospect lands on a solution page (e.g. `/solutions/email-security`) and clicks "Ask our AI specialist," the widget opens a real-time voice conversation with an ElevenLabs Conversational AI agent provisioned for that specific solution. The agent answers feature/use-case/comparison questions using the solution's MSIP as grounding, listens for buying signals, and naturally guides the conversation toward contact capture and follow-up scheduling.

**Every interaction writes atoms to the reseller's TDE collection.** Non-blocking, fire-and-forget, but mandatory.

---

## V1 scope (this build)

- ✅ Multi-tenant from day one (every widget call carries `?reseller=acme`)
- ✅ Per-solution-page agent provisioning (MSIP-grounded system prompt)
- ✅ ElevenLabs Conversational AI + Cerebras Llama 70B for low-latency voice
- ✅ Knowledge boundaries (will-answer / will-punt rules in the system prompt)
- ✅ Contact capture during conversation (email, name, optional phone)
- ✅ Transcript → AI SDR email follow-up (Resend) when contact captured
- ✅ Slack handoff to sales with full transcript + atom evidence
- ✅ TDE atom write-back on every interaction
- ✅ Per-reseller voice persona config (accent × gender)

## V2 scope (later)

- Standard calendar booking offered during the conversation
- **Hot transfer** — *"John's free in 8 minutes — want me to ring you when he's ready?"* (this is the one we both got excited about)
- Smart routing (territory, expertise, deal-size signal)
- Real-time rep presence detection
- Cloned-rep voices for anchor reseller accounts

---

## Architecture

### Tech stack

| Layer | Choice | Why |
|---|---|---|
| Backend | Node + Express | Matches existing Railway services |
| Hosting | Railway | Consistent with stack |
| Database | Postgres | Matches LeadHydration, TDE-Demo |
| Widget UI | Vanilla JS in iframe | No framework bloat in the embed |
| Embedding | Script tag → iframe + postMessage | Drift/Intercom pattern, no host-CSS conflicts |
| Voice orchestration | ElevenLabs Conversational AI | Best voice quality, agent provisioning pattern from TDE-Demo |
| LLM (voice agent) | Cerebras Llama 3.1 70B via EL custom LLM endpoint | ~5-10x faster than Claude/OpenAI; turn latency <1s |
| LLM fallback | OpenAI gpt-4o-mini | If Cerebras rate-limits or down |
| LLM (email composition) | Claude via OpenRouter | Quality matters here, latency doesn't |
| MSIP source | OppIntelAI runtime API | Per-solution grounding for agent system prompt |
| Email send | Resend | Already in stack |
| Identity enrichment | Apollo | Used to enrich captured contact |
| Web scraping | Firecrawl | Used for company atom decomposition post-conversation |
| Slack handoff | Incoming webhook (per reseller) | Standard, simple |

### Embedding model

Resellers add ONE script tag to each solution page:

```html
<script src="https://sma.drix.ai/w/widget.js?reseller=acme&page=email-security" async></script>
```

The loader (`widget/widget.js`) reads the query params, fetches the reseller's config plus the page's MSIP reference, provisions an ElevenLabs agent, and injects an iframe with the voice UI. Iframe is fully isolated.

### Multi-tenancy + per-page MSIP grounding

Each solution page maps to a specific MSIP. When a prospect opens the agent, the backend:

1. Loads the reseller config (voice persona, branding, Slack webhook, TDE collection)
2. Loads the MSIP for `page_path` from OppIntelAI (cached per `msip_ref`)
3. Builds a system prompt that grounds the agent on the MSIP's capabilities, target market, pain points solved, differentiators, common objections, and competitive positioning
4. Provisions an ElevenLabs Conversational AI agent with that system prompt + Cerebras LLM endpoint + reseller's voice persona
5. Returns a signed connection URL the frontend uses to start the WebRTC session

### Knowledge boundaries (baked into the system prompt)

The agent **will** answer:
- Feature questions ("Does this support DKIM signing?")
- Use case fit ("Is this good for healthcare?")
- Technical specs and deployment basics
- Basic comparisons within the MSIP-defined competitor set

The agent **will not** answer (escalates to human):
- Pricing — always punts to a rep
- Custom contract terms
- *"Will this work for our specific stack?"* — the most valuable question, escalates
- Competitive deep-dives beyond the MSIP-defined set
- Anything where a wrong answer kills trust

The escalation IS the conversion moment. *"Great question — that depends on your specific setup. Want me to have a specialist follow up? I just need your email."*

### TDE atom write-back rule

| Interaction | Atoms produced |
|---|---|
| Conversation start | Session-init atom (reseller, page, msip, prospect_anonymous) |
| Each question asked | Question atom (prospect's words, MSIP topic referenced) |
| Each AI answer | Answer atom (capability surfaced, escalation triggered?) |
| Contact captured | Identity atom (Apollo enriched), conversion atom |
| Conversation end | Session-end atom (duration, turns, outcome) |

Even if the prospect leaves without giving contact info, the question atoms accumulate as anonymous-but-aggregated intent signal — *"three prospects asked about archiving compliance this week on the email-security page"* — useful for the reseller's content strategy and for refining the chip taxonomy in the sibling Widget-Lead.

### Data flow

```
[Prospect on reseller solution page]
        │
        ▼
[Widget loader injects iframe]
        │
        ▼
[Iframe shows "Ask our AI specialist" button]
        │
        ▼
[Prospect clicks → POST /api/sma/provision]
        │   reseller_config + MSIP → ElevenLabs agent provisioned
        │   with Cerebras LLM custom endpoint + reseller voice persona
        ▼
[Browser opens WebRTC session with EL agent]
        │
        ├─ Each turn: TDE atom write (question, answer)
        │
        └─ When contact captured (email + name):
             ▼
           POST /api/sma/transcript
             ├─ Apollo identity lookup on email
             ├─ Firecrawl company scrape on domain
             ├─ TDE atom write (full session decomposed)
             ├─ AI SDR email send (Resend, contextual to transcript)
             └─ Slack handoff with transcript + hydrated brief
```

---

## Connections to other services

- **TDE** — atom storage. Write-back via `POST {TDE_BASE_URL}/intel/atoms`
- **OppIntelAI-Hydration** — solution MSIPs at runtime. `GET {OPPINTEL_URL}/api/solution/:msip_ref`
- **LeadHydration** — coaching briefs used in AI SDR email composition (`POST /api/agent/company-pain` with `tier: 3`)
- **ElevenLabs** — Conversational AI orchestration (agent provisioning, WebRTC, STT/TTS)
- **Cerebras** — LLM endpoint (OpenAI-compatible) wired into the EL agent
- **Firecrawl** — direct API for company scrape post-conversation
- **Apollo** — direct API for identity enrichment of the captured contact
- **Resend** — AI SDR email send
- **OpenRouter** — fallback / non-realtime LLM access

All keys live in Railway's per-service env vars in production. See `.env.EXAMPLE` for the full list.

---

## Sibling repo

The DRiX product family currently has two widget surfaces, deployed independently:

- **`DRiX-Widget-Lead`** — form replacement with voice-only-on-Other (homepage / contact pages)
- **`DRiX-Widget-SMA`** (this repo) — interactive voice agent on solution pages

Shared services (Apollo, Firecrawl, AI SDR email, Slack, TDE write-back, reseller config) currently live as copies in each repo. When divergence/double-fixes start hurting, we extract `DRiX-Core`. v1.5 problem.

---

## Out of scope for v1

- Calendar booking (v2)
- Hot transfer with real-time rep availability (v2)
- Phone-call AI SDR via Twilio (v2 — v1 SDR follow-up is email only)
- Reseller admin dashboard (separate effort)
- White-label theming beyond colors + voice persona
- Cloned-rep voices

---

## Open architectural questions

- Atom schema for SMA-specific events (per-turn question/answer atoms vs. one decomposed-conversation atom set)
- Where to cache MSIP grounding to avoid hammering OppIntelAI on every agent provision
- How to handle agent-side hallucination guardrails — system prompt rules vs. post-hoc transcript audit
- Conversation retention policy — full transcripts forever, summary-only after N days, or retention per reseller config

---

## Repo layout

```
DRiX-Widget-SMA/
├── server/                  Node/Express API
│   ├── server.js            Entry point
│   ├── routes/              Endpoint handlers (sma, reseller)
│   ├── services/            External integrations (Apollo, Firecrawl,
│   │                        ElevenLabs, Cerebras, OppIntelAI, Resend, Slack, TDE)
│   └── prompts/             LLM system prompt builders (MSIP → agent prompt)
├── widget/                  Embeddable client
│   ├── widget.js            Loader script (the script-tag target)
│   └── iframe-app/          Voice-first UI inside the iframe
├── db/
│   └── schema.sql           Postgres schema
├── package.json
├── .env.EXAMPLE
└── README.md                This file
```
