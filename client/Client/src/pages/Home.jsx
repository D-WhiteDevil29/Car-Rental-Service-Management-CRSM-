import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  MapPin, Calendar, Car, Search, ArrowRight, Star,
  CheckCircle, IndianRupee, Shield, Gauge, ChevronRight,
  Zap, Clock, Headphones, Users, Award, Sparkles,
  TrendingUp,
} from 'lucide-react';

import WhyChooseUs       from '../components/whyChooseUs.jsx';
import CarouselComponent from '../components/Carousel.jsx';
import Footer            from '../components/Footer.jsx';
import { Badge, Skeleton } from '../components/ui/index.js';
import { API_URL }       from '../App.jsx';
import MainPageCar       from '../assets/images/MainPageCarNBG.png';

const CAR_TYPES = ['All Types', 'Sedan', 'SUV', 'Hatchback', 'Luxury', 'Convertible'];

const STEPS = [
  { num: '01', icon: MapPin,   title: 'Choose Location', desc: 'Select your city and preferred pickup point from our 25+ locations across India.' },
  { num: '02', icon: Calendar, title: 'Pick Your Dates',  desc: 'Set your rental period — daily, weekly, or monthly rates available.' },
  { num: '03', icon: Car,      title: 'Book & Drive',     desc: 'Pay securely and we deliver the car directly to you. Keys in hand in minutes.' },
];

const STATS = [
  { icon: TrendingUp, value: 10000, suffix: '+', label: 'Happy Rides', decimal: false, color: 'from-blue-500 to-blue-600' },
  { icon: Car,        value: 50,    suffix: '+', label: 'Premium Cars', decimal: false, color: 'from-violet-500 to-violet-600' },
  { icon: MapPin,     value: 25,    suffix: '+', label: 'Cities',       decimal: false, color: 'from-emerald-500 to-emerald-600' },
  { icon: Star,       value: 4.9,   suffix: '★', label: 'Avg Rating',   decimal: true,  color: 'from-amber-400 to-amber-500' },
];

const FEATURES = [
  { icon: Zap,        title: 'Instant Booking',   desc: 'Book any vehicle in under 2 minutes — zero paperwork, zero hassle.' },
  { icon: Shield,     title: 'Fully Insured',      desc: 'Comprehensive coverage included on every rental, every time.' },
  { icon: Clock,      title: '24/7 Support',       desc: 'Our team is always reachable, wherever your journey takes you.' },
  { icon: Headphones, title: 'Door Delivery',      desc: 'We bring the car to you — office, home, or airport.' },
];

const useCountUp = (target, duration, inView, decimal) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const frames = Math.round(duration * 60);
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const id = setInterval(() => {
      frame++;
      const val = easeOut(frame / frames) * target;
      setCount(decimal ? parseFloat(val.toFixed(1)) : Math.round(val));
      if (frame >= frames) clearInterval(id);
    }, 1000 / 60);
    return () => clearInterval(id);
  }, [inView, target, duration, decimal]);
  return count;
};

const StatCard = ({ icon: Icon, value, suffix, label, decimal, color, delay }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const count  = useCountUp(value, 1.8, inView, decimal);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className="relative group bg-theme-surface border border-theme-border rounded-3xl p-7 hover:border-theme-primary/30 hover:shadow-card-hover transition-all duration-300 overflow-hidden"
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-theme-primary/5 to-theme-accent/5" />
      </div>

      <div className={`inline-flex w-12 h-12 rounded-2xl bg-gradient-to-br ${color} items-center justify-center mb-5 shadow-lg`}>
        <Icon size={22} className="text-white" />
      </div>

      <div className="relative">
        <p className="text-4xl sm:text-5xl font-black text-theme-text tracking-tight">
          {count}<span className="text-theme-primary">{suffix}</span>
        </p>
        <p className="text-sm text-theme-text-muted mt-1.5 font-medium">{label}</p>
      </div>
    </motion.div>
  );
};

