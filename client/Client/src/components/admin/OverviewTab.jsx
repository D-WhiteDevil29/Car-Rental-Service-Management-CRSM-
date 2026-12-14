import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  ClipboardList, Car, TrendingUp, CheckCircle2,
  XCircle, Clock, AlertCircle, IndianRupee,
  ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import PropTypes from 'prop-types';
/* Badge/orderStatusVariant removed — status now rendered as inline dot+text */

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—';
const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const d = new Date(); d.setHours(+h, +m);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const useCountUp = (target, inView, decimal) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const frames = 90;
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const id = setInterval(() => {
      frame++;
      setCount(decimal ? parseFloat((easeOut(frame/frames)*target).toFixed(1)) : Math.round(easeOut(frame/frames)*target));
      if (frame >= frames) clearInterval(id);
    }, 1000 / 60);
    return () => clearInterval(id);
  }, [inView, target, decimal]);
  return count;
};

const KpiCard = ({ icon: Icon, label, value, suffix, decimal, trend, gradient, gradientText, delay, context }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const count  = useCountUp(value, inView, decimal);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className="relative card-base p-5 overflow-hidden group hover:shadow-card-hover transition-all duration-300"
    >
      {/* Ambient bg glow */}
      <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${gradient}`} />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
            <Icon size={18} className="text-white" />
          </div>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-theme-success' : 'text-theme-error'}`}>
              {trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>

        <p className="text-xs font-semibold text-theme-text-muted uppercase tracking-wider mb-1">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className={`text-3xl font-black tracking-tight bg-gradient-to-r ${gradientText} bg-clip-text text-transparent`}>
            {count}
          </span>
          {suffix && <span className="text-sm font-semibold text-theme-text-muted">{suffix}</span>}
        </div>
        {context && <p className="text-xs text-theme-text-disabled mt-1">{context}</p>}
      </div>
    </motion.div>
  );
};

KpiCard.propTypes = {
  icon: PropTypes.elementType.isRequired, label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired, suffix: PropTypes.string, decimal: PropTypes.bool,
  trend: PropTypes.number, gradient: PropTypes.string.isRequired,
  gradientText: PropTypes.string.isRequired, delay: PropTypes.number, context: PropTypes.string,
};

const STATUS_CONFIG = {
  Pending:   { icon: Clock,         color: 'text-amber-400',  bg: 'bg-amber-400/10'  },
  Confirmed: { icon: AlertCircle,   color: 'text-blue-400',   bg: 'bg-blue-400/10'   },
  Completed: { icon: CheckCircle2,  color: 'text-emerald-400',bg: 'bg-emerald-400/10' },
  Cancelled: { icon: XCircle,       color: 'text-red-400',    bg: 'bg-red-400/10'    },
};

