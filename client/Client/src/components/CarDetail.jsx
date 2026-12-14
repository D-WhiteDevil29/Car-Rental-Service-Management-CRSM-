import { API_URL }       from '../App.jsx';
import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Share2, Car, Calendar, Palette, Gauge, Shield,
  IndianRupee, ChevronLeft, ChevronRight, Users, Star,
  MapPin, Clock, CheckCircle, Zap, Pencil,
} from 'lucide-react';
import AvailabilityCalendar from './AvailabilityCalendar.jsx';
import { Badge, Button, Skeleton } from './ui/index.js';
import { toast } from './ui/index.js';

const CarDetail = () => {
  const { id }      = useParams();
  const navigate    = useNavigate();

  const [car,       setCar]      = useState(null);
  const [bookings,  setBookings] = useState([]);
  const [loading,   setLoading]  = useState(true);
  const [error,     setError]    = useState(null);
  const [activeImg, setActiveImg]= useState(0);
  const [isAdmin,   setIsAdmin]  = useState(false);
  const [pickupDate,  setPickupDate]  = useState('');
  const [returnDate,  setReturnDate]  = useState('');

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('loggedInUser') || '{}');
    setIsAdmin(!!user?.isAdmin);

    const fetchAll = async () => {
      try {
        const [carRes, bRes] = await Promise.all([
          fetch(`${API_URL}/admin/cars/${id}`),
          fetch(`${API_URL}/api/orders/cars/${id}/bookings`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          }),
        ]);
        if (!carRes.ok) throw new Error('Car not found');
        const { car: c } = await carRes.json();
        setCar(c);
        if (bRes.ok) setBookings(await bRes.json());
      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => toast.success('Link copied!'))
      .catch(() => toast.error('Could not copy link'));
  };

  const totalDays = useMemo(() => {
    if (!pickupDate || !returnDate) return 0;
    return Math.max(0, Math.ceil((new Date(returnDate) - new Date(pickupDate)) / 86400000));
  }, [pickupDate, returnDate]);

  // bookings used directly by AvailabilityCalendar

  const allImages = car ? [car.banner_image, ...(car.images || [])].filter(Boolean) : [];
  const today     = new Date().toISOString().split('T')[0];

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="section-container py-10 space-y-6">
          <Skeleton.Block className="h-10 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton.Block className="h-96 rounded-3xl" />
              <div className="flex gap-2">{[1,2,3].map(i => <Skeleton.Block key={i} className="h-20 w-20 rounded-xl" />)}</div>
            </div>
            <Skeleton.Block className="h-96 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="page-wrapper flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-20 h-20 rounded-3xl bg-theme-surface-alt mx-auto flex items-center justify-center mb-5">
            <Car size={36} className="text-theme-text-disabled" />
          </div>
          <h2 className="text-xl font-bold text-theme-text mb-3">Car not found</h2>
          <Button onClick={() => navigate('/dashboard')}>Back to Fleet</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* ── Hero strip ───────────────────────────────────────── */}
      <div className="relative bg-theme-surface border-b border-theme-border py-4">
        <div className="section-container flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-theme-text-muted hover:text-theme-text transition-colors group"
          >
            <ArrowLeft size={17} className="group-hover:-translate-x-0.5 transition-transform" />
            Back
          </button>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link to={`/update-car/${id}`}>
                <Button variant="secondary" size="sm" iconLeft={<Pencil size={14} />}>Edit Car</Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" onClick={handleShare} iconLeft={<Share2 size={14} />}>Share</Button>
          </div>
        </div>
      </div>

      <div className="section-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

          {/* ── Left column: gallery + specs + calendar ──────── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Gallery */}
            <div className="relative rounded-3xl overflow-hidden bg-theme-surface-alt border border-theme-border">
              <div className="relative h-72 sm:h-96">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeImg}
                    src={allImages[activeImg] || '/images/no-car-img.jpeg'}
                    alt={`${car.company} ${car.model}`}
                    onError={e => { e.target.src = '/images/no-car-img.jpeg'; }}
                    className="absolute inset-0 w-full h-full object-contain p-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{   opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </AnimatePresence>

                {/* Nav arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImg(i => (i - 1 + allImages.length) % allImages.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-theme-surface/90 border border-theme-border backdrop-blur-sm flex items-center justify-center hover:bg-theme-surface-hover hover:border-theme-primary/40 transition-all shadow-sm"
                    >
                      <ChevronLeft size={18} className="text-theme-text" />
                    </button>
                    <button
                      onClick={() => setActiveImg(i => (i + 1) % allImages.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-theme-surface/90 border border-theme-border backdrop-blur-sm flex items-center justify-center hover:bg-theme-surface-hover hover:border-theme-primary/40 transition-all shadow-sm"
                    >
                      <ChevronRight size={18} className="text-theme-text" />
                    </button>
                  </>
                )}

                {/* Availability badge */}
                <div className="absolute top-4 left-4">
                  <span className={[
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border',
                    car.available
                      ? 'bg-theme-success/15 text-theme-success border-theme-success/25 backdrop-blur-sm'
                      : 'bg-theme-error/15 text-theme-error border-theme-error/25 backdrop-blur-sm',
                  ].join(' ')}>
                    <span className={`w-1.5 h-1.5 rounded-full ${car.available ? 'bg-theme-success animate-pulse' : 'bg-theme-error'}`} />
                    {car.available ? 'Available Now' : 'Currently Booked'}
                  </span>
                </div>
              </div>

              {/* Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex gap-2 p-4 border-t border-theme-border overflow-x-auto no-scrollbar">
                  {allImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={[
                        'shrink-0 w-16 h-14 rounded-xl overflow-hidden border-2 transition-all duration-150',
                        i === activeImg
                          ? 'border-theme-primary shadow-glow-primary'
                          : 'border-theme-border hover:border-theme-primary/50',
                      ].join(' ')}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover"
                        onError={e => { e.target.src = '/images/no-car-img.jpeg'; }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Spec grid */}
            <div className="bg-theme-surface border border-theme-border rounded-3xl p-6">
              <h3 className="text-base font-bold text-theme-text mb-5">
                {car.company} {car.model} — Specifications
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { icon: Calendar,  label: 'Year',           value: car.year,           grad: 'from-blue-500 to-blue-700' },
                  { icon: Car,       label: 'Type',           value: car.type,           grad: 'from-violet-500 to-violet-700' },
                  { icon: Palette,   label: 'Color',          value: car.color,          grad: 'from-pink-500 to-rose-600' },
                  { icon: Gauge,     label: 'Reg. Number',    value: car.number_plate,   grad: 'from-orange-500 to-orange-700' },
                  { icon: Shield,    label: 'Insurance',      value: 'Included',         grad: 'from-emerald-500 to-emerald-700' },
                  { icon: Users,     label: 'Seating',        value: '5 persons',        grad: 'from-cyan-500 to-cyan-700' },
                ].filter(s => s.value).map(({ icon: Icon, label, value, grad }) => (
                  <div key={label} className="flex items-start gap-3 p-3.5 rounded-2xl bg-theme-surface-alt border border-theme-border hover:border-theme-primary/20 transition-colors">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center shrink-0`}>
                      <Icon size={15} className="text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-theme-text-muted uppercase tracking-wide">{label}</p>
                      <p className="text-sm font-bold text-theme-text truncate mt-0.5">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability calendar — custom, no FullCalendar dependency */}
            <AvailabilityCalendar bookings={bookings} />
          </div>

          {/* ── Right column: booking panel ──────────────────── */}
          <div className="lg:col-span-2">
            <div className="sticky top-[88px] space-y-4">

              {/* Price + name card */}
              <div className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden">
                {/* Gradient header */}
                <div className="relative px-6 pt-6 pb-4 overflow-hidden"
                  style={{ background: 'linear-gradient(135deg, rgb(var(--clr-primary)/0.12), rgb(var(--clr-accent)/0.08))' }}>
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20"
                    style={{ background: 'rgb(var(--clr-primary))' }} />
                  <h1 className="text-2xl font-black text-theme-text tracking-tight relative">
                    {car.company} {car.model}
                  </h1>
                  <div className="flex items-center gap-2 mt-1 relative">
                    <div className="flex">
                      {[1,2,3,4].map(i => <Star key={i} size={12} className="text-yellow-400 fill-yellow-400" />)}
                      <Star size={12} className="text-theme-border fill-transparent" />
                    </div>
                    <span className="text-xs text-theme-text-muted">4.0 · {bookings.length} trips</span>
                  </div>
                  <div className="flex items-baseline gap-1 mt-4 relative">
                    <IndianRupee size={22} className="text-theme-primary mb-1" />
                    <span className="text-5xl font-black text-theme-primary tracking-tight leading-none">
                      {car.price_per_day?.toLocaleString()}
                    </span>
                    <span className="text-sm text-theme-text-muted self-end mb-1">/ day</span>
                  </div>
                </div>

                <div className="px-6 pb-6 space-y-4 pt-4 border-t border-theme-border">
                  {/* Date pickers */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-base flex items-center gap-1.5">
                        <Calendar size={12} /> Pickup
                      </label>
                      <input type="date" min={today} value={pickupDate}
                        onChange={e => setPickupDate(e.target.value)}
                        className="input-base text-sm" />
                    </div>
                    <div>
                      <label className="label-base flex items-center gap-1.5">
                        <Clock size={12} /> Return
                      </label>
                      <input type="date" min={pickupDate || today} value={returnDate}
                        onChange={e => setReturnDate(e.target.value)}
                        className="input-base text-sm" />
                    </div>
                  </div>

                  {/* Pricing breakdown */}
                  <AnimatePresence>
                    {totalDays > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{   opacity: 0, height: 0 }}
                        className="rounded-2xl overflow-hidden"
                        style={{ background: 'rgb(var(--clr-primary)/0.08)', border: '1px solid rgb(var(--clr-primary)/0.2)' }}
                      >
                        <div className="p-4 space-y-2 text-sm">
                          <div className="flex justify-between text-theme-text-muted">
                            <span>₹{car.price_per_day?.toLocaleString()} × {totalDays} {totalDays === 1 ? 'day' : 'days'}</span>
                            <span className="font-semibold text-theme-text">₹{(car.price_per_day * totalDays).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-theme-text-muted">
                            <span>Insurance</span>
                            <span className="text-theme-success text-xs font-semibold">Included</span>
                          </div>
                          <div className="flex justify-between font-black text-base pt-2 border-t border-theme-primary/20">
                            <span className="text-theme-text">Total</span>
                            <span className="text-theme-primary">₹{(car.price_per_day * totalDays).toLocaleString()}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* CTA */}
                  <Link to={`/book-car/${id}`} className="block">
                    <motion.button
                      whileHover={car.available ? { scale: 1.015 } : {}}
                      whileTap={car.available ? { scale: 0.985 } : {}}
                      disabled={!car.available}
                      className={[
                        'w-full py-4 rounded-2xl font-black text-base transition-all duration-200 relative overflow-hidden',
                        car.available
                          ? 'shadow-glow-primary hover:shadow-glow-primary text-theme-primary-fg'
                          : 'bg-theme-surface-alt text-theme-text-disabled cursor-not-allowed',
                      ].join(' ')}
                      style={car.available ? {
                        background: 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))',
                      } : {}}
                    >
                      {car.available ? 'Book This Car' : 'Currently Unavailable'}
                      {car.available && <span className="absolute inset-0 wiper opacity-0 hover:opacity-100" />}
                    </motion.button>
                  </Link>

                  {/* Trust badges */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: Shield,       label: 'Insured' },
                      { icon: MapPin,       label: 'Doorstep' },
                      { icon: Zap,          label: 'Instant' },
                    ].map(({ icon: Icon, label }) => (
                      <div key={label} className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-theme-surface-alt border border-theme-border">
                        <Icon size={14} className="text-theme-primary" />
                        <span className="text-[10px] font-semibold text-theme-text-muted">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetail;
