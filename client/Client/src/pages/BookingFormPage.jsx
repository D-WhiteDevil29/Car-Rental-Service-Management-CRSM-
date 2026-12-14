import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Car, Calendar, User, Mail,
  Phone, MapPin, Gauge, FileText, Check, ArrowRight,
  ArrowLeft, Package, IndianRupee, Shield, Zap, Clock,
  X, Star, Wrench, CircleDot, AlertTriangle, Wind,
  Smartphone, Moon, Music, Flame, Sun, Plug,
} from 'lucide-react';
import axios from 'axios';
import PropTypes from 'prop-types';
import { toast } from '../components/ui/index.js';
import { API_URL } from '../App.jsx';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

const ACCESSORIES = [
  { id: 'Jack',               Icon: Wrench,        label: 'Jack' },
  { id: 'Spare Wheel',        Icon: CircleDot,     label: 'Spare Wheel' },
  { id: 'Toolkit',            Icon: Wrench,        label: 'Toolkit' },
  { id: 'Emergency Reflector',Icon: AlertTriangle, label: 'Reflector' },
  { id: 'Perfume',            Icon: Wind,          label: 'Air Freshener' },
  { id: 'Car Charger',        Icon: Plug,          label: 'Car Charger' },
  { id: 'Sun Visor',          Icon: Sun,           label: 'Sun Visor' },
  { id: 'Mobile Stand',       Icon: Smartphone,    label: 'Phone Stand' },
  { id: 'Pillow',             Icon: Moon,          label: 'Comfort Pillow' },
  { id: 'Car Body Cover',     Icon: Shield,        label: 'Car Cover' },
  { id: 'Music System',       Icon: Music,         label: 'Music System' },
  { id: 'Fire Extinguisher',  Icon: Flame,         label: 'Extinguisher' },
];

// ─── Inline Calendar ──────────────────────────────────────────────────────────
const InlineCalendar = ({ year, month, onYearMonth, bookedRanges, startDate, endDate, onDayClick }) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay    = new Date(year, month, 1).getDay();
  const today       = useMemo(() => { const d = new Date(); d.setHours(0,0,0,0); return d; }, []);

  const isBooked = d => bookedRanges.some(r => {
    const s = new Date(r.tripStartDate); s.setHours(0,0,0,0);
    const e = new Date(r.tripEndDate);   e.setHours(0,0,0,0);
    return d >= s && d <= e;
  });

  const isStart = d => startDate && d.getTime() === startDate.getTime();
  const isEnd   = d => endDate   && d.getTime() === endDate.getTime();
  const inRange = d => startDate && endDate && d > startDate && d < endDate;
  const isPast  = d => d < today;
  const isToday = d => d.getTime() === today.getTime();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const prevMonth = () => {
    if (month === 0) onYearMonth(year - 1, 11);
    else             onYearMonth(year, month - 1);
  };
  const nextMonth = () => {
    if (month === 11) onYearMonth(year + 1, 0);
    else              onYearMonth(year, month + 1);
  };

  return (
    <div className="select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={prevMonth}
          className="w-8 h-8 rounded-xl bg-theme-surface-alt border border-theme-border flex items-center justify-center hover:border-theme-primary/50 hover:bg-theme-primary/10 transition-all"
        >
          <ChevronLeft size={16} className="text-theme-text-muted" />
        </button>
        <h3 className="text-base font-black text-theme-text">
          {MONTHS[month]} {year}
        </h3>
        <button
          onClick={nextMonth}
          className="w-8 h-8 rounded-xl bg-theme-surface-alt border border-theme-border flex items-center justify-center hover:border-theme-primary/50 hover:bg-theme-primary/10 transition-all"
        >
          <ChevronRight size={16} className="text-theme-text-muted" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[11px] font-bold text-theme-text-disabled py-1">{d}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} />;

          const booked = isBooked(date);
          const past   = isPast(date);
          const start  = isStart(date);
          const end    = isEnd(date);
          const range  = inRange(date);
          const tod    = isToday(date);
          const disabled = past || booked;

          return (
            <div key={i} className="relative flex items-center justify-center">
              {/* Range bg (extends full width) */}
              {range && (
                <div className="absolute inset-0"
                  style={{ background: 'rgb(var(--clr-primary)/0.15)' }} />
              )}
              {start && endDate && (
                <div className="absolute inset-y-0 right-0 w-1/2"
                  style={{ background: 'rgb(var(--clr-primary)/0.15)' }} />
              )}
              {end && startDate && (
                <div className="absolute inset-y-0 left-0 w-1/2"
                  style={{ background: 'rgb(var(--clr-primary)/0.15)' }} />
              )}

              <button
                onClick={() => !disabled && onDayClick(date)}
                disabled={disabled}
                className={[
                  'relative z-10 w-9 h-9 rounded-full text-sm font-medium transition-all duration-150',
                  start || end
                    ? 'font-black text-theme-primary-fg'
                    : range
                      ? 'text-theme-primary font-semibold'
                      : booked
                        ? 'text-theme-error/50 cursor-not-allowed line-through text-xs'
                        : past
                          ? 'text-theme-text-disabled cursor-not-allowed'
                          : 'text-theme-text hover:bg-theme-primary/15 cursor-pointer',
                  tod && !start && !end ? 'ring-2 ring-offset-1 ring-theme-primary/60' : '',
                ].join(' ')}
                style={start || end ? {
                  background: `linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))`,
                } : {}}
              >
                {date.getDate()}
              </button>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 text-[10px] text-theme-text-muted">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-theme-error/40 inline-block" />Booked
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full inline-block" style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }} />Selected
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full bg-theme-primary/20 inline-block" />Range
        </span>
      </div>
    </div>
  );
};

