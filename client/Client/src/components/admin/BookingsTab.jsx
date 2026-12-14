import { API_URL } from '../../App.jsx';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, ChevronDown, ChevronUp, Clock, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import axios from 'axios';
import PropTypes from 'prop-types';
import { Button, Modal, toast } from '../ui/index.js';

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

const STATUS_DOT = {
  Pending:   { color: '#f59e0b', label: 'Pending',   icon: Clock         },
  Confirmed: { color: '#3b82f6', label: 'Confirmed', icon: AlertCircle   },
  Completed: { color: '#10b981', label: 'Completed', icon: CheckCircle2  },
  Cancelled: { color: '#ef4444', label: 'Cancelled', icon: XCircle       },
};

const fmtDate = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—';

const StatusPill = ({ status }) => {
  const cfg = STATUS_DOT[status] || STATUS_DOT.Pending;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: cfg.color }} />
      <span style={{ color: cfg.color }}>{cfg.label}</span>
    </span>
  );
};
StatusPill.propTypes = { status: PropTypes.string };

const BookingsTab = ({ orders, onOrdersChange }) => {
  const [filter,     setFilter]     = useState('All');
  const [search,     setSearch]     = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [extendId,   setExtendId]   = useState(null);
  const [extendData, setExtendData] = useState({ newTripEndDate: '', newTripEndTime: '' });
  const token = localStorage.getItem('token');

  const filtered = orders
    .filter(o => filter === 'All' || o.orderStatus === filter)
    .filter(o => !search || `${o.clientName} ${o.carName} ${o.carModel} ${o.city}`.toLowerCase().includes(search.toLowerCase()));

  const updateStatus = async (id, status) => {
    try {
      const { data } = await axios.put(`${API_URL}/api/orders/${id}`, { orderStatus: status }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      onOrdersChange(prev => prev.map(o => o._id === id ? data : o));
      toast.success(`Marked as ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const deleteOrder = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      onOrdersChange(prev => prev.filter(o => o._id !== id));
      toast.success('Order deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleExtend = async () => {
    try {
      await axios.patch(`${API_URL}/api/orders/extend/${extendId}`, extendData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Order extended');
      setExtendId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Extend failed');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-theme-text">All Bookings</h2>
          <p className="text-xs text-theme-text-muted mt-0.5">{filtered.length} of {orders.length} orders</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
          <input placeholder="Search customer, car, city…" value={search}
            onChange={e => setSearch(e.target.value)} className="input-base pl-9 h-9 text-sm" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', ...STATUSES].map(s => {
            const count = s === 'All' ? orders.length : orders.filter(o => o.orderStatus === s).length;
            const cfg   = STATUS_DOT[s];
            return (
              <button key={s} onClick={() => setFilter(s)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  filter === s
                    ? 'border-theme-primary bg-theme-primary/10 text-theme-primary'
                    : 'border-theme-border text-theme-text-muted hover:border-theme-primary/30'
                }`}>
                {cfg && <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.color }} />}
                {s} <span className="opacity-50">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table — desktop premium */}
      <div className="hidden lg:block card-base overflow-hidden">
        {/* Header */}
        <div className="grid gap-0 px-0 bg-theme-surface-alt/50 border-b border-theme-border/50"
          style={{ gridTemplateColumns: '3px 100px 1fr 1fr 1fr 100px 140px 120px' }}>
          {['', 'ID', 'Customer', 'Vehicle', 'Dates', 'City', 'Status', 'Actions'].map(h => (
            <div key={h} className="text-[10px] font-black text-theme-text-disabled uppercase tracking-widest py-3 px-3 first:px-0">
              {h}
            </div>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-theme-border/30">
          {filtered.length === 0 ? (
            <p className="text-center py-16 text-sm text-theme-text-muted">No bookings match your filters.</p>
          ) : (
            filtered.map((o) => {
              const color = STATUS_DOT[o.orderStatus]?.color || '#888';
              return (
                <div
                  key={o._id}
                  className="group grid items-center cursor-default transition-all duration-150"
                  style={{ gridTemplateColumns: '3px 100px 1fr 1fr 1fr 100px 140px 120px' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgb(var(--clr-surface-alt)/0.5)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = ''; }}
                >
                  {/* Status left accent bar */}
                  <div className="self-stretch rounded-r-sm" style={{ background: color, minHeight: 52 }} />

                  <div className="py-4 px-3">
                    <span className="font-mono text-[11px] font-bold text-theme-text-muted">
                      #{o._id.slice(-6).toUpperCase()}
                    </span>
                  </div>

                  <div className="py-4 px-3 min-w-0">
                    <p className="font-bold text-theme-text text-sm leading-tight truncate">{o.clientName}</p>
                    <p className="text-[11px] text-theme-text-disabled mt-0.5 truncate">{o.emailId}</p>
                  </div>

                  <div className="py-4 px-3 min-w-0">
                    <p className="text-sm font-medium text-theme-text truncate">{o.carName} {o.carModel}</p>
                  </div>

                  <div className="py-4 px-3 min-w-0">
                    <p className="text-xs text-theme-text-muted whitespace-nowrap">
                      {fmtDate(o.tripStartDate)} → {fmtDate(o.tripEndDate)}
                    </p>
                  </div>

                  <div className="py-4 px-3">
                    <p className="text-xs text-theme-text-muted">{o.city}</p>
                  </div>

                  <div className="py-4 px-3">
                    <select
                      value={o.orderStatus}
                      onChange={e => updateStatus(o._id, e.target.value)}
                      className="text-[11px] font-bold border rounded-lg px-2 py-1 outline-none cursor-pointer"
                      style={{
                        background: `${color}18`,
                        color,
                        borderColor: `${color}40`,
                      }}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s} className="bg-theme-surface text-theme-text">{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="py-4 px-3">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setExtendId(o._id)}
                        className="text-[11px] font-bold text-theme-primary hover:underline">Extend</button>
                      <span className="text-theme-border">·</span>
                      <button onClick={() => deleteOrder(o._id)}
                        className="text-[11px] font-bold text-theme-error hover:underline">Delete</button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mobile accordion */}
      <div className="lg:hidden space-y-2">
        {filtered.map(o => (
          <div key={o._id} className="bg-theme-surface border border-theme-border">
            <button
              className="w-full flex items-center justify-between p-4 text-left"
              onClick={() => setExpandedId(expandedId === o._id ? null : o._id)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs text-theme-text-disabled shrink-0">#{o._id.slice(-6).toUpperCase()}</span>
                <span className="font-semibold text-sm text-theme-text truncate">{o.carName} {o.carModel}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <StatusPill status={o.orderStatus} />
                {expandedId === o._id ? <ChevronUp size={14} className="text-theme-text-muted" /> : <ChevronDown size={14} className="text-theme-text-muted" />}
              </div>
            </button>
            <AnimatePresence>
              {expandedId === o._id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-0 space-y-3 border-t border-theme-border">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs mt-3">
                      {[['Customer', o.clientName], ['Email', o.emailId], ['City', o.city],
                        ['Pickup', fmtDate(o.tripStartDate)], ['Return', fmtDate(o.tripEndDate)], ['Phone', o.contactNumber]
                      ].map(([k, v]) => (
                        <div key={k}><span className="text-theme-text-disabled">{k}: </span><span className="text-theme-text font-medium">{v || '—'}</span></div>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                      <select value={o.orderStatus} onChange={e => updateStatus(o._id, e.target.value)}
                        className="flex-1 text-xs font-semibold border border-theme-border rounded-lg px-3 py-2 bg-theme-surface-alt outline-none cursor-pointer text-theme-text">
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <button onClick={() => setExtendId(o._id)} className="text-xs font-semibold text-theme-primary px-3 py-2 border border-theme-border rounded-lg hover:bg-theme-surface-alt">Extend</button>
                      <button onClick={() => deleteOrder(o._id)} className="text-xs font-semibold text-theme-error px-3 py-2 border border-theme-error/30 rounded-lg hover:bg-theme-error/5">Delete</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center py-10 text-sm text-theme-text-muted">No bookings match your filters.</p>}
      </div>

      {/* Extend modal */}
      <Modal open={!!extendId} onClose={() => setExtendId(null)} title="Extend Booking" size="sm"
        footer={<><Button variant="secondary" onClick={() => setExtendId(null)}>Cancel</Button><Button onClick={handleExtend}>Extend</Button></>}>
        <div className="space-y-4">
          <div><label className="label-base">New End Date</label><input type="date" className="input-base text-sm" value={extendData.newTripEndDate} onChange={e => setExtendData(d => ({ ...d, newTripEndDate: e.target.value }))} /></div>
          <div><label className="label-base">New End Time</label><input type="time" className="input-base text-sm" value={extendData.newTripEndTime} onChange={e => setExtendData(d => ({ ...d, newTripEndTime: e.target.value }))} /></div>
        </div>
      </Modal>
    </div>
  );
};

BookingsTab.propTypes = {
  orders: PropTypes.array.isRequired,
  onOrdersChange: PropTypes.func.isRequired,
};

export default BookingsTab;
