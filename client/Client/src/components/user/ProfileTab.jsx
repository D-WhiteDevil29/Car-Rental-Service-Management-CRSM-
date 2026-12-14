import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Phone, Lock, Bell, Shield, Camera,
  CheckCircle2, Eye, EyeOff, AlertTriangle, Pencil, Save, X,
} from 'lucide-react';
import { Button, toast } from '../ui/index.js';
import { API_URL } from '../../App.jsx';

const TABS_INNER = [
  { key: 'info',      label: 'Personal Info', icon: User },
  { key: 'security',  label: 'Security',      icon: Lock },
  { key: 'notifs',    label: 'Notifications', icon: Bell },
  { key: 'danger',    label: 'Danger Zone',   icon: AlertTriangle },
];

// Animated input with focus ring
const AnimField = ({ label, icon: Icon, type = 'text', value, onChange, disabled, error, rightSlot }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label className="block text-xs font-bold text-theme-text-muted uppercase tracking-widest mb-1.5">{label}</label>
      <div className="relative">
        {Icon && (
          <motion.span
            animate={{ color: focused ? 'rgb(var(--clr-primary))' : 'rgb(var(--clr-text-disabled))' }}
            transition={{ duration: 0.18 }}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          >
            <Icon size={15} />
          </motion.span>
        )}
        <motion.input
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          animate={{
            borderColor: error    ? 'rgb(var(--clr-error))'
                       : focused  ? 'rgb(var(--clr-ring))'
                       : 'rgb(var(--clr-border))',
            boxShadow: error    ? '0 0 0 3px rgb(var(--clr-error)/0.14)'
                     : focused  ? '0 0 0 3px rgb(var(--clr-ring)/0.14)'
                     : 'none',
          }}
          transition={{ duration: 0.18 }}
          className={`w-full ${Icon ? 'pl-10' : 'pl-4'} ${rightSlot ? 'pr-10' : 'pr-4'} py-3 rounded-xl border bg-theme-surface-alt text-theme-text text-sm outline-none disabled:opacity-50 disabled:cursor-not-allowed`}
        />
        {rightSlot && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2">{rightSlot}</span>
        )}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="text-xs text-theme-error mt-1">{error}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

