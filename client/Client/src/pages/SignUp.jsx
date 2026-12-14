import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, KeyRound, CheckCircle2, Car, ArrowRight,
  Eye, EyeOff, Star,
} from 'lucide-react';

import { Button } from '../components/ui/index.js';
import { handleError, handleSuccess } from '../components/msgHandler.jsx';
import { API_URL } from '../App.jsx';

const getStrength = pw => {
  let s = 0;
  if (pw.length >= 6)           s++;
  if (pw.length >= 10)          s++;
  if (/[A-Z]/.test(pw))         s++;
  if (/[0-9]/.test(pw))         s++;
  if (/[^A-Za-z0-9]/.test(pw))  s++;
  return s;
};

const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
const STRENGTH_COLOR = ['', 'bg-theme-error', 'bg-theme-warning', 'bg-theme-warning', 'bg-theme-success', 'bg-theme-success'];

const REVIEWS = [
  { name: 'Priya S.',    text: 'Booked in 2 mins. Car arrived on time. Brilliant service!', stars: 5 },
  { name: 'Rahul M.',   text: 'Best car rental platform in Pune. Fully insured, great fleet.', stars: 5 },
  { name: 'Anjali R.',  text: 'Super easy, super affordable. 10/10 would book again.', stars: 5 },
];

const reviewContainer = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.14, delayChildren: 0.5 } },
};
const reviewItem = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y:  0, transition: { type: 'spring', stiffness: 280, damping: 22 } },
};

