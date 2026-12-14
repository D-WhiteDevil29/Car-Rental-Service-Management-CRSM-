import { API_URL } from '../../App.jsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Shield, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Skeleton, toast } from '../ui/index.js';

const CustomersTab = () => {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [expanded, setExpanded] = useState(null);
  const [filter,   setFilter]   = useState('all');
  const token = localStorage.getItem('token');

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

  const filtered = users.filter(u => {
    const matchSearch = !search || `${u.username} ${u.email}`.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'admin' ? u.isAdmin : !u.isAdmin);
    return matchSearch && matchFilter;
  });

  const admins    = users.filter(u => u.isAdmin).length;
  const customers = users.filter(u => !u.isAdmin).length;

  if (loading) return (
    <div className="space-y-3">
      <Skeleton.Block className="h-10 w-64" />
      {[1,2,3,4,5].map(i => <Skeleton.Block key={i} className="h-12 w-full" />)}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-theme-text">Customers</h2>
          <p className="text-xs text-theme-text-muted mt-0.5">{users.length} registered users</p>
        </div>
        <div className="flex gap-3 sm:ml-auto">
          <div className="border border-theme-border px-4 py-2">
            <p className="text-lg font-black text-theme-primary leading-none">{admins}</p>
            <p className="text-[10px] text-theme-text-muted uppercase tracking-wide mt-0.5">Admins</p>
          </div>
          <div className="border border-theme-border px-4 py-2">
            <p className="text-lg font-black text-theme-text leading-none">{customers}</p>
            <p className="text-[10px] text-theme-text-muted uppercase tracking-wide mt-0.5">Users</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
          <input placeholder="Search by name or email…" value={search}
            onChange={e => setSearch(e.target.value)} className="input-base pl-9 h-9 text-sm" />
        </div>
        <div className="flex gap-2">
          {[
            { key: 'all',   label: `All (${users.length})` },
            { key: 'admin', label: `Admins (${admins})` },
            { key: 'user',  label: `Users (${customers})` },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold border transition-all rounded-lg ${
                filter === key
                  ? 'border-theme-primary bg-theme-primary/10 text-theme-primary'
                  : 'border-theme-border text-theme-text-muted hover:border-theme-primary/30'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table — desktop */}
      <div className="hidden md:block border border-theme-border overflow-hidden">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr style={{ borderBottom: '2px solid rgb(var(--clr-border))' }}>
              {['User', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                <th key={h} className="text-left text-[11px] font-bold text-theme-text-disabled uppercase tracking-widest py-3 px-4 bg-theme-surface-alt">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-14 text-sm text-theme-text-muted bg-theme-surface">
                  No customers found.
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
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0"
                        style={{ background: `linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))` }}>
                        {user.username?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <span className="font-semibold text-theme-text">{user.username}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-theme-text-muted">{user.email}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      {user.isAdmin ? (
                        <><Shield size={11} className="text-theme-accent" /><span className="text-theme-accent">Admin</span></>
                      ) : (
                        <><span className="w-1.5 h-1.5 rounded-full bg-theme-text-disabled inline-block" /><span className="text-theme-text-muted">Customer</span></>
                      )}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-theme-text-muted">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => !user.isAdmin && handleDelete(user._id)}
                      disabled={user.isAdmin}
                      className="text-xs font-semibold text-theme-error opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile accordion */}
      <div className="md:hidden space-y-2">
        {filtered.map(user => (
          <div key={user._id} className="bg-theme-surface border border-theme-border">
            <button className="w-full flex items-center gap-3 p-4"
              onClick={() => setExpanded(expanded === user._id ? null : user._id)}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-black shrink-0"
                style={{ background: `linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))` }}>
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-semibold text-theme-text text-sm">{user.username}</p>
                <p className="text-xs text-theme-text-muted truncate">{user.email}</p>
              </div>
              <span className="text-xs font-semibold shrink-0 mr-2" style={{ color: user.isAdmin ? 'rgb(var(--clr-accent))' : 'rgb(var(--clr-text-muted))' }}>
                {user.isAdmin ? 'Admin' : 'User'}
              </span>
              {expanded === user._id ? <ChevronUp size={14} className="text-theme-text-muted shrink-0" /> : <ChevronDown size={14} className="text-theme-text-muted shrink-0" />}
            </button>
            <AnimatePresence>
              {expanded === user._id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }}
                  className="overflow-hidden border-t border-theme-border">
                  <div className="p-4 space-y-2 text-xs text-theme-text-muted">
                    <p>Joined: {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : '—'}</p>
                    {!user.isAdmin && (
                      <button onClick={() => handleDelete(user._id)} className="text-theme-error font-semibold hover:underline">Remove User</button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center py-10 text-sm text-theme-text-muted">No customers found.</p>}
      </div>
    </div>
  );
};

export default CustomersTab;
