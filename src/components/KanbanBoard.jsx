import { useState, useRef, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  ArrowLeft,
  Plus,
  Search,
  Star,
  Settings2,
  LayoutGrid,
  List,
  Calendar,
  X,
  MoreHorizontal,
  Pencil,
  Palette,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import {
  BOARD_THEMES,
  COLUMN_COLOR_OPTIONS,
  LABELS,
  PRIORITIES,
  formatShortDate,
  getColumnStyle,
  getDueStatus,
} from '../data/mockData';
import TaskCard, { TaskCardContent } from './TaskCard';

function KanbanColumn({
  column,
  tasks,
  getMember,
  onAddTask,
  onQuickAddTask,
  onEditTask,
  onRenameColumn,
  onChangeColumnColor,
  onDeleteColumn,
}) {
  const style = getColumnStyle(column.color);
  const { isOver, setNodeRef } = useDroppable({ id: column.id });

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');

  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState(column.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    onQuickAddTask(column.id, title);
    setQuickTitle('');
    setQuickAddOpen(false);
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    const next = renameVal.trim();
    if (next && next !== column.title) onRenameColumn(column.id, next);
    setRenaming(false);
  };

  const handleDeleteClick = () => {
    if (tasks.length > 0 && !confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    onDeleteColumn(column.id);
    setMenuOpen(false);
    setConfirmDelete(false);
  };

  return (
    <div
      ref={setNodeRef}
      className={`w-[292px] sm:w-[308px] shrink-0 flex flex-col rounded-2xl bg-slate-100/85 border transition-all ${
        isOver
          ? `border-indigo-300 ring-2 ${style.ring} bg-slate-100`
          : 'border-slate-200/80'
      }`}
    >
      {/* Column Header */}
      <div className="px-4 py-3 flex items-center justify-between gap-2 relative">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className={`w-2.5 h-2.5 rounded-full ${style.accent} shrink-0`} />
          {renaming ? (
            <form onSubmit={handleRenameSubmit} className="flex-1 min-w-0">
              <input
                type="text"
                autoFocus
                value={renameVal}
                onChange={(e) => setRenameVal(e.target.value)}
                onBlur={handleRenameSubmit}
                className="w-full px-2 py-0.5 text-sm font-semibold bg-white border border-indigo-400 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </form>
          ) : (
            <h3 className="text-sm font-semibold text-slate-800 truncate">
              {column.title}
            </h3>
          )}
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${style.badgeBg}`}
          >
            {tasks.length}
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => onAddTask(column.id)}
            title={`Add task to ${column.title}`}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setConfirmDelete(false);
            }}
            title="Column options"
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-white rounded-md transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-3 top-11 z-40 w-52 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 text-sm">
              <button
                type="button"
                onClick={() => {
                  setRenameVal(column.title);
                  setRenaming(true);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-slate-400" />
                Rename Column
              </button>

              <div className="px-3 py-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  <Palette className="w-3 h-3" />
                  Column Color
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COLUMN_COLOR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.label}
                      onClick={() => {
                        onChangeColumnColor(column.id, opt.id);
                        setMenuOpen(false);
                      }}
                      className={`w-5 h-5 rounded-full ${opt.accent} cursor-pointer transition-transform ${
                        column.color === opt.id
                          ? 'ring-2 ring-offset-1 ring-slate-700 scale-110'
                          : 'hover:scale-105'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 mt-1 pt-1">
                <button
                  type="button"
                  onClick={handleDeleteClick}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmDelete
                    ? `Confirm Delete (${tasks.length})`
                    : 'Delete Column'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cards List */}
      <div className="px-3 pb-2 flex-1 space-y-2.5 min-h-[140px]">
        {tasks.map((task) => {
          const taskAssignees = (task.assigneeIds || [])
            .map(getMember)
            .filter(Boolean);
          return (
            <TaskCard
              key={task.id}
              task={task}
              assignees={taskAssignees}
              onClick={() => onEditTask(task)}
            />
          );
        })}
        {tasks.length === 0 && (
          <div className="h-24 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
            Drop a task here
          </div>
        )}
      </div>

      {/* Inline Quick Add */}
      <div className="p-3 pt-1">
        {quickAddOpen ? (
          <form onSubmit={handleQuickSubmit} className="space-y-2">
            <input
              type="text"
              autoFocus
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setQuickAddOpen(false);
                  setQuickTitle('');
                }
              }}
              placeholder="Enter task title and press Enter..."
              className="w-full px-3 py-2 text-sm bg-white border border-indigo-300 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <div className="flex items-center gap-1.5">
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickAddOpen(false);
                  setQuickTitle('');
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                aria-label="Cancel quick add"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        )}
      </div>
    </div>
  );
}

