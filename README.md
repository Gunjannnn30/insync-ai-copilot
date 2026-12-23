<div align="center">

<img src="public/favicon.svg" width="96" alt="InSync AI Copilot Logo" />

# InSync — Real-Time AI Meeting Copilot & Bot-Free Note Taker

**Privacy-first, local-first AI interview copilot, live architecture assistant, and zero-bot meeting note taker built cleanly from scratch with React 19, TypeScript, Vite, Tailwind CSS v4, Mermaid Visual Answers, and client-side Local RAG.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-insync--ai--copilot.vercel.app-38BDF8?style=for-the-badge&logo=vercel&logoColor=white)](https://insync-ai-copilot.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/Source-Gunjannnn30%2Finsync--ai--copilot-818CF8?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Gunjannnn30/insync-ai-copilot)
[![License: MIT](https://img.shields.io/badge/License-MIT-34D399?style=for-the-badge)](LICENSE)

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Mermaid](https://img.shields.io/badge/Mermaid-Visual_Answers-A78BFA?style=flat-square&logo=mermaid&logoColor=white)](https://mermaid.js.org)
[![Sole Author](https://img.shields.io/badge/Sole_Author-Gunjannnn30-FBBF24?style=flat-square)](https://github.com/Gunjannnn30)

**[🚀 Launch Live App](https://insync-ai-copilot.vercel.app)** · **[🎛️ Live Studio](https://insync-ai-copilot.vercel.app/?sample=1#studio)** · **[🪟 Overlay HUD Preview](https://insync-ai-copilot.vercel.app/?sample=1&overlay=1#hub)** · **[📚 Architecture](#-system-architecture)** · **[📖 Glossary](#-terms--definitions-glossary)** · **[❓ FAQ](#-frequently-asked-questions-faq)**

</div>

---

## 📌 Table of Contents

1. [What Is InSync?](#-what-is-insync)
2. [Live Screenshot Demo Gallery](#-live-screenshot-demo-gallery)
3. [Why InSync Exists & Originality Statement](#-why-insync-exists--originality-statement)
4. [Feature Highlights (Every Minor Detail)](#-feature-highlights-every-minor-detail)
5. [System Architecture & Diagrams](#-system-architecture--diagrams)
6. [Deep-Dive: Under-the-Hood Mechanics](#-deep-dive-under-the-hood-mechanics)
7. [Feature Comparison Matrix](#-feature-comparison-matrix)
8. [Keyboard Shortcuts & Power-User Controls](#-keyboard-shortcuts--power-user-controls)
9. [Supported AI Providers (BYOK & Local Offline)](#-supported-ai-providers-byok--local-offline)
10. [Project Structure](#-project-structure)
11. [Getting Started (Local Development & Deployment)](#-getting-started-local-development--deployment)
12. [Optional Native Desktop Wrapper (Electron)](#-optional-native-desktop-wrapper-electron)
13. [Terms & Definitions Glossary](#-terms--definitions-glossary)
14. [Frequently Asked Questions (FAQ)](#-frequently-asked-questions-faq)
15. [Responsible Use & Transparency](#-responsible-use--transparency)
16. [Roadmap](#-roadmap)
17. [License & Sole Authorship](#-license--sole-authorship)

---

## ✨ What Is InSync?

**InSync** is a modern, **zero-install, privacy-first real-time AI meeting copilot, technical interview assistant, and bot-free note taker**. Inspired conceptually by the desktop AI copilot category (such as Natively and Cluely), InSync is engineered **100% from scratch** with a cleaner **Obsidian & Porcelain Liquid-Glass UI**, instant browser-based accessibility, real multi-provider **BYOK (Bring Your Own Key)** support, **Visual Answers** (live Mermaid system design diagrams), **client-side Local RAG**, and an optional hardened **Electron desktop wrapper**.

Unlike cloud-locked tools that force a recording bot into your Zoom/Meet calls or store sensitive transcripts on third-party databases, **InSync keeps your meetings, notes, reference files, resume, and API keys strictly on your device** (browser `localStorage` vault).

### Quick Start in 10 Seconds

- **Zero-Key Instant Preview:** Open [`insync-ai-copilot.vercel.app`](https://insync-ai-copilot.vercel.app) and click **Start Live Session → Run Demo** — no sign-up, no credit card, and no API key required.
- **Real Live Mic Transcription:** Click **Mic STT** in Live Studio to capture real microphone audio with a live Web Audio API frequency waveform and browser Web Speech API transcription.
- **Bring Your Own Key / Local AI:** Open **Settings → AI Provider** to connect **Google Gemini**, **OpenAI**, **Groq**, **Ollama (100% offline)**, or any **OpenAI-compatible endpoint** (OpenRouter, LM Studio, vLLM, LiteLLM).

---

## 📸 Live Screenshot Demo Gallery

All screenshots below were captured directly from the live production deployment at [`insync-ai-copilot.vercel.app`](https://insync-ai-copilot.vercel.app).

### 1. Command Hub (Obsidian Dark Theme)
> Launchpad with active mode summary, sub-500ms TTFT telemetry strip, upcoming calendar sync with auto-mode prep, and recent meetings archive.

![InSync Command Hub Dark Theme](docs/screenshots/01-command-hub.png)

### 2. Live Studio — Dual-Channel Transcript + Streaming Visual Answers
> Real-time dual-channel audio visualizers (`System Audio` & `Microphone`), granular latency trace bar (`TTFT`, `STT`, `RAG`, `tok/s`), **Auto Answer** trigger badge, inline **Mermaid architecture diagram**, and split **Notepad & Recipes**.

![InSync Live Studio with Mermaid Visual Answer](docs/screenshots/02-live-studio.png)

### 3. Floating Liquid-Glass Overlay HUD (`Ctrl/Cmd + B`)
> Draggable translucent floating copilot widget with opacity slider, quick action pills, stealth privacy ring, `/` slash skill autocomplete, **Screen Snap** button, and **Document Picture-in-Picture** pop-out support.

![InSync Floating Overlay HUD](docs/screenshots/03-overlay-hud.png)

### 4. Meetings Archive & Post-Call Intelligence
> Searchable history with executive summaries, key decisions, interactive action items split into **Yours** and **Theirs**, positive fit signals vs concerns, follow-up email tone composer, and one-click `MD` / `JSON` / `TXT` exports.

![InSync Meetings Archive](docs/screenshots/04-meetings-archive.png)

### 5. Knowledge & Local RAG Cross-Meeting Search
> Client-side sliding-window chunking and cosine similarity search across all archived meetings, uploaded reference documents (`.md`, `.txt`, `.csv`, `.json`), and candidate resume—with match-percentage ranking and zero external vector database.

![InSync Knowledge & Local RAG Search](docs/screenshots/05-knowledge-rag.png)

### 6. Porcelain Light Mode
> Full dual-theme design system crafted with matched contrast ratios, frosted card elevation, and instant theme switching.

![InSync Porcelain Light Mode](docs/screenshots/06-light-mode.png)

---

## 🎯 Why InSync Exists & Originality Statement

- **Built 100% from scratch:** InSync is **not** a fork, clone, or copy of `Natively-AI-assistant/natively-cluely-ai-assistant` or any other repository.
- **Sole contributor:** Every line of TypeScript, React, CSS, Mermaid integration, RAG logic, SVG brand artwork, Electron scaffold, and documentation was authored under **`Gunjannnn30`** and released under the permissive **MIT License**.
- **Design philosophy:** Focused relentlessly on UI clarity—replacing dense multi-page marketing clutter with a cohesive **Linear × Raycast × Liquid-Glass** workspace that stays legible under live-call pressure.
- **Open & auditable:** Zero hidden analytics, zero remote telemetry endpoints, zero backend databases.

---

## 🧩 Feature Highlights (Every Minor Detail)

| Category | Feature | Exact Detail |
| :--- | :--- | :--- |
| **Workspace** | **Command Hub** | Hero launchpad, live active-mode card, 4-card telemetry strip (`Avg TTFT`, `Meetings Indexed`, `Copilot Assists`, `Persona Modes`), auto-mode calendar sync, recent meetings list with open-task badges. |
| **Live Capture** | **Dual-Channel Audio UI** | Distinct live Canvas waveform bars for **System Audio** (remote speaker, cyan) and **Microphone** (local speaker, emerald) backed by Web Audio API `AnalyserNode` (`fftSize = 64`). |
| **Transcription** | **Web Speech STT + Live Demo Simulator** | Uses native `SpeechRecognition` / `webkitSpeechRecognition` for live mic capture, plus 4 built-in multi-turn interview/sales simulation scenarios for zero-mic testing. |
| **Screen Context** | **Screen Snap (`Ctrl/Cmd + H`)** | Uses `navigator.mediaDevices.getDisplayMedia` to capture a local PNG frame preview (`<= 1280px` wide) in-memory and attach it directly to your next prompt—never auto-uploaded. |
| **Copilot HUD** | **Draggable Floating Overlay** | Pointer-dragged translucent glass overlay anchored in viewport space, live **opacity slider** (`55%–100%`), compact/expanded toggle, stealth green perimeter ring, and Chromium **Document Picture-in-Picture** pop-out button. |
| **Intelligence** | **Auto Answer Question Decider** | Local heuristic gate (`isQuestionForUser`) filters out short filler words (`"yeah"`, `"okay"`, `"makes sense"`, `< 5 words`) and fires only on genuine questions or task prompts. |
| **Visuals** | **Live Mermaid Visual Answers** | Dynamically lazy-loads `mermaid` v11 to render flowcharts, sequence diagrams, ER diagrams, state machines, and timelines inside answers—with `Preview / Source` toggle and one-click copy. |
| **Context** | **9 Built-in Persona Modes** | `General Assistant`, `Technical Interview`, `System Design`, `Behavioral / Job Search`, `Sales & Discovery`, `Recruiting & Screening`, `Team Standup & Sync`, `Lecture & Study`, and `Seminar (Strict RAG)`—plus custom mode creation & deletion. |
| **Actions** | **Custom Overlay Buttons** | Toggle built-in quick actions (`What to Answer`, `Code Solution`, `Visual Answer`, `Recap`, `Follow-ups`, `Shorten`) or describe custom plain-English buttons directly in the UI. |
| **Slash Skills** | **Inline `/` Skill Picker** | Built-in `/humanize`, `/bigo`, `/star`, `/diagram`, `/tldr` skills plus custom command installer with live autocomplete inside the floating Overlay HUD. |
| **Memory** | **Client-Side Local RAG** | 48-word sliding-window chunking with 12-word overlap, stop-word filtering, prefix-boosted cosine similarity ranking across meetings, uploaded files, and resume text. |
| **Career Prep** | **Role Insight (JD Matcher)** | Line-by-line Job Description requirement extractor paired with animated SVG coverage ring (`% Match`) and evidence snippets matched from your resume. |
| **Notes** | **Split Live Notepad & Recipes** | Take private notes alongside the live transcript and run one-click AI recipes (`What did I miss?`, `Write TL;DR`, `List action items`). |
| **Post-Call** | **Meetings Archive** | Search across titles, tags, summaries, and transcript turns; interactive **Yours / Theirs** action-item checklists; positive signals & concerns cards; saved Visual Answers. |
| **Communication** | **Follow-Up Email Composer** | Auto-drafts a structured follow-up email reflecting the active mode’s tone (`Warm`, `Architectural`, `Consultative`, etc.) with one-click copy. |
| **Exports** | **Multi-Format Local Export** | Download any meeting as **Markdown (`.md`)**, **JSON (`.json`)**, or **Plain Text (`.txt`)**, or export a full **Workspace Backup JSON** from Settings. |
| **Navigation** | **Spotlight Command Palette (`Ctrl/Cmd + K`)** | Accessible native `<dialog>` with smooth `@starting-style` top-layer transitions, backdrop light-dismiss, `Esc` key close, searching views, modes, skills, and meetings. |
| **Observability** | **Granular Latency Trace** | Every assistant message reports `STT ms`, `RAG routing ms`, `TTFT ms`, `total ms`, `tokens/sec`, provider name, and model ID (toggleable in Settings). |
| **Routing** | **Graceful Automatic Fallback** | If a live BYOK endpoint fails (CORS, invalid key, rate limit, or offline Ollama), InSync transparently activates its local fallback response so your live flow never freezes. |
| **Accessibility** | **WCAG-Mindful Craft** | Uses semantic `role="tablist"`/`aria-selected` underline indicators, native `<dialog>`, keyboard shortcuts, visible `:focus-visible` rings, and `@media (prefers-reduced-motion)` handling. |
| **URL Routing** | **Deep-Linkable Hashes** | Direct links to `#hub`, `#studio`, `#meetings`, `#knowledge`, `#modes`, `#settings`, plus `?overlay=1`, `?sample=1`, and `?theme=light` preview flags. |
| **Themes** | **Obsidian Dark & Porcelain Light** | CSS custom property token system with instant switching and persistent theme state. |

---

## 🏗️ System Architecture & Diagrams

### 1. End-to-End High-Level Architecture

```mermaid
flowchart TB
    subgraph Browser["Client Browser (100% Local-First Execution)"]
        UI["React 19 + Tailwind v4 UI<br/>(6 Views + Overlay HUD + Command Palette)"]
        AUDIO["Dual Audio Layer<br/>Web Audio AnalyserNode + Web Speech API"]
        SCREEN["Screen Capture Layer<br/>getDisplayMedia → PNG Canvas"]
        DECIDER["Auto Answer Decider<br/>Filler Filter & Question Classifier"]
        RAG["Local RAG Engine<br/>Sliding-Window Chunking + Cosine Similarity"]
        VAULT[("Browser Local Vault<br/>localStorage JSON Store")]
        MERMAID["Visual Answer Renderer<br/>Lazy-Loaded Mermaid v11 SVG"]
        ROUTER["Multi-Provider AI Router<br/>+ Graceful Fallback Engine"]
    end

    subgraph External["Optional Direct BYOK / Local Providers (No InSync Backend)"]
        GEM["Google Gemini API"]
        OAI["OpenAI / Groq / Custom SSE"]
        OLL["Ollama Local (localhost:11434)"]
        SIM["InSync Preview Engine (Zero-Key)"]
    end

    AUDIO -->|"Live Transcript Turns"| DECIDER
    DECIDER -->|"Genuine Question"| ROUTER
    SCREEN -->|"Local Snapshot Preview"| UI
    UI -->|"Prompt / Quick Action / Slash Skill"| ROUTER
    VAULT <-->|"Meetings, Files, Resume, Keys"| RAG
    RAG -->|"Top-K Relevant Snippets"| ROUTER
    ROUTER -->|"Direct HTTPS (BYOK)"| GEM
    ROUTER -->|"Direct HTTPS (BYOK)"| OAI
    ROUTER -->|"Local HTTP"| OLL
    ROUTER -->|"Default / Fallback"| SIM
    GEM & OAI & OLL & SIM -->|"Streamed Response + Latency Trace"| UI
    UI -->|"Fenced mermaid blocks"| MERMAID
    UI <-->|"Auto-Persist"| VAULT
```

### 2. Live Question → Auto Answer → Visual Answer Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Speaker as Remote Speaker (System Audio)
    participant Mic as Local STT / Simulator
    participant Gate as Auto Answer Decider
    participant RAG as Local RAG Engine
    participant Router as AI Provider Router
    participant HUD as Live Studio / Overlay HUD
    participant MMD as Mermaid Renderer

    Speaker->>Mic: "How would you prevent OTP delays during a marketing blast?"
    Mic->>Gate: Append transcript turn & check isQuestionForUser()
    alt Filler / short acknowledgement
        Gate-->>HUD: Stay silent (no distraction)
    else Genuine question detected
        Gate->>RAG: Query recent 2 turns + mode context
        RAG-->>Router: Top-3 chunks (Kafka / Redis / Resume) + source badge
        Router->>Router: Measure routingMs & start TTFT timer
        Router-->>HUD: Stream response chunks word-by-word
        opt Contains ```mermaid block
            HUD->>MMD: Dynamically import Mermaid v11 & render SVG
            MMD-->>HUD: Interactive themed SVG diagram
        end
        HUD-->>HUD: Render latency trace (TTFT / RAG / tok/s) & update vault stats
    end
```

### 3. Client-Side Local RAG & Role Insight Data Flow

```mermaid
flowchart LR
    subgraph Sources["Local Data Sources"]
        M["Archived Meetings<br/>(Summary + Notes + Transcript)"]
        F["Uploaded Files<br/>(.md, .txt, .csv, .json)"]
        R["Candidate Resume"]
        J["Target Job Description"]
    end

    subgraph Indexing["In-Memory Processing"]
        TOK["Tokenizer + Stop-Word Filter"]
        CHK["Sliding-Window Chunker<br/>(48 words, 12-word overlap)"]
        COS["Cosine Similarity Scorer<br/>(+ 0.45 prefix-match boost)"]
        MAT["JD Requirement Extractor<br/>& Overlap Matcher"]
    end

    subgraph Output["UI Surfaces"]
        HITS["Ranked RAG Hits<br/>(% Match + Jump Link)"]
        RING["SVG Coverage Ring<br/>(Evidence / Gap Breakdown)"]
        CTX["Injected System Prompt<br/>(Grounded Live Answers)"]
    end

    M & F & R --> CHK --> TOK --> COS
    COS --> HITS
    COS --> CTX
    R & J --> MAT --> RING
```

### 4. Deployment & Optional Native Desktop Topology

```mermaid
flowchart LR
    DEV["Developer Push (git)"] --> GH["GitHub Repository<br/>(Gunjannnn30/insync-ai-copilot)"]
    DEV --> BUILD["Vite 6 Production Build<br/>(tsc -b && vite build → dist/)"]
    BUILD --> VERCEL["Vercel Edge CDN<br/>(insync-ai-copilot.vercel.app)"]
    BUILD --> ELEC["Optional Electron Shell<br/>(electron/main.cjs)<br/>setContentProtection(true)"]
    VERCEL --> USER["Any Modern Browser<br/>(Desktop / Mobile / Document PiP)"]
    ELEC --> DESK["Native OS Window<br/>(Global Ctrl/Cmd+Shift+I)"]
```

---

## 🔬 Deep-Dive: Under-the-Hood Mechanics

### Sliding-Window Chunking & Cosine Similarity (`src/lib/rag.ts`)

Instead of chopping documents abruptly at hard character boundaries (which breaks sentences and loses meaning), InSync splits source text using a **48-word sliding window with a 12-word overlap** (`step = 36` words). Each chunk is tokenized by stripping punctuation and removing common stop-words, then scored against the query using **term-frequency cosine similarity** with a **0.45 partial prefix boost** so related terms like `"limit"` and `"limiter"` still match accurately:

$$\text{similarity}(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \cdot \|\vec{d}\|}$$

Source weighting applies subtle relevance priors: explicit reference files receive a **`1.08×`** boost, resume chunks receive **`1.05×`**, and archived meeting chunks use **`1.00×`**.

### Auto Answer Question Decider (`src/lib/ai.ts`)

During a live meeting, naive assistants interrupt constantly on `"Okay, makes sense"` or `"Sounds good"`. InSync gates automatic triggering behind `isQuestionForUser(text)`:
- Rejects utterances shorter than 5 words.
- Rejects bare acknowledgements (`yeah`, `okay`, `got it`, `cool`, `right`, `thanks`) when no `?` is present.
- Fires immediately on `?` or high-signal intent phrases (`how would you`, `can you`, `walk me through`, `tell me about`, `design a`, `implement`, `sketch`, `explain`, `what trade-offs`).

### Latency Trace Instrumentation

Every response records and displays a real performance breakdown:
- **`sttMs`** — Speech-to-text capture latency.
- **`routingMs`** — Actual `performance.now()` duration of Local RAG lookup and prompt assembly.
- **`ttftMs`** — Time To First Token measured from request dispatch until the first response chunk arrives.
- **`totalMs`** — Total end-to-end generation time.
- **`tokensPerSec`** — Estimated streaming throughput.

### Local Storage Vault Schema (`src/lib/storage.ts`)

All workspace data is persisted under a single namespaced key (`insync_workspace_v1`) with defensive hydration so future schema additions merge cleanly with defaults without crashing returning users:

```json
{
  "meetings": ["MeetingRecord[]"],
  "modes": ["PersonaMode[] (9 built-in + custom)"],
  "overlayActions": ["OverlayAction[]"],
  "skills": ["SlashSkill[]"],
  "files": ["ReferenceFile[]"],
  "profile": { "resumeText": "...", "jobDescriptionText": "...", "companyName": "...", "customNotes": "..." },
  "settings": { "theme": "dark", "answerLength": "smart", "autoAnswer": true, "providers": { "..." : "..." } },
  "usageStats": { "totalQuestions": 42, "totalTokensEst": 18420, "avgTtftMs": 284, "providerCalls": {} }
}
```

### Security & Desktop Hardening (`electron/main.cjs`)

When packaged in the optional Electron shell, InSync enforces:
- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- `mainWindow.setContentProtection(true)` (OS-level screen-capture exclusion flag, best-effort depending on meeting software filtering)
- Security HTTP headers in `vercel.json` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`)

---

## ⚖️ Feature Comparison Matrix

| Feature | **InSync** | Natively | Cluely | Final Round AI | LockedIn AI | Interview Coder |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Live Zero-Install Web App** | ✅ Yes | ❌ Desktop only | ❌ Desktop/iOS | ⚠️ Prep only | ⚠️ Paid web | ❌ Desktop only |
| **License / Cost** | ✅ MIT / Free | Personal-use source | ❌ $24.99–$79.99/mo | ❌ $25–$150/mo | ❌ $49.99–$69.99/mo | ❌ $299/mo |
| **Zero-Key Instant Demo** | ✅ Built-in Preview | ⚠️ 30m trial | ⚠️ Limited | ❌ No live trial | ⚠️ Limited | ❌ Paid only |
| **Bot-Free Workflow** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Local-First Storage** | ✅ Browser Vault | ✅ SQLite | ❌ Cloud DB | ❌ Cloud DB | ❌ Cloud DB | ❌ Cloud DB |
| **BYOK Multi-Provider** | ✅ 6 options | ✅ 10+ options | ❌ Vendor-locked | ❌ Vendor-locked | ❌ Vendor-locked | ❌ Vendor-locked |
| **Offline Local AI (Ollama)** | ✅ Yes | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| **Visual Answers (Mermaid)** | ✅ Live SVG | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| **Client-Side Local RAG** | ✅ Sliding-Window | ✅ sqlite-vec | ❌ No | ❌ No | ❌ No | ❌ No |
| **JD Requirement Coverage Ring** | ✅ Animated SVG | ✅ Pro | ❌ No | ⚠️ Limited | ⚠️ Limited | ❌ No |
| **Floating Overlay HUD + PiP** | ✅ Web + PiP + Electron | ✅ Native | ✅ Paid stealth | ⚠️ Visible taskbar | ⚠️ Overlay | ✅ Native |
| **Custom Modes, Buttons & `/` Skills** | ✅ All Free | ⚠️ Some Pro | ⚠️ Limited | ❌ Limited | ❌ Limited | ❌ No |
| **Dark & Light Themes** | ✅ Dual polished | ✅ Yes | ⚠️ Dark | ⚠️ Dark | ⚠️ Dark | ⚠️ Dark |

---

## ⌨️ Keyboard Shortcuts & Power-User Controls

| Shortcut | Action | Scope |
| :--- | :--- | :--- |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> | Toggle **Spotlight Command Palette** | Global |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>B</kbd> | Toggle **Floating Overlay HUD** | Global |
| <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>H</kbd> | Trigger **Screen Snapshot** capture (`getDisplayMedia`) | Global |
| <kbd>/</kbd> inside prompt | Open inline **Slash Skill Autocomplete** | Overlay HUD |
| <kbd>Esc</kbd> | Dismiss Command Palette / active dialog | Modals |
| <kbd>Enter</kbd> | Send prompt to Copilot | Studio & Overlay |

---

## 🔌 Supported AI Providers (BYOK & Local Offline)

Configure any provider in **Settings → AI Provider**. Keys stay strictly in your browser’s `localStorage` and calls go straight from your device to the provider:

| Provider | Default Model | How It Works |
| :--- | :--- | :--- |
| **Instant Preview Engine** | `insync-preview-local` | Zero-key built-in streaming simulator with context-aware system design, coding, STAR, sales, and Mermaid answers. |
| **Google Gemini** | `gemini-2.5-flash` | Direct HTTPS REST call to `generativelanguage.googleapis.com` with system instruction injection. |
| **OpenAI** | `gpt-4o-mini` | Direct HTTPS call to `api.openai.com/v1/chat/completions`. |
| **Groq** | `llama-3.3-70b-versatile` | Ultra-fast LPU inference via OpenAI-compatible endpoint. |
| **Ollama (Local)** | `llama3.2` | 100% offline inference hitting `http://localhost:11434/api/chat` (ensure `OLLAMA_ORIGINS` allows the app origin if running against the hosted URL). |
| **Custom OpenAI-Compatible** | User-defined | Connect OpenRouter, LM Studio, vLLM, or LiteLLM proxy endpoints. |

> **Tip:** If a cloud provider rejects a direct browser call due to CORS or an expired key, InSync automatically activates its transparent fallback response so your live workflow never freezes.

---

## 📁 Project Structure

```text
insync/
├── docs/
│   └── screenshots/              # Real production screenshots captured from Vercel
│       ├── 01-command-hub.png
│       ├── 02-live-studio.png
│       ├── 03-overlay-hud.png
│       ├── 04-meetings-archive.png
│       ├── 05-knowledge-rag.png
│       └── 06-light-mode.png
├── electron/
│   ├── main.cjs                  # Optional desktop wrapper with setContentProtection(true)
│   └── README.md                 # Packaging & launch instructions
├── public/
│   └── favicon.svg               # Original InSync geometric vector logo
├── src/
│   ├── components/
│   │   ├── views/
│   │   │   ├── CommandHub.tsx    # Dashboard launchpad, stats, calendar sync, recent calls
│   │   │   ├── LiveStudio.tsx    # Dual audio, STT/demo, Copilot stream, Notepad & recipes
│   │   │   ├── MeetingsArchive.tsx # Searchable history, tasks, signals, email draft, exports
│   │   │   ├── KnowledgeHub.tsx  # Local RAG search, JD Match ring, local file uploader
│   │   │   ├── ModesStudio.tsx   # 9 personas, custom modes, overlay buttons, slash skills
│   │   │   └── SettingsView.tsx  # BYOK providers, theme, stealth, shortcuts, data vault
│   │   ├── AudioVisualizer.tsx   # Real Web Audio API canvas frequency bars
│   │   ├── BrandLogo.tsx         # Reusable SVG logo mark
│   │   ├── CommandPalette.tsx    # Native <dialog> Spotlight search (Ctrl/Cmd + K)
│   │   ├── MermaidBlock.tsx      # Lazy-loaded Mermaid v11 live SVG renderer
│   │   ├── OverlayHUD.tsx        # Draggable glass overlay + Document PiP pop-out
│   │   └── RichContent.tsx       # Safe streaming Markdown, code fences & Mermaid embedder
│   ├── data/
│   │   └── seed.ts               # 9 default modes, actions, skills, meetings, scenarios
│   ├── lib/
│   │   ├── ai.ts                 # Multi-provider router, Auto Answer decider, streaming sim
│   │   ├── export.ts             # MD/JSON/TXT exporters & Follow-Up email composer
│   │   ├── rag.ts                # Sliding-window chunking, cosine search, JD coverage
│   │   └── storage.ts            # LocalStorage vault with safe schema hydration
│   ├── types/
│   │   └── index.ts              # Strict TypeScript domain interfaces
│   ├── App.tsx                   # App shell, hash routing, hotkeys, toast & state hub
│   ├── index.css                 # Obsidian Dark & Porcelain Light design system tokens
│   └── main.tsx                  # React 19 root mount
├── index.html                    # Fonts, SEO meta, theme color
├── package.json                  # Dependencies & build scripts
├── tsconfig.json                 # Strict TypeScript config
├── vercel.json                   # SPA fallback rewrites & security headers
├── vite.config.ts                # Vite 6 + Tailwind v4 + manual chunk splitting
└── LICENSE                       # MIT License (Sole Author: Gunjannnn30)
```

---

## 🚀 Getting Started (Local Development & Deployment)

### Prerequisites

- **Node.js** `20+` (tested on `v24.21.0`)
- **npm** `10+` (tested on `11.19.0`)

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/Gunjannnn30/insync-ai-copilot.git
cd insync-ai-copilot

# 2. Install dependencies
npm install

# 3. Start Vite dev server
npm run dev
```

Open `http://localhost:5173`.

### Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run preview
```

### Deploy to Vercel

```bash
npx vercel --prod
```

`vercel.json` is already configured with SPA rewrites and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

---

## 🖥️ Optional Native Desktop Wrapper (Electron)

Want an OS-level floating window with screen-capture exclusion flags?

```bash
npm run build
npm install --save-dev electron
npx electron electron/main.cjs
```

- **Global hide/show hotkey:** `Ctrl/Cmd + Shift + I`
- **Screen-share flag:** `mainWindow.setContentProtection(true)`
- See [`electron/README.md`](electron/README.md) for security and platform notes.

---

## 📖 Terms & Definitions Glossary

Short, plain-English explanations of every technical term used in InSync:

| Term | Definition |
| :--- | :--- |
| **Auto Answer** | Hands-free mode that listens to incoming questions, filters out small talk, and streams an answer automatically without pressing a button. |
| **Auto Answer Decider** | The gatekeeping logic (`isQuestionForUser`) that decides whether a spoken sentence is actually a question aimed at you or just filler/acknowledgement. |
| **Bot-Free Recording** | Capturing audio directly from the user’s own microphone/device instead of inviting a third-party “Notetaker Bot” participant into Zoom, Meet, or Teams. |
| **BYOK (Bring Your Own Key)** | Using your own API key from Gemini, OpenAI, Groq, etc., so you pay only raw provider token costs with no middleman markup or subscription lock-in. |
| **Context Window** | The maximum amount of recent transcript, resume text, and retrieved notes sent to the LLM in a single prompt. |
| **Cosine Similarity** | A mathematical measure (`0` to `1`) of how similar two tokenized text vectors are by computing the angle between them rather than exact string equality. |
| **Document PiP (Picture-in-Picture)** | A Chromium Web API (`documentPictureInPicture`) that opens a lightweight always-on-top floating window that stays visible even when switching browser tabs. |
| **Dual-Channel Audio** | Separating incoming meeting audio (**System Audio** — what others say) from your **Microphone** (what you say) so speakers stay cleanly separated. |
| **Fallback Routing** | Automatically switching to an alternate engine (e.g., Instant Preview) when the primary AI provider times out, fails CORS, or returns an HTTP error. |
| **Glassmorphism / Liquid Glass** | A layered UI style combining translucent backgrounds, `backdrop-filter: blur(...)`, crisp hairline borders, and subtle specular highlights. |
| **JD (Job Description) Match** | Also called **Role Insight**—extracting requirements from a job posting and scoring how strongly each one is supported by your resume. |
| **Latency Trace** | Per-response timing telemetry splitting total wait time into `STT`, `RAG routing`, `TTFT`, and `tokens/sec`. |
| **Local-First Architecture** | Designing software so user data lives and runs primarily on the user’s own device (`localStorage`, local RAM) rather than a central vendor cloud. |
| **Local RAG** | *Retrieval-Augmented Generation* performed entirely in-browser/on-device: relevant chunks from past meetings, files, and resumes are pulled locally and injected into the AI prompt. |
| **Mermaid** | A declarative text-to-diagram language that renders flowcharts, sequence diagrams, ER diagrams, and timelines directly as crisp SVG graphics inside the browser. |
| **Ollama** | An open-source local runner for open-weights LLMs (Llama, Mistral, Gemma, etc.) so inference runs 100% offline with zero API fees. |
| **Overlay HUD** | *Heads-Up Display* — a compact, draggable floating panel hovering above your workspace for glanceable live answers and quick actions. |
| **Persona Mode** | A preset profile bundling a tailored system prompt, note summary template, email tone, and optional strict-RAG constraint (e.g., `System Design`, `Sales`, `Behavioral`). |
| **Process Disguise** | An optional desktop-mode label concept (e.g., `Terminal`, `Activity Monitor`, `System Settings`) indicating how a native shell identifies itself in OS chrome. |
| **Rolling Context** | Keeping the most recent N transcript turns (last 10 turns in InSync) continuously updated as the conversation moves forward. |
| **Screen Snap** | Capturing a single frame of a shared screen or tab locally via `getDisplayMedia` to attach visual problem statements or slides to a prompt. |
| **Slash Skill** | A reusable mini-prompt invoked inline by typing `/command` (like `/humanize`, `/bigo`, `/star`, `/diagram`, or `/tldr`). |
| **Sliding-Window Chunking** | Splitting long text into overlapping segments (48 words with 12-word overlap) so context is never lost across chunk boundaries. |
| **SSE / Token Streaming** | Displaying generated words incrementally as they arrive instead of waiting silently for the entire paragraph to finish. |
| **STAR Method** | Behavioral interview framework: **S**ituation, **T**ask, **A**ction, **R**esult—used by the `/star` skill and Behavioral mode. |
| **STT (Speech-to-Text)** | Converting spoken audio waveforms into written text transcripts in real time (e.g., Web Speech API). |
| **Token Bucket** | A standard rate-limiting algorithm allowing short request bursts while refilling capacity at a steady rate to avoid API `429` errors. |
| **TTFT (Time To First Token)** | The elapsed milliseconds between sending a question and seeing the very first word appear on screen—the most important metric for live-call responsiveness. |
| **VAD (Voice Activity Detection)** | Detecting when someone is actually speaking versus silence, keyboard clicks, or fan noise. |
| **Visual Answer** | An AI response that includes a live-rendered diagram or flowchart instead of only walls of text. |
| **Zero-Retention** | A privacy posture where no backend server stores your audio, screenshots, transcripts, or API keys. |

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><b>1. Is InSync free? Do I need an account or credit card?</b></summary>
<br/>
Yes. InSync is 100% free and MIT-licensed. There is no account system, no sign-up wall, no subscription, and no credit card needed. Open the live URL and start using it instantly with the built-in Preview Engine, or bring your own API keys / local Ollama instance.
</details>

<details>
<summary><b>2. Is this repository a fork or copy of Natively or Cluely?</b></summary>
<br/>
No. InSync was designed and coded completely from scratch as a fresh, independent repository under sole author <code>Gunjannnn30</code>. It shares no source files, assets, commit history, or fork lineage with Natively or Cluely.
</details>

<details>
<summary><b>3. Where are my meetings, notes, resume, and API keys stored?</b></summary>
<br/>
Everything is stored locally inside your browser’s <code>localStorage</code> under the key <code>insync_workspace_v1</code>. InSync has <b>zero backend server</b> and <b>zero database</b>. When you configure a BYOK provider (e.g., Gemini, OpenAI, Groq), requests travel directly from your browser to that provider.
</details>

<details>
<summary><b>4. How do I test real-time transcription if I don’t want to speak into a mic?</b></summary>
<br/>
Go to <b>Live Studio</b> and click <b>Run Demo</b>. InSync plays a realistic multi-turn conversation tailored to your active mode (System Design, Technical Interview, Behavioral, or Sales), triggers <b>Auto Answer</b> on genuine questions, animates the dual-channel waveforms, and streams live responses including Mermaid diagrams.
</details>

<details>
<summary><b>5. Does browser microphone STT work in every browser?</b></summary>
<br/>
Live <b>Mic STT</b> uses the Web Speech API (<code>SpeechRecognition</code> / <code>webkitSpeechRecognition</code>), which works best in <b>Google Chrome</b>, <b>Microsoft Edge</b>, and Chromium browsers. In browsers without Web Speech support (e.g., some Firefox configs), InSync notifies you gracefully and the Live Demo Simulator remains fully functional.
</details>

<details>
<summary><b>6. Can I run InSync 100% offline with Ollama?</b></summary>
<br/>
Yes! Install <a href="https://ollama.com">Ollama</a>, run <code>ollama run llama3.2</code>, and select <b>Ollama (Local)</b> inside <b>Settings → AI Provider</b>. If calling <code>localhost:11434</code> from the hosted HTTPS site, configure <code>OLLAMA_ORIGINS="https://insync-ai-copilot.vercel.app"</code> (or run InSync locally at <code>http://localhost:5173</code>).
</details>

<details>
<summary><b>7. Why does a direct browser call to some API providers fail with a CORS error?</b></summary>
<br/>
Some LLM APIs block browser-origin requests (CORS) unless routed through a local proxy or Electron main process. If a request fails for CORS, rate limiting, or an invalid key, InSync catches the error and transparently displays an instant fallback response with a clear notice so your session never hangs.
</details>

<details>
<summary><b>8. How does the Floating Overlay HUD work across tabs or apps?</b></summary>
<br/>
Inside the browser, press <kbd>Ctrl/Cmd + B</kbd> to toggle the draggable translucent Overlay HUD. On Chromium browsers, click the <b>Pop-out icon</b> in the HUD header to launch a <b>Document Picture-in-Picture</b> window that floats above other tabs. For OS-level always-on-top windows across Zoom/Teams/VS Code, run the included optional Electron wrapper (<code>electron/main.cjs</code>).
</details>

<details>
<summary><b>9. Is Stealth Mode truly undetectable?</b></summary>
<br/>
Be realistic and honest: <b>no software can guarantee 100% undetectability</b>. In the web app, Stealth Mode applies a subtle private status badge/ring. In the optional Electron desktop wrapper, <code>setContentProtection(true)</code> asks the OS compositor to omit the window from standard screen shares (Zoom with window filtering, Google Meet, Teams). Dedicated OS-level proctoring software (e.g., Pearson VUE, ProctorU, Respondus Lockdown Browser) and external cameras are entirely different categories and are <b>not</b> bypassed.
</details>

<details>
<summary><b>10. How do Visual Answers draw diagrams live?</b></summary>
<br/>
When an AI response includes a fenced <code>```mermaid</code> code block (or when you click the <b>Visual Answer</b> quick button / type <code>/diagram</code>), <code>MermaidBlock.tsx</code> lazily loads Mermaid v11, matches your active Dark or Light theme, and renders a crisp inline SVG with a toggle to inspect/copy the raw Mermaid source.
</details>

<details>
<summary><b>11. How does Local RAG work without a vector database or backend?</b></summary>
<br/>
<code>src/lib/rag.ts</code> splits all meetings, uploaded reference files, and your resume into overlapping 48-word sliding windows, tokenizes and filters stop-words, and ranks chunks with cosine similarity plus prefix-matching. Everything runs synchronously in memory in just a few milliseconds—zero embeddings API cost and zero external storage.
</details>

<details>
<summary><b>12. How do I customize persona modes, overlay buttons, and slash skills?</b></summary>
<br/>
Open <b>Modes & Actions</b> from the sidebar. You can switch between 9 built-in personas, create custom persona modes with custom system prompts, toggle or create plain-English overlay action buttons, and install custom <code>/command</code> slash skills immediately usable inside Live Studio and the Overlay HUD.
</details>

<details>
<summary><b>13. What file formats can I upload into Knowledge & RAG?</b></summary>
<br/>
The browser uploader natively reads <code>.md</code>, <code>.txt</code>, <code>.csv</code>, and <code>.json</code> files directly into your local vault and immediately makes them searchable in Local RAG and available to the live prompt context.
</details>

<details>
<summary><b>14. Can I back up or erase all my data?</b></summary>
<br/>
Yes. Go to <b>Settings → Local-First Data Vault</b> to download a complete <code>insync-backup.json</code> archive of your workspace, or click <b>Reset Workspace</b> to wipe local storage cleanly back to factory defaults.
</details>

<details>
<summary><b>15. Does InSync work on mobile devices?</b></summary>
<br/>
Yes. On narrow screens, the sidebar automatically transitions into a responsive bottom navigation bar and sticky compact header while preserving full access to Hub, Live Studio, Meetings, RAG, Modes, and Settings.
</details>

<details>
<summary><b>16. What are the deep-link URL parameters supported by InSync?</b></summary>
<br/>
You can link directly to any view via hash: <code>#hub</code>, <code>#studio</code>, <code>#meetings</code>, <code>#knowledge</code>, <code>#modes</code>, or <code>#settings</code>. Optional query flags: <code>?overlay=1</code> opens the Floating Overlay HUD on load, <code>?sample=1</code> preloads an active System Design session with a live Mermaid diagram, and <code>?theme=light</code> loads Porcelain Light Mode.
</details>

<details>
<summary><b>17. What happens if I lose internet during a meeting?</b></summary>
<br/>
Your archived meetings, local RAG search, notepad, modes, exports, and saved Visual Answers continue working 100% offline. If paired with local Ollama (or the built-in Preview Engine), AI answers continue streaming seamlessly offline.
</details>

<details>
<summary><b>18. Can I use InSync commercially or fork/extend it?</b></summary>
<br/>
Yes! InSync is released under the permissive <b>MIT License</b>. You are free to study, modify, deploy, and extend it with attribution to the copyright holder.
</details>

---

## 🤝 Responsible Use & Transparency

InSync is built for **learning, interview preparation, accessibility, engineering clarity, and distraction-free meeting notes**. Users are responsible for complying with applicable workplace policies, academic integrity standards, recording consent laws, and local regulations.

---

## 🗺️ Roadmap

```mermaid
timeline
    title InSync Product Roadmap
    section v1.0 (Shipped)
        Core UI : Obsidian Dark & Porcelain Light Liquid-Glass design system
        Live Studio : Dual-channel waveforms, Web Speech STT & 4 demo scenarios
        Copilot HUD : Draggable overlay, opacity slider & Document PiP pop-out
        Intelligence : Auto Answer decider, Visual Answers (Mermaid) & Local RAG
        Career Tools : Role Insight JD coverage ring & follow-up email composer
    section v1.1 (Next)
        Speech : On-device Whisper WebGPU / Transformers.js STT option
        Context : Client-side PDF text extraction via pdf.js
        Sync : Encrypted peer-to-peer WebRTC phone companion mirror
    section v1.2 (Future)
        Desktop : Packaged macOS/Windows installers via Electron Builder
        Integrations : Direct Notion, Linear & Slack webhook export
        Search : Hybrid BM25 + local WebAssembly embeddings
```

---

## 📜 License & Sole Authorship

- **License:** [MIT License](LICENSE)
- **Sole Author & Maintainer:** [**Gunjannnn30**](https://github.com/Gunjannnn30)
- **Live Deployment:** [`https://insync-ai-copilot.vercel.app`](https://insync-ai-copilot.vercel.app)
- **Repository:** [`https://github.com/Gunjannnn30/insync-ai-copilot`](https://github.com/Gunjannnn30/insync-ai-copilot)

<div align="center">
  <sub>Crafted from scratch with precision by <b>Gunjannnn30</b> · Local-First · Bot-Free · Open Source</sub>
</div>
