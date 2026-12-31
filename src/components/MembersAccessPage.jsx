import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  UserPlus,
  Shield,
  Trash2,
  Crown,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatSafeTimestamp } from '../lib/constants';

const ROLES = [
  { id: 'editor', label: 'Editor', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'viewer', label: 'Viewer', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200' },
];

export default function MembersAccessPage({
  board,
  currentUser,
  onBack,
  onMembersChanged,
}) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userIdInput, setUserIdInput] = useState('');
  const [role, setRole] = useState('editor');
  const [busy, setBusy] = useState(false);

  const isOwner = currentUser?.id === board?.ownerId;

  const loadMembers = async () => {
    if (!board?.id || !supabase) return;
    setLoading(true);
    setError('');
    const { data, error: err } = await supabase
      .from('board_members')
      .select('board_id, user_id, role, added_at')
      .eq('board_id', board.id)
      .order('added_at', { ascending: true });
    if (err) {
      setError(err.message);
    } else {
      setMembers(data || []);
      onMembersChanged?.(board.id, (data || []).length);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, [board?.id]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    const targetId = userIdInput.trim();
    if (!targetId) return;
    setBusy(true);
    setError('');
    const { error: err } = await supabase.from('board_members').insert({
      board_id: board.id,
      user_id: targetId,
      role,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setUserIdInput('');
    setRole('editor');
    await loadMembers();
  };

  const handleUpdateRole = async (targetUserId, newRole) => {
    setError('');
    const { error: err } = await supabase
      .from('board_members')
      .update({ role: newRole })
      .eq('board_id', board.id)
      .eq('user_id', targetUserId);
    if (err) {
      setError(err.message);
      return;
    }
    await loadMembers();
  };

  const handleRemoveMember = async (targetUserId) => {
    setError('');
    const { error: err } = await supabase
      .from('board_members')
      .delete()
      .eq('board_id', board.id)
      .eq('user_id', targetUserId);
    if (err) {
      setError(err.message);
      return;
    }
    await loadMembers();
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Board
      </button>

      <div className="mb-7">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Members &amp; Access
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage access for{' '}
          <span className="font-medium text-slate-700">{board.title}</span>.
        </p>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {isOwner ? (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-800">
              Add Member by User UUID
            </h2>
          </div>
          <form onSubmit={handleAddMember} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              required
              value={userIdInput}
              onChange={(e) => setUserIdInput(e.target.value)}
              placeholder="Supabase Auth User UUID (e.g. 550e8400-e29b-...)"
              className="flex-1 px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none"
            >
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg shadow-xs shrink-0 cursor-pointer"
            >
              <Shield className="w-4 h-4" />
              Grant Access
            </button>
          </form>
        </section>
      ) : (
        <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600">
          <Shield className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            Only the board owner can grant access, change roles, or remove members.
          </span>
        </div>
      )}

      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Access List ({members.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading members...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Member</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Date Added</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {members.map((m) => {
                  const isRowOwner = m.user_id === board.ownerId || m.role === 'owner';
                  const isSelf = m.user_id === currentUser.id;
                  const initials = isSelf
                    ? (currentUser.email || 'U').slice(0, 2).toUpperCase()
                    : m.user_id.slice(0, 2).toUpperCase();
                  return (
                    <tr key={m.user_id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-slate-800 truncate">
                                {isSelf ? currentUser.email : m.user_id}
                              </span>
                              {isRowOwner && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                  <Crown className="w-3 h-3" />
                                  Owner
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Active
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isRowOwner ? (
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 border border-violet-200">
                            Owner
                          </span>
                        ) : isOwner ? (
                          <select
                            value={m.role}
                            onChange={(e) => handleUpdateRole(m.user_id, e.target.value)}
                            className="text-xs font-medium px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg cursor-pointer"
                          >
                            {ROLES.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 border border-slate-200 capitalize">
                            {m.role}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                        {formatSafeTimestamp(m.added_at) || '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {isRowOwner || !isOwner ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(m.user_id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
