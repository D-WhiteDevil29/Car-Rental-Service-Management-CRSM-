import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  CarFront, Calendar, MapPin, IndianRupee, TrendingUp,
  CheckCircle2, Clock, XCircle, AlertCircle, ArrowRight,
  Trophy, Zap, Star,
} from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../App.jsx';

const STATUS_CFG = {
  Pending:   { color: '#f59e0b', icon: Clock },
  Confirmed: { color: '#3b82f6', icon: AlertCircle },
  Completed: { color: '#10b981', icon: CheckCircle2 },
  Cancelled: { color: '#ef4444', icon: XCircle },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// Slot-machine counter — digits roll through
const SlotCounter = ({ value, duration = 1.4, prefix = '', suffix = '' }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const target = typeof value === 'number' ? value : parseFloat(value) || 0;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setDisplayed(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, value, duration]);

  return (
    <span ref={ref}>
      {prefix}{displayed.toLocaleString('en-IN')}{suffix}
    </span>
  );
};

// Word-by-word greeting
const AnimatedGreeting = ({ name }) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' :
    hour < 17 ? 'Good afternoon' :
                'Good evening';
  const words = [`${greeting},`, name || 'there'];

  return (
    <h1 className="text-3xl sm:text-4xl font-black text-theme-text tracking-tight">
      {words.map((word, i) => (
        <motion.span
          key={word}
          initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: i * 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block mr-2.5"
        >
          {i === words.length - 1
            ? <span className="text-gradient-primary">{word}</span>
            : word
          }
        </motion.span>
      ))}
    </h1>
  );
};