const OverviewTab = ({ cars, orders }) => {
  const activeOrders    = orders.filter(o => ['Pending', 'Confirmed'].includes(o.orderStatus)).length;
  const availableCars   = cars.filter(c => c.available).length;
  const completedOrders = orders.filter(o => o.orderStatus === 'Completed').length;
  const totalRevenue    = orders
    .filter(o => o.orderStatus === 'Completed')
    .reduce((acc, o) => {
      const days = o.tripStartDate && o.tripEndDate
        ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000))
        : 1;
      return acc + (o.price_per_day || 0) * days;
    }, 0);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 7);

  const statusBreakdown = [
    { label: 'Pending',   count: orders.filter(o => o.orderStatus === 'Pending').length,   color: 'bg-amber-400' },
    { label: 'Confirmed', count: orders.filter(o => o.orderStatus === 'Confirmed').length, color: 'bg-blue-400'  },
    { label: 'Completed', count: completedOrders,                                          color: 'bg-emerald-400' },
    { label: 'Cancelled', count: orders.filter(o => o.orderStatus === 'Cancelled').length, color: 'bg-red-400'   },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          icon={TrendingUp}
          label="Total Bookings"
          value={orders.length}
          gradient="from-blue-500 to-blue-700"
          gradientText="from-blue-400 to-blue-600"
          trend={12}
          delay={0}
          context="All time"
        />
        <KpiCard
          icon={ClipboardList}
          label="Active Bookings"
          value={activeOrders}
          gradient="from-violet-500 to-violet-700"
          gradientText="from-violet-400 to-violet-600"
          trend={5}
          delay={0.08}
          context="Pending + Confirmed"
        />
        <KpiCard
          icon={Car}
          label="Available Cars"
          value={availableCars}
          suffix={`/ ${cars.length}`}
          gradient="from-emerald-500 to-emerald-700"
          gradientText="from-emerald-400 to-emerald-600"
          delay={0.16}
          context="Ready to book"
        />
        <KpiCard
          icon={IndianRupee}
          label="Est. Revenue"
          value={Math.round(totalRevenue / 1000)}
          suffix="K"
          gradient="from-amber-400 to-amber-600"
          gradientText="from-amber-400 to-orange-500"
          trend={8}
          delay={0.24}
          context="From completed rides"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent bookings — premium table */}
        <div className="xl:col-span-2 bg-theme-surface rounded-2xl overflow-hidden card-base">
          <div className="flex items-center justify-between px-6 py-5">
            <div>
              <h3 className="text-sm font-black text-theme-text tracking-tight">Recent Bookings</h3>
              <p className="text-xs text-theme-text-muted mt-0.5">{recentOrders.length} latest entries</p>
            </div>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-center py-14 text-sm text-theme-text-muted">No bookings yet</p>
          ) : (
            <div className="divide-y" style={{ borderTop: '1px solid rgb(var(--clr-border)/0.5)' }}>
              {/* Header */}
              <div className="grid grid-cols-12 px-6 py-2.5 bg-theme-surface-alt/50">
                {[['Vehicle', 5], ['Customer', 3], ['Status', 2], ['Date', 2]].map(([h, span]) => (
                  <div key={h} className={`col-span-${span} text-[10px] font-black text-theme-text-disabled uppercase tracking-widest`}>{h}</div>
                ))}
              </div>
              {/* Rows */}
              {recentOrders.map((order, i) => {
                const sc = { Pending: '#f59e0b', Confirmed: '#3b82f6', Completed: '#10b981', Cancelled: '#ef4444' };
                const color = sc[order.orderStatus] || '#888';
                return (
                  <div
                    key={order._id}
                    className="grid grid-cols-12 px-0 group cursor-default transition-all duration-150"
                    style={{ '--status-color': color }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgb(var(--clr-surface-alt)/0.6)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = ''; }}
                  >
                    {/* Status left accent */}
                    <div className="col-span-5 flex items-center pl-0">
                      <div className="w-[3px] self-stretch rounded-r-full shrink-0 opacity-80" style={{ background: color }} />
                      <div className="pl-5 py-4 min-w-0">
                        <p className="font-bold text-theme-text text-sm truncate">{order.carName} {order.carModel}</p>
                        <p className="text-[11px] text-theme-text-disabled mt-0.5 font-mono">{order.carRegistrationNumber}</p>
                      </div>
                    </div>
                    <div className="col-span-3 flex items-center py-4">
                      <div className="min-w-0">
                        <p className="text-sm text-theme-text font-medium truncate">{order.clientName}</p>
                        <p className="text-[11px] text-theme-text-disabled truncate">{order.city}</p>
                      </div>
                    </div>
                    <div className="col-span-2 flex items-center py-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold"
                        style={{
                          background: `${color}20`,
                          color,
                          border: `1px solid ${color}35`,
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                        {order.orderStatus}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center py-4">
                      <span className="text-xs font-medium text-theme-text-muted">{fmtDate(order.tripStartDate)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Status breakdown */}
          <div className="card-base p-5">
            <h3 className="text-sm font-bold text-theme-text mb-4">Booking Status</h3>
            <div className="space-y-3">
              {statusBreakdown.map(({ label, count, color }, i) => {
                const pct = orders.length ? Math.round((count / orders.length) * 100) : 0;
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${color}`} />
                        <span className="text-xs font-medium text-theme-text-muted">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-theme-text">{count}</span>
                        <span className="text-[10px] text-theme-text-disabled w-7 text-right">{pct}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-theme-surface-alt rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease: 'easeOut' }}
                        className={`h-full rounded-full ${color}`}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Fleet snapshot */}
          <div className="card-base p-5">
            <h3 className="text-sm font-bold text-theme-text mb-4">Fleet Snapshot</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Available', value: availableCars,         color: 'text-emerald-400' },
                { label: 'Booked',    value: cars.length - availableCars, color: 'text-amber-400' },
                { label: 'Total',     value: cars.length,            color: 'text-blue-400' },
                { label: 'Completed', value: completedOrders,        color: 'text-violet-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-theme-surface-alt rounded-xl p-3 text-center">
                  <p className={`text-xl font-black ${color}`}>{value}</p>
                  <p className="text-[11px] text-theme-text-muted mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

OverviewTab.propTypes = {
  cars:   PropTypes.array.isRequired,
  orders: PropTypes.array.isRequired,
};

export default OverviewTab;
