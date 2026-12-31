import { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  isSupabaseConfigured,
  missingEnvVars,
  supabase,
} from './lib/supabase';
import { getUserProfile } from './lib/constants';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import Toast from './components/Toast';

function mapTaskFromDb(row) {
  return {
    id: row.id,
    columnId: row.column_id,
    title: row.title,
    description: row.description || '',
    dueDate: row.due_date || '',
    priority: row.priority || 'medium',
    labels: row.labels || [],
    coverColor: row.cover_color || '',
    submissionUrl: row.submission_url || '',
    checklist: row.checklist || [],
    comments: row.comments || [],
  };
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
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
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('taskflow-dark-mode', String(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Listen to Supabase auth state
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return undefined;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data?.session || null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession(nextSession);
        if (event === 'PASSWORD_RECOVERY') {
          setIsRecoveryMode(true);
        }
        if (event === 'SIGNED_OUT') {
          setColumns([]);
          setTasks([]);
          setIsRecoveryMode(false);
        }
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const user = session?.user || null;

  const fetchBoardData = useCallback(async () => {
    if (!supabase || !user) return;
    setDataLoading(true);
    try {
      const [colsRes, tasksRes] = await Promise.all([
        supabase
          .from('board_columns')
          .select('id, title, color, position')
          .eq('user_id', user.id)
          .order('position', { ascending: true }),
        supabase
          .from('tasks')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true }),
      ]);

      if (colsRes.error) throw colsRes.error;
      if (tasksRes.error) throw tasksRes.error;

      setColumns(colsRes.data || []);
      setTasks((tasksRes.data || []).map(mapTaskFromDb));
    } catch (err) {
      showToast(err?.message || 'Failed to load workspace data');
    } finally {
      setDataLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (user && !isRecoveryMode) {
      fetchBoardData();
    }
  }, [user, isRecoveryMode, fetchBoardData]);

  // Explicit configuration error when env vars are missing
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
          <p className="text-sm text-slate-600 mt-2">
            TaskFlow requires real Supabase credentials to run. Please set the
            following environment variables:
          </p>
          <ul className="mt-4 space-y-1 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg p-3 text-rose-700">
            {missingEnvVars.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // Loading skeleton while checking auth session
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 space-y-4 animate-pulse">
          <div className="h-6 w-32 bg-slate-200 rounded mx-auto" />
          <div className="h-10 w-full bg-slate-100 rounded-lg" />
          <div className="h-10 w-full bg-slate-100 rounded-lg" />
          <div className="h-10 w-full bg-indigo-100 rounded-lg" />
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

  // Column mutations
  const handleAddColumn = async (title, color) => {
    const position = columns.length;
    const { data, error } = await supabase
      .from('board_columns')
      .insert({ user_id: user.id, title, color, position })
      .select()
      .single();
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) => [...prev, data]);
    showToast(`Column "${title}" created`);
  };

  const handleRenameColumn = async (colId, newTitle) => {
    const { error } = await supabase
      .from('board_columns')
      .update({ title: newTitle })
      .eq('id', colId)
      .eq('user_id', user.id);
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, title: newTitle } : c))
    );
    showToast('Column renamed');
  };

  const handleChangeColumnColor = async (colId, color) => {
    const { error } = await supabase
      .from('board_columns')
      .update({ color })
      .eq('id', colId)
      .eq('user_id', user.id);
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) =>
      prev.map((c) => (c.id === colId ? { ...c, color } : c))
    );
  };

  const handleDeleteColumn = async (colId) => {
    const { error } = await supabase
      .from('board_columns')
      .delete()
      .eq('id', colId)
      .eq('user_id', user.id);
    if (error) {
      showToast(error.message);
      return;
    }
    setColumns((prev) => prev.filter((c) => c.id !== colId));
    setTasks((prev) => prev.filter((t) => t.columnId !== colId));
    showToast('Column deleted');
  };

  // Task mutations
  const ensureColumnId = async (preferredId) => {
    if (preferredId) return preferredId;
    if (columns.length > 0) return columns[0].id;
    const { data, error } = await supabase
      .from('board_columns')
      .insert({ user_id: user.id, title: 'To Do', color: 'indigo', position: 0 })
      .select()
      .single();
    if (error) throw error;
    setColumns([data]);
    return data.id;
  };

  const handleMoveTask = async (taskId, targetColumnId) => {
    const prevTasks = tasks;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, columnId: targetColumnId } : t))
    );
    const { error } = await supabase
      .from('tasks')
      .update({ column_id: targetColumnId })
      .eq('id', taskId)
      .eq('user_id', user.id);
    if (error) {
      setTasks(prevTasks);
      showToast(error.message);
      return;
    }
    const colTitle = columns.find((c) => c.id === targetColumnId)?.title;
    showToast(colTitle ? `Moved to ${colTitle}` : 'Task moved');
  };

  const handleQuickAddTask = async (columnId, title) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        column_id: columnId,
        title,
        priority: 'medium',
      })
      .select()
      .single();
    if (error) {
      showToast(error.message);
      return;
    }
    setTasks((prev) => [...prev, mapTaskFromDb(data)]);
    showToast('Task added');
  };

  const handleSaveTask = async (payload) => {
    try {
      const resolvedColumnId = await ensureColumnId(payload.columnId);
      const dbPayload = {
        user_id: user.id,
        column_id: resolvedColumnId,
        title: payload.title,
        description: payload.description,
        due_date: payload.dueDate || null,
        priority: payload.priority,
        labels: payload.labels,
        cover_color: payload.coverColor,
        submission_url: payload.submissionUrl || null,
        checklist: payload.checklist,
      };

      if (payload.id) {
        const { data, error } = await supabase
          .from('tasks')
          .update(dbPayload)
          .eq('id', payload.id)
          .eq('user_id', user.id)
          .select()
          .single();
        if (error) throw error;
        setTasks((prev) =>
          prev.map((t) => (t.id === payload.id ? mapTaskFromDb(data) : t))
        );
        showToast('Task updated');
      } else {
        const { data, error } = await supabase
          .from('tasks')
          .insert(dbPayload)
          .select()
          .single();
        if (error) throw error;
        setTasks((prev) => [...prev, mapTaskFromDb(data)]);
        showToast('Task created');
      }
    } catch (err) {
      showToast(err?.message || 'Failed to save task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', user.id);
    if (error) {
      showToast(error.message);
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast('Task deleted');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen">
      <Navbar
        user={getUserProfile(user)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onLogout={handleLogout}
        onLogoClick={() => {}}
      />

      <KanbanBoard
        columns={columns}
        tasks={tasks}
        loading={dataLoading}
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

      {taskModalState && (
        <TaskModal
          task={taskModalState.mode === 'edit' ? taskModalState.task : null}
          defaultColumnId={taskModalState.columnId}
          columns={columns}
          onClose={() => setTaskModalState(null)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
