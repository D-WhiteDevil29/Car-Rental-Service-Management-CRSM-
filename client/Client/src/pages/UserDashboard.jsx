import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CarFront, CreditCard, BarChart2,
  User, Menu, X, LogOut, Globe, Bell, ChevronRight,
  Sparkles,
} from 'lucide-react';

import OverviewTab  from '../components/user/OverviewTab.jsx';
import TripsTab     from '../components/user/TripsTab.jsx';
import PaymentsTab  from '../components/user/PaymentsTab.jsx';
import AnalyticsTab from '../components/user/AnalyticsTab.jsx';
import ProfileTab   from '../components/user/ProfileTab.jsx';

const TABS = [
  { key: 'overview',  label: 'Overview',  icon: LayoutDashboard },
  { key: 'trips',     label: 'My Trips',  icon: CarFront },
  { key: 'payments',  label: 'Payments',  icon: CreditCard },
  { key: 'analytics', label: 'Analytics', icon: BarChart2 },
  { key: 'profile',   label: 'Profile',   icon: User },
];

// Direction-aware tab transition
const tabVariants = {
  enter: (dir) => ({
    clipPath: dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
    opacity: 0,
  }),
  center: {
    clipPath: 'inset(0 0 0 0%)',
    opacity: 1,
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  },
  exit: (dir) => ({
    clipPath: dir > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)',
    opacity: 0,
    transition: { duration: 0.28, ease: [0.7, 0, 0.84, 0] },
  }),
};

const UserDashboard = () => {
  const navigate          = useNavigate();
  const [activeTab,   setActiveTab]   = useState('overview');
  const [prevTab,     setPrevTab]     = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user,        setUser]        = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('loggedInUser');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  const tabOrder = TABS.map(t => t.key);
  const direction = prevTab
    ? tabOrder.indexOf(activeTab) - tabOrder.indexOf(prevTab)
    : 1;

  const handleTabChange = (key) => {
    if (key === activeTab) return;
    setPrevTab(activeTab);
    setActiveTab(key);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInUser');
    window.location.href = '/';
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-theme-bg flex theme-transition">

      {/* ── Mobile overlay ────────────────────────────────────── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{   opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside
        className={[
          'fixed top-0 left-0 h-full w-64 z-50 flex flex-col transition-transform duration-300',
          'lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
        style={{ backgroundColor: '#06060F' }}
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-16 -left-16 w-56 h-56 rounded-full blur-[80px] opacity-20"
            style={{ background: 'rgb(var(--clr-primary))' }} />
          <div className="absolute -bottom-10 right-0 w-40 h-40 rounded-full blur-[60px] opacity-15"
            style={{ background: 'rgb(var(--clr-accent))' }} />
        </div>

        {/* Top — brand */}
        <div className="relative flex items-center justify-between px-5 py-5 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
              <Sparkles size={15} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-black text-white tracking-wide">My Account</p>
              <p className="text-[10px] text-white/35">CRSM Dashboard</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/40 hover:text-white p-1 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <motion.button
                key={key}
                onClick={() => handleTabChange(key)}
                whileTap={{ scale: 0.97 }}
                className="relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-150"
                style={{ color: isActive ? 'white' : 'rgba(255,255,255,0.4)' }}
              >
                {isActive && (
                  <>
                    {/* Sliding background */}
                    <motion.div
                      layoutId="user-sidebar-bg"
                      className="absolute inset-0 rounded-xl"
                      style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)/0.22), rgb(var(--clr-accent)/0.10))' }}
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                    />
                    {/* Left accent bar */}
                    <motion.div
                      layoutId="user-sidebar-bar"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                      style={{ background: 'linear-gradient(to bottom, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                    />
                  </>
                )}

                <motion.span
                  className="relative z-10"
                  animate={{ color: isActive ? 'rgb(var(--clr-primary))' : 'rgba(255,255,255,0.4)' }}
                  transition={{ duration: 0.2 }}
                >
                  <Icon size={16} />
                </motion.span>
                <span className="relative z-10">{label}</span>
              </motion.button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="mx-4 h-px bg-white/[0.06]" />

        {/* Quick links */}
        <div className="px-3 py-3 space-y-0.5">
          <Link to="/dashboard" className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs text-white/35 hover:text-white/70 hover:bg-white/[0.04] transition-all group">
            <Globe size={14} />
            Browse Cars
            <ChevronRight size={11} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut size={14} /> Sign out
          </button>
        </div>

        {/* User info */}
        <div className="mx-3 mb-4 mt-2 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0"
              style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.username || 'User'}</p>
              <p className="text-[10px] text-white/35 truncate">{user?.email || ''}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0">

        {/* Top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-4 px-4 sm:px-6 h-[64px] bg-theme-surface/90 backdrop-blur-xl border-b border-theme-border/50 theme-transition">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors"
          >
            <Menu size={20} />
          </button>

          <div className="hidden lg:flex items-center gap-2 text-sm text-theme-text-muted">
            <span className="text-theme-text-disabled">Account</span>
            <ChevronRight size={13} />
            <span className="font-semibold text-theme-text">
              {TABS.find(t => t.key === activeTab)?.label}
            </span>
          </div>

          <div className="lg:hidden">
            <h1 className="text-sm font-bold text-theme-text">
              {TABS.find(t => t.key === activeTab)?.label}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link to="/dashboard">
              <motion.div
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-theme-primary-fg"
                style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}
              >
                <CarFront size={14} /> Book a Car
              </motion.div>
            </Link>

            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black"
              style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
              {initials}
            </div>
          </div>
        </header>

        {/* Tab content — clip-path reveal */}
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <AnimatePresence custom={direction} mode="wait">
            <motion.div
              key={activeTab}
              custom={direction}
              variants={tabVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="min-h-full"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
                {activeTab === 'overview'  && <OverviewTab  user={user} onTabChange={handleTabChange} />}
                {activeTab === 'trips'     && <TripsTab     user={user} />}
                {activeTab === 'payments'  && <PaymentsTab  user={user} />}
                {activeTab === 'analytics' && <AnalyticsTab user={user} />}
                {activeTab === 'profile'   && <ProfileTab   user={user} onUserUpdate={setUser} />}
              </div>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile bottom nav */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex items-stretch h-16 bg-theme-surface/95 backdrop-blur-xl border-t border-theme-border">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => handleTabChange(key)}
                className="flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold relative transition-colors duration-150"
                style={{ color: isActive ? 'rgb(var(--clr-primary))' : 'rgb(var(--clr-text-disabled))' }}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobile-tab-indicator"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full"
                    style={{ background: 'rgb(var(--clr-primary))' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  />
                )}
                <Icon size={19} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default UserDashboard;
