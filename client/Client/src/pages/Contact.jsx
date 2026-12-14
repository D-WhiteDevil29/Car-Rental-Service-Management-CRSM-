import { useState, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  MapPin, Mail, Phone, ArrowRight, CheckCircle2,
  Sparkles, MessageSquare, Clock, ExternalLink,
} from 'lucide-react';
import { toast } from '../components/ui/index.js';

const INFO = [
  {
    icon: MapPin,
    label: 'Office',
    color: { bg: 'from-blue-500 to-blue-700', glow: 'rgba(59,130,246,0.4)' },
    lines: ['Grande View 7, Phase 3, A Building,', 'Ambegaon Budruk, Pune, MH 413512'],
  },
  {
    icon: Mail,
    label: 'Email Us',
    color: { bg: 'from-emerald-500 to-emerald-700', glow: 'rgba(16,185,129,0.4)' },
    lines: ['support@crsm.in', 'sales@crsm.in'],
    href: 'mailto:support@crsm.in',
  },
  {
    icon: Phone,
    label: 'Call Us',
    color: { bg: 'from-violet-500 to-violet-700', glow: 'rgba(139,92,246,0.4)' },
    lines: ['+91 7770 014 801', '+91 7770 022 801'],
    href: 'tel:+917770014801',
  },
];

