/**
 * Single-pass best-effort sanitizer for LLM-generated Mermaid blocks:
 * - Strips accidental outer markdown fences
 * - Normalizes smart quotes / HTML <br> tags
 * - Expands `A & B --> C` shorthand into separate edges
 * - Wraps unquoted `[...]` and `(...)` labels containing special chars in quotes
 */
export function sanitizeMermaidChart(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^```(?:mermaid)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/<br\s*\/?>/gi, ' - ')
    .replace(/\u00B7/g, '-');

  const expandedLines: string[] = [];
  for (const rawLine of cleaned.split(/\r?\n/)) {
    const fanMatch = rawLine.match(/^(\s*)([A-Za-z0-9_]+)\s*&\s*([A-Za-z0-9_]+)\s*(-->|---|-.->|==>)\s*(.+)$/);
    if (fanMatch) {
      const [, indent, a, b, arrow, rhs] = fanMatch;
      expandedLines.push(`${indent}${a} ${arrow} ${rhs}`);
      expandedLines.push(`${indent}${b} ${arrow} ${rhs}`);
    } else {
      expandedLines.push(rawLine);
    }
  }

  const outLines: string[] = [];
  for (let line of expandedLines) {
    line = line.replace(/\[([^\]"]+)\]/g, (_m, label: string) => {
      if (/[():/,#;&]/.test(label)) {
        const safe = label.replace(/"/g, "'").trim();
        return `["${safe}"]`;
      }
      return `[${label}]`;
    });
    line = line.replace(/([A-Za-z0-9_]+)\(([^()")]+[/:#;&][^()")]+)\)/g, (_m, id: string, label: string) => {
      const safe = label.replace(/"/g, "'").trim();
      return `${id}("${safe}")`;
    });
    outLines.push(line);
  }
  return outLines.join('\n').trim();
}
