import { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  isSupabaseConfigured,
  missingEnvVars,
  supabase,
} from './lib/supabase';
import {
  BOARD_SELECT,
  COLUMN_SELECT,
  TASK_SELECT,
  mapBoardFromDb,
  mapColumnFromDb,
  mapTaskFromDb,
  mapTaskToDb,
} from './lib/mappers';
import { getUserProfile } from './lib/constants';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import BoardsDashboard from './components/BoardsDashboard';
import KanbanBoard from './components/KanbanBoard';
import MembersAccessPage from './components/MembersAccessPage';
import TaskModal from './components/TaskModal';
import CreateBoardModal from './components/CreateBoardModal';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  const [boards, setBoards] = useState([]);
  const [boardStats, setBoardStats] = useState({});
  const [activeBoardId, setActiveBoardId] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'board' | 'access'
  const [boardsLoading, setBoardsLoading] = useState(false);

  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [taskModalState, setTaskModalState] = useState(null);

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('taskflow-dark-mode') === 'true';
    } catch {
      return false;
    }
  });

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('taskflow-dark-mode', String(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return undefined;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) showToast(error.message);
      setSession(data?.session || null);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession((prevSession) => {
          const prevUserId = prevSession?.user?.id || null;
          const nextUserId = nextSession?.user?.id || null;
          if (event === 'SIGNED_OUT' || prevUserId !== nextUserId) {
            setBoards([]);
            setBoardStats({});
            setActiveBoardId(null);
            setCurrentView('dashboard');
            setColumns([]);
            setTasks([]);
            setTaskModalState(null);
          }
          return nextSession;
        });
        if (event === 'PASSWORD_RECOVERY') setIsRecoveryMode(true);
        if (event === 'SIGNED_OUT') setIsRecoveryMode(false);
      }
    );
    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [showToast]);

  const user = session?.user || null;

  const fetchBoards = useCallback(async () => {
    if (!supabase || !user) return;
    setBoardsLoading(true);
    try {
      const { data, error } = await supabase
        .from('boards')
        .select(BOARD_SELECT)
        .order('created_at', { ascending: true });
      if (error) throw error;
      const list = (data || []).map(mapBoardFromDb);
      setBoards(list);

      if (list.length > 0) {
        const boardIds = list.map((b) => b.id);
        const [membersRes, tasksRes, colsRes] = await Promise.all([
          supabase
            .from('board_members')
            .select('board_id, user_id, role')
            .in('board_id', boardIds),
          supabase
            .from('tasks')
            .select('board_id, column_id')
            .in('board_id', boardIds),
          supabase
            .from('board_columns')
            .select('id, board_id, title')
            .in('board_id', boardIds),
        ]);

        const doneColIds = new Set(
          (colsRes.data || [])
            .filter((c) => /done|complete/i.test(c.title || ''))
            .map((c) => c.id)
        );

        const nextStats = {};
        for (const b of list) {
          const bMembers = (membersRes.data || []).filter((m) => m.board_id === b.id);
          const bTasks = (tasksRes.data || []).filter((t) => t.board_id === b.id);
          const myMember = bMembers.find((m) => m.user_id === user.id);
          const initials = bMembers.map((m) =>
            m.user_id === user.id
              ? (user.email || 'U').slice(0, 2).toUpperCase()
              : m.user_id.slice(0, 2).toUpperCase()
          );
          nextStats[b.id] = {
            memberCount: Math.max(1, bMembers.length),
            memberInitials: initials.length > 0 ? initials : [(user.email || 'U').slice(0, 2).toUpperCase()],
            userRole: myMember?.role || (b.ownerId === user.id ? 'owner' : 'member'),
            totalTasks: bTasks.length,
            doneTasks: bTasks.filter((t) => doneColIds.has(t.column_id)).length,
          };
        }
        setBoardStats(nextStats);
      }
    } catch (err) {
      showToast(err?.message || 'Failed to load boards');
    } finally {
      setBoardsLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (user && !isRecoveryMode) {
      fetchBoards();
    }
  }, [user, isRecoveryMode, fetchBoards]);

  const fetchBoardData = useCallback(async () => {
    if (!supabase || !user || !activeBoardId) {
      setColumns([]);
      setTasks([]);
      return;
    }
    setDataLoading(true);
    try {
      const [colsRes, tasksRes] = await Promise.all([
        supabase
          .from('board_columns')
          .select(COLUMN_SELECT)
          .eq('board_id', activeBoardId)
          .order('position', { ascending: true }),
        supabase
          .from('tasks')
          .select(TASK_SELECT)
          .eq('board_id', activeBoardId)
          .order('position', { ascending: true })
          .order('created_at', { ascending: true }),
      ]);
      if (colsRes.error) throw colsRes.error;
      if (tasksRes.error) throw tasksRes.error;

      const taskRows = tasksRes.data || [];
      let countMap = {};
      if (taskRows.length > 0) {
        const { data: commentsData } = await supabase
          .from('task_comments')
          .select('task_id')
          .eq('board_id', activeBoardId);
        if (commentsData) {
          for (const c of commentsData) {
            countMap[c.task_id] = (countMap[c.task_id] || 0) + 1;
          }
        }
      }

      setColumns((colsRes.data || []).map(mapColumnFromDb));
      setTasks(taskRows.map((row) => mapTaskFromDb(row, countMap[row.id] || 0)));
    } catch (err) {
      showToast(err?.message || 'Failed to load board data');
    } finally {
      setDataLoading(false);
    }
  }, [user, activeBoardId, showToast]);

  const handleSelectBoard = useCallback((nextBoardId) => {
    setTaskModalState(null);
    setColumns([]);
    setTasks([]);
    setActiveBoardId(nextBoardId);
    setCurrentView(nextBoardId ? 'board' : 'dashboard');
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setTaskModalState(null);
    setCurrentView('dashboard');
    fetchBoards();
  }, [fetchBoards]);

  const handleToggleStar = useCallback(
    async (boardId, nextStarred) => {
      setBoards((prev) =>
        prev.map((b) => (b.id === boardId ? { ...b, isStarred: nextStarred } : b))
      );
      const { error } = await supabase
        .from('boards')
        .update({ is_starred: nextStarred })
        .eq('id', boardId);
      if (error) {
        // Fallback silently if is_starred column isn't added yet, but notify user
        showToast(error.message);
      }
    },
    [showToast]
  );

  const activeBoard = boards.find((b) => b.id === activeBoardId) || null;
  const currentUserRole = (
    activeBoard && user?.id
      ? boardStats[activeBoard.id]?.userRole || ''
      : ''
  ).toLowerCase();
  const isOwner = Boolean(activeBoard && user?.id && activeBoard.ownerId === user.id);
  const canEditBoard = Boolean(
    user?.id &&
      activeBoardId &&
      activeBoard &&
      (isOwner || currentUserRole === 'owner' || currentUserRole === 'editor')
  );

  useEffect(() => {
    if (activeBoardId && user?.id) {
      console.debug('[TaskFlow RBAC]', {
        activeBoardId,
        currentUserRole: currentUserRole || (isOwner ? 'owner' : 'unknown'),
        canEditBoard,
      });
    }
  }, [activeBoardId, user?.id, currentUserRole, isOwner, canEditBoard]);

  useEffect(() => {
    if (user && !isRecoveryMode && activeBoardId && currentView === 'board') {
      fetchBoardData();
    }
  }, [user, isRecoveryMode, activeBoardId, currentView, fetchBoardData]);

  // --- Conditional early returns (all hooks strictly above) ---

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 shadow-sm p-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-semibold text-slate-900">
            Supabase Configuration Missing
          </h1>
          <ul className="mt-4 space-y-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 text-rose-700">
            {missingEnvVars.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 space-y-4 animate-pulse">
          <div className="h-6 w-32 bg-slate-200 rounded mx-auto" />
          <div className="h-10 w-full bg-slate-100 rounded-lg" />
          <div className="h-10 w-full bg-slate-100 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!user || isRecoveryMode) {
    return (
      <AuthPage
        isRecoveryMode={isRecoveryMode}
        onRecoveryComplete={() => setIsRecoveryMode(false)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />
    );
  }

  const userProfile = getUserProfile(user);

  const handleCreateBoard = async ({ title, description }) => {
    const { data, error } = await supabase
      .from('boards')
      .insert({
        title: title.trim(),
        description: (description || '').trim(),
        owner_id: user.id,
      })
      .select(BOARD_SELECT)
      .single();
    if (error) {
      showToast(error.message);
      return;
    }
    const created = mapBoardFromDb(data);
    setBoards((prev) => [...prev, created]);
    setBoardStats((prev) => ({
      ...prev,
      [created.id]: {
        memberCount: 1,
        memberInitials: [userProfile.initials],
        userRole: 'owner',
        totalTasks: 0,
        doneTasks: 0,
      },
    }));
    setActiveBoardId(created.id);
    setCurrentView('board');
    showToast(`Board "${created.title}" created`);
  };

  const handleAddColumn = async (title) => {
    if (!activeBoardId) return;
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    const { data, error } = await supabase
      .from('board_columns')
      .insert({
        board_id: activeBoardId,
        title: title.trim(),
        position: columns.length,
      })
      .select(COLUMN_SELECT)
      .single();
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) => [...prev, mapColumnFromDb(data)]);
    showToast(`Column "${title}" created`);
  };

  const handleRenameColumn = async (colId, newTitle) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    const { data, error } = await supabase
      .from('board_columns')
      .update({ title: newTitle.trim() })
      .eq('id', colId)
      .select(COLUMN_SELECT)
      .single();
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) =>
      prev.map((c) => (c.id === colId ? mapColumnFromDb(data) : c))
    );
    showToast('Column renamed');
  };

  const handleChangeColumnColor = (colId, color) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    setColumns((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, color } : c))
    );
  };

  const handleDeleteColumn = async (colId) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    const { error } = await supabase
      .from('board_columns')
      .delete()
      .eq('id', colId);
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) => prev.filter((c) => c.id !== colId));
    setTasks((prev) => prev.filter((t) => t.columnId !== colId));
    showToast('Column deleted');
  };

  const ensureColumnId = async (preferredId) => {
    if (preferredId) return preferredId;
    if (columns.length > 0) return columns[0].id;
    const { data, error } = await supabase
      .from('board_columns')
      .insert({
        board_id: activeBoardId,
        title: 'To Do',
        position: 0,
      })
      .select(COLUMN_SELECT)
      .single();
    if (error) throw error;
    const mapped = mapColumnFromDb(data);
    setColumns([mapped]);
    return mapped.id;
  };

  const handleMoveTask = async (taskId, targetColumnId) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    if (!columns.some((c) => c.id === targetColumnId)) {
      showToast(`Invalid column_id (${targetColumnId}) for active board`);
      return;
    }
    const prevTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, columnId: targetColumnId } : t))
    );
    const { error } = await supabase
      .from('tasks')
      .update({ column_id: targetColumnId })
      .eq('id', taskId)
      .eq('board_id', activeBoardId)
      .select(TASK_SELECT)
      .single();
    if (error) {
      console.error('Task move failed:', { taskId, board_id: activeBoardId, column_id: targetColumnId, error });
      setTasks(prevTasks);
      showToast(`Move failed (${error.code || 'error'}): ${error.message}`);
      return;
    }
    const colTitle = columns.find((c) => c.id === targetColumnId)?.title;
    showToast(colTitle ? `Moved to ${colTitle}` : 'Task moved');
  };

  const handleQuickAddTask = async (columnId, title) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    if (!columns.some((c) => c.id === columnId)) {
      showToast('Please select a valid column before creating a task.');
      return;
    }
    const colTaskCount = tasks.filter((t) => t.columnId === columnId).length;
    const { data, error } = await supabase
      .from('tasks')
      .insert(
        mapTaskToDb(
          { title, description: '', dueDate: null, priority: 'medium', submissionUrl: null },
          activeBoardId,
          columnId,
          colTaskCount
        )
      )
      .select(TASK_SELECT)
      .single();
    if (error) {
      console.error('Quick add task failed:', { board_id: activeBoardId, column_id: columnId, error });
      showToast(`Create failed (${error.code || 'error'}): ${error.message}`);
      return;
    }
    setTasks((prev) => [...prev, mapTaskFromDb(data, 0)]);
    showToast('Task added');
  };

  const handleSaveTask = async (payload) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    let resolvedColumnId = null;
    try {
      resolvedColumnId = await ensureColumnId(
        columns.some((c) => c.id === payload.columnId) ? payload.columnId : null
      );
      const existingPos = payload.id
        ? tasks.find((t) => t.id === payload.id)?.position ?? 0
        : tasks.filter((t) => t.columnId === resolvedColumnId).length;
      const dbPayload = mapTaskToDb(
        payload,
        activeBoardId,
        resolvedColumnId,
        existingPos
      );

      if (payload.id) {
        const { data, error } = await supabase
          .from('tasks')
          .update(dbPayload)
          .eq('id', payload.id)
          .eq('board_id', activeBoardId)
          .select(TASK_SELECT)
          .single();
        if (error) throw error;
        setTasks((prev) =>
          prev.map((t) =>
            t.id === payload.id ? mapTaskFromDb(data, t.commentCount) : t
          )
        );
        showToast('Task updated');
      } else {
        const { data, error } = await supabase
          .from('tasks')
          .insert(dbPayload)
          .select(TASK_SELECT)
          .single();
        if (error) throw error;
        setTasks((prev) => [...prev, mapTaskFromDb(data, 0)]);
        showToast('Task created');
      }
    } catch (err) {
      console.error('Save task failed:', {
        board_id: activeBoardId,
        column_id: resolvedColumnId,
        error: err,
      });
      showToast(
        `${err?.code ? `[${err.code}] ` : ''}${err?.message || 'Failed to save task'}`
      );
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!canEditBoard) {
      showToast('Viewers can only comment on tasks');
      return;
    }
    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) {
      showToast(error.message);
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast('Task deleted');
  };

  const handleCommentCountChange = (taskId, nextCount) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, commentCount: nextCount } : t))
    );
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen">
        <Navbar
          user={userProfile}
          boards={boards}
          activeBoardId={currentView === 'dashboard' ? '' : activeBoardId}
          onSelectBoard={handleSelectBoard}
          onOpenCreateBoard={() => setShowCreateBoard(true)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          onLogout={() => supabase.auth.signOut()}
        />

        {currentView === 'dashboard' || !activeBoard ? (
          boardsLoading ? (
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
              <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse mb-6" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-48 rounded-xl bg-white border border-slate-200 p-5 animate-pulse"
                  />
                ))}
              </div>
            </main>
          ) : (
            <BoardsDashboard
              boards={boards}
              boardStats={boardStats}
              currentUser={userProfile}
              onSelectBoard={handleSelectBoard}
              onOpenCreateBoard={() => setShowCreateBoard(true)}
              onToggleStar={handleToggleStar}
            />
          )
        ) : currentView === 'access' ? (
          <MembersAccessPage
            board={activeBoard}
            currentUser={userProfile}
            onBack={() => setCurrentView('board')}
            onMembersChanged={(bId, count) =>
              setBoardStats((prev) => ({
                ...prev,
                [bId]: { ...(prev[bId] || {}), memberCount: count },
              }))
            }
          />
        ) : (
          <KanbanBoard
            board={activeBoard}
            columns={columns}
            tasks={tasks}
            canEditBoard={canEditBoard}
            memberCount={boardStats[activeBoard.id]?.memberCount || 1}
            loading={dataLoading}
            onBackToDashboard={handleBackToDashboard}
            onOpenAccessPage={() => setCurrentView('access')}
            onToggleStar={handleToggleStar}
            onMoveTask={handleMoveTask}
            onOpenAddTask={(colId) =>
              setTaskModalState({ mode: 'add', columnId: colId })
            }
            onQuickAddTask={handleQuickAddTask}
            onOpenEditTask={(task) => setTaskModalState({ mode: 'edit', task })}
            onAddColumn={handleAddColumn}
            onRenameColumn={handleRenameColumn}
            onChangeColumnColor={handleChangeColumnColor}
            onDeleteColumn={handleDeleteColumn}
          />
        )}

        {showCreateBoard && (
          <CreateBoardModal
            onClose={() => setShowCreateBoard(false)}
            onCreate={handleCreateBoard}
          />
        )}

        {taskModalState && (
          <TaskModal
            task={taskModalState.mode === 'edit' ? taskModalState.task : null}
            boardId={activeBoardId}
            defaultColumnId={taskModalState.columnId}
            columns={columns}
            canEdit={canEditBoard}
            currentUserId={user.id}
            currentUserEmail={user.email}
            onClose={() => setTaskModalState(null)}
            onSave={handleSaveTask}
            onDelete={handleDeleteTask}
            onCommentCountChange={handleCommentCountChange}
          />
        )}

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </ErrorBoundary>
  );
}