const TiltCard = ({ children, className = '' }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 20 });
  const springY = useSpring(y, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-6, 6]);

  const onMove = e => {
    const r  = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width  - 0.5);
    y.set((e.clientY - r.top)  / r.height - 0.5);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', transformOrigin: 'center' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const FloatingField = ({ id, label, as: Tag = 'input', type = 'text', value, onChange, rows }) => {
  const [focused, setFocused] = useState(false);
  const lifted = focused || (value && value.length > 0);
  return (
    <div className="relative">
      <motion.label
        htmlFor={id}
        animate={{
          y:     lifted ? -22 : 0,
          scale: lifted ? 0.78 : 1,
          color: focused
            ? 'rgb(var(--clr-primary))'
            : lifted ? 'rgb(var(--clr-text-muted))' : 'rgb(var(--clr-text-disabled))',
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="absolute left-4 top-4 text-sm font-semibold pointer-events-none origin-left z-10 select-none"
      >
        {label}
      </motion.label>
      <motion.div
        animate={{
          borderColor: focused ? 'rgb(var(--clr-ring))' : 'rgb(var(--clr-border))',
          boxShadow:   focused ? '0 0 0 3px rgb(var(--clr-ring)/0.14)' : 'none',
        }}
        transition={{ duration: 0.18 }}
        className="rounded-xl border overflow-hidden bg-theme-surface-alt"
      >
        <Tag
          id={id} type={type} value={value} onChange={onChange} rows={rows}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          className={`w-full ${Tag === 'textarea' ? 'pt-7 pb-3 resize-none' : 'pt-6 pb-2'} px-4 bg-transparent text-sm text-theme-text outline-none`}
          style={{ minHeight: Tag === 'textarea' ? 150 : undefined }}
        />
      </motion.div>
    </div>
  );
};

const Contact = () => {
  const [form,      setForm]      = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const setField = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_EMAIL_URL}/api/send-email`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) { setSubmitted(true); setForm({ name: '', email: '', message: '' }); }
      else toast.error('Failed to send. Please try again.');
    } catch { toast.error('Network error. Try again later.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-wrapper">

      {/* ── Dark hero banner ──────────────────────────────────── */}
      <section className="relative overflow-hidden" style={{ backgroundColor: '#09090B' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 right-0 w-96 h-96 rounded-full blur-[150px] opacity-25"
            style={{ background: 'rgb(var(--clr-primary))' }} />
          <div className="absolute -bottom-16 left-0 w-72 h-72 rounded-full blur-[120px] opacity-15"
            style={{ background: 'rgb(var(--clr-accent))' }} />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        </div>

        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0  }}
            transition={{ duration: 0.6 }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-theme-primary bg-theme-primary/15 px-4 py-1.5 rounded-full mb-6"
            >
              <Sparkles size={11} /> Contact Us
            </motion.span>

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <div>
                {['Get in', 'Touch.'].map((word, i) => (
                  <motion.h1
                    key={word}
                    initial={{ opacity: 0, x: -32 }}
                    animate={{ opacity: 1, x: 0  }}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className={`font-black tracking-tight leading-none ${
                      i === 0
                        ? 'text-5xl sm:text-6xl lg:text-7xl text-white'
                        : 'text-5xl sm:text-6xl lg:text-7xl text-gradient-primary'
                    }`}
                  >
                    {word}
                  </motion.h1>
                ))}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="text-white/50 text-base mt-5 max-w-md"
                >
                  Our team responds within 24 hours — no question too small, no enquiry too big.
                </motion.p>
              </div>

              {/* Quick stats */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0  }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-3 sm:flex sm:flex-wrap gap-3 sm:gap-5"
              >
                {[
                  { icon: Clock,          val: '< 24h',  label: 'Response time' },
                  { icon: MessageSquare,  val: '10K+',   label: 'Queries solved' },
                  { icon: CheckCircle2,   val: '4.9★',   label: 'Support rating' },
                ].map(({ icon: Icon, val, label }) => (
                  <div key={label} className="flex flex-col items-center px-3 sm:px-5 py-3 rounded-2xl min-w-0"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <Icon size={14} className="text-theme-primary mb-1" />
                    <span className="text-sm sm:text-lg font-black text-white leading-none">{val}</span>
                    <span className="text-[9px] sm:text-[10px] text-white/40 mt-0.5 text-center truncate w-full">{label}</span>
                  </div>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Main content ─────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* Left — info cards + map */}
          <div className="lg:col-span-2 space-y-4">
            {INFO.map(({ icon: Icon, label, color, lines, href }, i) => (
              <TiltCard key={label}>
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0  }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="flex items-start gap-4 p-5 rounded-2xl transition-all duration-300"
                  style={{
                    background:  'var(--card-bg, rgb(var(--clr-surface)))',
                    border:      '1px solid rgb(var(--clr-border))',
                    boxShadow:   '0 2px 12px rgb(0 0 0 / 0.05)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 12px 32px ${color.glow}, 0 2px 8px rgb(0 0 0/0.08)`; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 12px rgb(0 0 0 / 0.05)'; }}
                >
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color.bg} flex items-center justify-center shrink-0 shadow-lg`}>
                    <Icon size={19} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-theme-text uppercase tracking-widest mb-1.5">{label}</p>
                    {lines.map((line, j) => (
                      href ? (
                        <a key={j} href={href}
                          className="block text-sm text-theme-text-muted hover:text-theme-primary transition-colors font-medium">
                          {line}
                        </a>
                      ) : (
                        <p key={j} className="text-sm text-theme-text-muted">{line}</p>
                      )
                    ))}
                  </div>
                </motion.div>
              </TiltCard>
            ))}

            {/* Map */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0  }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="relative overflow-hidden rounded-2xl"
              style={{ boxShadow: '0 8px 32px rgb(0 0 0/0.12)' }}
            >
              {/* Address overlay */}
              <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-semibold shadow-md"
                  style={{ background: 'rgba(255,255,255,0.92)', color: '#0F172A' }}>
                  <MapPin size={12} className="text-red-500" />
                  Grande View 7, Pune
                </div>
                <a
                  href="https://maps.app.goo.gl/UyEcqmqL9PJHMjbM9"
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-semibold shadow-md hover:bg-opacity-100 transition-all"
                  style={{ background: 'rgba(255,255,255,0.92)', color: '#0F172A' }}
                >
                  <ExternalLink size={11} /> Open
                </a>
              </div>

              <div className="h-72 sm:h-80">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.494071046257!2d73.82993227496142!3d18.461266482620854!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc295231100e395%3A0x72d43f2b3cea1a67!2sGrande%20View%207%20Phase%203%20(%20GV7%20Phase%203)!5e0!3m2!1sen!2sin!4v1743323413616!5m2!1sen!2sin"
                  width="100%" height="100%"
                  style={{ border: 0 }} allowFullScreen loading="lazy"
                  title="CRSM Office"
                />
              </div>

              {/* Gradient overlay at bottom */}
              <div className="absolute bottom-0 left-0 right-0 h-10 pointer-events-none"
                style={{ background: 'linear-gradient(to top, rgb(var(--clr-bg)), transparent)' }} />
            </motion.div>
          </div>

          {/* Right — form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0  }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-3"
          >
            <div
              className="relative h-full"
              style={{
                background: 'rgb(var(--clr-surface))',
                border: '1px solid rgb(var(--clr-border))',
                borderRadius: 24,
                padding: '2.5rem',
                boxShadow: '0 4px 24px rgb(0 0 0/0.06)',
              }}
            >
              {/* Decorative corner gradient */}
              <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-[0.07] pointer-events-none"
                style={{ background: 'rgb(var(--clr-primary))', transform: 'translate(30%, -30%)' }} />

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="ok"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1   }}
                    exit={{   opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="flex flex-col items-center justify-center py-20 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }} animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, delay: 0.1 }}
                      className="relative mb-8"
                    >
                      <div className="absolute inset-0 rounded-full blur-2xl opacity-30 animate-pulse-slow"
                        style={{ background: 'rgb(var(--clr-success))' }} />
                      <div className="relative w-24 h-24 rounded-3xl flex items-center justify-center border border-theme-success/25"
                        style={{ background: 'rgb(var(--clr-success)/0.1)' }}>
                        <CheckCircle2 size={42} className="text-theme-success" />
                      </div>
                    </motion.div>
                    <motion.h3 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                      className="text-2xl font-black text-theme-text mb-3">
                      Message Sent!
                    </motion.h3>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                      className="text-sm text-theme-text-muted max-w-xs">
                      We&apos;ll get back to you within 24 hours. Thank you for reaching out!
                    </motion.p>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={handleSubmit} className="space-y-6">
                    {/* Form header */}
                    <div className="relative">
                      <h2 className="text-2xl sm:text-3xl font-black text-theme-text tracking-tight">
                        Send a Message
                      </h2>
                      <p className="text-sm text-theme-text-muted mt-1.5">
                        We reply within one business day — guaranteed.
                      </p>
                      <div className="absolute -top-1 -left-6 w-1 h-10 rounded-full"
                        style={{ background: 'linear-gradient(to bottom, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {[
                        { id: 'cn', label: 'Your name',     type: 'text',  key: 'name'    },
                        { id: 'ce', label: 'Email address', type: 'email', key: 'email'   },
                      ].map(({ id, label, type, key }) => (
                        <motion.div
                          key={id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0  }}
                          transition={{ delay: 0.1 + (id === 'ce' ? 0.08 : 0) }}
                        >
                          <FloatingField id={id} label={label} type={type} value={form[key]} onChange={setField(key)} />
                        </motion.div>
                      ))}
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0  }}
                      transition={{ delay: 0.2 }}
                    >
                      <FloatingField id="cm" label="Your message — tell us how we can help" as="textarea" value={form.message} onChange={setField('message')} rows={5} />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0  }}
                      transition={{ delay: 0.28 }}
                    >
                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={!loading ? { scale: 1.02, y: -2 } : {}}
                        whileTap={!loading  ? { scale: 0.97 }     : {}}
                        className="relative w-full overflow-hidden flex items-center justify-center gap-3 py-4 font-black text-base text-white disabled:opacity-60 disabled:cursor-not-allowed rounded-xl"
                        style={!loading ? {
                          background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))',
                          boxShadow:  '0 8px 28px rgb(var(--clr-primary)/0.4)',
                        } : { background: 'rgb(var(--clr-surface-alt))' }}
                      >
                        {/* Shimmer on hover */}
                        {!loading && (
                          <motion.span
                            aria-hidden
                            className="absolute inset-0 pointer-events-none"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)' }}
                            initial={{ x: '-120%' }}
                            whileHover={{ x: '220%' }}
                            transition={{ duration: 0.55, ease: 'easeInOut' }}
                          />
                        )}
                        {loading ? (
                          <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        ) : (
                          <>
                            Send Message
                            <motion.span
                              animate={{ x: [0, 5, 0] }}
                              transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
                            >
                              <ArrowRight size={18} strokeWidth={2.5} />
                            </motion.span>
                          </>
                        )}
                      </motion.button>

                      <p className="text-center text-xs text-theme-text-disabled mt-3">
                        We respect your privacy · No spam, ever
                      </p>
                    </motion.div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

import PropTypes from 'prop-types';
TiltCard.propTypes    = { children: PropTypes.node, className: PropTypes.string };
FloatingField.propTypes = {
  id: PropTypes.string, label: PropTypes.string, as: PropTypes.string,
  type: PropTypes.string, value: PropTypes.string, onChange: PropTypes.func, rows: PropTypes.number,
};

export default Contact;
