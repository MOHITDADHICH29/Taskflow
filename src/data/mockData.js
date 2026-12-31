/**
 * Centralized Mock Data Layer
 * -----------------------------------------------------------
 * Replace these constants and helper generators with Supabase
 * queries (e.g. supabase.from('boards').select(...)) when
 * connecting your backend.
 */

export const COLUMN_COLOR_OPTIONS = [
  {
    id: 'slate',
    label: 'Slate',
    accent: 'bg-slate-400',
    badgeBg: 'bg-slate-100 text-slate-700',
    ring: 'ring-slate-300',
  },
  {
    id: 'blue',
    label: 'Blue',
    accent: 'bg-blue-500',
    badgeBg: 'bg-blue-50 text-blue-700',
    ring: 'ring-blue-400',
  },
  {
    id: 'amber',
    label: 'Amber',
    accent: 'bg-amber-500',
    badgeBg: 'bg-amber-50 text-amber-700',
    ring: 'ring-amber-400',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    accent: 'bg-emerald-500',
    badgeBg: 'bg-emerald-50 text-emerald-700',
    ring: 'ring-emerald-400',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    accent: 'bg-indigo-500',
    badgeBg: 'bg-indigo-50 text-indigo-700',
    ring: 'ring-indigo-400',
  },
  {
    id: 'rose',
    label: 'Rose',
    accent: 'bg-rose-500',
    badgeBg: 'bg-rose-50 text-rose-700',
    ring: 'ring-rose-400',
  },
  {
    id: 'violet',
    label: 'Violet',
    accent: 'bg-violet-500',
    badgeBg: 'bg-violet-50 text-violet-700',
    ring: 'ring-violet-400',
  },
];

export function getColumnStyle(colorId) {
  return (
    COLUMN_COLOR_OPTIONS.find((c) => c.id === colorId) || COLUMN_COLOR_OPTIONS[0]
  );
}

export function createDefaultColumns() {
  return [
    { id: 'todo', title: 'To Do', color: 'slate' },
    { id: 'in_progress', title: 'In Progress', color: 'blue' },
    { id: 'review', title: 'Review', color: 'amber' },
    { id: 'completed', title: 'Completed', color: 'emerald' },
  ];
}

// Kept for backward compatibility if referenced anywhere
export const COLUMNS = createDefaultColumns().map((col) => ({
  ...col,
  ...getColumnStyle(col.color),
}));

