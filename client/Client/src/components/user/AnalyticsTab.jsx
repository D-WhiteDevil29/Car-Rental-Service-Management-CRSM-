import { useState, useEffect, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { Trophy, MapPin, CarFront, TrendingUp, Calendar, IndianRupee } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../App.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const STATUS_COLORS = {
  Pending: '#f59e0b', Confirmed: '#3b82f6', Completed: '#10b981', Cancelled: '#ef4444',
};

const useCssVar = (name) => {
  const { colorTheme, isDark } = useTheme();
  return useMemo(() => {
    if (typeof document === 'undefined') return '#6366f1';
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v ? `rgb(${v})` : '#6366f1';
  }, [name, colorTheme, isDark]);
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-theme-surface border border-theme-border px-4 py-3 rounded-xl shadow-modal text-xs">
      {label && <p className="font-bold text-theme-text mb-1.5">{label}</p>}
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-theme-text-muted">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: <span className="font-bold text-theme-text ml-1">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// Animated progress bar
const ProgressBar = ({ label, pct, color, delay, count }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref} className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-theme-text-muted">{label}</span>
        <span className="font-bold text-theme-text">{count} trip{count !== 1 ? 's' : ''}</span>
      </div>
      <div className="h-2 bg-theme-surface-alt rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={inView ? { width: `${pct}%` } : {}}
          transition={{ duration: 0.8, delay, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
};

const AnalyticsTab = ({ user }) => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const primary = useCssVar('--clr-primary');
  const accent  = useCssVar('--clr-accent');
  const muted   = useCssVar('--clr-text-muted');
  const border  = useCssVar('--clr-border');
  const token   = localStorage.getItem('token');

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

  const monthlySpend = useMemo(() => {
    const r = {};
    orders.filter(o => o.orderStatus === 'Completed').forEach(o => {
      if (!o.createdAt) return;
      const m = new Date(o.createdAt).getMonth();
      const days = o.tripStartDate && o.tripEndDate
        ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000)) : 1;
      r[m] = (r[m] || 0) + (o.price_per_day || 0) * days;
    });
    return MONTHS.map((month, i) => ({ month, spend: Math.round((r[i] || 0) / 100) * 100 }));
  }, [orders]);

  const statusBreak = useMemo(() => {
    const c = {};
    orders.forEach(o => { c[o.orderStatus] = (c[o.orderStatus] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const carTypes = useMemo(() => {
    const c = {};
    orders.forEach(o => { const t = o.carType || 'Unknown'; c[t] = (c[t] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [orders]);

  const topCity = useMemo(() => {
    const c = {};
    orders.forEach(o => { if (o.city) c[o.city] = (c[o.city] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
  }, [orders]);

  const totalSpent = useMemo(() =>
    orders.filter(o => o.orderStatus === 'Completed').reduce((a, o) => {
      const d = o.tripStartDate && o.tripEndDate
        ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000)) : 1;
      return a + (o.price_per_day || 0) * d;
    }, 0)
  , [orders]);

  const badge = orders.filter(o => o.orderStatus === 'Completed').length >= 10 ? 'Road Warrior'
              : orders.filter(o => o.orderStatus === 'Completed').length >= 5  ? 'Explorer'
              : orders.filter(o => o.orderStatus === 'Completed').length >= 1  ? 'First Drive'
              : 'New Member';

  const HIGHLIGHTS = [
    { icon: Trophy,       label: 'Rank',          value: badge,                              grad: 'from-amber-400 to-amber-600' },
    { icon: MapPin,       label: 'Top City',       value: topCity,                            grad: 'from-blue-500 to-blue-700' },
    { icon: IndianRupee,  label: 'Total Spent',    value: `₹${Math.round(totalSpent/1000)}K`, grad: 'from-emerald-500 to-emerald-700' },
    { icon: TrendingUp,   label: 'All Bookings',   value: orders.length,                      grad: 'from-violet-500 to-violet-700' },
  ];

  const axisProps = { tick: { fill: muted, fontSize: 11 }, axisLine: false, tickLine: false };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-theme-text tracking-tight">Your Analytics</h1>
        <p className="text-sm text-theme-text-muted mt-0.5">Personal insights from your rental history</p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {HIGHLIGHTS.map(({ icon: Icon, label, value, grad }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08, type: 'spring', stiffness: 300, damping: 24 }}
            className="card-base p-5 flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shrink-0 shadow-sm`}>
              <Icon size={18} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-theme-text-disabled uppercase tracking-wide">{label}</p>
              <p className="text-base font-black text-theme-text truncate">{value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Spending trend */}
        <div className="card-base p-5">
          <h3 className="text-sm font-black text-theme-text mb-5">Monthly Spending</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlySpend} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={primary} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="spend" name="₹" stroke={primary} strokeWidth={2.5}
                fill="url(#spendGrad)" dot={{ fill: primary, r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status breakdown */}
        <div className="card-base p-5">
          <h3 className="text-sm font-black text-theme-text mb-5">Trips by Status</h3>
          {statusBreak.length === 0 ? (
            <p className="text-center py-16 text-sm text-theme-text-muted">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusBreak} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={80} innerRadius={45}
                  label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                  labelLine={{ stroke: muted, strokeWidth: 1 }}>
                  {statusBreak.map(e => <Cell key={e.name} fill={STATUS_COLORS[e.name] || primary} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Status progress bars */}
      {statusBreak.length > 0 && (
        <div className="card-base p-6">
          <h3 className="text-sm font-black text-theme-text mb-6">Booking Status Breakdown</h3>
          <div className="space-y-5">
            {statusBreak.map(({ name, value }, i) => (
              <ProgressBar
                key={name}
                label={name}
                count={value}
                pct={Math.round((value / orders.length) * 100)}
                color={STATUS_COLORS[name] || primary}
                delay={i * 0.1}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsTab;
