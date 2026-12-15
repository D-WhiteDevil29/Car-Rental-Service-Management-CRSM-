import { API_URL } from '../App.jsx';
import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Car, ClipboardList, Users, BarChart2,
  Settings, Menu, X, LogOut, Bell, RefreshCw, ChevronRight,
  ShieldCheck, Globe, ArrowLeft, ScrollText,
} from 'lucide-react';
import axios from 'axios';

import { toast }    from './ui/index.js';
import OverviewTab  from './admin/OverviewTab.jsx';
import FleetTab     from './admin/FleetTab.jsx';
import BookingsTab  from './admin/BookingsTab.jsx';
import CustomersTab from './admin/CustomersTab.jsx';
import AnalyticsTab from './admin/AnalyticsTab.jsx';
import SettingsTab  from './admin/SettingsTab.jsx';
import AuditLogTab  from './admin/AuditLogTab.jsx';
import MainLogo     from '../assets/images/CRSM_LOGO.png';

const TABS = [
  { key: 'overview',  label: 'Overview',  icon: LayoutDashboard, desc: 'Dashboard summary' },
  { key: 'fleet',     label: 'Fleet',     icon: Car,             desc: 'Manage vehicles' },
  { key: 'bookings',  label: 'Bookings',  icon: ClipboardList,   desc: 'All reservations' },
  { key: 'customers', label: 'Customers', icon: Users,           desc: 'User management' },
  { key: 'analytics', label: 'Analytics', icon: BarChart2,       desc: 'Reports & trends' },
  { key: 'auditlog',  label: 'Audit Log', icon: ScrollText,      desc: 'Role change history' },
  { key: 'settings',  label: 'Settings',  icon: Settings,        desc: 'Platform config' },
];

const TAB_TITLES = {
  overview:  'Dashboard Overview',
  fleet:     'Fleet Management',
  bookings:  'All Bookings',
  customers: 'Customers',
  analytics: 'Analytics & Reports',
  auditlog:  'Audit Log',
  settings:  'Platform Settings',
};

