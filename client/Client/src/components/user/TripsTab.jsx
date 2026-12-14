import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import {
  CarFront, Calendar, MapPin, Search, ChevronDown, ChevronUp,
  Pencil, Trash2, ArrowRight, Clock, CheckCircle2, XCircle, AlertCircle,
  Gauge, Package, Zap,
} from 'lucide-react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Button, Modal, toast } from '../ui/index.js';
import { API_URL } from '../../App.jsx';

const STATUS_CFG = {
  Pending:   { color: '#f59e0b', bg: '#f59e0b18', border: '#f59e0b35', icon: Clock },
  Confirmed: { color: '#3b82f6', bg: '#3b82f618', border: '#3b82f635', icon: AlertCircle },
  Completed: { color: '#10b981', bg: '#10b98118', border: '#10b98135', icon: CheckCircle2 },
  Cancelled: { color: '#ef4444', bg: '#ef444418', border: '#ef444435', icon: XCircle },
};

const FILTERS = ['All', 'Active', 'Upcoming', 'Completed', 'Cancelled'];

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const d = new Date(); d.setHours(+h, +m);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Trip card with 3D tilt on hover
const TripCard = ({ order, onEdit, onDelete, canEdit, canDelete, index }) => {
  const cfg = STATUS_CFG[order.orderStatus] || STATUS_CFG.Pending;
  const StatusIcon = cfg.icon;
  const [expanded, setExpanded] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 18 });
  const sy = useSpring(my, { stiffness: 180, damping: 18 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4, 4]);

  const totalDays = order.tripStartDate && order.tripEndDate
    ? Math.max(1, Math.ceil((new Date(order.tripEndDate) - new Date(order.tripStartDate)) / 86400000))
    : 1;
  const totalCost = (order.price_per_day || 0) * totalDays;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 260, damping: 22 }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', transformOrigin: 'center' }}
      onMouseMove={e => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width  - 0.5);
        my.set((e.clientY - r.top)  / r.height - 0.5);
      }}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
      className="card-base overflow-hidden"
    >
      {/* Status bar at top */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(to right, ${cfg.color}, ${cfg.color}80)` }} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
              <StatusIcon size={18} style={{ color: cfg.color }} />
            </div>
            <div className="min-w-0">
              <p className="font-black text-theme-text text-base leading-tight truncate">
                {order.carName} {order.carModel}
              </p>
              <p className="text-xs text-theme-text-muted mt-0.5">#{order._id.slice(-6).toUpperCase()}</p>
            </div>
          </div>

          <div className="text-right shrink-0">
            {totalCost > 0 && (
              <p className="text-lg font-black text-theme-primary leading-none">
                ₹{totalCost.toLocaleString('en-IN')}
              </p>
            )}
            <p className="text-xs text-theme-text-disabled mt-0.5">{totalDays} day{totalDays !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Info chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            [<Calendar size={11} key="cs" />, fmtDate(order.tripStartDate)],
            [<Calendar size={11} key="ce" />, fmtDate(order.tripEndDate)],
            [<MapPin   size={11} key="m"  />, order.city],
          ].map(([icon, val]) => val && (
            <span key={val} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-theme-surface-alt text-theme-text-muted border border-theme-border/50">
              <span className="text-theme-primary">{icon}</span>{val}
            </span>
          ))}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(p => !p)}
          className="w-full flex items-center justify-between text-xs font-semibold text-theme-primary hover:text-theme-primary-hover transition-colors py-1"
        >
          {expanded ? 'Show less' : 'Show details'}
          <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={14} />
          </motion.span>
        </button>

        {/* Expandable detail */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="pt-4 mt-2 border-t border-theme-border space-y-4">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
                  {[
                    [<Gauge   size={11} key="g"  />, 'Odometer',    `${order.kilometerReadings || 0} km`],
                    [<Gauge   size={11} key="f"  />, 'Fuel Reading', order.carReadings || '—'],
                    [<Clock   size={11} key="st" />, 'Pickup Time',  fmtTime(order.tripStartTime)],
                    [<Clock   size={11} key="et" />, 'Return Time',  fmtTime(order.tripEndTime)],
                  ].map(([icon, label, val]) => (
                    <div key={label} className="flex items-center gap-1.5 text-theme-text-muted">
                      <span className="text-theme-primary">{icon}</span>
                      <span className="text-theme-text-disabled">{label}:</span>
                      <span className="font-medium text-theme-text">{val}</span>
                    </div>
                  ))}
                </div>
                {order.accessories?.length > 0 && (
                  <div>
                    <p className="text-xs text-theme-text-muted mb-2 flex items-center gap-1.5">
                      <Package size={11} className="text-theme-primary" /> Accessories
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {order.accessories.map(a => (
                        <span key={a} className="text-[11px] px-2.5 py-0.5 rounded-full font-medium"
                          style={{ background: 'rgb(var(--clr-primary)/0.1)', color: 'rgb(var(--clr-primary))' }}>
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        {(canEdit || canDelete) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2 mt-4 pt-3 border-t border-theme-border"
          >
            {canEdit   && <Button size="sm" variant="secondary"    onClick={() => onEdit(order)}    iconLeft={<Pencil size={13} />}>Edit</Button>}
            {canDelete && <Button size="sm" variant="ghost-danger" onClick={() => onDelete(order._id)} iconLeft={<Trash2 size={13} />}>Cancel</Button>}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

const TripsTab = ({ user }) => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('All');
  const [search,  setSearch]  = useState('');
  const [editOrder, setEditOrder] = useState(null);
  const [editData,  setEditData]  = useState({});
  const token = localStorage.getItem('token');
  const isAdmin = user?.isAdmin;

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(data);
      } catch { toast.error('Failed to load trips'); }
      finally { setLoading(false); }
    })();
  }, [token]);

  const filtered = useMemo(() => {
    let r = orders;
    if (filter === 'Active')    r = r.filter(o => o.orderStatus === 'Confirmed');
    if (filter === 'Upcoming')  r = r.filter(o => o.orderStatus === 'Pending');
    if (filter === 'Completed') r = r.filter(o => o.orderStatus === 'Completed');
    if (filter === 'Cancelled') r = r.filter(o => o.orderStatus === 'Cancelled');
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(o => `${o.carName} ${o.carModel} ${o.city}`.toLowerCase().includes(q));
    }
    return r;
  }, [orders, filter, search]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(o => o.filter(x => x._id !== id));
      toast.success('Booking cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const openEdit = (order) => {
    setEditOrder(order);
    setEditData({
      contactNumber: order.contactNumber || '',
      city: order.city || '',
      leaseVehicleNumber: order.leaseVehicleNumber || '',
      tripStartDate: order.tripStartDate ? new Date(order.tripStartDate).toISOString().split('T')[0] : '',
      tripStartTime: order.tripStartTime || '',
      tripEndDate:   order.tripEndDate   ? new Date(order.tripEndDate).toISOString().split('T')[0]   : '',
      tripEndTime:   order.tripEndTime   || '',
      kilometerReadings: order.kilometerReadings || '',
      carReadings:   order.carReadings   || '',
    });
  };

  const handleUpdate = async () => {
    try {
      const { data } = await axios.put(`${API_URL}/api/orders/${editOrder._id}`, editData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(o => o.map(x => x._id === editOrder._id ? data : x));
      setEditOrder(null);
      toast.success('Trip updated');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const countFor = (f) => {
    if (f === 'All')       return orders.length;
    if (f === 'Active')    return orders.filter(o => o.orderStatus === 'Confirmed').length;
    if (f === 'Upcoming')  return orders.filter(o => o.orderStatus === 'Pending').length;
    if (f === 'Completed') return orders.filter(o => o.orderStatus === 'Completed').length;
    if (f === 'Cancelled') return orders.filter(o => o.orderStatus === 'Cancelled').length;
    return 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-theme-text tracking-tight">My Trips</h1>
          <p className="text-sm text-theme-text-muted mt-0.5">{filtered.length} of {orders.length} bookings</p>
        </div>
        <Link to="/dashboard" className="sm:ml-auto">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-theme-primary-fg"
            style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
            <Zap size={14} /> New Booking
          </motion.div>
        </Link>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
          <input placeholder="Search car, city…" value={search} onChange={e => setSearch(e.target.value)}
            className="input-base pl-9 h-9 text-sm" />
        </div>

        {/* Filter pills with layoutId sliding indicator */}
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map(f => {
            const count = countFor(f);
            const isActive = filter === f;
            return (
              <motion.button
                key={f}
                onClick={() => setFilter(f)}
                whileTap={{ scale: 0.95 }}
                className="relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors duration-150"
                style={{ color: isActive ? 'rgb(var(--clr-primary-fg))' : 'rgb(var(--clr-text-muted))' }}
              >
                {isActive && (
                  <motion.div
                    layoutId="trips-filter-pill"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 rounded-xl border border-theme-border bg-theme-surface-alt" />
                )}
                <span className="relative z-10">{f} <span className="opacity-60">({count})</span></span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Trip cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1,2,3].map(i => <div key={i} className="h-48 card-base animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-base p-16 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-theme-surface-alt mx-auto flex items-center justify-center mb-4">
            <CarFront size={28} className="text-theme-text-disabled" />
          </div>
          <h3 className="text-base font-bold text-theme-text mb-2">No trips found</h3>
          <p className="text-sm text-theme-text-muted">Try a different filter or book a new trip.</p>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((order, i) => (
              <TripCard
                key={order._id}
                order={order}
                index={i}
                onEdit={openEdit}
                onDelete={handleDelete}
                canEdit={isAdmin || order.orderStatus === 'Pending'}
                canDelete={isAdmin || order.orderStatus === 'Pending'}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Edit modal */}
      <Modal
        open={!!editOrder} onClose={() => setEditOrder(null)} title="Edit Booking" size="lg"
        footer={<><Button variant="secondary" onClick={() => setEditOrder(null)}>Cancel</Button><Button onClick={handleUpdate}>Save Changes</Button></>}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['contactNumber','Contact', 'tel'],
            ['city','City','text'],
            ['leaseVehicleNumber','Lease Number','text'],
            ['kilometerReadings','Odometer (km)','number'],
            ['carReadings','Fuel Reading','text'],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="label-base">{label}</label>
              <input type={type} className="input-base text-sm" value={editData[key] || ''}
                onChange={e => setEditData(d => ({ ...d, [key]: e.target.value }))} />
            </div>
          ))}
          {[['tripStartDate','Start Date','date'],['tripStartTime','Start Time','time'],
            ['tripEndDate','End Date','date'],['tripEndTime','End Time','time']].map(([k,l,t]) => (
            <div key={k}>
              <label className="label-base">{l}</label>
              <input type={t} className="input-base text-sm" value={editData[k] || ''}
                onChange={e => setEditData(d => ({ ...d, [k]: e.target.value }))} />
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default TripsTab;
