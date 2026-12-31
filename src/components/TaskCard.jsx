import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import {
  Calendar,
  AlignLeft,
  CheckSquare,
  MessageSquare,
} from 'lucide-react';
import {
  LABELS,
  PRIORITIES,
  formatShortDate,
  getDueStatus,
} from '../data/mockData';

export function TaskCardContent({ task, assignees = [], isDragging = false }) {
  const priority = PRIORITIES.find((p) => p.id === task.priority);
  const taskLabels = (task.labels || [])
    .map((id) => LABELS.find((l) => l.id === id))
    .filter(Boolean);

  const checklist = task.checklist || [];
  const doneCount = checklist.filter((i) => i.done).length;
  const commentsCount = (task.comments || []).length;
  const hasDescription = Boolean(task.description && task.description.trim());

  const dueStatus = getDueStatus(task.dueDate, task.status === 'completed');
  const dueBadgeClass =
    dueStatus === 'overdue'
      ? 'bg-rose-50 text-rose-700 border border-rose-200'
      : dueStatus === 'due_soon'
      ? 'bg-amber-50 text-amber-700 border border-amber-200'
      : 'bg-slate-100 text-slate-600';

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 overflow-hidden transition-all select-none ${
        isDragging
          ? 'shadow-xl ring-2 ring-indigo-500/30 rotate-1 opacity-95'
          : 'shadow-xs hover:shadow-md hover:border-slate-300'
      }`}
    >
      {/* Optional Cover Strip */}
      {task.coverColor && <div className={`h-1.5 w-full ${task.coverColor}`} />}

      <div className="p-3.5">
        {/* Priority & Label Pills */}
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
            {taskLabels.length > 2 && (
              <span className="text-[10px] font-medium text-slate-400">
                +{taskLabels.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h4 className="text-sm font-medium text-slate-800 leading-snug">
          {task.title}
        </h4>

        {/* Metadata footer */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center flex-wrap gap-2 text-[11px] text-slate-500">
            {task.dueDate && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-medium ${dueBadgeClass}`}
                title={
                  dueStatus === 'overdue'
                    ? 'Overdue'
                    : dueStatus === 'due_soon'
                    ? 'Due soon'
                    : 'Due date'
                }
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
              <span
                title="Comments"
                className="inline-flex items-center gap-1 text-slate-500"
              >
                <MessageSquare className="w-3 h-3" />
                {commentsCount}
              </span>
            )}
          </div>

          {assignees.length > 0 && (
            <div
              className="flex items-center -space-x-1.5 shrink-0"
              title={assignees.map((a) => a.name).join(', ')}
            >
              {assignees.slice(0, 3).map((a) => (
                <span
                  key={a.id}
                  className={`w-6 h-6 rounded-full ${a.color} text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-white`}
                >
                  {a.initials}
                </span>
              ))}
              {assignees.length > 3 && (
                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 text-[10px] font-semibold flex items-center justify-center ring-2 ring-white">
                  +{assignees.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TaskCard({ task, assignees, onClick }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: { task },
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={`cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-30' : ''
      }`}
    >
      <TaskCardContent task={task} assignees={assignees} />
    </div>
  );
}
