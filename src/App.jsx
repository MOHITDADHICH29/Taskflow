import { useState, useRef } from 'react';
import {
  BOARD_ACCENTS,
  INITIAL_BOARDS,
  INITIAL_MEMBERS,
  INITIAL_TASKS,
  createDefaultColumns,
  formatTodayShort,
} from './data/mockData';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import BoardsDashboard from './components/BoardsDashboard';
import CreateBoardModal from './components/CreateBoardModal';
import EditBoardModal from './components/EditBoardModal';
import KanbanBoard from './components/KanbanBoard';
import MembersAccessPage from './components/MembersAccessPage';
import TaskModal from './components/TaskModal';
import Toast from './components/Toast';

export default function App() {
  const [user, setUser] = useState(null);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [boards, setBoards] = useState(INITIAL_BOARDS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [activeBoardId, setActiveBoardId] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' | 'board' | 'access'

  // Modals
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [showEditBoard, setShowEditBoard] = useState(false);
  const [taskModalState, setTaskModalState] = useState(null);

  // Toast
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message });
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  const activeBoard = boards.find((b) => b.id === activeBoardId) || null;
  const activeBoardTasks = activeBoard
    ? tasks.filter((t) => t.boardId === activeBoard.id)
    : [];

  // Derive active board members strictly from live accessList (active entries)
  const activeBoardMembers = activeBoard
    ? (activeBoard.accessList || [])
        .filter((e) => e.status === 'active')
        .map((e) =>
          members.find((m) => m.email.toLowerCase() === e.email.toLowerCase())
        )
        .filter(Boolean)
    : [];

  const openBoard = (boardId) => {
    setActiveBoardId(boardId);
    setCurrentView('board');
  };

  const goToDashboard = () => {
    setActiveBoardId(null);
    setCurrentView('dashboard');
  };

  // Board handlers
  const handleCreateBoard = ({ title, description }) => {
    const newBoard = {
      id: `b-${Date.now()}`,
      title,
      description,
      ownerId: user.id,
      isPrivate: true,
      starred: false,
      theme: 'slate',
      accent: BOARD_ACCENTS[boards.length % BOARD_ACCENTS.length],
      columns: createDefaultColumns(),
      accessList: [
        {
          email: user.email,
          role: 'admin',
          status: 'active',
          addedAt: formatTodayShort(),
        },
      ],
    };
    setBoards((prev) => [newBoard, ...prev]);
    setActiveBoardId(newBoard.id);
    setCurrentView('board');
    showToast(`Board "${title}" created`);
  };

  const handleUpdateBoard = (updates) => {
    if (!activeBoard) return;
    setBoards((prev) =>
      prev.map((b) => (b.id === activeBoard.id ? { ...b, ...updates } : b))
    );
    showToast('Board settings updated');
  };

  const handleToggleStar = (boardId) => {
    setBoards((prev) =>
      prev.map((b) =>
        b.id === boardId ? { ...b, starred: !b.starred } : b
      )
    );
  };

  // Custom Column handlers
  const handleAddColumn = (title, color) => {
    if (!activeBoard) return;
    const newCol = { id: `col-${Date.now()}`, title, color };
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? { ...b, columns: [...(b.columns || []), newCol] }
          : b
      )
    );
    showToast(`Column "${title}" added`);
  };

  const handleRenameColumn = (colId, newTitle) => {
    if (!activeBoard) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? {
              ...b,
              columns: b.columns.map((c) =>
                c.id === colId ? { ...c, title: newTitle } : c
              ),
            }
          : b
      )
    );
    showToast('Column renamed');
  };

  const handleChangeColumnColor = (colId, color) => {
    if (!activeBoard) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? {
              ...b,
              columns: b.columns.map((c) =>
                c.id === colId ? { ...c, color } : c
              ),
            }
          : b
      )
    );
    showToast('Column color updated');
  };

  const handleDeleteColumn = (colId) => {
    if (!activeBoard) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? { ...b, columns: b.columns.filter((c) => c.id !== colId) }
          : b
      )
    );
    setTasks((prev) =>
      prev.filter((t) => !(t.boardId === activeBoard.id && t.status === colId))
    );
    showToast('Column deleted');
  };

  // Access & Members handlers
  const handleGrantAccess = (email, role) => {
    if (!activeBoard) return;
    const cleanEmail = email.trim().toLowerCase();
    const isKnownUser = members.some(
      (m) => m.email.toLowerCase() === cleanEmail
    );
    const newEntry = {
      email: cleanEmail,
      role,
      status: isKnownUser ? 'active' : 'pending',
      addedAt: formatTodayShort(),
    };
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? {
              ...b,
              isPrivate: false,
              accessList: [...(b.accessList || []), newEntry],
            }
          : b
      )
    );
    showToast(
      isKnownUser
        ? `Granted ${role} access to ${cleanEmail}`
        : `Invite sent to ${cleanEmail}`
    );
  };

  const handleUpdateRole = (email, newRole) => {
    if (!activeBoard) return;
    setBoards((prev) =>
      prev.map((b) =>
        b.id === activeBoard.id
          ? {
              ...b,
              accessList: b.accessList.map((e) =>
                e.email.toLowerCase() === email.toLowerCase()
                  ? { ...e, role: newRole }
                  : e
              ),
            }
          : b
      )
    );
    showToast(`Updated role for ${email}`);
  };

  const handleRevokeAccess = (email) => {
    if (!activeBoard) return;
    const revokedMember = members.find(
      (m) => m.email.toLowerCase() === email.toLowerCase()
    );
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id !== activeBoard.id) return b;
        const nextList = b.accessList.filter(
          (e) => e.email.toLowerCase() !== email.toLowerCase()
        );
        return {
          ...b,
          isPrivate: nextList.length <= 1,
          accessList: nextList,
        };
      })
    );
    if (revokedMember) {
      setTasks((prev) =>
        prev.map((t) =>
          t.boardId === activeBoard.id &&
          (t.assigneeIds || []).includes(revokedMember.id)
            ? {
                ...t,
                assigneeIds: t.assigneeIds.filter(
                  (id) => id !== revokedMember.id
                ),
              }
            : t
        )
      );
    }
    showToast(`Revoked access for ${email}`);
  };

  // Task handlers
  const handleMoveTask = (taskId, newStatus) => {
    const colTitle =
      activeBoard?.columns?.find((c) => c.id === newStatus)?.title || newStatus;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
    showToast(`Task moved to ${colTitle}`);
  };

  const handleQuickAddTask = (status, title) => {
    if (!activeBoard) return;
    const newTask = {
      id: `t-${Date.now()}`,
      boardId: activeBoard.id,
      title,
      description: '',
      status,
      assigneeIds: [user.id],
      dueDate: '',
      priority: 'medium',
      labels: [],
      coverColor: '',
      checklist: [],
      comments: [],
    };
    setTasks((prev) => [...prev, newTask]);
    showToast('Task added');
  };

  const handleSaveTask = (payload) => {
    if (payload.id) {
      setTasks((prev) =>
        prev.map((t) => (t.id === payload.id ? { ...t, ...payload } : t))
      );
      showToast('Task updated');
    } else {
      const newTask = {
        ...payload,
        id: `t-${Date.now()}`,
        boardId: activeBoard.id,
      };
      setTasks((prev) => [...prev, newTask]);
      showToast('Task created');
    }
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast('Task deleted');
  };

  if (!user) {
    return (
      <AuthPage
        onLogin={(loggedInUser) => {
          setUser(loggedInUser);
          setCurrentView('dashboard');
          // If this email wasn't in members yet, add it
          setMembers((prev) =>
            prev.some(
              (m) => m.email.toLowerCase() === loggedInUser.email.toLowerCase()
            )
              ? prev
              : [...prev, loggedInUser]
          );
        }}
      />
    );
  }

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar
        user={user}
        onLogout={() => {
          setUser(null);
          setActiveBoardId(null);
          setCurrentView('dashboard');
        }}
        onLogoClick={goToDashboard}
      />

      {currentView === 'dashboard' || !activeBoard ? (
        <BoardsDashboard
          boards={boards}
          tasks={tasks}
          members={members}
          currentUser={user}
          onSelectBoard={openBoard}
          onOpenCreateBoard={() => setShowCreateBoard(true)}
          onToggleStar={handleToggleStar}
        />
      ) : currentView === 'access' ? (
        <MembersAccessPage
          board={activeBoard}
          members={members}
          currentUser={user}
          onBack={() => setCurrentView('board')}
          onGrantAccess={handleGrantAccess}
          onUpdateRole={handleUpdateRole}
          onRevokeAccess={handleRevokeAccess}
        />
      ) : (
        <KanbanBoard
          board={activeBoard}
          tasks={activeBoardTasks}
          members={members}
          boardMembers={activeBoardMembers}
          onBack={goToDashboard}
          onMoveTask={handleMoveTask}
          onOpenAddTask={(status) =>
            setTaskModalState({ mode: 'add', status })
          }
          onQuickAddTask={handleQuickAddTask}
          onOpenEditTask={(task) => setTaskModalState({ mode: 'edit', task })}
          onOpenAccessPage={() => setCurrentView('access')}
          onToggleStar={handleToggleStar}
          onOpenEditBoard={() => setShowEditBoard(true)}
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

      {showEditBoard && activeBoard && (
        <EditBoardModal
          board={activeBoard}
          onClose={() => setShowEditBoard(false)}
          onSave={handleUpdateBoard}
        />
      )}

      {taskModalState && activeBoard && (
        <TaskModal
          task={taskModalState.mode === 'edit' ? taskModalState.task : null}
          defaultStatus={
            taskModalState.status || activeBoard.columns?.[0]?.id || 'todo'
          }
          columns={activeBoard.columns}
          boardMembers={activeBoardMembers}
          currentUser={user}
          onClose={() => setTaskModalState(null)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
