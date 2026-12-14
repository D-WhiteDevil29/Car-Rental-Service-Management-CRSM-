import { API_URL } from '../App.jsx';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Shield, Camera, Car, ClipboardList, Settings, KeyRound, Bell } from 'lucide-react';
import { Button, Input, Card, Skeleton, Badge, toast } from './ui/index.js';

const TABS = [
  { key: 'profile',  label: 'Profile',  icon: User },
  { key: 'security', label: 'Security', icon: KeyRound },
  { key: 'notifications', label: 'Notifications', icon: Bell },
];

const UserProfile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [userData,  setUserData]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [editing,   setEditing]   = useState(false);
  const [form,      setForm]      = useState({});
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [notifPrefs, setNotifPrefs] = useState({ email: true, push: true, sms: false });

  const userId = JSON.parse(localStorage.getItem('loggedInUser') || '{}')._id;

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      try {
        const res  = await fetch(`${API_URL}/auth/current-user/${userId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const data = await res.json();
        setUserData(data.user);
        setForm({ username: data.user.username || '', email: data.user.email || '' });
      } catch {
        toast.error('Could not load profile');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const handleSave = async () => {
    try {
      await fetch(`${API_URL}/api/users/update/${userId}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify(form),
      });
      setUserData(d => ({ ...d, ...form }));
      setEditing(false);
      toast.success('Profile updated');
    } catch {
      toast.error('Update failed');
    }
  };

  const initials = userData?.username?.slice(0, 2).toUpperCase() || '??';

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="section-container max-w-3xl py-10 space-y-6">
          <Skeleton.Profile />
          <Skeleton.Block className="h-64 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper py-8">
      <div className="section-container max-w-3xl">

        {/* Profile header */}
        <Card padding="lg" className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-theme-primary to-theme-accent flex items-center justify-center text-white text-2xl font-bold">
                {userData?.avatar
                  ? <img src={userData.avatar} alt="" className="w-full h-full rounded-2xl object-cover" />
                  : initials
                }
              </div>
              <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-theme-surface border-2 border-theme-border flex items-center justify-center text-theme-text-muted hover:text-theme-primary transition-colors" aria-label="Change avatar">
                <Camera size={13} />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-theme-text">{userData?.username}</h1>
                {userData?.isAdmin && (
                  <Badge variant="accent" size="sm"><Shield size={11} className="mr-1" />Admin</Badge>
                )}
              </div>
              <p className="text-sm text-theme-text-muted mt-0.5">{userData?.email}</p>
              <p className="text-xs text-theme-text-disabled mt-1">
                Member since {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '—'}
              </p>
            </div>

            <div className="flex gap-3 self-start sm:self-center">
              <div className="text-center">
                <p className="text-lg font-bold text-theme-text">—</p>
                <p className="text-xs text-theme-text-muted">Trips</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tab nav */}
        <div className="flex gap-1 mb-6 bg-theme-surface border border-theme-border rounded-2xl p-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={[
                'relative flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-sm font-medium transition-colors duration-150',
                activeTab === key
                  ? 'text-theme-primary'
                  : 'text-theme-text-muted hover:text-theme-text',
              ].join(' ')}
            >
              {activeTab === key && (
                <motion.div layoutId="profile-tab" className="absolute inset-0 bg-theme-primary/10 rounded-xl" transition={{ type: 'spring', stiffness: 500, damping: 30 }} />
              )}
              <Icon size={15} className="relative" />
              <span className="relative hidden sm:block">{label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">

          {activeTab === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <Card padding="lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-base font-semibold text-theme-text">Personal Information</h2>
                  {!editing
                    ? <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Edit Profile</Button>
                    : <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
                        <Button size="sm" onClick={handleSave}>Save</Button>
                      </div>
                  }
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    id="pf-username" label="Username"
                    value={editing ? form.username : userData?.username || ''}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    disabled={!editing}
                    iconLeft={<User size={15} />}
                  />
                  <Input
                    id="pf-email" label="Email Address" type="email"
                    value={editing ? form.email : userData?.email || ''}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    disabled={!editing}
                    iconLeft={<Mail size={15} />}
                  />
                </div>

                <div className="mt-6 pt-5 border-t border-theme-border">
                  <h3 className="text-sm font-medium text-theme-text-muted mb-3">Account</h3>
                  <div className="flex items-center gap-2 text-sm text-theme-text-muted">
                    <Shield size={14} className="text-theme-primary" />
                    Role: <span className="text-theme-text font-medium">{userData?.isAdmin ? 'Administrator' : 'Customer'}</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div key="security" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <Card padding="lg">
                <h2 className="text-base font-semibold text-theme-text mb-6">Change Password</h2>
                <div className="space-y-4 max-w-sm">
                  <Input id="sec-cur" label="Current Password" type="password" value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} placeholder="Current password" />
                  <Input id="sec-new" label="New Password"     type="password" value={passwords.newPass} onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))} placeholder="New password" />
                  <Input id="sec-cnf" label="Confirm Password" type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} placeholder="Confirm new password"
                    error={passwords.newPass && passwords.confirm && passwords.newPass !== passwords.confirm ? "Passwords don't match" : ''} />
                  <Button
                    disabled={!passwords.current || !passwords.newPass || passwords.newPass !== passwords.confirm}
                    onClick={() => toast.info('Password change requires a backend endpoint — coming in the backend phase.')}
                  >
                    Update Password
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div key="notifications" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <Card padding="lg">
                <h2 className="text-base font-semibold text-theme-text mb-6">Notification Preferences</h2>
                <div className="space-y-5">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Booking confirmations, status updates, receipts' },
                    { key: 'push',  label: 'Push Notifications',  desc: 'Real-time alerts in the browser' },
                    { key: 'sms',   label: 'SMS Notifications',   desc: 'Text messages for critical updates' },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-theme-text">{label}</p>
                        <p className="text-xs text-theme-text-muted mt-0.5">{desc}</p>
                      </div>
                      <button
                        onClick={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ${notifPrefs[key] ? 'bg-theme-primary' : 'bg-theme-surface-alt border border-theme-border'}`}
                        role="switch" aria-checked={notifPrefs[key]}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${notifPrefs[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserProfile;
