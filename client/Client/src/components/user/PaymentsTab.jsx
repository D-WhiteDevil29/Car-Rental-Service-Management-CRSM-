import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { IndianRupee, Calendar, CheckCircle2, Clock, TrendingUp, ArrowUpRight } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../../App.jsx';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const CountUp = ({ value, prefix = '', suffix = '', decimals = 0 }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = null;
    const run = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1200, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(decimals ? parseFloat((eased * value).toFixed(decimals)) : Math.round(eased * value));
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }, [inView, value, decimals]);
  return <span ref={ref}>{prefix}{n.toLocaleString('en-IN')}{suffix}</span>;
};

const PaymentsTab = ({ user }) => {
  const [orders,  setOrders]  = useState([]);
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

  const payments = useMemo(() => orders.map(o => {
    const days = o.tripStartDate && o.tripEndDate
      ? Math.max(1, Math.ceil((new Date(o.tripEndDate) - new Date(o.tripStartDate)) / 86400000)) : 1;
    const amount = (o.price_per_day || 0) * days;
    const status = o.orderStatus === 'Completed' ? 'Paid'
                 : o.orderStatus === 'Cancelled' ? 'Refunded'
                 : 'Pending';
    return { ...o, amount, status, days };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [orders]);

  const totalPaid     = useMemo(() => payments.filter(p => p.status === 'Paid').reduce((a, p) => a + p.amount, 0), [payments]);
  const totalPending  = useMemo(() => payments.filter(p => p.status === 'Pending').reduce((a, p) => a + p.amount, 0), [payments]);
  const thisMonth     = useMemo(() => {
    const now = new Date();
    return payments.filter(p => {
      const d = new Date(p.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).reduce((a, p) => a + p.amount, 0);
  }, [payments]);

  const STATUS_PILL = {
    Paid:     { bg: '#10b98118', color: '#10b981', border: '#10b98135' },
    Pending:  { bg: '#f59e0b18', color: '#f59e0b', border: '#f59e0b35' },
    Refunded: { bg: '#6366f118', color: '#6366f1', border: '#6366f135' },
  };

  const SUMMARY = [
    { icon: IndianRupee, label: 'Total Paid',    value: Math.round(totalPaid/100)*100,   gradient: 'from-emerald-500 to-emerald-700' },
    { icon: Clock,       label: 'Pending',       value: Math.round(totalPending/100)*100,gradient: 'from-amber-400 to-amber-600' },
    { icon: TrendingUp,  label: 'This Month',    value: Math.round(thisMonth/100)*100,   gradient: 'from-blue-500 to-blue-700' },
    { icon: ArrowUpRight,label: 'Transactions',  value: payments.length,                 gradient: 'from-violet-500 to-violet-700', noPrefix: true },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-theme-text tracking-tight">Payments</h1>
        <p className="text-sm text-theme-text-muted mt-0.5">Your complete billing history</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {SUMMARY.map(({ icon: Icon, label, value, gradient, noPrefix }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, type: 'spring', stiffness: 260, damping: 22 }}
            className="card-base p-5 relative overflow-hidden group"
          >
            <div className={`absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 bg-gradient-to-br ${gradient}`} />
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 shadow-sm`}>
              <Icon size={16} className="text-white" />
            </div>
            <p className="text-xs font-bold text-theme-text-disabled uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-2xl font-black tracking-tight bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
              <CountUp value={value} prefix={noPrefix ? '' : '₹'} />
            </p>
          </motion.div>
        ))}
      </div>

      {/* Payments table */}
      <div className="card-base overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme-border/50">
          <h3 className="text-sm font-black text-theme-text tracking-tight">Transaction History</h3>
          <span className="text-xs text-theme-text-muted">{payments.length} records</span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-12 bg-theme-surface-alt rounded-xl animate-pulse" />)}
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-14 text-sm text-theme-text-muted">No transactions yet.</div>
        ) : (
          <>
            {/* Desktop header */}
            <div className="hidden sm:grid grid-cols-12 px-6 py-2.5 bg-theme-surface-alt/50 text-[10px] font-black text-theme-text-disabled uppercase tracking-widest">
              <div className="col-span-4">Booking</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2">Days</div>
              <div className="col-span-2">Amount</div>
              <div className="col-span-2">Status</div>
            </div>

            <div className="divide-y divide-theme-border/30">
              {payments.map((p, i) => {
                const pill = STATUS_PILL[p.status] || STATUS_PILL.Pending;
                return (
                  <motion.div
                    key={p._id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="grid grid-cols-12 px-6 py-4 items-center hover:bg-theme-surface-alt/40 transition-colors"
                  >
                    <div className="col-span-12 sm:col-span-4 mb-2 sm:mb-0">
                      <p className="font-semibold text-theme-text text-sm">{p.carName} {p.carModel}</p>
                      <p className="text-xs text-theme-text-muted">{p.city}</p>
                    </div>
                    <div className="col-span-4 sm:col-span-2 text-xs text-theme-text-muted">{fmtDate(p.createdAt)}</div>
                    <div className="col-span-2 text-xs text-theme-text-muted">{p.days}d</div>
                    <div className="col-span-3 sm:col-span-2 font-black text-theme-text">₹{p.amount.toLocaleString('en-IN')}</div>
                    <div className="col-span-3 sm:col-span-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold"
                        style={{ background: pill.bg, color: pill.color, border: `1px solid ${pill.border}` }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: pill.color }} />
                        {p.status}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentsTab;
