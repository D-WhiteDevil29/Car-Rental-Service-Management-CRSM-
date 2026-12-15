import { API_URL } from '../../App.jsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Shield, ShieldCheck, ShieldOff,
  Trash2, ChevronDown, ChevronUp, Crown, Key, KeyRound,
} from 'lucide-react';
import { Skeleton, toast } from '../ui/index.js';
import PropTypes from 'prop-types';

// ─── role badge ───────────────────────────────────────────────────────────────
const RoleBadge = ({ user }) => {
  if (user.isSuperAdmin) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
        style={{ background: 'linear-gradient(135deg,#f59e0b22,#ef444422)', color: '#f59e0b', border: '1px solid #f59e0b44' }}>
        <Crown size={11} />SuperAdmin
      </span>
    );
  }
  if (user.isAdmin && user.canManageRoles) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
        style={{ background: 'rgb(var(--clr-primary)/0.12)', color: 'rgb(var(--clr-primary))', border: '1px solid rgb(var(--clr-primary)/0.3)' }}>
        <KeyRound size={11} />Admin+
      </span>
    );
  }
  if (user.isAdmin) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
        style={{ background: 'rgb(var(--clr-accent)/0.12)', color: 'rgb(var(--clr-accent))', border: '1px solid rgb(var(--clr-accent)/0.3)' }}>
        <Shield size={11} />Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-theme-text-muted px-2.5 py-1 rounded-full border border-theme-border">
      <span className="w-1.5 h-1.5 rounded-full bg-theme-text-disabled inline-block" />Customer
    </span>
  );
};

RoleBadge.propTypes = { user: PropTypes.object.isRequired };