export const BOARD_ROLES = [
  { id: 'admin', label: 'Admin', badgeClass: 'bg-violet-50 text-violet-700 border-violet-200' },
  { id: 'editor', label: 'Editor', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'viewer', label: 'Viewer', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200' },
];

export const PRIORITIES = [
  {
    id: 'high',
    label: 'High',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
  {
    id: 'medium',
    label: 'Medium',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  {
    id: 'low',
    label: 'Low',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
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

export const BOARD_THEMES = [
  { id: 'slate', label: 'Soft Gray', bgClass: 'bg-slate-50', swatch: 'bg-slate-200' },
  { id: 'indigo', label: 'Mist Indigo', bgClass: 'bg-indigo-50/50', swatch: 'bg-indigo-200' },
  { id: 'sky', label: 'Cool Sky', bgClass: 'bg-sky-50/60', swatch: 'bg-sky-200' },
  { id: 'emerald', label: 'Sage Mint', bgClass: 'bg-emerald-50/50', swatch: 'bg-emerald-200' },
  { id: 'amber', label: 'Warm Sand', bgClass: 'bg-amber-50/50', swatch: 'bg-amber-200' },
  { id: 'rose', label: 'Blush Tint', bgClass: 'bg-rose-50/40', swatch: 'bg-rose-200' },
];

export const DEFAULT_USER = {
  id: 'u-1',
  name: 'Mohit Dadhich',
  email: 'dadhichmohit@gmail.com',
  initials: 'MD',
  color: 'bg-indigo-600',
};

export const INITIAL_MEMBERS = [
  DEFAULT_USER,
  {
    id: 'u-2',
    name: 'Priya Nair',
    email: 'priya.nair@company.com',
    initials: 'PN',
    color: 'bg-emerald-600',
  },
  {
    id: 'u-3',
    name: 'Jordan Lee',
    email: 'jordan.lee@company.com',
    initials: 'JL',
    color: 'bg-amber-600',
  },
  {
    id: 'u-4',
    name: 'Sam Rivera',
    email: 'sam.rivera@company.com',
    initials: 'SR',
    color: 'bg-rose-600',
  },
  {
    id: 'u-5',
    name: 'Chloe Chen',
    email: 'chloe.chen@company.com',
    initials: 'CC',
    color: 'bg-sky-600',
  },
];

export const INITIAL_BOARDS = [
  {
    id: 'b-1',
    title: 'Q1 Product Launch',
    description: 'Cross-functional launch checklist for the v2.0 platform release.',
    ownerId: 'u-1',
    isPrivate: false,
    starred: true,
    theme: 'indigo',
    accent: 'from-indigo-500 to-blue-600',
    columns: createDefaultColumns(),
    accessList: [
      { email: 'dadhichmohit@gmail.com', role: 'admin', status: 'active', addedAt: 'Dec 10, 2026' },
      { email: 'priya.nair@company.com', role: 'editor', status: 'active', addedAt: 'Dec 12, 2026' },
      { email: 'jordan.lee@company.com', role: 'editor', status: 'active', addedAt: 'Dec 14, 2026' },
      { email: 'sam.rivera@company.com', role: 'viewer', status: 'active', addedAt: 'Dec 16, 2026' },
    ],
  },
  {
    id: 'b-2',
    title: 'Mobile App Redesign',
    description: 'iOS and Android UI refresh focused on navigation and onboarding.',
    ownerId: 'u-2',
    isPrivate: false,
    starred: true,
    theme: 'emerald',
    accent: 'from-emerald-500 to-teal-600',
    columns: createDefaultColumns(),
    accessList: [
      { email: 'priya.nair@company.com', role: 'admin', status: 'active', addedAt: 'Dec 08, 2026' },
      { email: 'dadhichmohit@gmail.com', role: 'editor', status: 'active', addedAt: 'Dec 09, 2026' },
      { email: 'chloe.chen@company.com', role: 'viewer', status: 'active', addedAt: 'Dec 15, 2026' },
    ],
  },
  {
    id: 'b-3',
    title: 'Engineering Infra',
    description: 'CI/CD pipelines, monitoring alerts, and database migrations.',
    ownerId: 'u-1',
    isPrivate: true,
    starred: false,
    theme: 'slate',
    accent: 'from-slate-700 to-slate-900',
    columns: createDefaultColumns(),
    accessList: [
      { email: 'dadhichmohit@gmail.com', role: 'admin', status: 'active', addedAt: 'Dec 01, 2026' },
    ],
  },
  {
    id: 'b-4',
    title: 'Marketing Campaign',
    description: 'Landing pages, social assets, and partner newsletter rollout.',
    ownerId: 'u-3',
    isPrivate: false,
    starred: false,
    theme: 'amber',
    accent: 'from-amber-500 to-orange-600',
    columns: createDefaultColumns(),
    accessList: [
      { email: 'jordan.lee@company.com', role: 'admin', status: 'active', addedAt: 'Dec 05, 2026' },
      { email: 'dadhichmohit@gmail.com', role: 'viewer', status: 'active', addedAt: 'Dec 11, 2026' },
      { email: 'chloe.chen@company.com', role: 'editor', status: 'active', addedAt: 'Dec 13, 2026' },
      { email: 'design.contractor@agency.io', role: 'editor', status: 'pending', addedAt: 'Dec 28, 2026' },
    ],
  },
];

export const INITIAL_TASKS = [
  // Board 1: Q1 Product Launch
  {
    id: 't-101',
    boardId: 'b-1',
    title: 'Finalize onboarding copy',
    description: 'Review tooltip and empty-state copy with Product Marketing before freeze.',
    status: 'todo',
    assigneeIds: ['u-3', 'u-1', 'u-2', 'u-4'],
    dueDate: '2026-12-28',
    priority: 'high',
    labels: ['marketing', 'design'],
    coverColor: 'bg-amber-500',
    checklist: [
      { id: 'c-1', text: 'Audit welcome modal text', done: true },
      { id: 'c-2', text: 'Add empty board helper copy', done: true },
      { id: 'c-3', text: 'Get final sign-off from VP', done: false },
    ],
    comments: [
      {
        id: 'cm-1',
        authorId: 'u-3',
        text: 'Updated the first draft in Notion—ready for a quick pass.',
        createdAt: 'Dec 27, 2:15 PM',
      },
    ],
  },
  {
    id: 't-102',
    boardId: 'b-1',
    title: 'Audit billing webhook edge cases',
    description: 'Verify retry logic for failed invoice payments and subscription pauses.',
    status: 'todo',
    assigneeIds: ['u-4', 'u-1'],
    dueDate: '2027-01-01',
    priority: 'high',
    labels: ['bug', 'infra'],
    coverColor: '',
    checklist: [
      { id: 'c-4', text: 'Test duplicate event idempotency', done: true },
      { id: 'c-5', text: 'Simulate card declined retry', done: false },
      { id: 'c-6', text: 'Verify grace period banner', done: false },
      { id: 'c-7', text: 'Update runbook docs', done: false },
    ],
    comments: [],
  },
  {
    id: 't-103',
    boardId: 'b-1',
    title: 'Build analytics export CSV',
    description: 'Allow workspace admins to download monthly usage reports from Settings.',
    status: 'in_progress',
    assigneeIds: ['u-1', 'u-2'],
    dueDate: '2027-01-10',
    priority: 'medium',
    labels: ['frontend'],
    coverColor: 'bg-indigo-500',
    checklist: [
      { id: 'c-8', text: 'Add date range selector', done: true },
      { id: 'c-9', text: 'Wire CSV download helper', done: false },
    ],
    comments: [
      {
        id: 'cm-2',
        authorId: 'u-1',
        text: 'Streaming download works for up to 50k rows.',
        createdAt: 'Dec 29, 11:02 AM',
      },
      {
        id: 'cm-3',
        authorId: 'u-2',
        text: 'Looks clean! Let us also include timezone in the filename.',
        createdAt: 'Dec 29, 3:40 PM',
      },
    ],
  },
  {
    id: 't-104',
    boardId: 'b-1',
    title: 'QA mobile checkout flow',
    description: 'Test Safari iOS and Chrome Android payment sheets with test cards.',
    status: 'in_progress',
    assigneeIds: ['u-2'],
    dueDate: '2027-01-02',
    priority: 'medium',
    labels: ['qa', 'frontend'],
    coverColor: '',
    checklist: [
      { id: 'c-10', text: 'Safari iOS 18', done: true },
      { id: 'c-11', text: 'Chrome Android', done: false },
    ],
    comments: [],
  },
  {
    id: 't-105',
    boardId: 'b-1',
    title: 'Press release & blog draft',
    description: 'Final leadership sign-off needed on customer quote section.',
    status: 'review',
    assigneeIds: ['u-3', 'u-1', 'u-2', 'u-4'],
    dueDate: '2027-01-06',
    priority: 'low',
    labels: ['marketing'],
    coverColor: '',
    checklist: [
      { id: 'c-12', text: 'Add customer metrics', done: true },
      { id: 'c-13', text: 'Proofread headline variants', done: true },
    ],
    comments: [
      {
        id: 'cm-4',
        authorId: 'u-3',
        text: 'Sent to Sarah for quote approval.',
        createdAt: 'Dec 28, 4:50 PM',
      },
    ],
  },
  {
    id: 't-106',
    boardId: 'b-1',
    title: 'Set up status page monitors',
    description: 'Configure uptime checks for API gateway, auth, and realtime workers.',
    status: 'completed',
    assigneeIds: ['u-4', 'u-1'],
    dueDate: '2026-12-22',
    priority: 'medium',
    labels: ['infra'],
    coverColor: 'bg-emerald-500',
    checklist: [
      { id: 'c-14', text: 'API Gateway ping', done: true },
      { id: 'c-15', text: 'Slack alert channel', done: true },
    ],
    comments: [],
  },

  // Board 2: Mobile App Redesign
  {
    id: 't-201',
    boardId: 'b-2',
    title: 'Define tab bar iconography',
    description: 'Select crisp Lucide icons and active states for bottom navigation.',
    status: 'todo',
    assigneeIds: ['u-5', 'u-2'],
    dueDate: '2027-01-16',
    priority: 'low',
    labels: ['design'],
    coverColor: '',
    checklist: [],
    comments: [],
  },
  {
    id: 't-202',
    boardId: 'b-2',
    title: 'Prototype swipe gestures',
    description: 'Test card archive and quick-complete gestures on physical devices.',
    status: 'in_progress',
    assigneeIds: ['u-2'],
    dueDate: '2027-01-01',
    priority: 'high',
    labels: ['frontend', 'design'],
    coverColor: 'bg-violet-500',
    checklist: [
      { id: 'c-16', text: 'Swipe right to complete', done: true },
      { id: 'c-17', text: 'Haptic feedback tuning', done: false },
    ],
    comments: [],
  },
  {
    id: 't-203',
    boardId: 'b-2',
    title: 'Accessibility contrast review',
    description: 'Ensure all secondary labels meet WCAG AA contrast requirements.',
    status: 'review',
    assigneeIds: ['u-1', 'u-2'],
    dueDate: '2026-12-29',
    priority: 'medium',
    labels: ['qa', 'design'],
    coverColor: '',
    checklist: [],
    comments: [],
  },
  {
    id: 't-204',
    boardId: 'b-2',
    title: 'Export Figma design tokens',
    description: 'Sync spacing, radius, and brand palette tokens to Tailwind config.',
    status: 'completed',
    assigneeIds: ['u-5', 'u-2'],
    dueDate: '2026-12-20',
    priority: 'low',
    labels: ['design', 'frontend'],
    coverColor: '',
    checklist: [],
    comments: [],
  },

  // Board 3: Engineering Infra
  {
    id: 't-301',
    boardId: 'b-3',
    title: 'Configure Supabase staging branch',
    description: 'Set up isolated schema migrations and seed scripts for PR previews.',
    status: 'in_progress',
    assigneeIds: ['u-1', 'u-2'],
    dueDate: '2027-01-15',
    priority: 'high',
    labels: ['infra'],
    coverColor: 'bg-blue-500',
    checklist: [],
    comments: [],
  },
  {
    id: 't-302',
    boardId: 'b-3',
    title: 'Rotate production API keys',
    description: 'Update secret manager values and verify zero-downtime rollout.',
    status: 'todo',
    assigneeIds: ['u-1', 'u-2'],
    dueDate: '2027-01-19',
    priority: 'medium',
    labels: ['infra'],
    coverColor: '',
    checklist: [],
    comments: [],
  },

  // Board 4: Marketing Campaign
  {
    id: 't-401',
    boardId: 'b-4',
    title: 'Draft launch email sequence',
    description: '3-part drip for existing users highlighting new Kanban workflows.',
    status: 'review',
    assigneeIds: ['u-3', 'u-1', 'u-2', 'u-4'],
    dueDate: '2027-01-10',
    priority: 'medium',
    labels: ['marketing'],
    coverColor: '',
    checklist: [],
    comments: [],
  },
  {
    id: 't-402',
    boardId: 'b-4',
    title: 'Create social carousel templates',
    description: 'LinkedIn and X announcement graphics in brand colors.',
    status: 'completed',
    assigneeIds: ['u-5', 'u-2'],
    dueDate: '2026-12-18',
    priority: 'low',
    labels: ['marketing', 'design'],
    coverColor: '',
    checklist: [],
    comments: [],
  },
];

const AVATAR_COLORS = [
  'bg-indigo-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-sky-600',
  'bg-violet-600',
  'bg-teal-600',
];

export const BOARD_ACCENTS = [
  'from-indigo-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-violet-500 to-purple-600',
  'from-slate-700 to-slate-900',
];

export function createMemberFromEmail(email) {
  const cleanEmail = email.trim().toLowerCase();
  const localPart = cleanEmail.split('@')[0] || 'user';
  const parts = localPart.split(/[._-]+/).filter(Boolean);
  const name = parts
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
  const initials =
    parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : localPart.slice(0, 2).toUpperCase();
  const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

  return {
    id: `u-${Date.now()}`,
    name: name || 'Team Member',
    email: cleanEmail,
    initials,
    color,
  };
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getDueStatus(isoDate, isCompleted = false) {
  if (!isoDate || isCompleted) return 'normal';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(due.getTime())) return 'normal';
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return 'overdue';
  if (diffDays <= 3) return 'due_soon';
  return 'normal';
}

export function formatTimestamp() {
  return new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTodayShort() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}