const FeaturedCarCard = ({ car, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.5, delay }}
    whileHover={{ y: -8 }}
    className="group relative bg-theme-surface border border-theme-border rounded-3xl overflow-hidden hover:border-theme-primary/40 hover:shadow-card-hover transition-all duration-300"
  >
    <div className="relative h-52 bg-gradient-to-br from-theme-surface to-theme-surface-alt overflow-hidden">
      <img
        src={car.banner_image || '/images/no-car-img.jpeg'}
        alt={`${car.company} ${car.model}`}
        className="absolute inset-0 w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-700"
        onError={e => { e.target.src = '/images/no-car-img.jpeg'; }}
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-theme-surface/80 via-transparent to-transparent" />
      <div className="absolute top-4 right-4">
        <Badge variant={car.available ? 'success' : 'error'} dot pulseDot={car.available} size="sm">
          {car.available ? 'Available' : 'Booked'}
        </Badge>
      </div>
    </div>

    <div className="p-5 relative">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-theme-text">{car.company} <span className="text-theme-text-muted font-normal">{car.model}</span></h3>
          <p className="text-xs text-theme-text-disabled mt-0.5">{car.year} · {car.type} · {car.color}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-black text-theme-primary leading-none">₹{car.price_per_day?.toLocaleString()}</p>
          <p className="text-xs text-theme-text-disabled">/day</p>
        </div>
      </div>
      <Link
        to={`/dashboard/${car._id}`}
        className="flex w-full items-center justify-center gap-2 py-2.5 rounded-2xl bg-theme-primary/10 border border-theme-primary/20 text-theme-primary text-sm font-semibold hover:bg-theme-primary hover:text-theme-primary-fg hover:border-theme-primary transition-all duration-200 group/btn"
      >
        View & Book
        <ArrowRight size={14} className="group-hover/btn:translate-x-0.5 transition-transform" />
      </Link>
    </div>
  </motion.div>
);

