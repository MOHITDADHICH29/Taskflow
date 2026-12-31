import { useState } from 'react';
import {
  Plus,
  Lock,
  Users,
  CheckSquare,
  ArrowUpRight,
  Search,
  Star,
} from 'lucide-react';
import { BOARD_ROLES } from '../data/mockData';

function BoardCard({
  board,
  boardTasks,
  members,
  currentUser,
  onSelectBoard,
  onToggleStar,
}) {
  const getMember = (id) => members.find((m) => m.id === id);
  const owner = getMember(board.ownerId);
  const isSharedWithMe = board.ownerId !== currentUser.id;
  const userEntry = (board.accessList || []).find(
    (e) => e.email.toLowerCase() === currentUser.email.toLowerCase()
  );
  const roleMeta = userEntry
    ? BOARD_ROLES.find((r) => r.id === userEntry.role)
    : null;

  const activeEmails = (board.accessList || [])
    .filter((e) => e.status === 'active')
    .map((e) => e.email.toLowerCase());
  const boardMembers = members.filter((m) =>
    activeEmails.includes(m.email.toLowerCase())
  );
  const visibleMembers = boardMembers.slice(0, 4);
  const extraCount = Math.max(0, (board.accessList || []).length - visibleMembers.length);

  const totalCount = boardTasks.length;
  const completedCount = boardTasks.filter((t) => t.status === 'completed').length;
  const progress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectBoard(board.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectBoard(board.id);
        }
      }}
      className="group text-left bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
    >
      <div className={`h-2 w-full bg-gradient-to-r ${board.accent}`} />

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
            {board.title}
          </h3>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar(board.id);
              }}
              title={board.starred ? 'Unstar board' : 'Star board'}
              className={`p-1 rounded-md transition-colors cursor-pointer ${
                board.starred
                  ? 'text-amber-400 hover:text-amber-500'
                  : 'text-slate-300 hover:text-amber-400 opacity-0 group-hover:opacity-100'
              }`}
            >
              <Star
                className="w-4 h-4"
                fill={board.starred ? 'currentColor' : 'none'}
              />
            </button>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
          </div>
        </div>

        {/* Shared by badge */}
        {isSharedWithMe && owner && (
          <div className="mt-1.5 flex items-center flex-wrap gap-2">
            <span className="text-xs text-slate-500">
              Shared by{' '}
              <span className="font-medium text-slate-700">{owner.name}</span>
            </span>
            {roleMeta && (
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${roleMeta.badgeClass}`}
              >
                {roleMeta.label}
              </span>
            )}
          </div>
        )}

        {board.description && (
          <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">
            {board.description}
          </p>
        )}

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1.5">
            <span>Progress</span>
            <span>
              {completedCount}/{totalCount} done ({progress}%)
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
              {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                board.isPrivate
                  ? 'bg-slate-100 text-slate-600'
                  : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              {board.isPrivate ? (
                <>
                  <Lock className="w-3 h-3" /> Private
                </>
              ) : (
                <>
                  <Users className="w-3 h-3" /> Shared
                </>
              )}
            </span>
          </div>

          <div className="flex items-center -space-x-2">
            {visibleMembers.map((m) => (
              <div
                key={m.id}
                title={m.name}
                className={`w-7 h-7 rounded-full ${m.color} text-white text-[11px] font-semibold flex items-center justify-center ring-2 ring-white`}
              >
                {m.initials}
              </div>
            ))}
            {extraCount > 0 && (
              <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold flex items-center justify-center ring-2 ring-white">
                +{extraCount}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BoardsDashboard({
  boards,
  tasks,
  members,
  currentUser,
  onSelectBoard,
  onOpenCreateBoard,
  onToggleStar,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'my' | 'shared' | 'all'

  const userEmail = currentUser.email.toLowerCase();

  const myBoards = boards.filter((b) => b.ownerId === currentUser.id);
  const sharedBoards = boards.filter(
    (b) =>
      b.ownerId !== currentUser.id &&
      (b.accessList || []).some((e) => e.email.toLowerCase() === userEmail)
  );
  const accessibleBoards = [...myBoards, ...sharedBoards];

  const baseBoards =
    activeTab === 'my'
      ? myBoards
      : activeTab === 'shared'
      ? sharedBoards
      : accessibleBoards;

  const q = searchQuery.trim().toLowerCase();
  const filteredBoards = q
    ? baseBoards.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          (b.description || '').toLowerCase().includes(q)
      )
    : baseBoards;

  const starredBoards = filteredBoards.filter((b) => b.starred);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Project Boards
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Signed in as <span className="font-medium text-slate-700">{currentUser.email}</span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search boards..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={onOpenCreateBoard}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create New Board
          </button>
        </div>
      </div>

      {/* Tabs: All Boards / My Boards / Shared with Me */}
      <div className="flex items-center gap-2 mb-7 border-b border-slate-200 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'all'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          All Boards{' '}
          <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {accessibleBoards.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('my')}
          className={`px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'my'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My Boards{' '}
          <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {myBoards.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('shared')}
          className={`px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'shared'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Shared with Me{' '}
          <span className="ml-1 text-xs px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
            {sharedBoards.length}
          </span>
        </button>
      </div>

      {/* Starred Boards */}
      {starredBoards.length > 0 && (
        <section className="mb-9">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
              Starred Boards
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {starredBoards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                boardTasks={tasks.filter((t) => t.boardId === board.id)}
                members={members}
                currentUser={currentUser}
                onSelectBoard={onSelectBoard}
                onToggleStar={onToggleStar}
              />
            ))}
          </div>
        </section>
      )}

      {/* Main Boards Grid */}
      <section>
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">
          {activeTab === 'my'
            ? 'My Boards'
            : activeTab === 'shared'
            ? 'Shared with Me'
            : 'All Accessible Boards'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBoards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              boardTasks={tasks.filter((t) => t.boardId === board.id)}
              members={members}
              currentUser={currentUser}
              onSelectBoard={onSelectBoard}
              onToggleStar={onToggleStar}
            />
          ))}

          {activeTab !== 'shared' && (
            <button
              type="button"
              onClick={onOpenCreateBoard}
              className="min-h-[196px] rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-indigo-600 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium">+ Create New Board</span>
            </button>
          )}
        </div>

        {filteredBoards.length === 0 && (
          <div className="mt-4 bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            {activeTab === 'shared'
              ? 'No boards are currently shared with this email.'
              : `No boards match "${searchQuery}".`}
          </div>
        )}
      </section>
    </main>
  );
}