InlineCalendar.propTypes = {
  year: PropTypes.number.isRequired, month: PropTypes.number.isRequired,
  onYearMonth: PropTypes.func.isRequired, bookedRanges: PropTypes.array.isRequired,
  startDate: PropTypes.object, endDate: PropTypes.object, onDayClick: PropTypes.func.isRequired,
};

// ─── Step progress bar ────────────────────────────────────────────────────────
const StepBar = ({ step, total }) => (
  <div className="flex items-center gap-2">
    {Array.from({ length: total }).map((_, i) => (
      <motion.div
        key={i}
        animate={{
          width:   i === step ? 32 : 10,
          opacity: i <= step  ? 1  : 0.3,
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="h-1.5 rounded-full"
        style={{ background: i <= step ? 'rgb(var(--clr-primary))' : 'rgb(var(--clr-border))' }}
      />
    ))}
    <span className="text-xs text-theme-text-muted ml-1 font-medium">
      {step + 1} / {total}
    </span>
  </div>
);

StepBar.propTypes = { step: PropTypes.number.isRequired, total: PropTypes.number.isRequired };

// ─── Accessory card ───────────────────────────────────────────────────────────
const AccessoryCard = ({ item, selected, onToggle }) => (
  <motion.button
    type="button"
    onClick={() => onToggle(item.id)}
    whileHover={{ y: -3, scale: 1.03 }}
    whileTap={{ scale: 0.96 }}
    className={[
      'relative flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all duration-150',
      selected
        ? 'border-theme-primary shadow-glow-primary'
        : 'border-theme-border bg-theme-surface hover:border-theme-primary/40',
    ].join(' ')}
    style={selected ? { background: 'rgb(var(--clr-primary)/0.08)' } : {}}
  >
    {selected && (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="absolute top-2 right-2 w-5 h-5 rounded-full bg-theme-primary flex items-center justify-center"
      >
        <Check size={10} className="text-theme-primary-fg" />
      </motion.div>
    )}
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 ${selected ? 'bg-theme-primary text-theme-primary-fg shadow-glow-primary' : 'bg-theme-primary/10 text-theme-primary'}`}>
      <item.Icon size={18} />
    </div>
    <span className={`text-[10px] font-bold text-center leading-tight transition-colors ${selected ? 'text-theme-primary' : 'text-theme-text-muted'}`}>{item.label}</span>
  </motion.button>
);

AccessoryCard.propTypes = {
  item: PropTypes.object.isRequired, selected: PropTypes.bool, onToggle: PropTypes.func.isRequired,
};

// ─── Page animations ──────────────────────────────────────────────────────────
const stepVariants = {
  enter:  dir => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
  center: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 380, damping: 32 } },
  exit:   dir => ({ opacity: 0, x: dir > 0 ? -40 : 40, transition: { duration: 0.2 } }),
};

// ─── Main component ───────────────────────────────────────────────────────────
const BookingFormPage = ({ user }) => {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [step,     setStep]     = useState(0);
  const [dir,      setDir]      = useState(1);
  const [car,      setCar]      = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);

  const today = new Date(); today.setHours(0,0,0,0);
  const [calYear,  setCalYear]  = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const [startDate,  setStartDate]  = useState(null);
  const [endDate,    setEndDate]    = useState(null);
  const [pickTime,   setPickTime]   = useState('10:00');
  const [dropTime,   setDropTime]   = useState('10:00');
  const [city,       setCity]       = useState('');

  const [name,       setName]       = useState(user?.username || '');
  const [email,      setEmail]      = useState(user?.email    || '');
  const [phone,      setPhone]      = useState('');
  const [lease,      setLease]      = useState('');
  const [fuelRead,   setFuelRead]   = useState('');
  const [kmRead,     setKmRead]     = useState('');

  const [accessories, setAccessories] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [carRes, bRes] = await Promise.all([
          fetch(`${API_URL}/admin/cars/${id}`),
          fetch(`${API_URL}/api/orders/cars/${id}/bookings`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          }),
        ]);
        const { car: c } = await carRes.json();
        setCar(c);
        if (bRes.ok) setBookings(await bRes.json());
      } catch { toast.error('Failed to load car details'); }
      finally  { setLoading(false); }
    })();
  }, [id]);

  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return Math.max(1, Math.ceil((endDate - startDate) / 86400000));
  }, [startDate, endDate]);

  const totalPrice = (car?.price_per_day || 0) * totalDays;

  const fmtDate = d => d
    ? d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

  const handleDayClick = date => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(date); setEndDate(null);
    } else {
      if (date < startDate) { setStartDate(date); setEndDate(null); }
      else                  { setEndDate(date); }
    }
  };

  const toggleAccessory = id => {
    setAccessories(a => a.includes(id) ? a.filter(x => x !== id) : [...a, id]);
  };

  const goNext = () => { setDir(1); setStep(s => s + 1); };
  const goPrev = () => { setDir(-1); setStep(s => s - 1); };

  const canProceedStep0 = startDate && endDate && city;
  const canProceedStep1 = name && email && /^\d{10}$/.test(phone) && lease && fuelRead && kmRead;
  const canProceedStep2 = accessories.length > 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await axios.post(`${API_URL}/api/orders/create`, {
        carId:               id,
        bannerImage:         car?.banner_image || '',
        carName:             car?.company,
        carModel:            car?.model,
        carRegistrationNumber: car?.number_plate,
        carRegistrationYear: car?.year,
        clientName:          name,
        emailId:             email,
        contactNumber:       phone,
        city,
        leaseVehicleNumber:  lease,
        carReadings:         fuelRead,
        kilometerReadings:   Number(kmRead),
        tripStartDate:       startDate.toISOString().split('T')[0],
        tripStartTime:       pickTime,
        tripEndDate:         endDate.toISOString().split('T')[0],
        tripEndTime:         dropTime,
        accessories,
      }, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

      setSubmitted(true);
      toast.success('Booking confirmed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-theme-bg flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
          <Car size={32} className="text-theme-primary" />
        </motion.div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-theme-bg flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="text-center max-w-sm"
        >
          <div className="relative w-28 h-28 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full blur-3xl opacity-40 animate-pulse-slow"
              style={{ background: 'rgb(var(--clr-primary))' }} />
            <div className="relative w-28 h-28 rounded-3xl flex items-center justify-center border border-theme-primary/30"
              style={{ background: 'rgb(var(--clr-primary)/0.12)' }}>
              <Check size={48} className="text-theme-primary" strokeWidth={3} />
            </div>
          </div>
          <h1 className="text-4xl font-black text-theme-text tracking-tight mb-3">Booking Confirmed!</h1>
          <p className="text-theme-text-muted mb-2 text-sm">
            {car?.company} {car?.model} · {fmtDate(startDate)} → {fmtDate(endDate)}
          </p>
          <p className="text-2xl font-black text-theme-primary mb-8">₹{totalPrice.toLocaleString()}</p>
          <div className="flex gap-3 justify-center">
            <Link to="/dashboard/my-orders">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="px-7 py-3.5 rounded-2xl font-bold text-sm text-theme-primary-fg"
                style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}>
                View My Orders
              </motion.button>
            </Link>
            <Link to="/dashboard">
              <button className="px-7 py-3.5 rounded-2xl font-bold text-sm text-theme-text border border-theme-border hover:bg-theme-surface-alt transition-colors">
                Browse More
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const STEP_LABELS = ['Choose Dates', 'Your Details', 'Accessories', 'Confirm & Pay'];

  return (
    <div className="min-h-screen bg-theme-bg flex flex-col lg:flex-row">

      {/* ── Left panel — car showcase (always visible on desktop) ── */}
      <div
        className="hidden lg:flex flex-col w-80 xl:w-96 shrink-0 sticky top-0 h-screen border-r border-theme-border overflow-hidden"
        style={{ background: '#09090B' }}
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full blur-[100px] opacity-25"
            style={{ background: 'rgb(var(--clr-primary))' }} />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-[80px] opacity-15"
            style={{ background: 'rgb(var(--clr-accent))' }} />
        </div>

        <div className="relative flex flex-col h-full px-7 py-8">
          {/* Back link */}
          <Link to={`/dashboard/${id}`}
            className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors mb-8 group">
            <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
            Back to car
          </Link>

          {/* Car image */}
          <div className="relative mb-6">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-16 blur-2xl rounded-full opacity-50"
              style={{ background: 'rgb(var(--clr-primary))' }} />
            {car?.banner_image ? (
              <motion.img
                src={car.banner_image}
                alt={`${car?.company} ${car?.model}`}
                className="relative w-full object-contain drop-shadow-2xl"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                onError={e => { e.target.style.display = 'none'; }}
              />
            ) : (
              <div className="relative h-32 flex items-center justify-center">
                <Car size={64} className="text-white/20" />
              </div>
            )}
          </div>

          {/* Car info */}
          <div className="mb-6">
            <h2 className="text-2xl font-black text-white tracking-tight">
              {car?.company} {car?.model}
            </h2>
            <p className="text-white/40 text-sm mt-0.5">{car?.year} · {car?.type} · {car?.color}</p>
            <div className="flex items-center gap-1 mt-2">
              {[1,2,3,4].map(i => <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />)}
              <Star size={12} className="text-white/20" />
              <span className="text-xs text-white/40 ml-1">Premium Vehicle</span>
            </div>
          </div>

          {/* Trip summary */}
          <div className="rounded-2xl p-4 mb-4 space-y-3"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="flex justify-between text-xs">
              <span className="text-white/40">Rate</span>
              <span className="text-white font-semibold">₹{car?.price_per_day?.toLocaleString()}/day</span>
            </div>
            {startDate && endDate && (
              <>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Pickup</span>
                  <span className="text-white font-semibold">{fmtDate(startDate)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Return</span>
                  <span className="text-white font-semibold">{fmtDate(endDate)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/40">Duration</span>
                  <span className="text-white font-semibold">{totalDays} {totalDays === 1 ? 'day' : 'days'}</span>
                </div>
                <div className="h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
                <div className="flex justify-between text-sm">
                  <span className="text-white/60 font-semibold">Total</span>
                  <span className="font-black text-lg" style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    ₹{totalPrice.toLocaleString()}
                  </span>
                </div>
              </>
            )}
            {(!startDate || !endDate) && (
              <p className="text-white/30 text-xs">Select dates to see pricing</p>
            )}
          </div>

          {/* Trust badges */}
          <div className="flex flex-col gap-2 mt-auto">
            {[
              { icon: Shield, text: 'Fully insured' },
              { icon: Zap,    text: 'Instant confirmation' },
              { icon: Clock,  text: '24/7 support' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-xs text-white/35">
                <Icon size={12} className="text-white/40" /> {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel — step content ──────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Top bar */}
        <div className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-theme-border bg-theme-surface/80 backdrop-blur-sm sticky top-0 z-20">
          <div className="lg:hidden flex items-center gap-2">
            <Link to={`/dashboard/${id}`} className="text-theme-text-muted hover:text-theme-text transition-colors">
              <ArrowLeft size={18} />
            </Link>
            <span className="text-sm font-bold text-theme-text">{car?.company} {car?.model}</span>
          </div>
          <div className="hidden lg:block">
            <h2 className="text-sm font-bold text-theme-text">{STEP_LABELS[step]}</h2>
          </div>
          <StepBar step={step} total={4} />
        </div>

        {/* Step area */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence custom={dir} mode="wait">
            <motion.div
              key={step}
              custom={dir}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="min-h-full"
            >

              {/* ─ STEP 0: Choose Dates ──────────────────────── */}
              {step === 0 && (
                <div className="max-w-2xl mx-auto px-6 sm:px-10 py-10">
                  <div className="relative mb-8">
                    <span className="absolute -top-4 -left-4 text-[120px] font-black leading-none select-none pointer-events-none"
                      style={{ color: 'rgb(var(--clr-primary)/0.06)' }}>01</span>
                    <span className="relative text-xs font-bold tracking-widest uppercase text-theme-primary mb-2 block">Step 1 of 4</span>
                    <h1 className="relative text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight">
                      When do you<br />want to drive?
                    </h1>
                  </div>

                  {/* City */}
                  <div className="mb-6">
                    <label className="label-base flex items-center gap-1.5"><MapPin size={13} />Pickup City</label>
                    <div className="relative">
                      <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
                      <input
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        placeholder="Enter your city"
                        className="input-base pl-10 text-sm"
                      />
                    </div>
                  </div>

                  {/* Calendar */}
                  <div className="bg-theme-surface border border-theme-border rounded-3xl p-6 mb-6">
                    <InlineCalendar
                      year={calYear} month={calMonth}
                      onYearMonth={(y, m) => { setCalYear(y); setCalMonth(m); }}
                      bookedRanges={bookings}
                      startDate={startDate} endDate={endDate}
                      onDayClick={handleDayClick}
                    />
                  </div>

                  {/* Times */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div>
                      <label className="label-base flex items-center gap-1.5"><Clock size={12} />Pickup Time</label>
                      <input type="time" value={pickTime} onChange={e => setPickTime(e.target.value)} className="input-base text-sm" />
                    </div>
                    <div>
                      <label className="label-base flex items-center gap-1.5"><Clock size={12} />Return Time</label>
                      <input type="time" value={dropTime} onChange={e => setDropTime(e.target.value)} className="input-base text-sm" />
                    </div>
                  </div>

                  {startDate && endDate && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 rounded-2xl mb-6 text-sm font-semibold"
                      style={{ background: 'rgb(var(--clr-primary)/0.1)', border: '1px solid rgb(var(--clr-primary)/0.2)' }}
                    >
                      <span className="text-theme-text-muted">{fmtDate(startDate)} → {fmtDate(endDate)}</span>
                      <span className="text-theme-primary">{totalDays} days · ₹{totalPrice.toLocaleString()}</span>
                    </motion.div>
                  )}

                  <NextBtn disabled={!canProceedStep0} onNext={goNext} />
                </div>
              )}

              {/* ─ STEP 1: Driver Details ─────────────────────── */}
              {step === 1 && (
                <div className="max-w-2xl mx-auto px-6 sm:px-10 py-10">
                  <div className="relative mb-10">
                    <span className="absolute -top-4 -left-4 text-[120px] font-black leading-none select-none pointer-events-none"
                      style={{ color: 'rgb(var(--clr-primary)/0.06)' }}>02</span>
                    <span className="relative text-xs font-bold tracking-widest uppercase text-theme-primary mb-2 block">Step 2 of 4</span>
                    <h1 className="relative text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight">
                      Tell us about<br />yourself.
                    </h1>
                  </div>

                  <div className="space-y-5">
                    {[
                      { label: 'Full Name',          icon: User,     val: name,     set: setName,     type: 'text',   ph: 'Your full name', id: 'name'  },
                      { label: 'Email Address',       icon: Mail,     val: email,    set: setEmail,    type: 'email',  ph: 'your@email.com', id: 'email' },
                      { label: 'Mobile Number',       icon: Phone,    val: phone,    set: setPhone,    type: 'tel',    ph: '10-digit number', id: 'ph'  },
                      { label: 'Lease Vehicle No.',   icon: FileText, val: lease,    set: setLease,    type: 'text',   ph: 'Lease number',   id: 'lv'   },
                      { label: 'Fuel Reading',        icon: Gauge,    val: fuelRead, set: setFuelRead, type: 'text',   ph: 'e.g. 3/4 full',  id: 'fr'   },
                      { label: 'Odometer (km)',        icon: Gauge,    val: kmRead,   set: setKmRead,   type: 'number', ph: 'Current km',     id: 'km'   },
                    ].map(({ label, icon: Icon, val, set, type, ph, id }) => (
                      <div key={id}>
                        <label className="label-base">{label}</label>
                        <div className="relative">
                          <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
                          <input
                            id={id} type={type} value={val} placeholder={ph}
                            onChange={e => set(e.target.value)}
                            className="input-base pl-10 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 mt-10">
                    <button onClick={goPrev} className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-theme-border text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors text-sm font-semibold">
                      <ArrowLeft size={15} /> Back
                    </button>
                    <NextBtn disabled={!canProceedStep1} onNext={goNext} />
                  </div>
                </div>
              )}

              {/* ─ STEP 2: Accessories ───────────────────────── */}
              {step === 2 && (
                <div className="max-w-2xl mx-auto px-6 sm:px-10 py-10">
                  <div className="relative mb-10">
                    <span className="absolute -top-4 -left-4 text-[120px] font-black leading-none select-none pointer-events-none"
                      style={{ color: 'rgb(var(--clr-primary)/0.06)' }}>03</span>
                    <span className="relative text-xs font-bold tracking-widest uppercase text-theme-primary mb-2 block">Step 3 of 4</span>
                    <h1 className="relative text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight">
                      Customize<br />your kit.
                    </h1>
                    <p className="relative text-theme-text-muted mt-3 text-sm">Select the accessories included with this rental.</p>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
                    {ACCESSORIES.map(item => (
                      <AccessoryCard key={item.id} item={item} selected={accessories.includes(item.id)} onToggle={toggleAccessory} />
                    ))}
                  </div>

                  {accessories.length > 0 && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-theme-text-muted mb-6">
                      {accessories.length} item{accessories.length !== 1 ? 's' : ''} selected
                    </motion.p>
                  )}

                  <div className="flex gap-3">
                    <button onClick={goPrev} className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-theme-border text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors text-sm font-semibold">
                      <ArrowLeft size={15} /> Back
                    </button>
                    <NextBtn disabled={!canProceedStep2} onNext={goNext} label="Review Booking" />
                  </div>
                </div>
              )}

              {/* ─ STEP 3: Review & Confirm ──────────────────── */}
              {step === 3 && (
                <div className="max-w-2xl mx-auto px-6 sm:px-10 py-10">
                  <div className="relative mb-10">
                    <span className="absolute -top-4 -left-4 text-[120px] font-black leading-none select-none pointer-events-none"
                      style={{ color: 'rgb(var(--clr-primary)/0.06)' }}>04</span>
                    <span className="relative text-xs font-bold tracking-widest uppercase text-theme-primary mb-2 block">Final Step</span>
                    <h1 className="relative text-4xl sm:text-5xl font-black text-theme-text tracking-tight leading-tight">
                      Ready to<br />hit the road?
                    </h1>
                  </div>

                  {/* Booking card */}
                  <div className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden mb-6">
                    {car?.banner_image && (
                      <div className="h-40 overflow-hidden bg-theme-surface-alt">
                        <img src={car.banner_image} alt="" className="w-full h-full object-contain p-6"
                          onError={e => e.target.style.display='none'} />
                      </div>
                    )}
                    <div className="p-6 space-y-5">
                      <div>
                        <h3 className="text-xl font-black text-theme-text">{car?.company} {car?.model}</h3>
                        <p className="text-sm text-theme-text-muted">{car?.year} · {car?.type} · {car?.number_plate}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        {[
                          [<User size={13} key="u" />,     'Name',     name],
                          [<Phone size={13} key="p" />,    'Phone',    phone],
                          [<MapPin size={13} key="m" />,   'City',     city],
                          [<Calendar size={13} key="c" />, 'Pickup',   fmtDate(startDate)],
                          [<Calendar size={13} key="e" />, 'Return',   fmtDate(endDate)],
                          [<Clock size={13} key="t" />,    'Duration', `${totalDays} days`],
                        ].map(([icon, label, value]) => (
                          <div key={label} className="flex items-center gap-2 text-theme-text-muted">
                            <span className="text-theme-primary shrink-0">{icon}</span>
                            <span className="text-theme-text-disabled w-14 shrink-0 text-xs">{label}</span>
                            <span className="text-theme-text text-xs font-medium truncate">{value}</span>
                          </div>
                        ))}
                      </div>

                      {accessories.length > 0 && (
                        <div>
                          <p className="text-xs text-theme-text-muted mb-2">Accessories ({accessories.length})</p>
                          <div className="flex flex-wrap gap-1.5">
                            {accessories.map(a => (
                              <span key={a} className="text-[11px] px-2.5 py-1 rounded-full font-medium"
                                style={{ background: 'rgb(var(--clr-primary)/0.1)', color: 'rgb(var(--clr-primary))' }}>
                                {a}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Price */}
                      <div className="rounded-2xl p-4 space-y-2 text-sm"
                        style={{ background: 'rgb(var(--clr-primary)/0.08)', border: '1px solid rgb(var(--clr-primary)/0.15)' }}>
                        <div className="flex justify-between text-theme-text-muted">
                          <span>₹{car?.price_per_day?.toLocaleString()} × {totalDays} days</span>
                          <span className="text-theme-text font-semibold">₹{totalPrice.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-theme-text-muted">
                          <span>Insurance</span><span className="text-theme-success text-xs font-semibold">Included</span>
                        </div>
                        <div className="flex justify-between font-black text-base pt-2 border-t border-theme-primary/15">
                          <span className="text-theme-text">Total Amount</span>
                          <span className="text-theme-primary">₹{totalPrice.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-theme-text-disabled flex items-center gap-1.5 mb-6">
                    <Shield size={12} className="text-theme-success" />
                    By confirming, you agree to our rental terms and cancellation policy.
                  </p>

                  <div className="flex gap-3">
                    <button onClick={goPrev} className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-theme-border text-theme-text-muted hover:text-theme-text hover:bg-theme-surface-alt transition-colors text-sm font-semibold">
                      <ArrowLeft size={15} /> Back
                    </button>
                    <motion.button
                      onClick={handleSubmit}
                      disabled={submitting}
                      whileHover={!submitting ? { scale: 1.02 } : {}}
                      whileTap={!submitting ? { scale: 0.98 } : {}}
                      className="flex-1 flex items-center justify-center gap-2.5 py-4 rounded-2xl font-black text-base text-theme-primary-fg disabled:opacity-60 shadow-glow-primary transition-all"
                      style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' }}
                    >
                      {submitting ? (
                        <>
                          <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                            <Car size={18} />
                          </motion.span>
                          Confirming…
                        </>
                      ) : (
                        <> <IndianRupee size={18} /> Confirm & Book </>
                      )}
                    </motion.button>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const NextBtn = ({ disabled, onNext, label = 'Continue' }) => (
  <motion.button
    type="button"
    onClick={onNext}
    disabled={disabled}
    whileHover={!disabled ? { scale: 1.03, y: -2 } : {}}
    whileTap={!disabled ? { scale: 0.96 } : {}}
    className="relative overflow-hidden flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black text-base disabled:cursor-not-allowed disabled:opacity-40"
    style={{
      background: !disabled
        ? 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))'
        : 'rgb(var(--clr-surface-alt))',
      color: !disabled ? '#fff' : 'rgb(var(--clr-text-disabled))',
      boxShadow: !disabled
        ? '0 10px 32px rgb(var(--clr-primary)/0.45), 0 2px 8px rgb(var(--clr-primary)/0.2)'
        : 'none',
      minWidth: 180,
    }}
  >
    {/* Shimmer sweep — plays on hover via CSS group */}
    {!disabled && (
      <motion.span
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)' }}
        initial={{ x: '-110%', skewX: -15 }}
        whileHover={{ x: '210%' }}
        transition={{ duration: 0.55, ease: 'easeInOut' }}
      />
    )}

    <span className="relative z-10 tracking-wide">{label}</span>

    {/* Arrow bounces left-right continuously */}
    <motion.span
      className="relative z-10"
      animate={!disabled ? { x: [0, 6, 0] } : {}}
      transition={{ repeat: Infinity, duration: 1.3, ease: 'easeInOut' }}
    >
      <ArrowRight size={20} strokeWidth={2.5} />
    </motion.span>
  </motion.button>
);

NextBtn.propTypes = { disabled: PropTypes.bool, onNext: PropTypes.func.isRequired, label: PropTypes.string };

BookingFormPage.propTypes = {
  user: PropTypes.shape({ _id: PropTypes.string, username: PropTypes.string, email: PropTypes.string }),
};

export default BookingFormPage;
