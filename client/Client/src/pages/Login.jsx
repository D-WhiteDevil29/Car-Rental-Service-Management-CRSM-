import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, KeyRound, ShieldCheck, Eye, EyeOff,
  CheckCircle, Zap, Clock, Car, ArrowRight, Shield,
} from 'lucide-react';

import { Button }   from '../components/ui/index.js';
import { handleError, handleSuccess } from '../components/msgHandler.jsx';
import { useUser }  from '../context/UserContext.jsx';
import { API_URL }  from '../App.jsx';

const FEATURES = [
  { icon: Zap,       text: 'Instant booking in under 2 minutes' },
  { icon: Shield,    text: 'All rentals fully insured' },
  { icon: Clock,     text: '24/7 roadside support' },
  { icon: Car,       text: '50+ premium vehicles available' },
];

const featureContainer = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.6 } },
};

const featureItem = {
  hidden:  { opacity: 0, x: -24 },
  visible: { opacity: 1, x:   0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

const Login = () => {
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [isAdmin,     setIsAdmin]     = useState(false);
  const [showPass,    setShowPass]    = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [errors,      setErrors]      = useState({});
  const [fieldFocus,  setFieldFocus]  = useState('');

  const { setUser } = useUser();
  const navigate    = useNavigate();

  const validate = () => {
    const e = {};
    if (!email)    e.email    = 'Email is required';
    if (!password) e.password = 'Password is required';
    return e;
  };

  const handleLogin = async evt => {
    evt.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const res    = await fetch(`${API_URL}/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json();
      const { success, message, jwtToken, user, error } = result;

      if (success) {
        localStorage.setItem('token', jwtToken);
        localStorage.setItem('loggedInUser', JSON.stringify(user));
        setUser(user);
        handleSuccess(message || 'Welcome back!');
        // window.location.href forces a full page reload so App.jsx
        // re-reads isAuthenticated from localStorage (useEffect runs once).
        // navigate() alone doesn't retrigger the mount effect.
        setTimeout(() => {
          window.location.href = user.isAdmin ? '/admin-dashboard' : '/dashboard';
        }, 700);
      } else {
        handleError(error?.details?.[0]?.message || message || 'Login failed');
      }
    } catch {
      handleError('Network error — please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'rgb(var(--clr-bg))' }}>

      {/* ── LEFT PANEL — always dark, brand + features ───────────────── */}
      <div
        className="hidden lg:flex lg:w-5/12 xl:w-2/5 relative overflow-hidden flex-col"
        style={{ backgroundColor: '#09090B' }}
      >
        {/* Gradient orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full blur-[150px] opacity-25"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-primary)), transparent 70%)' }} />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full blur-[130px] opacity-15"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-accent)), transparent 70%)' }} />
        </div>

        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="relative flex flex-col h-full px-10 xl:px-14 py-12">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y:   0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-auto"
          >
            <div className="w-10 h-10 rounded-2xl bg-theme-primary/20 border border-theme-primary/30 flex items-center justify-center">
              <Car size={20} className="text-theme-primary" />
            </div>
            <span className="text-lg font-black text-white tracking-tight">Let&apos;s Go</span>
          </motion.div>

          {/* Main copy */}
          <div className="my-auto">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y:  0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-xs font-bold tracking-widest uppercase text-theme-primary mb-5"
            >
              India&apos;s Premier Car Rental
            </motion.p>

            {['Drive', 'Without', 'Limits.'].map((word, i) => (
              <motion.div
                key={word}
                initial={{ opacity: 0, x: -32 }}
                animate={{ opacity: 1, x:   0 }}
                transition={{ delay: 0.3 + i * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className={`font-black leading-[0.9] tracking-tighter ${
                  i < 2
                    ? 'text-white text-5xl xl:text-6xl'
                    : 'text-5xl xl:text-6xl bg-gradient-to-r from-theme-primary to-theme-accent bg-clip-text text-transparent'
                }`}>
                  {word}
                </h2>
              </motion.div>
            ))}

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="mt-5 text-sm text-white/45 leading-relaxed"
            >
              50+ premium vehicles. Instant booking, doorstep delivery, and round-the-clock support across India.
            </motion.p>

            {/* Features */}
            <motion.ul
              variants={featureContainer}
              initial="hidden"
              animate="visible"
              className="mt-8 space-y-3.5"
            >
              {FEATURES.map(({ icon: Icon, text }) => (
                <motion.li key={text} variants={featureItem} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-theme-primary/15 flex items-center justify-center shrink-0">
                    <Icon size={14} className="text-theme-primary" />
                  </div>
                  <span className="text-sm text-white/70">{text}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y:  0 }}
            transition={{ delay: 1.1, duration: 0.5 }}
            className="mt-auto pt-8 border-t border-white/10 flex items-center gap-4"
          >
            <div className="flex -space-x-2">
              {['B','P','R','A','S'].map((l, i) => (
                <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-theme-primary to-theme-accent border-2 border-[#09090B] flex items-center justify-center text-white text-[9px] font-bold">{l}</div>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-white">10,000+ rides completed</p>
              <p className="text-[11px] text-white/40 mt-0.5">★★★★★ 4.9 avg rating</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── RIGHT PANEL — form ───────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-sm">

          {/* Mobile logo (shown when left panel is hidden) */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y:  0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-2 mb-10 lg:hidden"
          >
            <div className="w-8 h-8 rounded-xl bg-theme-primary/15 flex items-center justify-center">
              <Car size={16} className="text-theme-primary" />
            </div>
            <span className="text-sm font-black text-theme-text tracking-tight">Let&apos;s Go</span>
          </motion.div>

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y:  0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-black text-theme-text tracking-tight">Welcome back</h1>
            <p className="mt-2 text-sm text-theme-text-muted">Sign in to your account to continue</p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleLogin} noValidate className="space-y-4">

            {/* Email */}
            <FormField
              id="email" label="Email address" type="email"
              value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })); }}
              icon={<Mail size={15} />} error={errors.email}
              focused={fieldFocus === 'email'}
              onFocus={() => setFieldFocus('email')}
              onBlur={() => setFieldFocus('')}
              autoComplete="email"
            />

            {/* Password */}
            <FormField
              id="password" label="Password" type={showPass ? 'text' : 'password'}
              value={password} onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })); }}
              icon={<KeyRound size={15} />} error={errors.password}
              focused={fieldFocus === 'password'}
              onFocus={() => setFieldFocus('password')}
              onBlur={() => setFieldFocus('')}
              autoComplete="current-password"
              rightSlot={
                <button type="button" onClick={() => setShowPass(p => !p)} tabIndex={-1}
                  className="text-theme-text-muted hover:text-theme-text transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              }
            />

            {/* Admin toggle */}
            <label className="flex items-center gap-2.5 py-1 cursor-pointer select-none group">
              <div className={`relative w-8 h-4 rounded-full transition-colors duration-200 ${isAdmin ? 'bg-theme-primary' : 'bg-theme-surface-alt border border-theme-border'}`}
                onClick={() => setIsAdmin(p => !p)}>
                <motion.div animate={{ x: isAdmin ? 16 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className="absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white shadow-sm" />
              </div>
              <span className="text-sm text-theme-text-muted group-hover:text-theme-text transition-colors flex items-center gap-1.5">
                <ShieldCheck size={13} className={isAdmin ? 'text-theme-primary' : 'text-theme-text-disabled'} />
                Sign in as Administrator
              </span>
            </label>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="pt-2"
            >
              <Button type="submit" fullWidth size="lg" loading={loading}>
                Sign in
              </Button>
            </motion.div>
          </form>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="mt-6 text-center text-sm text-theme-text-muted"
          >
            Don&apos;t have an account?{' '}
            <Link to="/sign-up" className="font-semibold text-theme-primary hover:text-theme-primary-hover transition-colors">
              Create one <ArrowRight size={12} className="inline" />
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
};

const FormField = ({ id, label, type, value, onChange, icon, error, focused, rightSlot, ...rest }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y:  0 }}
    transition={{ duration: 0.4 }}
  >
    <label htmlFor={id} className="block text-xs font-semibold text-theme-text-muted uppercase tracking-wider mb-1.5">
      {label}
    </label>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none">
        {icon}
      </span>
      <motion.input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        animate={{
          borderColor: error
            ? 'rgb(var(--clr-error))'
            : focused
              ? 'rgb(var(--clr-ring))'
              : 'rgb(var(--clr-border))',
          boxShadow: error
            ? '0 0 0 3px rgb(var(--clr-error)/0.15)'
            : focused
              ? '0 0 0 3px rgb(var(--clr-ring)/0.18)'
              : 'none',
        }}
        transition={{ duration: 0.18 }}
        className={`w-full pl-10 ${rightSlot ? 'pr-10' : 'pr-4'} py-3 rounded-xl border bg-theme-surface-alt text-theme-text text-sm outline-none transition-colors`}
        {...rest}
      />
      {rightSlot && (
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2">{rightSlot}</span>
      )}
    </div>
    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y:  0, height: 'auto' }}
          exit={{   opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.16 }}
          className="text-xs text-theme-error mt-1"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  </motion.div>
);

import PropTypes from 'prop-types';
FormField.propTypes = {
  id: PropTypes.string.isRequired, label: PropTypes.string.isRequired,
  type: PropTypes.string, value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired, icon: PropTypes.node,
  error: PropTypes.string, focused: PropTypes.bool, rightSlot: PropTypes.node,
};

export default Login;
