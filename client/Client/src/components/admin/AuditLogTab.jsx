import { API_URL } from '../../App.jsx';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, ChevronLeft, ChevronRight, Shield, Crown, Key, ShieldOff } from 'lucide-react';
import { Skeleton, toast } from '../ui/index.js';
import PropTypes from 'prop-types';

// ─── config ───────────────────────────────────────────────────────────────────

const ACTION_CFG = {
  PROMOTED: {
    label:  'Promoted',
    color:  '#10b981',
    bg:     '#10b98115',
    border: '#10b98130',
    Icon:   Shield,
  },
  DEMOTED: {
    label:  'Demoted',
    color:  '#ef4444',
    bg:     '#ef444415',
    border: '#ef444430',
    Icon:   ShieldOff,
  },
  MANAGE_ROLES_GRANTED: {
    label:  'Manage Granted',
    color:  '#3b82f6',
    bg:     '#3b82f615',
    border: '#3b82f630',
    Icon:   Key,
  },
  MANAGE_ROLES_REVOKED: {
    label:  'Manage Revoked',
    color:  '#f59e0b',
    bg:     '#f59e0b15',
    border: '#f59e0b30',
    Icon:   Crown,
  },
};

const FILTER_OPTIONS = [
  { key: 'all',                  label: 'All Actions' },
  { key: 'PROMOTED',             label: 'Promotions' },
  { key: 'DEMOTED',              label: 'Demotions' },
  { key: 'MANAGE_ROLES_GRANTED', label: 'Mgmt Granted' },
  { key: 'MANAGE_ROLES_REVOKED', label: 'Mgmt Revoked' },
];

const PAGE_SIZE = 15;

// ─── helpers ──────────────────────────────────────────────────────────────────

const relativeTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(mins  / 60);
  const days  = Math.floor(hours / 24);
  if (mins  < 1)   return 'just now';
  if (mins  < 60)  return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  if (days  < 7)   return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const absTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const Avatar = ({ user, size = 7 }) => (
  <div
    className={`w-${size} h-${size} rounded-lg flex items-center justify-center text-white text-[10px] font-black shrink-0`}
    style={{ background: user?.isSuperAdmin
      ? 'linear-gradient(135deg,#f59e0b,#ef4444)'
      : 'linear-gradient(135deg,rgb(var(--clr-primary)),rgb(var(--clr-accent)))' }}
  >
    {user?.username?.charAt(0).toUpperCase() || '?'}
  </div>
);

Avatar.propTypes = {
  user: PropTypes.object,
  size: PropTypes.number,
};

// ─── component ────────────────────────────────────────────────────────────────