// ─── main component ───────────────────────────────────────────────────────────
const CustomersTab = ({ loggedUser = {} }) => {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [toggling,    setToggling]    = useState(new Set()); // IDs currently in-flight
  const [search,      setSearch]      = useState('');
  const [expanded,    setExpanded]    = useState(null);
  const [filter,      setFilter]      = useState('all');
  const token = localStorage.getItem('token');

  // What can the currently logged-in admin do?
  const isSuperAdmin    = !!loggedUser.isSuperAdmin;
  const canToggleRoles  = isSuperAdmin || !!loggedUser.canManageRoles;

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API_URL}/admin/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(data.users || data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load users');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  // ── actions ────────────────────────────────────────────────────────────────

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/admin/user/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(u => u.filter(x => x._id !== id));
      toast.success('User removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleToggleRole = async (targetId) => {
    setToggling(s => new Set(s).add(targetId));
    try {
      const { data } = await axios.patch(
        `${API_URL}/admin/user/${targetId}/role`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setUsers(u => u.map(x => x._id === targetId ? data.user : x));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Role toggle failed');
    } finally {
      setToggling(s => { const n = new Set(s); n.delete(targetId); return n; });
    }
  };

  const handleToggleManageRoles = async (targetId) => {
    setToggling(s => new Set(s).add(`mgr-${targetId}`));
    try {
      const { data } = await axios.patch(
        `${API_URL}/admin/user/${targetId}/manage-roles`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setUsers(u => u.map(x => x._id === targetId ? data.user : x));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Permission toggle failed');
    } finally {
      setToggling(s => { const n = new Set(s); n.delete(`mgr-${targetId}`); return n; });
    }
  };

  // ── derived ────────────────────────────────────────────────────────────────

  const filtered = users.filter(u => {
    const matchSearch = !search ||
      `${u.username} ${u.email}`.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ||
      (filter === 'superadmin' ? u.isSuperAdmin : false) ||
      (filter === 'admin'      ? u.isAdmin && !u.isSuperAdmin : false) ||
      (filter === 'user'       ? !u.isAdmin : false);
    return matchSearch && matchFilter;
  });

  const superAdmins = users.filter(u => u.isSuperAdmin).length;
  const admins      = users.filter(u => u.isAdmin && !u.isSuperAdmin).length;
  const customers   = users.filter(u => !u.isAdmin).length;

  if (loading) return (
    <div className="space-y-3">
      <Skeleton.Block className="h-10 w-64" />
      {[1,2,3,4,5].map(i => <Skeleton.Block key={i} className="h-12 w-full" />)}
    </div>
  );

  // ── row actions cell ───────────────────────────────────────────────────────
  const ActionCell = ({ user }) => {
    const isSelf     = user._id === loggedUser._id;
    const isSuper    = user.isSuperAdmin;
    const inFlight   = toggling.has(user._id);
    const mgrFlight  = toggling.has(`mgr-${user._id}`);

    return (
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Role toggle */}
        {canToggleRoles && !isSelf && !isSuper && (
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={() => handleToggleRole(user._id)}
            disabled={inFlight}
            title={user.isAdmin ? 'Remove Admin' : 'Make Admin'}
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors disabled:opacity-50 ${
              user.isAdmin
                ? 'border-theme-error/40 text-theme-error hover:bg-theme-error/10'
                : 'border-theme-primary/40 text-theme-primary hover:bg-theme-primary/10'
            }`}
          >
            {inFlight ? (
              <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
            ) : user.isAdmin ? (
              <><ShieldOff size={11} />Remove Admin</>
            ) : (
              <><ShieldCheck size={11} />Make Admin</>
            )}
          </motion.button>
        )}

        {/* Grant / revoke manage-roles (SuperAdmin only, target must be Admin) */}
        {isSuperAdmin && !isSelf && !isSuper && user.isAdmin && (
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={() => handleToggleManageRoles(user._id)}
            disabled={mgrFlight}
            title={user.canManageRoles ? 'Revoke role-management' : 'Grant role-management'}
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors disabled:opacity-50 ${
              user.canManageRoles
                ? 'border-amber-400/40 text-amber-400 hover:bg-amber-400/10'
                : 'border-blue-400/40 text-blue-400 hover:bg-blue-400/10'
            }`}
          >
            {mgrFlight ? (
              <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />
            ) : user.canManageRoles ? (
              <><Key size={11} />Revoke Mgmt</>
            ) : (
              <><Key size={11} />Grant Mgmt</>
            )}
          </motion.button>
        )}

        {/* Delete (non-superAdmin, non-self) */}
        {!isSuper && !isSelf && (
          <button
            onClick={() => handleDelete(user._id)}
            className="text-xs font-semibold text-theme-error hover:underline"
          >
            Remove
          </button>
        )}
      </div>
    );
  };

  ActionCell.propTypes = { user: PropTypes.object.isRequired };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-theme-text">Customers</h2>
          <p className="text-xs text-theme-text-muted mt-0.5">{users.length} registered users</p>
        </div>
        <div className="flex gap-3 sm:ml-auto">
          {[
            { label: 'SuperAdmin', value: superAdmins, color: '#f59e0b' },
            { label: 'Admins',     value: admins,      color: 'rgb(var(--clr-accent))' },
            { label: 'Users',      value: customers,   color: 'rgb(var(--clr-text-muted))' },
          ].map(({ label, value, color }) => (
            <div key={label} className="border border-theme-border px-4 py-2 rounded-lg text-center min-w-[64px]">
              <p className="text-lg font-black leading-none" style={{ color }}>{value}</p>
              <p className="text-[10px] text-theme-text-muted uppercase tracking-wide mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
          <input
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-base pl-9 h-9 text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'all',        label: `All (${users.length})` },
            { key: 'superadmin', label: `SuperAdmin (${superAdmins})` },
            { key: 'admin',      label: `Admins (${admins})` },
            { key: 'user',       label: `Users (${customers})` },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold border transition-all rounded-lg ${
                filter === key
                  ? 'border-theme-primary bg-theme-primary/10 text-theme-primary'
                  : 'border-theme-border text-theme-text-muted hover:border-theme-primary/30'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block border border-theme-border rounded-xl overflow-hidden">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr style={{ borderBottom: '2px solid rgb(var(--clr-border))' }}>
              {['User', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                <th
                  key={h}
                  className="text-left text-[11px] font-bold text-theme-text-disabled uppercase tracking-widest py-3 px-4 bg-theme-surface-alt"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-14 text-sm text-theme-text-muted bg-theme-surface">
                  No users found.
                </td>
              </tr>
            ) : (
              filtered.map((user, i) => (
                <tr
                  key={user._id}
                  className="group transition-colors duration-100"
                  style={{
                    borderBottom: '1px solid rgb(var(--clr-border))',
                    background: i % 2 === 0 ? 'rgb(var(--clr-surface))' : 'rgb(var(--clr-surface-alt)/0.4)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgb(var(--clr-surface-alt))'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = i % 2 === 0 ? 'rgb(var(--clr-surface))' : 'rgb(var(--clr-surface-alt)/0.4)'; }}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0"
                        style={{ background: user.isSuperAdmin
                          ? 'linear-gradient(135deg,#f59e0b,#ef4444)'
                          : 'linear-gradient(135deg,rgb(var(--clr-primary)),rgb(var(--clr-accent)))' }}
                      >
                        {user.username?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <span className="font-semibold text-theme-text">{user.username}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-theme-text-muted">{user.email}</td>
                  <td className="py-3 px-4"><RoleBadge user={user} /></td>
                  <td className="py-3 px-4 text-xs text-theme-text-muted">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                      : '—'}
                  </td>
                  <td className="py-3 px-4"><ActionCell user={user} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile accordion */}
      <div className="md:hidden space-y-2">
        {filtered.map(user => (
          <div key={user._id} className="bg-theme-surface border border-theme-border rounded-xl overflow-hidden">
            <button
              className="w-full flex items-center gap-3 p-4"
              onClick={() => setExpanded(expanded === user._id ? null : user._id)}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-black shrink-0"
                style={{ background: user.isSuperAdmin
                  ? 'linear-gradient(135deg,#f59e0b,#ef4444)'
                  : 'linear-gradient(135deg,rgb(var(--clr-primary)),rgb(var(--clr-accent)))' }}
              >
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-semibold text-theme-text text-sm">{user.username}</p>
                <p className="text-xs text-theme-text-muted truncate">{user.email}</p>
              </div>
              <RoleBadge user={user} />
              {expanded === user._id
                ? <ChevronUp  size={14} className="text-theme-text-muted shrink-0 ml-1" />
                : <ChevronDown size={14} className="text-theme-text-muted shrink-0 ml-1" />}
            </button>

            <AnimatePresence>
              {expanded === user._id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden border-t border-theme-border"
                >
                  <div className="p-4 space-y-3 text-xs text-theme-text-muted">
                    <p>Joined: {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '—'}</p>
                    <div className="flex flex-wrap gap-2">
                      <ActionCell user={user} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center py-10 text-sm text-theme-text-muted">No users found.</p>
        )}
      </div>
    </div>
  );
};

CustomersTab.propTypes = {
  loggedUser: PropTypes.shape({
    _id:            PropTypes.string,
    isSuperAdmin:   PropTypes.bool,
    canManageRoles: PropTypes.bool,
  }),
};

export default CustomersTab;
