import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, IndianRupee, Car, ClipboardList } from 'lucide-react';
import PropTypes from 'prop-types';
import { useTheme } from '../../context/ThemeContext.jsx';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// Resolve CSS custom properties at render time — avoids passing raw CSS var()
// strings to SVG attributes in Recharts where they may not resolve.
const useCssVar = (varName) => {
  const { colorTheme, isDark } = useTheme();
  return useMemo(() => {
    if (typeof document === 'undefined') return '#6366f1';
    const val = getComputedStyle(document.documentElement)
      .getPropertyValue(varName)
      .trim();
    return val ? `rgb(${val})` : '#6366f1';
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [varName, colorTheme, isDark]);
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-theme-surface border border-theme-border px-4 py-3 shadow-modal text-xs">
      {label && <p className="font-bold text-theme-text mb-2">{label}</p>}
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 text-theme-text-muted">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: <span className="font-bold text-theme-text ml-1">{p.value}</span>
        </div>
      ))}
    </div>
  );
};
CustomTooltip.propTypes = { active: PropTypes.bool, payload: PropTypes.array, label: PropTypes.any };

const AnalyticsTab = ({ orders, cars }) => {
  const primary = useCssVar('--clr-primary');
  const accent  = useCssVar('--clr-accent');
  const muted   = useCssVar('--clr-text-muted');
  const border  = useCssVar('--clr-border');

  const STATUS_COLORS = {
    Pending:   '#f59e0b',
    Confirmed: '#3b82f6',
    Completed: '#10b981',
    Cancelled: '#ef4444',
  };

  const monthlyBookings = useMemo(() => {
    const c = {};
    orders.forEach(o => { if (o.createdAt) { const m = new Date(o.createdAt).getMonth(); c[m] = (c[m]||0) + 1; } });
    return MONTHS.map((month, i) => ({ month, bookings: c[i] || 0 }));
  }, [orders]);

  const monthlyRevenue = useMemo(() => {
    const r = {};
    orders.filter(o => o.orderStatus === 'Completed').forEach(o => {
      if (!o.createdAt) return;
      const m = new Date(o.createdAt).getMonth();
      const days = o.tripStartDate && o.tripEndDate
        ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000))
        : 1;
      r[m] = (r[m]||0) + (o.price_per_day || 0) * days;
    });
    return MONTHS.map((month, i) => ({ month, revenue: Math.round((r[i]||0) / 1000) }));
  }, [orders]);

  const statusData = useMemo(() => {
    const c = {};
    orders.forEach(o => { c[o.orderStatus] = (c[o.orderStatus]||0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const carTypeData = useMemo(() => {
    const c = {};
    cars.forEach(car => { const t = car.type || 'Other'; c[t] = (c[t]||0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);
  }, [cars]);

  const completed  = orders.filter(o => o.orderStatus === 'Completed').length;
  const totalRevenue = useMemo(() => orders.filter(o => o.orderStatus === 'Completed').reduce((acc, o) => {
    const days = o.tripStartDate && o.tripEndDate
      ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000))
      : 1;
    return acc + (o.price_per_day || 0) * days;
  }, 0), [orders]);

  const statSummary = [
    { icon: ClipboardList, label: 'Total Orders',  value: orders.length,              grad: 'from-blue-500 to-blue-700' },
    { icon: TrendingUp,    label: 'Completed',      value: completed,                  grad: 'from-emerald-500 to-emerald-700' },
    { icon: Car,           label: 'Fleet Size',     value: cars.length,                grad: 'from-violet-500 to-violet-700' },
    { icon: IndianRupee,   label: 'Revenue (est.)', value: `₹${Math.round(totalRevenue/1000)}K`, grad: 'from-amber-400 to-amber-600' },
  ];

  const axisProps = {
    tick: { fill: muted, fontSize: 11 },
    axisLine: false,
    tickLine: false,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-bold text-theme-text">Analytics & Reports</h2>
        <p className="text-xs text-theme-text-muted mt-0.5">Platform performance at a glance</p>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statSummary.map(({ icon: Icon, label, value, grad }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="card-base p-5 flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${grad} flex items-center justify-center shrink-0`}>
              <Icon size={18} className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-theme-text-muted truncate">{label}</p>
              <p className="text-2xl font-black text-theme-text leading-tight">{value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* Monthly bookings */}
        <div className="card-base p-5">
          <h3 className="text-sm font-bold text-theme-text mb-5">Monthly Bookings</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyBookings} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: `${primary}18` }} />
              <Bar dataKey="bookings" name="Bookings" fill={primary} radius={[3,3,0,0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue trend */}
        <div className="card-base p-5">
          <h3 className="text-sm font-bold text-theme-text mb-5">Revenue Trend (₹K)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyRevenue} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="rev-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={primary} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={primary} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" name="₹K" stroke={primary} strokeWidth={2.5}
                fill="url(#rev-grad)" dot={{ fill: primary, r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status breakdown */}
        <div className="card-base p-5">
          <h3 className="text-sm font-bold text-theme-text mb-5">Bookings by Status</h3>
          {statusData.length === 0 ? (
            <p className="text-center py-16 text-sm text-theme-text-muted">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={80} innerRadius={42}
                  label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                  labelLine={{ stroke: muted, strokeWidth: 1 }}>
                  {statusData.map(e => (
                    <Cell key={e.name} fill={STATUS_COLORS[e.name] || primary} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Fleet by type */}
        <div className="card-base p-5">
          <h3 className="text-sm font-bold text-theme-text mb-5">Fleet by Type</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={carTypeData} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} horizontal={false} />
              <XAxis type="number" {...axisProps} />
              <YAxis type="category" dataKey="name" {...axisProps} width={72} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: `${accent}18` }} />
              <Bar dataKey="value" name="Cars" fill={accent} radius={[0,3,3,0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

AnalyticsTab.propTypes = {
  orders: PropTypes.array.isRequired,
  cars:   PropTypes.array.isRequired,
};

export default AnalyticsTab;