const ProfileTab = ({ user, onUserUpdate }) => {
  const [inner,   setInner]   = useState('info');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form,    setForm]    = useState({ username: '', email: '' });
  const [pwForm,  setPwForm]  = useState({ current: '', newPass: '', confirm: '' });
  const [showPw,  setShowPw]  = useState({ current: false, new: false, confirm: false });
  const [notifs,  setNotifs]  = useState({ email: true, sms: false, push: true });

  useEffect(() => {
    if (user) setForm({ username: user.username || '', email: user.email || '' });
  }, [user]);

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';
  const token    = localStorage.getItem('token');

  const handleSaveInfo = async () => {
    setLoading(true);
    try {
      await fetch(`${API_URL}/api/users/update/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      onUserUpdate?.({ ...user, ...form });
      const stored = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
      localStorage.setItem('loggedInUser', JSON.stringify({ ...stored, ...form }));
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally   { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      {/* Avatar header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-base p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
        style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)/0.06), rgb(var(--clr-accent)/0.03))' }}
      >
        {/* Avatar with rotating edit ring */}
        <div className="relative shrink-0">
          <motion.div
            animate={{ rotate: editing ? 360 : 0 }}
            transition={{ duration: 1.5, ease: 'linear', repeat: editing ? Infinity : 0 }}
            className="absolute -inset-1.5 rounded-2xl opacity-60"
            style={{ background: `conic-gradient(rgb(var(--clr-primary)), rgb(var(--clr-accent)), rgb(var(--clr-primary)))` }}
          />
          <div className="relative w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-black"
            style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
            {initials}
          </div>
          {editing && (
            <motion.button
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-white shadow-lg"
              style={{ background: 'rgb(var(--clr-primary))' }}
            >
              <Camera size={13} />
            </motion.button>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-black text-theme-text">{user?.username || 'User'}</h2>
          <p className="text-sm text-theme-text-muted">{user?.email}</p>
          <p className="text-xs text-theme-text-disabled mt-1">
            Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '—'}
          </p>
        </div>
      </motion.div>

      {/* Inner tab nav */}
      <div className="flex gap-1 p-1 bg-theme-surface border border-theme-border rounded-2xl overflow-x-auto no-scrollbar">
        {TABS_INNER.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setInner(key)}
            className={[
              'relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors',
              inner === key ? 'text-theme-primary' : 'text-theme-text-muted hover:text-theme-text',
              key === 'danger' && inner !== key ? 'hover:text-theme-error' : '',
            ].join(' ')}
          >
            {inner === key && (
              <motion.div layoutId="profile-inner-tab"
                className={`absolute inset-0 rounded-xl ${key === 'danger' ? 'bg-theme-error/10' : 'bg-theme-primary/10'}`}
                transition={{ type: 'spring', stiffness: 500, damping: 32 }} />
            )}
            <Icon size={14} className={`relative ${key === 'danger' ? 'text-theme-error' : ''}`} />
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {/* Inner tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={inner}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >

          {/* Personal Info */}
          {inner === 'info' && (
            <div className="card-base p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-black text-theme-text">Personal Information</h3>
                {!editing
                  ? <Button size="sm" variant="secondary" onClick={() => setEditing(true)} iconLeft={<Pencil size={13} />}>Edit</Button>
                  : <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => { setEditing(false); setForm({ username: user?.username || '', email: user?.email || '' }); }} iconLeft={<X size={13} />}>Cancel</Button>
                      <Button size="sm" loading={loading} onClick={handleSaveInfo} iconLeft={<Save size={13} />}>Save</Button>
                    </div>
                }
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <AnimField label="Username" icon={User} value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} disabled={!editing} />
                <AnimField label="Email Address" icon={Mail} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} disabled={!editing} />
              </div>
            </div>
          )}

          {/* Security */}
          {inner === 'security' && (
            <div className="card-base p-6">
              <h3 className="text-base font-black text-theme-text mb-6">Change Password</h3>
              <div className="space-y-4 max-w-sm">
                {[
                  { key: 'current', label: 'Current Password' },
                  { key: 'newPass', label: 'New Password' },
                  { key: 'confirm', label: 'Confirm Password',
                    error: pwForm.newPass && pwForm.confirm && pwForm.newPass !== pwForm.confirm ? "Passwords don't match" : '' },
                ].map(({ key, label, error }) => (
                  <AnimField
                    key={key} label={label} icon={Lock}
                    type={showPw[key] ? 'text' : 'password'}
                    value={pwForm[key]} onChange={e => setPwForm(f => ({ ...f, [key]: e.target.value }))}
                    error={error}
                    rightSlot={
                      <button type="button" tabIndex={-1}
                        onClick={() => setShowPw(s => ({ ...s, [key]: !s[key] }))}
                        className="text-theme-text-muted hover:text-theme-text transition-colors">
                        {showPw[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    }
                  />
                ))}
                <Button
                  disabled={!pwForm.current || !pwForm.newPass || pwForm.newPass !== pwForm.confirm}
                  onClick={() => toast.info('Password update requires backend integration')}
                >
                  Update Password
                </Button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {inner === 'notifs' && (
            <div className="card-base p-6">
              <h3 className="text-base font-black text-theme-text mb-6">Notification Preferences</h3>
              <div className="space-y-5">
                {[
                  { key: 'email', label: 'Email Notifications', desc: 'Booking confirmations, status changes, receipts' },
                  { key: 'push',  label: 'Push Notifications',  desc: 'Real-time alerts in the browser' },
                  { key: 'sms',   label: 'SMS Notifications',   desc: 'Text updates for important trip events' },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-theme-text">{label}</p>
                      <p className="text-xs text-theme-text-muted mt-0.5">{desc}</p>
                    </div>
                    <motion.button
                      onClick={() => setNotifs(n => ({ ...n, [key]: !n[key] }))}
                      animate={{ backgroundColor: notifs[key] ? 'rgb(var(--clr-primary))' : 'rgb(var(--clr-surface-alt))' }}
                      transition={{ duration: 0.2 }}
                      className="relative shrink-0 w-11 h-6 rounded-full border border-theme-border"
                      role="switch" aria-checked={notifs[key]}
                    >
                      <motion.span
                        animate={{ x: notifs[key] ? 20 : 2 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow"
                      />
                    </motion.button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Danger Zone */}
          {inner === 'danger' && (
            <div className="card-base p-6 border-theme-error/30" style={{ borderColor: 'rgba(239,68,68,0.2)' }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-theme-error/10 flex items-center justify-center">
                  <AlertTriangle size={18} className="text-theme-error" />
                </div>
                <div>
                  <h3 className="text-base font-black text-theme-error">Danger Zone</h3>
                  <p className="text-xs text-theme-text-muted mt-0.5">Irreversible actions — proceed with caution</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-theme-error/5 border border-theme-error/20">
                <p className="text-sm font-semibold text-theme-text mb-1">Delete Account</p>
                <p className="text-xs text-theme-text-muted mb-4">
                  Permanently deletes your account and all associated data. This cannot be undone.
                </p>
                <Button variant="danger" size="sm" onClick={() => toast.error('Account deletion requires confirmation — not implemented in mock mode')}>
                  Delete My Account
                </Button>
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ProfileTab;