function ListView({ tasks, columns, getMember, onEditTask }) {
  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
        No tasks match your current filters.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Task</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Assignee</th>
              <th className="py-3 px-4">Due Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((task) => {
              const col = columns.find((c) => c.id === task.status);
              const colStyle = col ? getColumnStyle(col.color) : null;
              const priority = PRIORITIES.find((p) => p.id === task.priority);
              const taskAssignees = (task.assigneeIds || [])
                .map(getMember)
                .filter(Boolean);
              const dueStatus = getDueStatus(
                task.dueDate,
                task.status === 'completed'
              );
              return (
                <tr
                  key={task.id}
                  onClick={() => onEditTask(task)}
                  className="hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 font-medium text-slate-800">
                    <div className="flex items-center gap-2.5">
                      {task.coverColor && (
                        <span
                          className={`w-1.5 h-6 rounded-full ${task.coverColor} shrink-0`}
                        />
                      )}
                      <div>
                        <p>{task.title}</p>
                        {(task.labels || []).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {task.labels.map((lid) => {
                              const lbl = LABELS.find((l) => l.id === lid);
                              return lbl ? (
                                <span
                                  key={lid}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${lbl.className}`}
                                >
                                  {lbl.label}
                                </span>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {col && colStyle && (
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${colStyle.badgeBg}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${colStyle.accent}`}
                        />
                        {col.title}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {priority ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${priority.className}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${priority.dot}`}
                        />
                        {priority.label}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {taskAssignees.length > 0 ? (
                      <div
                        className="flex items-center -space-x-1.5"
                        title={taskAssignees.map((a) => a.name).join(', ')}
                      >
                        {taskAssignees.slice(0, 3).map((a) => (
                          <span
                            key={a.id}
                            className={`w-6 h-6 rounded-full ${a.color} text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-white`}
                          >
                            {a.initials}
                          </span>
                        ))}
                        {taskAssignees.length > 3 && (
                          <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 text-[10px] font-semibold flex items-center justify-center ring-2 ring-white">
                            +{taskAssignees.length - 3}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {task.dueDate ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
                          dueStatus === 'overdue'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : dueStatus === 'due_soon'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'text-slate-600'
                        }`}
                      >
                        <Calendar className="w-3 h-3" />
                        {formatShortDate(task.dueDate)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function KanbanBoard({
  board,
  tasks,
  members,
  boardMembers,
  onBack,
  onMoveTask,
  onOpenAddTask,
  onQuickAddTask,
  onOpenEditTask,
  onOpenAccessPage,
  onToggleStar,
  onOpenEditBoard,
  onAddColumn,
  onRenameColumn,
  onChangeColumnColor,
  onDeleteColumn,
}) {
  const [activeTask, setActiveTask] = useState(null);
  const [viewMode, setViewMode] = useState('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [labelFilter, setLabelFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState('all');

  // Add Column inline state
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [newColumnColor, setNewColumnColor] = useState('indigo');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const columns = board.columns || [];
  const boardTheme =
    BOARD_THEMES.find((t) => t.id === board.theme) || BOARD_THEMES[0];

  const getMember = (id) => members.find((m) => m.id === id);

  const filteredTasks = tasks.filter((t) => {
    if (
      searchQuery.trim() &&
      !t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      assigneeFilter !== 'all' &&
      !(t.assigneeIds || []).includes(assigneeFilter)
    ) {
      return false;
    }
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) {
      return false;
    }
    if (labelFilter !== 'all' && !(t.labels || []).includes(labelFilter)) {
      return false;
    }
    if (dueFilter !== 'all') {
      const ds = getDueStatus(t.dueDate, t.status === 'completed');
      if (dueFilter === 'overdue' && ds !== 'overdue') return false;
      if (dueFilter === 'due_soon' && ds !== 'due_soon') return false;
    }
    return true;
  });

  const hasFilters =
    searchQuery.trim() ||
    assigneeFilter !== 'all' ||
    priorityFilter !== 'all' ||
    labelFilter !== 'all' ||
    dueFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setAssigneeFilter('all');
    setPriorityFilter('all');
    setLabelFilter('all');
    setDueFilter('all');
  };

  const handleDragStart = (event) => {
    const dragged = tasks.find((t) => t.id === event.active.id);
    setActiveTask(dragged || null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const targetColumnId = over.id;
    const isValidColumn = columns.some((c) => c.id === targetColumnId);
    if (!isValidColumn) return;

    const draggedTask = tasks.find((t) => t.id === active.id);
    if (draggedTask && draggedTask.status !== targetColumnId) {
      onMoveTask(draggedTask.id, targetColumnId);
    }
  };

  const handleCreateColumnSubmit = (e) => {
    e.preventDefault();
    const title = newColumnTitle.trim();
    if (!title) return;
    onAddColumn(title, newColumnColor);
    setNewColumnTitle('');
    setNewColumnColor('indigo');
    setAddingColumn(false);
  };

  const totalAccessCount = (board.accessList || []).length;
  const overflowCount = Math.max(0, totalAccessCount - Math.min(4, boardMembers.length));

  return (
    <div className="min-h-[calc(100vh-4rem)] transition-colors">
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col">
        {/* Board Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {board.title}
              </h1>
              <button
                type="button"
                onClick={() => onToggleStar(board.id)}
                title={board.starred ? 'Unstar board' : 'Star board'}
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  board.starred
                    ? 'text-amber-400 hover:text-amber-500'
                    : 'text-slate-300 hover:text-amber-400'
                }`}
              >
                <Star
                  className="w-5 h-5"
                  fill={board.starred ? 'currentColor' : 'none'}
                />
              </button>
              <button
                type="button"
                onClick={onOpenEditBoard}
                title="Board settings & theme"
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
              >
                <Settings2 className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-slate-500 bg-white/80 border border-slate-200 px-2.5 py-0.5 rounded-full">
                {filteredTasks.length}/{tasks.length} tasks
              </span>
            </div>
            {board.description && (
              <p className="text-sm text-slate-500">{board.description}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Synced Overlapping Avatar Stack (up to 4 + overflow) */}
            <div className="flex items-center -space-x-2">
              {boardMembers.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  title={`${m.name} (${m.email})`}
                  className={`w-8 h-8 rounded-full ${m.color} text-white text-xs font-semibold flex items-center justify-center ring-2 ring-white`}
                >
                  {m.initials}
                </div>
              ))}
              {overflowCount > 0 && (
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center ring-2 ring-white">
                  +{overflowCount}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenAccessPage}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Manage Access
            </button>
          </div>
        </div>

        {/* Compact Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5 p-2.5 bg-white/90 backdrop-blur rounded-xl border border-slate-200 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full sm:w-44 pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">All Assignees</option>
              {boardMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <select
              value={labelFilter}
              onChange={(e) => setLabelFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">All Labels</option>
              {LABELS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>

            <select
              value={dueFilter}
              onChange={(e) => setDueFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">Any Due Date</option>
              <option value="overdue">Overdue</option>
              <option value="due_soon">Due Soon (3d)</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2 py-1 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>
        </div>

        {/* View Area */}
        {viewMode === 'board' ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="kanban-scroll flex gap-4 overflow-x-auto pb-6 items-start">
              {columns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  tasks={filteredTasks.filter((t) => t.status === column.id)}
                  getMember={getMember}
                  onAddTask={onOpenAddTask}
                  onQuickAddTask={onQuickAddTask}
                  onEditTask={onOpenEditTask}
                  onRenameColumn={onRenameColumn}
                  onChangeColumnColor={onChangeColumnColor}
                  onDeleteColumn={onDeleteColumn}
                />
              ))}

              {/* + Add Column / Add List */}
              <div className="w-[272px] shrink-0">
                {addingColumn ? (
                  <form
                    onSubmit={handleCreateColumnSubmit}
                    className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={newColumnTitle}
                      onChange={(e) => setNewColumnTitle(e.target.value)}
                      placeholder="Column title..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {COLUMN_COLOR_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          title={opt.label}
                          onClick={() => setNewColumnColor(opt.id)}
                          className={`w-5 h-5 rounded-full ${opt.accent} cursor-pointer ${
                            newColumnColor === opt.id
                              ? 'ring-2 ring-offset-1 ring-slate-700'
                              : ''
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
                      >
                        Add Column
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingColumn(false);
                          setNewColumnTitle('');
                        }}
                        className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingColumn(true)}
                    className="w-full h-12 rounded-2xl border-2 border-dashed border-slate-300/80 hover:border-indigo-400 hover:bg-white/70 text-sm font-medium text-slate-500 hover:text-indigo-600 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Column
                  </button>
                )}
              </div>
            </div>

            <DragOverlay>
              {activeTask ? (
                <div className="w-[285px]">
                  <TaskCardContent
                    task={activeTask}
                    assignees={(activeTask.assigneeIds || [])
                      .map(getMember)
                      .filter(Boolean)}
                    isDragging
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        ) : (
          <ListView
            tasks={filteredTasks}
            columns={columns}
            getMember={getMember}
            onEditTask={onOpenEditTask}
          />
        )}
      </main>
    </div>
  );
}
