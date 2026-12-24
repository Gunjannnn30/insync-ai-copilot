<div align="center">

<img src="public/favicon.svg" width="96" alt="InSync AI Copilot Logo" />

# InSync v2.4 — Focused, Bot-Free AI Meeting Copilot

**A polished, bot-free, browser-first AI meeting copilot and interview workspace — with honest preview vs live labeling, true SSE token streaming via a hardened stateless `/api/chat` proxy, Mic STT + Tab Audio level monitor, Mermaid Visual Answers, floating Overlay HUD, PBKDF2-HMAC-SHA256 local profiles, and keyword-based local search.**

[![Live Demo](https://img.shields.io/badge/Live%20App-insync--ai--copilot.vercel.app-38BDF8?style=for-the-badge&logo=vercel&logoColor=white)](https://insync-ai-copilot.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/Source-Gunjannnn30%2Finsync--ai--copilot-818CF8?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Gunjannnn30/insync-ai-copilot)
[![Version](https://img.shields.io/badge/Release-v2.4.0-A78BFA?style=for-the-badge)](https://github.com/Gunjannnn30/insync-ai-copilot/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](LICENSE)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Web Crypto PBKDF2](https://img.shields.io/badge/Profiles-PBKDF2--SHA256%20210k-34D399?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveBits)
[![SSE Streaming](https://img.shields.io/badge/Proxy-Hardened%20SSE-A78BFA?style=flat-square)](api/chat.ts)

**[Launch Live Product](https://insync-ai-copilot.vercel.app)** · **[Instant Guest Demo](https://insync-ai-copilot.vercel.app/?demo=1#home)** · **[Live Studio](https://insync-ai-copilot.vercel.app/?sample=1#studio)** · **[Overlay HUD](https://insync-ai-copilot.vercel.app/?sample=1&overlay=1#home)** · **[Architecture](#-system-architecture--diagrams)** · **[Security & Privacy](#-privacy-security--data-boundaries)** · **[Glossary](#-terms--definitions-glossary)** · **[FAQ](#-frequently-asked-questions-faq)** · **[About & Skills](#-about-the-creator--skills)**

</div>

---

## Table of Contents

1. [What Is InSync?](#-what-is-insync)
2. [Why I Built This Project](#-why-i-built-this-project)
3. [What Works Immediately vs What Needs Permissions or Keys](#-what-works-immediately-vs-what-needs-permissions-or-keys)
4. [Live Product Walkthrough & Screenshot Gallery](#-live-product-walkthrough--screenshot-gallery)
5. [Privacy, Security & Data Boundaries](#-privacy-security--data-boundaries)
6. [Hardened `/api/chat` Proxy & SSE Streaming](#-hardened-apichat-proxy--sse-streaming)
7. [Complete Feature Breakdown](#-complete-feature-breakdown)
8. [System Architecture & Diagrams](#-system-architecture--diagrams)
9. [Important Code Concepts & Terms Explained (Plain English)](#-important-code-concepts--terms-explained-plain-english)
10. [Under-the-Hood Mechanics](#-under-the-hood-mechanics)
11. [Feature Comparison Matrix](#-feature-comparison-matrix)
12. [Keyboard Shortcuts & Deep Links](#-keyboard-shortcuts--deep-links)
13. [Supported AI Providers (BYOK & Local Ollama)](#-supported-ai-providers-byok--local-ollama)
14. [Project Structure](#-project-structure)
15. [Getting Started & Deployment](#-getting-started--deployment)
16. [Optional Native Desktop Wrapper (Electron)](#-optional-native-desktop-wrapper-electron)
17. [Terms & Definitions Glossary](#-terms--definitions-glossary)
18. [Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
19. [Responsible Use & Roadmap](#-responsible-use--roadmap)
20. [About the Creator & Skills](#-about-the-creator--skills)

---

## What Is InSync?

**InSync** is a zero-install, bot-free AI meeting copilot, technical interview workspace, and note taker designed around a calm macOS-style launcher UI:

- **Top Spotlight Window Bar:** Single-row bar with back navigation, centered **`Search or ask anything…`** pill, Light/Dark theme switch, profile avatar, and Settings gear.
- **Quiet, Focused Home Screen:** Restrained cobalt hero with one sentence and one primary action (**`Start session`**), compact **`AI connected` / `Preview mode`** and **`Stealth indicator` / `Visible in share`** status pills, local `.ics` Schedule card, dismissible 3-step quick setup checklist (with expandable **`Learn more`**), and a clean chronological meeting feed with **`Sample`** badges.
- **Live Studio:** Single primary action (**`Start mic`** / **`Stop mic`**), persistent session state pill (**`Idle`**, **`Listening`**, **`Answering`**, **`Paused`**, **`Saved`**), quiet secondary controls (`Tab levels`, `Snap`, `Auto`, `Demo`, `Save`), real audio level bars, honest latency, and explicit **`Simulated`** labels.
- **Two-Level Overlay HUD:** Starts as a compact, opaque floating launcher inside the InSync page, expands to a narrow panel with viewport clamping, live-synced **Document PiP** answer snapshot window, and clear `"Visible in tab shares"` status.

> **100% Original Work:** InSync is **not** a fork or direct copy of Natively, Cluely, or any other repository. Every file, SVG asset, CSS token, component, and doc was authored cleanly from scratch by **`Gunjannnn30`** under the permissive **MIT License**.

---

## Why I Built This Project

I built **InSync** because almost every AI meeting tool I tried fell into one of two traps:

1. **Awkward bots and expensive subscriptions:** Most commercial copilots either drop a visible recording bot right into your Zoom/Google Meet call (which makes interviews and client chats feel strange) or lock simple note-taking and bring-your-own-key features behind $25–$299/month plans.
2. **Flashy demos that hide what's actually happening:** A lot of open-source AI demos look cool in screenshots, but when you actually open the code they fake latency numbers, pretend browser storage is "encrypted," claim a key "never leaves your browser" when it actually hits a server, or promise a magical "undetectable" overlay that doesn't really work outside one tab.

So I decided to build my own version **from scratch**—not by forking someone else's repo, not by stuffing it with fake badges, and not by turning it into a cluttered feature showcase.

Here's what I wanted to prove and learn by building InSync:

- **A calm workspace beats a noisy dashboard.** When you're actually in a call or practicing a system design interview, you don't want 20 glowing buttons screaming at you. You want one clear next step, short readable answers, and extra detail only when you ask for it.
- **Honesty is part of good engineering.** If something is simulated preview data, label it clearly. If a browser API can only listen to your microphone (not another tab's speakers), say so plainly. If `localStorage` is unencrypted, warn people instead of calling it a "secure vault."
- **Real browser engineering is genuinely fun.** Building a live audio controller without leaking mic streams, popping out an interactive window beside other apps with Document Picture-in-Picture, keeping two windows synced with `BroadcastChannel`, streaming real tokens over SSE, hardening a public proxy against SSRF abuse, and gracefully catching broken AI-generated diagrams taught me far more than building another basic CRUD app.
- **Anyone should be able to try it in two seconds.** You can open the live URL as a Guest Explorer without signing up or paying for an API key—and whenever you want real AI answers, you can plug in your own free-tier Gemini/Groq key or run Ollama completely offline on your laptop.

In short, I built InSync to be a **genuinely useful, respectful, open-source tool** for interview prep, meetings, and learning—and a portfolio piece that shows how I actually think about UI craft, real-world browser APIs, security trade-offs, and honest communication.

---

## Overlay & Screen-Sharing Behavior (Plain Truth)

| Mode | Works Across Tabs / Apps? | Always-on-Top? | Interactive Controls | Visible in Screen Shares? |
| :--- | :---: | :---: | :--- | :--- |
| **In-page panel** (`Ctrl/Cmd+B`) | **No** — inside the InSync browser tab only | No | Drag, dock left/right, compact/expand, prompt, quick actions | **Yes** — part of the page; visible if you share the InSync tab/window. |
| **Floating overlay (Chromium Document PiP)** (`Open floating overlay` / `Float`) | **Yes** — separate window beside other tabs & apps (Chrome/Edge) | Yes (browser-managed) | Live answer sync, Copy, Start/Stop/Mute mic, Stop all, Quick Actions (`What to Answer`, `Recap`, `Snap`), prompt input, collapse, close & reopen | **Visible in full-screen shares.** App/tab visibility varies by browser and meeting tool. No stealth promise. |
| **Electron desktop wrapper** (`Ctrl/Cmd+Shift+O`) | **Yes** — separate OS `BrowserWindow` (`electron/main.cjs`) | **Yes** (`setAlwaysOnTop(true, 'floating')`, toggle `Ctrl/Cmd+Shift+T`) | Full live sync via `BroadcastChannel`, Ask, Mic toggle, Stop all, Snap, Copy, Pin toggle | Calls `setContentProtection(true)` (**best-effort only**; varies by OS compositor and meeting client). |

---

## What Works Immediately vs What Needs Permissions or Keys

| Tier | What It Includes | Requirement |
| :--- | :--- | :--- |
| **Works immediately** | Explore UI, seeded **`Sample`** meetings, **`Preview Demo`** transcript & answer simulator, Notes, Meeting Details, `.ics` Calendar import, Keyword Search, JD Coverage Ring, Custom Modes/Skills, Theme switch | None (zero login or key required via **Guest Explorer**) |
| **Needs browser permission** | **Mic STT** (live microphone transcription via Web Speech API), **Tab Audio** (live audio level bars via `getDisplayMedia`), **Screen Snap** (single-frame capture for vision prompts) | Microphone or screen-share permission in Chrome/Edge (with explicit retry/fallback banners on denial) |
| **Needs an AI key (or Ollama)** | Real live streamed LLM answers, real measured `TTFT` / `Response ms` telemetry, multimodal screenshot analysis | BYOK key for Gemini, Groq, OpenAI, Anthropic, or Custom HTTPS endpoint (via `/api/chat`), **or** local Ollama |

> **Important Audio Scope Note:** Browser `SpeechRecognition` transcribes **microphone input only**. The **`Tab Audio`** button captures and visualizes live system/tab audio levels via `getDisplayMedia({ video: true, audio: true })`, but transcribing remote tab audio directly requires a streaming STT backend (e.g., Deepgram/Whisper server) or a native desktop wrapper.

---

## Live Product Walkthrough & Screenshot Gallery

Screenshots captured from the live production deployment at [`insync-ai-copilot.vercel.app`](https://insync-ai-copilot.vercel.app).

### 1. Local Profile Sign In, Sign Up & Guest Explorer
> Split-panel entry gate with **Sign In**, **Create Account** (minimum 8-character password), and 1-click **Guest Explorer**. Clearly states that `PBKDF2-HMAC-SHA256` (210,000 iterations) separates local browser profiles — `localStorage` is **not** encrypted at rest and does not replace server-side authentication.

![InSync Login and Sign Up Screen](docs/screenshots/01-login-auth.png)

### 2. `My InSync` Home Launcher (Dark Mode)
> Dismissible onboarding strip explaining what works immediately vs what needs permissions/keys, cobalt hero with **`Start InSync`** and **`Connect AI Key`** actions, lavender Calendar Sync card, and seeded meetings clearly tagged **`Sample`**.

![InSync Home Launcher Dark Mode](docs/screenshots/02-home-launcher.png)

### 3. Live Studio — Setup Strip, Mic STT, Tab Audio Monitor & Visual Answers
> Clear 2-step **Setup** bar (`1. Connect an AI key` · `2. Start mic capture`), distinct **`Preview Demo`** vs **`Mic STT`** vs **`Tab Audio`** vs **`Snap`** controls, honest latency strip (real `TTFT` only when streamed; never fake demo stats), permission recovery banner, **`Simulated Preview`** badges on demo turns/answers, and inline **`Keyword sources:`** citation pills.

![InSync Live Studio with Mermaid Visual Answer](docs/screenshots/03-live-studio.png)

### 4. Floating Liquid-Glass Overlay HUD (`Ctrl/Cmd + B`)
> Draggable translucent floating widget with opacity slider (`55%–100%`), provider/key status pill, `Stealth (UI)` indicator, **`Simulated Preview`** vs real live `TTFT` / `Response ms` badge, quick action chips, `/` slash skill autocomplete, and Chromium **Document Picture-in-Picture** pop-out support.

![InSync Floating Overlay HUD](docs/screenshots/04-overlay-hud.png)

### 5. Meeting Details & Post-Call Intelligence
> Executive Summary, Key Decisions, interactive **Your / Their Action Items**, **Positive Signals** vs **Concerns / Gaps**, transcript viewer, **Follow-Up Email** tone composer, and `MD` / `JSON` / `TXT` exports.

![InSync Meeting Details View](docs/screenshots/05-meetings-detail.png)

### 6. Tabbed Settings Overlay — `About & Skills`
> Unified 9-section Settings dialog covering `General`, `AI Providers`, `Overlay & Stealth`, `Profile & JD`, **`Local Search`**, `Modes & Personas`, `Buttons & Skills`, `Account & Data`, and **`About & Skills`**.

![InSync Settings Modal and About Section](docs/screenshots/06-settings-about.png)

### 7. AI Providers & Hardened `/api/chat` Proxy (`Settings → AI Providers`)
> Symmetrical `3 × 2` grid for **Google Gemini**, **Groq**, **OpenAI**, **Anthropic Claude**, **Ollama (Local)**, and **Custom Endpoint**, plus a full-width **Preview Demo Mode** bar. Plainly discloses how BYOK keys transit `/api/chat` and enforces HTTPS-only SSRF protection on custom endpoints.

![InSync AI Providers Settings](docs/screenshots/08-ai-providers.png)

### 8. Porcelain Light Mode
> Dual-theme CSS token system with full contrast parity across controls, toggles, cards, and modals.

![InSync Home Launcher Light Mode](docs/screenshots/07-light-mode.png)

---

## Privacy, Security & Data Boundaries

InSync states its actual security model plainly — no overclaiming:

| Data / Mechanism | Actual Storage & Flow | Security Boundary |
| :--- | :--- | :--- |
| **Local profile passwords** (`src/lib/auth.ts`) | 16-byte random salt + Web Crypto **`PBKDF2-HMAC-SHA256` (`210,000` iterations)** + constant-time digest compare; legacy SHA-256 hashes upgrade transparently on next sign-in | Useful for **separating workspaces on one browser**. Not equivalent to server-side authentication with MFA/sessions. |
| **Meetings, notes, resume, settings** (`src/lib/storage.ts`) | Namespaced browser `localStorage` (`insync_vault_<userId>`) | Stored as **unencrypted JSON at rest** in the browser profile. Anyone with OS/browser-profile access or XSS on the origin could read it. |
| **BYOK API keys** (`src/lib/ai.ts` → `api/chat.ts`) | Saved in browser `localStorage` (unencrypted) and sent in the HTTPS request body to the stateless `/api/chat` serverless function | Keys **do leave the browser** to reach `/api/chat` (which forwards them upstream without logging or persistence). For keys that never leave your machine, use **Ollama (Local)**. |
| **Ollama (Local)** | Direct browser `fetch` to `http://localhost:11434` (NDJSON streaming) | Never transits `/api/chat` or any remote server. |
| **Stealth / `Detectable` toggle** | In-app visual ring and status badge | On the web, this is a **UI indicator only**. OS window exclusion from screen capture requires the optional Electron wrapper (`setContentProtection(true)` — best-effort only). |
| **HTTP headers** (`vercel.json`) | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` | Baseline clickjacking, MIME-sniffing, and referrer protection. |

---

## Hardened `/api/chat` Proxy & SSE Streaming

[`api/chat.ts`](api/chat.ts) is a stateless Vercel Serverless Function that fixes CORS, keeps keys out of server logs/storage, enforces input & SSRF safeguards, and streams tokens over Server-Sent Events (SSE):

- **Request Size Limits:** `MAX_PROMPT_CHARS = 32,000`, `MAX_SYSTEM_CHARS = 16,000`, `MAX_IMAGE_CHARS = 4,800,000` (~3.5 MB base64 image). Oversized payloads return HTTP `413`.
- **Image MIME Allowlist:** Validates base64 image data URLs against `png | jpeg | jpg | webp | gif` only.
- **Custom Endpoint SSRF Protection:** Requires `https:`, rejects embedded credentials (`user:pass@`), and blocks `localhost`, `0.0.0.0`, `::1`, `*.local`, `*.internal`, `*.localhost`, and IPv4 private/loopback/link-local/metadata/CGNAT ranges (`10.0.0.0/8`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, `100.64.0.0/10`, etc.).
- **Rate Limiting:** Optional distributed rate limiting via Upstash Redis REST (`UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`), falling back automatically to a per-instance sliding window (`20 req / 60s`, returning HTTP `429` + `Retry-After` and `X-RateLimit-Scope: distributed | instance`).
- **Upstream Cancellation, Timeout & Sanitized Errors:** `AbortController` `25,000 ms` timeout (HTTP `504`) plus early upstream cancellation when the client disconnects (`req.on('close')`). Upstream error messages are mapped to actionable messages without exposing raw internals or keys.
- **True SSE Streaming:** Supports upstream streaming for **Google Gemini** (`streamGenerateContent?alt=sse`), **Anthropic Claude**, **OpenAI**, **Groq**, and **Custom OpenAI-compatible** endpoints. Emits normalized events:
  - `data: {"delta":"..."}` as tokens arrive
  - `data: {"done":true,"provider":"...","model":"...","ttftMs":...,"totalMs":...,"estTokens":...,"streamed":true}` on completion
- **Connection Testing:** Uses non-streaming mode (`stream: false`) and reports exact `round-trip Xms`.
- **Headers:** Sets `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`.

---

## Complete Feature Breakdown

| Module | What It Does | Implementation Details |
| :--- | :--- | :--- |
| **`AuthView`** | Sign In, Create Account & Guest Explorer | Min 8-char password, show/hide toggle, `PBKDF2-HMAC-SHA256` (210k rounds) local profile separation, honest storage disclosure. |
| **`HomeLauncher`** | `My InSync` hub & onboarding | Dismissible 3-column quick-start banner, `Sample` badges on seeded meetings, `Connect AI Key` CTA, mode filters, Ghost `Detectable`/`Stealth (UI)` toggle, Calendar card. |
| **`CalendarModal`** | Upcoming calls & `.ics` import | Native `<dialog>` supporting real `.ics` file parsing, manual event creation, platform/mode mapping, and deletion. |
| **`LiveStudio`** | Active session & preview cockpit | 2-step `Setup` strip, `Preview Demo` vs `Mic STT` vs `Tab Audio` vs `Snap`, real audio waveform bars, honest `TTFT` / `Response ms` strip, permission recovery banner, `Keyword sources:` citations, Notepad with word count. |
| **`OverlayHUD`** | Floating glass copilot (`Ctrl/Cmd+B`) | Pointer-dragged panel, opacity slider (`55%–100%`), compact mode, provider/key button, `Stealth (UI)` badge, `Simulated Preview` vs live metric pill, `/` skills, Document PiP pop-out. |
| **`MeetingsArchive`** | Past session viewer & exporter | Instant search, Summary/Decisions/Actions, Signals vs Concerns, Transcript view, Follow-Up Email draft composer, `MD` / `JSON` / `TXT` export. |
| **`KnowledgeHub`** | Local Keyword Search & JD Matcher | Honest keyword-based search (48-word sliding window, TF-cosine similarity) across meetings, uploaded `.md/.txt/.csv/.json` files, and resume + animated SVG JD Match ring. |
| **`ModesStudio`** | Personas, Quick Buttons & Slash Skills | 9 built-in modes, custom persona creator, toggleable/custom overlay quick-action buttons, custom `/command` slash skills. |
| **`SettingsModal`** | Tabbed macOS control center | 9 sections: `General`, `AI Providers`, `Overlay & Stealth`, `Profile & JD`, `Local Search`, `Modes & Personas`, `Buttons & Skills`, `Account & Data`, and `About & Skills`. |
| **`CommandPalette`** | Spotlight search (`Ctrl/Cmd+K`) | Accessible native `<dialog>` jumping to meetings, modes, slash skills, settings, overlay, or theme. |
| **`AboutSection`** | Creator identity & skills matrix | Sole author `Gunjannnn30`, mission statement, 6 categorized skill matrices, v2.3 shipped highlights, live/repo links. |

---

## System Architecture & Diagrams

### 1. Application & Proxy Architecture

```mermaid
flowchart TB
    subgraph Browser["Browser Client (React 19 + TypeScript + Vite 6)"]
        AUTH["AuthView + PBKDF2-HMAC-SHA256<br/>(210k rounds · profile separation)"]
        UI["UI Shell<br/>(Home · Live Studio · Archive · Overlay HUD · Settings)"]
        MIC["Mic STT (Web Speech API)<br/>Microphone only"]
        TAB["Tab Audio Monitor<br/>getDisplayMedia level bars"]
        SNAP["Screen Snap<br/>getDisplayMedia single frame"]
        SEARCH["Local Keyword Search<br/>48-word TF-cosine + citations"]
        STORE[("localStorage (unencrypted JSON)<br/>insync_vault_&lt;userId&gt;")]
    end

    subgraph Edge["Stateless Vercel Serverless Layer"]
        HEALTH["GET /api/health<br/>Reports configured server keys"]
        PROXY["POST /api/chat (Hardened SSE Proxy)<br/>Rate Limit · Size Limits · SSRF Guard · 25s Timeout"]
    end

    subgraph Providers["Upstream AI Providers"]
        CLOUD["Gemini · Groq · OpenAI · Anthropic · Custom HTTPS"]
        OLLAMA["Ollama Local (localhost:11434)<br/>Direct NDJSON stream (bypasses proxy)"]
    end

    AUTH --> UI
    UI <--> STORE
    MIC --> UI
    TAB --> UI
    SNAP --> UI
    SEARCH <--> STORE
    SEARCH --> UI
    UI --> HEALTH
    UI -- "HTTPS + BYOK key (or server key)" --> PROXY --> CLOUD
    UI -- "Local only" --> OLLAMA
```

### 2. Live SSE Streaming & Honest Metrics Flow

```mermaid
sequenceDiagram
    autonumber
    participant User as User / Mic STT
    participant App as LiveStudio / ai.ts
    participant Search as Local Keyword Search
    participant Proxy as /api/chat (SSE)
    participant LLM as Upstream AI Provider

    User->>App: Ask question (or Auto Answer gate)
    App->>Search: Retrieve top TF-cosine chunks
    Search-->>App: Ranked context + citation pills (routingMs)
    alt Preview Demo (no live key)
        App-->>User: Simulated answer labeled "Preview Data" (no fake TTFT/tok/s)
    else Live Provider via /api/chat
        App->>Proxy: POST { provider, apiKey, model, prompt, stream: true }
        Proxy->>Proxy: Rate limit, size checks, SSRF validation
        Proxy->>LLM: Upstream streaming request (25s AbortController)
        LLM-->>Proxy: First token chunk
        Proxy-->>App: SSE delta (records real ttftMs)
        Proxy-->>App: SSE done { ttftMs, totalMs, estTokens, streamed: true }
        App-->>User: Render answer + citations + measured TTFT / tok/s
    end
```

### 3. Deployment Topology

```mermaid
flowchart LR
    SRC["Source Code (Gunjannnn30)"] --> GH["GitHub (Non-Fork MIT Repo)"]
    SRC --> BUILD["tsc -b && vite build → dist/"]
    BUILD --> VERCEL["Vercel Hosting<br/>insync-ai-copilot.vercel.app"]
    VERCEL --> API["/api/health & /api/chat"]
    VERCEL --> SPA["Static SPA + Security Headers"]
    BUILD --> ELEC["Optional Electron Wrapper<br/>setContentProtection(true)"]
```

---

## Important Code Concepts & Terms Explained (Plain English)

If you're learning React, TypeScript, browser APIs, or backend security—or if you're reviewing this repo to see how things work under the hood—this section breaks down the **most important code ideas inside InSync** in simple, human language. No heavy textbook jargon.

### 1. Monotonic Epoch Guard (`micEpochRef`) — Stopping Ghost Callbacks
*Where:* [`src/hooks/useAudioCapture.ts`](src/hooks/useAudioCapture.ts)

Imagine you click **Start mic**, change your mind half a second later, click **Stop**, and immediately switch to a different microphone. Browser audio APIs are *asynchronous*—the old microphone request might finish *after* you already switched. Without protection, the old mic would suddenly turn back on or start posting duplicate transcript lines.

To prevent that, we keep a simple counter called an **epoch** (`micEpochRef`). Every time you start or stop a mic session, we bump the counter by `1`. Any callback that finishes later checks: *"Is my saved number still the latest number?"* If not, it quietly cleans itself up and ignores the event:

```ts
const epoch = ++micEpochRef.current; // "I am attempt #4"
const stream = await navigator.mediaDevices.getUserMedia(constraints);

// If the user clicked Stop or switched mics while we were waiting:
if (epoch !== micEpochRef.current) {
  stopStreamTracks(stream); // close the outdated mic immediately
  return;
}
```

> **Why it matters:** This tiny 3-line pattern eliminates a huge class of real-world race conditions in audio, fetch requests, and live UIs.

---

### 2. `track.enabled` (Mute) vs `track.stop()` (Stop)
*Where:* [`src/hooks/useAudioCapture.ts`](src/hooks/useAudioCapture.ts)

When you hit **Mute**, you don't want the browser to forget your permission and pop up the "Allow microphone?" dialog again when you unmute. So Mute flips **`track.enabled = false`** (keeps the mic connection open, sends silence, pauses speech recognition).

When you hit **Stop**, switch routes, sign out, or close the tab, we call **`track.stop()`** on every track *and* close the Web Audio `AudioContext`. That immediately turns off the red recording dot / hardware indicator in your browser and OS so no microphone stays secretly active.

---

### 3. Single Managed `MediaStream` (Fixing the Duplicate Mic Bug)
*Where:* [`src/components/AudioVisualizer.tsx`](src/components/AudioVisualizer.tsx)

Earlier in development, `AudioVisualizer` called `getUserMedia({ audio: true })` by itself just to draw the bouncing green bars—while speech recognition opened its own microphone session. That meant two mic streams could fight over the same device, and muting the mic didn't mute the visualizer.

Now, **`useAudioCapture`** owns *one* microphone stream, and simply hands it down to `AudioVisualizer` as `externalStream`. One device, one mute button, one clean stop button.

---

### 4. `getUserMedia` vs `getDisplayMedia` (Why Mic ≠ Tab Audio)
*Where:* [`src/hooks/useAudioCapture.ts`](src/hooks/useAudioCapture.ts)

Browsers split audio capture into two different doors for privacy:
- **`getUserMedia({ audio: true })`** opens *your microphone* (your voice).
- **`getDisplayMedia({ video: true, audio: true })`** asks you to pick a browser tab or screen and check *"Share tab audio"*—that's the *other people's voices*.

InSync uses `SpeechRecognition` for your microphone text, and uses `getDisplayMedia` (immediately stopping the video track we don't need) just to measure **tab audio levels**. Being honest about this difference matters: browser `SpeechRecognition` does **not** natively read audio coming out of a shared tab.

---

### 5. Document Picture-in-Picture (Interactive Floating Window)
*Where:* [`src/lib/floatingOverlay.ts`](src/lib/floatingOverlay.ts)

A normal popup or `<div>` inside your React app disappears the second you click into Zoom, VS Code, or another tab. Chromium's **Document Picture-in-Picture API** (`window.documentPictureInPicture.requestWindow`) solves that by letting Chrome/Edge open a real, tiny, always-on-top floating window that stays beside other apps.

Unlike regular Video PiP (which can only float a `<video>`), **Document PiP** lets us render real HTML, buttons, copy controls, live status dots, and a text input right inside that separate window! And if someone is on Firefox/Safari (where it isn't supported yet), InSync cleanly falls back to the in-page panel with a plain explanation.

---

### 6. `BroadcastChannel` + `sessionStorage` (Keeping Windows Synced & Recovering from Reloads)
*Where:* [`src/lib/floatingOverlay.ts`](src/lib/floatingOverlay.ts) & [`src/App.tsx`](src/App.tsx)

Think of **`BroadcastChannel('insync-overlay-sync')`** like a walkie-talkie between two windows on the same website. When the Electron overlay window sends `{ action: 'ask', prompt: '...' }`, the main window hears it, asks the AI, and broadcasts back `{ type: 'snapshot', snapshot: ... }` so both windows stay in sync instantly—no database or backend needed.

Meanwhile, **`sessionStorage`** saves the active meeting title, timer, transcript, answers, and notepad for the current browser tab. If you accidentally hit Refresh during a call, your active session comes right back and reconnects smoothly.

---

### 7. Server-Sent Events (SSE) Streaming vs Normal JSON Requests
*Where:* [`api/chat.ts`](api/chat.ts) & [`src/lib/ai.ts`](src/lib/ai.ts)

With a normal HTTP JSON request, the browser waits silently until the AI finishes writing *all 150 words*, then dumps everything on screen at once. It feels slow and you can't honestly measure "first word speed."

With **SSE (`text/event-stream`)**, our `/api/chat` proxy keeps one HTTP connection open and pushes small pieces of text as soon as the AI produces them:

```text
data: {"delta":"Split "}
data: {"delta":"by priority "}
data: {"delta":"tiers first."}
data: {"done":true,"ttftMs":312,"totalMs":1420,"streamed":true}
```

That's why InSync only shows **`TTFT`** (*Time To First Token*) when the answer was *truly streamed*—and shows **`Response Xms`** for non-streamed checks like `Test connection`.

---

### 8. `AbortController` Timeouts & Client-Disconnect Cancellation
*Where:* [`api/chat.ts`](api/chat.ts)

If an external AI API freezes or takes 2 minutes, you don't want your serverless function hanging around burning compute or leaving the user stuck with a spinner forever. An **`AbortController`** acts like a cancel button:

- A timer calls `controller.abort()` after **25 seconds** and returns a clean HTTP `504` timeout message.
- If the user closes their tab or disconnects early (`req.on('close')`), we abort the upstream fetch immediately too, saving wasted tokens and bandwidth.

---

### 9. SSRF Protection (Why Proxies Can't Blindly Fetch Any URL)
*Where:* [`api/chat.ts`](api/chat.ts)

**SSRF** (*Server-Side Request Forgery*) happens when a backend accepts a URL from a user and blindly fetches it. An attacker could pass `http://169.254.169.254/latest/meta-data` (the cloud provider's secret metadata endpoint) or `http://localhost:8080/admin` and trick your server into reading private internal systems.

Because InSync supports custom OpenAI-compatible endpoints, `/api/chat` strictly checks every custom URL before calling it:
- Must use **`https://`** (no plain `http://`)
- No embedded usernames/passwords (`user:pass@`)
- Blocks `localhost`, `0.0.0.0`, `::1`, `*.local`, `*.internal`, and all private/link-local IPv4 ranges (`10.x`, `127.x`, `169.254.x`, `172.16–31.x`, `192.168.x`, `100.64–127.x`).

---

### 10. Rate Limiting (In-Memory Fallback + Optional Upstash Redis)
*Where:* [`api/chat.ts`](api/chat.ts)

If someone writes a script to hit `/api/chat` 1,000 times a minute, a rate limiter tells them to slow down (`HTTP 429` + `Retry-After` header).

- By default, InSync uses a **sliding-window counter** in memory (`20 requests / 60s` per IP)—simple, zero cost, and works per serverless instance.
- If you set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel, it upgrades automatically to **distributed rate limiting** shared across all server instances and cold starts. The response header `X-RateLimit-Scope` tells you honestly which mode is active (`distributed` or `instance`).

---

### 11. `PBKDF2-HMAC-SHA256` & Random Salt (vs Plain SHA-256)
*Where:* [`src/lib/auth.ts`](src/lib/auth.ts)

Plain `SHA-256` is designed to be *super fast*—which is bad for passwords because a modern GPU can guess billions of passwords per second. **`PBKDF2-HMAC-SHA256`** intentionally runs the hash **210,000 times** with a unique 16-byte random **salt** per user (so two people with the same password still get completely different hashes).

**Important distinction:** Hashing protects the *stored password check*. It does **not** encrypt your meetings or API keys inside `localStorage`. InSync explains that clearly everywhere instead of pretending local login is bank-level security.

---

### 12. Sanitizing AI Diagrams (`sanitizeMermaidChart`) & XSS Escaping (`escapeHtml`)
*Where:* [`src/lib/mermaidSanitize.ts`](src/lib/mermaidSanitize.ts), [`src/components/MermaidBlock.tsx`](src/components/MermaidBlock.tsx), [`src/lib/floatingOverlay.ts`](src/lib/floatingOverlay.ts)

LLMs love writing Mermaid diagrams with tiny syntax quirks—like `<br/>` tags, curly quotes, `A & B --> C` shorthand, or unquoted parentheses inside labels (`Node[API (v2)]`). Left alone, Mermaid v11 throws an ugly `"Syntax error in text"` SVG straight into the page body.

So InSync:
1. Tries parsing the original chart first with `suppressErrorRendering: true`.
2. If that fails, runs **`sanitizeMermaidChart()`** once to clean common LLM mistakes (splitting `A & B --> C` *first*, then quoting tricky labels!).
3. Removes any stray error SVGs Mermaid tried to append.
4. If it *still* can't render, falls back to a calm code block with **`Diagram couldn't render`** and a **Copy** button.

And inside the Document PiP window, we run **`escapeHtml()`** on dynamic answer badges/text before inserting into the DOM—preventing **XSS** (*Cross-Site Scripting*), where malicious HTML like `<script>...</script>` inside an answer could otherwise execute code.

---

### 13. Non-Destructive Data Migration (`isSample`)
*Where:* [`src/lib/storage.ts`](src/lib/storage.ts)

When you ship an update to an app that stores user data in `localStorage`, you should **never** wipe someone's saved meetings just to add a new field like `isSample: true`. Instead, when `loadAppState()` reads an older vault:
- If a meeting ID is in our exact built-in sample set (`mtg-1`, `mtg-2`, `mtg-3`) **and** `isSample` was missing (`undefined`), we fill in `isSample: true`.
- If a meeting already says `isSample: false`, or has any user-generated ID (`mtg-173...`), we leave it completely untouched.

---

### 14. Electron `contextBridge` & `sandbox: true`
*Where:* [`electron/preload.cjs`](electron/preload.cjs) & [`electron/main.cjs`](electron/main.cjs)

In Electron, giving a web page direct access to Node.js (`nodeIntegration: true`) is dangerous because any bug in rendered HTML could touch the user's computer files. Instead, InSync keeps **`sandbox: true`**, **`nodeIntegration: false`**, and **`contextIsolation: true`**, and uses `preload.cjs` + `contextBridge` as a tiny locked window passing only **3 safe functions**: `toggleOverlay()`, `isOverlayOpen()`, and `toggleAlwaysOnTop()`.

---

## Under-the-Hood Mechanics

- **Local Keyword Search (`src/lib/rag.ts`):** Chunks text into 48-word sliding windows stepping 36 words (`12`-word overlap), removes stop words, and scores term-frequency cosine overlap (plus a `0.45` prefix boost):

$$\text{similarity}(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \cdot \|\vec{d}\|}$$

  This is fast and deterministic for exact terminology (e.g., `Redis`, `idempotency`, `circuit breaker`), and answers display matched **`Keyword sources:`** citation pills. It is **not** neural/embedding-based semantic search — embeddings are on the roadmap.
- **PBKDF2 Local Profiles (`src/lib/auth.ts`):** Generates a 16-byte random salt (`crypto.getRandomValues`), derives 256 bits using **`PBKDF2-HMAC-SHA256` with `210,000` iterations**, and compares hashes in constant time. Legacy SHA-256 credentials verify and transparently re-hash on sign-in.
- **Honest Telemetry (`src/lib/ai.ts` & `src/App.tsx`):**
  - **Simulated preview answers** carry `isSimulated: true`, zero fabricated `ttftMs` / `sttMs` / `tokensPerSec`, and are excluded from live `usageStats` totals.
  - **Streamed live answers** record true client-side/proxy-measured `TTFT` (first SSE delta arrival) and total elapsed `ms`.
  - **Non-streamed live answers** (or connection tests) label the metric **`Response Xms`** / **`round-trip Xms`** instead of `TTFT`.
- **Bundle Discipline:** Mermaid v11 is dynamically imported inside `MermaidBlock.tsx` so the initial shell stays fast.

---

## Feature Comparison Matrix

| Capability | **InSync v2.4** | Natively | Cluely | Final Round AI |
| :--- | :---: | :---: | :---: | :---: |
| **Zero-Install Live Web App** | Yes | Desktop only | Desktop/iOS | Prep only |
| **License / Cost** | Free (MIT) | Personal-use source | Paid subscription | Paid subscription |
| **Honest Preview vs Live Separation** | Explicit `Sample` / `Simulated` badges + legacy migration | Trial timer | Limited | Limited |
| **True SSE Token Streaming** | Yes (`/api/chat`) + Ollama NDJSON | Yes | Yes | Partial |
| **Hardened SSRF-Safe Proxy** | Yes (HTTPS-only, limits, optional Upstash Redis, cancel on disconnect) | Local desktop calls | Proprietary cloud | Proprietary cloud |
| **Audio Lifecycle** | Centralized `useAudioCapture` (Mic STT, device picker, mute, tab levels) | Dual OS audio + STT | Dual OS audio + STT | Mic prep |
| **BYOK + Offline Ollama** | 6 Providers + Ollama | 10+ Providers | Locked | Locked |
| **Visual Answers (Mermaid SVG)** | Live inline + sanitizer + clean fallback | Yes | No | No |
| **Local Search** | Keyword TF-Cosine + citations | sqlite-vec | No | No |
| **Calendar `.ics` Import** | Real date/time pickers + timezone note | Yes | No | No |
| **Local Profile Separation** | PBKDF2-SHA256 (210k) + unencrypted notice | Local DB | Cloud account | Cloud account |

---

## Keyboard Shortcuts & Deep Links

### Shortcuts

| Keys | Action |
| :--- | :--- |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> | Open **Spotlight Command Palette** |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>B</kbd> | Toggle **In-page panel** (inside InSync tab only) |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>H</kbd> | Trigger **Screen Snapshot** (`getDisplayMedia`) |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>I</kbd> | Toggle main **Electron** window |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>O</kbd> | Toggle separate **Electron** overlay `BrowserWindow` |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> | Toggle **Electron** always-on-top pinning |
| <kbd>/</kbd> inside HUD prompt | Inline **Slash Skill Picker** (`/humanize`, `/bigo`, `/star`, `/diagram`, `/tldr`) |
| <kbd>Esc</kbd> | Dismiss Command Palette, Settings, or Calendar modal |

### Bookmarkable Deep Links

- `https://insync-ai-copilot.vercel.app/` — Local profile Sign In / Sign Up / Guest Explorer
- `https://insync-ai-copilot.vercel.app/?demo=1#home` — Direct into `My InSync` Home Launcher
- `https://insync-ai-copilot.vercel.app/?sample=1#studio` — Live Studio preloaded with `Sample` transcript + simulated preview diagram
- `https://insync-ai-copilot.vercel.app/?sample=1&overlay=1#home` — Home Launcher with Floating Overlay HUD open
- `https://insync-ai-copilot.vercel.app/?demo=1&settings=providers#home` — Opens directly to **Settings → AI Providers**
- `https://insync-ai-copilot.vercel.app/?demo=1&settings=about#home` — Opens directly to **Settings → About & Skills**
- `https://insync-ai-copilot.vercel.app/?demo=1&theme=light#home` — Porcelain Light Mode preview

---

## Supported AI Providers (BYOK & Local Ollama)

| Provider | Default Model | Transport & Streaming | Notes |
| :--- | :--- | :--- | :--- |
| **Preview Demo Mode** | `preview-demo` | Local simulator | Zero-key UI walkthrough; always marked `Preview Data` / `Simulated Preview` |
| **Google Gemini** | `gemini-2.5-flash` | `/api/chat` SSE (`streamGenerateContent?alt=sse`) | Vision PNG supported; free tier at Google AI Studio |
| **Groq** | `llama-3.3-70b-versatile` | `/api/chat` SSE | Fast LPU inference; free tier at Groq Console |
| **OpenAI** | `gpt-4o-mini` | `/api/chat` SSE | Vision PNG supported |
| **Anthropic Claude** | `claude-3-5-sonnet-latest` | `/api/chat` SSE | CORS-free Claude routed via `/api/chat`; Vision supported |
| **Ollama (Local)** | `llama3.2` | Direct localhost NDJSON stream | Strictly local — never transits `/api/chat` |
| **Custom Endpoint** | User-defined | `/api/chat` SSE | OpenAI-compatible, **HTTPS-only**, SSRF-protected |

### Optional: Configure Server-Side Keys in Vercel

To give visitors live answers without requiring them to paste their own key, set one or more env vars in Vercel and redeploy (`/api/health` detects them automatically without exposing values):

```bash
vercel env add GEMINI_API_KEY production   # or GROQ_API_KEY / OPENAI_API_KEY / ANTHROPIC_API_KEY
vercel --prod
```

---

## Project Structure

```text
insync/
├── api/
│   ├── chat.ts                    # Hardened stateless SSE streaming proxy (SSRF, limits, rate limit, timeout)
│   └── health.ts                  # Reports server-side provider availability (no secrets exposed)
├── docs/screenshots/              # Live production screenshots
│   ├── 01-login-auth.png
│   ├── 02-home-launcher.png
│   ├── 03-live-studio.png
│   ├── 04-overlay-hud.png
│   ├── 05-meetings-detail.png
│   ├── 06-settings-about.png
│   ├── 07-light-mode.png
│   └── 08-ai-providers.png
├── electron/
│   ├── main.cjs                   # Main + separate always-on-top overlay BrowserWindow + permission handlers
│   ├── preload.cjs                # Minimal contextBridge desktop API
│   └── README.md
├── public/favicon.svg             # Original InSync geometric logo mark
├── src/
│   ├── components/
│   │   ├── views/
│   │   │   ├── KnowledgeHub.tsx   # Keyword Search (TF-Cosine), Keyword coverage ring, file upload
│   │   │   ├── LiveStudio.tsx     # Single primary CTA, device picker, Mute, Float, concise answers, Retry
│   │   │   ├── MeetingsArchive.tsx# Sample badges, grouped Export menu, safe delete confirmation
│   │   │   └── ModesStudio.tsx    # Searchable compact lists + collapsible + New drawer
│   │   ├── AboutSection.tsx       # Creator profile, core stack pills & v2.4 skills matrix
│   │   ├── AudioVisualizer.tsx    # Single-stream Web Audio waveform canvas (zero duplicate getUserMedia)
│   │   ├── AuthView.tsx           # Local profile Sign In / Sign Up / Guest Explorer
│   │   ├── BrandLogo.tsx          # Reusable SVG brand emblem
│   │   ├── CalendarModal.tsx      # Local .ics importer, real date/time pickers & timezone note
│   │   ├── CommandPalette.tsx     # Native <dialog> Spotlight search (Ctrl/Cmd+K)
│   │   ├── HomeLauncher.tsx       # Quiet hero, In-page vs Open floating overlay, Quick setup checklist
│   │   ├── MermaidBlock.tsx       # Lazy Mermaid v11 renderer w/ suppressErrorRendering & clean fallback
│   │   ├── OverlayHUD.tsx         # Opaque two-level in-page panel (dock left/right, viewport clamped)
│   │   ├── OverlayWindowView.tsx  # Standalone view inside Electron's separate overlay window
│   │   ├── RichContent.tsx        # Safe Markdown, code fences & collapsible Mermaid embedder
│   │   └── SettingsModal.tsx      # Tabbed Settings (Provider test first, 15s show-key, clear data confirm)
│   ├── hooks/
│   │   └── useAudioCapture.ts     # Centralized Mic STT & Tab Audio lifecycle, mute, switch, cleanup
│   ├── data/seed.ts               # Modes, actions, skills, Sample meetings (isSample: true), scenarios
│   ├── lib/
│   │   ├── ai.ts                  # SSE streaming client, Ollama NDJSON, offline/retry handling
│   │   ├── auth.ts                # PBKDF2-HMAC-SHA256 (210k) local profile separation + legacy upgrade
│   │   ├── export.ts              # MD/JSON/TXT exporters & email draft builder
│   │   ├── floatingOverlay.ts     # Interactive Document PiP UI, BroadcastChannel & sessionStorage sync
│   │   ├── mermaidSanitize.ts     # Pure single-pass Mermaid sanitizer (unit-tested)
│   │   ├── rag.ts                 # Sliding-window chunker + TF-cosine keyword search + coverage matcher
│   │   └── storage.ts             # Per-profile localStorage JSON storage + non-destructive isSample migration
│   ├── types/index.ts             # Strict TypeScript interfaces
│   ├── App.tsx                    # Top bar, Float & Recording Stop pills, PiP lifecycle & reload restore
│   ├── index.css                  # Dark/Light tokens, solid overlay surface & narrow-width guards
│   └── main.tsx                   # React 19 entry point
├── tests/
│   └── core.test.mjs              # Zero-dependency node --test suite (6 tests)
├── vercel.json                    # /api exclusion + security headers
├── vite.config.ts
└── LICENSE                        # MIT (Sole Author: Gunjannnn30)
```

---

## Getting Started & Deployment

```bash
# Clone & install
git clone https://github.com/Gunjannnn30/insync-ai-copilot.git
cd insync-ai-copilot
npm install

# Start local dev server
npm run dev

# Typecheck, build & run core unit tests
npm run typecheck
npm run build
node --test tests/core.test.mjs
npm run preview

# Deploy live to Vercel
npx vercel --prod
```

---

## Optional Native Desktop Wrapper (Electron)

```bash
npm run build
npm install --save-dev electron
npx electron electron/main.cjs
```

- **Global hide/show hotkey:** `Ctrl/Cmd + Shift + I`
- **Toggle always-on-top:** `Ctrl/Cmd + Shift + T` (enabled by default via `setAlwaysOnTop(true, 'floating')`)
- **Security defaults:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`
- **Screen-share privacy flag:** `mainWindow.setContentProtection(true)` (best-effort; depends on OS compositor and meeting client filtering)

---

## Terms & Definitions Glossary

| Term | Plain-English Definition |
| :--- | :--- |
| **Auto Answer** | Hands-free mode that listens to transcript turns from Mic STT (or Preview Demo), ignores filler remarks, and triggers answers automatically. |
| **Bot-Free Recording** | Capturing audio locally on your device instead of inviting a visible recording bot into Zoom, Meet, or Teams. |
| **BYOK (Bring Your Own Key)** | Using your own provider API key. In InSync, keys are stored in browser `localStorage` and forwarded over HTTPS to `/api/chat` (only Ollama stays strictly local). |
| **Document PiP** | Chromium `documentPictureInPicture` API used by **Open floating overlay** to open a separate interactive window beside other tabs/apps with live answer sync, quick actions, mic/mute/stop, and prompt input (visible in full-screen shares). |
| **BroadcastChannel** | Same-origin browser messaging channel (`insync-overlay-sync`) keeping the main tab, Document PiP window, and Electron overlay window synchronized across updates and reloads. |
| **Keyword Local Search (TF-Cosine)** | Token-overlap search over 48-word sliding windows using cosine distance. Fast for exact terms; not neural embedding/semantic search. |
| **`.ics` (iCalendar)** | Universal calendar export format supported by Google Calendar, Apple Calendar, and Outlook. |
| **JD Match (Role Insight)** | Requirement-by-requirement comparison between a pasted job description and resume text. |
| **Local Profile** | Namespaced browser workspace (`insync_vault_<userId>`) separated via `PBKDF2-HMAC-SHA256` passwords — convenient on a shared browser, **not** encrypted rest storage. |
| **Mermaid** | Text-to-diagram syntax rendered live as inline SVG flowcharts and sequence diagrams. |
| **Ollama** | Open-source local LLM runtime enabling offline inference at `localhost:11434`. |
| **In-page panel** | Compact opaque panel (`Ctrl/Cmd+B`) hovering **inside the InSync browser tab only** (dockable left/right, viewport-clamped). Not cross-window and visible in tab shares. |
| **PBKDF2-HMAC-SHA256** | Password-based key derivation function run for `210,000` iterations with a 16-byte random salt to slow brute-force guessing compared to plain SHA-256. |
| **Preview Demo / Simulated Data** | Built-in sample meetings, transcript turns, and answers shown when no AI key or mic capture is active — always clearly labeled and excluded from live metrics. |
| **Response Time** | Total elapsed milliseconds for a non-streamed provider call (distinct from `TTFT`). |
| **Screen Snap** | Single-frame screen capture (`getDisplayMedia`) held in memory to attach slides or code problems to a prompt. |
| **Slash Skill** | Reusable inline micro-prompt triggered via `/command` (e.g., `/humanize`, `/bigo`, `/star`, `/diagram`, `/tldr`). |
| **SSE (Server-Sent Events)** | One-way HTTP streaming protocol used by `/api/chat` to deliver tokens incrementally as providers generate them. |
| **SSRF Protection** | Server-side URL validation preventing `/api/chat` from requesting `localhost`, private RFC1918 networks, link-local metadata endpoints (`169.254.169.254`), or non-HTTPS custom URLs. |
| **useAudioCapture** | Centralized React hook managing `getUserMedia`, `getDisplayMedia`, `SpeechRecognition`, device selection/switching, mute (`track.enabled`), epoch guards, and guaranteed track teardown. |
| **Tab Audio Monitor** | Capturing browser tab/system audio via `getDisplayMedia` to drive live frequency bars in `AudioVisualizer` (does **not** transcribe tab audio in browser-only mode). |
| **TTFT** | *Time To First Token* — elapsed milliseconds until the first real streamed token delta arrives. Only reported when `streamed === true`. |

---

## Frequently Asked Questions (FAQ)

<details>
<summary><b>1. Are my BYOK API keys kept strictly inside the browser?</b></summary>
<br/>
No — let's be completely transparent. Keys are stored in browser <code>localStorage</code> (unencrypted JSON) and sent over HTTPS in the request body to the stateless <code>/api/chat</code> Vercel function so providers like Anthropic and Gemini work CORS-free with SSE streaming. The proxy does not log or persist keys. If you need keys/prompts to stay strictly on your machine, use <b>Ollama (Local)</b>.
</details>

<details>
<summary><b>2. Is local account login real security?</b></summary>
<br/>
It uses <b>Web Crypto <code>PBKDF2-HMAC-SHA256</code> (210,000 iterations)</b> with a 16-byte random salt to separate workspaces on one browser. However, meeting data and keys live in unencrypted browser <code>localStorage</code>, so treat it as convenient profile separation — not strong multi-user auth or encrypted storage at rest.
</details>

<details>
<summary><b>3. Does InSync transcribe remote Zoom/Meet speakers directly in the browser?</b></summary>
<br/>
Not yet. <b>Mic STT</b> transcribes your <b>microphone</b> via the browser Web Speech API. The <b>Tab Audio</b> button captures tab/system audio via <code>getDisplayMedia</code> to drive live level bars, so you can verify audio signal immediately — transcribing remote tab audio requires a streaming STT backend (e.g., Whisper/Deepgram) or a native desktop wrapper.
</details>

<details>
<summary><b>4. Why do demo answers say “Preview Data” / “Simulated Preview” with no ms or tok/s?</b></summary>
<br/>
To keep preview and live behavior unmistakable. Only real AI provider calls record latency metrics — <code>TTFT Xms</code> when streamed over SSE/NDJSON, or <code>Response Xms</code> when non-streamed. Simulated turns and answers are excluded from live usage stats.
</details>

<details>
<summary><b>5. Is “Local Search” semantic vector RAG?</b></summary>
<br/>
No. The current engine uses 48-word sliding-window chunks with stop-word filtering and TF-cosine token overlap — great for exact terminology and zero external dependencies, with matched <code>Keyword sources:</code> pills shown on answers. Neural embeddings are on the roadmap.
</details>

<details>
<summary><b>6. How is <code>/api/chat</code> protected against abuse?</b></summary>
<br/>
It enforces request/prompt/system/image size limits, strict image MIME validation, HTTPS-only SSRF blocking on custom endpoints, a 25-second <code>AbortController</code> timeout, sanitized errors, and a best-effort per-instance IP rate limit (20 req/min with <code>Retry-After</code>). For high-traffic public deployments, pair it with Redis/Upstash rate limiting and user authentication.
</details>

<details>
<summary><b>7. Is “Stealth Mode” actually invisible to screen sharing?</b></summary>
<br/>
No. On the web, toggling <b>Detectable / Stealth (UI)</b> only updates an in-app visual indicator and ring. OS-level window exclusion (<code>setContentProtection(true)</code>) exists only in the optional Electron wrapper and is still best-effort depending on the OS and meeting app.
</details>

<details>
<summary><b>8. What if my browser doesn’t support SpeechRecognition or I deny permissions?</b></summary>
<br/>
<code>LiveStudio</code> shows an explicit recovery banner explaining the issue with direct buttons to <b>Retry Mic</b>, <b>Retry Tab Audio</b>, or fall back to <b>Try Preview Demo</b>.
</details>

<details>
<summary><b>9. How do I run InSync 100% locally with Ollama?</b></summary>
<br/>
Install <a href="https://ollama.com">Ollama</a>, run <code>ollama run llama3.2</code>, then open <b>Settings → AI Providers → Ollama (Local)</b>. From the hosted HTTPS app, set <code>OLLAMA_ORIGINS="https://insync-ai-copilot.vercel.app"</code> (or run locally via <code>npm run dev</code>).
</details>

<details>
<summary><b>10. How do I export or wipe my browser data?</b></summary>
<br/>
Open <b>Avatar / Settings → Account &amp; Data</b> to export a JSON backup (<code>insync-&lt;id&gt;-backup.json</code>) or click <b>Reset Vault</b>.
</details>

<details>
<summary><b>12. Does the overlay stay visible when I switch to Zoom, Meet, or another app?</b></summary>
<br/>
The <b>In-page panel</b> (<code>Ctrl/Cmd+B</code>) only lives inside the InSync tab. To keep InSync beside another app, click <b>Open floating overlay</b> / <b>Float</b>: in Chrome/Edge this opens an interactive <b>Document Picture-in-Picture</b> window, and in the optional <b>Electron</b> wrapper it opens a separate always-on-top <code>BrowserWindow</code> (<code>Ctrl/Cmd+Shift+O</code>). In-page panels and Document PiP windows can appear in screen shares; Electron’s <code>setContentProtection(true)</code> is best-effort only.
</details>

<details>
<summary><b>13. What happens if I reload the main InSync tab during a session?</b></summary>
<br/>
Active session state (title, mode, timer, transcript, messages, notepad) is persisted in <code>sessionStorage</code> so reloading restores your session and reconnects any open overlay via <code>BroadcastChannel</code>.
</details>

<details>
<summary><b>14. Is this project a fork of Natively or Cluely?</b></summary>
<br/>
No. InSync is an original codebase written from scratch by sole author <code>Gunjannnn30</code> under the MIT License.
</details>

---

## Responsible Use & Roadmap

InSync is built for **learning, interview preparation, technical clarity, accessibility, and bot-free note taking**. Users are responsible for complying with recording consent laws, workplace rules, and academic integrity policies.

```mermaid
flowchart LR
    V1["v1.0 Foundation<br/>React 19 + TS + Keyword Search"] --> V2["v2.2–v2.3<br/>Hardened SSE Proxy · PBKDF2 ·<br/>Preview/Live Separation"]
    V2 --> V24["v2.4 (Current Local Pass)<br/>Quiet UI · Interactive PiP & Electron Overlay ·<br/>useAudioCapture · Mermaid Fallback · Tests"]
    V24 --> NEXT["Planned Next<br/>Remote Tab Audio STT Backend/Whisper ·<br/>Local Embeddings · Full E2E Tests"]
```

---

## About the Creator & Skills

<div align="center">

### Built & Maintained Solely by [**Gunjannnn30**](https://github.com/Gunjannnn30)

*Full-Stack Engineer · Applied AI & Local-First Web Systems Builder*

[![GitHub Profile](https://img.shields.io/badge/GitHub-Gunjannnn30-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Gunjannnn30)
[![Live Product](https://img.shields.io/badge/Live%20Product-InSync%20v2.4-38BDF8?style=for-the-badge&logo=vercel&logoColor=white)](https://insync-ai-copilot.vercel.app)

</div>

### Technical Skills Demonstrated in InSync v2.4

| Domain | Skills & Technologies |
| :--- | :--- |
| **Frontend & Design Systems** | `React 19` · `TypeScript 5.8 (Strict)` · `Tailwind CSS v4` · `Vite 6` · `CSS Design Tokens` · `Native <dialog>` · `Responsive Narrow-Width UI` · `Accessible Focus & Recovery UX` |
| **AI, Streaming & Retrieval** | `True SSE Token Streaming` · `Ollama NDJSON Streaming` · `Multi-Provider BYOK Routing` · `Multimodal Vision Input` · `Keyword TF-Cosine Search & Citations` · `Keyword Coverage Matching` · `Offline & Retry UX` |
| **Backend & Proxy Hardening** | `Vercel Serverless Functions` · `SSRF Blocklists & URL Validation` · `Payload Size & MIME Guards` · `Optional Upstash Redis Rate Limiting` · `Client-Disconnect AbortController` · `Sanitized Errors` |
| **Audio, Media & Cross-Window APIs** | `Centralized MediaStream Lifecycle` · `Web Speech API (Mic STT)` · `Device Switching & Mute` · `getDisplayMedia (Tab Levels + Snap)` · `Web Audio AnalyserNode` · `Document Picture-in-Picture` · `BroadcastChannel Sync` · `Mermaid v11 + Sanitizer` |
| **Security, Auth & Privacy** | `Web Crypto PBKDF2-HMAC-SHA256 (210k)` · `Constant-Time Compare` · `HTML Escaping` · `Strict Mermaid Rendering` · `HTTP Security Headers` · `Plain Privacy Boundary Design` |
| **Desktop, Testing & Shipping** | `Electron Multi-Window + IPC` · `contextBridge Preload` · `Explicit Permission Handlers` · `node --test Unit Testing` · `Git & GitHub` · `Vercel Deployments` · `Architecture Diagramming` |

### Product Philosophy

- **Quiet & Focused:** One primary action per screen, concise default answers, and secondary controls tucked cleanly out of the way.
- **Honest Engineering:** Clear distinctions between in-page panel, Document PiP, Electron always-on-top window, simulated fixtures, unencrypted `localStorage`, and proxy transit.
- **Clean Lifecycles:** Single managed audio streams, monotonic epoch guards against stale events, guaranteed track teardown, and explicit error recovery.
- **Sole Original Craft:** Written from scratch under the permissive MIT License with zero forks or copied source code.

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> · Sole Author &amp; Copyright © 2026 <b>Gunjannnn30</b></sub>
</div>
