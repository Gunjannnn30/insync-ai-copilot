import { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  FilePlus2,
  FileText,
  Search,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import type { MeetingRecord, ProfileIntel, ReferenceFile } from '../../types';
import { analyzeRequirementCoverage, searchLocalRAG } from '../../lib/rag';

interface KnowledgeHubProps {
  meetings: MeetingRecord[];
  files: ReferenceFile[];
  profile: ProfileIntel;
  onUpdateProfile: (profile: ProfileIntel) => void;
  onAddFile: (file: ReferenceFile) => void;
  onDeleteFile: (id: string) => void;
  onOpenMeeting: (meetingId: string) => void;
}

export function KnowledgeHub({
  meetings,
  files,
  profile,
  onUpdateProfile,
  onAddFile,
  onDeleteFile,
  onOpenMeeting,
}: KnowledgeHubProps) {
  const [tab, setTab] = useState<'rag' | 'profile' | 'files'>('rag');
  const [query, setQuery] = useState('rate limiting redis jitter');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const ragHits = useMemo(
    () => searchLocalRAG(query, meetings, files, profile, 8),
    [query, meetings, files, profile]
  );

  const coverage = useMemo(
    () => analyzeRequirementCoverage(profile.resumeText, profile.jobDescriptionText),
    [profile.resumeText, profile.jobDescriptionText]
  );

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ext = file.name.split('.').pop()?.toLowerCase();
    onAddFile({
      id: `file-${Date.now()}`,
      name: file.name,
      type: ext === 'md' ? 'md' : ext === 'pdf' ? 'pdf' : 'txt',
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      uploadedAt: new Date().toISOString(),
      content: text.slice(0, 20000),
    });
    e.target.value = '';
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (coverage.score / 100) * circumference;

  return (
    <div className="space-y-5 animate-float-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold m-0">Knowledge & Local Search</h1>
          <p className="text-xs sm:text-sm mt-1 m-0" style={{ color: 'var(--text-secondary)' }}>
            Keyword-based local search (48-word sliding windows, TF-cosine similarity) across browser-stored meetings, uploaded files, and resume. Semantic embeddings are planned.
          </p>
        </div>
        <div role="tablist" aria-label="Knowledge tabs" className="flex items-center gap-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {[
            { id: 'rag', label: 'Keyword Search' },
            { id: 'profile', label: 'Profile & JD Match' },
            { id: 'files', label: `Files (${files.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id as 'rag' | 'profile' | 'files')}
              className="insync-tab px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{ color: tab === t.id ? 'var(--text-primary)' : 'var(--text-muted)' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'rag' && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex items-center gap-2.5 flex-1 px-3.5 py-2.5 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
              <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cyan)' }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask across all meetings & files (e.g., Kafka idempotency, retry storms, Redis)…"
                className="flex-1 bg-transparent text-sm focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['idempotency', 'LRU cache', 'bot-free security', 'circuit breaker'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(chip)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer hover:bg-white/10"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ragHits.length === 0 ? (
              <div className="md:col-span-2 glass-card rounded-2xl p-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                No matching chunks found for “{query}”. Try keywords from your meetings or reference files.
              </div>
            ) : (
              ragHits.map((hit) => (
                <div
                  key={hit.id}
                  className="glass-card glass-card-hover rounded-2xl p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <BookOpen className="w-4 h-4 shrink-0" style={{ color: hit.sourceType === 'file' ? 'var(--accent-violet)' : hit.sourceType === 'resume' ? 'var(--accent-emerald)' : 'var(--accent-cyan)' }} />
                      <span className="text-xs font-semibold truncate">{hit.sourceTitle}</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full shrink-0" style={{ background: 'var(--bg-active)', color: 'var(--accent-indigo)' }}>
                      {Math.round(hit.score * 100)}% match
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
                    “{hit.snippet}”
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] uppercase tracking-wider font-medium" style={{ color: 'var(--text-muted)' }}>
                      {hit.sourceType}
                    </span>
                    {hit.sourceType === 'meeting' && (
                      <button
                        type="button"
                        onClick={() => onOpenMeeting(hit.sourceId)}
                        className="text-[11px] font-medium hover:underline cursor-pointer"
                        style={{ color: 'var(--accent-cyan)' }}
                      >
                        Open meeting →
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 space-y-4">
            <div className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-emerald)' }}>
                  Your Resume / Background
                </label>
                <input
                  type="text"
                  value={profile.companyName}
                  onChange={(e) => onUpdateProfile({ ...profile, companyName: e.target.value })}
                  placeholder="Target Company"
                  aria-label="Target Company"
                  className="text-xs px-2.5 py-1 rounded-lg border focus:outline-none w-36"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
              </div>
              <textarea
                rows={7}
                value={profile.resumeText}
                onChange={(e) => onUpdateProfile({ ...profile, resumeText: e.target.value })}
                className="w-full rounded-xl p-3 text-xs leading-relaxed border resize-y focus:outline-none custom-scroll"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider block" style={{ color: 'var(--accent-cyan)' }}>
                Target Job Description (JD)
              </label>
              <textarea
                rows={6}
                value={profile.jobDescriptionText}
                onChange={(e) => onUpdateProfile({ ...profile, jobDescriptionText: e.target.value })}
                className="w-full rounded-xl p-3 text-xs leading-relaxed border resize-y focus:outline-none custom-scroll"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="glass-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-amber)' }}>
                  Custom Context & Crib Notes
                </label>
                <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                  {profile.customNotes.length}/8000
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={8000}
                value={profile.customNotes}
                onChange={(e) => onUpdateProfile({ ...profile, customNotes: e.target.value })}
                placeholder="Style instructions, key stats, or reminders injected automatically into live prompts…"
                className="w-full rounded-xl p-3 text-xs leading-relaxed border resize-none focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          {/* Role Insight Coverage Panel */}
          <aside className="xl:col-span-5 glass-card rounded-2xl p-5 space-y-4 h-fit">
            <div className="flex items-center gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="relative w-24 h-24 shrink-0">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r={radius} stroke="var(--border-strong)" strokeWidth="8" fill="none" />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    stroke="url(#insync-cov)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22,1,0.36,1)' }}
                  />
                  <defs>
                    <linearGradient id="insync-cov" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#34D399" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold font-mono">{coverage.score}%</span>
                  <span className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Match</span>
                </div>
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold m-0 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-indigo)' }} />
                  Role Insight Coverage
                </h2>
                <p className="text-xs m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Automatic requirement-by-requirement alignment for <strong>{profile.companyName || 'target role'}</strong>.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto custom-scroll pr-1">
              {coverage.items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl p-3 border space-y-1"
                  style={{
                    background: item.matched ? 'rgba(52,211,153,0.06)' : 'rgba(251,113,133,0.06)',
                    borderColor: item.matched ? 'rgba(52,211,153,0.22)' : 'rgba(251,113,133,0.22)',
                  }}
                >
                  <div className="flex items-start gap-2 text-xs font-medium">
                    {item.matched ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" />
                    )}
                    <span>{item.requirement}</span>
                  </div>
                  <p className="text-[11px] m-0 pl-5" style={{ color: 'var(--text-muted)' }}>
                    {item.evidence}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {tab === 'files' && (
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-6 border-dashed flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: 'var(--border-strong)' }}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: 'var(--bg-active)', color: 'var(--accent-violet)' }}>
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold">Add Reference Documents</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Upload `.md`, `.txt`, `.json`, or `.csv` files. Parsed locally in-browser and indexed for keyword search.
                </div>
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept=".txt,.md,.csv,.json" className="hidden" onChange={handleUpload} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="brand-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0"
            >
              <FilePlus2 className="w-4 h-4" />
              Upload File
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {files.map((file) => (
              <div key={file.id} className="glass-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-cyan)' }} />
                    <span className="text-sm font-semibold truncate">{file.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteFile(file.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    aria-label={`Remove ${file.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                  {file.sizeKb} KB · {file.type.toUpperCase()} · Indexed locally
                </div>
                <p className="text-xs m-0 line-clamp-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {file.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