const AdminPanel = () => {
  const navigate    = useNavigate();
  const [activeTab,   setActiveTab]   = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cars,        setCars]        = useState([]);
  const [orders,      setOrders]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  const loggedUser = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
  const initials   = loggedUser?.username?.slice(0, 2).toUpperCase() || 'AD';
  const token      = localStorage.getItem('token');

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [carsRes, ordersRes] = await Promise.all([
        fetch(`${API_URL}/admin/cars`),
        axios.get(`${API_URL}/api/orders/admin`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const carsData = await carsRes.json();
      setCars(carsData.cars || []);
      setOrders(ordersRes.data || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCarDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/admin/delete-car/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCars(c => c.filter(x => x._id !== id));
      toast.success('Vehicle removed from fleet');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete vehicle');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInUser');
    navigate('/');
    window.location.reload();
  };

  const pendingCount = orders.filter(o => o.orderStatus === 'Pending').length;

  const handleTabChange = (key) => {
    setActiveTab(key);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-theme-bg flex font-display theme-transition">

      {/* ── Mobile overlay ──────────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ─────────────────────────────────────────────────── */}
      <aside
        className={[
          'fixed top-0 left-0 h-full w-64 z-50 flex flex-col transition-transform duration-300',
          'lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        style={{ backgroundColor: '#080810' }}
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full blur-[80px] opacity-20"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-primary)), transparent 70%)' }} />
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full blur-[60px] opacity-15"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-accent)), transparent 70%)' }} />
        </div>

        {/* Logo row */}
        <div className="relative flex items-center justify-between px-5 py-5 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-theme-primary/20 border border-theme-primary/30 flex items-center justify-center">
              <ShieldCheck size={16} className="text-theme-primary" />
            </div>
            <div>
              <p className="text-xs font-black text-white tracking-wide">CRSM Admin</p>
              <p className="text-[10px] text-white/35">Control Panel</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/40 hover:text-white p-1 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <motion.button
                key={key}
                onClick={() => handleTabChange(key)}
                whileTap={{ scale: 0.98 }}
                className={[
                  'relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150',
                  isActive
                    ? 'text-white'
                    : 'text-white/40 hover:text-white/80 hover:bg-white/[0.04]',
                ].join(' ')}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)/0.25), rgb(var(--clr-accent)/0.12))' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  />
                )}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-theme-primary" />
                )}
                <Icon size={16} className="relative shrink-0" />
                <span className="relative">{label}</span>
                {key === 'bookings' && pendingCount > 0 && (
                  <span className="relative ml-auto min-w-[18px] h-[18px] rounded-full bg-theme-error text-white text-[10px] font-bold flex items-center justify-center px-1 shrink-0">
                    {pendingCount > 9 ? '9+' : pendingCount}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="mx-4 h-px bg-white/[0.06]" />

        {/* Quick links */}
        <div className="px-3 py-3 space-y-0.5">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-white/35 hover:text-white/70 hover:bg-white/[0.04] transition-all duration-150"
          >
            <Globe size={15} />
            <span>View Public Site</span>
            <ChevronRight size={12} className="ml-auto" />
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>

        {/* User info */}
        <div className="mx-3 mb-4 mt-2 p-3 rounded-xl bg-white/[0.04] border border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-theme-primary to-theme-accent flex items-center justify-center text-white text-xs font-black shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{loggedUser?.username || 'Admin'}</p>
              <p className="text-[10px] text-white/35 truncate">{loggedUser?.email || 'admin@crsm.in'}</p>
            </div>
            <div className="ml-auto shrink-0">
              <span className="text-[9px] font-bold text-theme-primary bg-theme-primary/15 border border-theme-primary/25 px-2 py-0.5 rounded-full">
                ADMIN
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0">

        {/* Top header */}
        <header className="sticky top-0 z-30 flex items-center gap-4 px-4 sm:px-6 h-[64px] bg-theme-surface/90 backdrop-blur-xl border-b border-theme-border theme-transition">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

          <div className="hidden lg:flex items-center gap-2 text-sm text-theme-text-muted">
            <ShieldCheck size={14} className="text-theme-primary" />
            <span>Admin</span>
            <ChevronRight size={12} />
            <span className="text-theme-text font-semibold">{TAB_TITLES[activeTab]}</span>
          </div>

          <div className="lg:hidden">
            <h1 className="text-sm font-bold text-theme-text">{TAB_TITLES[activeTab]}</h1>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <motion.button
              whileTap={{ rotate: 180 }}
              onClick={() => loadData(true)}
              disabled={refreshing || loading}
              className="p-2 rounded-xl text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors disabled:opacity-40"
              aria-label="Refresh data"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            </motion.button>

            <div className="relative">
              <button className="p-2 rounded-xl text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors">
                <Bell size={16} />
              </button>
              {pendingCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-theme-error text-white text-[9px] font-bold flex items-center justify-center">
                  {pendingCount > 9 ? '9+' : pendingCount}
                </span>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-theme-border">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-theme-primary to-theme-accent flex items-center justify-center text-white text-xs font-bold">
                {initials}
              </div>
              <span className="text-xs font-medium text-theme-text-muted hidden md:block max-w-[100px] truncate">
                {loggedUser?.username}
              </span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0  }}
              exit={{   opacity: 0, y: -6  }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="h-full"
            >
              {loading ? (
                <AdminSkeleton />
              ) : (
                <>
                  {activeTab === 'overview'  && <OverviewTab  cars={cars} orders={orders} />}
                  {activeTab === 'fleet'     && <FleetTab     cars={cars} onDelete={handleCarDelete} onRefresh={() => loadData(true)} />}
                  {activeTab === 'bookings'  && <BookingsTab  orders={orders} onOrdersChange={setOrders} />}
                  {activeTab === 'customers' && <CustomersTab loggedUser={loggedUser} />}
                  {activeTab === 'analytics' && <AnalyticsTab orders={orders} cars={cars} />}
                  {activeTab === 'auditlog'  && <AuditLogTab  loggedUser={loggedUser} />}
                  {activeTab === 'settings'  && <SettingsTab />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

const AdminSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1,2,3,4].map(i => (
        <div key={i} className="h-32 rounded-2xl bg-theme-surface-alt" />
      ))}
    </div>
    <div className="h-72 rounded-2xl bg-theme-surface-alt" />
  </div>
);

export default AdminPanel;
