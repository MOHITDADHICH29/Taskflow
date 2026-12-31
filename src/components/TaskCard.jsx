import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  Calendar,
  AlignLeft,
  CheckSquare,
  MessageSquare,
  Link2,
  CalendarPlus,
} from 'lucide-react';
import {
  LABELS,
  PRIORITIES,
  buildGoogleCalendarUrl,
  formatShortDate,
  getDueStatus,
} from '../lib/constants';

export function TaskCardContent({ task, isDragging = false }) {
  const priority = PRIORITIES.find((p) => p.id === task.priority);
  const taskLabels = (task.labels || [])
    .map((id) => LABELS.find((l) => l.id === id))
    .filter(Boolean);

  const checklist = task.checklist || [];
  const doneCount = checklist.filter((i) => i.done).length;
  const commentsCount = Number(task.commentCount || 0);
  const hasDescription = Boolean(task.description && task.description.trim());
  const dueStatus = getDueStatus(task.dueDate, task.isCompleted);

  const dueBadgeClass =
    dueStatus === 'overdue'
      ? 'bg-rose-50 text-rose-700 border border-rose-200'
      : dueStatus === 'due_soon'
      ? 'bg-amber-50 text-amber-700 border border-amber-200'
      : 'bg-slate-100 text-slate-600';

  const gcalUrl = task.dueDate && !isDragging ? buildGoogleCalendarUrl(task) : null;
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 overflow-hidden transition-all select-none ${
        isDragging
          ? 'shadow-xl ring-2 ring-indigo-500/30 rotate-1 opacity-95'
          : 'shadow-xs hover:shadow-md hover:border-slate-300'
      }`}
    >
      {task.coverColor && <div className={`h-1.5 w-full ${task.coverColor}`} />}

      <div className="p-3.5">
        {(priority || taskLabels.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            {priority && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${priority.className}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                {priority.label}
              </span>
            )}
            {taskLabels.slice(0, 2).map((lbl) => (
              <span
                key={lbl.id}
                className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${lbl.className}`}
              >
                {lbl.label}
              </span>
            ))}
          </div>
        )}

        <h4 className="text-sm font-medium text-slate-800 leading-snug">
          {task.title}
        </h4>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-500">
            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-medium ${dueBadgeClass}`}
              >
                <Calendar className="w-3 h-3" />
                {formatShortDate(task.dueDate)}
              </span>
            )}

            {hasDescription && (
              <span title="Has description" className="text-slate-400">
                <AlignLeft className="w-3.5 h-3.5" />
              </span>
            )}

            {checklist.length > 0 && (
              <span
                title="Checklist progress"
                className={`inline-flex items-center gap-1 font-medium ${
                  doneCount === checklist.length
                    ? 'text-emerald-600'
                    : 'text-slate-500'
                }`}
              >
                <CheckSquare className="w-3 h-3" />
                {doneCount}/{checklist.length}
              </span>
            )}

            {commentsCount > 0 && (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <MessageSquare className="w-3 h-3" />
                {commentsCount}
              </span>
            )}

            {task.submissionUrl && (
              <a
                href={task.submissionUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Open submission link"
                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <Link2 className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {gcalUrl && (
            <a
              href={gcalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title="Add to Google Calendar"
              className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors shrink-0"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TaskCard({ task, canEdit = true, onClick }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: { task },
      disabled: !canEdit,
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(canEdit ? listeners : {})}
      {...(canEdit ? attributes : {})}
      draggable={canEdit}
      onClick={onClick}
      className={`${
        canEdit ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
      } ${isDragging ? 'opacity-30' : ''}`}
    >
      <TaskCardContent task={task} />
    </div>
  );
}