const Home = () => {
  const navigate = useNavigate();
  const [city,       setCity]       = useState('');
  const [carType,    setCarType]    = useState('All Types');
  const [fromDate,   setFromDate]   = useState('');
  const [toDate,     setToDate]     = useState('');
  const [featuredCars, setFeaturedCars] = useState([]);
  const [carsLoading,  setCarsLoading]  = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { cars } = await (await fetch(`${API_URL}/admin/cars`)).json();
        setFeaturedCars((cars || []).filter(c => c.available).slice(0, 3));
      } catch { setFeaturedCars([]); }
      finally   { setCarsLoading(false); }
    })();
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (city)                    p.set('city', city);
    if (carType !== 'All Types') p.set('type', carType);
    if (fromDate)                p.set('from', fromDate);
    if (toDate)                  p.set('to',   toDate);
    navigate(`/dashboard?${p.toString()}`);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-theme-bg overflow-x-hidden">

      {/* ══════════════════════════════════════════════════
          HERO — always dark regardless of theme
      ══════════════════════════════════════════════════ */}
      <section
        className="relative min-h-screen flex flex-col justify-center overflow-hidden"
        style={{ backgroundColor: '#09090B' }}
      >

        {/* Gradient orbs — dramatically visible */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-48 -right-48 w-[900px] h-[900px] rounded-full blur-[200px] opacity-30 animate-blob"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-primary)), transparent 70%)' }} />
          <div className="absolute -bottom-48 -left-48 w-[800px] h-[800px] rounded-full blur-[180px] opacity-20 animate-blob animation-delay-2000"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-accent)), transparent 70%)' }} />
          <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[150px] opacity-10 animate-blob animation-delay-4000"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-primary)), transparent 70%)' }} />
        </div>

        {/* Fine grid texture — always white since hero is always dark */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '64px 64px' }} />

        {/* Radial vignette — always dark, hero is always dark */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 50%, transparent 45%, #09090B 100%)' }} />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10 pt-28 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-[76vh]">

            {/* Left */}
            <div className="max-w-xl">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0  }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <span className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-theme-primary/10 border border-theme-primary/25 text-xs font-semibold text-theme-primary">
                  <span className="w-1.5 h-1.5 rounded-full bg-theme-primary animate-pulse" />
                  India&apos;s Premier Car Rental Platform
                  <Sparkles size={11} />
                </span>
              </motion.div>

              <div className="space-y-1 mb-7">
                {[
                  { text: 'Experience',   cls: 'text-white/90' },
                  { text: 'Premium',      cls: 'text-white' },
                  { text: 'Car Rentals.', cls: 'text-gradient-primary' },
                ].map(({ text, cls }, i) => (
                  <motion.h1
                    key={text}
                    initial={{ opacity: 0, x: -32 }}
                    animate={{ opacity: 1, x: 0  }}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className={`text-[clamp(3.5rem,8vw,6rem)] font-black leading-[0.92] tracking-tighter ${cls}`}
                  >
                    {text}
                  </motion.h1>
                ))}
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-base sm:text-lg text-white/50 leading-relaxed font-light mb-9"
              >
                50+ hand-picked vehicles. Instant booking, doorstep delivery,
                and round-the-clock support across India.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0  }}
                transition={{ delay: 0.65, duration: 0.5 }}
                className="flex flex-wrap items-center gap-3 mb-10"
              >
                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl bg-theme-primary text-theme-primary-fg font-bold text-sm shadow-glow-primary hover:bg-theme-primary-hover transition-all duration-200"
                >
                  Explore Fleet
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl border border-white/15 text-white/70 font-semibold text-sm hover:border-white/35 hover:text-white hover:bg-white/[0.06] transition-all duration-200"
                >
                  How it Works
                </a>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="flex items-center gap-5 flex-wrap"
              >
                <div className="flex -space-x-2">
                  {['B', 'P', 'R', 'A'].map((l, i) => (
                    <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-theme-primary to-theme-accent border-2 border-theme-bg flex items-center justify-center text-white text-[10px] font-bold">{l}</div>
                  ))}
                </div>
                <div>
                  <div className="flex gap-0.5 mb-0.5">
                    {[1,2,3,4,5].map(i => <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />)}
                  </div>
                  <p className="text-xs text-white/40">10,000+ happy customers</p>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <p className="text-xs text-white/40">No hidden fees. Cancel anytime.</p>
              </motion.div>
            </div>

            {/* Right — car showcase */}
            <motion.div
              initial={{ opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0  }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:flex relative items-end justify-center min-h-[520px]"
            >
              {/* Stage lighting effects */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-80 opacity-30"
                  style={{ background: 'conic-gradient(from 180deg at 50% 0%, rgb(var(--clr-primary)) 0deg, transparent 90deg, transparent 270deg, rgb(var(--clr-primary)) 360deg)', filter: 'blur(40px)' }} />
              </div>

              {/* Ground glow */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-5/6 h-24 opacity-50"
                style={{ background: 'radial-gradient(ellipse at center, rgb(var(--clr-primary)), transparent 70%)', filter: 'blur(24px)' }} />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-3/5 h-12 opacity-40"
                style={{ background: 'radial-gradient(ellipse at center, rgb(var(--clr-accent)), transparent 70%)', filter: 'blur(16px)' }} />

              {/* Car */}
              <motion.img
                src={MainPageCar}
                alt="Premium car"
                className="relative z-10 w-full max-w-[620px] drop-shadow-2xl"
                animate={{ y: [0, -14, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Floating cards */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0  }}
                transition={{ delay: 1.1 }}
                className="absolute top-16 right-0 rounded-2xl px-5 py-4 shadow-modal"
                style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                <p className="text-xs text-white/50 mb-1">Starting from</p>
                <p className="text-2xl font-black text-white">₹999 <span className="text-sm font-normal text-white/40">/day</span></p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0  }}
                transition={{ delay: 1.3 }}
                className="absolute top-1/2 -translate-y-1/2 left-0 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-modal"
                style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Shield size={17} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Fully Insured</p>
                  <p className="text-[11px] text-white/40">On every booking</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0  }}
                transition={{ delay: 1.5 }}
                className="absolute bottom-28 right-4 rounded-2xl px-4 py-3 flex items-center gap-2.5 shadow-modal"
                style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)' }}
              >
                <CheckCircle size={16} className="text-blue-400" />
                <p className="text-xs font-semibold text-white">Doorstep Delivery</p>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll fade — stays dark so hero blends into content below */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{ background: 'linear-gradient(to top, #09090B, transparent)' }} />
      </section>

      {/* ══════════════════════════════════════════════════
          SEARCH BAR — sits in a gradient transition zone
          from hero-dark (#09090B) to page-theme-bg
      ══════════════════════════════════════════════════ */}
      <section
        className="relative z-10 pb-12"
        style={{ background: 'linear-gradient(to bottom, #09090B 0%, #09090B 40%, rgb(var(--clr-bg)) 100%)' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl overflow-hidden shadow-modal border border-theme-border"
            style={{ background: 'rgb(var(--clr-surface) / 0.9)', backdropFilter: 'blur(24px)' }}
          >
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-theme-border">
                {[
                  { icon: MapPin,   label: 'Location',    slot: <input type="text"   placeholder="City or area"    value={city}     onChange={e => setCity(e.target.value)}         className="w-full bg-transparent text-sm text-theme-text placeholder:text-theme-text-disabled outline-none" /> },
                  { icon: Car,      label: 'Vehicle Type', slot: <select             value={carType}               onChange={e => setCarType(e.target.value)}                      className="w-full bg-transparent text-sm text-theme-text outline-none cursor-pointer appearance-none">{CAR_TYPES.map(t => <option key={t} value={t} className="bg-theme-surface">{t}</option>)}</select> },
                  { icon: Calendar, label: 'Pickup Date',  slot: <input type="date"  min={today}  value={fromDate} onChange={e => setFromDate(e.target.value)}                    className="w-full bg-transparent text-sm text-theme-text outline-none [color-scheme:dark]" /> },
                  { icon: Calendar, label: 'Return Date',  slot: <input type="date"  min={fromDate || today} value={toDate} onChange={e => setToDate(e.target.value)}             className="w-full bg-transparent text-sm text-theme-text outline-none [color-scheme:dark]" /> },
                ].map(({ icon: Icon, label, slot }) => (
                  <div key={label} className="flex items-center gap-3 px-5 py-5">
                    <div className="w-9 h-9 rounded-xl bg-theme-primary/10 flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-theme-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-1">{label}</p>
                      {slot}
                    </div>
                  </div>
                ))}
                <div className="p-2.5">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full h-full min-h-[62px] rounded-2xl bg-theme-primary text-theme-primary-fg font-bold flex items-center justify-center gap-2.5 hover:bg-theme-primary-hover shadow-glow-primary transition-all duration-200 text-sm"
                  >
                    <Search size={18} /> Find Cars
                  </motion.button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          STATS
      ══════════════════════════════════════════════════ */}
      <section className="py-20 bg-theme-bg theme-transition">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {STATS.map((s, i) => <StatCard key={s.label} {...s} delay={i * 0.1} />)}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 bg-theme-surface theme-transition">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="max-w-xl mb-16"
          >
            <span className="inline-block text-xs font-bold tracking-widest text-theme-primary uppercase bg-theme-primary/10 px-4 py-1.5 rounded-full mb-5">
              Simple Process
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight">
              Book your car in<br/>3 easy steps.
            </h2>
            <p className="text-theme-text-muted mt-4 text-base">
              From browsing to keys in hand in under 5 minutes.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(({ num, icon: Icon, title, desc }, i) => (
              <motion.div
                key={num}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0  }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className="relative bg-theme-bg border border-theme-border rounded-3xl p-8 hover:border-theme-primary/35 group transition-all duration-300 overflow-hidden"
              >
                {/* Large background number */}
                <span className="absolute -top-3 -right-2 text-[7rem] font-black text-theme-primary/[0.06] leading-none select-none group-hover:text-theme-primary/[0.1] transition-colors duration-300">
                  {num}
                </span>

                {/* Connector line */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-14 -right-3 w-6 h-px z-10"
                    style={{ background: 'linear-gradient(to right, rgb(var(--clr-primary)), transparent)' }} />
                )}

                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-theme-primary/10 border border-theme-primary/15 flex items-center justify-center mb-6 group-hover:bg-theme-primary/15 transition-colors">
                    <Icon size={25} className="text-theme-primary" />
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold text-theme-primary/60 tracking-widest uppercase">{num}</span>
                    <div className="flex-1 h-px bg-theme-border" />
                  </div>
                  <h3 className="text-base font-bold text-theme-text mb-2">{title}</h3>
                  <p className="text-sm text-theme-text-muted leading-relaxed">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          BRAND CAROUSEL
      ══════════════════════════════════════════════════ */}
      <section className="py-10 bg-theme-bg border-y border-theme-border theme-transition">
        <p className="text-center text-xs font-bold tracking-widest uppercase text-theme-text-disabled mb-6">
          Brands available in our fleet
        </p>
        <CarouselComponent />
      </section>

      {/* ══════════════════════════════════════════════════
          FEATURED CARS
      ══════════════════════════════════════════════════ */}
      <section className="py-24 bg-theme-bg theme-transition">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-end justify-between mb-14 flex-wrap gap-4">
            <div>
              <span className="inline-block text-xs font-bold tracking-widest text-theme-primary uppercase bg-theme-primary/10 px-4 py-1.5 rounded-full mb-5">
                Featured Fleet
              </span>
              <h2 className="text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight">
                Top picks<br />right now.
              </h2>
            </div>
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-theme-primary hover:gap-3 transition-all duration-200 group">
              View full fleet <ChevronRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {carsLoading ? (
            <Skeleton.CarGrid count={3} />
          ) : featuredCars.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCars.map((car, i) => <FeaturedCarCard key={car._id} car={car} delay={i * 0.1} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-theme-text-muted text-sm">
              <Car size={36} className="mx-auto mb-3 text-theme-text-disabled" />
              Start the backend server to see live cars here.
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          FEATURES — SPLIT LAYOUT
      ══════════════════════════════════════════════════ */}
      <section className="py-24 bg-theme-surface theme-transition">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            <motion.div
              initial={{ opacity: 0, x: -32 }}
              whileInView={{ opacity: 1, x: 0  }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block text-xs font-bold tracking-widest text-theme-primary uppercase bg-theme-primary/10 px-4 py-1.5 rounded-full mb-6">
                Why Choose CRSM
              </span>
              <h2 className="text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight mb-6">
                Everything you need<br />in one platform.
              </h2>
              <p className="text-theme-text-muted text-base leading-relaxed mb-8">
                We&apos;ve built CRSM with one goal: making car rentals in India effortless, transparent, and genuinely enjoyable.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-theme-primary hover:gap-3 transition-all group"
              >
                Learn about us <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {FEATURES.map(({ icon: Icon, title, desc }, i) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0  }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="bg-theme-bg border border-theme-border rounded-2xl p-6 hover:border-theme-primary/30 hover:shadow-card transition-all duration-300 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-theme-primary/10 flex items-center justify-center mb-4 group-hover:bg-theme-primary/20 transition-colors">
                    <Icon size={19} className="text-theme-primary" />
                  </div>
                  <h3 className="text-sm font-bold text-theme-text mb-1.5">{title}</h3>
                  <p className="text-xs text-theme-text-muted leading-relaxed">{desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <WhyChooseUs />

      {/* ══════════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-28" style={{ backgroundColor: '#09090B' }}>
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.15), transparent)' }} />
          <div className="absolute -top-32 right-0 w-[700px] h-[700px] rounded-full blur-[180px] opacity-20 animate-blob"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-primary)), transparent 70%)' }} />
          <div className="absolute -bottom-32 left-0 w-[600px] h-[600px] rounded-full blur-[160px] opacity-15 animate-blob animation-delay-2000"
            style={{ background: 'radial-gradient(circle, rgb(var(--clr-accent)), transparent 70%)' }} />
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0  }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium text-white/50 mb-10"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
              <CheckCircle size={12} className="text-emerald-400" />
              No hidden fees · Cancel anytime · Free insurance
            </div>

            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-white leading-[0.9] mb-6">
              Ready to hit<br />
              <span className="text-gradient-primary">the road?</span>
            </h2>

            <p className="text-white/45 text-lg mb-10 max-w-sm mx-auto font-light">
              Join over 10,000 customers who trust CRSM for every journey.
            </p>

            <div className="flex flex-wrap gap-4 justify-center mb-12">
              <Link
                to="/dashboard"
                className="group inline-flex items-center gap-2.5 px-9 py-4 rounded-2xl bg-theme-primary text-theme-primary-fg font-bold text-base shadow-glow-primary hover:bg-theme-primary-hover transition-all duration-200"
              >
                Browse Cars <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/contact-us"
                className="inline-flex items-center gap-2 px-9 py-4 rounded-2xl border border-white/15 text-white/60 font-semibold text-base hover:bg-white/[0.06] hover:text-white hover:border-white/30 transition-all duration-200"
              >
                Talk to Us
              </Link>
            </div>

            <div className="flex items-center justify-center gap-2">
              <div className="flex -space-x-1.5">
                {['U', 'V', 'P', 'D', 'S'].map((l, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-theme-primary to-theme-accent border-2 border-[#09090B] flex items-center justify-center text-white text-[10px] font-bold">{l}</div>
                ))}
              </div>
              <div className="text-left ml-1">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(i => <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-xs text-white/35">4.9 / 5 from 2,400+ reviews</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

import PropTypes from 'prop-types';
StatCard.propTypes = { icon: PropTypes.elementType.isRequired, value: PropTypes.number.isRequired, suffix: PropTypes.string.isRequired, label: PropTypes.string.isRequired, decimal: PropTypes.bool, color: PropTypes.string.isRequired, delay: PropTypes.number };
FeaturedCarCard.propTypes = { car: PropTypes.shape({ _id: PropTypes.string.isRequired, banner_image: PropTypes.string, company: PropTypes.string.isRequired, model: PropTypes.string.isRequired, year: PropTypes.number, type: PropTypes.string, color: PropTypes.string, price_per_day: PropTypes.number.isRequired, available: PropTypes.bool }), delay: PropTypes.number };

export default Home;
