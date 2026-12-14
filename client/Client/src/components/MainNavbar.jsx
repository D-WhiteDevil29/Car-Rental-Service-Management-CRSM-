import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Sun, Moon, Menu, X, ChevronDown, User, LayoutDashboard,
  LogOut, ShieldCheck, Car, ClipboardList, ArrowRight, Zap,
} from 'lucide-react';
import { useTheme }   from '../context/ThemeContext.jsx';
import { handleSuccess } from './msgHandler.jsx';
import MainLogo from '../assets/images/CRSM_LOGO.png';

const NAV_LINKS = [
  { label: 'Home',       to: '/' },
  { label: 'About',      to: '/about' },
  { label: 'Rent a Car', to: '/dashboard' },
  { label: 'Contact',    to: '/contact-us' },
];

const MainNavbar = () => {
  const { mode, toggleMode } = useTheme();
  const isDark = mode === 'dark';

  const [scrolled,     setScrolled]     = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isLoggedIn,   setIsLoggedIn]   = useState(false);
  const [loggedUser,   setLoggedUser]   = useState(null);
  const [hoveredLink,  setHoveredLink]  = useState(null);

  const dropdownRef = useRef(null);
  const navigate    = useNavigate();
  const location    = useLocation();
  const isHome      = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('loggedInUser');
    if (stored) {
      try { setLoggedUser(JSON.parse(stored)); setIsLoggedIn(true); }
      catch { setIsLoggedIn(false); setLoggedUser(null); }
    } else { setIsLoggedIn(false); setLoggedUser(null); }
  }, [location.pathname]);

  useEffect(() => {
    const h = e => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => { setMobileOpen(false); setDropdownOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInUser');
    setIsLoggedIn(false); setLoggedUser(null); setDropdownOpen(false);
    handleSuccess('Logged out successfully');
    navigate('/');
  };

  const initials  = loggedUser?.username?.slice(0, 2).toUpperCase() || '?';
  const useGlass  = scrolled || mobileOpen || !isHome;

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${useGlass ? 'glass-nav shadow-nav' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center h-[72px] gap-6">

            {/* ── Logo ─────────────────────────────────────────── */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group mr-auto lg:mr-0">
              <div className="relative">
                <motion.div
                  className="absolute inset-0 rounded-full blur-lg opacity-0 group-hover:opacity-80 transition-opacity duration-500"
                  style={{ background: 'rgb(var(--clr-primary))' }}
                />
                <motion.img
                  src={MainLogo}
                  alt="Let's Go"
                  className="relative h-10 w-auto"
                  whileHover={{ rotate: [-2, 2, -1, 0], scale: 1.08 }}
                  transition={{ duration: 0.4, type: 'spring' }}
                />
              </div>
              <motion.span
                className={`text-base font-black tracking-tight hidden sm:block transition-colors duration-200 ${isHome && !scrolled ? 'text-white' : 'text-theme-text'}`}
                whileHover={{ letterSpacing: '0.03em' }}
                transition={{ duration: 0.2 }}
              >
                Let&apos;s Go
              </motion.span>
            </Link>

            {/* ── Desktop nav links — shared sliding hover pill ── */}
            <div
              className="hidden lg:flex items-center gap-0.5 flex-1 justify-center"
              onMouseLeave={() => setHoveredLink(null)}
            >
              {NAV_LINKS.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onMouseEnter={() => setHoveredLink(link.to)}
                  className={({ isActive }) => [
                    'relative px-4 py-2 text-sm font-semibold rounded-xl transition-colors duration-150 z-10',
                    isActive
                      ? isHome && !scrolled ? 'text-white' : 'text-theme-primary'
                      : isHome && !scrolled ? 'text-white/70 hover:text-white' : 'text-theme-text-muted hover:text-theme-text',
                  ].join(' ')}
                >
                  {({ isActive }) => (
                    <>
                      {/* Shared hover pill — slides between items */}
                      {hoveredLink === link.to && (
                        <motion.span
                          layoutId="nav-hover-bg"
                          className={`absolute inset-0 rounded-xl ${isHome && !scrolled ? 'bg-white/10' : 'bg-theme-surface-alt'}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                        />
                      )}

                      <span className="relative z-10">{link.label}</span>

                      {/* Active dot indicator */}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-dot"
                          className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isHome && !scrolled ? 'bg-white' : 'bg-theme-primary'}`}
                          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>

            {/* ── Right controls ────────────────────────────────── */}
            <div className="flex items-center gap-1.5">

              {/* Mode toggle — spinning animation */}
              <motion.button
                onClick={toggleMode}
                whileHover={{ scale: 1.1 }}
                whileTap={{ rotate: 180, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${isHome && !scrolled ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt'}`}
                aria-label={isDark ? 'Light mode' : 'Dark mode'}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isDark ? 'moon' : 'sun'}
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0,   opacity: 1, scale: 1 }}
                    exit={{    rotate:  90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                    className="block"
                  >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              {/* User dropdown */}
              {isLoggedIn ? (
                <div className="relative hidden lg:block" ref={dropdownRef}>
                  <motion.button
                    onClick={() => setDropdownOpen(p => !p)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-2xl hover:bg-theme-surface-alt transition-colors"
                  >
                    <motion.div
                      className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-black"
                      style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}
                      whileHover={{ rotate: 5 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                    >
                      {initials}
                    </motion.div>
                    <span className={`text-sm font-semibold max-w-[100px] truncate hidden lg:block ${isHome && !scrolled ? 'text-white' : 'text-theme-text'}`}>
                      {loggedUser?.username}
                    </span>
                    <motion.span
                      animate={{ rotate: dropdownOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className={isHome && !scrolled ? 'text-white/50' : 'text-theme-text-muted'}
                    >
                      <ChevronDown size={13} />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -8 }}
                        animate={{ opacity: 1, scale: 1,    y:  0 }}
                        exit={{   opacity: 0, scale: 0.96, y: -4 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                        className="absolute right-0 top-full mt-2 w-52 bg-theme-surface border border-theme-border rounded-2xl shadow-modal overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 border-b border-theme-border"
                          style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)/0.06), rgb(var(--clr-accent)/0.04))' }}>
                          <p className="text-xs text-theme-text-muted">Signed in as</p>
                          <p className="text-sm font-bold text-theme-text truncate mt-0.5">{loggedUser?.email}</p>
                          {loggedUser?.isAdmin && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-theme-accent mt-1">
                              <ShieldCheck size={11} /> Administrator
                            </span>
                          )}
                        </div>
                        <div className="py-1">
                          {[
                            { icon: User,          label: 'My Dashboard', to: '/user-dashboard' },
                            { icon: ClipboardList, label: 'My Trips',    to: '/user-dashboard' },
                            { icon: loggedUser?.isAdmin ? ShieldCheck : LayoutDashboard,
                              label: loggedUser?.isAdmin ? 'Admin Panel' : 'Dashboard',
                              to: loggedUser?.isAdmin ? '/admin-dashboard' : '/dashboard' },
                          ].map(({ icon: Icon, label, to }, i) => (
                            <motion.div
                              key={to}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.05 }}
                            >
                              <Link to={to}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-theme-text hover:bg-theme-surface-alt transition-colors group">
                                <Icon size={14} className="text-theme-text-muted group-hover:text-theme-primary transition-colors" />
                                {label}
                                <ArrowRight size={11} className="ml-auto text-theme-text-disabled opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                              </Link>
                            </motion.div>
                          ))}
                        </div>
                        <div className="border-t border-theme-border py-1">
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-theme-error hover:bg-theme-error/10 transition-colors">
                            <LogOut size={14} /> Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link to="/login" className="hidden lg:inline-flex">
                  <motion.span
                    className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all duration-200 relative overflow-hidden ${
                      isHome && !scrolled
                        ? 'text-white border border-white/20 hover:bg-white/10'
                        : 'text-theme-primary-fg'
                    }`}
                    style={!isHome || scrolled ? {
                      background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))',
                      boxShadow: '0 4px 16px rgb(var(--clr-primary)/0.35)',
                    } : {}}
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <Zap size={14} /> Sign In
                  </motion.span>
                </Link>
              )}

              {/* Mobile burger */}
              <motion.button
                onClick={() => setMobileOpen(p => !p)}
                whileTap={{ scale: 0.9 }}
                className={`lg:hidden w-9 h-9 rounded-xl flex items-center justify-center ${isHome && !scrolled ? 'text-white hover:bg-white/10' : 'text-theme-text hover:bg-theme-surface-alt'} transition-colors`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={mobileOpen ? 'x' : 'menu'}
                    initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                    animate={{ rotate: 0,   opacity: 1, scale: 1 }}
                    exit={{    rotate:  90, opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.18 }}
                    className="block"
                  >
                    {mobileOpen ? <X size={21} /> : <Menu size={21} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Full-screen mobile overlay ───────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-overlay"
            initial={{ opacity: 0, clipPath: 'circle(0% at calc(100% - 48px) 36px)' }}
            animate={{ opacity: 1, clipPath: 'circle(150% at calc(100% - 48px) 36px)' }}
            exit={{   opacity: 0, clipPath: 'circle(0% at calc(100% - 48px) 36px)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col"
            style={{ backgroundColor: '#09090B' }}
          >
            {/* Gradient orbs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-0 right-0 w-72 h-72 rounded-full blur-[120px] opacity-20"
                style={{ background: 'rgb(var(--clr-primary))' }} />
              <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full blur-[100px] opacity-15"
                style={{ background: 'rgb(var(--clr-accent))' }} />
            </div>

            {/* Nav links */}
            <div className="relative flex flex-col justify-center flex-1 px-8 py-24">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: 0.1 + i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) => [
                      'flex items-center justify-between py-4 text-3xl font-black tracking-tight border-b border-white/[0.07] transition-colors duration-150',
                      isActive ? 'text-gradient-primary' : 'text-white/80 hover:text-white',
                    ].join(' ')}
                  >
                    {link.label}
                    <ArrowRight size={20} className="text-white/30" />
                  </NavLink>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="mt-10"
              >
                {isLoggedIn ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 rounded-2xl"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black"
                        style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
                        {initials}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{loggedUser?.username}</p>
                        <p className="text-xs text-white/40">{loggedUser?.email}</p>
                      </div>
                    </div>
                    <button onClick={handleLogout}
                      className="w-full py-3 rounded-xl text-sm font-semibold text-white/60 border border-white/10 hover:bg-white/5 transition-colors">
                      Sign out
                    </button>
                  </div>
                ) : (
                  <Link to="/login">
                    <motion.div
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      className="flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-base text-white"
                      style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))', boxShadow: '0 8px 24px rgb(var(--clr-primary)/0.4)' }}
                    >
                      <Zap size={18} /> Sign In Now
                    </motion.div>
                  </Link>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MainNavbar;
