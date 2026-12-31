import { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  CheckSquare,
  Plus,
  AlignLeft,
  Link2,
  ExternalLink,
  CalendarPlus,
  MessageSquare,
  Send,
  Loader2,
} from 'lucide-react';
import {
  COVER_COLORS,
  LABELS,
  PRIORITIES,
  buildGoogleCalendarUrl,
  formatSafeTimestamp,
  isValidHttpUrl,
} from '../lib/constants';
import { supabase } from '../lib/supabase';
import { COMMENT_SELECT, mapCommentFromDb } from '../lib/mappers';

export default function TaskModal({
  task,
  boardId,
  defaultColumnId,
  columns = [],
  canEdit = true,
  currentUserId,
  currentUserEmail,
  onClose,
  onSave,
  onDelete,
  onCommentCountChange,
}) {
  const isEditing = Boolean(task);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [columnId, setColumnId] = useState(() => {
    const candidate = task?.columnId || defaultColumnId || '';
    return columns.some((c) => c.id === candidate)
      ? candidate
      : columns[0]?.id || '';
  });
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [labels, setLabels] = useState(task?.labels || []);
  const [coverColor, setCoverColor] = useState(task?.coverColor || '');
  const [submissionUrl, setSubmissionUrl] = useState(task?.submissionUrl || '');
  const [urlError, setUrlError] = useState('');
  const [checklist, setChecklist] = useState(task?.checklist || []);
  const [newCheckItem, setNewCheckItem] = useState('');

  // Supabase task_comments state
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    if (!task?.id || !supabase) return;
    let active = true;
    setCommentsLoading(true);
    setCommentError('');
    supabase
      .from('task_comments')
      .select(COMMENT_SELECT)
      .eq('task_id', task.id)
      .eq('board_id', boardId || task.boardId)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setCommentError(error.message);
        } else {
          const mapped = (data || []).map(mapCommentFromDb);
          setComments(mapped);
          onCommentCountChange?.(task.id, mapped.length);
        }
        setCommentsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [task?.id, boardId]);

  const handleAddComment = async () => {
    const body = commentBody.trim();
    const resolvedBoardId = boardId || task?.boardId;
    if (!body || !task?.id || !resolvedBoardId || !supabase) return;
    setCommentBusy(true);
    setCommentError('');
    const { data, error } = await supabase
      .from('task_comments')
      .insert({
        task_id: task.id,
        board_id: resolvedBoardId,
        user_id: currentUserId,
        body,
      })
      .select(COMMENT_SELECT)
      .single();
    setCommentBusy(false);
    if (error) {
      setCommentError(error.message);
      return;
    }
    const next = [...comments, mapCommentFromDb(data)];
    setComments(next);
    setCommentBody('');
    onCommentCountChange?.(task.id, next.length);
  };

  const handleDeleteComment = async (commentId) => {
    if (!supabase) return;
    setCommentError('');
    const { error } = await supabase
      .from('task_comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', currentUserId);
    if (error) {
      setCommentError(error.message);
      return;
    }
    const next = comments.filter((c) => c.id !== commentId);
    setComments(next);
    onCommentCountChange?.(task.id, next.length);
  };

  const doneCount = checklist.filter((i) => i.done).length;
  const checkProgress =
    checklist.length > 0 ? Math.round((doneCount / checklist.length) * 100) : 0;

  const toggleLabel = (labelId) => {
    setLabels((prev) =>
      prev.includes(labelId)
        ? prev.filter((id) => id !== labelId)
        : [...prev, labelId]
    );
  };

  const handleAddCheckItem = () => {
    const text = newCheckItem.trim();
    if (!text) return;
    setChecklist((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text, done: false },
    ]);
    setNewCheckItem('');
  };

  useEffect(() => {
    if (!columns.some((c) => c.id === columnId)) {
      setColumnId(columns[0]?.id || '');
    }
  }, [columns, columnId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canEdit) return;
    if (!title.trim()) return;
    if (!columnId || !columns.some((c) => c.id === columnId)) {
      setUrlError('Create a column first before saving a task.');
      return;
    }
    if (!isValidHttpUrl(submissionUrl)) {
      setUrlError('Please enter a valid http:// or https:// URL.');
      return;
    }
    setUrlError('');
    onSave({
      id: task?.id,
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null,
      columnId,
      priority,
      labels,
      coverColor,
      submissionUrl: submissionUrl.trim() || null,
      checklist,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {coverColor && <div className={`h-2.5 w-full shrink-0 ${coverColor}`} />}

        <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-100 shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {isEditing ? 'Task Details' : 'Create Task'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {/* Main Content */}
          <div className="md:col-span-2 p-5 sm:p-6 space-y-5">
            <input
              type="text"
              autoFocus={!isEditing && canEdit}
              required
              readOnly={!canEdit}
              disabled={!canEdit}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title..."
              className="w-full text-lg font-semibold text-slate-900 placeholder:text-slate-300 bg-transparent border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg px-2 py-1 -mx-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 disabled:opacity-80 disabled:cursor-default"
            />

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                <AlignLeft className="w-3.5 h-3.5" />
                Description
              </label>
              <textarea
                rows={3}
                readOnly={!canEdit}
                disabled={!canEdit}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={canEdit ? 'Add context, acceptance criteria, or notes...' : 'No description'}
                className="w-full px-3 py-2.5 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none disabled:opacity-80 disabled:cursor-default"
              />
            </div>

            {/* File Submission / Attachment Link */}
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                <Link2 className="w-3.5 h-3.5" />
                Submission / Attachment Link
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  readOnly={!canEdit}
                  disabled={!canEdit}
                  value={submissionUrl}
                  onChange={(e) => {
                    setSubmissionUrl(e.target.value);
                    setUrlError('');
                  }}
                  placeholder={canEdit ? 'https://drive.google.com/... or https://...' : 'No submission link'}
                  className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 disabled:opacity-80 disabled:cursor-default"
                />
                {submissionUrl && isValidHttpUrl(submissionUrl) && (
                  <a
                    href={submissionUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg shrink-0"
                  >
                    Open
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              {urlError && (
                <p className="text-xs text-rose-600 mt-1">{urlError}</p>
              )}
            </div>

            {/* Checklist */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <CheckSquare className="w-3.5 h-3.5" />
                  Checklist
                </label>
                {checklist.length > 0 && (
                  <span className="text-xs font-medium text-slate-500">
                    {doneCount}/{checklist.length} ({checkProgress}%)
                  </span>
                )}
              </div>

              {checklist.length > 0 && (
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      checkProgress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${checkProgress}%` }}
                  />
                </div>
              )}

              <ul className="space-y-1.5 mb-2.5">
                {checklist.map((item) => (
                  <li
                    key={item.id}
                    className="group flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={item.done}
                      disabled={!canEdit}
                      onChange={() =>
                        setChecklist((prev) =>
                          prev.map((i) =>
                            i.id === item.id ? { ...i, done: !i.done } : i
                          )
                        )
                      }
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer disabled:cursor-default disabled:opacity-60"
                    />
                    <span
                      className={`text-sm flex-1 ${
                        item.done ? 'line-through text-slate-400' : 'text-slate-700'
                      }`}
                    >
                      {item.text}
                    </span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((prev) =>
                            prev.filter((i) => i.id !== item.id)
                          )
                        }
                        className="p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {canEdit && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCheckItem();
                      }
                    }}
                    placeholder="Add a subtask..."
                    className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCheckItem}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Supabase Comments */}
            {isEditing && (
              <div className="pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Comments ({comments.length})
                </label>

                {commentError && (
                  <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 mb-3">
                    {commentError}
                  </p>
                )}

                {commentsLoading ? (
                  <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Loading comments...
                  </div>
                ) : (
                  <ul className="space-y-2 mb-3 max-h-48 overflow-y-auto pr-1">
                    {comments.map((cm) => (
                      <li
                        key={cm.id}
                        className="group bg-slate-50 border border-slate-100 rounded-xl px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-medium text-slate-500">
                            {cm.userId === currentUserId
                              ? currentUserEmail || 'You'
                              : 'Member'}{' '}
                            ·{' '}
                            {formatSafeTimestamp(cm.createdAt)}
                          </span>
                          {cm.userId === currentUserId && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(cm.id)}
                              className="p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 cursor-pointer"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                          {cm.body}
                        </p>
                      </li>
                    ))}
                    {comments.length === 0 && (
                      <li className="text-xs text-slate-400 py-1">
                        No comments yet.
                      </li>
                    )}
                  </ul>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddComment();
                      }
                    }}
                    placeholder="Write a comment..."
                    className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button
                    type="button"
                    disabled={commentBusy || !commentBody.trim()}
                    onClick={handleAddComment}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-900 disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Post
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="p-5 bg-slate-50/60 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Column
              </label>
              <select
                value={columnId}
                disabled={!canEdit}
                onChange={(e) => setColumnId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-80 disabled:cursor-default"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                readOnly={!canEdit}
                disabled={!canEdit}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-80 disabled:cursor-default"
              />
              {dueDate && buildGoogleCalendarUrl({ title, description, dueDate, submissionUrl }) && (
                <a
                  href={buildGoogleCalendarUrl({
                    title,
                    description,
                    dueDate,
                    submissionUrl,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  Add to Google Calendar
                </a>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!canEdit}
                    onClick={() => canEdit && setPriority(p.id)}
                    className={`py-1.5 rounded-lg text-xs font-medium border disabled:opacity-70 disabled:cursor-default ${
                      canEdit ? 'cursor-pointer' : ''
                    } ${
                      priority === p.id
                        ? `${p.className} ring-1 ring-slate-300`
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Labels
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LABELS.map((lbl) => {
                  const active = labels.includes(lbl.id);
                  return (
                    <button
                      key={lbl.id}
                      type="button"
                      disabled={!canEdit}
                      onClick={() => canEdit && toggleLabel(lbl.id)}
                      className={`px-2 py-1 rounded-md text-xs font-medium disabled:opacity-70 disabled:cursor-default ${
                        canEdit ? 'cursor-pointer' : ''
                      } ${
                        active
                          ? `${lbl.className} ring-1 ring-current/30`
                          : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {lbl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Card Cover
              </label>
              <div className="flex flex-wrap gap-2">
                {COVER_COLORS.map((c) => (
                  <button
                    key={c.id || 'none'}
                    type="button"
                    disabled={!canEdit}
                    title={c.label}
                    onClick={() => canEdit && setCoverColor(c.id)}
                    className={`w-6 h-6 rounded-full ${c.className} disabled:opacity-70 disabled:cursor-default ${
                      canEdit ? 'cursor-pointer' : ''
                    } ${
                      coverColor === c.id
                        ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110'
                        : canEdit ? 'hover:scale-105' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            {isEditing && canEdit && (
              <div className="pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    onDelete(task.id);
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-600 bg-rose-50/70 hover:bg-rose-100 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Task
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-6 py-3.5 border-t border-slate-100 bg-white shrink-0">
          {!canEdit ? (
            <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
              View only — comments enabled
            </span>
          ) : (
            <div />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              {canEdit ? 'Cancel' : 'Close'}
            </button>
            {canEdit && (
              <button
                type="submit"
                disabled={columns.length === 0 || !columnId}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-xs cursor-pointer"
              >
                Save Task
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
