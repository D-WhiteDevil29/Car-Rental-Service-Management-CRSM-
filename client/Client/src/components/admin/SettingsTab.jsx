import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sun, Moon, Monitor, Car, IndianRupee, Star } from 'lucide-react';
import { useTheme, THEMES } from '../../context/ThemeContext.jsx';
import { toast } from '../ui/index.js';

const LivePreview = ({ isDark }) => (
  <div
    className="rounded-2xl overflow-hidden border border-theme-border shadow-modal text-xs"
    style={{
      background: `rgb(var(--clr-surface))`,
      fontFamily: 'inherit',
    }}
  >
    {/* Mini navbar */}
    <div
      className="flex items-center justify-between px-4 py-2.5 border-b"
      style={{
        background: `rgb(var(--clr-bg))`,
        borderColor: `rgb(var(--clr-border))`,
      }}
    >
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 rounded-md flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))` }}>
          <Car size={9} className="text-white" />
        </div>
        <span className="font-black text-[10px]" style={{ color: `rgb(var(--clr-text))` }}>
          Let&apos;s Go
        </span>
      </div>
      <div className="flex gap-3">
        {['Home', 'Cars', 'Contact'].map(l => (
          <span key={l} className="text-[9px] font-medium" style={{ color: `rgb(var(--clr-text-muted))` }}>{l}</span>
        ))}
      </div>
      <div className="w-12 h-5 rounded-full flex items-center justify-center text-[9px] font-bold"
        style={{ background: `rgb(var(--clr-primary))`, color: `rgb(var(--clr-primary-fg))` }}>
        Sign In
      </div>
    </div>

    {/* Mini hero */}
    <div className="px-4 py-3" style={{ background: `rgb(var(--clr-bg))` }}>
      <div className="text-[11px] font-black leading-tight mb-1" style={{ color: `rgb(var(--clr-text))` }}>
        Drive Without Limits.
      </div>
      <div className="w-24 h-1.5 rounded-full mb-2"
        style={{ background: `linear-gradient(to right, rgb(var(--clr-primary)), rgb(var(--clr-accent)))` }} />
      <div className="w-16 h-1 rounded-full" style={{ background: `rgb(var(--clr-text-muted)/0.3)` }} />
    </div>

    {/* Mini car cards */}
    <div className="grid grid-cols-2 gap-2 p-3" style={{ background: `rgb(var(--clr-surface))` }}>
      {[
        { name: 'Toyota Fortuner', price: '₹2,500', type: 'SUV', avail: true  },
        { name: 'Honda City',      price: '₹1,500', type: 'Sedan', avail: true },
      ].map(c => (
        <div key={c.name} className="rounded-xl overflow-hidden border"
          style={{ borderColor: `rgb(var(--clr-border))`, background: `rgb(var(--clr-surface-alt))` }}>
          <div className="h-10 flex items-center justify-center"
            style={{ background: `rgb(var(--clr-surface-hover))` }}>
            <Car size={16} style={{ color: `rgb(var(--clr-text-muted))` }} />
          </div>
          <div className="p-2">
            <div className="font-bold text-[9px] mb-0.5" style={{ color: `rgb(var(--clr-text))` }}>{c.name}</div>
            <div className="text-[8px] mb-1.5" style={{ color: `rgb(var(--clr-text-muted))` }}>{c.type}</div>
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black" style={{ color: `rgb(var(--clr-primary))` }}>{c.price}/day</span>
              <div className="text-[8px] rounded-full px-1.5 py-0.5 font-bold"
                style={{
                  background: c.avail ? `rgb(var(--clr-success)/0.15)` : `rgb(var(--clr-error)/0.15)`,
                  color: c.avail ? `rgb(var(--clr-success))` : `rgb(var(--clr-error))`,
                }}>
                {c.avail ? 'Available' : 'Booked'}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="px-3 pb-3">
      <div className="text-center text-[8px] font-medium" style={{ color: `rgb(var(--clr-text-muted))` }}>
        Updates in real-time as you change theme
      </div>
    </div>
  </div>
);

const SettingsTab = () => {
  const { colorTheme, setPlatformTheme, isDark, toggleMode } = useTheme();
  const [hoveredTheme, setHoveredTheme] = useState(null);

  const handleThemeChange = (themeId) => {
    setPlatformTheme(themeId);
    const theme = THEMES.find(t => t.id === themeId);
    toast.success(`Switched to "${theme?.name}" theme`);
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="text-lg font-bold text-theme-text">Platform Settings</h2>
        <p className="text-xs text-theme-text-muted mt-0.5">Configure the visual experience for all users</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* Controls — left */}
        <div className="xl:col-span-3 space-y-6">

          {/* Theme presets */}
          <div className="card-base rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-theme-primary/10 flex items-center justify-center">
                <span className="text-sm">🎨</span>
              </div>
              <h3 className="text-sm font-bold text-theme-text">Color Theme</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {THEMES.map((theme, i) => {
                const isActive  = colorTheme === theme.id;
                const isHovered = hoveredTheme === theme.id;

                return (
                  <motion.button
                    key={theme.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0  }}
                    transition={{ delay: i * 0.06 }}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleThemeChange(theme.id)}
                    onMouseEnter={() => setHoveredTheme(theme.id)}
                    onMouseLeave={() => setHoveredTheme(null)}
                    className={[
                      'relative text-left p-4 rounded-2xl border-2 transition-all duration-200',
                      isActive
                        ? 'border-theme-primary shadow-glow-primary'
                        : 'border-theme-border hover:border-theme-primary/40',
                    ].join(' ')}
                    style={isActive ? {
                      background: `linear-gradient(135deg, rgb(var(--clr-primary)/0.1), rgb(var(--clr-accent)/0.06))`,
                    } : {}}
                  >
                    {isActive && (
                      <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-theme-primary flex items-center justify-center">
                        <Check size={11} className="text-theme-primary-fg" />
                      </div>
                    )}

                    {/* Gradient swatch — 2 circles like reference */}
                    <div className="flex items-center gap-1.5 mb-3">
                      <div className="w-7 h-7 rounded-full shadow-md"
                        style={{ backgroundColor: theme.primaryHex }} />
                      <div className="w-7 h-7 rounded-full shadow-md -ml-2"
                        style={{ backgroundColor: theme.accentHex }} />
                    </div>

                    <p className="text-xs font-bold text-theme-text leading-tight">{theme.name}</p>
                    <p className="text-[10px] text-theme-text-muted mt-0.5 leading-relaxed line-clamp-2">{theme.description}</p>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Display Mode */}
          <div className="card-base rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-theme-accent/10 flex items-center justify-center">
                <Monitor size={14} className="text-theme-accent" />
              </div>
              <h3 className="text-sm font-bold text-theme-text">Display Mode</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Light Mode', value: 'light', icon: Sun,  desc: 'Bright interface' },
                { label: 'Dark Mode',  value: 'dark',  icon: Moon, desc: 'Easy on the eyes' },
              ].map(({ label, value, icon: Icon, desc }) => {
                const isActive = isDark ? value === 'dark' : value === 'light';
                return (
                  <motion.button
                    key={value}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => !isActive && toggleMode()}
                    className={[
                      'flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200',
                      isActive
                        ? 'border-theme-accent'
                        : 'border-theme-border hover:border-theme-accent/40',
                    ].join(' ')}
                    style={isActive ? { background: `rgb(var(--clr-accent)/0.08)` } : {}}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${isActive ? 'bg-theme-accent text-white' : 'bg-theme-surface-alt text-theme-text-muted'}`}>
                      <Icon size={17} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-theme-text">{label}</p>
                      <p className="text-xs text-theme-text-muted">{desc}</p>
                    </div>
                    {isActive && <Check size={14} className="ml-auto text-theme-accent shrink-0" />}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live preview — right */}
        <div className="xl:col-span-2">
          <div className="sticky top-4">
            <div className="card-base rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-theme-text">Live Preview</h3>
                <span className="text-[10px] font-semibold text-theme-primary bg-theme-primary/10 px-2 py-0.5 rounded-full">
                  Real-time
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${colorTheme}-${isDark}`}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1   }}
                  exit={{   opacity: 0, scale: 0.98  }}
                  transition={{ duration: 0.25 }}
                >
                  <LivePreview isDark={isDark} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsTab;
