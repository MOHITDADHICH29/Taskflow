import { useState } from 'react';
import {
  X,
  Trash2,
  CheckSquare,
  MessageSquare,
  Plus,
  Send,
  AlignLeft,
} from 'lucide-react';
import {
  COLUMNS,
  COVER_COLORS,
  LABELS,
  PRIORITIES,
  formatTimestamp,
} from '../data/mockData';

export default function TaskModal({
  task,
  defaultStatus = 'todo',
  columns,
  boardMembers,
  currentUser,
  onClose,
  onSave,
  onDelete,
}) {
  const availableColumns = columns && columns.length > 0 ? columns : COLUMNS;
  const isEditing = Boolean(task);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [assigneeIds, setAssigneeIds] = useState(
    task?.assigneeIds ? task.assigneeIds : []
  );
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [status, setStatus] = useState(
    task?.status || defaultStatus || availableColumns[0]?.id
  );
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [labels, setLabels] = useState(task?.labels || []);
  const [coverColor, setCoverColor] = useState(task?.coverColor || '');
  const [checklist, setChecklist] = useState(task?.checklist || []);
  const [newCheckItem, setNewCheckItem] = useState('');
  const [comments, setComments] = useState(task?.comments || []);
  const [newComment, setNewComment] = useState('');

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
      { id: `c-${Date.now()}`, text, done: false },
    ]);
    setNewCheckItem('');
  };

  const handleToggleCheckItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const handleDeleteCheckItem = (id) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddComment = () => {
    const text = newComment.trim();
    if (!text) return;
    setComments((prev) => [
      ...prev,
      {
        id: `cm-${Date.now()}`,
        authorId: currentUser?.id || boardMembers[0]?.id,
        text,
        createdAt: formatTimestamp(),
      },
    ]);
    setNewComment('');
  };

  const toggleAssignee = (memberId) => {
    setAssigneeIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const filteredMembers = boardMembers.filter((m) => {
    const q = assigneeSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
    );
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: task?.id,
      title: title.trim(),
      description: description.trim(),
      assigneeIds,
      dueDate,
      status,
      priority,
      labels,
      coverColor,
      checklist,
      comments,
    });
    onClose();
  };

  const getMember = (id) =>
    boardMembers.find((m) => m.id === id) || currentUser;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Optional Cover Strip */}
        {coverColor && <div className={`h-2.5 w-full shrink-0 ${coverColor}`} />}

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-100 shrink-0">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {isEditing ? 'Task Details' : 'Create New Task'}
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

        {/* 2-Column Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          {/* LEFT: Main content */}
          <div className="md:col-span-2 p-5 sm:p-6 space-y-6">
            <div>
              <input
                type="text"
                autoFocus={!isEditing}
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title..."
                className="w-full text-lg font-semibold text-slate-900 placeholder:text-slate-300 bg-transparent border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg px-2 py-1 -mx-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-colors"
              />
            </div>

            {/* Description */}
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                <AlignLeft className="w-3.5 h-3.5" />
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a detailed description, acceptance criteria, or links..."
                className="w-full px-3 py-2.5 text-sm bg-slate-50/70 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition-colors"
              />
            </div>

            {/* Checklist / Subtasks */}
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
                      onChange={() => handleToggleCheckItem(item.id)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span
                      className={`text-sm flex-1 ${
                        item.done
                          ? 'line-through text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCheckItem(item.id)}
                      className="p-1 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label="Remove item"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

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
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>

            {/* Comments / Activity */}
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                <MessageSquare className="w-3.5 h-3.5" />
                Comments ({comments.length})
              </label>

              <div className="space-y-3 mb-3">
                {comments.map((cm) => {
                  const author = getMember(cm.authorId);
                  return (
                    <div key={cm.id} className="flex items-start gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-full ${
                          author?.color || 'bg-slate-500'
                        } text-white text-[10px] font-semibold flex items-center justify-center shrink-0 mt-0.5`}
                      >
                        {author?.initials || 'U'}
                      </div>
                      <div className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-xs font-semibold text-slate-800">
                            {author?.name || 'Team Member'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {cm.createdAt}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600">{cm.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddComment}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-white bg-slate-800 hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Post
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Metadata Sidebar */}
          <div className="p-5 bg-slate-50/60 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {availableColumns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Assignees ({assigneeIds.length})
              </label>

              {/* Selected removable pills */}
              {assigneeIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {assigneeIds.map((id) => {
                    const m = boardMembers.find((bm) => bm.id === id);
                    if (!m) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 pl-1.5 pr-1 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-medium"
                      >
                        <span
                          className={`w-4 h-4 rounded-full ${m.color} text-white text-[9px] font-semibold flex items-center justify-center`}
                        >
                          {m.initials}
                        </span>
                        <span className="truncate max-w-[110px]">{m.name}</span>
                        <button
                          type="button"
                          onClick={() => toggleAssignee(id)}
                          className="p-0.5 hover:bg-indigo-100 rounded-full text-indigo-500 hover:text-indigo-800 cursor-pointer"
                          aria-label={`Remove ${m.name}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Search + checkbox list */}
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <input
                  type="text"
                  value={assigneeSearch}
                  onChange={(e) => setAssigneeSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full px-2.5 py-1.5 text-xs border-b border-slate-100 focus:outline-none focus:bg-slate-50"
                />
                <div className="max-h-36 overflow-y-auto divide-y divide-slate-50">
                  {filteredMembers.map((m) => {
                    const checked = assigneeIds.includes(m.id);
                    return (
                      <label
                        key={m.id}
                        className={`flex items-center gap-2 px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                          checked ? 'bg-indigo-50/40' : 'hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAssignee(m.id)}
                          className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <span
                          className={`w-5 h-5 rounded-full ${m.color} text-white text-[9px] font-semibold flex items-center justify-center shrink-0`}
                        >
                          {m.initials}
                        </span>
                        <span className="truncate font-medium text-slate-700 flex-1">
                          {m.name}
                        </span>
                      </label>
                    );
                  })}
                  {filteredMembers.length === 0 && (
                    <p className="px-2.5 py-2 text-xs text-slate-400">
                      No matching members
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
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
                    onClick={() => setPriority(p.id)}
                    className={`py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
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
                      onClick={() => toggleLabel(lbl.id)}
                      className={`px-2 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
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
                    title={c.label}
                    onClick={() => setCoverColor(c.id)}
                    className={`w-6 h-6 rounded-full ${c.className} transition-transform cursor-pointer ${
                      coverColor === c.id
                        ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110'
                        : 'hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>

            {isEditing && (
              <div className="pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    onDelete(task.id);
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-600 bg-rose-50/70 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Task
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-3.5 border-t border-slate-100 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            Save Task
          </button>
        </div>
      </form>
    </div>
  );
}
