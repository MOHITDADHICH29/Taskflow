/**
 * Pure UI metadata and helper utilities (no mock or seeded data).
 */

export const COLUMN_COLOR_OPTIONS = [
  { id: 'slate', label: 'Slate', accent: 'bg-slate-400', badgeBg: 'bg-slate-100 text-slate-700', ring: 'ring-slate-300' },
  { id: 'blue', label: 'Blue', accent: 'bg-blue-500', badgeBg: 'bg-blue-50 text-blue-700', ring: 'ring-blue-400' },
  { id: 'amber', label: 'Amber', accent: 'bg-amber-500', badgeBg: 'bg-amber-50 text-amber-700', ring: 'ring-amber-400' },
  { id: 'emerald', label: 'Emerald', accent: 'bg-emerald-500', badgeBg: 'bg-emerald-50 text-emerald-700', ring: 'ring-emerald-400' },
  { id: 'indigo', label: 'Indigo', accent: 'bg-indigo-500', badgeBg: 'bg-indigo-50 text-indigo-700', ring: 'ring-indigo-400' },
  { id: 'rose', label: 'Rose', accent: 'bg-rose-500', badgeBg: 'bg-rose-50 text-rose-700', ring: 'ring-rose-400' },
  { id: 'violet', label: 'Violet', accent: 'bg-violet-500', badgeBg: 'bg-violet-50 text-violet-700', ring: 'ring-violet-400' },
];

export function getColumnStyle(colorId) {
  return (
    COLUMN_COLOR_OPTIONS.find((c) => c.id === colorId) || COLUMN_COLOR_OPTIONS[0]
  );
}

export const BOARD_ACCENTS = [
  'from-indigo-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-violet-500 to-purple-600',
  'from-slate-700 to-slate-900',
];

export const PRIORITIES = [
  { id: 'high', label: 'High', className: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  { id: 'medium', label: 'Medium', className: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  { id: 'low', label: 'Low', className: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' },
];

export const LABELS = [
  { id: 'frontend', label: 'Frontend', className: 'bg-indigo-50 text-indigo-700' },
  { id: 'design', label: 'Design', className: 'bg-pink-50 text-pink-700' },
  { id: 'bug', label: 'Bug', className: 'bg-red-50 text-red-700' },
  { id: 'marketing', label: 'Marketing', className: 'bg-orange-50 text-orange-700' },
  { id: 'infra', label: 'Infra', className: 'bg-cyan-50 text-cyan-700' },
  { id: 'qa', label: 'QA', className: 'bg-emerald-50 text-emerald-700' },
];

export const COVER_COLORS = [
  { id: '', label: 'None', className: 'bg-transparent border border-dashed border-slate-300' },
  { id: 'bg-indigo-500', label: 'Indigo', className: 'bg-indigo-500' },
  { id: 'bg-blue-500', label: 'Blue', className: 'bg-blue-500' },
  { id: 'bg-emerald-500', label: 'Emerald', className: 'bg-emerald-500' },
  { id: 'bg-amber-500', label: 'Amber', className: 'bg-amber-500' },
  { id: 'bg-rose-500', label: 'Rose', className: 'bg-rose-500' },
  { id: 'bg-violet-500', label: 'Violet', className: 'bg-violet-500' },
];

export function toSafeDate(value) {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const parsed = new Date(`${value.trim()}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = value instanceof Date ? value : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatGoogleCalendarDate(value) {
  const date = toSafeDate(value);
  if (!date) return null;
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function formatShortDate(isoDate) {
  const date = toSafeDate(isoDate);
  if (!date) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatSafeTimestamp(value) {
  const date = toSafeDate(value);
  if (!date) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getDueStatus(isoDate, isCompleted = false) {
  if (!isoDate || isCompleted) return 'normal';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = toSafeDate(isoDate);
  if (!due) return 'normal';
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return 'overdue';
  if (diffDays <= 3) return 'due_soon';
  return 'normal';
}

export function isValidHttpUrl(value) {
  if (!value || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function buildGoogleCalendarUrl(task) {
  const start = toSafeDate(task?.dueDate);
  if (!start) return null;
  const end = new Date(start.getTime());
  end.setDate(end.getDate() + 1);

  const startStr = formatGoogleCalendarDate(start);
  const endStr = formatGoogleCalendarDate(end);
  if (!startStr || !endStr) return null;

  const details = [
    task?.description || '',
    task?.submissionUrl ? `Submission: ${task.submissionUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: task?.title || 'TaskFlow Task',
    dates: `${startStr}/${endStr}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getUserProfile(user) {
  const email = user?.email || '';
  const metaName = user?.user_metadata?.full_name || user?.user_metadata?.name;
  const local = email.split('@')[0] || 'user';
  const name =
    metaName ||
    local
      .split(/[._-]+/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(' ');
  const parts = name.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase();
  return { id: user?.id, email, name, initials };
}
