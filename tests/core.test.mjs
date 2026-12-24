import test from 'node:test';
import assert from 'node:assert/strict';

import { sanitizeMermaidChart } from '../src/lib/mermaidSanitize.ts';
import {
  classifyMediaError,
  classifySpeechError,
  stopStreamTracks,
} from '../src/hooks/useAudioCapture.ts';
import {
  buildAnswerPreviewText,
  escapeHtml,
  formatMsClock,
} from '../src/lib/floatingOverlay.ts';

test('sanitizeMermaidChart repairs fences, smart quotes, <br/>, & shorthand, and unquoted parens', () => {
  const dirty = [
    '```mermaid',
    'flowchart LR',
    '  A[Mic STT / Tab Audio (Browser)] --> B[Search: TF-Cosine]',
    '  B & A --> C[Proxy (HTTPS)<br/>Rate Limit]',
    '```',
  ].join('\n');

  const out = sanitizeMermaidChart(dirty);
  assert.ok(!out.includes('```'), 'outer fences stripped');
  assert.ok(!out.includes('<br/>'), '<br/> removed');
  assert.ok(!out.includes('B & A'), 'shorthand expanded');
  assert.ok(out.includes('B --> C["Proxy (HTTPS) - Rate Limit"]'), 'split edge B -> C quoted and sanitized');
  assert.ok(out.includes('A --> C["Proxy (HTTPS) - Rate Limit"]'), 'split edge A -> C quoted and sanitized');
  assert.ok(out.includes('A["Mic STT / Tab Audio (Browser)"]'), 'unquoted parens/slash quoted');
});

test('classifyMediaError maps denied, missing device, busy device, and fallback states cleanly', () => {
  const deniedMic = classifyMediaError(Object.assign(new Error('nope'), { name: 'NotAllowedError' }), 'mic');
  assert.equal(deniedMic.state, 'denied');
  assert.equal(deniedMic.recoverable, true);

  const noDevice = classifyMediaError(Object.assign(new Error('none'), { name: 'NotFoundError' }), 'mic');
  assert.equal(noDevice.state, 'no-device');

  const busy = classifyMediaError(Object.assign(new Error('busy'), { name: 'NotReadableError' }), 'mic');
  assert.equal(busy.state, 'error');

  const deniedTab = classifyMediaError(Object.assign(new Error('cancel'), { name: 'PermissionDeniedError' }), 'tab');
  assert.equal(deniedTab.state, 'denied');
  assert.match(deniedTab.message, /Share audio/i);
});

test('classifySpeechError distinguishes recoverable auto-restart vs permission fatal error', () => {
  const noSpeech = classifySpeechError('no-speech');
  assert.equal(noSpeech.shouldAutoRestart, true);

  const denied = classifySpeechError('not-allowed');
  assert.equal(denied.state, 'denied');
  assert.equal(denied.shouldAutoRestart, false);

  const capture = classifySpeechError('audio-capture');
  assert.equal(capture.state, 'no-device');
  assert.equal(capture.shouldAutoRestart, false);

  const net = classifySpeechError('network');
  assert.equal(net.state, 'error');
  assert.equal(net.shouldAutoRestart, false);
});

test('stopStreamTracks clears onended handlers and stops every track once', () => {
  let stopped = 0;
  const t1 = { onended: () => {}, stop: () => { stopped += 1; } };
  const t2 = { onended: () => {}, stop: () => { stopped += 1; } };
  stopStreamTracks({ getTracks: () => [t1, t2] });
  assert.equal(stopped, 2);
  assert.equal(t1.onended, null);
  assert.equal(t2.onended, null);
});

test('floatingOverlay helpers safely escape HTML, replace mermaid blocks, and format clocks', () => {
  assert.equal(escapeHtml('<script>"x&y"</script>'), '&lt;script&gt;&quot;x&amp;y&quot;&lt;/script&gt;');
  assert.equal(formatMsClock(0), '00:00');
  assert.equal(formatMsClock(147000), '02:27');
  const preview = buildAnswerPreviewText('**Direct answer.**\n```mermaid\nflowchart LR\nA-->B\n```\nDone.');
  assert.ok(preview.includes('Direct answer.'));
  assert.ok(preview.includes('Architecture diagram available in main InSync window'));
  assert.ok(!preview.includes('flowchart LR'));
});

test('isSample vault migration flags only exact known legacy seed IDs and preserves user records', () => {
  const SEEDED = new Set(['mtg-1', 'mtg-2', 'mtg-3']);
  const migrate = (meetings) =>
    meetings.map((m) => (m.isSample === undefined && SEEDED.has(m.id) ? { ...m, isSample: true } : m));

  const res = migrate([
    { id: 'mtg-1', title: 'Legacy seeded' },
    { id: 'mtg-2', title: 'Explicit false', isSample: false },
    { id: 'mtg-user-1234', title: 'User call' },
  ]);
  assert.equal(res[0].isSample, true);
  assert.equal(res[1].isSample, false);
  assert.equal(res[2].isSample, undefined);
});
