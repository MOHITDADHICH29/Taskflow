import { LayoutGrid, LogOut, Moon, Sun, Plus } from 'lucide-react';

export default function Navbar({
  user,
  boards = [],
  activeBoardId,
  onSelectBoard,
  onOpenCreateBoard,
  darkMode,
  onToggleDarkMode,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              TaskFlow
            </span>
          </div>

          {boards.length > 0 && (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-slate-300 hidden sm:inline">/</span>
              <select
                value={activeBoardId || ''}
                onChange={(e) => onSelectBoard(e.target.value)}
                className="max-w-[160px] sm:max-w-[220px] px-2.5 py-1.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg focus:outline-none truncate cursor-pointer"
                aria-label="Switch board"
              >
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onOpenCreateBoard}
                title="Create new board"
                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0"
              title={user.name}
            >
              {user.initials}
            </div>
            <div className="hidden md:flex flex-col leading-tight">
              <span className="text-sm font-medium text-slate-800">
                {user.name}
              </span>
              <span className="text-xs text-slate-500">{user.email}</span>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