// Stat card with slot counter + hover glow
const StatCard = ({ icon: Icon, label, value, prefix, suffix, gradient, delay, context }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ delay, duration: 0.5, type: 'spring', stiffness: 260, damping: 22 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className="card-base p-5 relative overflow-hidden group cursor-default"
    >
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 bg-gradient-to-br ${gradient}`} />
      <div className="relative">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-lg`}>
          <Icon size={18} className="text-white" />
        </div>
        <p className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest mb-1">{label}</p>
        <p className={`text-3xl font-black tracking-tight bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
          {inView
            ? <SlotCounter value={value} prefix={prefix} suffix={suffix} />
            : `${prefix || ''}0${suffix || ''}`
          }
        </p>
        {context && <p className="text-xs text-theme-text-disabled mt-1">{context}</p>}
      </div>
    </motion.div>
  );
};

const OverviewTab = ({ user, onTabChange }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(data);
      } catch {}
      finally { setLoading(false); }
    })();
  }, [token]);

  const upcoming  = useMemo(() => orders.filter(o => ['Pending','Confirmed'].includes(o.orderStatus)), [orders]);
  const completed = useMemo(() => orders.filter(o => o.orderStatus === 'Completed').length, [orders]);
  const totalSpent = useMemo(() =>
    orders.filter(o => o.orderStatus === 'Completed').reduce((a, o) => {
      const days = o.tripStartDate && o.tripEndDate
        ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000)) : 1;
      return a + (o.price_per_day || 0) * days;
    }, 0)
  , [orders]);

  const nextTrip = upcoming[0];
  const recentActivity = [...orders]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 6);

  return (
    <div className="space-y-8">

      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pb-2"
      >
        <AnimatedGreeting name={user?.username?.split(' ')[0]} />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="text-sm text-theme-text-muted mt-2"
        >
          {upcoming.length > 0
            ? `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? 'trip' : 'trips'}. Ready to roll?`
            : 'No upcoming trips. Ready to plan your next drive?'
          }
        </motion.p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={CarFront}    label="Total Trips"    value={orders.length}  gradient="from-blue-500 to-blue-700"    delay={0}    context="All time" />
        <StatCard icon={CheckCircle2} label="Completed"    value={completed}      gradient="from-emerald-500 to-emerald-700" delay={0.08} context="Successfully finished" />
        <StatCard icon={Clock}        label="Active"       value={upcoming.length} gradient="from-violet-500 to-violet-700" delay={0.16} context="Pending + Confirmed" />
        <StatCard icon={IndianRupee}  label="Total Spent"  value={Math.round(totalSpent/1000)} suffix="K" prefix="₹" gradient="from-amber-400 to-amber-600" delay={0.24} context="From completed trips" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* Upcoming booking */}
        <div className="xl:col-span-3">
          <motion.h2
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-sm font-black text-theme-text uppercase tracking-widest mb-4"
          >
            Next Trip
          </motion.h2>

          {nextTrip ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 22 }}
              className="card-base overflow-hidden relative"
            >
              {/* Gradient header */}
              <div className="relative h-28 overflow-hidden"
                style={{ background: `linear-gradient(135deg, rgb(var(--clr-primary)/0.15), rgb(var(--clr-accent)/0.08))` }}>
                <div className="absolute inset-0 opacity-10"
                  style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                {/* Pulsing status dot */}
                <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full"
                  style={{ background: `${STATUS_CFG[nextTrip.orderStatus]?.color}20`, border: `1px solid ${STATUS_CFG[nextTrip.orderStatus]?.color}40` }}>
                  <motion.span
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1.6 }}
                    className="w-2 h-2 rounded-full"
                    style={{ background: STATUS_CFG[nextTrip.orderStatus]?.color }}
                  />
                  <span className="text-xs font-bold" style={{ color: STATUS_CFG[nextTrip.orderStatus]?.color }}>
                    {nextTrip.orderStatus}
                  </span>
                </div>
                <div className="absolute bottom-4 left-5">
                  <p className="text-2xl font-black text-theme-text">{nextTrip.carName} {nextTrip.carModel}</p>
                </div>
              </div>

              <div className="p-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-5">
                  {[
                    [<Calendar size={14} key="c" />, 'Pickup',   fmtDate(nextTrip.tripStartDate)],
                    [<Calendar size={14} key="e" />, 'Return',   fmtDate(nextTrip.tripEndDate)],
                    [<MapPin   size={14} key="m" />, 'City',     nextTrip.city],
                  ].map(([icon, label, val]) => (
                    <div key={label}>
                      <div className="flex items-center gap-1.5 text-xs text-theme-text-muted mb-0.5">
                        <span className="text-theme-primary">{icon}</span>{label}
                      </div>
                      <p className="text-sm font-semibold text-theme-text">{val}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <motion.button
                    onClick={() => onTabChange?.('trips')}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-theme-primary-fg"
                    style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}
                  >
                    View Details <ArrowRight size={13} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="card-base p-10 flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-theme-surface-alt flex items-center justify-center mb-4">
                <CarFront size={28} className="text-theme-text-disabled" />
              </div>
              <h3 className="text-base font-bold text-theme-text mb-2">No upcoming trips</h3>
              <p className="text-sm text-theme-text-muted mb-5">Ready for your next adventure?</p>
              <Link to="/dashboard">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-theme-primary-fg"
                  style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
                  <Zap size={15} /> Browse Cars
                </motion.div>
              </Link>
            </motion.div>
          )}
        </div>

        {/* Activity feed */}
        <div className="xl:col-span-2">
          <motion.h2
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="text-sm font-black text-theme-text uppercase tracking-widest mb-4"
          >
            Recent Activity
          </motion.h2>

          <div className="card-base p-0 overflow-hidden">
            {recentActivity.length === 0 ? (
              <p className="text-center py-10 text-sm text-theme-text-muted">No activity yet</p>
            ) : (
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[26px] top-0 bottom-0 w-px bg-theme-border/50" />

                {recentActivity.map((order, i) => {
                  const cfg = STATUS_CFG[order.orderStatus] || STATUS_CFG.Pending;
                  const StatusIcon = cfg.icon;
                  return (
                    <motion.div
                      key={order._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.07, type: 'spring', stiffness: 300, damping: 24 }}
                      className="relative flex items-start gap-4 px-5 py-3.5 hover:bg-theme-surface-alt/50 transition-colors group"
                    >
                      <div
                        className="relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: `${cfg.color}20`, border: `1px solid ${cfg.color}40` }}
                      >
                        <StatusIcon size={12} style={{ color: cfg.color }} />
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <p className="text-sm font-semibold text-theme-text truncate">
                          {order.carName} {order.carModel}
                        </p>
                        <p className="text-[11px] text-theme-text-muted mt-0.5"
                          style={{ color: cfg.color }}>
                          {order.orderStatus} · {order.city}
                        </p>
                      </div>
                      <span className="text-[10px] text-theme-text-disabled shrink-0 pt-0.5">
                        {fmtDate(order.tripStartDate)}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievement strip */}
      {orders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card-base p-5 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)/0.08), rgb(var(--clr-accent)/0.05))' }}
        >
          <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10">
            <Trophy size={80} className="text-theme-primary" />
          </div>
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
              <Star size={22} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-theme-text">
                {completed >= 10 ? 'Road Warrior' : completed >= 5 ? 'Explorer' : completed >= 1 ? 'First Drive' : 'New Member'}
              </p>
              <p className="text-xs text-theme-text-muted mt-0.5">
                {completed >= 10
                  ? '10+ trips completed — you know the roads!'
                  : completed >= 5
                    ? `${completed} trips done · ${10 - completed} more for Road Warrior`
                    : completed >= 1
                      ? `${completed} trip completed · keep exploring`
                      : 'Complete your first trip to earn your badge'}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default OverviewTab;