const AuditLogTab = ({ loggedUser = {} }) => {
  const [logs,      setLogs]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);
  const [filter,    setFilter]    = useState('all');
  const [page,      setPage]      = useState(1);
  const [totalPages,setTotalPages]= useState(1);
  const [total,     setTotal]     = useState(0);
  const token = localStorage.getItem('token');

  const fetchLogs = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await axios.get(`${API_URL}/admin/user/audit-logs`, {
        params: { page, limit: PAGE_SIZE, action: filter === 'all' ? undefined : filter },
        headers: { Authorization: `Bearer ${token}` },
      });
      setLogs(data.logs || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, filter, token]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // Reset to page 1 when filter changes
  const handleFilterChange = (key) => {
    setFilter(key);
    setPage(1);
  };

  if (loading) return (
    <div className="space-y-4">
      <Skeleton.Block className="h-10 w-full" />
      {[...Array(8)].map((_, i) => <Skeleton.Block key={i} className="h-14 w-full" />)}
    </div>
  );

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-theme-text">Audit Log</h2>
          <p className="text-xs text-theme-text-muted mt-0.5">
            {total} role change{total !== 1 ? 's' : ''} recorded
          </p>
        </div>
        <div className="sm:ml-auto flex items-center gap-3">
          {/* Summary pills */}
          {Object.entries(ACTION_CFG).map(([key, cfg]) => {
            const count = logs.filter(l => l.action === key).length;
            return (
              <div key={key} className="hidden lg:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border"
                style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}>
                <cfg.Icon size={11} />{cfg.label}
              </div>
            );
          })}
          <motion.button
            whileTap={{ rotate: 180 }}
            onClick={() => fetchLogs(true)}
            disabled={refreshing}
            className="p-2 rounded-xl text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors disabled:opacity-40"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          </motion.button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_OPTIONS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => handleFilterChange(key)}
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

      {/* Table */}
      <div className="border border-theme-border rounded-xl overflow-hidden">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr style={{ borderBottom: '2px solid rgb(var(--clr-border))' }}>
              {['Time', 'Action', 'Performed By', 'Target User', 'Details'].map(h => (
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
            <AnimatePresence mode="popLayout">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-sm text-theme-text-muted bg-theme-surface">
                    No audit log entries yet.
                  </td>
                </tr>
              ) : (
                logs.map((log, i) => {
                  const cfg = ACTION_CFG[log.action] || ACTION_CFG.PROMOTED;
                  return (
                    <motion.tr
                      key={log._id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.18 }}
                      className="group transition-colors duration-100"
                      style={{
                        borderBottom: '1px solid rgb(var(--clr-border))',
                        background: i % 2 === 0 ? 'rgb(var(--clr-surface))' : 'rgb(var(--clr-surface-alt)/0.4)',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgb(var(--clr-surface-alt))'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = i % 2 === 0 ? 'rgb(var(--clr-surface))' : 'rgb(var(--clr-surface-alt)/0.4)'; }}
                    >
                      {/* Time */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-xs font-semibold text-theme-text"
                          title={absTime(log.createdAt)}>
                          {relativeTime(log.createdAt)}
                        </div>
                        <div className="text-[10px] text-theme-text-disabled mt-0.5">
                          {absTime(log.createdAt)}
                        </div>
                      </td>

                      {/* Action badge */}
                      <td className="py-3 px-4">
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border"
                          style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}
                        >
                          <cfg.Icon size={11} />
                          {cfg.label}
                        </span>
                      </td>

                      {/* Performed by */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar user={log.performedBy} />
                          <div>
                            <p className="text-xs font-semibold text-theme-text leading-tight">
                              {log.performedBy?.username || '—'}
                              {log.performedBy?.isSuperAdmin && (
                                <Crown size={9} className="inline ml-1 text-amber-400" />
                              )}
                            </p>
                            <p className="text-[10px] text-theme-text-disabled truncate max-w-[140px]">
                              {log.performedBy?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Target user */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar user={log.targetUser} />
                          <div>
                            <p className="text-xs font-semibold text-theme-text leading-tight">
                              {log.targetUser?.username || '—'}
                            </p>
                            <p className="text-[10px] text-theme-text-disabled truncate max-w-[140px]">
                              {log.targetUser?.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Details */}
                      <td className="py-3 px-4 text-xs text-theme-text-muted max-w-[200px]">
                        <span className="line-clamp-2">{log.details || '—'}</span>
                        {log.ipAddress && (
                          <span className="block text-[10px] text-theme-text-disabled mt-0.5 font-mono">
                            {log.ipAddress}
                          </span>
                        )}
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-theme-text-muted">
            Page {page} of {totalPages} &nbsp;·&nbsp; {total} entries
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-theme-border text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} />
            </button>

            {/* Page number buttons */}
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = totalPages <= 5
                ? i + 1
                : page <= 3
                  ? i + 1
                  : page >= totalPages - 2
                    ? totalPages - 4 + i
                    : page - 2 + i;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${
                    page === pageNum
                      ? 'bg-theme-primary text-white'
                      : 'border border-theme-border text-theme-text-muted hover:bg-theme-surface-alt'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-theme-border text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

AuditLogTab.propTypes = {
  loggedUser: PropTypes.shape({
    _id:          PropTypes.string,
    isSuperAdmin: PropTypes.bool,
  }),
};

export default AuditLogTab;
