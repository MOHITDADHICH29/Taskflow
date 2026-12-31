import { useState } from 'react';
import {
  ArrowLeft,
  UserPlus,
  Mail,
  Shield,
  Trash2,
  Clock,
  Crown,
} from 'lucide-react';
import { BOARD_ROLES } from '../data/mockData';

export default function MembersAccessPage({
  board,
  members,
  currentUser,
  onBack,
  onGrantAccess,
  onUpdateRole,
  onRevokeAccess,
}) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [error, setError] = useState('');

  const owner = members.find((m) => m.id === board.ownerId);
  const isCurrentUserAdmin = currentUser?.id === board.ownerId;
  const assignableRoles = BOARD_ROLES.filter((r) => r.id !== 'admin');
  const accessList = board.accessList || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (accessList.some((entry) => entry.email.toLowerCase() === cleanEmail)) {
      setError('This email already has access or a pending invite.');
      return;
    }
    onGrantAccess(cleanEmail, role);
    setEmail('');
    setRole('editor');
    setError('');
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Back Header */}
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
          Manage who can view, edit, or administer{' '}
          <span className="font-medium text-slate-700">{board.title}</span>.
        </p>
      </div>

      {/* Grant Access Card (Admin/Owner only) */}
      {isCurrentUserAdmin ? (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-800">
              Grant Access
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="teammate@company.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {assignableRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors shrink-0 cursor-pointer"
              >
                <Shield className="w-4 h-4" />
                Grant Access
              </button>
            </div>
            {error && <p className="text-xs text-rose-600">{error}</p>}
          </form>
        </section>
      ) : (
        <div className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600">
          <Shield className="w-4 h-4 text-slate-400 shrink-0" />
          <span>
            Only the board owner (<span className="font-semibold text-slate-800">{owner?.name || 'Admin'}</span>) has Admin access and can grant access, change roles, or revoke members.
          </span>
        </div>
      )}

      {/* Active Members & Pending Invites List */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Access List ({accessList.length})
          </h2>
          <span className="text-xs text-slate-400">
            Changes sync immediately across dashboard &amp; assignee lists
          </span>
        </div>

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
              {accessList.map((entry) => {
                const matchedMember = members.find(
                  (m) => m.email.toLowerCase() === entry.email.toLowerCase()
                );
                const isOwner =
                  owner &&
                  owner.email.toLowerCase() === entry.email.toLowerCase();
                const isPending = entry.status === 'pending';
                const initials = matchedMember
                  ? matchedMember.initials
                  : entry.email.slice(0, 2).toUpperCase();
                const displayName = matchedMember
                  ? matchedMember.name
                  : entry.email.split('@')[0];
                const avatarColor = matchedMember
                  ? matchedMember.color
                  : 'bg-slate-400';

                return (
                  <tr
                    key={entry.email}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full ${avatarColor} text-white text-xs font-semibold flex items-center justify-center shrink-0`}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-800 truncate">
                              {displayName}
                            </span>
                            {isOwner && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                <Crown className="w-3 h-3" />
                                Owner
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate">
                            {entry.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isPending ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3 h-3" />
                          Pending
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Active
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {isOwner ? (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 border border-violet-200">
                          Admin
                        </span>
                      ) : isCurrentUserAdmin ? (
                        <select
                          value={entry.role}
                          onChange={(e) =>
                            onUpdateRole(entry.email, e.target.value)
                          }
                          className="text-xs font-medium px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                        >
                          {assignableRoles.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-md border ${
                            BOARD_ROLES.find((r) => r.id === entry.role)
                              ?.badgeClass || 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {BOARD_ROLES.find((r) => r.id === entry.role)?.label ||
                            entry.role}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                      {entry.addedAt}
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {isOwner || !isCurrentUserAdmin ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRevokeAccess(entry.email)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isPending ? 'Revoke Invite' : 'Revoke Access'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
