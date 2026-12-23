import type { MeetingRecord, ProfileIntel, RAGHit, ReferenceFile, RequirementCoverage } from '../types';

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'to', 'of', 'in', 'for', 'with', 'that',
  'this', 'it', 'from', 'or', 'by', 'as', 'be', 'are', 'was', 'were', 'been', 'will', 'would',
  'could', 'should', 'have', 'has', 'had', 'do', 'does', 'did', 'you', 'your', 'we', 'our', 'i',
  'my', 'me', 'about', 'what', 'how', 'when', 'where', 'why', 'who', 'can', 'not', 'but', 'if',
  'then', 'than', 'into', 'out', 'also', 'just', 'more', 'very', 'some', 'such', 'there', 'they',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function chunkText(text: string, chunkWords = 48, overlap = 12): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= chunkWords) return words.length ? [words.join(' ')] : [];
  const chunks: string[] = [];
  const step = Math.max(1, chunkWords - overlap);
  for (let i = 0; i < words.length; i += step) {
    chunks.push(words.slice(i, i + chunkWords).join(' '));
    if (i + chunkWords >= words.length) break;
  }
  return chunks;
}

function cosineScore(queryTokens: string[], docTokens: string[]): number {
  if (!queryTokens.length || !docTokens.length) return 0;
  const qFreq = new Map<string, number>();
  const dFreq = new Map<string, number>();
  for (const t of queryTokens) qFreq.set(t, (qFreq.get(t) ?? 0) + 1);
  for (const t of docTokens) dFreq.set(t, (dFreq.get(t) ?? 0) + 1);

  let dot = 0;
  for (const [term, qCount] of qFreq.entries()) {
    const dCount = dFreq.get(term);
    if (dCount) {
      dot += qCount * dCount;
    } else {
      // Prefix boost for partial semantic matching (e.g., "limit" -> "limiter")
      for (const [dt, dc] of dFreq.entries()) {
        if (dt.startsWith(term) || term.startsWith(dt)) {
          dot += qCount * dc * 0.45;
          break;
        }
      }
    }
  }
  const qMag = Math.sqrt([...qFreq.values()].reduce((s, v) => s + v * v, 0));
  const dMag = Math.sqrt([...dFreq.values()].reduce((s, v) => s + v * v, 0));
  return qMag && dMag ? dot / (qMag * dMag) : 0;
}

/**
 * Client-side Local RAG engine using sliding-window chunking (with overlap)
 * and cosine similarity scoring across meetings, reference files, and profile resume.
 */
export function searchLocalRAG(
  query: string,
  meetings: MeetingRecord[],
  files: ReferenceFile[],
  profile: ProfileIntel,
  limit = 6
): RAGHit[] {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return [];

  const hits: RAGHit[] = [];

  for (const mtg of meetings) {
    const combined = [
      mtg.title,
      mtg.summary,
      mtg.notes,
      ...mtg.decisions,
      ...mtg.transcript.map((t) => `${t.speaker}: ${t.text}`),
    ].join('\n');
    const chunks = chunkText(combined, 48, 12);
    chunks.forEach((chunk, idx) => {
      const score = cosineScore(qTokens, tokenize(chunk));
      if (score > 0.09) {
        hits.push({
          id: `mtg-${mtg.id}-${idx}`,
          sourceTitle: mtg.title,
          sourceType: 'meeting',
          sourceId: mtg.id,
          snippet: chunk,
          score,
          date: mtg.date,
        });
      }
    });
  }

  for (const file of files) {
    const chunks = chunkText(file.content, 48, 12);
    chunks.forEach((chunk, idx) => {
      const score = cosineScore(qTokens, tokenize(chunk));
      if (score > 0.09) {
        hits.push({
          id: `file-${file.id}-${idx}`,
          sourceTitle: file.name,
          sourceType: 'file',
          sourceId: file.id,
          snippet: chunk,
          score: score * 1.08, // Slight boost for explicit reference docs
          date: file.uploadedAt,
        });
      }
    });
  }

  if (profile.resumeText.trim()) {
    const chunks = chunkText(profile.resumeText, 40, 10);
    chunks.forEach((chunk, idx) => {
      const score = cosineScore(qTokens, tokenize(chunk));
      if (score > 0.09) {
        hits.push({
          id: `resume-${idx}`,
          sourceTitle: 'Candidate Resume',
          sourceType: 'resume',
          sourceId: 'resume',
          snippet: chunk,
          score: score * 1.05,
        });
      }
    });
  }

  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Role Insight engine: extracts JD requirements and matches each against
 * the candidate's resume text with concrete evidence snippets.
 */
export function analyzeRequirementCoverage(
  resumeText: string,
  jdText: string
): { score: number; items: RequirementCoverage[] } {
  const lines = jdText
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s\-*•]+/, '').trim())
    .filter((l) => l.length > 14 && !l.endsWith(':'));

  if (!lines.length) return { score: 0, items: [] };

  const resumeSentences = resumeText
    .split(/[\n.]+/)
    .map((s) => s.replace(/^[\s\-*•]+/, '').trim())
    .filter(Boolean);

  const items: RequirementCoverage[] = lines.map((req) => {
    const reqTokens = tokenize(req);
    let bestScore = 0;
    let bestEvidence = '';

    for (const sentence of resumeSentences) {
      const sTokens = tokenize(sentence);
      const overlap = reqTokens.filter((t) => sTokens.includes(t) || sTokens.some((st) => st.length > 3 && (st.includes(t) || t.includes(st))));
      const ratio = reqTokens.length ? overlap.length / Math.min(reqTokens.length, 4) : 0;
      if (ratio > bestScore) {
        bestScore = ratio;
        bestEvidence = sentence;
      }
    }

    const matched = bestScore >= 0.45;
    return {
      requirement: req,
      matched,
      evidence: matched ? bestEvidence : 'No direct keyword match detected — consider adding a concrete project bullet.',
    };
  });

  const matchedCount = items.filter((i) => i.matched).length;
  const score = Math.round((matchedCount / items.length) * 100);
  return { score, items };
}
