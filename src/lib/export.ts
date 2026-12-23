import type { MeetingRecord, PersonaMode } from '../types';

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export function formatClock(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function meetingToMarkdown(meeting: MeetingRecord, mode?: PersonaMode): string {
  const yourTasks = meeting.actionItems.filter((a) => a.owner === 'you');
  const theirTasks = meeting.actionItems.filter((a) => a.owner === 'them');

  return [
    `# ${meeting.title}`,
    ``,
    `- **Date:** ${new Date(meeting.date).toLocaleString()}`,
    `- **Duration:** ${formatDuration(meeting.durationSec)}`,
    `- **Mode:** ${mode?.name ?? meeting.modeId}`,
    `- **Participants:** ${meeting.participants.join(', ')}`,
    meeting.tags.length ? `- **Tags:** ${meeting.tags.join(', ')}` : '',
    ``,
    `## Executive Summary`,
    meeting.summary || '_No summary yet._',
    ``,
    `## Key Decisions`,
    ...(meeting.decisions.length ? meeting.decisions.map((d) => `- ${d}`) : ['_None recorded._']),
    ``,
    `## Action Items — Yours`,
    ...(yourTasks.length ? yourTasks.map((t) => `- [${t.done ? 'x' : ' '}] ${t.text}`) : ['_None._']),
    ``,
    `## Action Items — Theirs`,
    ...(theirTasks.length ? theirTasks.map((t) => `- [${t.done ? 'x' : ' '}] ${t.text}`) : ['_None._']),
    ``,
    meeting.notes ? `## Personal Notes\n${meeting.notes}\n` : '',
    `## Transcript`,
    ...(meeting.transcript.length
      ? meeting.transcript.map((t) => `**[${formatClock(t.timestamp)}] ${t.speaker} (${t.channel === 'mic' ? 'Mic' : 'System'}):** ${t.text}`)
      : ['_No transcript captured._']),
    ``,
    `---`,
    `_Exported locally from InSync AI Meeting Copilot_`,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

export function meetingToText(meeting: MeetingRecord): string {
  return [
    meeting.title.toUpperCase(),
    `Date: ${new Date(meeting.date).toLocaleString()} | Duration: ${formatDuration(meeting.durationSec)}`,
    `Participants: ${meeting.participants.join(', ')}`,
    '',
    'SUMMARY',
    meeting.summary,
    '',
    'DECISIONS',
    ...meeting.decisions.map((d) => `* ${d}`),
    '',
    'ACTION ITEMS',
    ...meeting.actionItems.map((a) => `[${a.done ? 'DONE' : 'OPEN'}] (${a.owner === 'you' ? 'You' : 'Them'}) ${a.text}`),
    '',
    'TRANSCRIPT',
    ...meeting.transcript.map((t) => `[${formatClock(t.timestamp)}] ${t.speaker}: ${t.text}`),
  ].join('\n');
}

export function draftFollowUpEmail(meeting: MeetingRecord, tone: string, userName: string): string {
  const recipient = meeting.participants.find((p) => p !== 'You' && p !== userName) || 'team';
  const firstName = recipient.split(' ')[0];
  const yourTasks = meeting.actionItems.filter((a) => a.owner === 'you').map((a) => `• ${a.text}`).join('\n');
  const theirTasks = meeting.actionItems.filter((a) => a.owner === 'them').map((a) => `• ${a.text}`).join('\n');

  return [
    `Subject: Follow-up: ${meeting.title}`,
    ``,
    `Hi ${firstName},`,
    ``,
    `Thanks again for the thoughtful conversation today! Here is a quick recap (${tone.toLowerCase()} tone):`,
    ``,
    `${meeting.summary}`,
    ``,
    meeting.decisions.length ? `Key takeaways we aligned on:\n${meeting.decisions.map((d) => `• ${d}`).join('\n')}\n` : '',
    yourTasks ? `On my side:\n${yourTasks}\n` : '',
    theirTasks ? `Next steps on your side:\n${theirTasks}\n` : '',
    `Let me know if I missed anything or if you'd like to dive deeper on any point.`,
    ``,
    `Best,`,
    userName || 'You',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}