const SignUp = () => {
  const [username,        setUsername]        = useState('');
  const [email,           setEmail]           = useState('');
  const [password,        setPassword]        = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass,        setShowPass]        = useState(false);
  const [showConfirm,     setShowConfirm]     = useState(false);
  const [loading,         setLoading]         = useState(false);
  const [errors,          setErrors]          = useState({});
  const [fieldFocus,      setFieldFocus]      = useState('');

  const navigate  = useNavigate();
  const strength  = getStrength(password);

  const validate = () => {
    const e = {};
    if (!username || username.length < 6) e.username = 'At least 6 characters required';
    if (!email)                            e.email    = 'Email is required';
    if (!password || password.length < 6)  e.password = 'At least 6 characters required';
    if (password !== confirmPassword)      e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const handleSignUp = async evt => {
    evt.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const res    = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const result = await res.json();
      const { success, message, error } = result;

      if (success) {
        handleSuccess(message || 'Account created! Please sign in.');
        setTimeout(() => navigate('/login'), 800);
      } else {
        handleError(error?.details?.[0]?.message || message || 'Sign-up failed');
      }
    } catch {
      handleError('Network error — please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'rgb(var(--clr-bg))' }}>

      {/* ── LEFT PANEL ───────────────────────────────────────────────── */}
      <div
        className="hidden lg:flex lg:w-5/12 xl:w-2/5 relative overflow-hidden flex-col"
        style={{ backgroundColor: '#09090B' }}
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full blur-[150px] opacity-20"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-accent)), transparent 70%)' }} />
          <div className="absolute -bottom-32 right-0 w-[400px] h-[400px] rounded-full blur-[130px] opacity-20"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-primary)), transparent 70%)' }} />
        </div>
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="relative flex flex-col h-full px-10 xl:px-14 py-12">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-auto"
          >
            <div className="w-10 h-10 rounded-2xl bg-theme-primary/20 border border-theme-primary/30 flex items-center justify-center">
              <Car size={20} className="text-theme-primary" />
            </div>
            <span className="text-lg font-black text-white tracking-tight">Let&apos;s Go</span>
          </motion.div>

          <div className="my-auto">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              className="text-xs font-bold tracking-widest uppercase text-theme-primary mb-5">
              Join thousands of drivers
            </motion.p>

            {['Join the', 'Premier', 'Fleet Today.'].map((word, i) => (
              <motion.div key={word}
                initial={{ opacity: 0, x: -32 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
                <h2 className={`font-black leading-[0.9] tracking-tighter ${i < 2 ? 'text-white text-5xl xl:text-6xl' : 'text-5xl xl:text-6xl bg-gradient-to-r from-theme-accent to-theme-primary bg-clip-text text-transparent'}`}>
                  {word}
                </h2>
              </motion.div>
            ))}

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
              className="mt-5 text-sm text-white/45 leading-relaxed">
              Create your free account and get access to our entire fleet of 50+ premium vehicles across India.
            </motion.p>

            {/* Customer reviews */}
            <motion.div
              variants={reviewContainer} initial="hidden" animate="visible"
              className="mt-8 space-y-3"
            >
              {REVIEWS.map(({ name, text, stars }) => (
                <motion.div key={name} variants={reviewItem}
                  className="bg-white/[0.05] border border-white/10 rounded-2xl p-4">
                  <div className="flex items-center gap-1 mb-2">
                    {Array.from({ length: stars }).map((_, i) => (
                      <Star key={i} size={11} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  <p className="text-xs text-white/65 leading-relaxed">{text}</p>
                  <p className="text-xs text-white/35 mt-1.5 font-medium">— {name}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <div className="w-full max-w-sm py-4">

          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-theme-primary/15 flex items-center justify-center">
              <Car size={16} className="text-theme-primary" />
            </div>
            <span className="text-sm font-black text-theme-text tracking-tight">Let&apos;s Go</span>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="mb-8">
            <h1 className="text-3xl font-black text-theme-text tracking-tight">Create account</h1>
            <p className="mt-2 text-sm text-theme-text-muted">Join CRSM and start renting today</p>
          </motion.div>

          <form onSubmit={handleSignUp} noValidate className="space-y-4">
            <SignUpField id="username" label="Username" type="text" value={username}
              onChange={e => { setUsername(e.target.value); setErrors(p => ({ ...p, username: '' })); }}
              icon={<User size={15} />} error={errors.username}
              focused={fieldFocus === 'username'}
              onFocus={() => setFieldFocus('username')} onBlur={() => setFieldFocus('')}
              autoComplete="username" placeholder="Min. 6 characters" />

            <SignUpField id="email" label="Email address" type="email" value={email}
              onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })); }}
              icon={<Mail size={15} />} error={errors.email}
              focused={fieldFocus === 'email'}
              onFocus={() => setFieldFocus('email')} onBlur={() => setFieldFocus('')}
              autoComplete="email" placeholder="you@example.com" />

            <div>
              <SignUpField id="password" label="Password" type={showPass ? 'text' : 'password'} value={password}
                onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })); }}
                icon={<KeyRound size={15} />} error={errors.password}
                focused={fieldFocus === 'password'}
                onFocus={() => setFieldFocus('password')} onBlur={() => setFieldFocus('')}
                autoComplete="new-password" placeholder="Min. 6 characters"
                rightSlot={<button type="button" tabIndex={-1} onClick={() => setShowPass(p => !p)} className="text-theme-text-muted hover:text-theme-text transition-colors">{showPass ? <EyeOff size={15} /> : <Eye size={15} />}</button>} />
              {password.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`flex-1 h-1 rounded-full transition-all duration-300 ${i <= strength ? STRENGTH_COLOR[strength] : 'bg-theme-surface-alt'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-theme-text-muted">{STRENGTH_LABEL[strength]}</p>
                </motion.div>
              )}
            </div>

            <SignUpField id="confirmPassword" label="Confirm password" type={showConfirm ? 'text' : 'password'} value={confirmPassword}
              onChange={e => { setConfirmPassword(e.target.value); setErrors(p => ({ ...p, confirmPassword: '' })); }}
              icon={<CheckCircle2 size={15} />} error={errors.confirmPassword}
              focused={fieldFocus === 'confirmPass'}
              onFocus={() => setFieldFocus('confirmPass')} onBlur={() => setFieldFocus('')}
              autoComplete="new-password" placeholder="Repeat your password"
              rightSlot={<button type="button" tabIndex={-1} onClick={() => setShowConfirm(p => !p)} className="text-theme-text-muted hover:text-theme-text transition-colors">{showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}</button>} />

            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.4 }} className="pt-2">
              <Button type="submit" fullWidth size="lg" variant="accent" loading={loading}>Create account</Button>
            </motion.div>
          </form>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-6 text-center text-sm text-theme-text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-theme-primary hover:text-theme-primary-hover transition-colors">
              Sign in <ArrowRight size={12} className="inline" />
            </Link>
          </motion.p>
        </div>
      </div>
    </div>
  );
};

import PropTypes from 'prop-types';

const SignUpField = ({ id, label, type, value, onChange, icon, error, focused, rightSlot, placeholder, ...rest }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
    <label htmlFor={id} className="block text-xs font-semibold text-theme-text-muted uppercase tracking-wider mb-1.5">{label}</label>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none">{icon}</span>
      <motion.input
        id={id} type={type} value={value} onChange={onChange} placeholder={placeholder}
        animate={{
          borderColor: error ? 'rgb(var(--clr-error))' : focused ? 'rgb(var(--clr-ring))' : 'rgb(var(--clr-border))',
          boxShadow:   error ? '0 0 0 3px rgb(var(--clr-error)/0.15)' : focused ? '0 0 0 3px rgb(var(--clr-ring)/0.18)' : 'none',
        }}
        transition={{ duration: 0.18 }}
        className={`w-full pl-10 ${rightSlot ? 'pr-10' : 'pr-4'} py-3 rounded-xl border bg-theme-surface-alt text-theme-text text-sm outline-none placeholder:text-theme-text-disabled transition-colors`}
        {...rest}
      />
      {rightSlot && <span className="absolute right-3.5 top-1/2 -translate-y-1/2">{rightSlot}</span>}
    </div>
    <AnimatePresence>
      {error && (
        <motion.p initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -4, height: 0 }} transition={{ duration: 0.16 }}
          className="text-xs text-theme-error mt-1">{error}</motion.p>
      )}
    </AnimatePresence>
  </motion.div>
);

SignUpField.propTypes = {
  id: PropTypes.string, label: PropTypes.string, type: PropTypes.string,
  value: PropTypes.string, onChange: PropTypes.func, icon: PropTypes.node,
  error: PropTypes.string, focused: PropTypes.bool, rightSlot: PropTypes.node, placeholder: PropTypes.string,
};

export default SignUp;
