<div align="center">

<img src="public/favicon.svg" width="96" alt="InSync AI Copilot Logo" />

# InSync v2.2 — Real-Time AI Meeting Copilot & Bot-Free Note Taker

**A complete, production-ready, local-first AI interview copilot, live architecture assistant, and zero-bot meeting note taker — featuring salted local authentication, isolated per-user vaults, CORS-free `/api/chat` live AI routing with Vision OCR, Calendar `.ics` sync, dual-channel audio, live Mermaid Visual Answers, floating Overlay HUD, and client-side Local RAG.**

[![Live Demo](https://img.shields.io/badge/Live%20App-insync--ai--copilot.vercel.app-38BDF8?style=for-the-badge&logo=vercel&logoColor=white)](https://insync-ai-copilot.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/Source-Gunjannnn30%2Finsync--ai--copilot-818CF8?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Gunjannnn30/insync-ai-copilot)
[![Version](https://img.shields.io/badge/Release-v2.2.0-A78BFA?style=for-the-badge)](https://github.com/Gunjannnn30/insync-ai-copilot/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](LICENSE)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Web Crypto API](https://img.shields.io/badge/Auth-SHA--256%20Salted-34D399?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
[![Mermaid](https://img.shields.io/badge/Mermaid-Visual_Answers-A78BFA?style=flat-square&logo=mermaid&logoColor=white)](https://mermaid.js.org)

**[🚀 Launch Live Product](https://insync-ai-copilot.vercel.app)** · **[✨ Instant Guest Demo](https://insync-ai-copilot.vercel.app/?demo=1#home)** · **[🎛️ Live Studio](https://insync-ai-copilot.vercel.app/?sample=1#studio)** · **[🪟 Overlay HUD](https://insync-ai-copilot.vercel.app/?sample=1&overlay=1#home)** · **[📚 Architecture](#-system-architecture--diagrams)** · **[📖 Glossary](#-terms--definitions-glossary)** · **[❓ FAQ](#-frequently-asked-questions-faq)** · **[👨‍💻 About & Skills](#-about-the-creator--skills)**

</div>

---

## 📌 Table of Contents

1. [What Is InSync?](#-what-is-insync)
2. [Live Product Walkthrough & Screenshot Gallery](#-live-product-walkthrough--screenshot-gallery)
3. [Authentication & Multi-User Local Vaults](#-authentication--multi-user-local-vaults)
4. [Complete Feature Breakdown (Every Detail)](#-complete-feature-breakdown-every-detail)
5. [System Architecture & Diagrams](#-system-architecture--diagrams)
6. [Under-the-Hood Mechanics](#-under-the-hood-mechanics)
7. [Feature Comparison Matrix](#-feature-comparison-matrix)
8. [Keyboard Shortcuts & Deep Links](#-keyboard-shortcuts--deep-links)
9. [Supported AI Providers (BYOK & Local Offline)](#-supported-ai-providers-byok--local-offline)
10. [Project Structure](#-project-structure)
11. [Getting Started & Deployment](#-getting-started--deployment)
12. [Optional Native Desktop Wrapper (Electron)](#-optional-native-desktop-wrapper-electron)
13. [Terms & Definitions Glossary](#-terms--definitions-glossary)
14. [Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
15. [Responsible Use & Roadmap](#-responsible-use--roadmap)
16. [About the Creator & Skills](#-about-the-creator--skills)

---

## ✨ What Is InSync?

**InSync** is a full-featured, **zero-install, privacy-first real-time AI meeting copilot, technical interview assistant, and bot-free note taker**. Every workflow is modeled after the cleanest modern macOS desktop AI launchers:

- **Top Spotlight Window Bar:** Calm single-row bar with back navigation, wide centered **`Search or ask anything…`** Spotlight pill (`Ctrl/Cmd + K`), theme switch, user account avatar, and Settings gear (`⚙`).
- **Real Accounts + Instant Guest Mode:** Full **Sign In / Create Account** flow protected by **Web Crypto `SHA-256` salted password hashing**, plus 1-click **Guest Explorer** so anyone can test the full product in seconds.
- **`My InSync` Home Launcher:** Ghost **`Detectable` / `Undetectable`** stealth toggle pill, luminous sky-blue **`Start InSync`** CTA pill, cobalt-beam spotlight hero banner, lavender **Calendar Sync** card with stacked event preview, and an ultra-clean chronological meeting feed grouped by **`Today`**, **`Yesterday`**, and **`Earlier`**.
- **Complete Post-Call & Career Toolkit:** Dual-channel transcript, live **Mermaid Visual Answers**, floating **Overlay HUD** with **Document Picture-in-Picture** pop-out, searchable **Meetings Archive**, follow-up email composer, **Local RAG** search, **Role Insight** JD-vs-Resume coverage ring, 9 persona modes, custom overlay buttons, `/` slash skills, and a tabbed **Settings & About** modal.

> **100% Original Work:** InSync is **not** a fork or direct copy of Natively, Cluely, or any other repository. Every file, SVG asset, CSS token, component, and doc was authored cleanly from scratch by **`Gunjannnn30`** under the permissive **MIT License**.

---

## 📸 Live Product Walkthrough & Screenshot Gallery

Every screenshot below was captured directly from the live production deployment at [`insync-ai-copilot.vercel.app`](https://insync-ai-copilot.vercel.app).

### 1. Secure Login, Account Creation & Guest Mode
> Clean split-panel authentication gate featuring **Sign In**, **Create Account**, and 1-click **Guest Explorer** demo access. Passwords are salted with 16 cryptographic random bytes and hashed client-side via `SHA-256` (`crypto.subtle.digest`)—never stored in plaintext or sent to a backend.

![InSync Login and Sign Up Screen](docs/screenshots/01-login-auth.png)

### 2. `My InSync` Home Launcher (Dark Mode)
> Calm macOS-inspired launcher featuring the centered Spotlight search pill, Ghost **`Detectable / Undetectable`** stealth toggle, luminous **`Start InSync`** button, cobalt-beam copilot spotlight card, lavender **Calendar Sync** preview card, and clean **`Today` / `Yesterday` / `Earlier`** chronological meeting rows.

![InSync Home Launcher Dark Mode](docs/screenshots/02-home-launcher.png)

### 3. Live Studio — Dual-Channel Audio + Auto Answer + Mermaid Visual Answers
> Split real-time workspace pairing dual-channel audio frequency bars (`System Audio` & `Microphone`), granular latency trace (`TTFT`, `STT`, `RAG`, `tok/s`), **Auto Answer** trigger badge, inline **Mermaid architecture diagrams** with `Source / Copy`, live **Mic STT**, **Screen Snap**, and split **Notepad & Recipes**.

![InSync Live Studio with Mermaid Visual Answer](docs/screenshots/03-live-studio.png)

### 4. Floating Liquid-Glass Overlay HUD (`Ctrl/Cmd + B`)
> Draggable translucent floating copilot widget hovering above any view with live opacity slider (`55%–100%`), quick action chips, **Screen Snap**, `/` slash skill autocomplete, stealth privacy border, and Chromium **Document Picture-in-Picture** pop-out support.

![InSync Floating Overlay HUD](docs/screenshots/04-overlay-hud.png)

### 5. Meeting Details & Post-Call Intelligence
> Click any row from `My InSync` to inspect Executive Summary, Key Decisions, interactive **Your / Their Action Items**, **Positive Signals** vs **Concerns / Gaps**, full dual-channel transcript, **Follow-Up Email** tone composer, and `MD` / `JSON` / `TXT` exports.

![InSync Meeting Details View](docs/screenshots/05-meetings-detail.png)

### 6. Tabbed Settings Overlay — `About & Skills`
> Full macOS-style tabbed Settings modal consolidating `General`, `AI Providers`, `Overlay & Stealth`, `Profile & JD`, `Knowledge & RAG`, `Modes & Personas`, `Buttons & Skills`, `Account & Data`, and **`About & Skills`**.

![InSync Settings Modal and About Section](docs/screenshots/06-settings-about.png)

### 7. AI Providers & CORS-Free Live Proxy (`Settings → AI Providers`)
> Connect **Google Gemini (Free Tier · Vision)**, **Groq (Free Tier · Ultra-Fast)**, **OpenAI**, **Anthropic Claude**, **Ollama (100% Offline)**, or any **Custom OpenAI-Compatible** endpoint via the stateless `/api/chat` serverless proxy — complete with **Show/Hide key**, **model presets**, **Get Key** links, and a live **`Test Connection`** latency check.

![InSync AI Providers Settings](docs/screenshots/08-ai-providers.png)

### 8. Porcelain Light Mode
> Crisp dual-theme design system crafted for bright rooms and daytime productivity with theme-aware toggle tracks, soft card shadows, and full contrast parity.

![InSync Home Launcher Light Mode](docs/screenshots/07-light-mode.png)

---

## 🔐 Authentication & Multi-User Local Vaults

Unlike toy prototypes without real user flow, InSync ships with a working local-first authentication and workspace isolation system (`src/lib/auth.ts` + `src/lib/storage.ts`):

1. **Create Account:** Enter Full Name, Role/Title, Email, and Password (`>= 6` characters).
2. **Cryptographic Salted Hashing:** A unique 16-byte random salt (`crypto.getRandomValues`) is paired with the password and hashed using **Web Crypto `SHA-256`** (`crypto.subtle.digest`). Only `{ account, salt, passwordHash }` is stored in `insync_accounts_v2`.
3. **Isolated Per-User Vaults:** Each account reads and writes exclusively to its own storage namespace: **`insync_vault_<userId>`**. Multiple users can sign up on the same device without seeing each other's meetings, resume, uploaded reference docs, custom modes, or API keys.
4. **Profile Editing & Sign Out:** Click your colored avatar badge in the top-right bar to edit your display name/role, export your entire account vault as JSON, reset your vault, or **Sign Out** cleanly.
5. **Instant Guest Explorer:** Anyone visiting the app can click **Continue as Guest Explorer** to explore a preloaded workspace immediately with zero friction.

---

## 🧩 Complete Feature Breakdown (Every Detail)

| Module | What It Does | Implementation Details |
| :--- | :--- | :--- |
| **`AuthView`** | Sign In, Create Account & Guest flow | Form validation, password show/hide toggle, error banners, SHA-256 salted verification, isolated session persistence. |
| **`HomeLauncher`** | Clean macOS-style `My InSync` hub | Date-bucketed feed (`Today`, `Yesterday`, `Earlier`), duration badges (`MM:SS`), Ghost stealth switch, luminous `Start InSync` CTA, Calendar card with stacked event preview. |
| **`CalendarModal`** | Manage upcoming calls & import `.ics` | Native `<dialog>` modal allowing **real `.ics` calendar file import**, manual event creation (title, date label, time, platform, auto-mode), deletion, and sync toggle. |
| **`LiveStudio`** | Active meeting & interview cockpit | Single-row desktop toolbar (`Run Demo`, `Mic STT`, `Snap`, `Auto On/Off`, `Save`), dual-channel Canvas waveforms (`AnalyserNode`, `fftSize=64`), 4 scenario simulators, live latency bar, split Notepad with 1-click recipes. |
| **`OverlayHUD`** | Floating always-accessible copilot | Drag-to-move pointer handler, opacity slider (`55%–100%`), compact/expanded toggle, stealth ring, `/` skill autocomplete, Chromium **Document PiP** floating pop-out window. |
| **`MeetingsArchive`** | Full meeting record viewer & exporter | Instant text search across titles/tags/transcripts, `Summary & Actions`, `Transcript`, `Follow-Up Email` tabs, checkable owner-split tasks, fit signals vs concerns, `MD` / `JSON` / `TXT` downloads. |
| **`KnowledgeHub`** | Local RAG + Resume/JD Matcher + Files | 48-word sliding-window chunking with 12-word overlap, stop-word removal, cosine similarity w/ `0.45` prefix boost, SVG coverage ring (`% Match`), local `.md/.txt/.csv/.json` file upload. |
| **`ModesStudio`** | Personas, Overlay Buttons & Slash Skills | 9 built-in personas (`General`, `Tech Interview`, `System Design`, `Behavioral`, `Sales`, `Recruiting`, `Standup`, `Lecture`, `Seminar Strict RAG`), custom mode builder, custom quick-action buttons, `/command` skill installer. |
| **`SettingsModal`** | Unified macOS tabbed control center | 9 sidebar sections including `General`, `AI Providers` (BYOK/Ollama), `Overlay & Stealth`, `Profile & JD`, `Knowledge & RAG`, `Modes`, `Buttons & Skills`, `Account & Data`, and `About & Skills`. |
| **`CommandPalette`** | Global Spotlight search (`Ctrl/Cmd+K`) | Accessible native `<dialog>` with backdrop light-dismiss & `Esc` key close, jumping to any meeting, mode, skill, setting, or theme action instantly. |
| **`AboutSection`** | Creator identity & skills showcase | Highlights sole author `Gunjannnn30`, mission, 4 categorized technical skill matrices, build metadata, GitHub & Live App links. |

---

## 🏗️ System Architecture & Diagrams

### 1. Full Product Architecture (Auth + Vault + Live Pipeline)

```mermaid
flowchart TB
    subgraph AuthLayer["Local Authentication Layer (Web Crypto API)"]
        LOGIN["AuthView (Sign In / Sign Up / Guest)"]
        CRYPTO["SHA-256 + 16-Byte Random Salt"]
        SESSION["Active Session (insync_active_session_v2)"]
    end

    subgraph AppShell["InSync v2.0 Application Shell (React 19 + Vite 6)"]
        TOP["macOS Top Bar<br/>(Back · Spotlight Ctrl+K · Theme · Avatar · Settings)"]
        HOME["My InSync Launcher<br/>(Stealth Toggle · Start CTA · Hero · Calendar · Feed)"]
        STUDIO["Live Studio<br/>(Dual Audio · STT/Demo · Visual Answers · Notepad)"]
        DETAIL["Meeting Details<br/>(Summary · Tasks · Signals · Email · Export)"]
        HUD["Floating Overlay HUD<br/>(Drag · Opacity · /Skills · Document PiP)"]
        SET["Tabbed Settings Modal<br/>(Providers · RAG · Modes · Account · About & Skills)"]
        CAL["Calendar Modal (.ics Import + Events)"]
    end

    subgraph Core["Client-Side Engines (Zero Backend Required)"]
        DECIDER["Auto Answer Decider<br/>isQuestionForUser()"]
        RAG["Local RAG Engine<br/>Sliding Window + Cosine Similarity"]
        ROUTER["BYOK AI Router + Fallback<br/>(Gemini / OpenAI / Groq / Ollama / Custom)"]
        MMD["Mermaid v11 SVG Renderer<br/>(Lazy Loaded)"]
        VAULT[("Per-User Isolated Vault<br/>insync_vault_<userId>")]
    end

    LOGIN --> CRYPTO --> SESSION --> AppShell
    AppShell <--> VAULT
    STUDIO --> DECIDER --> ROUTER
    RAG <--> VAULT
    RAG --> ROUTER
    ROUTER --> MMD
    ROUTER --> STUDIO & HUD
```

### 2. Real-Time Question → Auto Answer → Visual Answer Flow

```mermaid
sequenceDiagram
    autonumber
    participant Audio as System Audio / Mic STT
    participant Gate as Auto Answer Decider
    participant RAG as Local RAG Engine
    participant AI as AI Provider Router
    participant UI as Live Studio / Overlay HUD
    participant MMD as Mermaid SVG Engine

    Audio->>Gate: New transcript turn arrives
    Gate->>Gate: Filter filler words & length (< 5 words)
    alt Casual remark / acknowledgement
        Gate-->>UI: Remain quiet (zero interruption)
    else Genuine question or task prompt
        Gate->>RAG: Query recent context + uploaded files + resume
        RAG-->>AI: Return Top-3 ranked chunks + source badge
        AI->>AI: Measure routingMs & start TTFT clock
        AI-->>UI: Stream answer chunks token-by-token
        opt Answer contains ```mermaid block
            UI->>MMD: Dynamic import Mermaid v11 & render SVG
            MMD-->>UI: Crisp themed architecture diagram
        end
        UI-->>UI: Attach TTFT / STT / RAG / tok/s latency trace
    end
```

### 3. Per-User Vault & Local RAG Indexing Flow

```mermaid
flowchart LR
    U1["User A Vault<br/>insync_vault_usr-a"] --> IDX["In-Memory RAG Pipeline"]
    U2["User B Vault<br/>insync_vault_usr-b"] -. "Strictly Isolated" .-> U1
    subgraph Pipeline["RAG & Role Insight Engine"]
        CHK["48-Word Chunking<br/>(12-Word Overlap)"]
        TOK["Tokenizer +<br/>Stop-Word Filter"]
        COS["Cosine Similarity<br/>+ 0.45 Prefix Boost"]
        JD["JD Requirement<br/>Coverage Matcher"]
    end
    IDX --> CHK --> TOK --> COS --> OUT["Ranked Matches + Live Prompt Context"]
    IDX --> JD --> RING["Animated SVG Match % Ring"]
```

### 4. Deployment & Optional Desktop Topology

```mermaid
flowchart LR
    SRC["Source Code (Gunjannnn30)"] --> GH["GitHub (Non-Fork MIT Repo)"]
    SRC --> BUILD["tsc -b && vite build → dist/"]
    BUILD --> VERCEL["Vercel Edge CDN<br/>insync-ai-copilot.vercel.app"]
    BUILD --> ELEC["Optional Electron Wrapper<br/>setContentProtection(true)"]
    VERCEL --> WEB["Browser / Mobile / Document PiP"]
    ELEC --> OS["macOS / Windows Native Window"]
```

---

## 🔬 Under-the-Hood Mechanics

- **Sliding-Window RAG Formula (`src/lib/rag.ts`):** Splits text into 48-word chunks stepping 36 words at a time (`12`-word overlap to protect cross-boundary sentences). Scores similarity using term-frequency cosine distance:

$$\text{similarity}(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \cdot \|\vec{d}\|}$$

  Explicit reference docs carry a `1.08×` weight, resume chunks `1.05×`, and archived meeting chunks `1.00×`.
- **Salted Local Auth (`src/lib/auth.ts`):** Uses `crypto.getRandomValues(new Uint8Array(16))` to generate a unique per-user hex salt, computes `SHA-256("${salt}:${password}:insync-v2")`, and compares digests on sign-in.
- **Auto Answer Gate (`src/lib/ai.ts`):** Suppresses noise (`< 5` words or bare acknowledgements like `"yeah"`, `"okay"`, `"makes sense"` without `?`) and triggers automatically only on genuine questions or architectural/coding directives.
- **Security Headers (`vercel.json`):** Serves `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin` on every response.
- **Bundle Discipline:** Mermaid v11 is dynamically imported inside `MermaidBlock.tsx`, keeping the core app JS chunk compact (~111 kB gzipped).

---

## ⚖️ Feature Comparison Matrix

| Capability | **InSync v2.0** | Natively | Cluely | Final Round AI | LockedIn AI | Interview Coder |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Live Zero-Install Web App** | ✅ Yes | ❌ Desktop only | ❌ Desktop/iOS | ⚠️ Prep only | ⚠️ Paid web | ❌ Desktop only |
| **Price / License** | ✅ Free (MIT) | Personal-use source | ❌ $24.99–$79.99/mo | ❌ $25–$150/mo | ❌ $49.99–$69.99/mo | ❌ $299/mo |
| **Real Local Auth & Multi-User Vaults** | ✅ SHA-256 Salted | ⚠️ Single local DB | ❌ Cloud account | ❌ Cloud account | ❌ Cloud account | ❌ Cloud account |
| **Zero-Key Instant Demo** | ✅ Guest + Simulator | ⚠️ 30m trial | ⚠️ Limited | ❌ No live trial | ⚠️ Limited | ❌ Paid only |
| **Bot-Free Recording** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **BYOK + Offline Ollama** | ✅ 6 Providers | ✅ 10+ Providers | ❌ Locked | ❌ Locked | ❌ Locked | ❌ Locked |
| **Visual Answers (Mermaid SVG)** | ✅ Live Inline | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| **Client-Side Local RAG** | ✅ Sliding Window | ✅ sqlite-vec | ❌ No | ❌ No | ❌ No | ❌ No |
| **Calendar `.ics` Import & Sync** | ✅ Built-in Modal | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| **JD Coverage Ring** | ✅ Free | ✅ Pro | ❌ No | ⚠️ Limited | ⚠️ Limited | ❌ No |
| **Custom Modes, Buttons & Skills** | ✅ All Free | ⚠️ Partial Pro | ⚠️ Limited | ❌ Limited | ❌ Limited | ❌ No |
| **Dark & Light Themes** | ✅ Dual Polished | ✅ Yes | ⚠️ Dark | ⚠️ Dark | ⚠️ Dark | ⚠️ Dark |

---

## ⌨️ Keyboard Shortcuts & Deep Links

### Shortcuts

| Keys | Action |
| :--- | :--- |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> | Open **Spotlight Command Palette** |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>B</kbd> | Toggle **Floating Overlay HUD** |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>H</kbd> | Trigger **Screen Snapshot** (`getDisplayMedia`) |
| <kbd>/</kbd> inside HUD prompt | Inline **Slash Skill Picker** (`/humanize`, `/bigo`, `/star`, `/diagram`, `/tldr`) |
| <kbd>Esc</kbd> | Dismiss Command Palette, Settings, or Calendar modal |

### Bookmarkable Deep Links

- `https://insync-ai-copilot.vercel.app/` — Login / Sign Up / Guest Explorer Gate
- `https://insync-ai-copilot.vercel.app/?demo=1#home` — Direct into `My InSync` Home Launcher
- `https://insync-ai-copilot.vercel.app/?sample=1#studio` — Live Studio preloaded with a System Design call + Mermaid diagram
- `https://insync-ai-copilot.vercel.app/?sample=1&overlay=1#home` — Home Launcher with Floating Overlay HUD open
- `https://insync-ai-copilot.vercel.app/?demo=1&settings=about#home` — Opens directly to **Settings → About & Skills**
- `https://insync-ai-copilot.vercel.app/?demo=1&theme=light#home` — Porcelain Light Mode preview

---

## 🔌 Supported AI Providers (BYOK & Local Offline)

| Provider | Default Model | Notes |
| :--- | :--- | :--- |
| **Instant Preview Engine** | `insync-preview-local` | Zero-key streaming simulator with realistic coding, architecture, STAR, sales & Mermaid answers. |
| **Google Gemini** | `gemini-2.5-flash` | Routed via `/api/chat` (Vision PNG supported; free tier at Google AI Studio). |
| **Groq** | `llama-3.3-70b-versatile` | Ultra-fast LPU inference via `/api/chat` (free tier at Groq Console). |
| **OpenAI** | `gpt-4o-mini` | Routed via `/api/chat` (Vision PNG supported). |
| **Anthropic Claude** | `claude-3-5-sonnet-latest` | **CORS-free** Claude 3.5 / 3.7 routed via `/api/chat` (Vision supported). |
| **Ollama (Local)** | `llama3.2` | 100% offline local inference at `http://localhost:11434/api/chat`. |
| **Custom OpenAI-Compatible** | User-defined | OpenRouter, DeepSeek, LM Studio, vLLM, or LiteLLM proxy endpoints. |

### Optional: Attach a Server-Side Key for Zero-Config Live AI

Want every visitor to get real live AI answers **without** pasting their own API key? Add any one of these environment variables in Vercel and redeploy — `/api/health` detects it automatically:

```bash
vercel env add GEMINI_API_KEY production   # or GROQ_API_KEY / OPENAI_API_KEY / ANTHROPIC_API_KEY
vercel --prod
```

---

## 🎨 UI/UX Design System (v2.2.0 Craft)

InSync is engineered for **zero visual fatigue during high-stakes live calls**:

| Token / Principle | Dark Mode (Obsidian) | Light Mode (Porcelain) | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas** | `#060709` | `#F8F9FC` | High-contrast OLED backdrop for meeting feed |
| **Header Deck** | `#121316` | `#FFFFFF` | Calm elevated launcher top bar & Spotlight zone |
| **Primary CTA** | `#4CC3FF → #1A6DE0` | `#38BDF8 → #2563EB` | Luminous `Start InSync` pill with subtle outer glow |
| **Hero Spotlight** | Cobalt-Beam Gradient | Cobalt-Beam Gradient | Diagonal atmospheric light sheen with warm gold `#F3D17A` ink |
| **Calendar Card** | Deep Lavender Glass | Deep Lavender Glass | Stacked frosted event preview with avatars |
| **Typography** | `Inter` + `JetBrains Mono` | `Inter` + `JetBrains Mono` | Tight headings, crisp readable body, tabular numbers for timers & latency |
| **Motion** | Compositor-only `transform`/`opacity` | Same + `@media (prefers-reduced-motion)` | Smooth 180–240ms cubic-bezier easing without layout jank |

**Notable v2.2.0 UX Refinements:**
- **Symmetrical AI Providers Grid:** Clean `3 × 2` live provider grid + full-width compact **Preview Demo Mode** bar with green **Key Saved / Server Ready** indicator dots.
- **Interactive Home Feed:** Mode filter pills (`All`, `System Design`, `Coding`, `Sales`), live vault subtitle, and smooth hover **`Open notes →`** affordances.
- **Live Studio Productivity:** One-click **`Copy`** button on every assistant answer, clickable starter prompt chips in the empty state, clickable **`Connect AI Key`** / **`<Provider> Live`** badge, and live **word/character counter** inside the Notepad.

---

## 📁 Project Structure

```text
insync/
├── docs/screenshots/              # Live v2.0 production screenshots
│   ├── 01-login-auth.png
│   ├── 02-home-launcher.png
│   ├── 03-live-studio.png
│   ├── 04-overlay-hud.png
│   ├── 05-meetings-detail.png
│   ├── 06-settings-about.png
│   └── 07-light-mode.png
├── electron/
│   ├── main.cjs                   # Optional OS shell with setContentProtection(true)
│   └── README.md
├── public/favicon.svg             # Original InSync geometric logo mark
├── src/
│   ├── components/
│   │   ├── views/
│   │   │   ├── KnowledgeHub.tsx   # Local RAG search, JD Match ring, file uploader
│   │   │   ├── LiveStudio.tsx     # Dual audio, STT/Demo, Copilot, Notepad
│   │   │   ├── MeetingsArchive.tsx# Detailed notes, tasks, signals, email, exports
│   │   │   └── ModesStudio.tsx    # 9 personas, custom buttons, slash skills
│   │   ├── AboutSection.tsx       # Creator profile, mission & technical skills matrix
│   │   ├── AudioVisualizer.tsx    # Real Web Audio API frequency waveform canvas
│   │   ├── AuthView.tsx           # Sign In / Create Account / Guest Explorer screen
│   │   ├── BrandLogo.tsx          # Reusable SVG brand emblem
│   │   ├── CalendarModal.tsx      # .ics importer & upcoming event manager
│   │   ├── CommandPalette.tsx     # Native <dialog> Spotlight search (Ctrl/Cmd+K)
│   │   ├── HomeLauncher.tsx       # Natively-matched My InSync home launcher
│   │   ├── MermaidBlock.tsx       # Lazy-loaded Mermaid v11 live SVG renderer
│   │   ├── OverlayHUD.tsx         # Draggable glass HUD + Document PiP pop-out
│   │   ├── RichContent.tsx        # Safe Markdown, code fences & Mermaid embedder
│   │   └── SettingsModal.tsx      # Tabbed Settings overlay (9 sections)
│   ├── data/seed.ts               # Modes, actions, skills, meetings, scenarios
│   ├── lib/
│   │   ├── ai.ts                  # Multi-provider router + Auto Answer decider
│   │   ├── auth.ts                # SHA-256 salted local auth & session manager
│   │   ├── export.ts              # MD/JSON/TXT exporters & email draft builder
│   │   ├── rag.ts                 # Sliding-window chunker + cosine similarity + JD matcher
│   │   └── storage.ts             # Per-user isolated localStorage vault
│   ├── types/index.ts             # Strict TypeScript domain interfaces
│   ├── App.tsx                    # Top window bar, routing, modals & state hub
│   ├── index.css                  # Dark/Light tokens, cobalt/lavender hero gradients
│   └── main.tsx                   # React 19 entry point
├── vercel.json
├── vite.config.ts
└── LICENSE                        # MIT (Sole Author: Gunjannnn30)
```

---

## 🚀 Getting Started & Deployment

```bash
# Clone & install
git clone https://github.com/Gunjannnn30/insync-ai-copilot.git
cd insync-ai-copilot
npm install

# Start local dev server
npm run dev

# Typecheck & build production bundle
npm run typecheck
npm run build
npm run preview

# Deploy live to Vercel
npx vercel --prod
```

---

## 🖥️ Optional Native Desktop Wrapper (Electron)

```bash
npm run build
npm install --save-dev electron
npx electron electron/main.cjs
```

- **Global hide/show hotkey:** `Ctrl/Cmd + Shift + I`
- **Security defaults:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`
- **Screen-share privacy flag:** `mainWindow.setContentProtection(true)` (best-effort; depends on OS compositor and meeting client filtering)

---

## 📖 Terms & Definitions Glossary

| Term | Plain-English Definition |
| :--- | :--- |
| **Auto Answer** | Hands-free mode that hears incoming questions, ignores filler remarks, and streams answers automatically. |
| **Auto Answer Decider** | Local heuristic gate (`isQuestionForUser`) separating real questions from casual acknowledgements. |
| **Bot-Free Recording** | Capturing audio locally from your own device instead of inviting a visible recording bot into Zoom, Meet, or Teams. |
| **BYOK (Bring Your Own Key)** | Using your own provider API key (Gemini, OpenAI, Groq, etc.) directly with zero middleman subscription fees. |
| **Cosine Similarity** | Vector similarity score (`0` to `1`) measuring angular overlap between tokenized query and document chunks. |
| **Document PiP** | Chromium `documentPictureInPicture` API that floats a mini always-on-top window above other browser tabs. |
| **Dual-Channel Audio** | Separating incoming remote sound (**System Audio**) from local speech (**Microphone**) for cleaner speaker tracking. |
| **Fallback Routing** | Seamlessly switching to the local preview engine if a BYOK API request fails due to CORS, timeout, or quota errors. |
| **`.ics` (iCalendar)** | Universal calendar export format supported by Google Calendar, Apple Calendar, and Outlook — imported directly inside Calendar Sync. |
| **Isolated Per-User Vault** | Namespaced browser storage (`insync_vault_<userId>`) ensuring different accounts never mix meetings, resumes, or keys. |
| **JD Match (Role Insight)** | Automatic extraction of job-description requirements scored against your resume with concrete evidence lines. |
| **Latency Trace** | Per-answer performance metrics (`STT`, `RAG routing`, `TTFT`, `total ms`, `tokens/sec`). |
| **Local-First Architecture** | Storing and processing data primarily on the user’s device instead of on a centralized vendor server. |
| **Local RAG** | *Retrieval-Augmented Generation* run client-side to inject matching snippets from past calls, files, and resumes into prompts. |
| **Mermaid** | Declarative text-to-diagram language rendered live as crisp themed SVG flowcharts, sequence diagrams, and ER diagrams. |
| **Ollama** | Open-source local LLM runtime enabling 100% offline inference with zero API cost. |
| **Overlay HUD** | Compact draggable glass panel hovering over your workspace for glanceable live answers and quick actions. |
| **Persona Mode** | Preset profile defining system prompt, note summary template, email tone, and optional strict-RAG grounding. |
| **Process Disguise** | Optional desktop-mode label (`Terminal`, `Activity Monitor`, `System Settings`) for native window identification. |
| **Rolling Context** | The sliding window of the latest transcript turns fed continuously into each AI prompt. |
| **Salted SHA-256 Hash** | One-way cryptographic digest combined with a random 16-byte salt so passwords are never stored in plaintext. |
| **Screen Snap** | Single-frame screen capture (`getDisplayMedia`) stored locally in memory to attach coding problems or slides. |
| **Slash Skill** | Reusable inline micro-prompt triggered via `/command` (e.g., `/humanize`, `/bigo`, `/star`, `/diagram`, `/tldr`). |
| **Sliding-Window Chunking** | Overlapping text segmentation (48 words, 12-word overlap) that preserves meaning across chunk boundaries. |
| **STAR Method** | Behavioral interview structure: **S**ituation, **T**ask, **A**ction, **R**esult. |
| **STT (Speech-to-Text)** | Real-time conversion of spoken audio into text transcripts via Web Speech API. |
| **Token Bucket** | Burst-tolerant rate-limiting algorithm that refills capacity smoothly to prevent `429` API throttling. |
| **TTFT** | *Time To First Token* — elapsed milliseconds from sending a question until the first word renders. |
| **Visual Answer** | AI answer paired with a live-rendered architecture diagram or flowchart rather than plain text alone. |
| **Zero-Retention** | Privacy model where no central server stores your raw audio, screenshots, transcripts, or API keys. |

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><b>1. How does Login work if there is no backend server?</b></summary>
<br/>
InSync uses the browser’s native <b>Web Crypto API</b> (<code>crypto.subtle.digest('SHA-256')</code>) with a unique 16-byte random salt per user. Accounts are verified locally and mapped to an isolated vault namespace (<code>insync_vault_&lt;userId&gt;</code>), keeping everything private on your device with zero cloud account tracking.
</details>

<details>
<summary><b>2. Can I try the app without creating an account?</b></summary>
<br/>
Yes! Click <b>Continue as Guest Explorer (Demo Workspace)</b> on the login screen—or visit <a href="https://insync-ai-copilot.vercel.app/?demo=1#home"><code>?demo=1#home</code></a> directly.
</details>

<details>
<summary><b>3. Can multiple people use InSync on the same computer?</b></summary>
<br/>
Yes. Each registered email gets its own isolated vault for meetings, resume, reference documents, custom modes, skills, and API keys. Sign out from the top-right Avatar → <b>Account &amp; Data</b> to switch users.
</details>

<details>
<summary><b>4. How do I import my real calendar events?</b></summary>
<br/>
Click <b>Connect calendar</b> inside the lavender banner on <code>My InSync</code>. You can export an <code>.ics</code> file from Google Calendar, Outlook, or Apple Calendar and import it directly—or add upcoming calls manually with their meeting platform and preferred Copilot mode.
</details>

<details>
<summary><b>5. Is this project a fork of Natively or Cluely?</b></summary>
<br/>
No. InSync is a completely original codebase created from scratch under sole author <code>Gunjannnn30</code> and licensed under MIT.
</details>

<details>
<summary><b>6. How do I run InSync 100% offline with Ollama?</b></summary>
<br/>
Install <a href="https://ollama.com">Ollama</a>, run <code>ollama run llama3.2</code>, then open <b>Settings → AI Providers → Ollama (Local)</b>. When calling localhost from the hosted HTTPS site, set <code>OLLAMA_ORIGINS="https://insync-ai-copilot.vercel.app"</code> (or run InSync locally with <code>npm run dev</code>).
</details>

<details>
<summary><b>7. Is Stealth Mode guaranteed undetectable?</b></summary>
<br/>
No software can honestly promise 100% undetectability. On the web, the Ghost <b>Undetectable</b> toggle activates the local stealth status ring. In the optional Electron shell, <code>setContentProtection(true)</code> requests OS screen-share exclusion on a best-effort basis. It is <b>not</b> designed to bypass OS-level proctoring software (Pearson VUE, ProctorU, Respondus) or external cameras.
</details>

<details>
<summary><b>8. Why does a direct browser BYOK call sometimes fall back?</b></summary>
<br/>
If an external LLM API rejects a browser-origin request due to CORS, rate limiting, or an expired key, InSync catches the failure gracefully and streams an instant fallback answer with a clear notice so your live session never stalls.
</details>

<details>
<summary><b>9. How do I back up or erase my account data?</b></summary>
<br/>
Open <b>Avatar / Settings → Account &amp; Data</b> to download a complete JSON backup (<code>insync-&lt;id&gt;-backup.json</code>) or click <b>Reset Vault</b> to restore factory defaults.
</details>

<details>
<summary><b>10. Does browser Mic STT work in every browser?</b></summary>
<br/>
Live <b>Mic STT</b> uses the Web Speech API, which is supported best in <b>Google Chrome</b> and <b>Microsoft Edge</b>. If unavailable, the built-in <b>Run Demo</b> simulator remains fully functional in any browser.
</details>

<details>
<summary><b>11. How do Visual Answers draw diagrams?</b></summary>
<br/>
Whenever a response includes a fenced <code>```mermaid</code> block (via prompt, <b>Visual Answer</b> quick button, or <code>/diagram</code>), <code>MermaidBlock.tsx</code> lazily loads Mermaid v11, applies your current Dark/Light theme, and renders a crisp inline SVG with source inspection and copy support.
</details>

<details>
<summary><b>12. Can I modify and deploy my own version commercially?</b></summary>
<br/>
Yes. InSync is released under the permissive <b>MIT License</b>.
</details>

---

## 🤝 Responsible Use & Roadmap

InSync is intended for **learning, interview preparation, technical clarity, accessibility, and bot-free meeting notes**. Users are responsible for complying with recording consent laws, workplace guidelines, and academic integrity policies.

```mermaid
timeline
    title InSync Product Roadmap
    section v1.0 (Initial Build)
        Foundation : Core React 19 + TS + Tailwind v4 architecture & Local RAG
    section v2.0 (Current Live Release)
        Product UX : Original macOS-style My InSync launcher & dual-theme glass UI
        Auth : SHA-256 salted login, Sign Up, Guest Mode & isolated vaults
        Productivity : Tabbed Settings modal, Calendar .ics sync & About/Skills section
    section v2.1 (Next)
        Speech : On-device Whisper WebGPU / Transformers.js transcription
        Docs : Client-side PDF text extraction via pdf.js
        Mobile : Encrypted WebRTC phone companion mirror
```

---

## 👨‍💻 About the Creator & Skills

<div align="center">

### Built & Maintained Solely by [**Gunjannnn30**](https://github.com/Gunjannnn30)

*Full-Stack Engineer · UI/UX Systems Builder · Applied AI & Local-First Web Architect*

[![GitHub Profile](https://img.shields.io/badge/GitHub-Gunjannnn30-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Gunjannnn30)
[![Live Product](https://img.shields.io/badge/Live%20Product-InSync%20v2.0-38BDF8?style=for-the-badge&logo=vercel&logoColor=white)](https://insync-ai-copilot.vercel.app)

</div>

### Technical Skills & Capabilities Demonstrated in InSync

| Domain | Skills & Technologies |
| :--- | :--- |
| **Frontend & UI Architecture** | `React 19` · `TypeScript 5.8 (Strict)` · `Tailwind CSS v4` · `Vite 6` · `CSS Design Tokens` · `Glassmorphism / Liquid Glass` · `Responsive Mobile/Desktop Layouts` · `Native <dialog> Top-Layer Animations` · `WCAG Accessibility` |
| **AI, NLP & Retrieval Systems** | `Multi-Provider BYOK LLM Routing` · `Google Gemini API` · `OpenAI / Groq SSE` · `Ollama Offline Local AI` · `Client-Side Local RAG` · `Sliding-Window Chunking` · `Cosine Similarity Ranking` · `Prompt Engineering` · `Auto-Answer Heuristic Gating` |
| **Security & Cryptography** | `Web Crypto API (SHA-256)` · `Cryptographic Random Salting` · `Isolated Per-User Storage Vaults` · `HTTP Security Headers (CSP/XFO/nosniff)` · `Electron Sandboxing & Content Protection` |
| **Browser APIs & Media** | `Web Audio API (AnalyserNode)` · `Web Speech Recognition STT` · `getDisplayMedia Screen Capture` · `Document Picture-in-Picture API` · `HTML5 Canvas Waveforms` · `Mermaid v11 Dynamic SVG Rendering` · `iCalendar (.ics) Parsing` |
| **Shipping & DevOps** | `Git & GitHub` · `Vercel Edge Deployments` · `Code Splitting & Bundle Optimization` · `Electron Desktop Shell` · `System Architecture Diagramming` · `Technical Documentation` |

### Product Philosophy

- **Privacy over Surveillance:** No meeting bots, no hidden telemetry, no centralized transcript databases.
- **Clarity over Clutter:** Designed so high-stakes information stays scannable in under one second.
- **Local-First Durability:** Full workspace functionality with zero backend dependencies, instant backups, and optional offline inference.
- **Honest Engineering:** Transparent latency metrics, graceful fallbacks, and honest statements about browser/OS limits.

---

<div align="center">
  <sub>Licensed under the <a href="LICENSE">MIT License</a> · Sole Author &amp; Copyright © 2026 <b>Gunjannnn30</b></sub>
</div>
