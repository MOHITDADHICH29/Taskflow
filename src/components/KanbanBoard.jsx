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
  Plus,
  Search,
  LayoutGrid,
  List,
  Calendar,
  X,
  MoreHorizontal,
  Pencil,
  Palette,
  Trash2,
  Link2,
  CalendarPlus,
  MessageSquare,
  ArrowLeft,
  Star,
  ShieldCheck,
} from 'lucide-react';
import {
  COLUMN_COLOR_OPTIONS,
  LABELS,
  PRIORITIES,
  buildGoogleCalendarUrl,
  formatShortDate,
  getColumnStyle,
  getDueStatus,
} from '../lib/constants';
import TaskCard, { TaskCardContent } from './TaskCard';

function KanbanColumn({
  column,
  tasks,
  canEditBoard = true,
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

  return (
    <div
      ref={setNodeRef}
      className={`w-[292px] sm:w-[308px] shrink-0 flex flex-col rounded-2xl bg-slate-100/85 border transition-all ${
        isOver && canEditBoard
          ? `border-indigo-300 ring-2 ${style.ring} bg-slate-100`
          : 'border-slate-200/80'
      }`}
    >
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
                className="w-full px-2 py-0.5 text-sm font-semibold bg-white border border-indigo-400 rounded-md focus:outline-none"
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

        {canEditBoard && (
          <div className="flex items-center gap-0.5 shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => onAddTask(column.id)}
              title={`Add task to ${column.title}`}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-white rounded-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setConfirmDelete(false);
              }}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-white rounded-md cursor-pointer"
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
                        className={`w-5 h-5 rounded-full ${opt.accent} cursor-pointer ${
                          column.color === opt.id ? 'ring-2 ring-offset-1 ring-slate-700' : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (tasks.length > 0 && !confirmDelete) {
                        setConfirmDelete(true);
                        return;
                      }
                      onDeleteColumn(column.id);
                      setMenuOpen(false);
                      setConfirmDelete(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {confirmDelete ? `Confirm Delete (${tasks.length})` : 'Delete Column'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="px-3 pb-2 flex-1 space-y-2.5 min-h-[120px]">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            canEdit={canEditBoard}
            onClick={() => onEditTask(task)}
          />
        ))}
        {tasks.length === 0 && (
          <div className="h-24 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
            Drop a task here
          </div>
        )}
      </div>

      {canEditBoard && (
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
                className="w-full px-3 py-2 text-sm bg-white border border-indigo-300 rounded-xl shadow-xs focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickAddOpen(false);
                    setQuickTitle('');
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
              onClick={() => setQuickAddOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function KanbanBoard({
  board,
  columns,
  tasks,
  canEditBoard = true,
  memberCount = 1,
  loading,
  onBackToDashboard,
  onOpenAccessPage,
  onToggleStar,
  onMoveTask,
  onOpenAddTask,
  onQuickAddTask,
  onOpenEditTask,
  onAddColumn,
  onRenameColumn,
  onChangeColumnColor,
  onDeleteColumn,
}) {
  const [activeTask, setActiveTask] = useState(null);
  const [viewMode, setViewMode] = useState('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dueFilter, setDueFilter] = useState('all');
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [newColumnColor, setNewColumnColor] = useState('indigo');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const filteredTasks = tasks.filter((t) => {
    if (
      searchQuery.trim() &&
      !t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    ) {
      return false;
    }
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (dueFilter !== 'all') {
      const ds = getDueStatus(t.dueDate, false);
      if (dueFilter === 'overdue' && ds !== 'overdue') return false;
      if (dueFilter === 'due_soon' && ds !== 'due_soon') return false;
    }
    return true;
  });

  const handleDragStart = (event) => {
    if (!canEditBoard) return;
    setActiveTask(tasks.find((t) => t.id === event.active.id) || null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!canEditBoard || !over) return;
    if (!columns.some((c) => c.id === over.id)) return;
    const dragged = tasks.find((t) => t.id === active.id);
    if (dragged && dragged.columnId !== over.id) {
      onMoveTask(dragged.id, over.id);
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

  if (loading) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        <div className="h-8 w-56 bg-slate-200 rounded-lg animate-pulse mb-6" />
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-[300px] shrink-0 h-80 rounded-2xl bg-white border border-slate-200 p-4 space-y-3 animate-pulse"
            >
              <div className="h-5 w-28 bg-slate-200 rounded" />
              <div className="h-20 w-full bg-slate-100 rounded-xl" />
              <div className="h-20 w-full bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="space-y-1">
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
          )}
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {board?.title || 'My Workspace'}
            </h1>
            {board && onToggleStar && (
              <button
                type="button"
                onClick={() => onToggleStar(board.id, !board.isStarred)}
                title={board.isStarred ? 'Unstar board' : 'Star board'}
                className={`p-1 rounded-lg transition-colors cursor-pointer ${
                  board.isStarred
                    ? 'text-amber-400 hover:text-amber-500'
                    : 'text-slate-300 hover:text-amber-400'
                }`}
              >
                <Star
                  className="w-5 h-5"
                  fill={board.isStarred ? 'currentColor' : 'none'}
                />
              </button>
            )}
            <span className="text-xs font-medium text-slate-500 bg-white/80 border border-slate-200 px-2.5 py-0.5 rounded-full">
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
            {!canEditBoard && (
              <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                View only (comments enabled)
              </span>
            )}
          </div>
          {board?.description && (
            <p className="text-sm text-slate-500">{board.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {memberCount > 0 && (
            <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg">
              {memberCount} {memberCount === 1 ? 'member' : 'members'}
            </span>
          )}
          {onOpenAccessPage && (
            <button
              type="button"
              onClick={onOpenAccessPage}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Manage Access
            </button>
          )}
          {canEditBoard && (
            <button
              type="button"
              onClick={() => onOpenAddTask(columns[0]?.id)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create task
            </button>
          )}
        </div>
      </div>

      {/* Empty State when no columns or tasks exist */}
      {columns.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto mt-8 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Your workspace is empty
          </h2>
          <p className="text-sm text-slate-500 mt-1.5 mb-6">
            Create your first column or task to start organizing your work in Supabase.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => onOpenAddTask(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create task
            </button>
            <button
              type="button"
              onClick={() => onAddColumn('To Do', 'indigo')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add column
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 p-2.5 bg-white/95 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-none">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full sm:w-48 pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="all">All Priorities</option>
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              <select
                value={dueFilter}
                onChange={(e) => setDueFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
              >
                <option value="all">Any Due Date</option>
                <option value="overdue">Overdue</option>
                <option value="due_soon">Due Soon (3d)</option>
              </select>
            </div>

            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  viewMode === 'board'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
            </div>
          </div>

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
                    tasks={filteredTasks.filter((t) => t.columnId === column.id)}
                    canEditBoard={canEditBoard}
                    onAddTask={onOpenAddTask}
                    onQuickAddTask={onQuickAddTask}
                    onEditTask={onOpenEditTask}
                    onRenameColumn={onRenameColumn}
                    onChangeColumnColor={onChangeColumnColor}
                    onDeleteColumn={onDeleteColumn}
                  />
                ))}

                {canEditBoard && (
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
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {COLUMN_COLOR_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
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
                            onClick={() => setAddingColumn(false)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddingColumn(true)}
                        className="w-full h-12 rounded-2xl border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-white/70 text-sm font-medium text-slate-500 hover:text-indigo-600 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Column
                      </button>
                    )}
                  </div>
                )}
              </div>

              <DragOverlay>
                {activeTask ? (
                  <div className="w-[285px]">
                    <TaskCardContent task={activeTask} isDragging />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">Task</th>
                      <th className="py-3 px-4">Column</th>
                      <th className="py-3 px-4">Priority</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4 text-right">Links</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredTasks.map((task) => {
                      const col = columns.find((c) => c.id === task.columnId);
                      const colStyle = col ? getColumnStyle(col.color) : null;
                      const priority = PRIORITIES.find((p) => p.id === task.priority);
                      return (
                        <tr
                          key={task.id}
                          onClick={() => onOpenEditTask(task)}
                          className="hover:bg-slate-50 cursor-pointer"
                        >
                          <td className="py-3 px-4 font-medium text-slate-800">
                            {task.title}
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
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {col && colStyle && (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${colStyle.badgeBg}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${colStyle.accent}`} />
                                {col.title}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {priority && (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border ${priority.className}`}
                              >
                                {priority.label}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-600">
                            {task.dueDate ? (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatShortDate(task.dueDate)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td
                            className="py-3 px-4 text-right whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-2.5">
                              {Number(task.commentCount || 0) > 0 && (
                                <span
                                  className="inline-flex items-center gap-1 text-xs text-slate-500"
                                  title="Comments"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  {task.commentCount}
                                </span>
                              )}
                              {task.submissionUrl && (
                                <a
                                  href={task.submissionUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800"
                                  title="Open submission link"
                                >
                                  <Link2 className="w-4 h-4" />
                                </a>
                              )}
                              {task.dueDate && buildGoogleCalendarUrl(task) && (
                                <a
                                  href={buildGoogleCalendarUrl(task)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-slate-400 hover:text-indigo-600"
                                  title="Add to Google Calendar"
                                >
                                  <CalendarPlus className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredTasks.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-slate-400 text-sm">
                          No tasks found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
